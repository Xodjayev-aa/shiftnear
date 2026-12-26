import { describe, it, expect } from 'vitest';
import {
  DEMO_LOCATIONS,
  DEMO_REGIONS,
  locationsInRegion,
  SEEDED_REGION,
} from '../data/demoLocations';
import { haversineKm } from '../lib/geo';
import { SEED_JOBS } from '../data/seedJobs';

describe('demo location presets', () => {
  it('Swapped Samarkand for Toronto, as requested', () => {
    const ids = DEMO_LOCATIONS.map((d) => d.id);
    expect(ids).toContain('toronto');
    expect(ids).not.toContain('samarkand');
    expect(DEMO_LOCATIONS.find((d) => d.id === 'toronto')?.label).toBe('Toronto');
    // Sanity-check Toronto's coordinates (west of the prime meridian, northern).
    const toronto = DEMO_LOCATIONS.find((d) => d.id === 'toronto')!;
    expect(toronto.center.lat).toBeGreaterThan(43);
    expect(toronto.center.lng).toBeLessThan(-79);
  });

  it('keeps the presets that existed before', () => {
    const ids = DEMO_LOCATIONS.map((d) => d.id);
    for (const kept of ['tashkent-center', 'chilonzor', 'yunusobod', 'nyc', 'london']) {
      expect(ids).toContain(kept);
    }
  });

  it('offers a large, multi-region set', () => {
    expect(DEMO_LOCATIONS.length).toBeGreaterThanOrEqual(80);
    expect(DEMO_REGIONS.length).toBeGreaterThanOrEqual(7);
    expect(DEMO_REGIONS).toContain('Uzbekistan');
    expect(DEMO_REGIONS).toContain('North America');
  });

  it('has unique ids and labels so React keys and the active-pin match stay sound', () => {
    expect(new Set(DEMO_LOCATIONS.map((d) => d.id)).size).toBe(DEMO_LOCATIONS.length);
    expect(new Set(DEMO_LOCATIONS.map((d) => d.label)).size).toBe(DEMO_LOCATIONS.length);
  });

  it('holds plausible coordinates for every preset', () => {
    for (const d of DEMO_LOCATIONS) {
      expect(d.center.lat).toBeGreaterThanOrEqual(-90);
      expect(d.center.lat).toBeLessThanOrEqual(90);
      expect(d.center.lng).toBeGreaterThanOrEqual(-180);
      expect(d.center.lng).toBeLessThanOrEqual(180);
      expect(Number.isFinite(d.center.lat) && Number.isFinite(d.center.lng)).toBe(true);
      expect(d.zoom).toBeGreaterThanOrEqual(11);
      expect(d.zoom).toBeLessThanOrEqual(16);
      expect(d.region).toBeTruthy();
    }
  });

  it('groups every location into exactly one region bucket', () => {
    const total = DEMO_REGIONS.reduce((sum, r) => sum + locationsInRegion(r).length, 0);
    expect(total).toBe(DEMO_LOCATIONS.length);
    expect(locationsInRegion('Uzbekistan').length).toBeGreaterThan(locationsInRegion('Oceania').length);
  });

  it('places the seeded listings within walking range of the default preset', () => {
    const home = DEMO_LOCATIONS[0];
    expect(home.region).toBe(SEEDED_REGION);
    const distances = SEED_JOBS.map((j) => haversineKm(home.center, j.location));
    expect(Math.min(...distances)).toBeLessThan(1);
  });

  it('spreads presets across the globe rather than clustering in one place', () => {
    const southern = DEMO_LOCATIONS.filter((d) => d.center.lat < 0).length;
    const western = DEMO_LOCATIONS.filter((d) => d.center.lng < 0).length;
    expect(southern).toBeGreaterThan(3);
    expect(western).toBeGreaterThan(10);
  });
});
