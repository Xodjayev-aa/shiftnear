import type {
  CurrencyCode,
  FxRates,
  JobListing,
  PaymentFrequency,
  WageConfidence,
} from '../types';
import { getWageDisplay } from './wages';

/**
 * Non-negotiable legal / accuracy / student-safety disclaimer. This exact
 * string MUST appear in every Mini-Contract Preview and in every exported
 * PDF and Markdown file.
 */
export const DISCLAIMER_TEXT =
  "Informational & Demo Notice: ShiftNear provides informational shift summaries and estimated ('Approx.') wage benchmarks only. Nothing on this platform constitutes a legally binding employment contract, legal advice, or guaranteed job offer. Some listings are sample or community-submitted entries; students and employers must independently verify final wages, legal working-age rules, tax/labor regulations, and written employment terms before starting work.";

export const SAFETY_GUIDELINES: string[] = [
  'no unpaid trial shifts — any trial must be paid at least the agreed rate.',
  'exam-week swap: give the employer at least 24 hours notice to swap or cancel a shift.',
  'confirm your legal working-age rules and any required work permit before starting.',
  'keep a written copy of agreed wages, hours, and payment terms.',
  'trust your instincts: never share sensitive personal documents via unverified channels.',
];

const FREQUENCY_LABEL: Record<PaymentFrequency, string> = {
  daily: 'Paid daily',
  weekly: 'Paid weekly',
  monthly: 'Paid monthly',
};

export interface ContractData {
  businessName: string;
  role: string;
  address: string;
  shiftLabel: string;
  wageLine: string;
  wageConfidence: WageConfidence;
  trialShiftPolicy: string;
  paymentFrequency: PaymentFrequency;
  paymentFrequencyLabel: string;
  contactLine: string;
  safetyGuidelines: string[];
  generatedAt: string;
  disclaimer: string;
}

function contactSummary(job: JobListing): string {
  if (job.phone || job.email) {
    const parts: string[] = [];
    if (job.phone) parts.push(`Phone: ${job.phone}`);
    if (job.email) parts.push(`Email: ${job.email}`);
    return parts.join('  ·  ');
  }
  if (job.isOpenVenue) {
    return 'Phone/Email Not Listed — In-Person Walk-In (open venue discovered on the map).';
  }
  return 'Contact details not listed — ask in person or via the business listing.';
}

/**
 * Build a plain-English Student Shift Agreement / mini-contract from a job,
 * the chosen shift, and the active currency/rates. Pure and deterministic so
 * it is trivially unit-testable.
 */
export function buildContract(
  job: JobListing,
  selectedShiftLabel: string,
  currency: CurrencyCode,
  rates: FxRates,
  now: Date = new Date(),
): ContractData {
  const wage = getWageDisplay(job, currency, rates);
  const wageLine =
    job.wageConfidence === 'verified'
      ? `Verified Rate: ${wage.label}`
      : `Approx. ${wage.label} (automated local benchmark estimate — confirm with the business)`;

  return {
    businessName: job.businessName,
    role: job.role,
    address: job.address,
    shiftLabel: selectedShiftLabel,
    wageLine,
    wageConfidence: job.wageConfidence,
    trialShiftPolicy: job.trialShiftPolicy,
    paymentFrequency: job.paymentFrequency,
    paymentFrequencyLabel: FREQUENCY_LABEL[job.paymentFrequency],
    contactLine: contactSummary(job),
    safetyGuidelines: SAFETY_GUIDELINES,
    generatedAt: now.toISOString(),
    disclaimer: DISCLAIMER_TEXT,
  };
}

/** Quote a line for Markdown output. */
function md(lines: Array<[string, string | string[]]>): string {
  const out: string[] = [];
  for (const [k, v] of lines) {
    if (Array.isArray(v)) {
      out.push(`**${k}**`);
      for (const item of v) out.push(`- ${item}`);
    } else {
      out.push(`**${k}:** ${v}`);
    }
  }
  return out.join('\n');
}

/** Render a contract as a downloadable Markdown document. */
export function contractToMarkdown(c: ContractData): string {
  const head =
    `# ShiftNear — Student Shift Agreement (Mini-Contract)\n\n` +
    `> Generated ${new Date(c.generatedAt).toLocaleString()}\n\n`;
  const body = md([
    ['Business', c.businessName],
    ['Role', c.role],
    ['Location', c.address],
    ['Shift Schedule', c.shiftLabel],
    ['Wage', c.wageLine],
    ['Trial Shift', c.trialShiftPolicy],
    ['Payment', c.paymentFrequencyLabel],
    ['Contact', c.contactLine],
    ['Student Safety Guidelines', c.safetyGuidelines],
  ]);
  return `${head}${body}\n\n---\n\n> ${c.disclaimer}\n`;
}

/** Render a contract as plain text (used for print / PDF / clipboard). */
export function contractToPlainText(c: ContractData): string {
  const lines: string[] = [];
  lines.push('SHIFTNEAR — STUDENT SHIFT AGREEMENT (MINI-CONTRACT)');
  lines.push(`Generated ${new Date(c.generatedAt).toLocaleString()}`);
  lines.push('='.repeat(60));
  lines.push(`Business:         ${c.businessName}`);
  lines.push(`Role:             ${c.role}`);
  lines.push(`Location:         ${c.address}`);
  lines.push(`Shift Schedule:   ${c.shiftLabel}`);
  lines.push(`Wage:             ${c.wageLine}`);
  lines.push(`Trial Shift:      ${c.trialShiftPolicy}`);
  lines.push(`Payment:          ${c.paymentFrequencyLabel}`);
  lines.push(`Contact:          ${c.contactLine}`);
  lines.push('');
  lines.push('STUDENT SAFETY GUIDELINES');
  lines.push('-'.repeat(60));
  c.safetyGuidelines.forEach((g, i) => lines.push(`${i + 1}. ${g}`));
  lines.push('');
  lines.push('-'.repeat(60));
  lines.push(c.disclaimer);
  return lines.join('\n');
}

/** True when the disclaimer text is present in a rendered document. */
export function documentIncludesDisclaimer(text: string): boolean {
  return text.includes(
    'Informational & Demo Notice: ShiftNear provides informational shift summaries',
  );
}
