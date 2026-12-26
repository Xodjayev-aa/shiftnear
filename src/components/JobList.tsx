import type { CurrencyCode, FxRates, JobListing } from '../types';
import type { JobWithDistance } from '../lib/geo';
import JobCard from './JobCard';

interface JobListProps {
  entries: JobWithDistance[];
  currency: CurrencyCode;
  rates: FxRates;
  selectedId: string | null;
  onSelect: (job: JobListing) => void;
  onReviewContract: (job: JobListing) => void;
  loading?: boolean;
  /** Collapses the header when rendered inside the mobile sheet. */
  dense?: boolean;
}

export default function JobList({
  entries,
  currency,
  rates,
  selectedId,
  onSelect,
  onReviewContract,
  loading,
  dense = false,
}: JobListProps) {
  return (
    <div className="flex h-full flex-col bg-canvas">
      <div className="flex items-center justify-between border-b border-line bg-surface px-3.5 py-2.5">
        <h2 className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-ink">
          Jobs Near Me
          <span className="rounded-full bg-raised px-2 py-0.5 text-[11px] font-bold text-ink3 tabular">
            {entries.length}
          </span>
        </h2>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink4">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M3 6h13M3 12h9M3 18h5" />
            <path d="M17 12l4 4-4 4" />
          </svg>
          Closest first
        </span>
      </div>

      <div className="scroll-slim flex-1 space-y-2.5 overflow-y-auto bg-canvas p-3">
        {loading && entries.length === 0 && (
          <div className="space-y-2.5" aria-live="polite" aria-label="Loading shifts">
            {[0, 1, 2].map((i) => (
              <div key={i} className="card h-36 overflow-hidden p-0">
                <div className="skeleton h-full w-full" />
              </div>
            ))}
          </div>
        )}

        {!loading && entries.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-6 text-center">
            <p className="text-sm font-extrabold text-ink">No shifts match these filters</p>
            <p className="mx-auto mt-1 max-w-xs text-xs font-medium leading-relaxed text-ink3">
              Widen the distance, lower the minimum pay, or reset the category filters to see more
              of the {entries.length === 0 ? 'available' : ''} listings around this pin.
            </p>
          </div>
        )}

        {entries.map((e) => (
          <JobCard
            key={e.job.id}
            entry={e}
            currency={currency}
            rates={rates}
            selected={selectedId === e.job.id}
            onSelect={onSelect}
            onReviewContract={onReviewContract}
          />
        ))}

        {entries.length > 0 && (
          <p className="px-1 pb-1 pt-2 text-center text-[11px] font-medium leading-relaxed text-ink4">
            {dense
              ? 'Tap a card to highlight its pin · Review any shift for contract terms'
              : 'Distances are straight-line walking estimates from your active pin.'}
          </p>
        )}
      </div>
    </div>
  );
}
