import { useRef, useState } from 'react';
import type { GeoPoint, JobCategory, JobListing, PaymentFrequency, WageType } from '../types';
import { CATEGORY_LIST } from '../lib/categories';
import { geocodeCity, type GeocodeResult } from '../lib/nominatim';
import { addPostedJob } from '../lib/storage';
import { buildContract } from '../lib/contract';
import { downloadContractPdf } from '../lib/pdf';
import { downloadTextFile, slugify } from '../lib/download';

interface PostShiftModalProps {
  center: GeoPoint;
  onClose: () => void;
  onPosted: (job: JobListing) => void;
}

const inputCls =
  'w-full rounded-xl bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-emerald-500';
const labelCls = 'block text-[11px] font-bold uppercase tracking-wide text-slate-500';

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
  const [shifts, setShifts] = useState('Mon/Wed/Fri 16:00–21:00');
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
  const searchTimer = useRef<number | null>(null);

  const runGeocode = async (q: string) => {
    setGeocoding(true);
    setGeoMsg(null);
    const res = await geocodeCity(q, 5);
    setCandidates(res);
    setGeocoding(false);
    if (res.length === 0) {
      setGeoMsg('No map match — using the current map center instead.');
    }
  };

  // Nominatim autocomplete for the shop address.
  const onAddressChange = (v: string) => {
    setAddress(v);
    if (searchTimer.current) window.clearTimeout(searchTimer.current);
    if (v.trim().length < 4) {
      setCandidates([]);
      return;
    }
    searchTimer.current = window.setTimeout(() => runGeocode(v), 550);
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
    const all = addPostedJob(job);
    void all;
    setPosted(job);
    onPosted(job);
  };

  const makeFlyer = (job: JobListing) => {
    const shift = job.availableShifts[0]?.label ?? 'Flexible';
    const c = buildContract(job, shift, 'USD', {
      base: 'USD',
      rates: { USD: 1, EUR: 0.92, GBP: 0.79, UZS: 12750 },
      fetchedAt: null,
      live: false,
    });
    return c;
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Post an open shift"
    >
      <div
        className="animate-slide-up max-h-[92vh] w-full max-w-xl overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
              For local businesses
            </p>
            <h2 className="text-lg font-extrabold text-slate-900">Post a Shift (30s)</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-white p-2 text-slate-500 ring-1 ring-slate-200 hover:text-slate-900"
            aria-label="Close"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="scroll-slim max-h-[calc(92vh-150px)] overflow-y-auto px-4 py-4">
          {posted ? (
            <div>
              <div className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
                <p className="text-sm font-extrabold text-emerald-900">
                  ✓ Your shift is live on the map
                </p>
                <p className="mt-1 text-xs font-medium text-emerald-800">
                  {posted.businessName} · {posted.role} · saved to this device (no account needed).
                </p>
              </div>

              {/* Window flyer preview */}
              <div className="mt-3 rounded-2xl border-2 border-dashed border-slate-300 p-4 text-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  Printable window flyer / share card
                </p>
                <p className="mt-2 text-xl font-extrabold text-slate-900">{posted.businessName}</p>
                <p className="text-sm font-bold text-slate-600">{posted.role}</p>
                <p className="mt-1 text-xs text-slate-500">{posted.address}</p>
                <p className="mt-2 inline-block rounded-xl bg-slate-900 px-3 py-1.5 text-sm font-extrabold text-white">
                  {posted.wageConfidence === 'verified'
                    ? `$${posted.baseWageAmount.toFixed(2)}/${posted.wageType === 'hourly' ? 'hr' : 'shift'} · Verified`
                    : `~$${posted.approxRangeUsd?.min}–$${posted.approxRangeUsd?.max}/hr · Approx.`}
                </p>
                <ul className="mt-2 space-y-0.5 text-xs font-semibold text-slate-600">
                  {posted.availableShifts.map((s, i) => (
                    <li key={i}>{s.label}</li>
                  ))}
                </ul>
                <p className="mt-2 text-[11px] font-bold text-slate-700">
                  {posted.phone ? `📞 ${posted.phone}` : ''} {posted.email ? `· ✉️ ${posted.email}` : ''}
                </p>
                <p className="mt-2 text-[10px] font-medium text-slate-400">
                  WE'RE HIRING — Ask in person or apply via ShiftNear
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => downloadContractPdf(makeFlyer(posted), `flyer-${slugify(posted.businessName)}.pdf`)}
                  className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  ⬇ Download flyer (PDF)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadTextFile(
                      `flyer-${slugify(posted.businessName)}.md`,
                      `# WE'RE HIRING — ${posted.businessName}\n\n## ${posted.role}\n\n${posted.address}\n\n${posted.availableShifts
                        .map((s) => `- ${s.label}`)
                        .join('\n')}\n\n${contractWageLine(posted)}\n\n${
                        posted.phone ? `Call: ${posted.phone}\n\n` : ''
                      }${posted.email ? `Email: ${posted.email}\n\n` : ''}---\n\n> ${
                        makeFlyer(posted).disclaimer
                      }\n`,
                      'text/markdown',
                    )
                  }
                  className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-700"
                >
                  ⬇ Share card (Markdown)
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="ml-auto rounded-xl px-3 py-2 text-xs font-bold text-slate-500 hover:text-slate-900"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls} htmlFor="ps-name">Business name *</label>
                  <input id="ps-name" className={inputCls} value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Brew & Bean Café" />
                </div>
                <div>
                  <label className={labelCls} htmlFor="ps-role">Role *</label>
                  <input id="ps-role" className={inputCls} value={role} onChange={(e) => setRole(e.target.value)} placeholder="Weekend Barista" />
                </div>
              </div>

              <div>
                <span className={labelCls} id="ps-category-label">Category</span>
                <div className="mt-1 flex flex-wrap gap-1.5" role="group" aria-labelledby="ps-category-label">
                  {CATEGORY_LIST.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      aria-pressed={category === c.id}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-bold ring-1 transition ${
                        category === c.id ? `${c.chip} ring-current` : 'bg-white text-slate-600 ring-slate-200'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={labelCls} htmlFor="ps-address">Address / map pin</label>
                <input
                  id="ps-address"
                  className={inputCls}
                  value={address}
                  onChange={(e) => onAddressChange(e.target.value)}
                  placeholder="Type an address to drop the pin (Nominatim)…"
                />
                {geocoding && <p className="mt-1 text-[11px] font-semibold text-slate-400">Finding on map…</p>}
                {candidates.length > 0 && (
                  <ul className="mt-1 divide-y divide-slate-100 rounded-xl bg-white ring-1 ring-slate-200">
                    {candidates.slice(0, 4).map((c, i) => (
                      <li key={i}>
                        <button type="button" onClick={() => useCandidate(c)} className="block w-full truncate px-3 py-1.5 text-left text-[12px] font-medium text-slate-700 hover:bg-emerald-50">
                          {c.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {geoMsg && <p className="mt-1 text-[11px] font-semibold text-amber-700">{geoMsg}</p>}
                <p className="mt-1 text-[11px] text-slate-500">
                  Pin: <span className="font-bold text-slate-700">{pinSource}</span> ({pin.lat.toFixed(4)}, {pin.lng.toFixed(4)})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPin(center);
                    setPinSource('Current map center');
                  }}
                  className="mt-1 text-[11px] font-bold text-emerald-700 hover:underline"
                >
                  Reset pin to current map center
                </button>
              </div>

              <div>
                <label className={labelCls} htmlFor="ps-shifts">Available shifts (one per line)</label>
                <textarea
                  id="ps-shifts"
                  className={`${inputCls} h-20 resize-none`}
                  value={shifts}
                  onChange={(e) => setShifts(e.target.value)}
                  placeholder={'Mon/Wed/Fri 16:00–21:00\nWeekend Brunch 09:00–15:00\nFlexible Exam-Week Swap'}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls} htmlFor="ps-paytype">Pay type</label>
                  <select id="ps-paytype" className={inputCls} value={wageType} onChange={(e) => setWageType(e.target.value as WageType)}>
                    <option value="hourly">Hourly</option>
                    <option value="per_shift">Per shift</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls} htmlFor="ps-payment">Payment frequency</label>
                  <select id="ps-payment" className={inputCls} value={payment} onChange={(e) => setPayment(e.target.value as PaymentFrequency)}>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
                  <input type="checkbox" checked={verified} onChange={(e) => setVerified(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                  This is a confirmed wage (shows a Verified Rate badge)
                </label>
                {verified ? (
                  <div className="mt-2">
                    <label className={labelCls} htmlFor="ps-exact">Exact wage (USD)</label>
                    <input id="ps-exact" className={inputCls} value={exactWage} onChange={(e) => setExactWage(e.target.value)} inputMode="decimal" />
                  </div>
                ) : (
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div>
                      <label className={labelCls} htmlFor="ps-min">Approx. min (USD)</label>
                      <input id="ps-min" className={inputCls} value={approxMin} onChange={(e) => setApproxMin(e.target.value)} inputMode="decimal" />
                    </div>
                    <div>
                      <label className={labelCls} htmlFor="ps-max">Approx. max (USD)</label>
                      <input id="ps-max" className={inputCls} value={approxMax} onChange={(e) => setApproxMax(e.target.value)} inputMode="decimal" />
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls} htmlFor="ps-phone">Phone (optional)</label>
                  <input id="ps-phone" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998 90 123 4567" />
                </div>
                <div>
                  <label className={labelCls} htmlFor="ps-email">Email (optional)</label>
                  <input id="ps-email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jobs@cafe.uz" />
                </div>
              </div>

              <div>
                <label className={labelCls} htmlFor="ps-trial">Trial shift policy</label>
                <input id="ps-trial" className={inputCls} value={trialPolicy} onChange={(e) => setTrialPolicy(e.target.value)} />
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
                <input type="checkbox" checked={noExperience} onChange={(e) => setNoExperience(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                No experience required
              </label>

              <p className="rounded-xl bg-amber-50 p-2.5 text-[11px] font-medium leading-relaxed text-amber-900 ring-1 ring-amber-200">
                Postings are stored only in this browser (localStorage) — no account, no server. ShiftNear listings
                remain informational; final wages and terms must be agreed in writing with the student.
              </p>
            </div>
          )}
        </div>

        {!posted && (
          <div className="flex items-center gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3">
            <button
              type="button"
              onClick={submit}
              disabled={!businessName.trim() || !role.trim()}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
            >
              Publish to live map
            </button>
            <button type="button" onClick={onClose} className="rounded-xl px-3 py-2 text-sm font-bold text-slate-500 hover:text-slate-900">
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Local helper for the markdown flyer wage line. */
function contractWageLine(job: JobListing): string {
  if (job.wageConfidence === 'verified') {
    return `Pay: $${job.baseWageAmount.toFixed(2)}/${job.wageType === 'hourly' ? 'hr' : 'shift'} (Verified Rate)`;
  }
  return `Pay: ~$${job.approxRangeUsd?.min ?? job.baseWageAmount}–$${
    job.approxRangeUsd?.max ?? job.baseWageAmount
  }/${job.wageType === 'hourly' ? 'hr' : 'shift'} (Approx. benchmark estimate)`;
}
