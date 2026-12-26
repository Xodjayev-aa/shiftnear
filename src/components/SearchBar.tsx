import { useEffect, useRef, useState } from 'react';
import type { GeoPoint } from '../types';
import { geocodeCity, type GeocodeResult } from '../lib/nominatim';
import { DEMO_LOCATIONS, DEMO_REGIONS, locationsInRegion, SEEDED_REGION } from '../data/demoLocations';

interface SearchBarProps {
  onSelectLocation: (center: GeoPoint, label: string, zoom?: number) => void;
  onUseMyLocation: () => void;
  locating: boolean;
  locateError: string | null;
  onDiscoverNearby: () => void;
  discovering: boolean;
  discoverError: string | null;
  activeLabel: string;
}

export default function SearchBar({
  onSelectLocation,
  onUseMyLocation,
  locating,
  locateError,
  onDiscoverNearby,
  discovering,
  discoverError,
  activeLabel,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [noResults, setNoResults] = useState(false);
  const [region, setRegion] = useState<string>(DEMO_REGIONS[0]);
  const debounceRef = useRef<number | null>(null);
  const blurTimerRef = useRef<number | null>(null);

  // Debounced Nominatim autocomplete.
  useEffect(() => {
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    const q = query.trim();
    if (q.length < 3) {
      setResults([]);
      setNoResults(false);
      return;
    }
    setSearching(true);
    debounceRef.current = window.setTimeout(async () => {
      const res = await geocodeCity(q, 5);
      setResults(res);
      setNoResults(res.length === 0);
      setOpen(true);
      setSearching(false);
    }, 450);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [query]);

  const pick = (r: GeocodeResult) => {
    onSelectLocation(r.center, r.label, 14);
    setQuery(r.label.split(',')[0]);
    setOpen(false);
    setResults([]);
  };

  const regionLocations = locationsInRegion(region);

  return (
    <section aria-label="Find shifts near a location" className="card p-3 sm:p-3.5">
      <div className="flex flex-col gap-2 lg:flex-row">
        {/* Search input + autocomplete */}
        <div className="relative lg:flex-1">
          <div className="flex items-center gap-2 rounded-xl bg-panel px-3 ring-1 ring-line transition focus-within:bg-surface focus-within:ring-2 focus-within:ring-emerald-500">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-ink4" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.5" y2="16.5" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => results.length > 0 && setOpen(true)}
              onBlur={() => {
                // Delay so a click on a result registers first.
                blurTimerRef.current = window.setTimeout(() => setOpen(false), 150);
              }}
              placeholder="Search a city or neighborhood…"
              className="w-full bg-transparent py-2.5 text-sm font-medium text-ink outline-none placeholder:font-normal placeholder:text-ink4"
              aria-label="Search city or neighborhood"
              autoComplete="off"
            />
            {searching && (
              <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-emerald-600" />
            )}
          </div>

          {open && results.length > 0 && (
            <ul className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto rounded-xl bg-surface py-1 shadow-lift ring-1 ring-line scroll-slim">
              {results.map((r, i) => (
                <li key={`${r.center.lat}-${r.center.lng}-${i}`}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
                      pick(r);
                    }}
                    className="flex w-full items-start gap-2 px-3 py-2 text-left text-[13px] font-medium text-ink2 transition hover:bg-panel hover:text-ink"
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mt-0.5 shrink-0 text-ink4" aria-hidden="true">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span className="line-clamp-2">{r.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {open && noResults && !searching && (
            <div className="absolute left-0 right-0 top-full z-30 mt-1.5 rounded-xl bg-surface px-3 py-2.5 text-[13px] font-medium text-ink3 shadow-lift ring-1 ring-line">
              No map match. Check the spelling, or use a preset below.
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={onUseMyLocation} disabled={locating} className="btn btn-solid flex-1 px-3.5 py-2.5 lg:flex-none">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <circle cx="12" cy="12" r="8" />
              <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22" />
            </svg>
            {locating ? 'Locating…' : 'Use My Location'}
          </button>

          <button type="button" onClick={onDiscoverNearby} disabled={discovering} className="btn btn-accent flex-1 px-3.5 py-2.5 lg:flex-none">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
              <path d="M9 21v-7h6v7" />
            </svg>
            {discovering ? 'Scanning map…' : 'Discover Nearby Shops & Cafés'}
          </button>
        </div>
      </div>

      {/* Active location + inline status */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold text-ink3">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span className="truncate text-ink2">{activeLabel}</span>
        </span>
        {locateError && <span className="text-xs font-semibold text-red-600 dark:text-red-400">{locateError}</span>}
        {discoverError && <span className="text-xs font-semibold text-warnink">{discoverError}</span>}
      </div>

      {/* Presets, grouped by region */}
      <div className="mt-3 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="section-label">Instant demo locations</span>
          <div className="flex items-center gap-1.5">
            <label htmlFor="region-select" className="sr-only">
              Choose a region
            </label>
            <select
              id="region-select"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="cursor-pointer rounded-full bg-panel py-1 pl-2.5 pr-2 text-[11px] font-bold text-ink2 outline-none ring-1 ring-line transition hover:ring-ink4"
            >
              {DEMO_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <span className="text-[11px] font-semibold text-ink4">
              {regionLocations.length} {regionLocations.length === 1 ? 'place' : 'places'}
            </span>
          </div>
          {region !== SEEDED_REGION && (
            <span className="text-[11px] font-medium text-ink4">
              Sample listings are Tashkent-based — use{' '}
              <span className="font-bold">Discover Nearby</span> here for real venues.
            </span>
          )}
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {regionLocations.map((d) => {
            const active = activeLabel === d.label;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelectLocation(d.center, d.label, d.zoom)}
                aria-pressed={active}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  active
                    ? 'bg-solid text-onsolid ring-1 ring-solid'
                    : 'bg-panel text-ink2 ring-1 ring-line hover:text-ink hover:ring-ink4'
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        <p className="mt-2 text-[11px] font-medium text-ink4">
          {DEMO_LOCATIONS.length} presets across {DEMO_REGIONS.length} regions · or type any
          address above
        </p>
      </div>
    </section>
  );
}
