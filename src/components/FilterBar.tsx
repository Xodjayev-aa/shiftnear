import type { JobCategory } from '../types';
import { CATEGORY_LIST } from '../lib/categories';

export interface Filters {
  categories: Set<JobCategory>;
  maxDistanceKm: number | null;
  minWageUsd: number | null;
  eveningOnly: boolean;
  weekendOnly: boolean;
  noExperienceOnly: boolean;
  verifiedOnly: boolean;
}

export const DEFAULT_FILTERS: Filters = {
  categories: new Set(),
  maxDistanceKm: null,
  minWageUsd: null,
  eveningOnly: false,
  weekendOnly: false,
  noExperienceOnly: false,
  verifiedOnly: false,
};

interface FilterBarProps {
  filters: Filters;
  onChange: (f: Filters) => void;
  visibleCount: number;
  totalCount: number;
}

const DISTANCE_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: 'Any distance', value: null },
  { label: 'Within 1 km', value: 1 },
  { label: 'Within 2 km', value: 2 },
  { label: 'Within 5 km', value: 5 },
  { label: 'Within 10 km', value: 10 },
];

// Thresholds are compared against USD base pay, so the label says so plainly
// rather than implying it follows the display currency.
const WAGE_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: 'Any pay', value: null },
  { label: 'Pay from $10/hr', value: 10 },
  { label: 'Pay from $12/hr', value: 12 },
  { label: 'Pay from $14/hr', value: 14 },
];

export default function FilterBar({ filters, onChange, visibleCount, totalCount }: FilterBarProps) {
  const toggleCategory = (c: JobCategory) => {
    const next = new Set(filters.categories);
    if (next.has(c)) next.delete(c);
    else next.add(c);
    onChange({ ...filters, categories: next });
  };

  const toggleFlag = (key: 'eveningOnly' | 'weekendOnly' | 'noExperienceOnly' | 'verifiedOnly') =>
    onChange({ ...filters, [key]: !filters[key] });

  const flagBtn = (active: boolean) =>
    `rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
      active
        ? 'bg-solid text-onsolid ring-1 ring-solid'
        : 'bg-panel text-ink2 ring-1 ring-line hover:text-ink hover:ring-ink4'
    }`;

  const selectCls =
    'cursor-pointer rounded-full bg-panel py-1 pl-2.5 pr-2 text-[11px] font-bold text-ink2 outline-none ring-1 ring-line transition hover:text-ink hover:ring-ink4';

  const isFiltered =
    filters.categories.size > 0 ||
    filters.maxDistanceKm !== null ||
    filters.minWageUsd !== null ||
    filters.eveningOnly ||
    filters.weekendOnly ||
    filters.noExperienceOnly ||
    filters.verifiedOnly;

  return (
    <section aria-label="Filter shifts" className="card p-3 sm:p-3.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
        {/* Categories */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="section-label mr-0.5">Category</span>
          {CATEGORY_LIST.map((c) => {
            const active = filters.categories.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleCategory(c.id)}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 transition ${
                  active ? c.chipOn : 'bg-panel text-ink2 ring-line hover:text-ink hover:ring-ink4'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                {c.short}
              </button>
            );
          })}
        </div>

        <span className="hidden h-5 w-px bg-line sm:block" />

        {/* Thresholds */}
        <div className="flex flex-wrap items-center gap-1.5">
          <label htmlFor="filter-distance" className="sr-only">
            Maximum walking distance
          </label>
          <select
            id="filter-distance"
            value={filters.maxDistanceKm ?? ''}
            onChange={(e) =>
              onChange({ ...filters, maxDistanceKm: e.target.value === '' ? null : Number(e.target.value) })
            }
            className={selectCls}
          >
            {DISTANCE_OPTIONS.map((o) => (
              <option key={o.label} value={o.value ?? ''}>
                {o.label}
              </option>
            ))}
          </select>

          <label htmlFor="filter-wage" className="sr-only">
            Minimum hourly pay in US dollars
          </label>
          <select
            id="filter-wage"
            value={filters.minWageUsd ?? ''}
            onChange={(e) =>
              onChange({ ...filters, minWageUsd: e.target.value === '' ? null : Number(e.target.value) })
            }
            className={selectCls}
          >
            {WAGE_OPTIONS.map((o) => (
              <option key={o.label} value={o.value ?? ''}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <button type="button" onClick={() => toggleFlag('eveningOnly')} aria-pressed={filters.eveningOnly} className={flagBtn(filters.eveningOnly)}>
          Evening hours
        </button>
        <button type="button" onClick={() => toggleFlag('weekendOnly')} aria-pressed={filters.weekendOnly} className={flagBtn(filters.weekendOnly)}>
          Weekend
        </button>
        <button type="button" onClick={() => toggleFlag('noExperienceOnly')} aria-pressed={filters.noExperienceOnly} className={flagBtn(filters.noExperienceOnly)}>
          No experience needed
        </button>
        <button type="button" onClick={() => toggleFlag('verifiedOnly')} aria-pressed={filters.verifiedOnly} className={flagBtn(filters.verifiedOnly)}>
          Verified pay only
        </button>

        <span className="ml-auto inline-flex items-center gap-2">
          <span aria-live="polite" className="text-[11px] font-bold text-ink3 tabular">
            {visibleCount === totalCount
              ? `${totalCount} shifts`
              : `${visibleCount} of ${totalCount} shifts`}
          </span>
          {isFiltered && (
            <button
              type="button"
              onClick={() => onChange({ ...DEFAULT_FILTERS, categories: new Set() })}
              className="rounded-full bg-warnsoft px-2.5 py-1 text-[11px] font-bold text-warnink ring-1 ring-amber-500/25 transition hover:opacity-85"
            >
              Reset filters
            </button>
          )}
        </span>
      </div>
    </section>
  );
}
