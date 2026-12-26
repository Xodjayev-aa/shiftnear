import { describe, it, expect } from 'vitest';
import {
  getWageDisplay,
  formatVerifiedWage,
  formatApproxWage,
  APPROX_TOOLTIP,
} from '../lib/wages';
import { FALLBACK_RATES } from '../lib/currency';
import type { FxRates, JobListing } from '../types';

const rates: FxRates = {
  base: 'USD',
  rates: { ...FALLBACK_RATES, EUR: 0.92, GBP: 0.79, UZS: 12750 },
  fetchedAt: null,
  live: false,
};

const verifiedJob: JobListing = {
  id: 'v',
  businessName: 'Brew & Bean',
  category: 'cafe_restaurant',
  role: 'Barista',
  location: { lat: 41.31, lng: 69.28 },
  address: 'Addr',
  baseWageAmount: 14.5,
  wageType: 'hourly',
  wageConfidence: 'verified',
  availableShifts: [],
  paymentFrequency: 'weekly',
  trialShiftPolicy: 'none',
  noExperienceRequired: false,
  source: 'seed',
};

const approxJob: JobListing = {
  ...verifiedJob,
  id: 'a',
  baseWageAmount: 13.5,
  wageConfidence: 'approx',
  approxRangeUsd: { min: 12, max: 15 },
};

describe('verified wage formatting', () => {
  it('produces a crisp exact label in USD', () => {
    expect(formatVerifiedWage(14.5, 'hourly', 'USD', rates)).toBe('$14.50/hr');
  });
  it('converts to EUR using the supplied rate', () => {
    // 14.5 * 0.92 = 13.34
    expect(formatVerifiedWage(14.5, 'hourly', 'EUR', rates)).toBe('€13.34/hr');
  });
  it('uses /shift for per_shift wages', () => {
    expect(formatVerifiedWage(80, 'per_shift', 'USD', rates)).toBe('$80.00/shift');
  });
});

describe('approximate wage formatting', () => {
  it('shows a dashed range with a leading ~ in USD', () => {
    expect(
      formatApproxWage({ min: 12, max: 15 }, 'hourly', 'USD', rates),
    ).toBe('~$12.00–$15.00/hr');
  });
  it('converts UZS range with no decimals', () => {
    // 12*12750=153000, 15*12750=191250
    expect(
      formatApproxWage({ min: 12, max: 15 }, 'hourly', 'UZS', rates),
    ).toBe('~153,000–191,250 soʻm/hr');
  });
});

describe('getWageDisplay', () => {
  it('returns a Verified Rate badge with no tooltip for verified jobs', () => {
    const d = getWageDisplay(verifiedJob, 'USD', rates);
    expect(d.confidence).toBe('verified');
    expect(d.badge).toBe('Verified Rate');
    expect(d.label).toBe('$14.50/hr');
    expect(d.tooltip).toBeUndefined();
  });

  it('returns an Approx. badge with the benchmark tooltip for approx jobs', () => {
    const d = getWageDisplay(approxJob, 'USD', rates);
    expect(d.confidence).toBe('approx');
    expect(d.badge).toBe('Approx.');
    expect(d.label).toBe('~$12.00–$15.00/hr');
    expect(d.tooltip).toBe(APPROX_TOOLTIP);
  });

  it('falls back to the base amount when an approx job has no range', () => {
    const d = getWageDisplay(
      { ...approxJob, approxRangeUsd: undefined },
      'USD',
      rates,
    );
    expect(d.label).toBe('~$13.50–$13.50/hr');
  });
});
