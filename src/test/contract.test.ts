import { describe, it, expect } from 'vitest';
import {
  buildContract,
  contractToMarkdown,
  contractToPlainText,
  documentIncludesDisclaimer,
  DISCLAIMER_TEXT,
  SAFETY_GUIDELINES,
} from '../lib/contract';
import { FALLBACK_RATES } from '../lib/currency';
import type { FxRates, JobListing } from '../types';

const rates: FxRates = {
  base: 'USD',
  rates: { ...FALLBACK_RATES },
  fetchedAt: null,
  live: false,
};

const verifiedJob: JobListing = {
  id: 'v',
  businessName: 'Brew & Bean Café',
  category: 'cafe_restaurant',
  role: 'Barista',
  location: { lat: 41.31, lng: 69.28 },
  address: 'Amir Temur Ave 15, Tashkent',
  baseWageAmount: 14.5,
  wageType: 'hourly',
  wageConfidence: 'verified',
  availableShifts: [{ label: 'Mon/Wed/Fri 16:00–21:00', weekdays: ['Mon', 'Wed', 'Fri'], evening: true }],
  phone: '+998 90 123 4567',
  email: 'jobs@brewbean.uz',
  paymentFrequency: 'weekly',
  trialShiftPolicy: 'One paid 1-hour trial shift at the agreed rate.',
  noExperienceRequired: false,
  source: 'seed',
};

const approxJob: JobListing = {
  ...verifiedJob,
  id: 'a',
  wageConfidence: 'approx',
  approxRangeUsd: { min: 12, max: 15 },
  phone: undefined,
  email: undefined,
  isOpenVenue: true,
};

const fixedDate = new Date('2026-01-15T10:00:00.000Z');

describe('buildContract', () => {
  it('includes the exact non-negotiable disclaimer text', () => {
    const c = buildContract(verifiedJob, 'Mon/Wed/Fri 16:00–21:00', 'USD', rates, fixedDate);
    expect(c.disclaimer).toBe(DISCLAIMER_TEXT);
    expect(c.disclaimer).toContain("constitutes a legally binding employment contract");
  });

  it('renders a verified wage line', () => {
    const c = buildContract(verifiedJob, 'Mon/Wed/Fri 16:00–21:00', 'USD', rates, fixedDate);
    expect(c.wageLine).toBe('Verified Rate: $14.50/hr');
    expect(c.wageConfidence).toBe('verified');
  });

  it('renders an approx wage line with benchmark note', () => {
    const c = buildContract(approxJob, 'Flexible', 'USD', rates, fixedDate);
    expect(c.wageLine).toContain('Approx.');
    expect(c.wageLine).toContain('~$12.00–$15.00/hr');
    expect(c.wageLine).toContain('benchmark estimate');
  });

  it('summarizes the selected shift, trial policy, and payment', () => {
    const c = buildContract(verifiedJob, 'Mon/Wed/Fri 16:00–21:00', 'USD', rates, fixedDate);
    expect(c.shiftLabel).toBe('Mon/Wed/Fri 16:00–21:00');
    expect(c.trialShiftPolicy).toContain('paid 1-hour trial');
    expect(c.paymentFrequencyLabel).toBe('Paid weekly');
  });

  it('shows contact info when present', () => {
    const c = buildContract(verifiedJob, 'Mon/Wed/Fri 16:00–21:00', 'USD', rates, fixedDate);
    expect(c.contactLine).toContain('+998 90 123 4567');
    expect(c.contactLine).toContain('jobs@brewbean.uz');
  });

  it('shows the walk-in notice for open venues without contact', () => {
    const c = buildContract(approxJob, 'Flexible', 'USD', rates, fixedDate);
    expect(c.contactLine).toContain('In-Person Walk-In');
  });

  it('always includes the student safety guidelines', () => {
    const c = buildContract(verifiedJob, 'Mon/Wed/Fri 16:00–21:00', 'USD', rates, fixedDate);
    expect(c.safetyGuidelines).toEqual(SAFETY_GUIDELINES);
    expect(c.safetyGuidelines.join(' ')).toContain('no unpaid trial shifts');
    expect(c.safetyGuidelines.join(' ')).toContain('24 hours');
  });
});

describe('document generation', () => {
  it('markdown export embeds the disclaimer and key fields', () => {
    const c = buildContract(verifiedJob, 'Mon/Wed/Fri 16:00–21:00', 'USD', rates, fixedDate);
    const md = contractToMarkdown(c);
    expect(documentIncludesDisclaimer(md)).toBe(true);
    expect(md).toContain('# ShiftNear');
    expect(md).toContain('Brew & Bean Café');
  });

  it('plain text export embeds the disclaimer', () => {
    const c = buildContract(verifiedJob, 'Mon/Wed/Fri 16:00–21:00', 'USD', rates, fixedDate);
    const txt = contractToPlainText(c);
    expect(documentIncludesDisclaimer(txt)).toBe(true);
    expect(txt).toContain('STUDENT SAFETY GUIDELINES');
  });

  it('documentIncludesDisclaimer returns false for unrelated text', () => {
    expect(documentIncludesDisclaimer('nothing to see')).toBe(false);
  });
});
