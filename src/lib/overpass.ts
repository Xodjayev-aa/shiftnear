import type { GeoPoint, JobCategory, JobListing } from '../types';
import { safeJsonFetch } from './api';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

/** Rough degrees-per-km helper so we can build a small bounding box. */
function bbox(center: GeoPoint, radiusKm: number) {
  const dLat = radiusKm / 111.32;
  const dLng = radiusKm / (111.32 * Math.cos((center.lat * Math.PI) / 180));
  return {
    south: center.lat - dLat,
    north: center.lat + dLat,
    west: center.lng - dLng,
    east: center.lng + dLng,
  };
}

function buildQuery(center: GeoPoint, radiusKm: number): string {
  const b = bbox(center, radiusKm);
  const bb = `${b.south},${b.west},${b.north},${b.east}`;
  // Cafés, restaurants, fast food, bookstores, shops, and libraries.
  return `[out:json][timeout:25];
(
  node["amenity"~"^(cafe|restaurant|fast_food|ice_cream|bar|pub)$"]["name"](${bb});
  node["amenity"="library"]["name"](${bb});
  node["shop"~"^(books|stationery|gift|clothes|convenience|supermarket|department_store|variety_store|coffee|chemist)$"]["name"](${bb});
);
out body ${60};`;
}

interface OverpassElement {
  type: string;
  lat?: number;
  lon?: number;
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements?: OverpassElement[];
}

const WAGE_BY_CATEGORY: Record<JobCategory, { min: number; max: number }> = {
  cafe_restaurant: { min: 9, max: 13 },
  retail_shop: { min: 9, max: 12 },
  tutoring_campus: { min: 11, max: 15 },
  delivery_warehouse: { min: 10, max: 13 },
};

function inferCategory(tags: Record<string, string>): JobCategory {
  const amenity = tags.amenity;
  const shop = tags.shop;
  if (amenity === 'library') return 'tutoring_campus';
  if (amenity && ['cafe', 'restaurant', 'fast_food', 'ice_cream', 'bar', 'pub'].includes(amenity)) {
    return 'cafe_restaurant';
  }
  if (shop) {
    if (shop === 'books' || shop === 'stationery') return 'retail_shop';
    return 'retail_shop';
  }
  return 'retail_shop';
}

function roleFor(category: JobCategory): string {
  switch (category) {
    case 'cafe_restaurant':
      return 'Café / Restaurant Team Member';
    case 'retail_shop':
      return 'Shop Assistant';
    case 'tutoring_campus':
      return 'Campus / Library Helper';
    case 'delivery_warehouse':
      return 'Warehouse / Delivery Helper';
  }
}

function firstContact(tags: Record<string, string>): { phone?: string; email?: string } {
  const phone = tags['contact:phone'] || tags.phone || tags['contact:mobile'] || undefined;
  const email = tags['contact:email'] || tags.email || undefined;
  return { phone, email };
}

/**
 * Query the free Overpass API for real cafés, restaurants, bookstores, shops,
 * and libraries near a location, and map them into approximate shift
 * opportunities. Any failure returns an empty array (silent offline fallback).
 */
export async function discoverNearbyVenues(
  center: GeoPoint,
  radiusKm = 1.2,
): Promise<JobListing[]> {
  const query = buildQuery(center, radiusKm);
  const outcome = await safeJsonFetch<OverpassResponse>(
    `${OVERPASS_URL}?data=${encodeURIComponent(query)}`,
    { elements: [] },
    {
      timeoutMs: 12000,
      validate: (d): d is OverpassResponse =>
        !!d && Array.isArray((d as OverpassResponse).elements),
    },
  );

  if (!outcome.live || !outcome.data.elements) return [];

  const seen = new Set<string>();
  const jobs: JobListing[] = [];
  let n = 0;
  for (const el of outcome.data.elements) {
    if (typeof el.lat !== 'number' || typeof el.lon !== 'number' || !el.tags?.name) continue;
    const category = inferCategory(el.tags);
    const { phone, email } = firstContact(el.tags);
    const name = el.tags.name.trim();
    const key = `${name}|${el.lat.toFixed(4)}|${el.lon.toFixed(4)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const range = WAGE_BY_CATEGORY[category];
    jobs.push({
      id: `overpass-${el.type}-${el.lat.toFixed(4)}-${el.lon.toFixed(4)}`,
      businessName: name,
      category,
      role: roleFor(category),
      description:
        'Discovered on the live OpenStreetMap map. Potential local shift opportunity — confirm open roles and pay with the venue.',
      location: { lat: el.lat, lng: el.lon },
      address: el.tags['addr:street']
        ? `${el.tags['addr:street']}${el.tags['addr:housenumber'] ? ' ' + el.tags['addr:housenumber'] : ''}`
        : name,
      baseWageAmount: (range.min + range.max) / 2,
      wageType: 'hourly',
      wageConfidence: 'approx',
      approxRangeUsd: range,
      availableShifts: [
        { label: 'Flexible / inquire with venue', weekend: true },
      ],
      phone,
      email,
      paymentFrequency: 'weekly',
      trialShiftPolicy: 'Confirm trial terms with the venue in person.',
      noExperienceRequired: true,
      source: 'overpass',
      isOpenVenue: true,
    });
    n++;
    if (n >= 60) break;
  }
  return jobs;
}
