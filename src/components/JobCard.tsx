import { useState } from 'react';
import type { CurrencyCode, FxRates, JobListing } from '../types';
import { CATEGORIES } from '../lib/categories';
import { formatDistance, type JobWithDistance } from '../lib/geo';
import { buildContactTemplate, hasNoContact, mailtoLink } from '../lib/contact';
import { copyToClipboard } from '../lib/download';
import WageBadge from './WageBadge';

interface JobCardProps {
  entry: JobWithDistance;
  currency: CurrencyCode;
  rates: FxRates;
  selected: boolean;
  onSelect: (job: JobListing) => void;
  onReviewContract: (job: JobListing) => void;
}

const SOURCE_LABEL: Partial<Record<JobListing['source'], string>> = {
  overpass: 'Live map venue',
  arbeitnow: 'Public feed',
  business_post: 'Business post',
};

export default function JobCard({
  entry,
  currency,
  rates,
  selected,
  onSelect,
  onReviewContract,
}: JobCardProps) {
  const { job, distanceKm } = entry;
  const cat = CATEGORIES[job.category];
  const dist = formatDistance(distanceKm);
  const [copied, setCopied] = useState<string | null>(null);
  const shift = job.availableShifts[0];
  const sourceLabel = SOURCE_LABEL[job.source];
  const noContact = hasNoContact(job);

  const copy = async (label: string, value: string) => {
    if (await copyToClipboard(value)) {
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1800);
    }
  };

  return (
    <article
      onClick={() => onSelect(job)}
      aria-current={selected ? 'true' : undefined}
      className={`group cursor-pointer rounded-2xl bg-surface p-3.5 ring-1 transition hover:shadow-lift ${
        selected ? 'ring-2 ring-emerald-600 dark:ring-emerald-500' : 'ring-line'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${cat.chipSoft}`}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: cat.color }} />
              {cat.short}
            </span>
            {sourceLabel && (
              <span className="rounded-full bg-raised px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink3">
                {sourceLabel}
              </span>
            )}
            {job.noExperienceRequired && (
              <span className="rounded-full bg-infosoft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-infoink">
                No experience
              </span>
            )}
          </div>

          <h3 className="mt-1.5 truncate text-[15px] font-extrabold tracking-tight text-ink">
            {job.businessName}
          </h3>
          <p className="truncate text-[13px] font-medium text-ink3">{job.role}</p>
        </div>

        <div className="shrink-0 text-right">
          <WageBadge job={job} currency={currency} rates={rates} />
          <p className="mt-1.5 text-[12px] font-bold text-ink2 tabular">{dist.kmText}</p>
          {dist.walkText && (
            <p className="text-[11px] font-medium text-ink4">{dist.walkText}</p>
          )}
        </div>
      </div>

      {/* Available shifts */}
      <div className="mt-3">
        <p className="section-label mb-1">Available shifts</p>
        <div className="flex flex-wrap gap-1">
          {job.availableShifts.slice(0, 3).map((s, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 rounded-lg bg-panel px-2 py-1 text-[11px] font-semibold text-ink2 ring-1 ring-line"
            >
              {s.weekend && <span title="Weekend" className="text-ink4">📅</span>}
              {s.evening && <span title="Evening hours" className="text-ink4">🌙</span>}
              {s.label}
            </span>
          ))}
          {job.availableShifts.length > 3 && (
            <span className="px-1 py-1 text-[11px] font-bold text-ink4">
              +{job.availableShifts.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Contact */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {job.phone && (
          <>
            <a
              href={`tel:${job.phone.replace(/[^+\d]/g, '')}`}
              onClick={(e) => e.stopPropagation()}
              className="btn btn-accent rounded-full px-2.5 py-1 text-[11px]"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
              </svg>
              Call
            </a>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                copy('phone', job.phone!);
              }}
              className="btn btn-quiet rounded-full px-2 py-1 text-[11px]"
              title="Copy phone number"
            >
              {copied === 'phone' ? '✓ Copied' : 'Copy'}
            </button>
          </>
        )}

        {job.email && (
          <>
            <a
              href={mailtoLink(job, shift?.label)}
              onClick={(e) => e.stopPropagation()}
              className="btn btn-quiet rounded-full px-2.5 py-1 text-[11px]"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m2 7 10 6 10-6" />
              </svg>
              Email pitch
            </a>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const t = buildContactTemplate(job, shift?.label);
                copy('body', `${t.subject}\n\n${t.body}`);
              }}
              className="btn btn-quiet rounded-full px-2 py-1 text-[11px]"
              title="Copy the subject and message template"
            >
              {copied === 'body' ? '✓ Copied' : 'Copy text'}
            </button>
          </>
        )}

        {noContact && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-warnsoft px-2.5 py-1 text-[11px] font-bold text-warnink ring-1 ring-amber-500/25">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M3 21V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16" />
              <path d="M3 21h18" />
              <path d="M12 12h.01" />
            </svg>
            Phone/Email Not Listed — In-Person Walk-In
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onReviewContract(job);
        }}
        className="btn btn-solid mt-3 w-full py-2 text-xs"
      >
        Review Shift &amp; Contract Terms
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </button>
    </article>
  );
}
