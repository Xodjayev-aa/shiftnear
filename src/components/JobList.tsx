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
}

export default function JobList({
  entries,
  currency,
  rates,
  selectedId,
  onSelect,
  onReviewContract,
  loading,
}: JobListProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3.5 py-2.5">
        <h2 className="text-sm font-extrabold text-slate-900">
          Jobs Near Me
          <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
            {entries.length}
          </span>
        </h2>
        <span className="text-[11px] font-semibold text-slate-400">Sorted closest-first</span>
      </div>

      <div className="scroll-slim flex-1 space-y-2.5 overflow-y-auto bg-canvas p-3">
        {loading && entries.length === 0 && (
          <div className="flex items-center justify-center gap-2 py-10 text-sm font-semibold text-slate-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-emerald-600" />
            Loading live feed…
          </div>
        )}

        {!loading && entries.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
            <p className="text-sm font-bold text-slate-700">No shifts match these filters</p>
            <p className="mt-1 text-xs text-slate-500">
              Widen the max distance, lower the minimum wage, or clear category filters.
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
      </div>
    </div>
  );
}
