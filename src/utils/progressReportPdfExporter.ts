import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  formatLongDate,
  InteractiveProgressReport,
  OverallRagStatus,
} from './progressReportGenerator';

const NAVY: [number, number, number] = [16, 38, 83];
const GOLD: [number, number, number] = [217, 154, 36];
const SLATE_BG: [number, number, number] = [244, 246, 249];
const TEXT_DARK: [number, number, number] = [36, 50, 71];
const TEXT_MUTED: [number, number, number] = [100, 116, 139];

function ragRgb(status: OverallRagStatus): {
  fill: [number, number, number];
  text: [number, number, number];
} {
  if (status === 'GREEN') {
    return { fill: [220, 252, 231], text: [22, 101, 52] };
  }
  if (status === 'AMBER') {
    return { fill: [254, 243, 199], text: [146, 64, 14] };
  }
  return { fill: [254, 226, 226], text: [153, 27, 27] };
}

function formatEgpPdf(amount: number, showPlusSign = false): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : showPlusSign && rounded > 0 ? '+' : '';
  return `${sign}${Math.abs(rounded).toLocaleString('en-US')} EGP`;
}

function formatSignedPercent(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  const sign = rounded > 0 ? '+' : '';
  return `${sign}${rounded.toFixed(1)}%`;
}

export function exportInteractiveProgressReportPdf(
  report: InteractiveProgressReport
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 36;
  const contentWidth = pageWidth - margin * 2;

  const getFinalY = (fallback: number): number => {
    const last = (doc as jsPDF & { lastAutoTable?: { finalY?: number } }).lastAutoTable;
    return last?.finalY ?? fallback;
  };

  const ensureSpace = (yPos: number, neededHeight: number): number => {
    if (yPos + neededHeight > pageHeight - 48) {
      doc.addPage();
      return 44;
    }
    return yPos;
  };

  const drawSectionHeading = (title: string, yPos: number): number => {
    const y = ensureSpace(yPos, 48);
    doc.setFillColor(...NAVY);
    doc.rect(margin, y, contentWidth, 20, 'F');
    doc.setFillColor(...GOLD);
    doc.rect(margin, y, 4, 20, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text(title, margin + 12, y + 13.5);
    return y + 26;
  };

  // Top Institutional Banner
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, pageWidth, 84, 'F');
  doc.setFillColor(...GOLD);
  doc.rect(0, 84, pageWidth, 3.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...GOLD);
  doc.text('MASAR — University Career & Employability Hub', margin, 28);

  doc.setFontSize(15);
  doc.setTextColor(255, 255, 255);
  doc.text('Cumulative Progress Status Report', margin, 49);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(226, 232, 240);
  doc.text(
    `Reporting Date: ${formatLongDate(report.reportDate)} (${report.reportDate})   |   Reporting Period: ${report.reportingPeriodLabel}`,
    margin,
    68
  );

  // Overall Project Status Callout
  let cursorY = 102;
  const overallColors = ragRgb(report.overallStatus);
  doc.setFillColor(...overallColors.fill);
  doc.roundedRect(margin, cursorY, contentWidth, 34, 4, 4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...overallColors.text);
  doc.text(
    `OVERALL PROJECT STATUS: ${report.overallStatus}`,
    margin + 12,
    cursorY + 21
  );
  cursorY += 48;

  // Report Summary Table (Items 1 - 11)
  cursorY = drawSectionHeading('Executive Progress Summary', cursorY);
  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 5.5,
      textColor: TEXT_DARK,
      lineColor: [226, 232, 240],
    },
    headStyles: { fillColor: SLATE_BG, textColor: NAVY, fontStyle: 'bold' },
    head: [['Report Indicator', 'Current Value']],
    body: [
      ['Reporting Date', `${formatLongDate(report.reportDate)} (${report.reportDate})`],
      ['Reporting Period', report.reportingPeriodLabel],
      ['Overall Project Status', report.overallStatus],
      ['Planned Work (%)', `${report.plannedWorkPercent.toFixed(1)}%`],
      ['Actual Work (%)', `${report.actualWorkPercent.toFixed(1)}%`],
      ['Schedule Variance (Actual - Planned)', formatSignedPercent(report.scheduleVariancePercent)],
      ['Schedule Status', report.scheduleStatus],
      ['Planned Cost (EGP)', formatEgpPdf(report.plannedCostEgp)],
      ['Actual Cost (EGP)', formatEgpPdf(report.actualCostEgp)],
      [
        'Budget Variance (Actual - Planned)',
        `${formatEgpPdf(report.budgetVarianceEgp, true)} (${formatSignedPercent(report.budgetVariancePercent)})`,
      ],
      ['Budget Status', report.budgetStatus],
    ],
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 205 },
    },
    didParseCell: (data) => {
      if (data.section !== 'body' || data.column.index !== 1) return;
      const val = String(data.cell.raw || '');
      if (val === 'GREEN' || val === 'AMBER' || val === 'RED') {
        const colors = ragRgb(val);
        data.cell.styles.fillColor = colors.fill;
        data.cell.styles.textColor = colors.text;
        data.cell.styles.fontStyle = 'bold';
      }
    },
  });
  cursorY = getFinalY(cursorY) + 16;

  // Tasks Due by Selected Date (Item 12)
  cursorY = drawSectionHeading(
    `Tasks Due by Selected Date (${report.tasksDue.length} Tasks)`,
    cursorY
  );

  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: {
      fontSize: 7.5,
      cellPadding: 4,
      textColor: TEXT_DARK,
      lineColor: [226, 232, 240],
    },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontStyle: 'bold' },
    head: [['ID', 'WBS', 'Task Name', 'Owner', 'Planned Start', 'Planned Finish', 'Status']],
    body:
      report.tasksDue.length > 0
        ? report.tasksDue.map((t) => [
            t.id,
            t.wbsId,
            t.name,
            t.assignedTo,
            t.startDate,
            t.dueDate,
            t.demoStatus,
          ])
        : [['—', '—', `No tasks have a planned finish date on or before ${report.reportDate}.`, '—', '—', '—', '—']],
    columnStyles: {
      0: { cellWidth: 32, fontStyle: 'bold' },
      1: { cellWidth: 34 },
      2: { cellWidth: 165 },
      3: { cellWidth: 82 },
      4: { cellWidth: 58 },
      5: { cellWidth: 58 },
      6: { cellWidth: 94 },
    },
  });

  // Page Footer across all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(
      `MASAR Project Management Dashboard · Progress Report (${report.reportingPeriodLabel})`,
      margin,
      pageHeight - 20
    );
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 20, { align: 'right' });
  }

  doc.save(`MASAR_Progress_Report_${report.reportDate}.pdf`);
}
