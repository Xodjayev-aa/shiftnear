import { jsPDF } from 'jspdf';
import type { ContractData } from './contract';

/**
 * Render a Shift Agreement as a printable A4 PDF and trigger a download.
 * Uses jsPDF (pure JS, works offline). The required disclaimer is included
 * verbatim at the bottom of every document.
 */
export function downloadContractPdf(contract: ContractData, filename: string): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 48;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const contentW = pageW - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('ShiftNear — Student Shift Agreement', margin, y);
  y += 20;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(110);
  doc.text(`Generated ${new Date(contract.generatedAt).toLocaleString()}`, margin, y);
  doc.setTextColor(0);
  y += 18;

  const rows: Array<[string, string]> = [
    ['Business', contract.businessName],
    ['Role', contract.role],
    ['Location', contract.address],
    ['Shift Schedule', contract.shiftLabel],
    ['Wage', contract.wageLine],
    ['Trial Shift', contract.trialShiftPolicy],
    ['Payment', contract.paymentFrequencyLabel],
    ['Contact', contract.contactLine],
  ];

  doc.setFontSize(11);
  for (const [k, v] of rows) {
    doc.setFont('helvetica', 'bold');
    const labelLines = doc.splitTextToSize(k, contentW * 0.28);
    doc.setFont('helvetica', 'normal');
    const valueLines = doc.splitTextToSize(v, contentW * 0.72);
    const blockH = Math.max(labelLines.length, valueLines.length) * 14 + 4;
    ensureSpace(blockH);
    doc.setFont('helvetica', 'bold');
    doc.text(labelLines, margin, y);
    doc.setFont('helvetica', 'normal');
    doc.text(valueLines, margin + contentW * 0.3, y);
    y += blockH;
  }

  ensureSpace(20);
  y += 6;
  doc.setFont('helvetica', 'bold');
  doc.text('Student Safety Guidelines', margin, y);
  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  for (const g of contract.safetyGuidelines) {
    const lines = doc.splitTextToSize(`• ${g}`, contentW);
    ensureSpace(lines.length * 13 + 2);
    doc.text(lines, margin, y);
    y += lines.length * 13 + 2;
  }

  // Disclaimer — always present.
  ensureSpace(60);
  y += 8;
  doc.setDrawColor(220);
  doc.line(margin, y, pageW - margin, y);
  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  const discLines = doc.splitTextToSize(contract.disclaimer, contentW);
  doc.text(discLines, margin, y);

  doc.save(filename);
}
