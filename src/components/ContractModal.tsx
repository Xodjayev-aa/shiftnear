import { useMemo, useState } from 'react';
import type { CurrencyCode, FxRates, JobListing } from '../types';
import { buildContract, contractToMarkdown, contractToPlainText } from '../lib/contract';
import { convertedWageForContract } from '../lib/wages';
import { copyToClipboard, downloadTextFile, slugify } from '../lib/download';
import { CATEGORIES } from '../lib/categories';
import { hasNoContact, mailtoLink } from '../lib/contact';
import Modal from './Modal';
import WageBadge from './WageBadge';

interface ContractModalProps {
  job: JobListing;
  currency: CurrencyCode;
  rates: FxRates;
  onClose: () => void;
}

function Field({ label, value, wide = true }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`grid gap-1.5 border-b border-line py-2 last:border-0 sm:gap-3 ${wide ? 'sm:grid-cols-[128px_1fr]' : ''}`}>
      <dt className="text-[11px] font-bold uppercase tracking-wide text-ink4 sm:text-[12px] sm:normal-case sm:tracking-normal sm:text-ink3">
        {label}
      </dt>
      <dd className="text-sm font-semibold leading-snug text-ink">{value}</dd>
    </div>
  );
}

export default function ContractModal({ job, currency, rates, onClose }: ContractModalProps) {
  const [shiftLabel, setShiftLabel] = useState(job.availableShifts[0]?.label ?? 'Flexible');
  const [copied, setCopied] = useState(false);
  // jsPDF is ~350 kB, so it is imported on demand the first time a user
  // actually asks for a PDF instead of on every page load.
  const [pdfBusy, setPdfBusy] = useState(false);
  const cat = CATEGORIES[job.category];

  const contract = useMemo(
    () => buildContract(job, shiftLabel, currency, rates),
    [job, shiftLabel, currency, rates],
  );

  // Secondary readout of the underlying USD figure, so switching currency can
  // never make someone forget what the listing was originally quoted as.
  const usdBase = convertedWageForContract(job, 'USD', rates);

  const base = `shiftnear-${slugify(job.businessName)}-${slugify(shiftLabel)}`;

  const onDownloadPdf = async () => {
    setPdfBusy(true);
    try {
      const { downloadContractPdf } = await import('../lib/pdf');
      downloadContractPdf(contract, `${base}.pdf`);
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <Modal label="Student Shift Agreement preview" onClose={onClose}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 border-b border-line bg-panel px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <p className="section-label text-emerald-700 dark:text-emerald-400">
            Student Shift Agreement · Mini-Contract Preview
          </p>
          <h2 className="mt-0.5 truncate text-lg font-extrabold tracking-tight text-ink">
            {job.businessName}
          </h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-ink3">
            <span>{job.role}</span>
            <span className="text-ink4">·</span>
            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${cat.chipSoft}`}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: cat.color }} />
              {cat.label}
            </span>
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close dialog" className="btn btn-quiet shrink-0 rounded-full p-2">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="scroll-slim flex-1 overflow-y-auto px-4 py-4 sm:px-5">
        {/* Shift picker */}
        <div>
          <p className="section-label mb-1.5">Choose the shift to review</p>
          <div className="flex flex-wrap gap-1.5">
            {job.availableShifts.map((s, i) => {
              const active = shiftLabel === s.label;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setShiftLabel(s.label)}
                  aria-pressed={active}
                  className={`rounded-xl px-2.5 py-1.5 text-[12px] font-bold ring-1 transition ${
                    active
                      ? 'bg-solid text-onsolid ring-solid'
                      : 'bg-panel text-ink2 ring-line hover:text-ink hover:ring-ink4'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Contract body */}
        <div className="print-outline mt-4 rounded-2xl border border-line bg-surface p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="section-label">Pay</span>
            <div className="flex items-center gap-2">
              {currency !== 'USD' && (
                <span className="text-[11px] font-semibold text-ink4 tabular">
                  ≈ ${usdBase.toFixed(2)} USD base
                </span>
              )}
              <WageBadge job={job} currency={currency} rates={rates} />
            </div>
          </div>
          <dl className="mt-2">
            <Field label="Business" value={contract.businessName} />
            <Field label="Role" value={contract.role} />
            <Field label="Location" value={contract.address} />
            <Field label="Shift" value={contract.shiftLabel} />
            <Field label="Wage" value={contract.wageLine} />
            <Field label="Trial shift" value={contract.trialShiftPolicy} />
            <Field label="Payment" value={contract.paymentFrequencyLabel} />
            <Field label="Contact" value={contract.contactLine} />
          </dl>
        </div>

        {/* Safety guidelines */}
        <div className="print-outline mt-3 rounded-2xl bg-oksoft p-3.5 ring-1 ring-emerald-500/20">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-okink">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
            Student Safety Guidelines
          </p>
          <ul className="mt-2 space-y-1.5">
            {contract.safetyGuidelines.map((g, i) => (
              <li key={i} className="flex gap-2 text-[12.5px] font-medium leading-snug text-okink">
                <span aria-hidden="true" className="mt-px shrink-0 font-bold">✓</span>
                <span className="capitalize-first">{g}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Required disclaimer, inside every mini-contract */}
        <div className="print-outline mt-3 rounded-2xl bg-warnsoft p-3.5 ring-1 ring-amber-500/25">
          <p className="text-[11.5px] font-medium leading-relaxed text-warnink">
            {contract.disclaimer}
          </p>
        </div>

        {/* Direct contact */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {job.phone && (
            <a href={`tel:${job.phone.replace(/[^+\d]/g, '')}`} className="btn btn-accent rounded-full px-3 py-1.5 text-xs">
              📞 Call {job.phone}
            </a>
          )}
          {job.email && (
            <a href={mailtoLink(job, shiftLabel)} className="btn btn-solid rounded-full px-3 py-1.5 text-xs">
              ✉️ Email quick pitch
            </a>
          )}
          {hasNoContact(job) && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-warnsoft px-3 py-1.5 text-xs font-bold text-warnink ring-1 ring-amber-500/25">
              🚪 Phone/Email Not Listed — In-Person Walk-In
            </span>
          )}
        </div>
      </div>

      {/* Actions — screen only; the PDF and the browser print view are the
          paper artefacts. */}
      <div className="no-print flex flex-wrap items-center gap-2 border-t border-line bg-panel px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={onDownloadPdf}
          disabled={pdfBusy}
          className="btn btn-accent px-3.5 py-2 text-xs"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3v12M7 11l5 5 5-5" />
            <path d="M4 20h16" />
          </svg>
          {pdfBusy ? 'Preparing PDF…' : 'Download Printable Shift Summary (PDF)'}
        </button>
        <button
          type="button"
          onClick={() => downloadTextFile(`${base}.md`, contractToMarkdown(contract), 'text/markdown')}
          className="btn btn-solid px-3.5 py-2 text-xs"
        >
          Markdown
        </button>
        <button
          type="button"
          onClick={async () => {
            if (await copyToClipboard(contractToPlainText(contract))) {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1800);
            }
          }}
          className="btn btn-quiet px-3 py-2 text-xs"
        >
          {copied ? '✓ Copied' : 'Copy as text'}
        </button>
        <button type="button" onClick={onClose} className="btn btn-ghost ml-auto px-2 py-2 text-xs">
          Close
        </button>
      </div>
    </Modal>
  );
}
