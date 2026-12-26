import type { CurrencyCode, FxRates, JobListing, WageConfidence } from '../types';
import { convertFromUsd, convertRangeFromUsd, formatCurrency, formatRange } from './currency';

export const APPROX_TOOLTIP =
  'Approx. is an automated local benchmark estimate — not a confirmed employer wage. Verify the real pay with the business before you start.';

export interface WageDisplay {
  /** e.g. "$14.50/hr" (verified) or "~$12–$15/hr" (approx) */
  label: string;
  confidence: WageConfidence;
  tooltip?: string;
  /** Short tag shown in the badge: "Verified Rate" or "Approx." */
  badge: string;
}

function unitSuffix(wageType: JobListing['wageType']): string {
  return wageType === 'hourly' ? '/hr' : '/shift';
}

/**
 * Format a verified (confirmed by employer) wage. Always crisp and exact:
 * "$14.50/hr".
 */
export function formatVerifiedWage(
  amountUsd: number,
  wageType: JobListing['wageType'],
  currency: CurrencyCode,
  rates: FxRates,
): string {
  const converted = convertFromUsd(amountUsd, currency, rates);
  return `${formatCurrency(converted, currency)}${unitSuffix(wageType)}`;
}

/**
 * Format an approximate (benchmark) wage as a range with a leading "~":
 * "~$12–$15/hr".
 */
export function formatApproxWage(
  rangeUsd: { min: number; max: number },
  wageType: JobListing['wageType'],
  currency: CurrencyCode,
  rates: FxRates,
): string {
  const range = convertRangeFromUsd(rangeUsd, currency, rates);
  const formatted = formatRange(range.min, range.max, currency);
  return `~${formatted}${unitSuffix(wageType)}`;
}

/**
 * Produce the full wage display for a job, choosing the verified or
 * approximate presentation based on its confidence flag.
 */
export function getWageDisplay(
  job: JobListing,
  currency: CurrencyCode,
  rates: FxRates,
): WageDisplay {
  if (job.wageConfidence === 'verified') {
    return {
      label: formatVerifiedWage(job.baseWageAmount, job.wageType, currency, rates),
      confidence: 'verified',
      badge: 'Verified Rate',
    };
  }
  const range = job.approxRangeUsd ?? { min: job.baseWageAmount, max: job.baseWageAmount };
  return {
    label: formatApproxWage(range, job.wageType, currency, rates),
    confidence: 'approx',
    badge: 'Approx.',
    tooltip: APPROX_TOOLTIP,
  };
}

/** The converted single wage value (USD base) for the contract summary. */
export function convertedWageForContract(
  job: JobListing,
  currency: CurrencyCode,
  rates: FxRates,
): number {
  if (job.wageConfidence === 'verified') {
    return convertFromUsd(job.baseWageAmount, currency, rates);
  }
  const range = job.approxRangeUsd ?? { min: job.baseWageAmount, max: job.baseWageAmount };
  // For approx, show the midpoint of the benchmark range.
  return convertFromUsd((range.min + range.max) / 2, currency, rates);
}
