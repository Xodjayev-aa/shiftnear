import type { GeoPoint } from '../types';
import { safeJsonFetch } from './api';

interface NominatimRaw {
  display_name: string;
  lat: string;
  lon: string;
  type?: string;
}

export interface GeocodeResult {
  label: string;
  center: GeoPoint;
}

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

/**
 * City / neighborhood search via the free OpenStreetMap Nominatim API.
 * Returns up to `limit` results, or an empty array on any failure so the UI
 * can show its offline-friendly empty state.
 */
export async function geocodeCity(
  query: string,
  limit = 5,
): Promise<GeocodeResult[]> {
  const q = query.trim();
  if (!q) return [];
  const url = `${NOMINATIM_URL}?format=jsonv2&addressdetails=0&limit=${limit}&q=${encodeURIComponent(
    q,
  )}`;

  const outcome = await safeJsonFetch<NominatimRaw[]>(url, [], {
    timeoutMs: 7000,
    init: { headers: { Accept: 'application/json' } },
    validate: (d): d is NominatimRaw[] => Array.isArray(d),
  });

  if (!outcome.live) return [];
  return outcome.data
    .map((r) => {
      const lat = Number(r.lat);
      const lng = Number(r.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      return {
        label: r.display_name,
        center: { lat, lng },
      } as GeocodeResult | null;
    })
    .filter((x): x is GeocodeResult => x !== null);
}

/**
 * Lightweight single-result geocode used to place a typed address from the
 * "Post a Shift" business modal onto the map.
 */
export async function geocodeAddress(query: string): Promise<GeoPoint | null> {
  const results = await geocodeCity(query, 1);
  return results[0]?.center ?? null;
}
