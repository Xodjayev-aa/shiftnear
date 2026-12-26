import type { CurrencyCode, FxRates } from '../types';
import type { ThemeMode, ThemePreference } from '../lib/theme';
import { CURRENCIES } from '../lib/currency';

interface HeaderProps {
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
  fx: FxRates;
  liveFeed: boolean;
  onToggleLiveFeed: (on: boolean) => void;
  onPostShift: () => void;
  theme: ThemeMode;
  themePreference: ThemePreference;
  onThemeChange: (p: ThemePreference) => void;
}

const CURRENCY_ORDER: CurrencyCode[] = ['USD', 'UZS', 'EUR', 'GBP'];

export default function Header({
  currency,
  onCurrencyChange,
  fx,
  liveFeed,
  onToggleLiveFeed,
  onPostShift,
  theme,
  themePreference,
  onThemeChange,
}: HeaderProps) {
  const nextTheme = () => onThemeChange(theme === 'dark' ? 'light' : 'dark');

  return (
    <header className="sticky top-0 z-[500] border-b border-line bg-surface/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2.5 px-3 py-2.5 sm:px-5">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 shadow-sm shadow-emerald-600/25">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z" fill="#fff" fillOpacity="0.95" />
              <circle cx="12" cy="9" r="3" fill="#065f46" />
            </svg>
          </span>
          <div className="leading-tight">
            <h1 className="flex items-center gap-1.5 text-[17px] font-extrabold tracking-tight text-ink">
              ShiftNear
              <span className="hidden rounded bg-raised px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink3 sm:inline">
                Demo
              </span>
            </h1>
            <p className="hidden text-[11px] font-medium text-ink3 md:block">
              Student &amp; part-time shifts near you
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          {/* Data-source status */}
          <span
            className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 sm:inline-flex ${
              fx.live ? 'bg-oksoft text-okink ring-emerald-500/25' : 'bg-raised text-ink3 ring-line'
            }`}
            title={fx.live ? 'Exchange rates fetched live from Frankfurter' : 'Using cached fallback exchange rates'}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${fx.live ? 'bg-emerald-500' : 'bg-ink4'}`} />
            {fx.live ? 'Live FX' : 'Offline FX'}
          </span>

          {/* Currency switcher */}
          <div
            className="flex items-center gap-0.5 rounded-full bg-panel p-1 ring-1 ring-line"
            role="group"
            aria-label="Display currency"
          >
            {CURRENCY_ORDER.map((code) => {
              const active = currency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  aria-pressed={active}
                  title={CURRENCIES[code].label}
                  className={`min-w-[46px] rounded-full px-2 py-1 text-[11px] font-bold transition ${
                    active
                      ? 'bg-solid text-onsolid shadow-sm'
                      : 'text-ink3 hover:text-ink'
                  }`}
                >
                  {CURRENCIES[code].symbol}&nbsp;{code}
                </button>
              );
            })}
          </div>

          {/* Live public feed toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={liveFeed}
            onClick={() => onToggleLiveFeed(!liveFeed)}
            className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1.5 text-[11px] font-bold ring-1 transition ${
              liveFeed
                ? 'bg-infosoft text-infoink ring-sky-500/25'
                : 'bg-panel text-ink3 ring-line hover:text-ink'
            }`}
            title="Load the public part-time job feed (Arbeitnow). Falls back silently offline."
          >
            <span
              className={`relative h-3.5 w-6 rounded-full transition ${
                liveFeed ? 'bg-sky-500' : 'bg-line'
              }`}
            >
              <span
                className={`absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white transition-all ${
                  liveFeed ? 'left-[13px]' : 'left-0.5'
                }`}
              />
            </span>
            Live feed
          </button>

          {/* Theme toggle */}
          <div className="flex items-center rounded-full bg-panel p-1 ring-1 ring-line">
            <button
              type="button"
              onClick={nextTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Day mode' : 'Night mode'}
              className="flex h-7 w-7 items-center justify-center rounded-full text-ink3 transition hover:bg-raised hover:text-ink"
            >
              {theme === 'dark' ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4.2" />
                  <path d="M12 2v2.2M12 19.8V22M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2 12h2.2M19.8 12H22M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6" />
                </svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20.5 14.3A8.5 8.5 0 0 1 9.7 3.5a8.5 8.5 0 1 0 10.8 10.8z" />
                </svg>
              )}
            </button>
            <select
              value={themePreference}
              onChange={(e) => onThemeChange(e.target.value as ThemePreference)}
              aria-label="Theme preference"
              className="cursor-pointer bg-transparent pr-1 text-[11px] font-bold text-ink3 outline-none hover:text-ink"
            >
              <option value="system">System</option>
              <option value="light">Day</option>
              <option value="dark">Night</option>
            </select>
          </div>

          {/* Post a shift CTA */}
          <button
            type="button"
            onClick={onPostShift}
            className="btn btn-accent rounded-full px-3.5 py-1.5 text-xs shadow-sm shadow-emerald-600/25"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Post a Shift
            <span className="hidden font-semibold opacity-80 sm:inline">· 30s</span>
          </button>
        </div>
      </div>
    </header>
  );
}
