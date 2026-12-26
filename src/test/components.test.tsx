import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import JobCard from '../components/JobCard';
import WageBadge from '../components/WageBadge';
import { FALLBACK_RATES } from '../lib/currency';
import type { FxRates, JobListing } from '../types';

const rates: FxRates = {
  base: 'USD',
  rates: { ...FALLBACK_RATES },
  fetchedAt: null,
  live: false,
};

const verified: JobListing = {
  id: 'v1',
  businessName: 'Brew & Bean Café',
  category: 'cafe_restaurant',
  role: 'Barista',
  location: { lat: 41.311, lng: 69.28 },
  address: 'Amir Temur Ave 15',
  baseWageAmount: 14.5,
  wageType: 'hourly',
  wageConfidence: 'verified',
  availableShifts: [{ label: 'Mon/Wed/Fri 16:00–21:00', evening: true }],
  phone: '+998 90 123 4567',
  email: 'jobs@brewbean.uz',
  paymentFrequency: 'weekly',
  trialShiftPolicy: 'One paid 1-hour trial shift.',
  noExperienceRequired: false,
  source: 'seed',
};

const approx: JobListing = {
  ...verified,
  id: 'a1',
  businessName: 'Corner Bookshop',
  category: 'retail_shop',
  baseWageAmount: 13.5,
  wageConfidence: 'approx',
  approxRangeUsd: { min: 12, max: 15 },
  phone: undefined,
  email: undefined,
  isOpenVenue: true,
};

const entry = (job: JobListing) => ({ job, distanceKm: 0.85, walkingMin: 11 });

beforeEach(() => {
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText: vi.fn() } });
});

describe('WageBadge', () => {
  it('renders a crisp Verified Rate pill with the exact figure', () => {
    render(<WageBadge job={verified} currency="USD" rates={rates} />);
    expect(screen.getByText('$14.50/hr')).toBeInTheDocument();
    expect(screen.getByText('Verified Rate')).toBeInTheDocument();
  });

  it('renders an amber Approx. pill with a range and an explanatory tooltip', () => {
    render(<WageBadge job={approx} currency="USD" rates={rates} />);
    expect(screen.getByText('$12.00–$15.00/hr')).toBeInTheDocument();
    expect(screen.getByText('Approx.')).toBeInTheDocument();
    expect(screen.getByTitle(/benchmark estimate/i)).toBeInTheDocument();
  });
});

describe('JobCard', () => {
  const noop = () => {};
  const common = {
    currency: 'USD' as const,
    rates,
    selected: false,
    onSelect: noop,
    onReviewContract: noop,
  };

  it('shows distance, walking time, and the direct-contact controls', () => {
    render(<JobCard entry={entry(verified)} {...common} />);
    expect(screen.getByText('850 m')).toBeInTheDocument();
    expect(screen.getByText('~11 min walk')).toBeInTheDocument();
    const tel = screen.getByRole('link', { name: /call/i });
    expect(tel.getAttribute('href')).toMatch(/^tel:\+998\d+$/);
    expect(screen.getByRole('link', { name: /email pitch/i })).toHaveAttribute(
      'href',
      expect.stringContaining('mailto:jobs@brewbean.uz'),
    );
    expect(screen.getByRole('button', { name: /review shift/i })).toBeInTheDocument();
  });

  it('never hides pay: an approximate listing still shows a figure', () => {
    render(<JobCard entry={entry(approx)} {...common} />);
    expect(screen.queryByText(/competitive salary/i)).not.toBeInTheDocument();
    expect(screen.getByText('$12.00–$15.00/hr')).toBeInTheDocument();
  });

  it('shows the in-person walk-in notice when a venue has no contact metadata', () => {
    render(<JobCard entry={entry(approx)} {...common} />);
    expect(screen.getByText(/Phone\/Email Not Listed — In-Person Walk-In/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /call/i })).not.toBeInTheDocument();
  });
});
