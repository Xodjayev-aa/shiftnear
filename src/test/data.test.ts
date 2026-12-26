import { describe, it, expect } from 'vitest';
import { SEED_JOBS } from '../data/seedJobs';
import { DEMO_LOCATIONS } from '../data/demoLocations';
import { distanceSort } from '../lib/geo';
import { buildContactTemplate, hasNoContact, mailtoLink } from '../lib/contact';
import { CATEGORIES } from '../lib/categories';

describe('seed dataset (24 preload requirement)', () => {
  it('contains exactly 24 realistic listings', () => {
    expect(SEED_JOBS).toHaveLength(24);
  });

  it('has unique ids', () => {
    expect(new Set(SEED_JOBS.map((j) => j.id)).size).toBe(SEED_JOBS.length);
  });

  it('covers all four map categories', () => {
    const cats = new Set(SEED_JOBS.map((j) => j.category));
    expect([...cats].sort()).toEqual(Object.keys(CATEGORIES).sort());
  });

  it('mixes verified and approx wages (never hides pay)', () => {
    const verified = SEED_JOBS.filter((j) => j.wageConfidence === 'verified');
    const approx = SEED_JOBS.filter((j) => j.wageConfidence === 'approx');
    expect(verified.length).toBeGreaterThan(0);
    expect(approx.length).toBeGreaterThan(0);
    // No listing may omit a pay figure.
    for (const j of SEED_JOBS) {
      expect(j.baseWageAmount).toBeGreaterThan(0);
      if (j.wageConfidence === 'approx') {
        expect(j.approxRangeUsd).toBeDefined();
        expect(j.approxRangeUsd!.max).toBeGreaterThanOrEqual(j.approxRangeUsd!.min);
      }
    }
  });

  it('every listing has at least one available shift and contract fields', () => {
    for (const j of SEED_JOBS) {
      expect(j.availableShifts.length).toBeGreaterThan(0);
      expect(j.paymentFrequency).toBeTruthy();
      expect(j.trialShiftPolicy).toBeTruthy();
      expect(j.address).toBeTruthy();
    }
  });

  it('includes open venues with no contact metadata to exercise the walk-in state', () => {
    const walkIns = SEED_JOBS.filter(hasNoContact);
    expect(walkIns.length).toBeGreaterThan(0);
  });

  it('sorts closest-first around the default demo location', () => {
    const sorted = distanceSort(SEED_JOBS, DEMO_LOCATIONS[0].center);
    expect(sorted[0].distanceKm).toBeLessThan(sorted[sorted.length - 1].distanceKm);
    // Nearest seed listing should genuinely be within walking distance.
    expect(sorted[0].distanceKm).toBeLessThan(2);
  });
});

describe('contact templates', () => {
  const job = SEED_JOBS.find((j) => j.email)!;

  it('prefills a subject and a body that names the business', () => {
    const t = buildContactTemplate(job, 'Mon/Wed/Fri 16:00–21:00');
    expect(t.subject).toContain(job.businessName);
    expect(t.body).toContain(`Hi ${job.businessName}`);
    expect(t.body).toContain('Mon/Wed/Fri 16:00–21:00');
    expect(t.body).toContain('ShiftNear');
  });

  it('produces a mailto: link with encoded subject and body', () => {
    const link = mailtoLink(job, 'Weekend Brunch 09:00–15:00');
    expect(link.startsWith(`mailto:${job.email}?subject=`)).toBe(true);
    expect(link).toContain('%20');
    expect(decodeURIComponent(link)).toContain('Weekend Brunch 09:00–15:00');
  });
});
