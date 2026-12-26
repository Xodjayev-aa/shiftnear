import { DISCLAIMER_TEXT } from '../lib/contract';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm font-extrabold text-slate-900">ShiftNear</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Zero-login local student &amp; part-time shift finder. Map, pay, and contact
              details in one place — built to run entirely in your browser.
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
              Open data sources
            </p>
            <ul className="mt-1 space-y-0.5 text-xs font-medium text-slate-600">
              <li>Map tiles — OpenStreetMap</li>
              <li>Search — Nominatim (openstreetmap.org)</li>
              <li>Shops &amp; cafés — Overpass API (overpass-api.de)</li>
              <li>Exchange rates — Frankfurter (frankfurter.app)</li>
              <li>Public job feed — Arbeitnow (arbeitnow.com)</li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
              For students
            </p>
            <ul className="mt-1 space-y-0.5 text-xs font-medium text-slate-600">
              <li>✓ No unpaid trial shifts</li>
              <li>✓ 24-hour exam-week swap notice</li>
              <li>✓ Verify legal working-age rules</li>
              <li>✓ Keep a written copy of agreed terms</li>
            </ul>
          </div>
        </div>

        <div className="mt-5 rounded-2xl bg-amber-50 p-3.5 ring-1 ring-amber-200">
          <p className="text-[11px] leading-relaxed font-medium text-amber-900">
            {DISCLAIMER_TEXT}
          </p>
        </div>

        <p className="mt-4 text-[11px] text-slate-400">
          © {new Date().getFullYear()} ShiftNear · Informational demo project · Map data ©
          OpenStreetMap contributors.
        </p>
      </div>
    </footer>
  );
}
