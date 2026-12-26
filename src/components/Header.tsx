import type { CurrencyCode, FxRates } from '../types';
import { CURRENCIES } from '../lib/currency';

interface HeaderProps {
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  fx: FxRates;
  liveFeed: boolean;
  onToggleLiveFeed: (on: boolean) => void;
  onPostShift: () => void;
}

const CURRENCY_ORDER: CurrencyCode[] = ['USD', 'UZS', 'EUR', 'GBP'];

export default function Header({
  currency,
  onCurrencyChange,
  fx,
  liveFeed,
  onToggleLiveFeed,
  onPostShift,
}: HeaderProps) {
  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-3 py-2.5 sm:px-4">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z" fill="#10b981" />
              <circle cx="12" cy="9" r="3" fill="#fff" />
              <circle cx="12" cy="9" r="1.5" fill="#0f172a" />
            </svg>
          </span>
          <div className="leading-tight">
            <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
              ShiftNear
            </h1>
            <p className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Local student &amp; part-time shifts
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          {/* Data-source status pill */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
              fx.live
                ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                : 'bg-slate-100 text-slate-600 ring-slate-200'
            }`}
            title={fx.live ? 'Live exchange rates from Frankfurter' : 'Offline fallback exchange rates'}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${fx.live ? 'bg-emerald-500' : 'bg-slate-400'}`} />
            {fx.live ? 'Live FX' : 'Offline FX'}
          </span>

          {/* Currency switcher */}
          <div className="flex items-center rounded-full bg-slate-100 p-1 ring-1 ring-slate-200" role="group" aria-label="Currency">
            {CURRENCY_ORDER.map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onCurrencyChange(code)}
                aria-pressed={currency === code}
                className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${
                  currency === code
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {CURRENCIES[code].symbol}
                {code}
              </button>
            ))}
          </div>

          {/* Live feed toggle */}
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 ring-1 ring-slate-200">
            <input
              type="checkbox"
              checked={liveFeed}
              onChange={(e) => onToggleLiveFeed(e.target.checked)}
              className="h-3.5 w-3.5 accent-emerald-600"
            />
            <span className="text-xs font-semibold text-slate-700">
              Live public feed
            </span>
          </label>

          {/* Post a shift CTA */}
          <button
            type="button"
            onClick={onPostShift}
            className="rounded-full bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700"
          >
            + Post a Shift (30s)
          </button>
        </div>
      </div>
    </header>
  );
}
