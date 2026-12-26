import { DISCLAIMER_TEXT } from '../lib/contract';

const SOURCES: Array<[string, string]> = [
  ['Map tiles', 'OpenStreetMap'],
  ['Address search', 'Nominatim'],
  ['Shops & cafés', 'Overpass API'],
  ['Exchange rates', 'Frankfurter'],
  ['Public job feed', 'Arbeitnow'],
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <p className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-ink">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-600">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7z" fill="#fff" fillOpacity="0.95" />
                </svg>
              </span>
              ShiftNear
            </p>
            <p className="mt-2 max-w-sm text-xs font-medium leading-relaxed text-ink3">
              A zero-login, browser-only finder for local student and part-time shifts: transparent
              pay, one-tap contact, and a plain-English shift summary you can print.
            </p>
          </div>

          <div>
            <p className="section-label mb-1.5">Open data sources</p>
            <ul className="space-y-1 text-xs font-medium text-ink3">
              {SOURCES.map(([label, provider]) => (
                <li key={label} className="flex gap-1.5">
                  <span className="text-ink4">·</span>
                  <span>
                    {label} — <span className="font-semibold text-ink2">{provider}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="section-label mb-1.5">Student safety</p>
            <ul className="space-y-1 text-xs font-medium text-ink3">
              <li className="flex gap-1.5">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span> No unpaid trial shifts
              </li>
              <li className="flex gap-1.5">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span> 24-hour exam-week swap notice
              </li>
              <li className="flex gap-1.5">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span> Check legal working-age rules
              </li>
              <li className="flex gap-1.5">
                <span className="text-emerald-600 dark:text-emerald-400">✓</span> Keep a written copy of terms
              </li>
            </ul>
          </div>

          <div>
            <p className="section-label mb-1.5">Your data</p>
            <ul className="space-y-1 text-xs font-medium text-ink3">
              <li>No sign-up, no profile</li>
              <li>Nothing is sent to a server</li>
              <li>Posts live only in this browser</li>
              <li>Location is used only to sort distances</li>
            </ul>
          </div>
        </div>

        {/* Required notice, repeated here and inside every export. */}
        <div className="mt-6 rounded-2xl bg-panel p-4 ring-1 ring-line">
          <p className="section-label mb-1 text-warnink">Informational &amp; demo notice</p>
          <p className="text-[11.5px] font-medium leading-relaxed text-ink3">{DISCLAIMER_TEXT}</p>
        </div>

        <p className="mt-5 text-[11px] font-medium text-ink4">
          © {new Date().getFullYear()} ShiftNear · Informational demo project · Map data ©
          OpenStreetMap contributors, ODbL.
        </p>
      </div>
    </footer>
  );
}
