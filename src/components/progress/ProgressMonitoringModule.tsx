import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  FileDown,
  FileText,
  ListChecks,
  RotateCcw,
  TrendingUp,
  X,
  XCircle,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import {
  EXECUTIVE_STATUS_TREND,
  OFFICIAL_PROGRESS_MONITORING_PDF_FILENAME,
  OFFICIAL_PROGRESS_MONITORING_PDF_URL,
  PROGRESS_STATUS_REPORTS,
  ProgressStatusReport,
  RagStatus,
} from '../../data/officialProgressMonitoring';
import {
  buildInteractiveProgressReport,
  calculateBaselineAsOfDate,
  clampReportDate,
  formatLongDate,
  MASAR_PROJECT_END_DATE,
  MASAR_PROJECT_START_DATE,
  OverallRagStatus,
  PERFORMANCE_THRESHOLDS,
} from '../../utils/progressReportGenerator';
import { exportInteractiveProgressReportPdf } from '../../utils/progressReportPdfExporter';

type WorkspaceTab = 'interactive' | 'historical';
type HistoricalFilter = 'all' | 'report-1' | 'report-2' | 'report-3' | 'trend';

const QUICK_REPORT_DATES = [
  { label: '31 Mar 2027', value: '2027-03-31' },
  { label: '30 Jun 2027', value: '2027-06-30' },
  { label: '15 Aug 2027', value: '2027-08-15' },
  { label: '31 Oct 2027', value: '2027-10-31' },
  { label: '31 Dec 2027', value: '2027-12-31' },
];

const STATUS_BADGE_STYLES: Record<OverallRagStatus, string> = {
  GREEN: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  AMBER: 'bg-amber-50 text-amber-800 border border-amber-200',
  RED: 'bg-rose-50 text-rose-800 border border-rose-200',
};

const STATUS_ROW_SURFACE: Record<RagStatus, string> = {
  GREEN: 'bg-emerald-50/75 text-emerald-950',
  AMBER: 'bg-amber-50/80 text-amber-950',
};

function formatEgp(value: number, showPlusSign = false): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? '-' : showPlusSign && rounded > 0 ? '+' : '';
  return `${sign}${Math.abs(rounded).toLocaleString('en-US')} EGP`;
}

function formatSignedPercent(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  const sign = rounded > 0 ? '+' : '';
  return `${sign}${rounded.toFixed(1)}%`;
}

const RagIndicator: React.FC<{ status: OverallRagStatus; size?: 'sm' | 'md' }> = ({
  status,
  size = 'sm',
}) => {
  const padding = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-xs';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md font-bold tracking-wide whitespace-nowrap shrink-0 ${padding} ${STATUS_BADGE_STYLES[status]}`}
    >
      {status === 'GREEN' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />}
      {status === 'AMBER' && <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />}
      {status === 'RED' && <XCircle className="w-3.5 h-3.5 text-rose-700 shrink-0" />}
      <span>{status}</span>
    </span>
  );
};

const ProgressReportCard: React.FC<{ report: ProgressStatusReport }> = ({ report }) => {
  return (
    <section
      aria-labelledby={`${report.id}-heading`}
      className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-[#E2E8F0] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3
            id={`${report.id}-heading`}
            className="text-base font-bold text-[#102653] tracking-tight"
          >
            {report.title}
          </h3>
          <p className="text-xs text-[#64748B] mt-0.5">{report.reportingPeriod}</p>
        </div>
        <RagIndicator status={report.overallStatus} />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#102653] text-white text-xs font-semibold">
              <th className="py-2.5 px-4 w-56 sm:w-64 border-r border-white/15">
                Status report field
              </th>
              <th className="py-2.5 px-4">Team update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] text-xs text-[#243247]">
            <tr className="bg-white">
              <th
                scope="row"
                className="py-3 px-4 font-semibold text-[#102653] bg-[#F4F6F9]/70 align-top border-r border-[#E2E8F0]"
              >
                Reporting period
              </th>
              <td className="py-3 px-4 leading-relaxed font-medium text-[#102653]">
                {report.reportingPeriod}
              </td>
            </tr>

            <tr className={STATUS_ROW_SURFACE[report.overallStatus]}>
              <th
                scope="row"
                className="py-3 px-4 font-semibold text-[#102653] bg-[#F4F6F9]/70 align-top border-r border-[#E2E8F0]"
              >
                Overall status
              </th>
              <td className="py-3 px-4 leading-relaxed">
                <div className="flex flex-wrap items-center gap-2">
                  <RagIndicator status={report.overallStatus} />
                  <span className="font-semibold">{report.overallStatusSummary}</span>
                </div>
              </td>
            </tr>

            <tr className="bg-white">
              <th
                scope="row"
                className="py-3 px-4 font-semibold text-[#102653] bg-[#F4F6F9]/70 align-top border-r border-[#E2E8F0]"
              >
                Completed this period
              </th>
              <td className="py-3 px-4 leading-relaxed">{report.completedThisPeriod}</td>
            </tr>

            <tr className="bg-white">
              <th
                scope="row"
                className="py-3 px-4 font-semibold text-[#102653] bg-[#F4F6F9]/70 align-top border-r border-[#E2E8F0]"
              >
                Next period priorities
              </th>
              <td className="py-3 px-4 leading-relaxed">{report.nextPeriodPriorities}</td>
            </tr>

            <tr className="bg-white">
              <th
                scope="row"
                className="py-3 px-4 font-semibold text-[#102653] bg-[#F4F6F9]/70 align-top border-r border-[#E2E8F0]"
              >
                Schedule / budget variance
              </th>
              <td className="py-3 px-4 leading-relaxed font-mono tabular-nums text-[#102653]">
                {report.scheduleBudgetVariance}
              </td>
            </tr>

            <tr className="bg-white">
              <th
                scope="row"
                className="py-3 px-4 font-semibold text-[#102653] bg-[#F4F6F9]/70 align-top border-r border-[#E2E8F0]"
              >
                Top risks / issues
              </th>
              <td className="py-3 px-4 leading-relaxed">{report.topRisksIssues}</td>
            </tr>

            <tr className="bg-white">
              <th
                scope="row"
                className="py-3 px-4 font-semibold text-[#102653] bg-[#F4F6F9]/70 align-top border-r border-[#E2E8F0]"
              >
                Decisions / support needed
              </th>
              <td className="py-3 px-4 leading-relaxed">{report.decisionsSupportNeeded}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};

export const ProgressMonitoringModule: React.FC = () => {
  const { tasks, simulatedDate } = useProject();

  const initialDate =
    simulatedDate >= MASAR_PROJECT_START_DATE && simulatedDate <= MASAR_PROJECT_END_DATE
      ? simulatedDate
      : '2027-08-15';

  const initialBaseline = useMemo(
    () => calculateBaselineAsOfDate(initialDate, tasks),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [reportDate, setReportDate] = useState<string>(initialBaseline.reportDate);
  const [actualWorkPercent, setActualWorkPercent] = useState<number>(
    initialBaseline.plannedWorkPercent
  );
  const [actualCostEgp, setActualCostEgp] = useState<number>(initialBaseline.plannedCostEgp);

  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('interactive');
  const [historicalFilter, setHistoricalFilter] = useState<HistoricalFilter>('all');
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isPdfPreviewOpen) {
        setIsPdfPreviewOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPdfPreviewOpen]);

  const baseline = useMemo(
    () => calculateBaselineAsOfDate(reportDate, tasks),
    [reportDate, tasks]
  );

  const report = useMemo(
    () => buildInteractiveProgressReport(baseline, actualWorkPercent, actualCostEgp),
    [baseline, actualWorkPercent, actualCostEgp]
  );

  const handleDateChange = (nextRawDate: string) => {
    const clamped = clampReportDate(nextRawDate);
    const nextBaseline = calculateBaselineAsOfDate(clamped, tasks);
    setReportDate(nextBaseline.reportDate);
    // Reset sliders to planned values for the selected date (default GREEN demonstration scenario)
    setActualWorkPercent(nextBaseline.plannedWorkPercent);
    setActualCostEgp(nextBaseline.plannedCostEgp);
  };

  const handleResetToPlanned = () => {
    setActualWorkPercent(baseline.plannedWorkPercent);
    setActualCostEgp(baseline.plannedCostEgp);
  };

  const handleExportPdf = () => {
    exportInteractiveProgressReportPdf(report);
  };

  const visibleHistoricalReports =
    historicalFilter === 'all'
      ? PROGRESS_STATUS_REPORTS
      : PROGRESS_STATUS_REPORTS.filter((r) => r.id === historicalFilter);

  const showTrend = historicalFilter === 'all' || historicalFilter === 'trend';

  const isCustomizedFromPlanned =
    Math.abs(report.actualWorkPercent - report.plannedWorkPercent) >= 0.05 ||
    report.actualCostEgp !== report.plannedCostEgp;

  return (
    <div className="space-y-6 pb-12">
      {/* Module Header */}
      <div className="bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#D99A24]" />
              <span>Progress Monitoring &amp; Reporting</span>
            </h2>
            <p className="text-xs text-[#64748B] mt-1">
              Cumulative progress status from 01 January 2027 to any reporting date with live Schedule &amp; Budget simulation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#D99A24] hover:bg-[#c0861c] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileDown className="w-4 h-4 shrink-0" />
              <span>Export Progress Report (PDF)</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPdfPreviewOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#102653] hover:bg-[#1B3A75] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileText className="w-4 h-4 text-[#F3C465] shrink-0" />
              <span>View Original PDF</span>
            </button>

            <a
              href={OFFICIAL_PROGRESS_MONITORING_PDF_URL}
              download={OFFICIAL_PROGRESS_MONITORING_PDF_FILENAME}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#CBD5E1] text-[#102653] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 text-[#64748B] shrink-0" />
              <span>Download PDF</span>
            </a>
          </div>
        </div>

        {/* Workspace Switcher & Reporting Date Selection */}
        <div className="pt-3 border-t border-[#E2E8F0] flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setWorkspaceTab('interactive')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                workspaceTab === 'interactive'
                  ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                  : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
              }`}
            >
              Cumulative Progress Report
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceTab('historical')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                workspaceTab === 'historical'
                  ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                  : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
              }`}
            >
              Historical Reference Reports (PDF)
            </button>
          </div>

          {workspaceTab === 'interactive' && (
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="report-as-of-date"
                  className="text-xs font-bold text-[#102653] whitespace-nowrap"
                >
                  Reporting Date:
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="report-as-of-date"
                    type="date"
                    value={reportDate}
                    min={MASAR_PROJECT_START_DATE}
                    max={MASAR_PROJECT_END_DATE}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="pl-9 pr-3 py-1.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] text-xs font-mono font-semibold text-[#102653] focus:outline-none focus:ring-2 focus:ring-[#D99A24]/40 focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_REPORT_DATES.map((preset) => {
                  const isActive = reportDate === preset.value;
                  return (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => handleDateChange(preset.value)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-[#102653] text-white'
                          : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FOCUSED CUMULATIVE PROGRESS REPORT */}
      {workspaceTab === 'interactive' && (
        <div className="space-y-6">
          {/* 1, 2, 3. Reporting Date, Reporting Period & Overall Project Status */}
          <section className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden">
            <div className="px-5 py-4 bg-[#102653] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3C465]">
                  MASAR Cumulative Progress Status Report
                </p>
                <h3 className="text-lg font-bold tracking-tight mt-0.5">
                  Reporting Date: {formatLongDate(report.reportDate)}
                </h3>
                <p className="text-xs text-slate-200 mt-0.5">
                  Reporting Period: {report.reportingPeriodLabel}
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="text-right hidden sm:block">
                  <div className="text-[10px] uppercase tracking-wider text-slate-300 font-semibold">
                    Overall Project Status
                  </div>
                </div>
                <RagIndicator status={report.overallStatus} size="md" />
              </div>
            </div>

            {/* 4–11. Interactive Schedule & Budget Controls and Comparisons */}
            <div className="p-5 grid grid-cols-1 lg:grid-cols-2 gap-6 border-b border-[#E2E8F0]">
              {/* Schedule Performance Card */}
              <div className="border border-[#E2E8F0] rounded-xl p-4 bg-[#F8FAFC]/50 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#D99A24]" />
                    <h4 className="text-sm font-bold text-[#102653]">Schedule Performance</h4>
                  </div>
                  <RagIndicator status={report.scheduleStatus} size="md" />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-[#64748B]">Planned Work (%)</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-[#102653] mt-0.5">
                      {report.plannedWorkPercent.toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#64748B]">Actual Work (%)</p>
                    <p className="text-lg font-bold font-mono tabular-nums text-[#102653] mt-0.5">
                      {report.actualWorkPercent.toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#64748B]">Schedule Variance</p>
                    <p
                      className={`text-lg font-bold font-mono tabular-nums mt-0.5 ${
                        report.scheduleStatus === 'GREEN'
                          ? 'text-emerald-700'
                          : report.scheduleStatus === 'AMBER'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                      }`}
                    >
                      {formatSignedPercent(report.scheduleVariancePercent)}
                    </p>
                  </div>
                </div>

                <div className="pt-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="actual-work-slider"
                      className="text-xs font-bold text-[#102653]"
                    >
                      Actual Work (%)
                    </label>
                    <span className="text-xs font-mono font-bold text-[#102653]">
                      {report.actualWorkPercent.toFixed(1)}%
                    </span>
                  </div>
                  <input
                    id="actual-work-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={0.1}
                    value={actualWorkPercent}
                    onChange={(e) => setActualWorkPercent(parseFloat(e.target.value))}
                    className="w-full h-2 bg-[#E2E8F0] rounded-lg appearance-none cursor-pointer accent-[#102653]"
                  />
                  <div className="flex items-center justify-between text-[11px] text-[#64748B] font-mono">
                    <span>0%</span>
                    <span>Planned: {report.plannedWorkPercent.toFixed(1)}%</span>
                    <span>100%</span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    GREEN: within {Math.abs(PERFORMANCE_THRESHOLDS.schedule.greenMinVariancePct).toFixed(0)}% behind planned · AMBER: {Math.abs(PERFORMANCE_THRESHOLDS.schedule.greenMinVariancePct).toFixed(0)}%–{Math.abs(PERFORMANCE_THRESHOLDS.schedule.amberMinVariancePct).toFixed(0)}% behind · RED: &gt;{Math.abs(PERFORMANCE_THRESHOLDS.schedule.amberMinVariancePct).toFixed(0)}% behind
                  </p>
                </div>
              </div>

              {/* Budget Performance Card */}
              <div className="border border-[#E2E8F0] rounded-xl p-4 bg-[#F8FAFC]/50 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-[#D99A24]" />
                    <h4 className="text-sm font-bold text-[#102653]">Budget Performance</h4>
                  </div>
                  <RagIndicator status={report.budgetStatus} size="md" />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-[#64748B]">Planned Cost (EGP)</p>
                    <p className="text-base sm:text-lg font-bold font-mono tabular-nums text-[#102653] mt-0.5">
                      {formatEgp(report.plannedCostEgp)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#64748B]">Actual Cost (EGP)</p>
                    <p className="text-base sm:text-lg font-bold font-mono tabular-nums text-[#102653] mt-0.5">
                      {formatEgp(report.actualCostEgp)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-[#64748B]">Budget Variance</p>
                    <p
                      className={`text-base sm:text-lg font-bold font-mono tabular-nums mt-0.5 ${
                        report.budgetStatus === 'GREEN'
                          ? 'text-emerald-700'
                          : report.budgetStatus === 'AMBER'
                            ? 'text-amber-700'
                            : 'text-rose-700'
                      }`}
                    >
                      {formatEgp(report.budgetVarianceEgp, true)}
                    </p>
                  </div>
                </div>

                <div className="pt-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="actual-cost-slider"
                      className="text-xs font-bold text-[#102653]"
                    >
                      Actual Cost (EGP)
                    </label>
                    <span className="text-xs font-mono font-bold text-[#102653]">
                      {formatEgp(report.actualCostEgp)}
                    </span>
                  </div>
                  <input
                    id="actual-cost-slider"
                    type="range"
                    min={0}
                    max={baseline.sliderMaxCostEgp}
                    step={1}
                    value={actualCostEgp}
                    onChange={(e) => setActualCostEgp(parseInt(e.target.value, 10))}
                    className="w-full h-2 bg-[#E2E8F0] rounded-lg appearance-none cursor-pointer accent-[#102653]"
                  />
                  <div className="flex items-center justify-between text-[11px] text-[#64748B] font-mono">
                    <span>0 EGP</span>
                    <span>Planned: {formatEgp(report.plannedCostEgp)}</span>
                    <span>{formatEgp(baseline.sliderMaxCostEgp)}</span>
                  </div>
                  <p className="text-[11px] text-[#64748B]">
                    GREEN: ≤+{PERFORMANCE_THRESHOLDS.budget.greenMaxOverrunPct.toFixed(0)}% of planned · AMBER: +{PERFORMANCE_THRESHOLDS.budget.greenMaxOverrunPct.toFixed(0)}% to +{PERFORMANCE_THRESHOLDS.budget.amberMaxOverrunPct.toFixed(0)}% · RED: &gt;+{PERFORMANCE_THRESHOLDS.budget.amberMaxOverrunPct.toFixed(0)}% over planned
                  </p>
                </div>
              </div>
            </div>

            {/* Summary Strip & Reset */}
            <div className="px-5 py-3 bg-[#F4F6F9]/70 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#243247]">
                <span className="flex items-center gap-1.5">
                  <strong className="text-[#102653]">Schedule Status:</strong>
                  <RagIndicator status={report.scheduleStatus} />
                </span>
                <span className="flex items-center gap-1.5">
                  <strong className="text-[#102653]">Budget Status:</strong>
                  <RagIndicator status={report.budgetStatus} />
                </span>
                <span className="flex items-center gap-1.5">
                  <strong className="text-[#102653]">Overall Project Status:</strong>
                  <RagIndicator status={report.overallStatus} />
                </span>
              </div>

              {isCustomizedFromPlanned && (
                <button
                  type="button"
                  onClick={handleResetToPlanned}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#EAF0F7] border border-[#CBD5E1] text-[#102653] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>Reset to Planned Baseline</span>
                </button>
              )}
            </div>

            {/* 12. Tasks Due by Selected Date */}
            <div className="p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#102653] flex items-center gap-2">
                  <ListChecks className="w-4 h-4 text-[#D99A24]" />
                  <span>Tasks Due by Selected Date ({report.tasksDue.length})</span>
                </h4>
                <span className="text-xs text-[#64748B]">
                  Tasks with planned finish dates on or before {formatLongDate(report.reportDate)}
                </span>
              </div>

              <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#102653] text-white text-xs font-semibold">
                      <th className="py-2.5 px-3 border-r border-white/15 whitespace-nowrap">ID</th>
                      <th className="py-2.5 px-3 border-r border-white/15 whitespace-nowrap">WBS</th>
                      <th className="py-2.5 px-3 border-r border-white/15">Task Name</th>
                      <th className="py-2.5 px-3 border-r border-white/15 whitespace-nowrap">Owner</th>
                      <th className="py-2.5 px-3 border-r border-white/15 whitespace-nowrap">Planned Start</th>
                      <th className="py-2.5 px-3 border-r border-white/15 whitespace-nowrap">Planned Finish</th>
                      <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-xs text-[#243247]">
                    {report.tasksDue.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-6 px-4 text-center text-[#64748B]">
                          No project tasks have a planned finish date on or before {formatLongDate(report.reportDate)}.
                        </td>
                      </tr>
                    ) : (
                      report.tasksDue.map((task) => (
                        <tr key={task.id} className="hover:bg-[#F8FAFC] transition-colors">
                          <td className="py-2.5 px-3 font-mono font-bold text-[#102653] border-r border-[#E2E8F0] whitespace-nowrap">
                            {task.id}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[#64748B] border-r border-[#E2E8F0] whitespace-nowrap">
                            {task.wbsId}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-[#102653] border-r border-[#E2E8F0]">
                            {task.name}
                          </td>
                          <td className="py-2.5 px-3 border-r border-[#E2E8F0] whitespace-nowrap">
                            {task.assignedTo}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums border-r border-[#E2E8F0] whitespace-nowrap">
                            {task.startDate}
                          </td>
                          <td className="py-2.5 px-3 font-mono tabular-nums border-r border-[#E2E8F0] whitespace-nowrap">
                            {task.dueDate}
                          </td>
                          <td className="py-2.5 px-3 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 text-emerald-700 shrink-0" />
                              <span>{task.demoStatus}</span>
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* PRESERVED HISTORICAL REFERENCE REPORTS (PDF BASELINE) */}
      {workspaceTab === 'historical' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E2E8F0] p-4 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[#102653]">
                Official Baseline Progress Status Reports (Historical Reference PDF)
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Preserved baseline Progress Status Reports (#1–#3) and Executive Status Trend from June, August, and October 2027.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setHistoricalFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  historicalFilter === 'all'
                    ? 'bg-[#102653] text-white'
                    : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
                }`}
              >
                All Reference Reports
              </button>
              <button
                type="button"
                onClick={() => setHistoricalFilter('report-1')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  historicalFilter === 'report-1'
                    ? 'bg-[#102653] text-white'
                    : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
                }`}
              >
                Report #1 · Jun 2027
              </button>
              <button
                type="button"
                onClick={() => setHistoricalFilter('report-2')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  historicalFilter === 'report-2'
                    ? 'bg-[#102653] text-white'
                    : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
                }`}
              >
                Report #2 · Aug 2027
              </button>
              <button
                type="button"
                onClick={() => setHistoricalFilter('report-3')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  historicalFilter === 'report-3'
                    ? 'bg-[#102653] text-white'
                    : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
                }`}
              >
                Report #3 · Oct 2027
              </button>
              <button
                type="button"
                onClick={() => setHistoricalFilter('trend')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  historicalFilter === 'trend'
                    ? 'bg-[#102653] text-white'
                    : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
                }`}
              >
                Executive Trend
              </button>
            </div>
          </div>

          {visibleHistoricalReports.map((histReport) => (
            <ProgressReportCard key={histReport.id} report={histReport} />
          ))}

          {showTrend && (
            <section
              aria-labelledby="executive-status-trend-heading"
              className="bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-[#E2E8F0] bg-white">
                <h3
                  id="executive-status-trend-heading"
                  className="text-base font-bold text-[#102653] tracking-tight"
                >
                  Executive Status Summary — Status Trend
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Period-by-period comparison of overall status, schedule, budget, risks, and key achievements.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#102653] text-white text-xs font-semibold">
                      <th className="py-3 px-4 border-r border-white/15 whitespace-nowrap">
                        Reporting Period
                      </th>
                      <th className="py-3 px-4 border-r border-white/15 whitespace-nowrap">
                        Overall Status
                      </th>
                      <th className="py-3 px-4 border-r border-white/15 whitespace-nowrap">
                        Schedule
                      </th>
                      <th className="py-3 px-4 border-r border-white/15 whitespace-nowrap">
                        Budget
                      </th>
                      <th className="py-3 px-4 border-r border-white/15 whitespace-nowrap">
                        Risks
                      </th>
                      <th className="py-3 px-4 whitespace-nowrap">
                        Key Achievement
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-xs text-[#243247]">
                    {EXECUTIVE_STATUS_TREND.map((row) => (
                      <tr key={row.reportingPeriod} className="hover:bg-[#F4F6F9]/60 transition-colors">
                        <td className="py-3.5 px-4 font-bold text-[#102653] whitespace-nowrap border-r border-[#E2E8F0]">
                          {row.reportingPeriod}
                        </td>
                        <td
                          className={`py-3.5 px-4 whitespace-nowrap border-r border-[#E2E8F0] ${STATUS_ROW_SURFACE[row.overallStatus]}`}
                        >
                          <RagIndicator status={row.overallStatus} />
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap border-r border-[#E2E8F0]">
                          {row.schedule}
                        </td>
                        <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap border-r border-[#E2E8F0]">
                          {row.budget}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap border-r border-[#E2E8F0]">
                          {row.risks}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[#102653]">
                          {row.keyAchievement}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {/* Original PDF Viewer Modal */}
      {isPdfPreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1C3F]/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsPdfPreviewOpen(false)}
        >
          <div
            className="bg-white border border-[#CBD5E1] rounded-2xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 bg-[#102653] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="w-4 h-4 text-[#F3C465] shrink-0" />
                <span className="text-sm font-bold truncate">
                  {OFFICIAL_PROGRESS_MONITORING_PDF_FILENAME}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsPdfPreviewOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white transition-colors cursor-pointer"
                aria-label="Close PDF preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <iframe
              src={OFFICIAL_PROGRESS_MONITORING_PDF_URL}
              title="MASAR Progress Monitoring and Reporting PDF"
              className="w-full flex-1 border-0 bg-[#F4F6F9]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
