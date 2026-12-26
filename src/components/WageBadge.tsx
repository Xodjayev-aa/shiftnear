import type { CurrencyCode, FxRates, JobListing } from '../types';
import { getWageDisplay } from '../lib/wages';

interface WageBadgeProps {
  job: JobListing;
  currency: CurrencyCode;
  rates: FxRates;
  /** Compact removes the trailing Verified/Approx. tag (used inside cards). */
  compact?: boolean;
}

/**
 * Verified pay renders as a crisp, high-emphasis pill with the exact figure
 * ($14.50/hr). Estimated pay renders as an amber range with a leading ~ plus a
 * tooltip stating it is an automated benchmark. Neither state ever hides the
 * number behind wording like "competitive salary".
 */
export default function WageBadge({ job, currency, rates, compact = false }: WageBadgeProps) {
  const d = getWageDisplay(job, currency, rates);
  const verified = d.confidence === 'verified';

  return (
    <span
      title={d.tooltip}
      className={`inline-flex items-center gap-1 rounded-full font-extrabold tabular ring-1 ${
        compact ? 'px-2 py-0.5 text-[12px]' : 'px-2.5 py-1 text-sm'
      } ${
        verified
          ? 'bg-emerald-600 text-white ring-emerald-700/60 dark:bg-emerald-500 dark:text-emerald-950 dark:ring-emerald-400/50'
          : 'bg-warnsoft text-warnink ring-amber-500/30'
      }`}
    >
      {verified ? (
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      ) : (
        <span aria-hidden="true">~</span>
      )}
      {/* getWageDisplay prefixes approx labels with ~; avoid printing it twice. */}
      {verified ? d.label : d.label.replace(/^~/, '')}
      {!compact && (
        <span
          className="rounded bg-black/15 px-1 py-px text-[9px] font-bold uppercase tracking-wide text-current dark:bg-black/20"
        >
          {d.badge}
        </span>
      )}
      {!verified && <span className="sr-only">{d.tooltip}</span>}
    </span>
  );
}
