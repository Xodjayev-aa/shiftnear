import { useMemo, useState } from 'react';
import type { CurrencyCode, FxRates, JobListing } from '../types';
import {
  buildContract,
  contractToMarkdown,
  contractToPlainText,
} from '../lib/contract';
import { downloadContractPdf } from '../lib/pdf';
import { downloadTextFile, slugify } from '../lib/download';
import { CATEGORIES } from '../lib/categories';
import { mailtoLink } from '../lib/contact';
import WageBadge from './WageBadge';

interface ContractModalProps {
  job: JobListing;
  currency: CurrencyCode;
  rates: FxRates;
  onClose: () => void;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-3 border-b border-slate-100 py-2 text-sm sm:grid-cols-[140px_1fr]">
      <dt className="font-bold text-slate-500">{label}</dt>
      <dd className="font-semibold text-slate-900">{value}</dd>
    </div>
  );
}

export default function ContractModal({ job, currency, rates, onClose }: ContractModalProps) {
  const [shiftLabel, setShiftLabel] = useState(job.availableShifts[0]?.label ?? 'Flexible');
  const cat = CATEGORIES[job.category];

  const contract = useMemo(
    () => buildContract(job, shiftLabel, currency, rates),
    [job, shiftLabel, currency, rates],
  );

  const base = `shiftnear-${slugify(job.businessName)}-${slugify(shiftLabel)}`;

  const downloadPdf = () => downloadContractPdf(contract, `${base}.pdf`);
  const downloadMd = () => downloadTextFile(`${base}.md`, contractToMarkdown(contract), 'text/markdown');
  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(contractToPlainText(contract));
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Student Shift Agreement preview"
    >
      <div
        className="animate-slide-up max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
              Student Shift Agreement · Mini-Contract Preview
            </p>
            <h2 className="truncate text-lg font-extrabold text-slate-900">{job.businessName}</h2>
            <p className="truncate text-xs font-semibold text-slate-500">
              {job.role} · <span className={`rounded px-1.5 py-0.5 ${cat.chip}`}>{cat.label}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full bg-white p-2 text-slate-500 ring-1 ring-slate-200 hover:text-slate-900"
            aria-label="Close"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="scroll-slim max-h-[calc(92vh-180px)] overflow-y-auto px-4 py-4 sm:px-5">
          {/* Shift picker */}
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
              Select the shift you want to review
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {job.availableShifts.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setShiftLabel(s.label)}
                  aria-pressed={shiftLabel === s.label}
                  className={`rounded-xl px-2.5 py-1.5 text-[12px] font-bold ring-1 transition ${
                    shiftLabel === s.label
                      ? 'bg-slate-900 text-white ring-slate-900'
                      : 'bg-white text-slate-700 ring-slate-200 hover:ring-slate-400'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Contract body */}
          <div className="mt-4 rounded-2xl border border-slate-200 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-400">Pay</span>
              <WageBadge job={job} currency={currency} rates={rates} />
            </div>
            <dl className="mt-2">
              <Field label="Business" value={contract.businessName} />
              <Field label="Role" value={contract.role} />
              <Field label="Location" value={contract.address} />
              <Field label="Shift Schedule" value={contract.shiftLabel} />
              <Field label="Wage" value={contract.wageLine} />
              <Field label="Trial Shift" value={contract.trialShiftPolicy} />
              <Field label="Payment" value={contract.paymentFrequencyLabel} />
              <Field label="Contact" value={contract.contactLine} />
            </dl>
          </div>

          {/* Safety guidelines */}
          <div className="mt-3 rounded-2xl bg-emerald-50 p-3.5 ring-1 ring-emerald-200">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
              Student Safety Guidelines
            </p>
            <ul className="mt-1.5 space-y-1">
              {contract.safetyGuidelines.map((g, i) => (
                <li key={i} className="flex gap-2 text-[12px] font-medium text-emerald-900">
                  <span aria-hidden="true" className="text-emerald-600">✓</span>
                  <span className="capitalize-first">{g}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Disclaimer — required inside every mini-contract */}
          <div className="mt-3 rounded-2xl bg-amber-50 p-3.5 ring-1 ring-amber-200">
            <p className="text-[11px] leading-relaxed font-medium text-amber-900">
              {contract.disclaimer}
            </p>
          </div>

          {/* Quick contact row */}
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {job.phone && (
              <a
                href={`tel:${job.phone.replace(/[^+\d]/g, '')}`}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
              >
                📞 Call {job.phone}
              </a>
            )}
            {job.email && (
              <a
                href={mailtoLink(job, shiftLabel)}
                className="inline-flex items-center gap-1 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-700"
              >
                ✉️ Email quick pitch
              </a>
            )}
            {!job.phone && !job.email && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900 ring-1 ring-amber-300">
                🚪 Phone/Email Not Listed — In-Person Walk-In
              </span>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={downloadPdf}
            className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
          >
            ⬇ Download Printable Shift Summary (PDF)
          </button>
          <button
            type="button"
            onClick={downloadMd}
            className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-slate-700"
          >
            ⬇ Markdown
          </button>
          <button
            type="button"
            onClick={copyText}
            className="rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100"
          >
            Copy as text
          </button>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto rounded-xl px-3 py-2 text-xs font-bold text-slate-500 hover:text-slate-900"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
