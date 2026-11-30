import { Milestone, MilestoneId } from '../types';
import {
  EvmAlert,
  EvmBudgetBaseline,
  EvmCategoryPerformance,
  EvmCostCategory,
  EvmExpenseRecord,
  EvmKpiMetrics,
  EvmMilestonePerformance,
  EvmMilestoneProgressState,
  EvmMonthKey,
  EvmMonthlyPlanItem,
  EvmMonthlySeriesPoint,
} from '../types/evm';
import { EVM_MONTHS, OFFICIAL_COST_CATEGORIES } from '../data/officialBudgetPlan';

export function formatEgp(value: number | null | undefined, compact = false): string {
  if (value === null || value === undefined || Number.isNaN(value)) return 'N/A';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(Math.round(value));
  if (compact && abs >= 1000000) {
    return `${sign}EGP ${(abs / 1000000).toFixed(2)}M`;
  }
  return `${sign}EGP ${abs.toLocaleString('en-US')}`;
}

export function formatSignedEgp(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return 'N/A';
  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  return `${sign}EGP ${Math.abs(Math.round(value)).toLocaleString('en-US')}`;
}

export function formatRatio(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value) || !Number.isFinite(value)) {
    return 'N/A';
  }
  return value.toFixed(2);
}

export function monthIndexFromKey(month: EvmMonthKey): number {
  return EVM_MONTHS.findIndex((m) => m.key === month);
}

export function monthKeyFromDate(dateStr: string): EvmMonthKey {
  if (!dateStr || dateStr.length < 7) return '2027-07';
  const prefix = dateStr.slice(0, 7);
  const found = EVM_MONTHS.find((m) => m.key === prefix);
  if (found) return found.key;
  if (prefix < '2027-01') return '2027-01';
  if (prefix > '2027-12') return '2027-12';
  return '2027-07';
}

export interface ReportingPeriodInfo {
  simulatedDate: string;
  isBeforeProjectStart: boolean;
  isAfterProjectEnd: boolean;
  activeMonthIdx: number; // -1 when before 2027-01-01, else 0..11
  activeMonthKey: EvmMonthKey | null;
  periodEndDate: string; // End date of active month or simulatedDate if before 2027
  periodLabel: string;
}

/**
 * Maps the global simulatedDate (YYYY-MM-DD) to the active 2027 reporting month.
 * Dates before 2027-01-01 return activeMonthIdx = -1 (0 incurred spending).
 * Dates within 2027 map to the corresponding month 0..11 (cumulative spending through that month).
 * Dates after 2027-12-31 map to 2027-12 (Full Year, activeMonthIdx = 11).
 */
export function getReportingPeriodFromDate(simulatedDate: string): ReportingPeriodInfo {
  if (!simulatedDate || simulatedDate < '2027-01-01') {
    return {
      simulatedDate,
      isBeforeProjectStart: true,
      isAfterProjectEnd: false,
      activeMonthIdx: -1,
      activeMonthKey: null,
      periodEndDate: simulatedDate || '2026-12-31',
      periodLabel: 'Pre-Project (Before Jan 2027)',
    };
  }

  if (simulatedDate > '2027-12-31') {
    const dec = EVM_MONTHS[11];
    return {
      simulatedDate,
      isBeforeProjectStart: false,
      isAfterProjectEnd: true,
      activeMonthIdx: 11,
      activeMonthKey: dec.key,
      periodEndDate: dec.endDate,
      periodLabel: 'December 2027 (Full Year)',
    };
  }

  const prefix = simulatedDate.slice(0, 7);
  const idx = EVM_MONTHS.findIndex((m) => m.key === prefix);
  const safeIdx = idx >= 0 ? idx : 11;
  const meta = EVM_MONTHS[safeIdx];

  return {
    simulatedDate,
    isBeforeProjectStart: false,
    isAfterProjectEnd: simulatedDate >= '2027-12-31',
    activeMonthIdx: safeIdx,
    activeMonthKey: meta.key,
    periodEndDate: meta.endDate,
    periodLabel: safeIdx === 11 ? 'December 2027 (Full Year)' : `${meta.name} 2027`,
  };
}

/**
 * Computes planned progress % (0..100) for a milestone at the end of a reporting month
 * based strictly on its planned start/finish dates from the project schedule.
 */
export function getMilestonePlannedProgressAtMonth(
  plannedStartDate: string,
  plannedFinishDate: string,
  reportingMonth: EvmMonthKey
): number {
  const monthMeta = EVM_MONTHS.find((m) => m.key === reportingMonth);
  if (!monthMeta) return 0;
  const evalDate = monthMeta.endDate;

  if (evalDate < plannedStartDate) return 0;
  if (evalDate >= plannedFinishDate) return 100;

  const startMs = new Date(plannedStartDate).getTime();
  const endMs = new Date(plannedFinishDate).getTime();
  const evalMs = new Date(evalDate).getTime();

  if (endMs <= startMs) return evalDate >= plannedFinishDate ? 100 : 0;
  const pct = ((evalMs - startMs) / (endMs - startMs)) * 100;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

/**
 * Rephases monthly planned category breakdowns proportionally using largest-remainder integer rounding
 * so each category's 12-month sum matches its annual budget exactly and monthly totals sum to BAC.
 */
export function rephaseMonthlyPlan(
  templatePlan: EvmMonthlyPlanItem[],
  newCategoryBudgets: Record<EvmCostCategory, number>
): EvmMonthlyPlanItem[] {
  const updatedMonths: EvmMonthlyPlanItem[] = templatePlan.map((m) => ({
    ...m,
    categoryBreakdown: { ...m.categoryBreakdown },
  }));

  for (const cat of OFFICIAL_COST_CATEGORIES) {
    const targetAnnual = Math.max(0, Math.round(newCategoryBudgets[cat] || 0));
    const oldWeights = templatePlan.map((m) => Math.max(0, m.categoryBreakdown[cat] || 0));
    const oldTotal = oldWeights.reduce((s, w) => s + w, 0);

    let allocated: number[];
    if (oldTotal === 0) {
      // Spread evenly across all 12 months if category had zero prior weights
      const base = Math.floor(targetAnnual / 12);
      const rem = targetAnnual - base * 12;
      allocated = Array.from({ length: 12 }, (_, idx) => base + (idx < rem ? 1 : 0));
    } else {
      const exact = oldWeights.map((w) => (w / oldTotal) * targetAnnual);
      const floored = exact.map((v) => Math.floor(v));
      let remainder = targetAnnual - floored.reduce((s, v) => s + v, 0);
      const order = exact
        .map((v, idx) => ({ idx, frac: v - floored[idx] }))
        .sort((a, b) => b.frac - a.frac);
      allocated = [...floored];
      for (let i = 0; i < remainder; i++) {
        allocated[order[i % order.length].idx] += 1;
      }
    }

    allocated.forEach((val, idx) => {
      updatedMonths[idx].categoryBreakdown[cat] = val;
    });
  }

  return updatedMonths.map((m) => ({
    ...m,
    plannedCost: OFFICIAL_COST_CATEGORIES.reduce(
      (sum, cat) => sum + (m.categoryBreakdown[cat] || 0),
      0
    ),
  }));
}

export interface EvmCalculationInput {
  baseline: EvmBudgetBaseline;
  expenses: EvmExpenseRecord[];
  milestoneProgressStates: EvmMilestoneProgressState[];
  milestones: Milestone[];
  milestoneScheduleDates: Record<MilestoneId, { startDate: string; endDate: string }>;
  reportingMonth: EvmMonthKey;
  milestoneFilter: 'ALL' | MilestoneId;
  categoryFilter: 'ALL' | EvmCostCategory;
  includeSampleSimulated: boolean;
}

export interface EvmCalculationOutput {
  kpis: EvmKpiMetrics;
  monthlySeries: EvmMonthlySeriesPoint[];
  categoryPerformance: EvmCategoryPerformance[];
  milestonePerformance: EvmMilestonePerformance[];
  alerts: EvmAlert[];
  pendingExpensesCount: number;
  pendingExpensesAmount: number;
  sampleExpensesIncludedCount: number;
  hasUnconfiguredMilestones: boolean;
  unconfiguredMilestonePool: number;
}

export function calculateEvmMetrics(input: EvmCalculationInput): EvmCalculationOutput {
  const {
    baseline,
    expenses,
    milestoneProgressStates,
    milestones,
    milestoneScheduleDates,
    reportingMonth,
    milestoneFilter,
    categoryFilter,
    includeSampleSimulated,
  } = input;

  const targetMonthIdx = Math.max(0, monthIndexFromKey(reportingMonth));

  // Eligible actual expenses for AC:
  // Always exclude Pending Approval from official AC (report count separately),
  // and exclude Sample / Simulated if includeSampleSimulated === false.
  const eligibleExpenses = expenses.filter((exp) => {
    if (exp.entryStatus === 'Pending Approval') return false;
    if (exp.isSampleSimulated && !includeSampleSimulated) return false;
    return true;
  });

  const pendingExpenses = expenses.filter((exp) => exp.entryStatus === 'Pending Approval');
  const pendingExpensesCount = pendingExpenses.length;
  const pendingExpensesAmount = pendingExpenses.reduce((s, e) => s + e.amount, 0);
  const sampleExpensesIncludedCount = eligibleExpenses.filter((e) => e.isSampleSimulated).length;

  const progressMap = new Map<MilestoneId, EvmMilestoneProgressState>();
  milestoneProgressStates.forEach((s) => progressMap.set(s.milestoneId, s));

  const allocMap = new Map<MilestoneId, (typeof baseline.milestoneAllocations)[number]>();
  baseline.milestoneAllocations.forEach((a) => allocMap.set(a.milestoneId, a));

  const milestoneConfiguredSum = baseline.milestoneAllocations.reduce(
    (sum, a) => sum + (a.isConfigured ? a.allocatedBudget : 0),
    0
  );
  const hasUnconfiguredMilestones = baseline.milestoneAllocations.some((a) => !a.isConfigured);
  const unconfiguredMilestonePool = Math.max(0, baseline.bac - milestoneConfiguredSum);

  // Build Milestone Performance at reportingMonth
  const milestonePerformance: EvmMilestonePerformance[] = milestones.map((m) => {
    const alloc = allocMap.get(m.id);
    const budgetAllocation = alloc?.allocatedBudget ?? 0;
    const isBudgetConfigured = alloc?.isConfigured ?? false;
    const sched = milestoneScheduleDates[m.id] || { startDate: '2027-01-01', endDate: m.plannedDate };
    const progState = progressMap.get(m.id);

    const actualProgressPercent = progState?.monthlyCumulativeProgress[reportingMonth] ?? 0;
    const prevMonthKey = targetMonthIdx > 0 ? EVM_MONTHS[targetMonthIdx - 1].key : null;
    const prevActualProgress = prevMonthKey
      ? progState?.monthlyCumulativeProgress[prevMonthKey] ?? 0
      : 0;
    const monthlyGainPercent = actualProgressPercent - prevActualProgress;

    const plannedProgressPercent = getMilestonePlannedProgressAtMonth(
      sched.startDate,
      sched.endDate,
      reportingMonth
    );

    // Time-phased PV for this milestone:
    // If M1-M5 match exclusive monthly plan months in baseline, use exact planned monthly cost up to reportingMonth;
    // otherwise use schedule-proportioned planned % of configured budget.
    let plannedValueToDate = 0;
    if (isBudgetConfigured && budgetAllocation > 0) {
      const exclusiveMonths = baseline.monthlyPlan.filter(
        (mp) => mp.linkedMilestones.length === 1 && mp.linkedMilestones[0] === m.id
      );
      if (exclusiveMonths.length > 0 && baseline.revisionNumber === 0) {
        plannedValueToDate = exclusiveMonths
          .filter((mp) => monthIndexFromKey(mp.month) <= targetMonthIdx)
          .reduce((s, mp) => s + mp.plannedCost, 0);
      } else {
        plannedValueToDate = Math.round((budgetAllocation * plannedProgressPercent) / 100);
      }
    }

    const earnedValue = Math.round((budgetAllocation * actualProgressPercent) / 100);
    const actualCostToDate = eligibleExpenses
      .filter(
        (e) =>
          e.milestoneId === m.id &&
          monthIndexFromKey(e.month) <= targetMonthIdx &&
          (categoryFilter === 'ALL' || e.category === categoryFilter)
      )
      .reduce((s, e) => s + e.amount, 0);

    let status: EvmMilestonePerformance['status'] = 'Not Started';
    if (!isBudgetConfigured) {
      status = 'Budget Not Configured';
    } else if (actualProgressPercent >= 100) {
      status = 'Completed';
    } else if (plannedProgressPercent === 0 && actualProgressPercent === 0) {
      status = 'Not Started';
    } else if (actualProgressPercent + 3 < plannedProgressPercent) {
      status = 'Behind Schedule';
    } else if (actualProgressPercent > plannedProgressPercent + 3) {
      status = 'Ahead of Schedule';
    } else {
      status = 'On Track';
    }

    return {
      milestoneId: m.id,
      name: m.name,
      shortName: m.shortName,
      plannedStartDate: sched.startDate,
      plannedFinishDate: sched.endDate,
      budgetAllocation,
      isBudgetConfigured,
      sourceNote: alloc?.sourceNote || 'Not configured',
      plannedProgressPercent,
      actualProgressPercent,
      monthlyGainPercent,
      plannedValueToDate,
      earnedValue,
      actualCostToDate,
      approvalStatus: progState?.approvalStatus || 'Approved',
      status,
    };
  });

  // Helper: earned weight for a given month key based on milestone progress at reportingMonth (for category EV)
  const getMonthEarnedRatioAt = (monthItem: EvmMonthlyPlanItem, evalMonth: EvmMonthKey): number => {
    const linked = monthItem.linkedMilestones;
    if (!linked || linked.length === 0) return 0;
    const totalPct = linked.reduce((s, mId) => {
      const p = progressMap.get(mId)?.monthlyCumulativeProgress[evalMonth] ?? 0;
      return s + p;
    }, 0);
    return totalPct / (linked.length * 100);
  };

  // Build 12-Month Series (Jan - Dec 2027) honoring Milestone & Category filters
  let cumPv = 0;
  let cumEv = 0;
  let cumAc = 0;

  const monthlySeries: EvmMonthlySeriesPoint[] = baseline.monthlyPlan.map((mp, idx) => {
    const monthKey = mp.month;
    const monthEnd = EVM_MONTHS[idx].endDate;

    // Monthly Planned Cost under current filters
    let plannedMonthly = 0;
    if (milestoneFilter === 'ALL') {
      plannedMonthly =
        categoryFilter === 'ALL' ? mp.plannedCost : mp.categoryBreakdown[categoryFilter] || 0;
    } else {
      // Milestone filter active
      const alloc = allocMap.get(milestoneFilter);
      const mSched = milestoneScheduleDates[milestoneFilter];
      const isExclusive =
        mp.linkedMilestones.length === 1 && mp.linkedMilestones[0] === milestoneFilter;

      if (isExclusive && baseline.revisionNumber === 0) {
        plannedMonthly =
          categoryFilter === 'ALL' ? mp.plannedCost : mp.categoryBreakdown[categoryFilter] || 0;
      } else if (alloc?.isConfigured && alloc.allocatedBudget > 0 && mSched) {
        // Compute incremental schedule planned budget for this month
        const prevMonth = idx > 0 ? EVM_MONTHS[idx - 1].key : null;
        const pctNow = getMilestonePlannedProgressAtMonth(mSched.startDate, mSched.endDate, monthKey);
        const pctPrev = prevMonth
          ? getMilestonePlannedProgressAtMonth(mSched.startDate, mSched.endDate, prevMonth)
          : 0;
        const monthMsBudget = Math.round((alloc.allocatedBudget * (pctNow - pctPrev)) / 100);
        if (categoryFilter === 'ALL') {
          plannedMonthly = monthMsBudget;
        } else {
          const monthTotal = mp.plannedCost || 1;
          const catShare = (mp.categoryBreakdown[categoryFilter] || 0) / monthTotal;
          plannedMonthly = Math.round(monthMsBudget * catShare);
        }
      }
    }

    // Monthly Actual Cost from saved expense records
    const actualMonthly = eligibleExpenses
      .filter((e) => {
        if (e.month !== monthKey) return false;
        if (milestoneFilter !== 'ALL' && e.milestoneId !== milestoneFilter) return false;
        if (categoryFilter !== 'ALL' && e.category !== categoryFilter) return false;
        return true;
      })
      .reduce((s, e) => s + e.amount, 0);

    cumPv += plannedMonthly;
    cumAc += actualMonthly;

    // Cumulative EV as of monthKey under current filters
    if (milestoneFilter !== 'ALL') {
      const alloc = allocMap.get(milestoneFilter);
      const progPct = progressMap.get(milestoneFilter)?.monthlyCumulativeProgress[monthKey] ?? 0;
      const msEv = alloc?.isConfigured ? (alloc.allocatedBudget * progPct) / 100 : 0;
      if (categoryFilter === 'ALL') {
        cumEv = Math.round(msEv);
      } else {
        const catShare = baseline.bac > 0 ? (mp.categoryBreakdown[categoryFilter] || 0) / (mp.plannedCost || 1) : 0;
        cumEv = Math.round(msEv * catShare);
      }
    } else if (categoryFilter === 'ALL') {
      cumEv = Math.round(
        baseline.milestoneAllocations.reduce((sum, alloc) => {
          if (!alloc.isConfigured || alloc.allocatedBudget <= 0) return sum;
          const pct = progressMap.get(alloc.milestoneId)?.monthlyCumulativeProgress[monthKey] ?? 0;
          return sum + (alloc.allocatedBudget * pct) / 100;
        }, 0)
      );
    } else {
      // Category filter across all milestones: sum planned category cost up to monthKey weighted by milestone physical completion at monthKey
      cumEv = Math.round(
        baseline.monthlyPlan.slice(0, idx + 1).reduce((sum, item) => {
          const catPlanned = item.categoryBreakdown[categoryFilter] || 0;
          const ratio = getMonthEarnedRatioAt(item, monthKey);
          return sum + catPlanned * ratio;
        }, 0)
      );
    }

    // Also clamp/handle endDate reference cleanly
    void monthEnd;

    const cpi = cumAc > 0 ? cumEv / cumAc : null;
    const spi = cumPv > 0 ? cumEv / cumPv : null;

    return {
      month: monthKey,
      monthName: mp.monthName,
      shortName: mp.shortName,
      plannedMonthly,
      actualMonthly,
      varianceMonthly: plannedMonthly - actualMonthly,
      cumulativePv: cumPv,
      cumulativeEv: cumEv,
      cumulativeAc: cumAc,
      cpi,
      spi,
    };
  });

  // Extract KPIs strictly at reportingMonth
  const activePoint = monthlySeries[targetMonthIdx] || monthlySeries[0];

  let filteredBac = baseline.bac;
  if (milestoneFilter !== 'ALL' && categoryFilter === 'ALL') {
    filteredBac = allocMap.get(milestoneFilter)?.allocatedBudget ?? 0;
  } else if (categoryFilter !== 'ALL' && milestoneFilter === 'ALL') {
    filteredBac =
      baseline.categories.find((c) => c.name === categoryFilter)?.estimatedCost ?? 0;
  } else if (milestoneFilter !== 'ALL' && categoryFilter !== 'ALL') {
    const msAlloc = allocMap.get(milestoneFilter)?.allocatedBudget ?? 0;
    const catBudget =
      baseline.categories.find((c) => c.name === categoryFilter)?.estimatedCost ?? 0;
    filteredBac = baseline.bac > 0 ? Math.round((msAlloc * catBudget) / baseline.bac) : 0;
  }

  const pv = activePoint?.cumulativePv ?? 0;
  const ev = activePoint?.cumulativeEv ?? 0;
  const ac = activePoint?.cumulativeAc ?? 0;

  const cv = ev - ac;
  const sv = ev - pv;
  const cpi = ac > 0 ? ev / ac : null;
  const spi = pv > 0 ? ev / pv : null;
  const eac = cpi !== null && cpi > 0 ? filteredBac / cpi : null;
  const etc = eac !== null ? eac - ac : null;
  const vac = eac !== null ? filteredBac - eac : null;
  const tcpi = filteredBac - ac > 0 ? (filteredBac - ev) / (filteredBac - ac) : null;

  const kpis: EvmKpiMetrics = {
    reportingMonth,
    totalBudget: baseline.totalBudget,
    bac: filteredBac,
    contingencyReserve: baseline.contingencyReserve,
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
    plannedPercent: filteredBac > 0 ? Math.round((pv / filteredBac) * 1000) / 10 : 0,
    earnedPercent: filteredBac > 0 ? Math.round((ev / filteredBac) * 1000) / 10 : 0,
    spentPercentOfBac: filteredBac > 0 ? Math.round((ac / filteredBac) * 1000) / 10 : 0,
  };

  // Cost Category Performance at reportingMonth
  const categoryPerformance: EvmCategoryPerformance[] = baseline.categories.map((cat) => {
    const plannedToDate = baseline.monthlyPlan
      .slice(0, targetMonthIdx + 1)
      .reduce((s, mp) => s + (mp.categoryBreakdown[cat.name] || 0), 0);

    const actualToDate = eligibleExpenses
      .filter(
        (e) =>
          e.category === cat.name &&
          monthIndexFromKey(e.month) <= targetMonthIdx &&
          (milestoneFilter === 'ALL' || e.milestoneId === milestoneFilter)
      )
      .reduce((s, e) => s + e.amount, 0);

    const varianceToDate = plannedToDate - actualToDate;
    const shareOfBacPercent =
      baseline.bac > 0 ? Math.round((cat.estimatedCost / baseline.bac) * 1000) / 10 : 0;
    const percentOfAnnualBudgetSpent =
      cat.estimatedCost > 0 ? Math.round((actualToDate / cat.estimatedCost) * 1000) / 10 : 0;

    return {
      category: cat.name,
      owner: cat.owner,
      annualBudget: cat.estimatedCost,
      shareOfBacPercent,
      plannedToDate,
      actualToDate,
      varianceToDate,
      percentOfAnnualBudgetSpent,
      isOverAnnualAllocation: actualToDate > cat.estimatedCost,
      isOverPlannedToDate: actualToDate > plannedToDate && plannedToDate > 0,
    };
  });

  // Automated Performance Alerts
  const alerts: EvmAlert[] = [];

  if (cpi !== null) {
    if (cpi < 0.98) {
      alerts.push({
        id: 'alert-over-budget',
        severity: 'critical',
        title: `Over Budget (CPI ${cpi.toFixed(2)} < 1.00)`,
        detail: `Earning EGP ${cpi.toFixed(2)} of planned work per EGP 1.00 spent. Cost Variance is ${formatSignedEgp(cv)}.`,
        metricTag: 'CPI < 1',
      });
    } else if (cpi > 1.02) {
      alerts.push({
        id: 'alert-under-budget',
        severity: 'positive',
        title: `Under Budget / Cost Efficient (CPI ${cpi.toFixed(2)} > 1.00)`,
        detail: `Delivering work below planned cost baseline with a favorable Cost Variance of ${formatSignedEgp(cv)}.`,
        metricTag: 'CPI > 1',
      });
    }
  }

  if (spi !== null) {
    if (spi < 0.98) {
      alerts.push({
        id: 'alert-behind-schedule',
        severity: 'warning',
        title: `Behind Schedule (SPI ${spi.toFixed(2)} < 1.00)`,
        detail: `Schedule progress is at ${(spi * 100).toFixed(0)}% of the time-phased planned baseline (${formatSignedEgp(sv)}).`,
        metricTag: 'SPI < 1',
      });
    } else if (spi > 1.02) {
      alerts.push({
        id: 'alert-ahead-schedule',
        severity: 'positive',
        title: `Ahead of Schedule (SPI ${spi.toFixed(2)} > 1.00)`,
        detail: `Physical milestone completion exceeds the baseline schedule by ${formatSignedEgp(sv)}.`,
        metricTag: 'SPI > 1',
      });
    }
  }

  if (
    cpi !== null &&
    spi !== null &&
    cpi >= 0.98 &&
    cpi <= 1.02 &&
    spi >= 0.98 &&
    spi <= 1.02
  ) {
    alerts.push({
      id: 'alert-on-track',
      severity: 'positive',
      title: 'Project On Track (CPI & SPI ≈ 1.00)',
      detail: `Cost (${cpi.toFixed(2)}) and Schedule (${spi.toFixed(2)}) indices are both tracking tightly to the approved baseline.`,
      metricTag: 'On Track',
    });
  }

  if (vac !== null) {
    if (vac < 0) {
      alerts.push({
        id: 'alert-vac-deficit',
        severity: 'critical',
        title: `Forecasted Cost Overrun: ${formatEgp(Math.abs(vac))} Deficit`,
        detail: `At current CPI (${formatRatio(cpi)}), Estimate at Completion (${formatEgp(eac)}) exceeds BAC (${formatEgp(filteredBac)}).`,
        metricTag: 'VAC < 0',
      });
    } else if (vac > 0) {
      alerts.push({
        id: 'alert-vac-surplus',
        severity: 'info',
        title: `Forecasted Budget Surplus: ${formatEgp(vac)}`,
        detail: `Projected Estimate at Completion (${formatEgp(eac)}) stays within BAC (${formatEgp(filteredBac)}).`,
        metricTag: 'VAC > 0',
      });
    }
  }

  const delayedMilestones = milestonePerformance.filter((m) => m.status === 'Behind Schedule');
  if (delayedMilestones.length > 0) {
    alerts.push({
      id: 'alert-delayed-milestones',
      severity: 'warning',
      title: `${delayedMilestones.length} Milestone${delayedMilestones.length > 1 ? 's' : ''} Behind Schedule`,
      detail: `${delayedMilestones.map((m) => `${m.milestoneId} (${m.actualProgressPercent}% vs ${m.plannedProgressPercent}% planned)`).join(', ')}.`,
      metricTag: 'Milestone Delay',
    });
  }

  const overBudgetCategories = categoryPerformance.filter((c) => c.isOverAnnualAllocation);
  if (overBudgetCategories.length > 0) {
    alerts.push({
      id: 'alert-over-categories',
      severity: 'critical',
      title: `${overBudgetCategories.length} Cost Categor${overBudgetCategories.length > 1 ? 'ies' : 'y'} Exceeded Annual Allocation`,
      detail: `${overBudgetCategories.map((c) => `${c.category} (${formatEgp(c.actualToDate)} / ${formatEgp(c.annualBudget)})`).join('; ')}.`,
      metricTag: 'Category Overrun',
    });
  }

  // Unusual spending spike detection (>25% above monthly planned cost in any active month up to reportingMonth)
  const spikeMonths = monthlySeries
    .slice(0, targetMonthIdx + 1)
    .filter((m) => m.plannedMonthly > 0 && m.actualMonthly > m.plannedMonthly * 1.25);
  if (spikeMonths.length > 0) {
    alerts.push({
      id: 'alert-spending-spike',
      severity: 'warning',
      title: `Unusual Monthly Spending Variance (>25% Over Plan)`,
      detail: `Detected in ${spikeMonths.map((m) => `${m.shortName} (${formatEgp(m.actualMonthly)} vs ${formatEgp(m.plannedMonthly)} plan)`).join(', ')}.`,
      metricTag: 'Spend Spike',
    });
  }

  if (hasUnconfiguredMilestones && unconfiguredMilestonePool > 0) {
    alerts.push({
      id: 'alert-unconfigured-milestones',
      severity: 'info',
      title: `M6–M9 Milestone Budgets Pending Split (${formatEgp(unconfiguredMilestonePool)})`,
      detail: `The PDF groups Nov (M6/M7) and Dec (M7/M8/M9). Configure individual M6–M9 budgets in Manage Budget to include them in milestone EV.`,
      metricTag: 'Config Needed',
    });
  }

  return {
    kpis,
    monthlySeries,
    categoryPerformance,
    milestonePerformance,
    alerts,
    pendingExpensesCount,
    pendingExpensesAmount,
    sampleExpensesIncludedCount,
    hasUnconfiguredMilestones,
    unconfiguredMilestonePool,
  };
}
