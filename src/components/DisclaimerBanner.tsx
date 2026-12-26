import { useState } from 'react';
import { DISCLAIMER_TEXT } from '../lib/contract';

/**
 * The non-negotiable legal / accuracy / student-safety notice.
 *
 * Deliberately styled as a calm, permanent product ribbon — the same register
 * as a "preview environment" strip — rather than an alert: neutral surface, a
 * thin accent rule instead of a full amber box, secondary-weight copy, and an
 * optional explainer. It must stay readable and always present, but it should
 * never read like something broke.
 */
export default function DisclaimerBanner() {
  const [open, setOpen] = useState(false);

  return (
    <aside
      aria-label="Informational and demo notice"
      className="relative border-b border-line bg-surface"
    >
      {/* Thin accent rule — a designed marker, not a warning stripe. */}
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[3px] bg-amber-400/80" />

      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-3 py-2.5 sm:flex-row sm:items-start sm:gap-3 sm:px-5">
        <span className="mt-px inline-flex shrink-0 items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-warnsoft text-warnink ring-1 ring-amber-500/25">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
              <path d="M12 16v-5" />
              <path d="M12 8h.01" />
              <circle cx="12" cy="12" r="9.5" />
            </svg>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-warnink">
            Informational &amp; demo notice
          </span>
        </span>

        <div className="min-w-0 flex-1">
          {/* Full required text, kept as one unbroken string on purpose. */}
          <p className="text-[11.5px] leading-[1.55] font-medium text-ink3 sm:text-xs">
            {DISCLAIMER_TEXT}
          </p>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-300"
          >
            {open ? 'Hide' : 'Why am I seeing this?'}
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          {open && (
            <div className="animate-fade-in mt-2 grid gap-2 rounded-xl bg-panel p-3 text-[11.5px] font-medium leading-relaxed text-ink2 ring-1 ring-line sm:grid-cols-3">
              <div>
                <p className="section-label mb-1">Sample data</p>
                <p>
                  Many listings are illustrative entries so you can explore the map, filters and
                  contract preview without an account.
                </p>
              </div>
              <div>
                <p className="section-label mb-1">Approx. pay</p>
                <p>
                  Amber ranges are automated local benchmark estimates, not employer-confirmed
                  wages. Green figures are marked Verified.
                </p>
              </div>
              <div>
                <p className="section-label mb-1">Before you start</p>
                <p>
                  Confirm pay, hours, legal working-age rules and written terms directly with the
                  business. ShiftNear is not a party to any agreement.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
