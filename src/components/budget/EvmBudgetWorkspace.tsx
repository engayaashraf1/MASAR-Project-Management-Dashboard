import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  RotateCcw,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { ExpenseRecord, MilestoneId } from '../../types';
import { SimulationMilestoneRow, useEvm } from '../../context/EvmContext';
import { formatEgp, formatRatio, formatSignedEgp } from '../../utils/evmCalculations';

interface EvmBudgetWorkspaceProps {
  onOpenExpenseModal?: () => void;
  onEditExpense?: (expense: ExpenseRecord) => void;
}

interface MilestoneGroup {
  id: string;
  title: string;
  milestoneIds: MilestoneId[];
}

const MILESTONE_GROUPS: MilestoneGroup[] = [
  {
    id: 'phase-build',
    title: 'Phase 1–3 · Initiation, Design & Build (M1–M3)',
    milestoneIds: ['M1', 'M2', 'M3'],
  },
  {
    id: 'phase-launch',
    title: 'Phase 4–6 · Integration, QA & Pilot Launch (M4–M6)',
    milestoneIds: ['M4', 'M5', 'M6'],
  },
  {
    id: 'phase-closure',
    title: 'Phase 7–9 · Pilot Ops, Evaluation & Closure (M7–M9)',
    milestoneIds: ['M7', 'M8', 'M9'],
  },
];

type ControlScopeFilter = 'all' | 'cost' | 'progress';

function formatCompactAxisEgp(val: number): string {
  const abs = Math.abs(val);
  const sign = val < 0 ? '-' : '';
  if (abs >= 1000000) return `${sign}${(abs / 1000000).toFixed(1)}M`;
  if (abs >= 1000) return `${sign}${Math.round(abs / 1000)}K`;
  return `${sign}${Math.round(abs)}`;
}

export const EvmBudgetWorkspace: React.FC<EvmBudgetWorkspaceProps> = () => {
  const {
    simulatedDate,
    reportingPeriod,
    categories,
    milestonesData,
    metrics,
    hasSimulationChanges,
    hasProgressChanges,
    updateCategoryActualCost,
    updateTotalActualCost,
    updateMilestoneProgress,
    setReportingMonth,
    resetProgressOnly,
    resetToOriginalValues,
  } = useEvm();

  const [controlScope, setControlScope] = useState<ControlScopeFilter>('all');
  const [hoveredScurveIdx, setHoveredScurveIdx] = useState<number | null>(null);
  const [hoveredCategoryId, setHoveredCategoryId] = useState<string | null>(null);
  const [hoveredCpiIdx, setHoveredCpiIdx] = useState<number | null>(null);
  const [hoveredForecastKey, setHoveredForecastKey] = useState<'BAC' | 'AC' | 'EAC' | null>(null);

  const [expandedMilestoneGroups, setExpandedMilestoneGroups] = useState<Record<string, boolean>>({
    'phase-build': true,
    'phase-launch': true,
    'phase-closure': true,
  });

  const toggleMilestoneGroup = (groupId: string) => {
    setExpandedMilestoneGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const milestoneById = new Map<MilestoneId, SimulationMilestoneRow>(
    milestonesData.map((m) => [m.milestoneId, m])
  );

  const activeMonthIdx = reportingPeriod.activeMonthIdx; // -1 if before Jan 2027, else 0..11

  // Dynamic chart scales derived strictly from live EVM state
  const maxScurveVal = Math.max(
    ...metrics.monthlySeries.map((p) =>
      Math.max(p.cumulativePv, p.cumulativeEv ?? 0, p.cumulativeAc ?? 0)
    ),
    metrics.bac || 100000
  );

  const maxCategoryVal = Math.max(
    ...categories.map((c) => Math.max(c.estimatedCost, c.actualCost)),
    100000
  );

  const validCpiVals = metrics.monthlySeries
    .map((p) => p.cpi)
    .filter((v): v is number => v !== null && Number.isFinite(v));
  const minCpiScale = Math.min(0.5, ...(validCpiVals.length ? validCpiVals : [0.8]));
  const maxCpiScale = Math.max(1.5, ...(validCpiVals.length ? validCpiVals : [1.2]));
  const cpiRange = Math.max(0.5, maxCpiScale - minCpiScale);

  const eacValue = metrics.eac ?? 0;
  const maxForecastVal = Math.max(metrics.bac, metrics.ac, eacValue, 100000) * 1.16;

  // Chart 1: Main S-Curve geometry (unchanged 12-month cumulative curves)
  const scW = 600;
  const scH = 228;
  const scPadL = 46;
  const scPadR = 16;
  const scPadT = 14;
  const scPadB = 26;
  const scPlotW = scW - scPadL - scPadR;
  const scPlotH = scH - scPadT - scPadB;

  const yFromScurveEgp = (val: number) =>
    scPadT +
    scPlotH -
    (Math.min(maxScurveVal, Math.max(0, val)) / (maxScurveVal || 1)) * scPlotH;

  // Chart 3: CPI 12-month trend SVG geometry
  const cpiW = 360;
  const cpiH = 136;
  const cpiPadL = 34;
  const cpiPadR = 10;
  const cpiPadT = 12;
  const cpiPadB = 22;
  const cpiPlotW = cpiW - cpiPadL - cpiPadR;
  const cpiPlotH = cpiH - cpiPadT - cpiPadB;

  const yFromCpi = (val: number) =>
    cpiPadT +
    cpiPlotH -
    ((Math.min(maxCpiScale, Math.max(minCpiScale, val)) - minCpiScale) / cpiRange) * cpiPlotH;

  // Chart 4: Cost Forecast (BAC vs AC vs EAC) SVG geometry
  const fcW = 340;
  const fcH = 166;
  const fcPadL = 44;
  const fcPadR = 14;
  const fcPadT = 22;
  const fcPadB = 26;
  const fcPlotW = fcW - fcPadL - fcPadR;
  const fcPlotH = fcH - fcPadT - fcPadB;

  const yFromForecast = (val: number) =>
    fcPadT +
    fcPlotH -
    (Math.min(maxForecastVal, Math.max(0, val)) / (maxForecastVal || 1)) * fcPlotH;

  const buildPath = (pts: { x: number; y: number | null }[]) => {
    let d = '';
    pts.forEach((p) => {
      if (p.y !== null && Number.isFinite(p.y)) {
        d += `${d ? ' L ' : 'M '}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      }
    });
    return d;
  };

  const pvPath = buildPath(
    metrics.monthlySeries.map((pt, i) => ({
      x: scPadL + (i / 11) * scPlotW,
      y: yFromScurveEgp(pt.cumulativePv),
    }))
  );
  const evPath = buildPath(
    metrics.monthlySeries.map((pt, i) => ({
      x: scPadL + (i / 11) * scPlotW,
      y: pt.cumulativeEv !== null ? yFromScurveEgp(pt.cumulativeEv) : null,
    }))
  );
  const acPath = buildPath(
    metrics.monthlySeries.map((pt, i) => ({
      x: scPadL + (i / 11) * scPlotW,
      y: pt.cumulativeAc !== null ? yFromScurveEgp(pt.cumulativeAc) : null,
    }))
  );

  const cpiTrendPath = buildPath(
    metrics.monthlySeries.map((pt, i) => ({
      x: cpiPadL + (i / 11) * cpiPlotW,
      y: pt.cpi !== null ? yFromCpi(pt.cpi) : null,
    }))
  );

  const acDeltaFromOriginal = metrics.totalSimulatedActualCost - metrics.originalTotalActualCost;
  const cvAbsMax = Math.max(Math.abs(metrics.cv), metrics.bac * 0.35, 100000);
  const cvMagnitudePct = Math.min(100, (Math.abs(metrics.cv) / cvAbsMax) * 100);
  const cpiFavorable = metrics.cpi !== null && metrics.cpi >= 1;
  const eacOverBac = metrics.eac !== null && metrics.eac > metrics.bac;
  const bacDeltaFromEac = metrics.vac; // BAC - EAC

  // Complete restored 12 EVM KPI Cards (PV, EV, AC, BAC, CV, SV, CPI, SPI, EAC, ETC, VAC, TCPI)
  const kpiCards = [
    {
      code: 'PV',
      label: 'Planned Value',
      value: formatEgp(metrics.pv),
      sub: `${metrics.plannedPercent}% of BAC`,
      tone: 'text-blue-700',
    },
    {
      code: 'EV',
      label: 'Earned Value',
      value: formatEgp(metrics.ev),
      sub: `${metrics.earnedPercent}% earned`,
      tone: 'text-emerald-700',
    },
    {
      code: 'AC',
      label: 'Actual Cost',
      value: formatEgp(metrics.ac),
      sub: `${metrics.actualSpentPercentOfBac}% spent`,
      tone: 'text-[#B07A14]',
    },
    {
      code: 'BAC',
      label: 'Cost Baseline',
      value: formatEgp(metrics.bac),
      sub: `Budget ${formatEgp(metrics.totalBudget, true)}`,
      tone: 'text-[#102653]',
    },
    {
      code: 'CV',
      label: 'Cost Variance',
      value: formatSignedEgp(metrics.cv),
      sub: metrics.cv >= 0 ? 'Favorable (EV ≥ AC)' : 'Over Budget (EV < AC)',
      tone: metrics.cv >= 0 ? 'text-emerald-700' : 'text-rose-700',
    },
    {
      code: 'SV',
      label: 'Schedule Var.',
      value: formatSignedEgp(metrics.sv),
      sub: metrics.sv > 0 ? 'Ahead (EV > PV)' : metrics.sv < 0 ? 'Behind (EV < PV)' : 'On Schedule',
      tone: metrics.sv > 0 ? 'text-emerald-700' : metrics.sv < 0 ? 'text-rose-700' : 'text-blue-700',
    },
    {
      code: 'CPI',
      label: 'Cost Index',
      value: formatRatio(metrics.cpi),
      sub:
        metrics.cpi === null
          ? 'AC = 0'
          : metrics.cpi >= 1
            ? 'On / Under Budget'
            : 'Overrun Rate',
      tone: metrics.cpi === null ? 'text-[#64748B]' : metrics.cpi >= 1 ? 'text-emerald-700' : 'text-rose-700',
    },
    {
      code: 'SPI',
      label: 'Schedule Index',
      value: formatRatio(metrics.spi),
      sub:
        metrics.spi === null
          ? 'PV = 0'
          : metrics.spi >= 1
            ? 'On / Ahead Pace'
            : 'Behind Pace',
      tone: metrics.spi === null ? 'text-[#64748B]' : metrics.spi >= 1 ? 'text-emerald-700' : 'text-rose-700',
    },
    {
      code: 'EAC',
      label: 'Est. at Compl.',
      value: formatEgp(metrics.eac),
      sub:
        metrics.eac === null
          ? 'CPI = 0'
          : metrics.eac > metrics.bac
            ? 'Over BAC Forecast'
            : 'Within BAC',
      tone:
        metrics.eac === null
          ? 'text-[#64748B]'
          : metrics.eac <= metrics.bac
            ? 'text-emerald-700'
            : 'text-rose-700',
    },
    {
      code: 'ETC',
      label: 'Est. to Compl.',
      value: formatEgp(metrics.etc),
      sub: metrics.etc === null ? 'N/A' : 'Remaining Forecast',
      tone: 'text-blue-700',
    },
    {
      code: 'VAC',
      label: 'Var. at Compl.',
      value: metrics.vac === null ? 'N/A' : formatSignedEgp(metrics.vac),
      sub:
        metrics.vac === null
          ? 'N/A'
          : metrics.vac >= 0
            ? 'Projected Surplus'
            : 'Projected Deficit',
      tone: metrics.vac === null ? 'text-[#64748B]' : metrics.vac >= 0 ? 'text-emerald-700' : 'text-rose-700',
    },
    {
      code: 'TCPI',
      label: 'To-Complete PI',
      value: formatRatio(metrics.tcpi),
      sub:
        metrics.tcpi === null
          ? 'BAC − AC ≤ 0'
          : metrics.tcpi <= 1
            ? 'Achievable Target'
            : 'Tighter Control Needed',
      tone: metrics.tcpi === null ? 'text-[#64748B]' : metrics.tcpi <= 1 ? 'text-emerald-700' : 'text-amber-800',
    },
  ];

  const mobileStickyItems = kpiCards.filter((k) =>
    ['PV', 'EV', 'AC', 'CV', 'SV', 'CPI', 'SPI', 'EAC', 'VAC'].includes(k.code)
  );

  return (
    <div className="space-y-4">
      {/* Compact Header & Session Controls */}
      <header className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="min-w-0">
          <h1 className="text-lg font-bold text-[#102653] tracking-tight">
            MASAR Dynamic Budget & Earned Value Management (EVM) Dashboard
          </h1>
          <div className="text-xs text-[#64748B] mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums">
            <span>
              Total Budget: <strong className="text-[#102653]">{formatEgp(metrics.totalBudget)}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              BAC: <strong className="text-blue-700">{formatEgp(metrics.bac)}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Reserve: <strong className="text-[#B07A14]">{formatEgp(metrics.contingencyReserve)}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className={hasSimulationChanges ? 'text-amber-800 font-semibold' : 'text-emerald-700 font-semibold'}>
              {hasSimulationChanges
                ? 'Modified Values Active'
                : 'Baseline Values'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 text-xs bg-[#EAF0F7] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 tabular-nums">
            <CalendarClock className="w-3.5 h-3.5 text-[#D99A24] shrink-0" />
            <span className="text-[#64748B] font-medium whitespace-nowrap">As Of:</span>
            <span className="text-[#102653] font-mono font-bold">{simulatedDate}</span>
            <span className="text-[#B07A14] font-semibold whitespace-nowrap">
              ({reportingPeriod.periodLabel})
            </span>
          </div>

          <button
            type="button"
            onClick={resetProgressOnly}
            disabled={!hasProgressChanges}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              hasProgressChanges
                ? 'bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-700'
                : 'bg-[#F4F6F9] border border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Progress
          </button>

          <button
            type="button"
            onClick={resetToOriginalValues}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-[#102653] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Original Values
          </button>
        </div>
      </header>

      {/* MOBILE-ONLY STICKY COMPACT LIVE SUMMARY */}
      <div
        role="region"
        aria-label="Mobile Live EVM Summary"
        className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border border-[#E2E8F0] rounded-xl px-2.5 py-2 shadow-md"
      >
        <div className="flex overflow-x-auto gap-2 tabular-nums">
          {mobileStickyItems.map((item) => (
            <div
              key={item.code}
              className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1 min-w-[92px] shrink-0"
            >
              <div className="text-[10px] font-semibold text-[#64748B]">{item.code}</div>
              <div className={`text-xs font-bold truncate ${item.tone}`}>{item.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* TWO-PANEL WORKSPACE:
          LEFT (5 cols): ALL 12 MASAR Cost Categories + 9 Milestone Progress Controls (never clipped)
          RIGHT (7 cols): TOP = Complete EVM KPI Values & Indicators · BOTTOM = Four Dynamic EVM Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* =================================================================
            LEFT PANEL (5 cols): COMPLETE SIMULATION CONTROLS (UNCLIPPED)
           ================================================================= */}
        <div className="lg:col-span-5 space-y-4">
          {/* Quick Scope Filter */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-2 flex flex-wrap items-center justify-between gap-2 shadow-xs">
            <div className="flex items-center gap-1 p-0.5 bg-[#F4F6F9] rounded-lg border border-[#E2E8F0]">
              {(
                [
                  { id: 'all', label: 'All Controls' },
                  { id: 'cost', label: 'Cost (12)' },
                  { id: 'progress', label: 'Progress (9)' },
                ] as { id: ControlScopeFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setControlScope(tab.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    controlScope === tab.id
                      ? 'bg-[#102653] text-white shadow-xs'
                      : 'text-[#64748B] hover:text-[#102653]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <span className="text-[11px] text-[#64748B] px-1.5 font-medium">12 Categories</span>
          </div>

          {/* 1. ACTUAL COST CONTROLS (ALL 12 MASAR COST CATEGORIES ALWAYS VISIBLE) */}
          {(controlScope === 'all' || controlScope === 'cost') && (
            <section
              aria-label="Actual Cost Simulation Controls"
              className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 space-y-3 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-[#102653] flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-[#D99A24]" />
                    Actual Cost — All 12 MASAR Categories
                  </h2>
                </div>
              </div>

              {/* Live 12-Category Totals & Master Actual Cost Adjustment */}
              <div className="bg-[#EAF0F7] border border-[#CBD5E1] rounded-lg p-3 space-y-2 tabular-nums">
                <div className="grid grid-cols-3 gap-2 pb-2 border-b border-[#CBD5E1] text-[11px]">
                  <div>
                    <div className="text-[10px] text-[#64748B]">Planned to Date (PV)</div>
                    <div className="font-bold text-blue-700">{formatEgp(metrics.pv)}</div>
                    <div className="text-[9.5px] text-[#64748B]">BAC: {formatEgp(metrics.totalEstimatedCost)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#64748B]">Total Actual Cost (AC)</div>
                    <div className="font-bold text-[#B07A14]">{formatEgp(metrics.totalSimulatedActualCost)}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-[#64748B]">Variance (Plan − Act)</div>
                    <div
                      className={`font-bold ${
                        metrics.pv - metrics.totalSimulatedActualCost >= 0
                          ? 'text-emerald-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {formatSignedEgp(metrics.pv - metrics.totalSimulatedActualCost)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <label htmlFor="master-ac-input" className="font-bold text-[#102653]">
                    Total Actual Cost Scaling (EGP)
                  </label>
                  <span className="text-[11px] text-[#64748B]">
                    Initial: {formatEgp(metrics.originalTotalActualCost)}
                    {acDeltaFromOriginal !== 0 && (
                      <span className={acDeltaFromOriginal > 0 ? ' text-rose-700 ml-1' : ' text-emerald-700 ml-1'}>
                        ({formatSignedEgp(acDeltaFromOriginal)})
                      </span>
                    )}
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <input
                    type="range"
                    min={0}
                    max={metrics.masterMaxAllowedActual}
                    step={5000}
                    disabled={metrics.masterMaxAllowedActual <= 0}
                    aria-label="Actual Cost Adjustment Slider"
                    value={Math.min(metrics.masterMaxAllowedActual, metrics.totalSimulatedActualCost)}
                    onChange={(e) => updateTotalActualCost(Number(e.target.value))}
                    className={`flex-1 accent-[#D99A24] ${metrics.masterMaxAllowedActual <= 0 ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                  />
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] text-[#64748B]">EGP</span>
                    <input
                      id="master-ac-input"
                      type="number"
                      min={0}
                      max={metrics.masterMaxAllowedActual}
                      step={1}
                      disabled={metrics.masterMaxAllowedActual <= 0}
                      value={metrics.totalSimulatedActualCost}
                      onChange={(e) => {
                        const raw = e.target.value === '' ? 0 : Number(e.target.value);
                        if (Number.isFinite(raw)) updateTotalActualCost(raw);
                      }}
                      className="w-24 text-right bg-white border border-[#CBD5E1] rounded-md px-2 py-1 text-xs font-bold text-[#102653] focus:outline-none focus:border-[#D99A24] disabled:opacity-50"
                    />
                  </div>
                </div>
              </div>

              {/* ALL 12 Cost Categories (Flat, Always Visible, Never Collapsed or Clipped) */}
              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg divide-y divide-[#E2E8F0] tabular-nums">
                {categories.map((cat) => {
                  const sliderMax = cat.maxAllowedActual;
                  const isNotStarted = cat.itemStatus === 'Not Started';
                  const isOver = cat.itemStatus === 'Item Over Budget';
                  const isUnder = cat.itemStatus === 'Below Estimated Cost';
                  const statusLabel = isNotStarted
                    ? 'Not Started'
                    : isOver
                      ? 'Over Budget'
                      : isUnder
                        ? 'Under Budget'
                        : 'On Estimate';

                  return (
                    <div
                      key={cat.id}
                      className={`p-2.5 space-y-1.5 transition-colors ${
                        isOver ? 'bg-rose-50/70' : isUnder ? 'bg-emerald-50/40' : 'bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-[#102653] leading-snug">
                            {cat.number}. {cat.name}
                          </div>
                          <div className="text-[11px] text-[#64748B] mt-0.5 flex flex-wrap items-center gap-x-2">
                            <span>
                              Est: <strong className="text-blue-700">{formatEgp(cat.estimatedCost)}</strong>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              Plan: <strong className="text-[#243247]">{formatEgp(cat.plannedToDate)}</strong>
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              Actual:{' '}
                              <strong className={isOver ? 'text-rose-700' : isNotStarted ? 'text-[#64748B]' : 'text-[#B07A14]'}>
                                {formatEgp(cat.actualCost)}
                              </strong>
                            </span>
                            {cat.actualCost !== cat.originalActualCost && (
                              <span className="text-[#64748B]">
                                (Init {formatEgp(cat.originalActualCost)})
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div
                            className={`text-[11px] font-bold ${
                              isNotStarted
                                ? 'text-[#64748B]'
                                : isOver
                                  ? 'text-rose-700'
                                  : isUnder
                                    ? 'text-emerald-700'
                                    : 'text-[#243247]'
                            }`}
                          >
                            Var: {isNotStarted ? '—' : formatSignedEgp(cat.variance)}
                          </div>
                          <div
                            className={`text-[10px] font-semibold ${
                              isNotStarted
                                ? 'text-[#64748B]'
                                : isOver
                                  ? 'text-rose-700'
                                  : isUnder
                                    ? 'text-emerald-700'
                                    : 'text-[#64748B]'
                            }`}
                          >
                            {statusLabel}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={0}
                          max={sliderMax}
                          step={1000}
                          disabled={!cat.hasStarted || sliderMax <= 0}
                          aria-label={`${cat.name} Actual Cost Slider`}
                          value={Math.min(sliderMax, cat.actualCost)}
                          onChange={(e) => updateCategoryActualCost(cat.name, Number(e.target.value))}
                          className={`flex-1 ${
                            !cat.hasStarted || sliderMax <= 0
                              ? 'opacity-40 cursor-not-allowed accent-slate-400'
                              : isOver
                                ? 'cursor-pointer accent-rose-600'
                                : 'cursor-pointer accent-[#D99A24]'
                          }`}
                        />
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-[10px] text-[#64748B]">EGP</span>
                          <input
                            type="number"
                            min={0}
                            max={sliderMax}
                            step={1}
                            disabled={!cat.hasStarted || sliderMax <= 0}
                            aria-label={`${cat.name} Actual Cost Input`}
                            value={cat.actualCost}
                            onChange={(e) => {
                              const raw = e.target.value === '' ? 0 : Number(e.target.value);
                              if (Number.isFinite(raw)) {
                                updateCategoryActualCost(cat.name, raw);
                              }
                            }}
                            className={`w-24 text-right bg-white border rounded-md px-2 py-1 text-xs font-bold focus:outline-none disabled:opacity-50 ${
                              isOver
                                ? 'border-rose-300 text-rose-700 focus:border-rose-500'
                                : 'border-[#CBD5E1] text-[#102653] focus:border-[#D99A24]'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 2. ACTUAL PROGRESS SIMULATION CONTROLS (9 MASAR MILESTONES) */}
          {(controlScope === 'all' || controlScope === 'progress') && (
            <section
              aria-label="Actual Progress Simulation Controls"
              className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3.5 shadow-sm"
            >
              <div>
                <h2 className="text-sm font-bold text-[#102653] flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600" />
                  Actual Progress (9 MASAR Milestones)
                </h2>
              </div>

              <div className="space-y-2.5">
                {MILESTONE_GROUPS.map((group) => {
                  const rows = group.milestoneIds
                    .map((id) => milestoneById.get(id))
                    .filter((m): m is SimulationMilestoneRow => Boolean(m));
                  const delayedCount = rows.filter((r) => r.status === 'Behind Schedule').length;
                  const groupEv = rows.reduce((s, r) => s + r.earnedValue, 0);
                  const isOpen = !!expandedMilestoneGroups[group.id];

                  return (
                    <div key={group.id} className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
                      <button
                        type="button"
                        onClick={() => toggleMilestoneGroup(group.id)}
                        className="w-full px-3 py-2 flex flex-wrap items-center justify-between gap-2 bg-[#EAF0F7] hover:bg-[#DCE6F3] transition-colors text-left cursor-pointer"
                      >
                        <span className="text-xs font-bold text-[#102653] flex items-center gap-1.5">
                          {isOpen ? (
                            <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 text-[#64748B]" />
                          )}
                          {group.title}
                        </span>

                        <span className="text-[11px] tabular-nums flex items-center gap-2">
                          <span className="text-emerald-700 font-semibold">EV {formatEgp(groupEv)}</span>
                          {delayedCount > 0 && (
                            <span className="text-rose-700 font-bold">· {delayedCount} Delayed</span>
                          )}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="divide-y divide-[#E2E8F0] tabular-nums">
                          {rows.map((ms) => {
                            const isBehind = ms.status === 'Behind Schedule';
                            const isAhead = ms.status === 'Ahead of Schedule';
                            const statusTone = isBehind
                              ? 'text-rose-700'
                              : isAhead
                                ? 'text-emerald-700'
                                : 'text-blue-700';
                            const varianceSigned =
                              ms.progressVariance > 0
                                ? `+${ms.progressVariance}%`
                                : `${ms.progressVariance}%`;

                            return (
                              <div
                                key={ms.milestoneId}
                                className={`p-2.5 space-y-1.5 transition-colors ${
                                  isBehind ? 'bg-rose-50/60' : 'bg-white'
                                }`}
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div className="min-w-0 flex-1">
                                    <div className="text-xs font-bold text-[#102653] truncate">
                                      {ms.milestoneId} · {ms.name}
                                    </div>
                                    <div className="text-[11px] text-[#64748B] mt-0.5 flex flex-wrap items-center gap-x-2">
                                      <span className="inline-flex items-center gap-1">
                                        <CalendarClock className="w-3 h-3 text-[#64748B]" />
                                        {ms.plannedStartDate} → {ms.plannedFinishDate}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span>
                                        Budget:{' '}
                                        <strong className="text-[#243247]">
                                          {ms.isConfigured
                                            ? formatEgp(ms.allocatedBudget)
                                            : 'Nov/Dec Pool'}
                                        </strong>
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span>
                                        EV: <strong className="text-emerald-700">{formatEgp(ms.earnedValue)}</strong>
                                      </span>
                                    </div>
                                  </div>

                                  <div className="text-right shrink-0">
                                    <div className={`text-[11px] font-bold ${statusTone}`}>{ms.status}</div>
                                    <div className="text-[10px] font-mono text-[#64748B]">
                                      Var: <strong className={statusTone}>{varianceSigned}</strong>
                                    </div>
                                  </div>
                                </div>

                                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                                  <div className="flex items-center gap-2.5 text-[11px] shrink-0 w-36 text-[#64748B]">
                                    <span>
                                      Plan: <strong className="text-blue-700">{ms.plannedProgressPercent}%</strong>
                                    </span>
                                    <span>
                                      Act:{' '}
                                      <strong className={isBehind ? 'text-rose-700' : 'text-emerald-700'}>
                                        {ms.actualProgressPercent}%
                                      </strong>
                                    </span>
                                  </div>

                                  <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    step={1}
                                    disabled={!ms.hasStarted}
                                    aria-label={`${ms.milestoneId} Actual Progress Slider`}
                                    value={ms.actualProgressPercent}
                                    onChange={(e) =>
                                      updateMilestoneProgress(ms.milestoneId, Number(e.target.value))
                                    }
                                    className={`flex-1 min-w-[110px] ${
                                      !ms.hasStarted
                                        ? 'opacity-40 cursor-not-allowed accent-slate-400'
                                        : isBehind
                                          ? 'cursor-pointer accent-rose-600'
                                          : 'cursor-pointer accent-emerald-600'
                                    }`}
                                  />

                                  <div className="flex items-center gap-1 shrink-0">
                                    <input
                                      type="number"
                                      min={0}
                                      max={100}
                                      step={1}
                                      disabled={!ms.hasStarted}
                                      aria-label={`${ms.milestoneId} Actual Progress Input`}
                                      value={ms.actualProgressPercent}
                                      onChange={(e) =>
                                        updateMilestoneProgress(ms.milestoneId, Number(e.target.value))
                                      }
                                      className={`w-16 text-right bg-white border rounded-md px-2 py-1 text-xs font-bold focus:outline-none disabled:opacity-50 ${
                                        isBehind
                                          ? 'border-rose-300 text-rose-700 focus:border-rose-500'
                                          : 'border-[#CBD5E1] text-emerald-700 focus:border-emerald-500'
                                      }`}
                                    />
                                    <span className="text-xs text-[#64748B] font-semibold">%</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* =================================================================
            RIGHT PANEL (7 cols):
            TOP SECTION: ALL EVM VALUES, KPI CARDS & CALCULATED INDICATORS
            BOTTOM SECTION: FOUR DYNAMIC EVM CHARTS (UNCLIPPED & VISIBLE BELOW VALUES)
           ================================================================= */}
        <aside
          aria-label="Live EVM Results and Charts Panel"
          className="lg:col-span-7 space-y-3.5"
        >
          {/* ---------------------------------------------------------------
              TOP SECTION: COMPLETE EVM KPI VALUES AND INDICATORS
             --------------------------------------------------------------- */}
          <section
            aria-label="EVM KPI Values and Calculated Indicators"
            className="bg-white border border-[#E2E8F0] rounded-xl p-3 space-y-2.5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs font-bold text-[#102653] flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-blue-600" />
                Live EVM Values & KPI Indicators ({reportingPeriod.periodLabel})
              </h2>
              <div className="text-[11px] text-[#64748B] tabular-nums flex flex-wrap items-center gap-2">
                <span>
                  Earned Progress: <strong className="text-emerald-700">{metrics.earnedPercent}%</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Planned: <strong className="text-blue-700">{metrics.plannedPercent}%</strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Spent of BAC: <strong className="text-[#B07A14]">{metrics.actualSpentPercentOfBac}%</strong>
                </span>
              </div>
            </div>

            {/* All 12 Core EVM KPI Cards: PV, EV, AC, BAC, CV, SV, CPI, SPI, EAC, ETC, VAC, TCPI */}
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-1.5 tabular-nums">
              {kpiCards.map((card) => (
                <div
                  key={card.code}
                  className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-1 text-[10px]">
                    <span className="font-bold text-[#102653]">{card.code}</span>
                    <span className="text-[#64748B] truncate">{card.label}</span>
                  </div>
                  <div className={`text-xs sm:text-sm font-bold truncate mt-0.5 ${card.tone}`}>
                    {card.value}
                  </div>
                  <div className="text-[10px] text-[#64748B] truncate">{card.sub}</div>
                </div>
              ))}
            </div>

            {/* Additional Calculated Budget, Category & Milestone Summary Indicators */}
            <div className="bg-[#EAF0F7] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] tabular-nums">
              <div>
                <div className="text-[10px] text-[#64748B]">Total Budget Envelope</div>
                <div className="font-bold text-[#102653]">{formatEgp(metrics.totalBudget)}</div>
                <div className="text-[10px] text-[#64748B]">
                  Reserve: {formatEgp(metrics.contingencyReserve)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#64748B]">Actual vs Baseline</div>
                <div className="font-bold text-[#B07A14]">
                  {formatEgp(metrics.totalSimulatedActualCost)}
                </div>
                <div className="text-[10px] text-[#64748B]">
                  Baseline: {formatEgp(metrics.originalTotalActualCost)}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#64748B]">Cost Categories Status</div>
                <div className="font-bold text-[#243247]">
                  <span className={metrics.overBudgetItemsCount > 0 ? 'text-rose-700' : 'text-[#243247]'}>
                    {metrics.overBudgetItemsCount} Over
                  </span>{' '}
                  ·{' '}
                  <span className="text-emerald-700">{metrics.belowEstimateItemsCount} Under</span>
                </div>
                <div className="text-[10px] text-[#64748B]">
                  Above-Plan Months: {metrics.aboveMonthlyPlanMonths.length}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[#64748B]">Milestones Schedule</div>
                <div className="font-bold text-[#243247]">
                  <span className="text-emerald-700">{metrics.aheadMilestonesCount} Ahead</span> ·{' '}
                  <span className="text-blue-700">{metrics.onTrackMilestonesCount} On Track</span>
                </div>
                <div className="text-[10px]">
                  <span className={metrics.delayedMilestonesCount > 0 ? 'text-rose-700 font-semibold' : 'text-[#64748B]'}>
                    Behind Schedule: {metrics.delayedMilestonesCount}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------------------------------------------------------
              BOTTOM SECTION: FOUR DYNAMIC EVM CHARTS (DIRECTLY BELOW VALUES)
             --------------------------------------------------------------- */}
          <div className="flex items-center justify-between px-1 pt-0.5">
            <h2 className="text-xs font-bold text-[#102653] tracking-wide">
              EVM Charts ({reportingPeriod.periodLabel})
            </h2>
          </div>

          {/* CHART 1 (MAIN, LARGER VISUALIZATION): CUMULATIVE EVM S-CURVE – PV vs EV vs AC */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2.5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#102653]">
                  1. Cumulative EVM S-Curve – PV vs EV vs AC
                </h2>
                <p className="text-[11px] text-[#64748B]">
                  12-month cumulative curves (Jan – Dec 2027)
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-blue-700 font-semibold">
                  <span className="w-4 border-t-2 border-dashed border-sky-600 inline-block" /> PV
                </span>
                <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <span className="w-4 border-t-2 border-emerald-600 inline-block" /> EV
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#B07A14] font-semibold">
                  <span className="w-4 border-t-2 border-[#D99A24] inline-block" /> AC
                </span>
              </div>
            </div>

            <div className="px-2.5 py-1.5 rounded-lg bg-[#EAF0F7] border border-[#CBD5E1] flex flex-wrap items-center justify-between gap-2 text-[11px] tabular-nums">
              {(() => {
                const idx = hoveredScurveIdx !== null ? hoveredScurveIdx : Math.max(0, activeMonthIdx);
                const pt = metrics.monthlySeries[idx] || metrics.monthlySeries[0];
                const ptCv =
                  pt.cumulativeEv !== null && pt.cumulativeAc !== null
                    ? pt.cumulativeEv - pt.cumulativeAc
                    : null;
                const ptSv =
                  pt.cumulativeEv !== null ? pt.cumulativeEv - pt.cumulativePv : null;
                return (
                  <>
                    <span className="font-bold text-[#102653]">
                      {pt.monthName} 2027 {pt.isFuture ? 'Planned Baseline' : 'Cumulative'}
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-blue-700 font-medium">PV: {formatEgp(pt.cumulativePv)}</span>
                      <span className="text-emerald-700 font-medium">
                        EV: {pt.cumulativeEv !== null ? formatEgp(pt.cumulativeEv) : 'Future'}
                      </span>
                      <span className="text-[#B07A14] font-medium">
                        AC: {pt.cumulativeAc !== null ? formatEgp(pt.cumulativeAc) : 'Future'}
                      </span>
                      <span
                        className={
                          ptCv === null
                            ? 'text-[#64748B]'
                            : ptCv >= 0
                              ? 'text-emerald-700 font-semibold'
                              : 'text-rose-700 font-semibold'
                        }
                      >
                        CV: {ptCv !== null ? formatSignedEgp(ptCv) : '—'}
                      </span>
                      <span
                        className={
                          ptSv === null
                            ? 'text-[#64748B]'
                            : ptSv >= 0
                              ? 'text-emerald-700 font-semibold'
                              : 'text-rose-700 font-semibold'
                        }
                      >
                        SV: {ptSv !== null ? formatSignedEgp(ptSv) : '—'}
                      </span>
                    </div>
                  </>
                );
              })()}
            </div>

            <svg viewBox={`0 0 ${scW} ${scH}`} className="w-full h-56 overflow-visible">
              <defs>
                <linearGradient id="pvAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0284C7" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#0284C7" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                const v = maxScurveVal * f;
                const y = yFromScurveEgp(v);
                return (
                  <g key={f}>
                    <line
                      x1={scPadL}
                      y1={y}
                      x2={scW - scPadR}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={scPadL - 6}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-[#64748B] text-[9px] font-mono"
                    >
                      {formatCompactAxisEgp(v)}
                    </text>
                  </g>
                );
              })}

              {(() => {
                const guideIdx = hoveredScurveIdx !== null ? hoveredScurveIdx : activeMonthIdx;
                if (guideIdx < 0) return null;
                const gx = scPadL + (guideIdx / 11) * scPlotW;
                return (
                  <line
                    x1={gx}
                    y1={scPadT}
                    x2={gx}
                    y2={scPadT + scPlotH}
                    stroke="#D99A24"
                    strokeOpacity={0.6}
                    strokeDasharray="4 3"
                  />
                );
              })()}

              {metrics.monthlySeries.length > 0 && (
                <path
                  d={`${pvPath} L ${(scPadL + scPlotW).toFixed(1)} ${(scPadT + scPlotH).toFixed(1)} L ${scPadL.toFixed(1)} ${(scPadT + scPlotH).toFixed(1)} Z`}
                  fill="url(#pvAreaGrad)"
                />
              )}

              <path
                d={pvPath}
                fill="none"
                stroke="#0284C7"
                strokeWidth="3"
                strokeDasharray="7 4"
              />
              {evPath && <path d={evPath} fill="none" stroke="#059669" strokeWidth="2.5" />}
              {acPath && <path d={acPath} fill="none" stroke="#D99A24" strokeWidth="2.5" />}

              {metrics.monthlySeries.map((pt, idx) => {
                const x = scPadL + (idx / 11) * scPlotW;
                const isSelected = pt.month === reportingPeriod.activeMonthKey;
                const isHover = hoveredScurveIdx === idx;
                return (
                  <g
                    key={pt.month}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredScurveIdx(idx)}
                    onMouseLeave={() => setHoveredScurveIdx(null)}
                    onClick={() => setReportingMonth(pt.month)}
                  >
                    <rect x={x - 18} y={scPadT} width={36} height={scPlotH} fill="transparent">
                      <title>{`${pt.monthName} 2027 — PV: ${formatEgp(pt.cumulativePv)} | EV: ${pt.cumulativeEv !== null ? formatEgp(pt.cumulativeEv) : 'Future'} | AC: ${pt.cumulativeAc !== null ? formatEgp(pt.cumulativeAc) : 'Future'}`}</title>
                    </rect>
                    <circle
                      cx={x}
                      cy={yFromScurveEgp(pt.cumulativePv)}
                      r={isHover || isSelected ? 4.5 : 3}
                      fill="#FFFFFF"
                      stroke="#0284C7"
                      strokeWidth="2"
                    />
                    {pt.cumulativeEv !== null && (
                      <circle
                        cx={x}
                        cy={yFromScurveEgp(pt.cumulativeEv)}
                        r={isHover || isSelected ? 4 : 2.8}
                        fill="#059669"
                      />
                    )}
                    {pt.cumulativeAc !== null && (
                      <circle
                        cx={x}
                        cy={yFromScurveEgp(pt.cumulativeAc)}
                        r={isHover || isSelected ? 4 : 2.8}
                        fill="#D99A24"
                      />
                    )}
                    <text
                      x={x}
                      y={scH - 6}
                      textAnchor="middle"
                      className={`text-[10px] font-mono ${
                        isSelected ? 'fill-[#B07A14] font-bold' : pt.isFuture ? 'fill-[#94A3B8]' : 'fill-[#64748B]'
                      }`}
                    >
                      {pt.shortName}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* CHART 2: BUDGET vs ACTUAL COST BY CATEGORY (GROUPED HORIZONTAL SVG BAR CHART) */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 space-y-2.5 tabular-nums shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-bold text-[#102653]">
                  2. Budget vs Actual Cost by Category
                </h2>
                <p className="text-[11px] text-[#64748B]">
                  Estimated Budget vs Actual Cost (12 categories)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 text-[10px]">
                <span className="inline-flex items-center gap-1 text-blue-700 font-medium">
                  <span className="w-2.5 h-2 rounded-xs bg-sky-600 inline-block" /> Est. Budget
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <span className="w-2.5 h-2 rounded-xs bg-emerald-600 inline-block" /> Under Budget ({metrics.belowEstimateItemsCount})
                </span>
                <span className="inline-flex items-center gap-1 text-rose-700 font-medium">
                  <span className="w-2.5 h-2 rounded-xs bg-rose-600 inline-block" /> Over Budget ({metrics.overBudgetItemsCount})
                </span>
              </div>
            </div>

            <div className="px-2.5 py-1.5 rounded-lg bg-[#EAF0F7] border border-[#CBD5E1] flex flex-wrap items-center justify-between gap-2 text-[11px]">
              {(() => {
                const activeCat =
                  categories.find((c) => c.id === hoveredCategoryId) || categories[0];
                const notStarted = activeCat.itemStatus === 'Not Started';
                const over = activeCat.itemStatus === 'Item Over Budget';
                const under = activeCat.itemStatus === 'Below Estimated Cost';
                const pct =
                  activeCat.plannedToDate > 0
                    ? Math.round((activeCat.actualCost / activeCat.plannedToDate) * 100)
                    : 0;
                return (
                  <>
                    <span className="font-semibold text-[#102653] truncate max-w-[240px]">
                      {activeCat.number}. {activeCat.name}
                    </span>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-blue-700">Est: {formatEgp(activeCat.estimatedCost)}</span>
                      <span className="text-[#243247]">Plan: {formatEgp(activeCat.plannedToDate)}</span>
                      <span
                        className={
                          notStarted
                            ? 'text-[#64748B] font-bold'
                            : over
                              ? 'text-rose-700 font-bold'
                              : under
                                ? 'text-emerald-700 font-bold'
                                : 'text-blue-700 font-bold'
                        }
                      >
                        Actual: {formatEgp(activeCat.actualCost)} {notStarted ? '(Not Started)' : `(${pct}% of plan)`}
                      </span>
                      <span
                        className={
                          notStarted
                            ? 'text-[#64748B]'
                            : over
                              ? 'text-rose-700 font-bold'
                              : under
                                ? 'text-emerald-700 font-semibold'
                                : 'text-[#243247]'
                        }
                      >
                        Var: {notStarted ? '—' : formatSignedEgp(activeCat.variance)}
                      </span>
                    </div>
                  </>
                );
              })()}
            </div>

            {(() => {
              const barSvgW = 640;
              const barLabelW = 212;
              const barPadR = 112;
              const barPlotW = barSvgW - barLabelW - barPadR;
              const rowH = 26;
              const barPadT = 20;
              const barPadB = 10;
              const barSvgH = barPadT + categories.length * rowH + barPadB;

              return (
                <svg viewBox={`0 0 ${barSvgW} ${barSvgH}`} className="w-full h-auto overflow-visible">
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const gx = barLabelW + frac * barPlotW;
                    return (
                      <g key={frac}>
                        <line
                          x1={gx}
                          y1={barPadT - 4}
                          x2={gx}
                          y2={barSvgH - barPadB}
                          stroke="#E2E8F0"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={gx}
                          y={11}
                          textAnchor="middle"
                          className="fill-[#64748B] text-[9px] font-mono"
                        >
                          {frac === 0 ? '0' : formatCompactAxisEgp(maxCategoryVal * frac)}
                        </text>
                      </g>
                    );
                  })}

                  {categories.map((cat, idx) => {
                    const yTop = barPadT + idx * rowH;
                    const estW = Math.max(2, (cat.estimatedCost / maxCategoryVal) * barPlotW);
                    const actW = cat.actualCost > 0 ? Math.max(2, (cat.actualCost / maxCategoryVal) * barPlotW) : 0;
                    const notStarted = cat.itemStatus === 'Not Started';
                    const over = cat.itemStatus === 'Item Over Budget';
                    const under = cat.itemStatus === 'Below Estimated Cost';
                    const isHovered = hoveredCategoryId === cat.id;
                    const shortCatName =
                      cat.name.length > 29 ? `${cat.name.slice(0, 28)}…` : cat.name;

                    return (
                      <g
                        key={cat.id}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredCategoryId(cat.id)}
                        onMouseLeave={() => setHoveredCategoryId(null)}
                      >
                        <title>{`${cat.number}. ${cat.name} — Est: ${formatEgp(cat.estimatedCost)} | Plan: ${formatEgp(cat.plannedToDate)} | Actual: ${formatEgp(cat.actualCost)} | Variance: ${notStarted ? 'Not Started' : formatSignedEgp(cat.variance)}`}</title>
                        <rect
                          x={0}
                          y={yTop}
                          width={barSvgW}
                          height={rowH - 2}
                          rx={4}
                          fill={
                            isHovered
                              ? over
                                ? 'rgba(225, 29, 72, 0.12)'
                                : 'rgba(2, 132, 199, 0.08)'
                              : over
                                ? 'rgba(225, 29, 72, 0.05)'
                                : idx % 2 === 0
                                  ? 'rgba(234, 240, 247, 0.55)'
                                  : 'transparent'
                          }
                        />
                        <text
                          x={6}
                          y={yTop + 15}
                          className={`text-[9.5px] font-medium ${
                            over ? 'fill-rose-700' : isHovered ? 'fill-[#102653]' : 'fill-[#243247]'
                          }`}
                        >
                          {cat.number}. {shortCatName}
                        </text>

                        {/* Grouped Bar 1: Original Estimated Budget */}
                        <rect
                          x={barLabelW}
                          y={yTop + 4}
                          width={estW}
                          height={7}
                          rx={2}
                          fill="#0284C7"
                        />

                        {/* Grouped Bar 2: Live Simulated Actual Cost */}
                        <rect
                          x={barLabelW}
                          y={yTop + 13}
                          width={actW}
                          height={7}
                          rx={2}
                          fill={notStarted ? '#94A3B8' : over ? '#E11D48' : under ? '#059669' : '#38BDF8'}
                        />

                        <text
                          x={barLabelW + Math.max(estW, actW) + 6}
                          y={yTop + 15}
                          className={`text-[9px] font-mono font-bold ${
                            notStarted ? 'fill-[#64748B]' : over ? 'fill-rose-700' : under ? 'fill-emerald-700' : 'fill-blue-700'
                          }`}
                        >
                          {notStarted
                            ? '0 (Not Started)'
                            : `${formatCompactAxisEgp(cat.actualCost)} (${formatSignedEgp(cat.variance).replace('EGP ', '')})`}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              );
            })()}
          </div>

          {/* CHART 3: COST PERFORMANCE – CPI & CV */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 space-y-2.5 tabular-nums shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-bold text-[#102653]">
                  3. Cost Performance – CPI & CV
                </h2>
                <p className="text-[11px] text-[#64748B]">
                  Reference threshold CPI = 1.00 ({reportingPeriod.periodLabel})
                </p>
              </div>
              <span
                className={`text-[11px] font-bold inline-flex items-center gap-1 ${
                  metrics.cpi === null
                    ? 'text-[#64748B]'
                    : cpiFavorable
                      ? 'text-emerald-700'
                      : 'text-rose-700'
                }`}
              >
                {metrics.cpi === null ? (
                  'CPI N/A'
                ) : cpiFavorable ? (
                  <>
                    <TrendingUp className="w-3.5 h-3.5" /> CPI ≥ 1.00 (Favorable)
                  </>
                ) : (
                  <>
                    <TrendingDown className="w-3.5 h-3.5" /> CPI &lt; 1.00 (Overrun)
                  </>
                )}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              {/* Live CPI Threshold SVG Gauge + CV Diverging SVG Bar */}
              <div className="md:col-span-5 bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg p-2.5">
                {(() => {
                  const gW = 240;
                  const gH = 122;
                  const gPadL = 12;
                  const gPadR = 12;
                  const gPlotW = gW - gPadL - gPadR;
                  const cpiBarW =
                    metrics.cpi !== null
                      ? Math.min(gPlotW, Math.max(0, (metrics.cpi / 1.5) * gPlotW))
                      : 0;
                  const thresholdX = gPadL + (1.0 / 1.5) * gPlotW;
                  const cvHalfW = gPlotW / 2;
                  const cvBarW = (cvMagnitudePct / 100) * cvHalfW;
                  const cvMidX = gPadL + cvHalfW;

                  return (
                    <svg viewBox={`0 0 ${gW} ${gH}`} className="w-full h-32 overflow-visible">
                      {/* CPI vs 1.00 Threshold */}
                      <text x={gPadL} y={13} className="fill-[#243247] text-[9.5px] font-semibold">
                        CPI (EV / AC)
                      </text>
                      <text
                        x={gW - gPadR}
                        y={13}
                        textAnchor="end"
                        className={`text-[10px] font-mono font-bold ${
                          metrics.cpi === null
                            ? 'fill-[#64748B]'
                            : cpiFavorable
                              ? 'fill-emerald-700'
                              : 'fill-rose-700'
                        }`}
                      >
                        {formatRatio(metrics.cpi)}
                      </text>
                      <rect x={gPadL} y={20} width={gPlotW} height={14} rx={4} fill="#E2E8F0" />
                      <rect
                        x={gPadL}
                        y={20}
                        width={cpiBarW}
                        height={14}
                        rx={4}
                        fill={metrics.cpi === null ? '#94A3B8' : cpiFavorable ? '#059669' : '#E11D48'}
                      >
                        <title>{`CPI = ${formatRatio(metrics.cpi)} (Threshold = 1.00)`}</title>
                      </rect>
                      <line
                        x1={thresholdX}
                        y1={17}
                        x2={thresholdX}
                        y2={37}
                        stroke="#D99A24"
                        strokeWidth={2}
                      />
                      <text x={gPadL} y={48} className="fill-[#64748B] text-[8px] font-mono">
                        0.00
                      </text>
                      <text
                        x={thresholdX}
                        y={48}
                        textAnchor="middle"
                        className="fill-[#B07A14] text-[8px] font-mono font-bold"
                      >
                        1.00
                      </text>
                      <text
                        x={gW - gPadR}
                        y={48}
                        textAnchor="end"
                        className="fill-[#64748B] text-[8px] font-mono"
                      >
                        1.50
                      </text>

                      {/* Divider */}
                      <line x1={gPadL} y1={58} x2={gW - gPadR} y2={58} stroke="#E2E8F0" />

                      {/* CV Diverging Bar vs Zero */}
                      <text x={gPadL} y={74} className="fill-[#243247] text-[9.5px] font-semibold">
                        CV (EV − AC)
                      </text>
                      <text
                        x={gW - gPadR}
                        y={74}
                        textAnchor="end"
                        className={`text-[10px] font-mono font-bold ${
                          metrics.cv >= 0 ? 'fill-emerald-700' : 'fill-rose-700'
                        }`}
                      >
                        {formatSignedEgp(metrics.cv)}
                      </text>
                      <rect x={gPadL} y={81} width={gPlotW} height={14} rx={4} fill="#E2E8F0" />
                      {metrics.cv < 0 && (
                        <rect
                          x={cvMidX - cvBarW}
                          y={81}
                          width={cvBarW}
                          height={14}
                          rx={3}
                          fill="#E11D48"
                        >
                          <title>{`Cost Variance (CV): ${formatSignedEgp(metrics.cv)}`}</title>
                        </rect>
                      )}
                      {metrics.cv > 0 && (
                        <rect
                          x={cvMidX}
                          y={81}
                          width={cvBarW}
                          height={14}
                          rx={3}
                          fill="#059669"
                        >
                          <title>{`Cost Variance (CV): ${formatSignedEgp(metrics.cv)}`}</title>
                        </rect>
                      )}
                      <line
                        x1={cvMidX}
                        y1={78}
                        x2={cvMidX}
                        y2={98}
                        stroke="#64748B"
                        strokeWidth={1.6}
                      />
                      <text x={gPadL} y={110} className="fill-rose-700 text-[8px] font-mono">
                        Over (−)
                      </text>
                      <text
                        x={cvMidX}
                        y={110}
                        textAnchor="middle"
                        className="fill-[#243247] text-[8px] font-mono"
                      >
                        0
                      </text>
                      <text
                        x={gW - gPadR}
                        y={110}
                        textAnchor="end"
                        className="fill-emerald-700 text-[8px] font-mono"
                      >
                        Under (+)
                      </text>
                    </svg>
                  );
                })()}
              </div>

              {/* 12-Month Cumulative CPI Trend Chart with CPI = 1.00 Threshold */}
              <div className="md:col-span-7 space-y-1">
                <div className="px-2 py-1 rounded bg-[#EAF0F7] border border-[#CBD5E1] flex items-center justify-between text-[10px]">
                  {(() => {
                    const idx = hoveredCpiIdx !== null ? hoveredCpiIdx : Math.max(0, activeMonthIdx);
                    const pt = metrics.monthlySeries[idx] || metrics.monthlySeries[0];
                    const ptCv =
                      pt.cumulativeEv !== null && pt.cumulativeAc !== null
                        ? pt.cumulativeEv - pt.cumulativeAc
                        : null;
                    return (
                      <>
                        <span className="font-semibold text-[#102653]">
                          {pt.monthName} 2027 {pt.isFuture ? '(Future)' : ''}
                        </span>
                        <div className="flex items-center gap-2.5">
                          <span className="text-emerald-700 font-semibold">CPI: {formatRatio(pt.cpi)}</span>
                          <span
                            className={
                              ptCv === null
                                ? 'text-[#64748B]'
                                : ptCv >= 0
                                  ? 'text-emerald-700 font-semibold'
                                  : 'text-rose-700 font-semibold'
                            }
                          >
                            CV: {ptCv !== null ? formatSignedEgp(ptCv) : '—'}
                          </span>
                        </div>
                      </>
                    );
                  })()}
                </div>

                <svg viewBox={`0 0 ${cpiW} ${cpiH}`} className="w-full h-32 overflow-visible">
                  <rect
                    x={cpiPadL}
                    y={cpiPadT}
                    width={cpiPlotW}
                    height={Math.max(0, yFromCpi(1.0) - cpiPadT)}
                    fill="rgba(5, 150, 105, 0.08)"
                  />
                  <rect
                    x={cpiPadL}
                    y={yFromCpi(1.0)}
                    width={cpiPlotW}
                    height={Math.max(0, cpiPadT + cpiPlotH - yFromCpi(1.0))}
                    fill="rgba(225, 29, 72, 0.07)"
                  />

                  {[minCpiScale, 1.0, maxCpiScale].map((val, i) => {
                    const y = yFromCpi(val);
                    const isBase = i === 1;
                    return (
                      <g key={i}>
                        <line
                          x1={cpiPadL}
                          y1={y}
                          x2={cpiW - cpiPadR}
                          y2={y}
                          stroke={isBase ? '#D99A24' : '#E2E8F0'}
                          strokeWidth={isBase ? 1.6 : 1}
                          strokeDasharray={isBase ? '5 3' : '2 2'}
                        />
                        <text
                          x={cpiPadL - 5}
                          y={y + 3}
                          textAnchor="end"
                          className={`text-[9px] font-mono ${isBase ? 'fill-[#B07A14] font-bold' : 'fill-[#64748B]'}`}
                        >
                          {val.toFixed(1)}
                        </text>
                      </g>
                    );
                  })}

                  <text
                    x={cpiW - cpiPadR - 2}
                    y={yFromCpi(1.0) - 4}
                    textAnchor="end"
                    className="fill-[#B07A14] text-[8px] font-mono font-bold"
                  >
                    CPI = 1.0
                  </text>

                  {cpiTrendPath && (
                    <path d={cpiTrendPath} fill="none" stroke="#059669" strokeWidth="2.3" />
                  )}

                  {metrics.monthlySeries.map((pt, idx) => {
                    const x = cpiPadL + (idx / 11) * cpiPlotW;
                    const ptFav = pt.cpi !== null && pt.cpi >= 1;
                    return (
                      <g
                        key={pt.month}
                        onMouseEnter={() => setHoveredCpiIdx(idx)}
                        onMouseLeave={() => setHoveredCpiIdx(null)}
                      >
                        <rect x={x - 14} y={cpiPadT} width={28} height={cpiPlotH} fill="transparent">
                          <title>{`${pt.monthName} 2027 — CPI: ${formatRatio(pt.cpi)} | CV: ${pt.cumulativeEv !== null && pt.cumulativeAc !== null ? formatSignedEgp(pt.cumulativeEv - pt.cumulativeAc) : 'Future'}`}</title>
                        </rect>
                        {pt.cpi !== null && (
                          <circle
                            cx={x}
                            cy={yFromCpi(pt.cpi)}
                            r={hoveredCpiIdx === idx || pt.month === reportingPeriod.activeMonthKey ? 4 : 2.7}
                            fill={ptFav ? '#059669' : '#E11D48'}
                          />
                        )}
                        <text
                          x={x}
                          y={cpiH - 5}
                          textAnchor="middle"
                          className={`text-[8.5px] font-mono ${
                            pt.month === reportingPeriod.activeMonthKey
                              ? 'fill-[#B07A14] font-bold'
                              : pt.isFuture
                                ? 'fill-[#94A3B8]'
                                : 'fill-[#64748B]'
                          }`}
                        >
                          {pt.shortName}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>

          {/* CHART 4: PROJECT COST FORECAST – BAC vs AC vs EAC */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 space-y-2.5 tabular-nums shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-bold text-[#102653]">
                  4. Project Cost Forecast – BAC vs AC vs EAC
                </h2>
                <p className="text-[11px] text-[#64748B]">
                  Dashed line = BAC ({formatEgp(metrics.bac)})
                </p>
              </div>
              <span
                className={`text-[11px] font-bold ${
                  bacDeltaFromEac === null
                    ? 'text-[#64748B]'
                    : bacDeltaFromEac >= 0
                      ? 'text-emerald-700'
                      : 'text-rose-700'
                }`}
              >
                {bacDeltaFromEac === null
                  ? 'EAC N/A'
                  : bacDeltaFromEac < 0
                    ? `Projected Overrun: +${formatEgp(Math.abs(bacDeltaFromEac))}`
                    : `Remaining Budget: ${formatEgp(bacDeltaFromEac)}`}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-7 space-y-1">
                <div className="px-2 py-1 rounded bg-[#EAF0F7] border border-[#CBD5E1] flex items-center justify-between text-[10px]">
                  {(() => {
                    const activeKey = hoveredForecastKey ?? 'EAC';
                    if (activeKey === 'BAC') {
                      return (
                        <>
                          <span className="font-semibold text-blue-700">BAC · Budget at Completion</span>
                          <span className="text-[#102653] font-bold">{formatEgp(metrics.bac)} (Baseline)</span>
                        </>
                      );
                    }
                    if (activeKey === 'AC') {
                      const pctOfBac = metrics.bac > 0 ? Math.round((metrics.ac / metrics.bac) * 1000) / 10 : 0;
                      return (
                        <>
                          <span className="font-semibold text-[#B07A14]">AC · Current Actual Cost</span>
                          <span className="text-[#102653] font-bold">
                            {formatEgp(metrics.ac)} ({pctOfBac}% of BAC)
                          </span>
                        </>
                      );
                    }
                    return (
                      <>
                        <span className={`font-semibold ${eacOverBac ? 'text-rose-700' : 'text-emerald-700'}`}>
                          EAC · Estimate at Completion
                        </span>
                        <span className="text-[#102653] font-bold">
                          {formatEgp(metrics.eac)} (VAC: {bacDeltaFromEac === null ? 'N/A' : formatSignedEgp(bacDeltaFromEac)})
                        </span>
                      </>
                    );
                  })()}
                </div>

                <svg viewBox={`0 0 ${fcW} ${fcH}`} className="w-full h-36 overflow-visible">
                  {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                    const v = maxForecastVal * f;
                    const y = yFromForecast(v);
                    return (
                      <g key={f}>
                        <line
                          x1={fcPadL}
                          y1={y}
                          x2={fcW - fcPadR}
                          y2={y}
                          stroke="#E2E8F0"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={fcPadL - 5}
                          y={y + 3}
                          textAnchor="end"
                          className="fill-[#64748B] text-[9px] font-mono"
                        >
                          {formatCompactAxisEgp(v)}
                        </text>
                      </g>
                    );
                  })}

                  <line
                    x1={fcPadL}
                    y1={yFromForecast(metrics.bac)}
                    x2={fcW - fcPadR}
                    y2={yFromForecast(metrics.bac)}
                    stroke="#0284C7"
                    strokeWidth="1.5"
                    strokeDasharray="5 3"
                  />

                  {(() => {
                    const slotW = fcPlotW / 3;
                    const barW = Math.min(46, slotW * 0.54);
                    const baseY = yFromForecast(0);
                    const bacY = yFromForecast(metrics.bac);
                    const acY = yFromForecast(metrics.ac);
                    const eacY = yFromForecast(eacValue);

                    const bacX = fcPadL + 0 * slotW + (slotW - barW) / 2;
                    const acX = fcPadL + 1 * slotW + (slotW - barW) / 2;
                    const eacX = fcPadL + 2 * slotW + (slotW - barW) / 2;

                    const bacH = Math.max(3, baseY - bacY);
                    const acH = metrics.ac > 0 ? Math.max(3, baseY - acY) : 0;
                    const eacBaseH = metrics.eac === null ? 0 : Math.max(3, baseY - Math.max(eacY, bacY));
                    const eacOverrunH =
                      metrics.eac !== null && eacOverBac ? Math.max(2, bacY - eacY) : 0;
                    const eacRemainingH =
                      metrics.eac !== null && !eacOverBac ? Math.max(0, eacY - bacY) : 0;

                    return (
                      <>
                        <g
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredForecastKey('BAC')}
                          onMouseLeave={() => setHoveredForecastKey(null)}
                        >
                          <title>{`BAC (Budget at Completion): ${formatEgp(metrics.bac)}`}</title>
                          <rect x={bacX} y={bacY} width={barW} height={bacH} rx={3} fill="#0284C7" />
                        </g>
                        <text
                          x={bacX + barW / 2}
                          y={Math.max(12, bacY - 5)}
                          textAnchor="middle"
                          className="fill-blue-700 text-[9px] font-mono font-bold"
                        >
                          {formatCompactAxisEgp(metrics.bac)}
                        </text>
                        <text
                          x={bacX + barW / 2}
                          y={fcH - 7}
                          textAnchor="middle"
                          className="fill-[#102653] text-[10px] font-mono font-bold"
                        >
                          BAC
                        </text>

                        <g
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredForecastKey('AC')}
                          onMouseLeave={() => setHoveredForecastKey(null)}
                        >
                          <title>{`AC (Actual Cost): ${formatEgp(metrics.ac)}`}</title>
                          <rect x={acX} y={baseY - acH} width={barW} height={acH} rx={3} fill="#D99A24" />
                        </g>
                        <text
                          x={acX + barW / 2}
                          y={Math.max(12, baseY - acH - 5)}
                          textAnchor="middle"
                          className="fill-[#B07A14] text-[9px] font-mono font-bold"
                        >
                          {formatCompactAxisEgp(metrics.ac)}
                        </text>
                        <text
                          x={acX + barW / 2}
                          y={fcH - 7}
                          textAnchor="middle"
                          className="fill-[#102653] text-[10px] font-mono font-bold"
                        >
                          AC
                        </text>

                        <g
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredForecastKey('EAC')}
                          onMouseLeave={() => setHoveredForecastKey(null)}
                        >
                          <title>{`EAC (Estimate at Completion): ${formatEgp(metrics.eac)} | VAC: ${bacDeltaFromEac === null ? 'N/A' : formatSignedEgp(bacDeltaFromEac)}`}</title>
                          {metrics.eac !== null && (
                            <>
                              <rect
                                x={eacX}
                                y={eacOverBac ? bacY : eacY}
                                width={barW}
                                height={eacBaseH}
                                rx={eacOverBac ? 0 : 3}
                                fill={eacOverBac ? '#D97706' : '#059669'}
                              />

                              {eacOverBac && eacOverrunH > 0 && (
                                <rect
                                  x={eacX}
                                  y={eacY}
                                  width={barW}
                                  height={eacOverrunH}
                                  rx={3}
                                  fill="#E11D48"
                                />
                              )}

                              {!eacOverBac && eacRemainingH > 3 && (
                                <rect
                                  x={eacX}
                                  y={bacY}
                                  width={barW}
                                  height={eacRemainingH}
                                  rx={3}
                                  fill="rgba(5, 150, 105, 0.14)"
                                  stroke="#059669"
                                  strokeDasharray="3 2"
                                  strokeWidth="1"
                                />
                              )}
                            </>
                          )}
                        </g>

                        <text
                          x={eacX + barW / 2}
                          y={Math.max(12, (metrics.eac !== null ? eacY : baseY) - 5)}
                          textAnchor="middle"
                          className={`text-[9px] font-mono font-bold ${
                            metrics.eac === null
                              ? 'fill-[#64748B]'
                              : eacOverBac
                                ? 'fill-rose-700'
                                : 'fill-emerald-700'
                          }`}
                        >
                          {metrics.eac === null ? 'N/A' : formatCompactAxisEgp(metrics.eac)}
                        </text>
                        <text
                          x={eacX + barW / 2}
                          y={fcH - 7}
                          textAnchor="middle"
                          className="fill-[#102653] text-[10px] font-mono font-bold"
                        >
                          EAC
                        </text>
                      </>
                    );
                  })()}
                </svg>
              </div>

              <div className="md:col-span-5 bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg p-3 space-y-2 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">BAC (Baseline)</span>
                  <strong className="text-blue-700">{formatEgp(metrics.bac)}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">AC (Actual Spent)</span>
                  <strong className="text-[#B07A14]">{formatEgp(metrics.ac)}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">EAC (BAC / CPI)</span>
                  <strong className={eacOverBac ? 'text-rose-700' : 'text-emerald-700'}>
                    {formatEgp(metrics.eac)}
                  </strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#64748B]">ETC (EAC − AC)</span>
                  <strong className="text-blue-700">{formatEgp(metrics.etc)}</strong>
                </div>
                <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between">
                  <span className="text-[#102653] font-semibold">
                    {bacDeltaFromEac !== null && bacDeltaFromEac < 0
                      ? 'Projected Overrun (VAC)'
                      : 'Remaining Budget (VAC)'}
                  </span>
                  <strong
                    className={
                      bacDeltaFromEac === null
                        ? 'text-[#64748B]'
                        : bacDeltaFromEac >= 0
                          ? 'text-emerald-700'
                          : 'text-rose-700'
                    }
                  >
                    {bacDeltaFromEac === null ? 'N/A' : formatSignedEgp(bacDeltaFromEac)}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
