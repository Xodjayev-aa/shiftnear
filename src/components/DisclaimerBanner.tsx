import { DISCLAIMER_TEXT } from '../lib/contract';

/**
 * Non-intrusive but always-visible legal / accuracy / student-safety notice.
 * The exact required text is shown in full.
 */
export default function DisclaimerBanner() {
  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900">
      <div className="mx-auto max-w-7xl px-3 py-2 sm:px-4">
        <p className="flex items-start gap-2 text-[11px] leading-snug sm:text-xs">
          <span aria-hidden="true" className="mt-0.5 shrink-0 text-amber-600">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </span>
          <span>{DISCLAIMER_TEXT}</span>
        </p>
      </div>
    </div>
  );
}
