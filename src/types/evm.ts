import { MilestoneId } from './index';

export type EvmMonthKey =
  | '2027-01'
  | '2027-02'
  | '2027-03'
  | '2027-04'
  | '2027-05'
  | '2027-06'
  | '2027-07'
  | '2027-08'
  | '2027-09'
  | '2027-10'
  | '2027-11'
  | '2027-12';

export type EvmCostCategory =
  | 'Project Employees'
  | 'Requirements Analysis & UX/UI Design'
  | 'Software & Development Tools'
  | 'AI Services & External Integrations'
  | 'Hosting & Infrastructure'
  | 'Cybersecurity & Data Protection'
  | 'Quality Assurance & Testing'
  | 'Partnership Coordination'
  | 'Training & Pilot Operation'
  | 'Marketing & Student Awareness'
  | 'Project Management & Administration'
  | 'Technical Support & Maintenance';

export interface EvmCategoryConfig {
  id: string;
  number: number;
  name: EvmCostCategory;
  estimatedCost: number;
  illustrativeActualCost: number; // Sample / Simulated reference from PDF Page 1
  source: string;
  owner: string;
}

export interface EvmMonthlyPlanItem {
  month: EvmMonthKey;
  monthName: string;
  shortName: string;
  milestoneLabel: string;
  linkedMilestones: MilestoneId[];
  plannedItemsSummary: string;
  plannedCost: number;
  illustrativeActualCost: number; // Sample / Simulated reference from PDF Pages 2-3
  categoryBreakdown: Record<EvmCostCategory, number>;
}

export interface EvmMilestoneBudgetAllocation {
  milestoneId: MilestoneId;
  allocatedBudget: number;
  isConfigured: boolean;
  sourceNote: string;
}

export interface EvmBudgetBaseline {
  revisionNumber: number;
  label: string;
  totalBudget: number; // Total Budget Envelope (3,000,000)
  bac: number; // Cost Baseline / BAC (2,727,000)
  contingencyReserve: number; // Contingency Reserve (273,000)
  categories: EvmCategoryConfig[];
  monthlyPlan: EvmMonthlyPlanItem[];
  milestoneAllocations: EvmMilestoneBudgetAllocation[];
  updatedAt: string;
  updatedBy: string;
}

export type EvmExpenseStatus = 'Approved' | 'Pending Approval' | 'Sample / Simulated';

export interface EvmExpenseRecord {
  id: string;
  expenseDate: string; // YYYY-MM-DD
  month: EvmMonthKey;
  category: EvmCostCategory;
  amount: number;
  description: string;
  milestoneId: MilestoneId;
  invoiceRef?: string;
  notes?: string;
  entryStatus: EvmExpenseStatus;
  isSampleSimulated: boolean;
  submittedBy: string;
  approvedBy?: string;
  createdAt: string;
}

export interface EvmMilestoneProgressState {
  milestoneId: MilestoneId;
  monthlyCumulativeProgress: Record<EvmMonthKey, number>; // 0..100 cumulative per month
  approvalStatus: 'Approved' | 'Pending Approval';
  lastUpdatedAt: string;
  lastUpdatedBy: string;
  notes?: string;
}

export interface EvmBaselineDiffItem {
  field: string;
  previousValue: string;
  newValue: string;
}

export interface EvmBaselineRevision {
  id: string;
  revisionNumber: number;
  changeDate: string;
  changedBy: string;
  reason: string;
  actionType: 'INITIAL_IMPORT' | 'BASELINE_UPDATE' | 'RESET_TO_ORIGINAL';
  previousTotalBudget: number;
  newTotalBudget: number;
  previousBac: number;
  newBac: number;
  previousContingency: number;
  newContingency: number;
  diffs: EvmBaselineDiffItem[];
  baselineSnapshot: EvmBudgetBaseline;
}

export interface EvmKpiMetrics {
  reportingMonth: EvmMonthKey;
  totalBudget: number;
  bac: number;
  contingencyReserve: number;
  pv: number;
  ev: number;
  ac: number;
  cv: number;
  sv: number;
  cpi: number | null;
  spi: number | null;
  eac: number | null;
  etc: number | null;
  vac: number | null;
  tcpi: number | null;
  plannedPercent: number;
  earnedPercent: number;
  spentPercentOfBac: number;
}

export interface EvmMonthlySeriesPoint {
  month: EvmMonthKey;
  monthName: string;
  shortName: string;
  plannedMonthly: number;
  actualMonthly: number;
  varianceMonthly: number;
  cumulativePv: number;
  cumulativeEv: number;
  cumulativeAc: number;
  cpi: number | null;
  spi: number | null;
}

export interface EvmCategoryPerformance {
  category: EvmCostCategory;
  owner: string;
  annualBudget: number;
  shareOfBacPercent: number;
  plannedToDate: number;
  actualToDate: number;
  varianceToDate: number;
  percentOfAnnualBudgetSpent: number;
  isOverAnnualAllocation: boolean;
  isOverPlannedToDate: boolean;
}

export interface EvmMilestonePerformance {
  milestoneId: MilestoneId;
  name: string;
  shortName: string;
  plannedStartDate: string;
  plannedFinishDate: string;
  budgetAllocation: number;
  isBudgetConfigured: boolean;
  sourceNote: string;
  plannedProgressPercent: number;
  actualProgressPercent: number;
  monthlyGainPercent: number;
  plannedValueToDate: number;
  earnedValue: number;
  actualCostToDate: number;
  approvalStatus: 'Approved' | 'Pending Approval';
  status: 'Completed' | 'On Track' | 'Behind Schedule' | 'Ahead of Schedule' | 'Not Started' | 'Budget Not Configured';
}

export type EvmAlertSeverity = 'critical' | 'warning' | 'positive' | 'info';

export interface EvmAlert {
  id: string;
  severity: EvmAlertSeverity;
  title: string;
  detail: string;
  metricTag: string;
}

export interface EvmImportVerificationReport {
  sourceDocument: string;
  totalBudgetVerified: boolean;
  bacReconcilesWithCategories: boolean;
  bacReconcilesWithMonthlyPlan: boolean;
  categoryMonthlyReconciliationExact: boolean;
  contingencySeparateFromBac: boolean;
  milestoneConfiguredSum: number;
  milestoneUnconfiguredPool: number;
  unconfiguredMilestones: MilestoneId[];
  discrepanciesAndNotes: string[];
}
