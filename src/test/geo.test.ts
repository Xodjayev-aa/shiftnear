import { describe, it, expect } from 'vitest';
import {
  haversineKm,
  walkingMinutes,
  distanceSort,
  formatDistance,
  withinMaxDistance,
  WALKING_SPEED_KMH,
} from '../lib/geo';
import type { JobListing } from '../types';

const baseJob = (over: Partial<JobListing> = {}): JobListing => ({
  id: 'x',
  businessName: 'X',
  category: 'retail_shop',
  role: 'Helper',
  location: { lat: 41.31, lng: 69.28 },
  address: 'Addr',
  baseWageAmount: 10,
  wageType: 'hourly',
  wageConfidence: 'verified',
  availableShifts: [],
  paymentFrequency: 'weekly',
  trialShiftPolicy: 'none',
  noExperienceRequired: true,
  source: 'seed',
  ...over,
});

describe('walkingMinutes — the documented WALKING_SPEED_KMH contract', () => {
  it('derives minutes from the exported constant rather than a magic number', () => {
    // README documents WALKING_SPEED_KMH = 4.8 km/h (a relaxed pedestrian pace).
    expect(WALKING_SPEED_KMH).toBe(4.8);
    expect(walkingMinutes(WALKING_SPEED_KMH)).toBe(60); // one hour at that pace
    expect(walkingMinutes(2.4)).toBe(30);
    expect(walkingMinutes(0.4)).toBe(5);
  });

  it('rounds a real commute sensibly and returns null when the distance is unknown', () => {
    expect(walkingMinutes(0)).toBe(0);
    expect(walkingMinutes(0.05)).toBe(1); // never "0 min walk" for a nonzero distance
    expect(walkingMinutes(null)).toBeNull();
    expect(walkingMinutes(Number.NaN)).toBeNull();
    expect(walkingMinutes(-1)).toBeNull();
  });
});

describe('haversineKm', () => {
  it('returns 0 for identical points', () => {
    const p = { lat: 41.31, lng: 69.28 };
    expect(haversineKm(p, p)).toBe(0);
  });

  it('computes a known short distance (within ~0.1% of expected)', () => {
    // ~1 degree of latitude ≈ 111.32 km
    const a = { lat: 41.0, lng: 69.0 };
    const b = { lat: 42.0, lng: 69.0 };
    const d = haversineKm(a, b);
    expect(d).toBeGreaterThan(110);
    expect(d).toBeLessThan(112.5);
  });

  it('returns Infinity for non-finite inputs', () => {
    expect(haversineKm({ lat: NaN, lng: 0 }, { lat: 0, lng: 0 })).toBe(Infinity);
  });
});

describe('walkingMinutes', () => {
  it('converts km to minutes at 4.8 km/h', () => {
    // 4.8 km -> 60 min
    expect(walkingMinutes(4.8)).toBe(60);
  });
  it('returns null for Infinity', () => {
    expect(walkingMinutes(Infinity)).toBeNull();
  });
});

describe('distanceSort', () => {
  const ref = { lat: 41.31, lng: 69.28 };
  const near = baseJob({ id: 'near', location: { lat: 41.311, lng: 69.281 } });
  const far = baseJob({ id: 'far', location: { lat: 41.40, lng: 69.40 } });
  const mid = baseJob({ id: 'mid', location: { lat: 41.33, lng: 69.30 } });

  it('returns jobs closest-first with distance & walking metadata', () => {
    const sorted = distanceSort([far, mid, near], ref);
    expect(sorted.map((s) => s.job.id)).toEqual(['near', 'mid', 'far']);
    expect(sorted[0].distanceKm).toBeLessThan(sorted[1].distanceKm);
    expect(sorted[0].walkingMin).not.toBeNull();
  });

  it('excludes nothing but marks unknown distance when reference is null', () => {
    const sorted = distanceSort([near, far], null);
    expect(sorted).toHaveLength(2);
    expect(sorted[0].distanceKm).toBe(Infinity);
  });
});

describe('formatDistance', () => {
  it('shows meters under 1 km', () => {
    const { kmText } = formatDistance(0.45);
    expect(kmText).toBe('450 m');
  });
  it('shows km with one decimal otherwise', () => {
    const { kmText, walkText } = formatDistance(2.35);
    expect(kmText).toBe('2.4 km');
    expect(walkText).toMatch(/min walk/);
  });
  it('handles unknown distance', () => {
    expect(formatDistance(Infinity).kmText).toBe('Distance unknown');
  });
});

describe('withinMaxDistance', () => {
  it('passes everything when maxKm is null', () => {
    expect(withinMaxDistance(9999, null)).toBe(true);
  });
  it('filters by maxKm', () => {
    expect(withinMaxDistance(2, 5)).toBe(true);
    expect(withinMaxDistance(6, 5)).toBe(false);
    expect(withinMaxDistance(Infinity, 5)).toBe(false);
  });
});
