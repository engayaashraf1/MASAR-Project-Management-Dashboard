import {
  EvmBudgetBaseline,
  EvmCategoryConfig,
  EvmCostCategory,
  EvmExpenseRecord,
  EvmImportVerificationReport,
  EvmMilestoneBudgetAllocation,
  EvmMilestoneProgressState,
  EvmMonthKey,
  EvmMonthlyPlanItem,
} from '../types/evm';
import { MilestoneId } from '../types';

export const EVM_MONTHS: { key: EvmMonthKey; name: string; shortName: string; endDate: string }[] = [
  { key: '2027-01', name: 'January', shortName: 'Jan', endDate: '2027-01-31' },
  { key: '2027-02', name: 'February', shortName: 'Feb', endDate: '2027-02-28' },
  { key: '2027-03', name: 'March', shortName: 'Mar', endDate: '2027-03-31' },
  { key: '2027-04', name: 'April', shortName: 'Apr', endDate: '2027-04-30' },
  { key: '2027-05', name: 'May', shortName: 'May', endDate: '2027-05-31' },
  { key: '2027-06', name: 'June', shortName: 'Jun', endDate: '2027-06-30' },
  { key: '2027-07', name: 'July', shortName: 'Jul', endDate: '2027-07-31' },
  { key: '2027-08', name: 'August', shortName: 'Aug', endDate: '2027-08-31' },
  { key: '2027-09', name: 'September', shortName: 'Sep', endDate: '2027-09-30' },
  { key: '2027-10', name: 'October', shortName: 'Oct', endDate: '2027-10-31' },
  { key: '2027-11', name: 'November', shortName: 'Nov', endDate: '2027-11-30' },
  { key: '2027-12', name: 'December', shortName: 'Dec', endDate: '2027-12-31' },
];

export const OFFICIAL_COST_CATEGORIES: EvmCostCategory[] = [
  'Project Employees',
  'Requirements Analysis & UX/UI Design',
  'Software & Development Tools',
  'AI Services & External Integrations',
  'Hosting & Infrastructure',
  'Cybersecurity & Data Protection',
  'Quality Assurance & Testing',
  'Partnership Coordination',
  'Training & Pilot Operation',
  'Marketing & Student Awareness',
  'Project Management & Administration',
  'Technical Support & Maintenance',
];

function emptyCategoryMap(overrides: Partial<Record<EvmCostCategory, number>>): Record<EvmCostCategory, number> {
  return {
    'Project Employees': overrides['Project Employees'] ?? 0,
    'Requirements Analysis & UX/UI Design': overrides['Requirements Analysis & UX/UI Design'] ?? 0,
    'Software & Development Tools': overrides['Software & Development Tools'] ?? 0,
    'AI Services & External Integrations': overrides['AI Services & External Integrations'] ?? 0,
    'Hosting & Infrastructure': overrides['Hosting & Infrastructure'] ?? 0,
    'Cybersecurity & Data Protection': overrides['Cybersecurity & Data Protection'] ?? 0,
    'Quality Assurance & Testing': overrides['Quality Assurance & Testing'] ?? 0,
    'Partnership Coordination': overrides['Partnership Coordination'] ?? 0,
    'Training & Pilot Operation': overrides['Training & Pilot Operation'] ?? 0,
    'Marketing & Student Awareness': overrides['Marketing & Student Awareness'] ?? 0,
    'Project Management & Administration': overrides['Project Management & Administration'] ?? 0,
    'Technical Support & Maintenance': overrides['Technical Support & Maintenance'] ?? 0,
  };
}

/**
 * Exact Page 1 table from MASAR_Budget_Plan_2027_Landscape_Revised.pdf
 */
export const PDF_COST_CATEGORIES: EvmCategoryConfig[] = [
  {
    id: 'cat-01',
    number: 1,
    name: 'Project Employees',
    estimatedCost: 1440000,
    illustrativeActualCost: 1440000,
    source: 'Project budget / funding allocation',
    owner: 'Aya Ashraf',
  },
  {
    id: 'cat-02',
    number: 2,
    name: 'Requirements Analysis & UX/UI Design',
    estimatedCost: 100000,
    illustrativeActualCost: 95000,
    source: 'External UX/UI specialist / project budget',
    owner: 'Mai Rostom',
  },
  {
    id: 'cat-03',
    number: 3,
    name: 'Software & Development Tools',
    estimatedCost: 60000,
    illustrativeActualCost: 66000,
    source: 'Software vendors / license providers',
    owner: 'Mai Rostom',
  },
  {
    id: 'cat-04',
    number: 4,
    name: 'AI Services & External Integrations',
    estimatedCost: 120000,
    illustrativeActualCost: 123000,
    source: 'AI API and integration service providers',
    owner: 'Mai Rostom',
  },
  {
    id: 'cat-05',
    number: 5,
    name: 'Hosting & Infrastructure',
    estimatedCost: 220000,
    illustrativeActualCost: 216000,
    source: 'Cloud / hosting and infrastructure provider',
    owner: 'Mai Rostom',
  },
  {
    id: 'cat-06',
    number: 6,
    name: 'Cybersecurity & Data Protection',
    estimatedCost: 180000,
    illustrativeActualCost: 185000,
    source: 'Cybersecurity specialist / testing provider',
    owner: 'Merna Gamil',
  },
  {
    id: 'cat-07',
    number: 7,
    name: 'Quality Assurance & Testing',
    estimatedCost: 100000,
    illustrativeActualCost: 98000,
    source: 'Testing tools / external testing support',
    owner: 'Hagar Saadi',
  },
  {
    id: 'cat-08',
    number: 8,
    name: 'Partnership Coordination',
    estimatedCost: 50000,
    illustrativeActualCost: 51000,
    source: 'Project budget / partner coordination activities',
    owner: 'Mohamed Diaa',
  },
  {
    id: 'cat-09',
    number: 9,
    name: 'Training & Pilot Operation',
    estimatedCost: 100000,
    illustrativeActualCost: 97000,
    source: 'Training materials and pilot operation budget',
    owner: 'Weaam Abdel Moneim',
  },
  {
    id: 'cat-10',
    number: 10,
    name: 'Marketing & Student Awareness',
    estimatedCost: 80000,
    illustrativeActualCost: 82000,
    source: 'Media and promotional service providers',
    owner: 'Aya Ashraf',
  },
  {
    id: 'cat-11',
    number: 11,
    name: 'Project Management & Administration',
    estimatedCost: 100000,
    illustrativeActualCost: 99000,
    source: 'Project administration budget',
    owner: 'Aya Ashraf',
  },
  {
    id: 'cat-12',
    number: 12,
    name: 'Technical Support & Maintenance',
    estimatedCost: 177000,
    illustrativeActualCost: 168000,
    source: 'Technical support / maintenance provider',
    owner: 'Mai Rostom',
  },
];

/**
 * Exact Pages 2-3 monthly planned & illustrative actual spending from MASAR_Budget_Plan_2027_Landscape_Revised.pdf
 */
export const PDF_MONTHLY_PLAN: EvmMonthlyPlanItem[] = [
  {
    month: '2027-01',
    monthName: 'January',
    shortName: 'Jan',
    milestoneLabel: 'M1 – Initiation, Stakeholders & Partnerships',
    linkedMilestones: ['M1'],
    plannedItemsSummary:
      'Salaries 120,000; Research & initial requirements 20,000; Partnerships 10,000; Project management 8,333',
    plannedCost: 158333,
    illustrativeActualCost: 161333,
    categoryBreakdown: emptyCategoryMap({
      'Project Employees': 120000,
      'Requirements Analysis & UX/UI Design': 20000,
      'Partnership Coordination': 10000,
      'Project Management & Administration': 8333,
    }),
  },
  {
    month: '2027-02',
    monthName: 'February',
    shortName: 'Feb',
    milestoneLabel: 'M1 – Initiation, Stakeholders & Partnerships',
    linkedMilestones: ['M1'],
    plannedItemsSummary:
      'Salaries 120,000; User/market research & requirements 30,000; Partnerships 10,000; Project management 8,333',
    plannedCost: 168333,
    illustrativeActualCost: 163333,
    categoryBreakdown: emptyCategoryMap({
      'Project Employees': 120000,
      'Requirements Analysis & UX/UI Design': 30000,
      'Partnership Coordination': 10000,
      'Project Management & Administration': 8333,
    }),
  },
  {
    month: '2027-03',
    monthName: 'March',
    shortName: 'Mar',
    milestoneLabel: 'M2 – Planning & Design',
    linkedMilestones: ['M2'],
    plannedItemsSummary:
      'Salaries 120,000; UX/UI & requirements 50,000; Hosting procurement 20,000; Cybersecurity requirements 20,000; Partnerships 10,000; Project management 8,334',
    plannedCost: 228334,
    illustrativeActualCost: 235334,
    categoryBreakdown: emptyCategoryMap({
      'Project Employees': 120000,
      'Requirements Analysis & UX/UI Design': 50000,
      'Hosting & Infrastructure': 20000,
      'Cybersecurity & Data Protection': 20000,
      'Partnership Coordination': 10000,
      'Project Management & Administration': 8334,
    }),
  },
  {
    month: '2027-04',
    monthName: 'April',
    shortName: 'Apr',
    milestoneLabel: 'M3 – Platform Development',
    linkedMilestones: ['M3'],
    plannedItemsSummary:
      'Salaries 120,000; Development tools 15,000; AI services 10,000; Partnerships 5,000; Project management 8,333',
    plannedCost: 158333,
    illustrativeActualCost: 154333,
    categoryBreakdown: emptyCategoryMap({
      'Project Employees': 120000,
      'Software & Development Tools': 15000,
      'AI Services & External Integrations': 10000,
      'Partnership Coordination': 5000,
      'Project Management & Administration': 8333,
    }),
  },
  {
    month: '2027-05',
    monthName: 'May',
    shortName: 'May',
    milestoneLabel: 'M3 – Platform Development',
    linkedMilestones: ['M3'],
    plannedItemsSummary:
      'Salaries 120,000; Development tools 15,000; AI services 15,000; Cybersecurity implementation 30,000; Partnerships 5,000; Project management 8,333',
    plannedCost: 193333,
    illustrativeActualCost: 199333,
    categoryBreakdown: emptyCategoryMap({
      'Project Employees': 120000,
      'Software & Development Tools': 15000,
      'AI Services & External Integrations': 15000,
      'Cybersecurity & Data Protection': 30000,
      'Partnership Coordination': 5000,
      'Project Management & Administration': 8333,
    }),
  },
  {
    month: '2027-06',
    monthName: 'June',
    shortName: 'Jun',
    milestoneLabel: 'M3 – Platform Development',
    linkedMilestones: ['M3'],
    plannedItemsSummary:
      'Salaries 120,000; Development tools 15,000; AI services 15,000; Cybersecurity implementation 30,000; Partnerships 5,000; Project management 8,334',
    plannedCost: 193334,
    illustrativeActualCost: 190334,
    categoryBreakdown: emptyCategoryMap({
      'Project Employees': 120000,
      'Software & Development Tools': 15000,
      'AI Services & External Integrations': 15000,
      'Cybersecurity & Data Protection': 30000,
      'Partnership Coordination': 5000,
      'Project Management & Administration': 8334,
    }),
  },
  {
    month: '2027-07',
    monthName: 'July',
    shortName: 'Jul',
    milestoneLabel: 'M3 – Platform Development',
    linkedMilestones: ['M3'],
    plannedItemsSummary:
      'Salaries 120,000; Development tools 15,000; AI services 15,000; QA/review 20,000; Partnerships 2,000; Project management 8,333',
    plannedCost: 180333,
    illustrativeActualCost: 185333,
    categoryBreakdown: emptyCategoryMap({
      'Project Employees': 120000,
      'Software & Development Tools': 15000,
      'AI Services & External Integrations': 15000,
      'Quality Assurance & Testing': 20000,
      'Partnership Coordination': 2000,
      'Project Management & Administration': 8333,
    }),
  },
  {
    month: '2027-08',
    monthName: 'August',
    shortName: 'Aug',
    milestoneLabel: 'M4 – Integration & Partner Activation',
    linkedMilestones: ['M4'],
    plannedItemsSummary:
      'Salaries 120,000; AI integrations 20,000; Hosting/cloud deployment 60,000; Technical support 30,000; Partnerships 1,000; Project management 8,333',
    plannedCost: 239333,
    illustrativeActualCost: 231333,
    categoryBreakdown: emptyCategoryMap({
      'Project Employees': 120000,
      'AI Services & External Integrations': 20000,
      'Hosting & Infrastructure': 60000,
      'Technical Support & Maintenance': 30000,
      'Partnership Coordination': 1000,
      'Project Management & Administration': 8333,
    }),
  },
  {
    month: '2027-09',
    monthName: 'September',
    shortName: 'Sep',
    milestoneLabel: 'M4 – Integration & Partner Activation',
    linkedMilestones: ['M4'],
    plannedItemsSummary:
      'Salaries 120,000; AI integrations 15,000; Hosting/infrastructure 40,000; Technical support 30,000; Partnerships 2,000; Project management 8,334',
    plannedCost: 215334,
    illustrativeActualCost: 219334,
    categoryBreakdown: emptyCategoryMap({
      'Project Employees': 120000,
      'AI Services & External Integrations': 15000,
      'Hosting & Infrastructure': 40000,
      'Technical Support & Maintenance': 30000,
      'Partnership Coordination': 2000,
      'Project Management & Administration': 8334,
    }),
  },
  {
    month: '2027-10',
    monthName: 'October',
    shortName: 'Oct',
    milestoneLabel: 'M5 – Testing & Pilot Preparation',
    linkedMilestones: ['M5'],
    plannedItemsSummary:
      'Salaries 120,000; AI services 10,000; Hosting 30,000; Cybersecurity validation 100,000; QA/testing & UAT 80,000; Training 20,000; Marketing 20,000; Technical support 40,000; Project management 8,333',
    plannedCost: 428333,
    illustrativeActualCost: 422333,
    categoryBreakdown: emptyCategoryMap({
      'Project Employees': 120000,
      'AI Services & External Integrations': 10000,
      'Hosting & Infrastructure': 30000,
      'Cybersecurity & Data Protection': 100000,
      'Quality Assurance & Testing': 80000,
      'Training & Pilot Operation': 20000,
      'Marketing & Student Awareness': 20000,
      'Technical Support & Maintenance': 40000,
      'Project Management & Administration': 8333,
    }),
  },
  {
    month: '2027-11',
    monthName: 'November',
    shortName: 'Nov',
    milestoneLabel: 'M6/M7 – Pilot Launch & Operation',
    linkedMilestones: ['M6', 'M7'],
    plannedItemsSummary:
      'Salaries 120,000; AI services 10,000; Hosting 35,000; Training/pilot operation 40,000; Marketing/launch 60,000; Technical support 40,000; Project management 8,333',
    plannedCost: 313333,
    illustrativeActualCost: 315333,
    categoryBreakdown: emptyCategoryMap({
      'Project Employees': 120000,
      'AI Services & External Integrations': 10000,
      'Hosting & Infrastructure': 35000,
      'Training & Pilot Operation': 40000,
      'Marketing & Student Awareness': 60000,
      'Technical Support & Maintenance': 40000,
      'Project Management & Administration': 8333,
    }),
  },
  {
    month: '2027-12',
    monthName: 'December',
    shortName: 'Dec',
    milestoneLabel: 'M7/M8/M9 – Evaluation & Closure',
    linkedMilestones: ['M7', 'M8', 'M9'],
    plannedItemsSummary:
      'Salaries 120,000; AI services 10,000; Hosting 35,000; Training/pilot operation 40,000; Technical support 37,000; Project management 8,334',
    plannedCost: 250334,
    illustrativeActualCost: 242334,
    categoryBreakdown: emptyCategoryMap({
      'Project Employees': 120000,
      'AI Services & External Integrations': 10000,
      'Hosting & Infrastructure': 35000,
      'Training & Pilot Operation': 40000,
      'Technical Support & Maintenance': 37000,
      'Project Management & Administration': 8334,
    }),
  },
];

/**
 * Milestone allocations extracted directly from PDF Pages 2-3 where explicitly assignable:
 * - M1 (Jan + Feb): 158,333 + 168,333 = 326,666
 * - M2 (Mar): 228,334
 * - M3 (Apr + May + Jun + Jul): 158,333 + 193,333 + 193,334 + 180,333 = 725,333
 * - M4 (Aug + Sep): 239,333 + 215,334 = 454,667
 * - M5 (Oct): 428,333
 * - M6, M7, M8, M9: Not individually specified in the PDF because Nov groups M6/M7 (313,333)
 *   and Dec groups M7/M8/M9 (250,334) -> 563,667 total unsplit pool.
 */
export const INITIAL_MILESTONE_ALLOCATIONS: EvmMilestoneBudgetAllocation[] = [
  {
    milestoneId: 'M1',
    allocatedBudget: 326666,
    isConfigured: true,
    sourceNote: 'PDF Pages 2-3 (Jan 158,333 + Feb 168,333)',
  },
  {
    milestoneId: 'M2',
    allocatedBudget: 228334,
    isConfigured: true,
    sourceNote: 'PDF Page 2 (Mar 228,334)',
  },
  {
    milestoneId: 'M3',
    allocatedBudget: 725333,
    isConfigured: true,
    sourceNote: 'PDF Page 2 (Apr–Jul: 158,333 + 193,333 + 193,334 + 180,333)',
  },
  {
    milestoneId: 'M4',
    allocatedBudget: 454667,
    isConfigured: true,
    sourceNote: 'PDF Pages 2-3 (Aug 239,333 + Sep 215,334)',
  },
  {
    milestoneId: 'M5',
    allocatedBudget: 428333,
    isConfigured: true,
    sourceNote: 'PDF Page 3 (Oct 428,333)',
  },
  {
    milestoneId: 'M6',
    allocatedBudget: 0,
    isConfigured: false,
    sourceNote: 'Not configured individually in PDF (grouped in Nov M6/M7: 313,333)',
  },
  {
    milestoneId: 'M7',
    allocatedBudget: 0,
    isConfigured: false,
    sourceNote: 'Not configured individually in PDF (spans Nov M6/M7 & Dec M7/M8/M9)',
  },
  {
    milestoneId: 'M8',
    allocatedBudget: 0,
    isConfigured: false,
    sourceNote: 'Not configured individually in PDF (grouped in Dec M7/M8/M9: 250,334)',
  },
  {
    milestoneId: 'M9',
    allocatedBudget: 0,
    isConfigured: false,
    sourceNote: 'Not configured individually in PDF (grouped in Dec M7/M8/M9: 250,334)',
  },
];

export const ORIGINAL_EVM_BASELINE: EvmBudgetBaseline = {
  revisionNumber: 0,
  label: 'Original Imported PDF Baseline (Rev 0)',
  totalBudget: 3000000,
  bac: 2727000,
  contingencyReserve: 273000,
  categories: PDF_COST_CATEGORIES,
  monthlyPlan: PDF_MONTHLY_PLAN,
  milestoneAllocations: INITIAL_MILESTONE_ALLOCATIONS,
  updatedAt: '2027-01-01 09:00',
  updatedBy: 'Aya Ashraf (Official PDF Import)',
};

/**
 * Sample / Simulated Actual Cost entries derived from PDF Pages 1-3 illustrative actual spending.
 * Reconciles BOTH monthly totals (Jan–Dec = 2,720,000) AND Page 1 category totals (2,720,000).
 * Always labeled explicitly as "Sample / Simulated Actual Costs" and never treated as verified real spend.
 */
export const SAMPLE_MONTHLY_DELTAS: Record<
  EvmMonthKey,
  Partial<Record<EvmCostCategory, number>>
> = {
  '2027-01': { 'Requirements Analysis & UX/UI Design': 3000 },
  '2027-02': { 'Requirements Analysis & UX/UI Design': -8000, 'Partnership Coordination': 3000 },
  '2027-03': { 'Hosting & Infrastructure': 2000, 'Cybersecurity & Data Protection': 5000 },
  '2027-04': {
    'Software & Development Tools': 2000,
    'AI Services & External Integrations': -5000,
    'Partnership Coordination': -1000,
  },
  '2027-05': { 'Software & Development Tools': 4000, 'AI Services & External Integrations': 2000 },
  '2027-06': { 'AI Services & External Integrations': -3000 },
  '2027-07': { 'AI Services & External Integrations': 7000, 'Quality Assurance & Testing': -2000 },
  '2027-08': { 'Hosting & Infrastructure': -4000, 'Technical Support & Maintenance': -4000 },
  '2027-09': {
    'Hosting & Infrastructure': 3000,
    'AI Services & External Integrations': 2000,
    'Partnership Coordination': -1000,
  },
  '2027-10': { 'Hosting & Infrastructure': -5000, 'Project Management & Administration': -1000 },
  '2027-11': { 'Marketing & Student Awareness': 2000 },
  '2027-12': { 'Training & Pilot Operation': -3000, 'Technical Support & Maintenance': -5000 },
};

export type MonthlyCategoryActualsMatrix = Record<
  EvmMonthKey,
  Record<EvmCostCategory, number>
>;

/**
 * Builds the exact 12x12 monthly baseline actual spending matrix from PDF_MONTHLY_PLAN + SAMPLE_MONTHLY_DELTAS.
 * Reconciles both monthly totals (Jan–Dec = 2,720,000) and annual category totals (2,720,000).
 */
export function buildBaselineMonthlyCategoryActuals(): MonthlyCategoryActualsMatrix {
  const matrix = {} as MonthlyCategoryActualsMatrix;
  for (const mp of PDF_MONTHLY_PLAN) {
    const row = {} as Record<EvmCostCategory, number>;
    const deltas = SAMPLE_MONTHLY_DELTAS[mp.month] || {};
    for (const cat of OFFICIAL_COST_CATEGORIES) {
      row[cat] = Math.max(0, (mp.categoryBreakdown[cat] || 0) + (deltas[cat] || 0));
    }
    matrix[mp.month] = row;
  }
  return matrix;
}

/**
 * Maps simulated Actual Cost per category across Jan–Dec 2027 using the PDF's exact
 * monthly actual spending weights (preserving exact monthly sums = sum of category actuals).
 */
export function distributeCategoryActualsAcrossMonths(
  categoryActuals: Record<EvmCostCategory, number>
): Record<EvmMonthKey, number> {
  const monthTotals = {} as Record<EvmMonthKey, number>;
  EVM_MONTHS.forEach((m) => {
    monthTotals[m.key] = 0;
  });

  for (const cat of OFFICIAL_COST_CATEGORIES) {
    const target = Math.max(0, Math.round(categoryActuals[cat] || 0));
    const weights = PDF_MONTHLY_PLAN.map((mp) => {
      const base = mp.categoryBreakdown[cat] || 0;
      const delta = SAMPLE_MONTHLY_DELTAS[mp.month]?.[cat] || 0;
      return Math.max(0, base + delta);
    });
    const weightSum = weights.reduce((s, w) => s + w, 0);

    let allocated: number[];
    if (weightSum === 0) {
      const base = Math.floor(target / 12);
      const rem = target - base * 12;
      allocated = Array.from({ length: 12 }, (_, idx) => base + (idx < rem ? 1 : 0));
    } else if (target === weightSum) {
      allocated = weights;
    } else {
      const exact = weights.map((w) => (w / weightSum) * target);
      const floored = exact.map((v) => Math.floor(v));
      const remainder = target - floored.reduce((s, v) => s + v, 0);
      const order = exact
        .map((v, idx) => ({ idx, frac: v - floored[idx] }))
        .sort((a, b) => b.frac - a.frac);
      allocated = [...floored];
      for (let i = 0; i < remainder; i++) {
        allocated[order[i % order.length].idx] += 1;
      }
    }

    PDF_MONTHLY_PLAN.forEach((mp, idx) => {
      monthTotals[mp.month] += allocated[idx];
    });
  }

  return monthTotals;
}

export function buildSampleSimulatedExpenses(): EvmExpenseRecord[] {
  const records: EvmExpenseRecord[] = [];
  let counter = 1;

  for (const monthItem of PDF_MONTHLY_PLAN) {
    const monthMeta = EVM_MONTHS.find((m) => m.key === monthItem.month)!;
    const primaryMilestone = monthItem.linkedMilestones[0] || 'M1';
    const deltas = SAMPLE_MONTHLY_DELTAS[monthItem.month] || {};

    for (const cat of OFFICIAL_COST_CATEGORIES) {
      const planned = monthItem.categoryBreakdown[cat] || 0;
      const delta = deltas[cat] || 0;
      const amount = planned + delta;
      if (amount > 0) {
        records.push({
          id: `SIM-${String(counter++).padStart(3, '0')}`,
          expenseDate: monthMeta.endDate,
          month: monthItem.month,
          category: cat,
          amount,
          description: `${cat} — ${monthItem.monthName} 2027 (Sample / Simulated PDF Illustrative Cost)`,
          milestoneId: primaryMilestone,
          invoiceRef: `PDF-SIM-${monthItem.month.replace('-', '')}-${String(counter - 1).padStart(2, '0')}`,
          notes:
            'Sample / Simulated Actual Cost imported from MASAR 2027 Budget Plan illustrative spending schedule. Not a verified real disbursement.',
          entryStatus: 'Sample / Simulated',
          isSampleSimulated: true,
          submittedBy: 'PDF Import (Illustrative)',
          createdAt: '2027-01-01T09:00:00Z',
        });
      }
    }
  }

  return records;
}

/**
 * Initial cumulative milestone completion % aligned with MASAR official schedule baseline
 * (M1 & M2 completed in Q1, M3 advancing Apr-Jul to 89%, M4-M9 upcoming in H2).
 */
export function buildInitialMilestoneProgress(): EvmMilestoneProgressState[] {
  const emptyMonths = (vals: Partial<Record<EvmMonthKey, number>>): Record<EvmMonthKey, number> => ({
    '2027-01': vals['2027-01'] ?? 0,
    '2027-02': vals['2027-02'] ?? 0,
    '2027-03': vals['2027-03'] ?? 0,
    '2027-04': vals['2027-04'] ?? 0,
    '2027-05': vals['2027-05'] ?? 0,
    '2027-06': vals['2027-06'] ?? 0,
    '2027-07': vals['2027-07'] ?? 0,
    '2027-08': vals['2027-08'] ?? 0,
    '2027-09': vals['2027-09'] ?? 0,
    '2027-10': vals['2027-10'] ?? 0,
    '2027-11': vals['2027-11'] ?? 0,
    '2027-12': vals['2027-12'] ?? 0,
  });

  const presets: Record<MilestoneId, Partial<Record<EvmMonthKey, number>>> = {
    M1: {
      '2027-01': 50,
      '2027-02': 100,
      '2027-03': 100,
      '2027-04': 100,
      '2027-05': 100,
      '2027-06': 100,
      '2027-07': 100,
      '2027-08': 100,
      '2027-09': 100,
      '2027-10': 100,
      '2027-11': 100,
      '2027-12': 100,
    },
    M2: {
      '2027-03': 100,
      '2027-04': 100,
      '2027-05': 100,
      '2027-06': 100,
      '2027-07': 100,
      '2027-08': 100,
      '2027-09': 100,
      '2027-10': 100,
      '2027-11': 100,
      '2027-12': 100,
    },
    M3: {
      '2027-04': 20,
      '2027-05': 45,
      '2027-06': 70,
      '2027-07': 89,
      '2027-08': 89,
      '2027-09': 89,
      '2027-10': 89,
      '2027-11': 89,
      '2027-12': 89,
    },
    M4: {},
    M5: {},
    M6: {},
    M7: {},
    M8: {},
    M9: {},
  };

  const milestoneOrder: MilestoneId[] = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9'];

  return milestoneOrder.map((milestoneId) => ({
    milestoneId,
    monthlyCumulativeProgress: emptyMonths(presets[milestoneId]),
    approvalStatus: 'Approved',
    lastUpdatedAt: '2027-07-15',
    lastUpdatedBy: 'Aya Ashraf (Schedule Baseline)',
    notes:
      milestoneId === 'M1' || milestoneId === 'M2'
        ? 'Completed & accepted per official MASAR schedule.'
        : milestoneId === 'M3'
          ? 'Cumulative physical progress derived from completed official M3 deliverables (T15–T17 complete; T18–T20 pending).'
          : 'Upcoming milestone — 0% physical progress recorded.',
  }));
}

export function verifyImportedBudgetPlan(baseline: EvmBudgetBaseline = ORIGINAL_EVM_BASELINE): EvmImportVerificationReport {
  const categorySum = baseline.categories.reduce((sum, c) => sum + c.estimatedCost, 0);
  const monthlySum = baseline.monthlyPlan.reduce((sum, m) => sum + m.plannedCost, 0);
  const milestoneSum = baseline.milestoneAllocations.reduce((sum, m) => sum + m.allocatedBudget, 0);
  const unconfigured = baseline.milestoneAllocations
    .filter((m) => !m.isConfigured)
    .map((m) => m.milestoneId);

  let categoryMonthlyExact = true;
  for (const cat of baseline.categories) {
    const sumAcrossMonths = baseline.monthlyPlan.reduce(
      (s, m) => s + (m.categoryBreakdown[cat.name] || 0),
      0
    );
    if (sumAcrossMonths !== cat.estimatedCost) {
      categoryMonthlyExact = false;
    }
  }

  const discrepanciesAndNotes: string[] = [
    `Total Budget Envelope verified at EGP ${baseline.totalBudget.toLocaleString()} = BAC (EGP ${baseline.bac.toLocaleString()}) + Contingency Reserve (EGP ${baseline.contingencyReserve.toLocaleString()}).`,
    `All 12 cost categories sum exactly to EGP ${categorySum.toLocaleString()} and reconcile month-by-month across Jan–Dec 2027 (EGP ${monthlySum.toLocaleString()}).`,
    `Pages 2–3 group November under "M6/M7 – Pilot Launch & Operation" (EGP 313,333) and December under "M7/M8/M9 – Evaluation & Closure" (EGP 250,334). Individual milestone budgets for M6, M7, M8, and M9 (EGP ${(baseline.bac - milestoneSum).toLocaleString()} total) are marked "Not Configured" until assigned by the Project Manager in Manage Budget.`,
    `PDF actual cost figures (EGP 2,720,000) are explicitly labeled "illustrative actual spending" on Page 3 and are marked as Sample / Simulated Actual Costs in the ledger; the PDF provides monthly totals and annual category totals without a 12×12 cell breakdown.`,
  ];

  return {
    sourceDocument: 'MASAR_Budget_Plan_2027_Landscape_Revised.pdf',
    totalBudgetVerified: baseline.totalBudget === 3000000,
    bacReconcilesWithCategories: categorySum === baseline.bac,
    bacReconcilesWithMonthlyPlan: monthlySum === baseline.bac,
    categoryMonthlyReconciliationExact: categoryMonthlyExact,
    contingencySeparateFromBac: baseline.contingencyReserve + baseline.bac === baseline.totalBudget,
    milestoneConfiguredSum: milestoneSum,
    milestoneUnconfiguredPool: Math.max(0, baseline.bac - milestoneSum),
    unconfiguredMilestones: unconfigured,
    discrepanciesAndNotes,
  };
}
