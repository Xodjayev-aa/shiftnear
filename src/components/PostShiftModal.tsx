import { useRef, useState } from 'react';
import type { GeoPoint, JobCategory, JobListing, PaymentFrequency, WageType } from '../types';
import { CATEGORY_LIST } from '../lib/categories';
import { geocodeCity, type GeocodeResult } from '../lib/nominatim';
import { addPostedJob, buildFlyerText } from '../lib/storage';
import { buildContract } from '../lib/contract';
import { copyToClipboard, downloadTextFile, slugify } from '../lib/download';
import { FALLBACK_RATES } from '../lib/currency';
import Modal from './Modal';

interface PostShiftModalProps {
  center: GeoPoint;
  onClose: () => void;
  onPosted: (job: JobListing) => void;
}

/** Offline-safe rate set used when stamping the flyer's contract copy. */
const STATIC_FX = {
  base: 'USD' as const,
  rates: { ...FALLBACK_RATES },
  fetchedAt: null,
  live: false,
};

export default function PostShiftModal({ center, onClose, onPosted }: PostShiftModalProps) {
  const [businessName, setBusinessName] = useState('');
  const [role, setRole] = useState('');
  const [category, setCategory] = useState<JobCategory>('cafe_restaurant');
  const [address, setAddress] = useState('');
  const [pin, setPin] = useState<GeoPoint>(center);
  const [pinSource, setPinSource] = useState('Current map center');
  const [candidates, setCandidates] = useState<GeocodeResult[]>([]);
  const [geocoding, setGeocoding] = useState(false);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);
  const [shifts, setShifts] = useState('Mon/Wed/Fri 16:00–21:00\nWeekend Brunch 09:00–15:00');
  const [wageType, setWageType] = useState<WageType>('hourly');
  const [verified, setVerified] = useState(true);
  const [exactWage, setExactWage] = useState('13');
  const [approxMin, setApproxMin] = useState('11');
  const [approxMax, setApproxMax] = useState('14');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [payment, setPayment] = useState<PaymentFrequency>('weekly');
  const [trialPolicy, setTrialPolicy] = useState('One paid 1-hour trial shift at the agreed rate.');
  const [noExperience, setNoExperience] = useState(true);
  const [posted, setPosted] = useState<JobListing | null>(null);
  const [flyerCopied, setFlyerCopied] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const searchTimer = useRef<number | null>(null);

  const onAddressChange = (v: string) => {
    setAddress(v);
    if (searchTimer.current) window.clearTimeout(searchTimer.current);
    if (v.trim().length < 4) {
      setCandidates([]);
      return;
    }
    searchTimer.current = window.setTimeout(async () => {
      setGeocoding(true);
      setGeoMsg(null);
      const res = await geocodeCity(v, 5);
      setCandidates(res);
      setGeocoding(false);
      if (res.length === 0) setGeoMsg('No map match yet — the current map center will be used.');
    }, 550);
  };

  const useCandidate = (c: GeocodeResult) => {
    setPin(c.center);
    setPinSource(c.label);
    setAddress(c.label.split(',')[0]);
    setCandidates([]);
  };

  const submit = () => {
    if (!businessName.trim() || !role.trim()) return;
    const min = Number(approxMin) || 10;
    const max = Number(approxMax) || min + 3;
    const exact = Number(exactWage) || 0;

    const job: JobListing = {
      id: `business-${Date.now()}`,
      businessName: businessName.trim(),
      category,
      role: role.trim(),
      description: 'Posted directly by a local business via ShiftNear.',
      location: pin,
      address: address.trim() || pinSource,
      baseWageAmount: verified ? exact : (min + max) / 2,
      wageType,
      wageConfidence: verified ? 'verified' : 'approx',
      approxRangeUsd: verified ? undefined : { min, max },
      availableShifts: shifts
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((label) => ({
          label,
          evening: /1[6-9]:|2[0-3]:|evening/i.test(label),
          weekend: /sat|sun|weekend/i.test(label),
        })),
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      paymentFrequency: payment,
      trialShiftPolicy: trialPolicy.trim() || 'Confirm trial terms with the business.',
      noExperienceRequired: noExperience,
      source: 'business_post',
    };

    addPostedJob(job);
    setPosted(job);
    onPosted(job);
  };

  const flyerContract = posted ? buildContract(posted, posted.availableShifts[0]?.label ?? 'Flexible', 'USD', STATIC_FX) : null;
  const flyerBase = posted ? `shiftnear-flyer-${slugify(posted.businessName)}` : 'shiftnear-flyer';

  const onDownloadFlyer = async () => {
    if (!flyerContract) return;
    setPdfBusy(true);
    try {
      const { downloadContractPdf } = await import('../lib/pdf');
      downloadContractPdf(flyerContract, `${flyerBase}.pdf`);
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <Modal label="Post an open shift" onClose={onClose}>
      <div className="flex items-start justify-between gap-3 border-b border-line bg-panel px-4 py-3 sm:px-5">
        <div>
          <p className="section-label text-emerald-700 dark:text-emerald-400">For local businesses</p>
          <h2 className="mt-0.5 text-lg font-extrabold tracking-tight text-ink">Post a Shift · 30 seconds</h2>
          <p className="mt-0.5 text-xs font-medium text-ink3">
            No account. Your listing is saved in this browser and appears on the map immediately.
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close dialog" className="btn btn-quiet shrink-0 rounded-full p-2">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="scroll-slim flex-1 overflow-y-auto px-4 py-4 sm:px-5">
        {posted && flyerContract ? (
          <div>
            <div className="rounded-2xl bg-oksoft p-4 ring-1 ring-emerald-500/25">
              <p className="flex items-center gap-2 text-sm font-extrabold text-okink">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                Your shift is live on the map
              </p>
              <p className="mt-1 text-xs font-medium text-okink/90">
                {posted.businessName} · {posted.role} — stored in this browser only.
              </p>
            </div>

            {/* Printable window flyer */}
            <div className="print-outline mt-3 rounded-2xl border-2 border-dashed border-line p-5 text-center">
              <p className="section-label">Printable window flyer · share card</p>
              <p className="mt-3 text-2xl font-extrabold uppercase tracking-tight text-ink">
                We&apos;re hiring
              </p>
              <p className="mt-1 text-lg font-extrabold text-ink">{posted.businessName}</p>
              <p className="text-sm font-bold text-ink3">{posted.role}</p>
              <p className="mt-1 text-xs font-medium text-ink3">{posted.address}</p>
              <p className="mt-3 inline-block rounded-xl bg-solid px-4 py-2 text-base font-extrabold text-onsolid tabular">
                {posted.wageConfidence === 'verified'
                  ? `$${posted.baseWageAmount.toFixed(2)}/${posted.wageType === 'hourly' ? 'hr' : 'shift'} · Verified`
                  : `~$${posted.approxRangeUsd?.min}–$${posted.approxRangeUsd?.max}/${posted.wageType === 'hourly' ? 'hr' : 'shift'} · Approx.`}
              </p>
              <ul className="mt-3 space-y-0.5 text-[13px] font-bold text-ink2">
                {posted.availableShifts.map((s, i) => (
                  <li key={i}>{s.label}</li>
                ))}
              </ul>
              <p className="mt-3 text-[12px] font-bold text-ink">
                {posted.phone ? `📞 ${posted.phone}` : ''}
                {posted.phone && posted.email ? '   ' : ''}
                {posted.email ? `✉️ ${posted.email}` : ''}
              </p>
              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-ink4">
                Ask in person or apply via ShiftNear — shiftnear-web.vercel.app
              </p>
            </div>

            <div className="no-print mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onDownloadFlyer}
                disabled={pdfBusy}
                className="btn btn-accent px-3.5 py-2 text-xs"
              >
                {pdfBusy ? 'Preparing PDF…' : '⬇ Download flyer (PDF)'}
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(`${flyerBase}.md`, flyerMarkdown(posted, flyerContract.disclaimer), 'text/markdown')
                }
                className="btn btn-solid px-3.5 py-2 text-xs"
              >
                ⬇ Share card (Markdown)
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (await copyToClipboard(buildFlyerText(posted))) {
                    setFlyerCopied(true);
                    window.setTimeout(() => setFlyerCopied(false), 1800);
                  }
                }}
                className="btn btn-quiet px-3 py-2 text-xs"
              >
                {flyerCopied ? '✓ Copied' : 'Copy flyer text'}
              </button>
              <button type="button" onClick={onClose} className="btn btn-ghost ml-auto px-2 py-2 text-xs">
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="ps-name">
                  Business name *
                </label>
                <input id="ps-name" className="input mt-1" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Brew & Bean Café" />
              </div>
              <div>
                <label className="field-label" htmlFor="ps-role">
                  Role *
                </label>
                <input id="ps-role" className="input mt-1" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Weekend Barista" />
              </div>
            </div>

            <div>
              <span className="field-label" id="ps-category-label">
                Category
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-labelledby="ps-category-label">
                {CATEGORY_LIST.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    aria-pressed={category === c.id}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 transition ${
                      category === c.id ? c.chipOn : 'bg-panel text-ink2 ring-line hover:text-ink hover:ring-ink4'
                    }`}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="ps-address">
                Address / map pin
              </label>
              <div className="relative mt-1">
                <input
                  id="ps-address"
                  className="input"
                  value={address}
                  onChange={(e) => onAddressChange(e.target.value)}
                  placeholder="Type an address to drop the pin (OpenStreetMap)…"
                  autoComplete="off"
                />
                {geocoding && (
                  <span className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-line border-t-emerald-600" />
                )}
              </div>
              {candidates.length > 0 && (
                <ul className="scroll-slim mt-1.5 max-h-44 divide-y divide-line overflow-y-auto rounded-xl bg-surface py-1 ring-1 ring-line">
                  {candidates.slice(0, 5).map((c, i) => (
                    <li key={i}>
                      <button type="button" onClick={() => useCandidate(c)} className="block w-full truncate px-3 py-1.5 text-left text-[12px] font-medium text-ink2 hover:bg-panel hover:text-ink">
                        {c.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {geoMsg && <p className="mt-1 text-[11px] font-semibold text-warnink">{geoMsg}</p>}
              <p className="mt-1.5 text-[11px] font-medium text-ink3">
                Pin: <span className="font-bold text-ink2">{pinSource}</span>{' '}
                <span className="tabular text-ink4">({pin.lat.toFixed(4)}, {pin.lng.toFixed(4)})</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setPin(center);
                  setPinSource('Current map center');
                }}
                className="mt-1 text-[11px] font-bold text-emerald-700 hover:underline dark:text-emerald-400"
              >
                Reset pin to current map center
              </button>
            </div>

            <div>
              <label className="field-label" htmlFor="ps-shifts">
                Available shifts <span className="normal-case font-medium">(one per line)</span>
              </label>
              <textarea
                id="ps-shifts"
                className="input mt-1 h-24 resize-none font-medium"
                value={shifts}
                onChange={(e) => setShifts(e.target.value)}
                placeholder={'Mon/Wed/Fri 16:00–21:00\nWeekend Brunch 09:00–15:00\nFlexible Exam-Week Swap'}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="ps-paytype">
                  Pay type
                </label>
                <select id="ps-paytype" className="input mt-1" value={wageType} onChange={(e) => setWageType(e.target.value as WageType)}>
                  <option value="hourly">Hourly</option>
                  <option value="per_shift">Per shift</option>
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="ps-payment">
                  Payment frequency
                </label>
                <select id="ps-payment" className="input mt-1" value={payment} onChange={(e) => setPayment(e.target.value as PaymentFrequency)}>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>

            <div className="rounded-2xl bg-panel p-3 ring-1 ring-line">
              <label className="flex items-start gap-2.5 text-sm font-bold text-ink">
                <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} className="mt-0.5 h-4 w-4 accent-emerald-600" />
                <span>
                  This is a confirmed wage
                  <span className="mt-0.5 block text-[11px] font-medium text-ink3">
                    Shows a green Verified Rate badge. Untick to publish an estimated range, which is
                    labelled Approx. automatically.
                  </span>
                </span>
              </label>

              {verified ? (
                <div className="mt-3">
                  <label className="field-label" htmlFor="ps-exact">
                    Exact wage (USD)
                  </label>
                  <input id="ps-exact" className="input mt-1" value={exactWage} onChange={(e) => setExactWage(e.target.value)} inputMode="decimal" />
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div>
                    <label className="field-label" htmlFor="ps-min">
                      Approx. min (USD)
                    </label>
                    <input id="ps-min" className="input mt-1" value={approxMin} onChange={(e) => setApproxMin(e.target.value)} inputMode="decimal" />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="ps-max">
                      Approx. max (USD)
                    </label>
                    <input id="ps-max" className="input mt-1" value={approxMax} onChange={(e) => setApproxMax(e.target.value)} inputMode="decimal" />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor="ps-phone">
                  Phone <span className="normal-case font-medium">(optional)</span>
                </label>
                <input id="ps-phone" className="input mt-1" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998 90 123 45 67" />
              </div>
              <div>
                <label className="field-label" htmlFor="ps-email">
                  Email <span className="normal-case font-medium">(optional)</span>
                </label>
                <input id="ps-email" className="input mt-1" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jobs@cafe.uz" />
              </div>
            </div>

            <div>
              <label className="field-label" htmlFor="ps-trial">
                Trial shift policy
              </label>
              <input id="ps-trial" className="input mt-1" value={trialPolicy} onChange={(e) => setTrialPolicy(e.target.value)} />
            </div>

            <label className="flex items-start gap-2.5 text-sm font-bold text-ink">
              <input type="checkbox" checked={noExperience} onChange={(e) => setNoExperience(e.target.checked)} className="mt-0.5 h-4 w-4 accent-emerald-600" />
              <span>
                No experience required
                <span className="mt-0.5 block text-[11px] font-medium text-ink3">
                  Shows a filterable badge — helpful for first-time job seekers.
                </span>
              </span>
            </label>

            <p className="rounded-xl bg-warnsoft p-3 text-[11.5px] font-medium leading-relaxed text-warnink ring-1 ring-amber-500/20">
              Postings are stored only in this browser (localStorage) — no account, no server, and
              nothing is shared with other visitors. ShiftNear listings remain informational; final
              wages and terms must be agreed in writing with the student.
            </p>
          </div>
        )}
      </div>

      {!posted && (
        <div className="no-print flex items-center gap-2 border-t border-line bg-panel px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={submit}
            disabled={!businessName.trim() || !role.trim()}
            className="btn btn-accent px-4 py-2 text-sm"
          >
            Publish to live map
          </button>
          <button type="button" onClick={onClose} className="btn btn-ghost px-3 py-2 text-sm">
            Cancel
          </button>
          {(!businessName.trim() || !role.trim()) && (
            <span className="ml-auto text-[11px] font-semibold text-ink4">Business name and role are required</span>
          )}
        </div>
      )}
    </Modal>
  );
}

/** Markdown version of the window flyer, disclaimer included. */
function flyerMarkdown(job: JobListing, disclaimer: string): string {
  const lines = [
    "# WE'RE HIRING",
    '',
    `## ${job.businessName}`,
    '',
    `**${job.role}**`,
    '',
    job.address ? `📍 ${job.address}` : '',
    '',
    job.wageConfidence === 'verified'
      ? `**Pay:** $${job.baseWageAmount.toFixed(2)}/${job.wageType === 'hourly' ? 'hr' : 'shift'} (Verified Rate)`
      : `**Pay:** ~$${job.approxRangeUsd?.min ?? job.baseWageAmount}–$${
          job.approxRangeUsd?.max ?? job.baseWageAmount
        }/${job.wageType === 'hourly' ? 'hr' : 'shift'} (Approx. benchmark estimate)`,
    '',
    '**Available shifts**',
    ...job.availableShifts.map((s) => `- ${s.label}`),
    '',
    `**Payment:** ${job.paymentFrequency}`,
    job.phone ? `**Call:** ${job.phone}` : '',
    job.email ? `**Email:** ${job.email}` : '',
    '',
    `Posted via ShiftNear — ${new Date().toLocaleDateString()}`,
    '',
    '---',
    '',
    `> ${disclaimer}`,
    '',
  ];
  return lines.filter((l) => l !== '').join('\n');
}
