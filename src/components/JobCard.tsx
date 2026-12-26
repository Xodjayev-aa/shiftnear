import { useState } from 'react';
import type { CurrencyCode, FxRates, JobListing } from '../types';
import { CATEGORIES } from '../lib/categories';
import { formatDistance, type JobWithDistance } from '../lib/geo';
import { buildContactTemplate, mailtoLink } from '../lib/contact';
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

const SOURCE_LABEL: Record<JobListing['source'], string | null> = {
  seed: null,
  demo: null,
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

  const copy = async (label: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopied(label);
      window.setTimeout(() => setCopied(null), 1800);
    }
  };

  return (
    <article
      onClick={() => onSelect(job)}
      className={`cursor-pointer rounded-2xl bg-white p-3.5 shadow-sm ring-1 transition hover:shadow-md ${
        selected ? 'ring-2 ring-slate-900' : 'ring-slate-200'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${cat.chip}`}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: cat.color }} />
              {cat.short}
            </span>
            {sourceLabel && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-600 ring-1 ring-slate-200">
                {sourceLabel}
              </span>
            )}
            {job.noExperienceRequired && (
              <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-700 ring-1 ring-sky-200">
                No experience
              </span>
            )}
          </div>
          <h3 className="mt-1.5 truncate text-sm font-extrabold text-slate-900">
            {job.businessName}
          </h3>
          <p className="truncate text-xs font-medium text-slate-600">{job.role}</p>
        </div>
        <div className="shrink-0 text-right">
          <WageBadge job={job} currency={currency} rates={rates} />
          <p className="mt-1 text-[11px] font-bold text-slate-700 tabular-nums">{dist.kmText}</p>
          {dist.walkText && (
            <p className="text-[10px] font-medium text-slate-400">{dist.walkText}</p>
          )}
        </div>
      </div>

      {/* Available shifts */}
      <div className="mt-2.5">
        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
          Available shifts
        </p>
        <div className="mt-1 flex flex-wrap gap-1">
          {job.availableShifts.slice(0, 3).map((s, i) => (
            <span
              key={i}
              className="rounded-lg bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200"
            >
              {s.weekend && <span className="mr-1" aria-hidden="true">📅</span>}
              {s.evening && <span className="mr-1" aria-hidden="true">🌙</span>}
              {s.label}
            </span>
          ))}
          {job.availableShifts.length > 3 && (
            <span className="px-1 py-1 text-[11px] font-semibold text-slate-400">
              +{job.availableShifts.length - 3}
            </span>
          )}
        </div>
      </div>

      {/* Contact / walk-in */}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {job.phone ? (
          <>
            <a
              href={`tel:${job.phone.replace(/[^+\d]/g, '')}`}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
            >
              📞 Call
            </a>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                copy('phone', job.phone!);
              }}
              className="rounded-full bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
              title="Copy phone number"
            >
              {copied === 'phone' ? '✓ Copied' : 'Copy'}
            </button>
          </>
        ) : null}

        {job.email ? (
          <>
            <a
              href={mailtoLink(job, shift?.label)}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 ring-1 ring-slate-200 transition hover:bg-slate-100"
            >
              ✉️ Email pitch
            </a>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const t = buildContactTemplate(job, shift?.label);
                copy('body', `${t.subject}\n\n${t.body}`);
              }}
              className="rounded-full bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
              title="Copy email + pitch template"
            >
              {copied === 'body' ? '✓ Copied' : 'Copy pitch'}
            </button>
          </>
        ) : null}

        {!job.phone && !job.email && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900 ring-1 ring-amber-200">
            🚪 Phone/Email Not Listed — In-Person Walk-In
          </span>
        )}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onReviewContract(job);
        }}
        className="mt-2.5 w-full rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-700"
      >
        Review Shift &amp; Contract Terms →
      </button>
    </article>
  );
}
