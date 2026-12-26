import type { ContactTemplate, JobListing } from '../types';

/**
 * Pre-filled email pitch for a business. Falls back gracefully for open
 * venues that lack contact metadata (the UI then shows the walk-in notice).
 */
export function buildContactTemplate(
  job: JobListing,
  shiftLabel: string = 'available',
): ContactTemplate {
  const subject = `ShiftNear inquiry — ${job.role} at ${job.businessName}`;
  const body =
    `Hi ${job.businessName},\n\n` +
    `I saw your ${job.role} opening on ShiftNear and I'm interested in the ` +
    `${shiftLabel} shift. I'm a local student looking for flexible part-time work ` +
    `and I'd love to learn more about the role, pay, and how to get started.\n\n` +
    `Thanks,\nA ShiftNear student`;
  return { subject, body };
}

export function mailtoLink(job: JobListing, shiftLabel?: string): string {
  const { subject, body } = buildContactTemplate(job, shiftLabel);
  return `mailto:${job.email ?? ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Whether a venue has no usable public contact metadata. */
export function hasNoContact(job: JobListing): boolean {
  return !job.phone && !job.email;
}
