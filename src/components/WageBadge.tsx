import type { CurrencyCode, FxRates, JobListing } from '../types';
import { getWageDisplay } from '../lib/wages';

interface WageBadgeProps {
  job: JobListing;
  currency: CurrencyCode;
  rates: FxRates;
}

/**
 * Verified Rate renders as a crisp emerald pill with the exact figure
 * (e.g. "$14.50/hr"). Approximate benchmarks render as an amber pill with a
 * leading ~ and a tooltip explaining the figure is an automated local estimate.
 */
export default function WageBadge({ job, currency, rates }: WageBadgeProps) {
  const d = getWageDisplay(job, currency, rates);
  const verified = d.confidence === 'verified';
  return (
    <span
      title={d.tooltip}
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-extrabold tabular-nums ring-1 ${
        verified
          ? 'bg-emerald-600 text-white ring-emerald-700'
          : 'bg-amber-100 text-amber-900 ring-amber-300'
      }`}
    >
      {verified ? (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      ) : (
        <span aria-hidden="true">~</span>
      )}
      {verified ? d.label : d.label.replace(/^~/, '')}
      <span
        className={`ml-0.5 rounded px-1 text-[9px] font-bold uppercase tracking-wide ${
          verified ? 'bg-white/20 text-white' : 'bg-amber-200 text-amber-900'
        }`}
      >
        {d.badge}
      </span>
      {!verified && (
        <span className="sr-only">{d.tooltip}</span>
      )}
    </span>
  );
}
