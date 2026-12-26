import type { JobListing } from '../types';

const POSTINGS_KEY = 'shiftnear:postings:v1';

/** Load business-posted shifts saved in localStorage (empty array if none). */
export function loadPostedJobs(): JobListing[] {
  try {
    const raw = localStorage.getItem(POSTINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as JobListing[];
  } catch {
    return [];
  }
}

/** Persist the full list of business-posted shifts. */
export function savePostedJobs(jobs: JobListing[]): void {
  try {
    localStorage.setItem(POSTINGS_KEY, JSON.stringify(jobs));
  } catch {
    /* storage full / unavailable — fail silently */
  }
}

/** Add a single posting and return the updated list. */
export function addPostedJob(job: JobListing): JobListing[] {
  const current = loadPostedJobs();
  const next = [job, ...current];
  savePostedJobs(next);
  return next;
}

/** Build a printable window flyer / share card as plain text. */
export function buildFlyerText(job: JobListing): string {
  const lines = [
    'SHIFTNEAR · OPEN SHIFT',
    '='.repeat(40),
    job.businessName,
    job.role,
    '',
    `Where: ${job.address}`,
    job.wageConfidence === 'verified'
      ? `Pay: ${job.baseWageAmount} USD/${job.wageType === 'hourly' ? 'hr' : 'shift'} (Verified)`
      : `Pay: approx ${job.approxRangeUsd?.min ?? job.baseWageAmount}–${job.approxRangeUsd?.max ?? job.baseWageAmount} USD/${job.wageType === 'hourly' ? 'hr' : 'shift'} (estimate)`,
    `Shifts: ${job.availableShifts.map((s) => s.label).join('; ')}`,
    `Payment: ${job.paymentFrequency}`,
    job.phone ? `Call: ${job.phone}` : '',
    job.email ? `Email: ${job.email}` : '',
    '',
    'Posted via ShiftNear — local student & part-time shift finder.',
  ];
  return lines.filter((l) => l !== '').join('\n');
}
