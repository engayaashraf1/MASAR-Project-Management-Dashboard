import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { MilestoneId } from '../types';
import { EvmAlert, EvmCostCategory, EvmMonthKey } from '../types/evm';
import {
  EVM_MONTHS,
  INITIAL_MILESTONE_ALLOCATIONS,
  MonthlyCategoryActualsMatrix,
  OFFICIAL_COST_CATEGORIES,
  ORIGINAL_EVM_BASELINE,
  PDF_COST_CATEGORIES,
  PDF_MONTHLY_PLAN,
  buildBaselineMonthlyCategoryActuals,
} from '../data/officialBudgetPlan';
import { INITIAL_MILESTONES } from '../data/initialData';
import {
  ReportingPeriodInfo,
  formatEgp,
  formatSignedEgp,
  getMilestonePlannedProgressAtMonth,
  getReportingPeriodFromDate,
} from '../utils/evmCalculations';
import { useProject } from './ProjectContext';

export interface SimulationCategoryRow {
  id: string;
  number: number;
  name: EvmCostCategory;
  owner: string;
  estimatedCost: number; // Original agreed PDF annual estimated cost (fixed reference)
  plannedToDate: number; // Cumulative planned cost up to selected Reporting Date
  originalActualCost: number; // Baseline illustrative actual cost up to selected Reporting Date
  actualCost: number; // Live simulated actual cost up to selected Reporting Date
  maxAllowedActual: number; // Max permitted simulated actual cost up to selected Reporting Date
  hasStarted: boolean; // True once category has planned or incurred spend by Reporting Date
  variance: number; // plannedToDate - actualCost
  itemStatus: 'Item Over Budget' | 'Below Estimated Cost' | 'On Estimate' | 'Not Started';
}

export interface SimulationMonthRow {
  month: EvmMonthKey;
  monthName: string;
  shortName: string;
  milestoneLabel: string;
  plannedCost: number; // Original PDF planned cost (fixed baseline)
  originalActualCost: number; // Original PDF illustrative monthly actual
  actualCost: number; // Live simulated monthly actual (0 for future months past Reporting Date)
  variance: number; // plannedCost - actualCost
  isFuture: boolean;
  isAboveMonthlyPlan: boolean;
}

export type MilestoneProgressStatus = 'Ahead of Schedule' | 'On Track' | 'Behind Schedule';

export interface SimulationMilestoneRow {
  milestoneId: MilestoneId;
  name: string;
  shortName: string;
  plannedStartDate: string;
  plannedFinishDate: string;
  allocatedBudget: number;
  isConfigured: boolean;
  sourceNote: string;
  hasStarted: boolean;
  plannedProgressPercent: number;
  actualProgressPercent: number;
  originalActualProgressPercent: number;
  progressVariance: number;
  earnedValue: number;
  status: MilestoneProgressStatus;
}

export interface EvmSimulationState {
  monthlyCategoryActuals: MonthlyCategoryActualsMatrix;
  milestoneOverrides: Partial<Record<MilestoneId, number>>;
}

export interface EvmSimulationMetrics {
  totalBudget: number;
  bac: number;
  contingencyReserve: number;
  totalEstimatedCost: number;
  totalPlannedToDate: number;
  totalSimulatedActualCost: number;
  originalTotalActualCost: number;
  masterMaxAllowedActual: number;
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
  actualSpentPercentOfBac: number;
  overBudgetItemsCount: number;
  belowEstimateItemsCount: number;
  notStartedItemsCount: number;
  delayedMilestonesCount: number;
  aheadMilestonesCount: number;
  onTrackMilestonesCount: number;
  aboveMonthlyPlanMonths: SimulationMonthRow[];
  alerts: EvmAlert[];
  monthlySeries: {
    month: EvmMonthKey;
    monthName: string;
    shortName: string;
    plannedMonthly: number;
    actualMonthly: number;
    varianceMonthly: number;
    cumulativePv: number;
    cumulativeEv: number | null;
    cumulativeAc: number | null;
    cpi: number | null;
    spi: number | null;
    isFuture: boolean;
  }[];
}

interface EvmContextType {
  state: EvmSimulationState;
  simulatedDate: string;
  reportingPeriod: ReportingPeriodInfo;
  categories: SimulationCategoryRow[];
  months: SimulationMonthRow[];
  milestonesData: SimulationMilestoneRow[];
  metrics: EvmSimulationMetrics;
  hasSimulationChanges: boolean;
  hasProgressChanges: boolean;

  // Live temporary simulation controls (never persisted)
  updateCategoryActualCost: (category: EvmCostCategory, amount: number) => void;
  updateTotalActualCost: (targetTotalAc: number) => void;
  updateMilestoneProgress: (milestoneId: MilestoneId, progressPercent: number) => void;
  setReportingMonth: (month: EvmMonthKey) => void;
  resetProgressOnly: () => void;
  resetToOriginalValues: () => void;
}

const EvmContext = createContext<EvmContextType | undefined>(undefined);

const MILESTONE_ORDER: MilestoneId[] = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9'];

const BASELINE_MONTHLY_MATRIX: MonthlyCategoryActualsMatrix = buildBaselineMonthlyCategoryActuals();

// Exact baseline schedule dates extracted from OFFICIAL_TASKS / INITIAL_MILESTONES
const FALLBACK_MILESTONE_DATES: Record<MilestoneId, { startDate: string; endDate: string }> = {
  M1: { startDate: '2027-01-01', endDate: '2027-02-28' },
  M2: { startDate: '2027-03-01', endDate: '2027-03-31' },
  M3: { startDate: '2027-04-01', endDate: '2027-07-31' },
  M4: { startDate: '2027-08-01', endDate: '2027-09-30' },
  M5: { startDate: '2027-10-01', endDate: '2027-10-31' },
  M6: { startDate: '2027-11-01', endDate: '2027-11-01' },
  M7: { startDate: '2027-11-01', endDate: '2027-12-15' },
  M8: { startDate: '2027-12-16', endDate: '2027-12-23' },
  M9: { startDate: '2027-12-24', endDate: '2027-12-31' },
};

const MILESTONE_TITLES: Record<MilestoneId, { name: string; shortName: string }> = {
  M1: {
    name: 'Project Initiation, Stakeholders & Partnerships',
    shortName: 'Initiation & Partnerships',
  },
  M2: {
    name: 'Planning & Design',
    shortName: 'Planning & Design',
  },
  M3: {
    name: 'Platform Development',
    shortName: 'Platform Development',
  },
  M4: {
    name: 'Integration & Partner Activation',
    shortName: 'Integration & Activation',
  },
  M5: {
    name: 'Testing & Pilot Preparation',
    shortName: 'Testing & Preparation',
  },
  M6: {
    name: 'MASAR Pilot Launch',
    shortName: 'Pilot Launch',
  },
  M7: {
    name: 'Pilot Monitoring & Operation',
    shortName: 'Pilot Operation',
  },
  M8: {
    name: 'Pilot Evaluation',
    shortName: 'Pilot Evaluation',
  },
  M9: {
    name: 'Project Closure',
    shortName: 'Project Closure',
  },
};

function buildInitialSimulationState(): EvmSimulationState {
  return {
    monthlyCategoryActuals: buildBaselineMonthlyCategoryActuals(),
    milestoneOverrides: {},
  };
}

function clampNonNegativeInt(val: number): number {
  if (!Number.isFinite(val) || Number.isNaN(val)) return 0;
  return Math.max(0, Math.round(val));
}

function clampProgressPercent(val: number): number {
  if (!Number.isFinite(val) || Number.isNaN(val)) return 0;
  return Math.max(0, Math.min(100, Math.round(val)));
}

/**
 * Distributes an integer `target` across `weights` using largest-remainder rounding
 * so the sum of returned integers equals `target` exactly.
 */
function allocateIntegerProportional(target: number, weights: number[]): number[] {
  const safeTarget = clampNonNegativeInt(target);
  const n = weights.length;
  if (n === 0) return [];

  const weightSum = weights.reduce((s, w) => s + Math.max(0, w), 0);
  if (weightSum <= 0) {
    const base = Math.floor(safeTarget / n);
    const rem = safeTarget - base * n;
    return Array.from({ length: n }, (_, idx) => base + (idx < rem ? 1 : 0));
  }

  const exact = weights.map((w) => (Math.max(0, w) / weightSum) * safeTarget);
  const floored = exact.map((v) => Math.floor(v));
  const remainder = safeTarget - floored.reduce((s, v) => s + v, 0);
  const order = exact
    .map((v, idx) => ({ idx, frac: v - floored[idx] }))
    .sort((a, b) => b.frac - a.frac);

  const result = [...floored];
  for (let i = 0; i < remainder; i++) {
    result[order[i % order.length].idx] += 1;
  }
  return result;
}

/**
 * Computes Total Earned Value directly from the 9 milestones' simulated Actual Progress %,
 * honoring exact PDF budgets for M1–M5 and the exact PDF Nov (M6/M7 = 313,333) & Dec (M7/M8/M9 = 250,334)
 * grouped milestone pools so M6–M9 never require invented individual budget splits and Total EV = BAC at 100%.
 */
export function computeTotalEvFromMilestones(milestoneProgress: Record<MilestoneId, number>): {
  totalEv: number;
  perMilestoneEv: Record<MilestoneId, number>;
} {
  const novPlan = PDF_MONTHLY_PLAN.find((m) => m.month === '2027-11')?.plannedCost ?? 313333;
  const decPlan = PDF_MONTHLY_PLAN.find((m) => m.month === '2027-12')?.plannedCost ?? 250334;

  const allocById = new Map(INITIAL_MILESTONE_ALLOCATIONS.map((a) => [a.milestoneId, a]));

  const m1Ev = Math.round(((allocById.get('M1')?.allocatedBudget ?? 326666) * (milestoneProgress.M1 ?? 0)) / 100);
  const m2Ev = Math.round(((allocById.get('M2')?.allocatedBudget ?? 228334) * (milestoneProgress.M2 ?? 0)) / 100);
  const m3Ev = Math.round(((allocById.get('M3')?.allocatedBudget ?? 725333) * (milestoneProgress.M3 ?? 0)) / 100);
  const m4Ev = Math.round(((allocById.get('M4')?.allocatedBudget ?? 454667) * (milestoneProgress.M4 ?? 0)) / 100);
  const m5Ev = Math.round(((allocById.get('M5')?.allocatedBudget ?? 428333) * (milestoneProgress.M5 ?? 0)) / 100);

  // M6–M9 grouped PDF pool contributions:
  // Nov (M6/M7 = 313,333 -> 156,667 + 156,666) + Dec (M7/M8/M9 = 250,334 -> 83,444 + 83,445 + 83,445) = 563,667
  const m6NovShare = Math.ceil(novPlan / 2);
  const m7NovShare = Math.floor(novPlan / 2);
  const m7DecShare = Math.floor(decPlan / 3);
  const m8DecShare = Math.ceil((decPlan - m7DecShare) / 2);
  const m9DecShare = decPlan - m7DecShare - m8DecShare;

  const m6PoolEv = Math.round((m6NovShare * (milestoneProgress.M6 ?? 0)) / 100);
  const m7PoolEv = Math.round(((m7NovShare + m7DecShare) * (milestoneProgress.M7 ?? 0)) / 100);
  const m8PoolEv = Math.round((m8DecShare * (milestoneProgress.M8 ?? 0)) / 100);
  const m9PoolEv = Math.round((m9DecShare * (milestoneProgress.M9 ?? 0)) / 100);

  const totalEv = m1Ev + m2Ev + m3Ev + m4Ev + m5Ev + m6PoolEv + m7PoolEv + m8PoolEv + m9PoolEv;

  return {
    totalEv,
    perMilestoneEv: {
      M1: m1Ev,
      M2: m2Ev,
      M3: m3Ev,
      M4: m4Ev,
      M5: m5Ev,
      M6: m6PoolEv,
      M7: m7PoolEv,
      M8: m8PoolEv,
      M9: m9PoolEv,
    },
  };
}

export interface EvmSimulationSnapshot {
  reportingPeriod: ReportingPeriodInfo;
  categories: SimulationCategoryRow[];
  months: SimulationMonthRow[];
  milestonesData: SimulationMilestoneRow[];
  metrics: EvmSimulationMetrics;
  hasProgressChanges: boolean;
  hasSimulationChanges: boolean;
}

/**
 * Pure time-based Budget & EVM evaluation function driven strictly by `simulatedDate`.
 * Exposed separately so automated verification scripts can validate every Reporting Date directly.
 */
export function computeEvmSimulationSnapshot(
  state: EvmSimulationState,
  simulatedDate: string,
  milestoneScheduleList?: { id: MilestoneId; startDate: string; endDate: string }[]
): EvmSimulationSnapshot {
  const reportingPeriod = getReportingPeriodFromDate(simulatedDate);
  const { activeMonthIdx, activeMonthKey, periodEndDate, isBeforeProjectStart } = reportingPeriod;

  const activeMonths = activeMonthIdx >= 0 ? EVM_MONTHS.slice(0, activeMonthIdx + 1) : [];

  const categories: SimulationCategoryRow[] = PDF_COST_CATEGORIES.map((c) => {
    let plannedToDate = 0;
    let originalActualCost = 0;
    let actualCost = 0;

    for (let i = 0; i <= activeMonthIdx; i++) {
      const mPlan = PDF_MONTHLY_PLAN[i];
      if (!mPlan) continue;
      plannedToDate += mPlan.categoryBreakdown[c.name] || 0;
      originalActualCost += BASELINE_MONTHLY_MATRIX[mPlan.month]?.[c.name] || 0;
      actualCost += state.monthlyCategoryActuals[mPlan.month]?.[c.name] || 0;
    }

    const hasStarted = activeMonthIdx >= 0 && (plannedToDate > 0 || actualCost > 0);
    const maxAllowedActual = plannedToDate > 0 ? Math.round(plannedToDate * 2.5) : 0;
    const clampedActualCost = hasStarted ? Math.min(actualCost, maxAllowedActual || actualCost) : 0;
    const variance = plannedToDate - clampedActualCost;

    let itemStatus: SimulationCategoryRow['itemStatus'] = 'Not Started';
    if (!hasStarted) {
      itemStatus = 'Not Started';
    } else if (clampedActualCost > plannedToDate) {
      itemStatus = 'Item Over Budget';
    } else if (clampedActualCost < plannedToDate) {
      itemStatus = 'Below Estimated Cost';
    } else {
      itemStatus = 'On Estimate';
    }

    return {
      id: c.id,
      number: c.number,
      name: c.name,
      owner: c.owner,
      estimatedCost: c.estimatedCost,
      plannedToDate,
      originalActualCost,
      actualCost: clampedActualCost,
      maxAllowedActual,
      hasStarted,
      variance,
      itemStatus,
    };
  });

  const months: SimulationMonthRow[] = PDF_MONTHLY_PLAN.map((mp, idx) => {
    const isFuture = activeMonthIdx < 0 || idx > activeMonthIdx;
    const actualCost = isFuture
      ? 0
      : OFFICIAL_COST_CATEGORIES.reduce(
          (s, cat) => s + (state.monthlyCategoryActuals[mp.month]?.[cat] || 0),
          0
        );
    const variance = mp.plannedCost - actualCost;
    return {
      month: mp.month,
      monthName: mp.monthName,
      shortName: mp.shortName,
      milestoneLabel: mp.milestoneLabel,
      plannedCost: mp.plannedCost,
      originalActualCost: mp.illustrativeActualCost,
      actualCost,
      variance,
      isFuture,
      isAboveMonthlyPlan: !isFuture && actualCost > mp.plannedCost,
    };
  });

  const scheduleMap = new Map(
    (milestoneScheduleList || []).map((m) => [
      m.id,
      { startDate: m.startDate, endDate: m.endDate },
    ])
  );

  const effectiveMilestoneProgress = {} as Record<MilestoneId, number>;
  const plannedMilestoneProgressAtActive = {} as Record<MilestoneId, number>;
  const milestoneStartedMap = {} as Record<MilestoneId, boolean>;

  MILESTONE_ORDER.forEach((mId) => {
    const sched = scheduleMap.get(mId) || FALLBACK_MILESTONE_DATES[mId];
    const hasStarted = !isBeforeProjectStart && sched.startDate <= periodEndDate;
    milestoneStartedMap[mId] = hasStarted;

    const plannedPct =
      activeMonthKey !== null
        ? getMilestonePlannedProgressAtMonth(sched.startDate, sched.endDate, activeMonthKey)
        : 0;
    plannedMilestoneProgressAtActive[mId] = plannedPct;

    if (!hasStarted) {
      effectiveMilestoneProgress[mId] = 0;
    } else {
      effectiveMilestoneProgress[mId] = clampProgressPercent(
        state.milestoneOverrides[mId] ?? plannedPct
      );
    }
  });

  const evResult = computeTotalEvFromMilestones(effectiveMilestoneProgress);

  const milestonesData: SimulationMilestoneRow[] = INITIAL_MILESTONE_ALLOCATIONS.map((alloc) => {
    const mId = alloc.milestoneId;
    const sched = scheduleMap.get(mId) || FALLBACK_MILESTONE_DATES[mId];
    const meta = MILESTONE_TITLES[mId];
    const plannedProgressPercent = plannedMilestoneProgressAtActive[mId] ?? 0;
    const actualProgressPercent = effectiveMilestoneProgress[mId] ?? 0;
    const hasStarted = milestoneStartedMap[mId] ?? false;
    const progressVariance = actualProgressPercent - plannedProgressPercent;

    let status: MilestoneProgressStatus = 'On Track';
    if (actualProgressPercent > plannedProgressPercent) {
      status = 'Ahead of Schedule';
    } else if (actualProgressPercent < plannedProgressPercent) {
      status = 'Behind Schedule';
    }

    const initMilestone = INITIAL_MILESTONES.find((im) => im.id === mId);

    return {
      milestoneId: mId,
      name: meta.name,
      shortName: initMilestone?.shortName || meta.shortName,
      plannedStartDate: sched.startDate,
      plannedFinishDate: sched.endDate,
      allocatedBudget: alloc.allocatedBudget,
      isConfigured: alloc.isConfigured,
      sourceNote: alloc.sourceNote,
      hasStarted,
      plannedProgressPercent,
      actualProgressPercent,
      originalActualProgressPercent: plannedProgressPercent,
      progressVariance,
      earnedValue: evResult.perMilestoneEv[mId] ?? 0,
      status,
    };
  });

  const totalBudget = ORIGINAL_EVM_BASELINE.totalBudget; // 3,000,000 (fixed)
  const bac = ORIGINAL_EVM_BASELINE.bac; // 2,727,000 (fixed)
  const contingencyReserve = ORIGINAL_EVM_BASELINE.contingencyReserve; // 273,000 (fixed)
  const totalEstimatedCost = PDF_COST_CATEGORIES.reduce((s, c) => s + c.estimatedCost, 0);
  const totalPlannedToDate = categories.reduce((s, c) => s + c.plannedToDate, 0);
  const originalTotalActualCost = categories.reduce((s, c) => s + c.originalActualCost, 0);
  const totalSimulatedActualCost = categories.reduce((s, c) => s + c.actualCost, 0);

  let cumPv = 0;
  let cumAc = 0;

  const monthlySeries = months.map((m, idx) => {
    cumPv += m.plannedCost;
    const isFuture = m.isFuture;

    if (isFuture) {
      return {
        month: m.month,
        monthName: m.monthName,
        shortName: m.shortName,
        plannedMonthly: m.plannedCost,
        actualMonthly: 0,
        varianceMonthly: m.plannedCost,
        cumulativePv: cumPv,
        cumulativeEv: null,
        cumulativeAc: null,
        cpi: null,
        spi: null,
        isFuture: true,
      };
    }

    cumAc += m.actualCost;
    let cumulativeEv: number;

    if (idx === activeMonthIdx) {
      cumulativeEv = evResult.totalEv;
    } else {
      const progressAtMonth = {} as Record<MilestoneId, number>;
      MILESTONE_ORDER.forEach((mId) => {
        const sched = scheduleMap.get(mId) || FALLBACK_MILESTONE_DATES[mId];
        const plannedAtIdx = getMilestonePlannedProgressAtMonth(
          sched.startDate,
          sched.endDate,
          m.month
        );
        const plannedAtActive = plannedMilestoneProgressAtActive[mId] ?? 0;
        const overrideVal = state.milestoneOverrides[mId];

        if (!milestoneStartedMap[mId]) {
          progressAtMonth[mId] = 0;
        } else if (overrideVal === undefined) {
          progressAtMonth[mId] = plannedAtIdx;
        } else if (plannedAtActive > 0) {
          progressAtMonth[mId] = clampProgressPercent(
            (overrideVal * plannedAtIdx) / plannedAtActive
          );
        } else {
          progressAtMonth[mId] =
            sched.startDate <= EVM_MONTHS[idx].endDate ? overrideVal : 0;
        }
      });

      cumulativeEv = Math.min(
        evResult.totalEv,
        computeTotalEvFromMilestones(progressAtMonth).totalEv
      );
    }

    const cappedEv = Math.min(bac, cumulativeEv);
    return {
      month: m.month,
      monthName: m.monthName,
      shortName: m.shortName,
      plannedMonthly: m.plannedCost,
      actualMonthly: m.actualCost,
      varianceMonthly: m.variance,
      cumulativePv: cumPv,
      cumulativeEv: cappedEv,
      cumulativeAc: cumAc,
      cpi: cumAc > 0 ? cappedEv / cumAc : null,
      spi: cumPv > 0 ? cappedEv / cumPv : null,
      isFuture: false,
    };
  });

  const activePoint = activeMonthIdx >= 0 ? monthlySeries[activeMonthIdx] : null;
  const pv = activePoint?.cumulativePv ?? 0;
  const ev = activeMonthIdx >= 0 ? evResult.totalEv : 0;
  const ac = totalSimulatedActualCost;
  const masterMaxAllowedActual =
    activeMonthIdx >= 0 && bac > 0 ? Math.round((pv / bac) * 6000000) : 0;

  const cv = ev - ac;
  const sv = ev - pv;
  const cpi = ac > 0 ? ev / ac : null;
  const spi = pv > 0 ? ev / pv : null;
  const eac = cpi !== null && cpi > 0 ? bac / cpi : null;
  const etc = eac !== null ? eac - ac : null;
  const vac = eac !== null ? bac - eac : null;
  const tcpi = bac - ac > 0 ? (bac - ev) / (bac - ac) : null;

  const overBudgetItemsCount = categories.filter(
    (c) => c.hasStarted && c.itemStatus === 'Item Over Budget'
  ).length;
  const belowEstimateItemsCount = categories.filter(
    (c) => c.hasStarted && c.itemStatus === 'Below Estimated Cost'
  ).length;
  const notStartedItemsCount = categories.filter((c) => !c.hasStarted).length;
  const aboveMonthlyPlanMonths =
    activeMonthIdx >= 0
      ? months.slice(0, activeMonthIdx + 1).filter((m) => m.isAboveMonthlyPlan)
      : [];

  const delayedMilestones = milestonesData.filter((m) => m.status === 'Behind Schedule');
  const aheadMilestones = milestonesData.filter((m) => m.status === 'Ahead of Schedule');
  const onTrackMilestones = milestonesData.filter((m) => m.status === 'On Track');

  const alerts: EvmAlert[] = [];

  if (isBeforeProjectStart) {
    alerts.push({
      id: 'pre-project',
      severity: 'info',
      title: `Pre-Project Date (${simulatedDate}) — No Spending Incurred Yet`,
      detail: 'Project execution begins on 1 January 2027. Actual Cost and Planned Value are EGP 0.',
      metricTag: 'Pre-2027',
    });
  } else if (cpi === null) {
    alerts.push({
      id: 'cpi-zero',
      severity: 'info',
      title: 'Actual Cost is EGP 0 — CPI Not Meaningful',
      detail: 'Increase any started cost category Actual Cost above EGP 0 to evaluate Cost Performance Index (CPI).',
      metricTag: 'CPI = N/A',
    });
  } else if (ev === ac) {
    alerts.push({
      id: 'cpi-on-budget',
      severity: 'positive',
      title: 'Cost Performance is On Budget (CPI = 1.00)',
      detail: `Earned Value (${formatEgp(ev)}) matches Actual Cost (${formatEgp(ac)}) exactly.`,
      metricTag: 'CPI = 1.00',
    });
  } else if (cpi < 1) {
    alerts.push({
      id: 'cpi-unfavorable',
      severity: 'critical',
      title: `Cost Performance is Unfavorable (CPI ${cpi.toFixed(2)} < 1.00)`,
      detail: `Earning EGP ${cpi.toFixed(2)} of planned work per EGP 1.00 spent (CV ${formatSignedEgp(cv)}).`,
      metricTag: 'CPI < 1',
    });
  } else {
    alerts.push({
      id: 'cpi-favorable',
      severity: 'positive',
      title: `Cost Performance is Favorable (CPI ${cpi.toFixed(2)} > 1.00)`,
      detail: `Delivering work more efficiently than planned cost (${formatSignedEgp(cv)} favorable variance).`,
      metricTag: 'CPI > 1',
    });
  }

  if (spi !== null) {
    if (spi < 1) {
      alerts.push({
        id: 'spi-behind',
        severity: 'warning',
        title: `Schedule Performance is Behind Plan (SPI ${spi.toFixed(2)} < 1.00)`,
        detail: `Earned Value (${formatEgp(ev)}) trails Planned Value (${formatEgp(pv)}) by ${formatSignedEgp(sv)}.`,
        metricTag: 'SPI < 1',
      });
    } else if (spi > 1) {
      alerts.push({
        id: 'spi-ahead',
        severity: 'positive',
        title: `Schedule Performance is Ahead of Plan (SPI ${spi.toFixed(2)} > 1.00)`,
        detail: `Earned Value (${formatEgp(ev)}) exceeds Planned Value (${formatEgp(pv)}) by ${formatSignedEgp(sv)}.`,
        metricTag: 'SPI > 1',
      });
    } else {
      alerts.push({
        id: 'spi-ontrack',
        severity: 'positive',
        title: 'Schedule Performance is On Track (SPI = 1.00)',
        detail: `Earned Value (${formatEgp(ev)}) aligns with Planned Value (${formatEgp(pv)}).`,
        metricTag: 'SPI = 1.00',
      });
    }
  }

  if (delayedMilestones.length > 0) {
    alerts.push({
      id: 'milestones-delayed',
      severity: 'warning',
      title: `${delayedMilestones.length} Milestone${delayedMilestones.length === 1 ? '' : 's'} Behind Schedule`,
      detail: `${delayedMilestones.map((m) => `${m.milestoneId} (${m.actualProgressPercent}% vs ${m.plannedProgressPercent}% planned)`).join(', ')}.`,
      metricTag: 'Behind Schedule',
    });
  }

  if (eac !== null && eac > bac) {
    alerts.push({
      id: 'eac-overrun',
      severity: 'critical',
      title: `Forecasted Cost Overrun (EAC ${formatEgp(eac)} > BAC ${formatEgp(bac)})`,
      detail: `Projected Variance at Completion (VAC) is ${formatSignedEgp(vac)}.`,
      metricTag: 'EAC > BAC',
    });
  }

  if (aboveMonthlyPlanMonths.length > 0) {
    alerts.push({
      id: 'monthly-above-plan',
      severity: 'warning',
      title: `Monthly Spending Above Plan in ${aboveMonthlyPlanMonths.length} ${aboveMonthlyPlanMonths.length === 1 ? 'Month' : 'Months'}`,
      detail: `${aboveMonthlyPlanMonths.map((m) => m.shortName).join(', ')} exceeded monthly planned cash-flow. (Monthly variance reflects period phasing, separate from cumulative CPI/CV.)`,
      metricTag: 'Monthly > Plan',
    });
  }

  const hasProgressChanges = MILESTONE_ORDER.some(
    (mId) =>
      milestoneStartedMap[mId] &&
      state.milestoneOverrides[mId] !== undefined &&
      state.milestoneOverrides[mId] !== plannedMilestoneProgressAtActive[mId]
  );

  const hasCostChanges = activeMonths.some((m) =>
    OFFICIAL_COST_CATEGORIES.some(
      (cat) =>
        (state.monthlyCategoryActuals[m.key]?.[cat] ?? 0) !==
        (BASELINE_MONTHLY_MATRIX[m.key]?.[cat] ?? 0)
    )
  );

  return {
    reportingPeriod,
    categories,
    months,
    milestonesData,
    metrics: {
      totalBudget,
      bac,
      contingencyReserve,
      totalEstimatedCost,
      totalPlannedToDate,
      totalSimulatedActualCost,
      originalTotalActualCost,
      masterMaxAllowedActual,
      pv,
      ev,
      ac,
      cv,
      sv,
      cpi,
      spi,
      eac,
      etc,
      vac,
      tcpi,
      plannedPercent: bac > 0 ? Math.round((pv / bac) * 1000) / 10 : 0,
      earnedPercent: bac > 0 ? Math.round((ev / bac) * 1000) / 10 : 0,
      actualSpentPercentOfBac: bac > 0 ? Math.round((ac / bac) * 1000) / 10 : 0,
      overBudgetItemsCount,
      belowEstimateItemsCount,
      notStartedItemsCount,
      delayedMilestonesCount: delayedMilestones.length,
      aheadMilestonesCount: aheadMilestones.length,
      onTrackMilestonesCount: onTrackMilestones.length,
      aboveMonthlyPlanMonths,
      alerts,
      monthlySeries,
    },
    hasProgressChanges,
    hasSimulationChanges: hasProgressChanges || hasCostChanges,
  };
}

export const EvmProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Strictly in-memory session state; always starts with exact PDF defaults on page load / refresh
  const [state, setState] = useState<EvmSimulationState>(() => buildInitialSimulationState());
  const { dynamicMetrics, simulatedDate, setSimulatedDate, currentRole } = useProject();

  // Clear any legacy persistent keys on mount so refresh always restores exact PDF defaults
  useEffect(() => {
    try {
      [
        'masar_simple_budget_evm_v1',
        'masar_evm_original_baseline_v1',
        'masar_evm_current_baseline_v1',
        'masar_evm_expenses_v1',
        'masar_evm_milestone_progress_v1',
        'masar_evm_baseline_history_v1',
        'masar_evm_settings_v1',
      ].forEach((k) => {
        localStorage.removeItem(k);
        sessionStorage.removeItem(k);
      });
    } catch {
      // ignore storage errors
    }
  }, []);

  const snapshot = useMemo(
    () =>
      computeEvmSimulationSnapshot(
        state,
        simulatedDate,
        dynamicMetrics?.milestoneProgressList
      ),
    [state, simulatedDate, dynamicMetrics?.milestoneProgressList]
  );

  // Update a single cost category's cumulative Actual Cost up to the selected Reporting Date
  const updateCategoryActualCost = (category: EvmCostCategory, raw: number) => {
    const { activeMonthIdx } = snapshot.reportingPeriod;
    const catRow = snapshot.categories.find((c) => c.name === category);
    if (activeMonthIdx < 0 || !catRow || !catRow.hasStarted || catRow.maxAllowedActual <= 0) {
      return;
    }

    const target = Math.max(0, Math.min(catRow.maxAllowedActual, clampNonNegativeInt(raw)));
    const activeMonths = EVM_MONTHS.slice(0, activeMonthIdx + 1);

    setState((prev) => {
      const baselineWeights = activeMonths.map(
        (m) => BASELINE_MONTHLY_MATRIX[m.key]?.[category] || 0
      );
      const planWeights = activeMonths.map((m, idx) => {
        if (baselineWeights[idx] > 0) return baselineWeights[idx];
        return PDF_MONTHLY_PLAN[idx]?.categoryBreakdown[category] || 0;
      });
      const allocated = allocateIntegerProportional(target, planWeights);

      const nextMatrix = { ...prev.monthlyCategoryActuals };
      activeMonths.forEach((m, idx) => {
        nextMatrix[m.key] = {
          ...nextMatrix[m.key],
          [category]: allocated[idx],
        };
      });

      return {
        ...prev,
        monthlyCategoryActuals: nextMatrix,
      };
    });
  };

  // Scale all started cost categories proportionally to match a target cumulative Total AC as of Reporting Date
  const updateTotalActualCost = (rawTarget: number) => {
    const { activeMonthIdx } = snapshot.reportingPeriod;
    const maxTotal = snapshot.metrics.masterMaxAllowedActual;
    if (activeMonthIdx < 0 || maxTotal <= 0) return;

    const target = Math.max(0, Math.min(maxTotal, clampNonNegativeInt(rawTarget)));
    const activeMonths = EVM_MONTHS.slice(0, activeMonthIdx + 1);
    const startedCategories = snapshot.categories.filter((c) => c.hasStarted);
    if (startedCategories.length === 0) return;

    setState((prev) => {
      const currentWeights = startedCategories.map((c) => c.actualCost);
      const currentSum = currentWeights.reduce((s, w) => s + w, 0);
      const fallbackWeights = startedCategories.map(
        (c) => c.originalActualCost || c.plannedToDate
      );
      const weights = currentSum > 0 ? currentWeights : fallbackWeights;
      const catTargets = allocateIntegerProportional(target, weights);

      const nextMatrix = { ...prev.monthlyCategoryActuals };
      activeMonths.forEach((m) => {
        nextMatrix[m.key] = { ...nextMatrix[m.key] };
      });

      startedCategories.forEach((catRow, cIdx) => {
        const catTarget = catTargets[cIdx];
        const catWeights = activeMonths.map((m, mIdx) => {
          const base = BASELINE_MONTHLY_MATRIX[m.key]?.[catRow.name] || 0;
          return base > 0 ? base : PDF_MONTHLY_PLAN[mIdx]?.categoryBreakdown[catRow.name] || 0;
        });
        const monthAlloc = allocateIntegerProportional(catTarget, catWeights);
        activeMonths.forEach((m, mIdx) => {
          nextMatrix[m.key][catRow.name] = monthAlloc[mIdx];
        });
      });

      return {
        ...prev,
        monthlyCategoryActuals: nextMatrix,
      };
    });
  };

  // Update a single milestone's Actual Progress % (only for milestones that have started by Reporting Date)
  const updateMilestoneProgress = (milestoneId: MilestoneId, rawPercent: number) => {
    const msRow = snapshot.milestonesData.find((m) => m.milestoneId === milestoneId);
    if (!msRow || !msRow.hasStarted) return;

    const pct = clampProgressPercent(rawPercent);
    setState((prev) => ({
      ...prev,
      milestoneOverrides: {
        ...prev.milestoneOverrides,
        [milestoneId]: pct,
      },
    }));
  };

  // Syncs global Reporting Date if PM selects a month from the S-Curve
  const setReportingMonth = (month: EvmMonthKey) => {
    if (currentRole !== 'project_manager') return;
    const meta = EVM_MONTHS.find((m) => m.key === month);
    if (meta) {
      setSimulatedDate(meta.endDate);
    }
  };

  const resetProgressOnly = () => {
    setState((prev) => ({
      ...prev,
      milestoneOverrides: {},
    }));
  };

  const resetToOriginalValues = () => {
    setState(buildInitialSimulationState());
  };

  return (
    <EvmContext.Provider
      value={{
        state,
        simulatedDate,
        reportingPeriod: snapshot.reportingPeriod,
        categories: snapshot.categories,
        months: snapshot.months,
        milestonesData: snapshot.milestonesData,
        metrics: snapshot.metrics,
        hasSimulationChanges: snapshot.hasSimulationChanges,
        hasProgressChanges: snapshot.hasProgressChanges,
        updateCategoryActualCost,
        updateTotalActualCost,
        updateMilestoneProgress,
        setReportingMonth,
        resetProgressOnly,
        resetToOriginalValues,
      }}
    >
      {children}
    </EvmContext.Provider>
  );
};

export const useEvm = (): EvmContextType => {
  const ctx = useContext(EvmContext);
  if (!ctx) {
    throw new Error('useEvm must be used within an EvmProvider');
  }
  return ctx;
};
