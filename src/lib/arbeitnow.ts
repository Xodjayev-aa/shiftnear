import type { GeoPoint, JobCategory, JobListing, PaymentFrequency, WageType } from '../types';
import { safeJsonFetch } from './api';

const ARBEITNOW_URL = 'https://www.arbeitnow.com/api/job-board-api';

interface ArbeitnowRaw {
  data?: Array<{
    slug?: string;
    title?: string;
    company_name?: string;
    tags?: string[];
    job_types?: string[];
    location?: string;
    url?: string;
    remote?: boolean;
  }>;
}

const WAGE_BY_CATEGORY: Record<JobCategory, { min: number; max: number }> = {
  cafe_restaurant: { min: 11, max: 15 },
  retail_shop: { min: 11, max: 14 },
  tutoring_campus: { min: 13, max: 18 },
  delivery_warehouse: { min: 12, max: 16 },
};

function inferCategory(title: string, tags: string[]): JobCategory {
  const text = `${title} ${tags.join(' ')}`.toLowerCase();
  if (/(tutor|teach|teacher|academic|research assistant|campus|student)/.test(text)) {
    return 'tutoring_campus';
  }
  if (/(delivery|driver|courier|warehouse|logistics|picker|packer)/.test(text)) {
    return 'delivery_warehouse';
  }
  if (/(barista|cafe|coffee|restaurant|chef|cook|kitchen|server|waiter|waitress|food)/.test(text)) {
    return 'cafe_restaurant';
  }
  if (/(retail|shop|store|sales|cashier|merchandis|shop assistant)/.test(text)) {
    return 'retail_shop';
  }
  return 'retail_shop';
}

function inferWageType(jobTypes: string[]): WageType {
  return jobTypes.some((t) => /part.?time|intern/i.test(t)) ? 'hourly' : 'per_shift';
}

function inferPayment(jobTypes: string[]): PaymentFrequency {
  if (jobTypes.some((t) => /intern/i.test(t))) return 'monthly';
  return 'weekly';
}

/** Deterministic jitter so feed pins are stable across renders. */
function jitterAround(center: GeoPoint, seed: number): GeoPoint {
  const r = (seed % 100) / 100;
  const ang = (seed * 2.399963) % (Math.PI * 2);
  const km = 0.2 + r * 0.8;
  const dLat = (km / 111.32) * Math.cos(ang);
  const dLng = (km / (111.32 * Math.cos((center.lat * Math.PI) / 180))) * Math.sin(ang);
  return { lat: center.lat + dLat, lng: center.lng + dLng };
}

/**
 * Fetch the no-auth Arbeitnow public part-time job feed. Because the feed does
 * not include coordinates, entries are placed around the current map center
 * with a small deterministic offset and flagged as approximate (feed) so the
 * map, filters, and contract previews keep working. Any failure returns [].
 */
export async function fetchArbeitnowFeed(center: GeoPoint): Promise<JobListing[]> {
  const outcome = await safeJsonFetch<ArbeitnowRaw>(ARBEITNOW_URL, { data: [] }, {
    timeoutMs: 9000,
    validate: (d): d is ArbeitnowRaw => !!d && Array.isArray((d as ArbeitnowRaw).data),
  });

  if (!outcome.live || !outcome.data.data) return [];
  // The public feed returns a large, international listing set. Because these
  // entries carry no coordinates we place them around the map center, so we
  // cap the count to keep a "jobs near me" map honest and readable.
  return outcome.data.data.slice(0, 20).map((item, i) => {
    const title = item.title ?? 'Open Role';
    const company = item.company_name ?? 'A Local Employer';
    const tags = item.tags ?? [];
    const jobTypes = item.job_types ?? [];
    const category = inferCategory(title, tags);
    const range = WAGE_BY_CATEGORY[category];
    return {
      id: `arbeitnow-${item.slug ?? i}`,
      businessName: company,
      category,
      role: title,
      description: `Public feed listing via Arbeitnow. Location approx. around your map area. ${
        item.location ? `Listed location: ${item.location}.` : ''
      }`,
      location: jitterAround(center, i + 1),
      address: item.location ? `${item.location} (feed · approximate area)` : 'Feed · approximate area',
      baseWageAmount: (range.min + range.max) / 2,
      wageType: inferWageType(jobTypes),
      wageConfidence: 'approx',
      approxRangeUsd: range,
      availableShifts: [{ label: 'Flexible / per listing', weekend: true }],
      phone: undefined,
      email: undefined,
      paymentFrequency: inferPayment(jobTypes),
      trialShiftPolicy: 'Confirm trial and pay terms with the employer.',
      noExperienceRequired: true,
      source: 'arbeitnow',
      isOpenVenue: true,
      url: item.url,
    } as JobListing;
  });
}
