export type ApprovalStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Changes Required';

export const APPROVAL_STATUS_OPTIONS: ApprovalStatus[] = [
  'Pending',
  'Approved',
  'Rejected',
  'Changes Required',
];

export const SIGNATURE_CONFIRMATION_PRESETS: string[] = [
  'Pending signature',
  'Commitment confirmed',
  'Signature recorded',
  'Name entered as confirmation',
];

export interface ApprovalCommitmentRecord {
  id: string;
  role: string;
  name: string;
  signatureConfirmation: string;
  date: string; // Preserved verbatim as recorded (e.g., "31/11/2026" or "YYYY-MM-DD")
  approvalStatus: ApprovalStatus;
  isSupervisor?: boolean;
}

export const OFFICIAL_APPROVAL_PDF_URL =
  '/assets/aistudio/20-MASAR_Approval_and_Commitment_f0254f32.pdf';

export const OFFICIAL_APPROVAL_PDF_FILENAME =
  '20-MASAR_Approval_and_Commitment(2).pdf';

export interface ParsedApprovalDate {
  raw: string;
  isValid: boolean;
  validationWarning: string | null;
  comparableIso: string | null;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/**
 * Parses either "DD/MM/YYYY" (used in the official PDF) or "YYYY-MM-DD" without silently altering
 * the original string. Flags invalid calendar dates such as "31/11/2026".
 */
export function parseApprovalDate(rawDate: string): ParsedApprovalDate {
  const raw = (rawDate || '').trim();
  if (!raw) {
    return {
      raw: '',
      isValid: false,
      validationWarning: 'Date is empty.',
      comparableIso: null,
    };
  }

  // DD/MM/YYYY
  const dmyMatch = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmyMatch) {
    const day = parseInt(dmyMatch[1], 10);
    const month = parseInt(dmyMatch[2], 10);
    const year = parseInt(dmyMatch[3], 10);
    const padMonth = String(month).padStart(2, '0');

    if (month < 1 || month > 12) {
      return {
        raw,
        isValid: false,
        validationWarning: `Invalid month (${month}) in "${raw}". Expected 01–12.`,
        comparableIso: null,
      };
    }

    const maxDay = getDaysInMonth(year, month);
    if (day < 1 || day > maxDay) {
      const monthName = new Date(year, month - 1, 1).toLocaleString('en-US', {
        month: 'long',
      });
      return {
        raw,
        isValid: false,
        validationWarning: `Invalid calendar date "${raw}": ${monthName} ${year} only has ${maxDay} days.`,
        comparableIso: `${year}-${padMonth}-${String(maxDay).padStart(2, '0')}`,
      };
    }

    return {
      raw,
      isValid: true,
      validationWarning: null,
      comparableIso: `${year}-${padMonth}-${String(day).padStart(2, '0')}`,
    };
  }

  // YYYY-MM-DD
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month = parseInt(isoMatch[2], 10);
    const day = parseInt(isoMatch[3], 10);

    if (month < 1 || month > 12) {
      return {
        raw,
        isValid: false,
        validationWarning: `Invalid month (${month}) in "${raw}".`,
        comparableIso: null,
      };
    }

    const maxDay = getDaysInMonth(year, month);
    if (day < 1 || day > maxDay) {
      const monthName = new Date(year, month - 1, 1).toLocaleString('en-US', {
        month: 'long',
      });
      return {
        raw,
        isValid: false,
        validationWarning: `Invalid calendar date "${raw}": ${monthName} ${year} only has ${maxDay} days.`,
        comparableIso: `${year}-${isoMatch[2]}-${String(maxDay).padStart(2, '0')}`,
      };
    }

    return {
      raw,
      isValid: true,
      validationWarning: null,
      comparableIso: raw,
    };
  }

  return {
    raw,
    isValid: false,
    validationWarning: `Unrecognized date format "${raw}". Use DD/MM/YYYY or YYYY-MM-DD.`,
    comparableIso: null,
  };
}

/**
 * Source of Truth: 20-MASAR_Approval_and_Commitment_f0254f32.pdf (Page 1)
 * Preserves exact roles, names, signatures/confirmations, and dates verbatim.
 * Initial Approval Status is 'Pending' (never auto-marked Approved by signature).
 */
export const INITIAL_APPROVAL_COMMITMENT_RECORDS: ApprovalCommitmentRecord[] = [
  {
    id: 'AC-01',
    role: 'Project Manager / Team Lead',
    name: 'Aya Ashraf',
    signatureConfirmation: 'Aya Ashraf',
    date: '31/11/2026',
    approvalStatus: 'Pending',
    isSupervisor: false,
  },
  {
    id: 'AC-02',
    role: 'Research & Requirements / Training & Onboarding Lead',
    name: 'Weaam Abdel Moneim',
    signatureConfirmation: 'Weaam Abdel Moneim',
    date: '31/11/2026',
    approvalStatus: 'Pending',
    isSupervisor: false,
  },
  {
    id: 'AC-03',
    role: 'Business Development / Partnerships & Content / Opportunities Lead',
    name: 'Mohamed Diaa',
    signatureConfirmation: 'Mohamed Diaa',
    date: '31/11/2026',
    approvalStatus: 'Pending',
    isSupervisor: false,
  },
  {
    id: 'AC-04',
    role: 'Technical Development / Integration & Support Lead',
    name: 'Mai Rostom',
    signatureConfirmation: 'Mai Rostom',
    date: '31/11/2026',
    approvalStatus: 'Pending',
    isSupervisor: false,
  },
  {
    id: 'AC-05',
    role: 'Cybersecurity / Data Protection Lead',
    name: 'Merna Gamil',
    signatureConfirmation: 'Merna Gamil',
    date: '31/11/2026',
    approvalStatus: 'Pending',
    isSupervisor: false,
  },
  {
    id: 'AC-06',
    role: 'Quality Assurance / Testing Lead',
    name: 'Hagar Saadi',
    signatureConfirmation: 'Hagar Saadi',
    date: '31/11/2026',
    approvalStatus: 'Pending',
    isSupervisor: false,
  },
  {
    id: 'AC-07',
    role: 'Supervisor / Assessor Approval',
    name: 'Eng. Abdel Fattah Ayman',
    signatureConfirmation: 'Eng. Abdel Fattah Ayman',
    date: '31/11/2026',
    approvalStatus: 'Pending',
    isSupervisor: true,
  },
];
