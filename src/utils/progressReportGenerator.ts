import { Task } from '../types';
import { ORIGINAL_EVM_BASELINE, PDF_MONTHLY_PLAN } from '../data/officialBudgetPlan';

export const MASAR_PROJECT_START_DATE = '2027-01-01';
export const MASAR_PROJECT_END_DATE = '2027-12-31';

export type OverallRagStatus = 'GREEN' | 'AMBER' | 'RED';

/**
 * Configurable tolerance thresholds used consistently across UI evaluation and PDF export.
 * - Schedule Variance = Actual Work (%) - Planned Work (%)
 * - Budget Overrun (%) = ((Actual Cost - Planned Cost) / Planned Cost) * 100
 */
export const PERFORMANCE_THRESHOLDS = {
  schedule: {
    greenMinVariancePct: -3.0,
    amberMinVariancePct: -10.0,
  },
  budget: {
    greenMaxOverrunPct: 5.0,
    amberMaxOverrunPct: 15.0,
  },
} as const;

export interface InteractiveReportTask {
  id: string;
  wbsId: string;
  name: string;
  assignedTo: string;
  startDate: string;
  dueDate: string;
  effortHours: number;
  demoStatus: 'Completed on Schedule';
}

export interface InteractiveBaseline {
  reportDate: string;
  reportingPeriodLabel: string;
  plannedWorkPercent: number;
  plannedCostEgp: number;
  sliderMaxCostEgp: number;
  tasksDue: InteractiveReportTask[];
}

export interface InteractiveProgressReport {
  reportDate: string;
  reportingPeriodLabel: string;
  overallStatus: OverallRagStatus;

  plannedWorkPercent: number;
  actualWorkPercent: number;
  scheduleVariancePercent: number;
  scheduleStatus: OverallRagStatus;

  plannedCostEgp: number;
  actualCostEgp: number;
  budgetVarianceEgp: number;
  budgetVariancePercent: number;
  budgetStatus: OverallRagStatus;

  tasksDue: InteractiveReportTask[];
}

const MONTHS_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatLongDate(isoDate: string): string {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoDate;
  const year = m[1];
  const monthIdx = parseInt(m[2], 10) - 1;
  const day = m[3];
  return `${day} ${MONTHS_FULL[monthIdx] || m[2]} ${year}`;
}

export function clampReportDate(isoDate: string | null | undefined): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return '2027-08-15';
  }
  if (isoDate < MASAR_PROJECT_START_DATE) return MASAR_PROJECT_START_DATE;
  if (isoDate > MASAR_PROJECT_END_DATE) return MASAR_PROJECT_END_DATE;
  return isoDate;
}

function parseUtcMs(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

function computePlannedTaskFraction(task: Task, reportDate: string): number {
  if (reportDate < task.startDate) return 0;
  if (reportDate >= task.dueDate) return 1;
  const startMs = parseUtcMs(task.startDate);
  const dueMs = parseUtcMs(task.dueDate);
  const repMs = parseUtcMs(reportDate);
  if (dueMs <= startMs) return reportDate >= task.dueDate ? 1 : 0;
  const totalDays = Math.max(1, (dueMs - startMs) / 86400000 + 1);
  const elapsedDays = Math.max(0, (repMs - startMs) / 86400000 + 1);
  return Math.max(0, Math.min(1, elapsedDays / totalDays));
}

function computePlannedCostAtDate(reportDate: string): number {
  if (reportDate < MASAR_PROJECT_START_DATE) return 0;
  const yearMonth = reportDate.slice(0, 7);
  let totalPlannedCost = 0;

  for (const mPlan of PDF_MONTHLY_PLAN) {
    if (mPlan.month < yearMonth) {
      totalPlannedCost += mPlan.plannedCost;
    } else if (mPlan.month === yearMonth) {
      const [y, m] = mPlan.month.split('-').map(Number);
      const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
      const dayOfMonth = Math.min(
        daysInMonth,
        Math.max(1, parseInt(reportDate.slice(8, 10), 10) || daysInMonth)
      );
      totalPlannedCost += Math.round((mPlan.plannedCost * dayOfMonth) / daysInMonth);
      break;
    } else {
      break;
    }
  }

  return totalPlannedCost;
}

export function evaluateScheduleStatus(scheduleVariancePercent: number): OverallRagStatus {
  if (scheduleVariancePercent >= PERFORMANCE_THRESHOLDS.schedule.greenMinVariancePct) {
    return 'GREEN';
  }
  if (scheduleVariancePercent >= PERFORMANCE_THRESHOLDS.schedule.amberMinVariancePct) {
    return 'AMBER';
  }
  return 'RED';
}

export function evaluateBudgetStatus(
  actualCostEgp: number,
  plannedCostEgp: number
): OverallRagStatus {
  if (actualCostEgp <= plannedCostEgp) {
    return 'GREEN';
  }
  const overrunPct =
    plannedCostEgp > 0
      ? ((actualCostEgp - plannedCostEgp) / plannedCostEgp) * 100
      : 100;

  if (overrunPct <= PERFORMANCE_THRESHOLDS.budget.greenMaxOverrunPct) {
    return 'GREEN';
  }
  if (overrunPct <= PERFORMANCE_THRESHOLDS.budget.amberMaxOverrunPct) {
    return 'AMBER';
  }
  return 'RED';
}

export function evaluateOverallStatus(
  scheduleStatus: OverallRagStatus,
  budgetStatus: OverallRagStatus
): OverallRagStatus {
  if (scheduleStatus === 'RED' || budgetStatus === 'RED') {
    return 'RED';
  }
  if (scheduleStatus === 'AMBER' || budgetStatus === 'AMBER') {
    return 'AMBER';
  }
  return 'GREEN';
}

export function calculateBaselineAsOfDate(
  rawReportDate: string,
  tasks: Task[]
): InteractiveBaseline {
  const reportDate = clampReportDate(rawReportDate);
  const reportingPeriodLabel = `01 January 2027 to ${formatLongDate(reportDate)}`;

  let totalEffort = 0;
  let plannedEffortSum = 0;

  for (const task of tasks) {
    const effort = task.effortHours || 40;
    totalEffort += effort;
    plannedEffortSum += computePlannedTaskFraction(task, reportDate) * effort;
  }

  const plannedWorkPercent =
    totalEffort > 0 ? Math.round((plannedEffortSum / totalEffort) * 1000) / 10 : 0;

  const plannedCostEgp = computePlannedCostAtDate(reportDate);
  const sliderMaxCostEgp = Math.max(
    ORIGINAL_EVM_BASELINE.totalBudget,
    Math.ceil((plannedCostEgp * 1.4) / 10000) * 10000
  );

  // Display ONLY existing tasks whose planned finish dates fall on or before the selected reporting date
  const tasksDue: InteractiveReportTask[] = tasks
    .filter((t) => t.dueDate <= reportDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.id.localeCompare(b.id))
    .map((t) => ({
      id: t.id,
      wbsId: t.wbsId,
      name: t.name,
      assignedTo: t.assignedTo,
      startDate: t.startDate,
      dueDate: t.dueDate,
      effortHours: t.effortHours,
      demoStatus: 'Completed on Schedule',
    }));

  return {
    reportDate,
    reportingPeriodLabel,
    plannedWorkPercent,
    plannedCostEgp,
    sliderMaxCostEgp,
    tasksDue,
  };
}

export function buildInteractiveProgressReport(
  baseline: InteractiveBaseline,
  actualWorkPercent: number,
  actualCostEgp: number
): InteractiveProgressReport {
  const clampedWork = Math.max(0, Math.min(100, Math.round(actualWorkPercent * 10) / 10));
  const clampedCost = Math.max(0, Math.round(actualCostEgp));

  const scheduleVariancePercent =
    Math.round((clampedWork - baseline.plannedWorkPercent) * 10) / 10;
  const scheduleStatus = evaluateScheduleStatus(scheduleVariancePercent);

  const budgetVarianceEgp = Math.round(clampedCost - baseline.plannedCostEgp);
  const budgetVariancePercent =
    baseline.plannedCostEgp > 0
      ? Math.round((budgetVarianceEgp / baseline.plannedCostEgp) * 1000) / 10
      : budgetVarianceEgp > 0
        ? 100
        : 0;
  const budgetStatus = evaluateBudgetStatus(clampedCost, baseline.plannedCostEgp);

  const overallStatus = evaluateOverallStatus(scheduleStatus, budgetStatus);

  return {
    reportDate: baseline.reportDate,
    reportingPeriodLabel: baseline.reportingPeriodLabel,
    overallStatus,
    plannedWorkPercent: baseline.plannedWorkPercent,
    actualWorkPercent: clampedWork,
    scheduleVariancePercent,
    scheduleStatus,
    plannedCostEgp: baseline.plannedCostEgp,
    actualCostEgp: clampedCost,
    budgetVarianceEgp,
    budgetVariancePercent,
    budgetStatus,
    tasksDue: baseline.tasksDue,
  };
}
