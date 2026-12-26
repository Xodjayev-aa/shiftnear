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
}

const DISTANCE_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: 'Any distance', value: null },
  { label: '≤ 1 km', value: 1 },
  { label: '≤ 2 km', value: 2 },
  { label: '≤ 5 km', value: 5 },
  { label: '≤ 10 km', value: 10 },
];

const WAGE_OPTIONS: Array<{ label: string; value: number | null }> = [
  { label: 'Any wage', value: null },
  { label: '≥ $10/hr', value: 10 },
  { label: '≥ $12/hr', value: 12 },
  { label: '≥ $14/hr', value: 14 },
];

export default function FilterBar({ filters, onChange }: FilterBarProps) {
  const toggleCategory = (c: JobCategory) => {
    const next = new Set(filters.categories);
    if (next.has(c)) next.delete(c);
    else next.add(c);
    onChange({ ...filters, categories: next });
  };

  const toggleFlag = (key: 'eveningOnly' | 'weekendOnly' | 'noExperienceOnly' | 'verifiedOnly') => {
    onChange({ ...filters, [key]: !filters[key] });
  };

  const flagBtn = (active: boolean) =>
    `rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 transition ${
      active
        ? 'bg-slate-900 text-white ring-slate-900'
        : 'bg-white text-slate-600 ring-slate-200 hover:ring-slate-300'
    }`;

  const selectCls =
    'rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 outline-none';

  return (
    <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
          Category
        </span>
        {CATEGORY_LIST.map((c) => {
          const active = filters.categories.has(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => toggleCategory(c.id)}
              aria-pressed={active}
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 transition ${
                active ? `${c.chip} ring-current` : 'bg-white text-slate-600 ring-slate-200 hover:ring-slate-300'
              }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
              {c.short}
            </button>
          );
        })}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <select
          value={filters.maxDistanceKm ?? ''}
          onChange={(e) =>
            onChange({
              ...filters,
              maxDistanceKm: e.target.value === '' ? null : Number(e.target.value),
            })
          }
          className={selectCls}
          aria-label="Maximum distance"
        >
          {DISTANCE_OPTIONS.map((o) => (
            <option key={o.label} value={o.value ?? ''}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          value={filters.minWageUsd ?? ''}
          onChange={(e) =>
            onChange({
              ...filters,
              minWageUsd: e.target.value === '' ? null : Number(e.target.value),
            })
          }
          className={selectCls}
          aria-label="Minimum wage"
        >
          {WAGE_OPTIONS.map((o) => (
            <option key={o.label} value={o.value ?? ''}>
              {o.label}
            </option>
          ))}
        </select>

        <button type="button" onClick={() => toggleFlag('eveningOnly')} aria-pressed={filters.eveningOnly} className={flagBtn(filters.eveningOnly)}>
          🌙 Evening shifts
        </button>
        <button type="button" onClick={() => toggleFlag('weekendOnly')} aria-pressed={filters.weekendOnly} className={flagBtn(filters.weekendOnly)}>
          📅 Weekend
        </button>
        <button type="button" onClick={() => toggleFlag('noExperienceOnly')} aria-pressed={filters.noExperienceOnly} className={flagBtn(filters.noExperienceOnly)}>
          🌱 No experience
        </button>
        <button type="button" onClick={() => toggleFlag('verifiedOnly')} aria-pressed={filters.verifiedOnly} className={flagBtn(filters.verifiedOnly)}>
          ✓ Verified pay only
        </button>

        {(filters.categories.size > 0 ||
          filters.maxDistanceKm !== null ||
          filters.minWageUsd !== null ||
          filters.eveningOnly ||
          filters.weekendOnly ||
          filters.noExperienceOnly ||
          filters.verifiedOnly) && (
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_FILTERS, categories: new Set() })}
            className="ml-auto text-[11px] font-bold text-emerald-700 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>
    </div>
  );
}
