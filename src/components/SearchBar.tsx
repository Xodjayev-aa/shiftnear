import { useEffect, useRef, useState } from 'react';
import type { GeoPoint } from '../types';
import { geocodeCity, type GeocodeResult } from '../lib/nominatim';
import { DEMO_LOCATIONS } from '../data/demoLocations';

interface SearchBarProps {
  onSelectLocation: (center: GeoPoint, label: string) => void;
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
    onSelectLocation(r.center, r.label);
    setQuery(r.label.split(',')[0]);
    setOpen(false);
    setResults([]);
  };

  return (
    <div className="rounded-2xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-col gap-2 sm:flex-row">
        {/* Search input + autocomplete */}
        <div className="relative flex-1">
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 ring-1 ring-slate-200 focus-within:ring-2 focus-within:ring-emerald-500">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-slate-400" aria-hidden="true">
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
              placeholder="Search city or neighborhood…"
              className="w-full bg-transparent py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
              aria-label="Search city or neighborhood"
            />
            {searching && (
              <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-slate-300 border-t-emerald-600" />
            )}
          </div>

          {open && results.length > 0 && (
            <ul className="absolute left-0 right-0 top-full z-30 mt-1 max-h-64 overflow-auto rounded-xl bg-white py-1 shadow-lg ring-1 ring-slate-200">
              {results.map((r, i) => (
                <li key={`${r.center.lat}-${r.center.lng}-${i}`}>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      if (blurTimerRef.current) window.clearTimeout(blurTimerRef.current);
                      pick(r);
                    }}
                    className="block w-full truncate px-3 py-2 text-left text-sm text-slate-700 hover:bg-emerald-50"
                  >
                    {r.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {open && noResults && !searching && (
            <div className="absolute left-0 right-0 top-full z-30 mt-1 rounded-xl bg-white px-3 py-2 text-sm text-slate-500 shadow-lg ring-1 ring-slate-200">
              No matches found. Check the spelling or try a demo location below.
            </div>
          )}
        </div>

        {/* Use My Location */}
        <button
          type="button"
          onClick={onUseMyLocation}
          disabled={locating}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-700 disabled:opacity-60"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
            <circle cx="12" cy="12" r="8" />
          </svg>
          {locating ? 'Locating…' : 'Use My Location'}
        </button>

        {/* Discover nearby venues */}
        <button
          type="button"
          onClick={onDiscoverNearby}
          disabled={discovering}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M3 9l9-6 9 6v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
            <path d="M9 21V12h6v9" />
          </svg>
          {discovering ? 'Searching…' : 'Discover Nearby Shops & Cafés'}
        </button>
      </div>

      {/* Active location + errors */}
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-xs font-semibold text-slate-500">
          📍 <span className="text-slate-800">{activeLabel}</span>
        </span>
        {locateError && <span className="text-xs font-medium text-red-600">{locateError}</span>}
        {discoverError && <span className="text-xs font-medium text-amber-700">{discoverError}</span>}
      </div>

      {/* Demo presets */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
          Demo locations
        </span>
        {DEMO_LOCATIONS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => onSelectLocation(d.center, d.label)}
            className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:bg-emerald-50 hover:text-emerald-800 hover:ring-emerald-200"
          >
            {d.label}
          </button>
        ))}
      </div>
    </div>
  );
}
