import React, { useState } from 'react';
import { 
  FileBarChart2, 
  Printer, 
  Download, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingUp, 
  DollarSign, 
  Users, 
  ShieldAlert, 
  Flag,
  Layers,
  FileText
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { getRiskClassificationStyle } from '../../utils/riskClassification';

type ReportType = 
  | 'executive_status'
  | 'task_completion'
  | 'team_performance'
  | 'budget_audit'
  | 'schedule_performance'
  | 'risk_summary';

export const ReportsModule: React.FC = () => {
  const { 
    tasks, 
    teamMembers, 
    expenses, 
    risks, 
    budgetMetrics, 
    overallProgress,
    simulatedDate,
    dynamicMetrics,
  } = useProject();

  const {
    taskMetrics,
    classifiedTasks,
    milestoneProgressList,
    teamAccountabilityList,
    riskMonitoringMap,
  } = dynamicMetrics;
  const [selectedReport, setSelectedReport] = useState<ReportType>('executive_status');

  // Trigger browser print dialog formatted for PDF export
  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];
    let filename = `MASAR_Report_${selectedReport}_${simulatedDate}.csv`;

    if (selectedReport === 'executive_status' || selectedReport === 'task_completion') {
      headers = ['Task ID', 'WBS', 'Name', 'Phase', 'Owner', 'Start Date', 'Due Date', `Status (${simulatedDate})`, 'Progress (%)', 'Priority'];
      rows = classifiedTasks.map(({ task: t, classification, effectiveProgress, hasRecordedProgress }) => [
        t.id,
        t.wbsId,
        `"${t.name}"`,
        `"${t.phase || ''}"`,
        `"${t.assignedTo}"`,
        t.startDate,
        t.dueDate,
        classification,
        hasRecordedProgress && effectiveProgress !== null ? effectiveProgress : '—',
        t.priority,
      ]);
    } else if (selectedReport === 'budget_audit') {
      headers = ['ID', 'WBS', 'Category', 'Description', 'Vendor', 'Planned (EGP)', 'Actual (EGP)', 'Committed (EGP)', 'Date', 'Status'];
      rows = expenses.map(e => [e.id, e.wbsPackage, `"${e.category}"`, `"${e.description}"`, `"${e.vendor}"`, e.plannedAmount, e.actualAmount, e.committedAmount, e.paymentDate, e.status]);
    } else if (selectedReport === 'team_performance') {
      headers = ['Member Name', 'Role', 'Department', 'Email', 'Assigned Tasks', 'Completed', 'Approved', 'In Progress', 'Overdue', 'Active Hours', 'Monthly Capacity', 'Utilization (%)', 'Load State'];
      rows = teamAccountabilityList.map(acc => {
        const m = teamMembers.find(tm => tm.id === acc.memberId);
        return [
          `"${acc.name}"`,
          `"${acc.role}"`,
          `"${m?.department || ''}"`,
          m?.email || '',
          acc.totalAssigned,
          acc.completed,
          acc.approved,
          acc.inProgress,
          acc.overdue,
          acc.activePeriodHours,
          acc.monthlyCapacity,
          acc.workloadPercentage,
          acc.workloadState,
        ];
      });
    } else if (selectedReport === 'risk_summary') {
      headers = ['Risk ID', 'Category', 'Description', 'Trigger Condition', 'Probability', 'Impact', 'Score', 'Level', 'Owner', 'Status', `Schedule Monitor (${simulatedDate})`, 'Mitigation Plan'];
      rows = risks.map(r => [
        r.id,
        r.category,
        `"${r.description}"`,
        `"${r.trigger || ''}"`,
        r.probability,
        r.impact,
        r.score,
        r.level,
        `"${r.owner}"`,
        r.status,
        `"${riskMonitoringMap[r.id]?.state || 'Active'}"`,
        `"${r.mitigationPlan}"`,
      ]);
    } else {
      headers = ['Milestone ID', 'Name', 'Planned Start', 'Planned Finish', 'Lead', 'Done/Total', 'Completion (%)', `Status (${simulatedDate})`];
      rows = milestoneProgressList.map(m => [
        m.id,
        `"${m.name}"`,
        m.startDate,
        m.endDate,
        `"${m.responsiblePerson}"`,
        `${m.completedTasks}/${m.totalTasks}`,
        m.completionPercentage !== null ? m.completionPercentage : '—',
        m.status,
      ]);
    }

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reportTabs = [
    { id: 'executive_status' as ReportType, title: 'Project Status Report', icon: TrendingUp },
    { id: 'task_completion' as ReportType, title: 'Task Completion & Velocity', icon: CheckCircle2 },
    { id: 'team_performance' as ReportType, title: 'Team Workload & Utilization', icon: Users },
    { id: 'budget_audit' as ReportType, title: 'Budget & Expenditure Audit', icon: DollarSign },
    { id: 'schedule_performance' as ReportType, title: 'Schedule & Critical Path', icon: Calendar },
    { id: 'risk_summary' as ReportType, title: 'Risk Governance Exposure', icon: ShieldAlert },
  ];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <FileBarChart2 className="w-5 h-5 text-[#D99A24]" />
              MASAR Governance Reports & Analytics
            </h2>
            <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
              Ain Shams PMO
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-[#F4F6F9] text-[#243247] border border-[#CBD5E1] hover:bg-[#EAF0F7] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Report Type Selector Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 print:hidden">
        {reportTabs.map(tab => {
          const Icon = tab.icon;
          const isSelected = selectedReport === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedReport(tab.id)}
              className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                isSelected 
                  ? 'bg-[#102653] border-[#102653] text-white shadow-md' 
                  : 'bg-white border-[#E2E8F0] text-[#64748B] hover:text-[#102653] hover:bg-[#EAF0F7]'
              }`}
            >
              <Icon className={`w-4 h-4 mb-2 ${isSelected ? 'text-[#D99A24]' : 'text-[#64748B]'}`} />
              <span className="text-xs font-semibold leading-tight">{tab.title}</span>
            </button>
          );
        })}
      </div>

      {/* Report Printable Document Container */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm text-[#243247] print:bg-white print:text-black print:border-0 print:p-0">
        
        {/* Formal Institutional Header */}
        <div className="border-b-2 border-[#D99A24] pb-5 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-extrabold text-lg tracking-wider text-[#D99A24] print:text-slate-900">MASAR HUB</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1] print:bg-slate-200 print:text-slate-900">
                  جامعة عين شمس
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-[#102653] print:text-slate-900">
                {selectedReport === 'executive_status' && 'Executive Project Status & Governance Report'}
                {selectedReport === 'task_completion' && 'WBS Task Completion & Schedule Velocity Audit'}
                {selectedReport === 'team_performance' && 'Human Resource Workload & Capacity Utilization Report'}
                {selectedReport === 'budget_audit' && `Financial Disbursement & Committed Budget Audit (${(budgetMetrics.approvedBudget / 1000000).toFixed(1).replace(/\.0$/, '')}M EGP)`}
                {selectedReport === 'schedule_performance' && 'Schedule Performance Index & Milestone Critical Path'}
                {selectedReport === 'risk_summary' && 'Risk Exposure & Active Mitigation Strategy Register'}
              </h1>
              <p className="text-xs text-[#64748B] print:text-slate-600 mt-1">
                Ain Shams University Pilot • Ministry of Communications & Information Technology (MCIT)
              </p>
            </div>

            <div className="text-left sm:text-right font-mono text-xs text-[#64748B] print:text-slate-600 shrink-0">
              <div>Report Date: <strong className="text-[#102653] print:text-slate-900">{simulatedDate}</strong></div>
              <div>Period: 2027-01-01 to 2027-12-31</div>
              <div>Author: <strong className="text-[#102653]">Aya Ashraf (Project Manager)</strong></div>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* REPORT 1: EXECUTIVE PROJECT STATUS REPORT */}
        {/* ======================================================== */}
        {selectedReport === 'executive_status' && (
          <div className="space-y-6">
            
            {/* Executive Summary Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#F4F6F9] print:bg-slate-100 border border-[#E2E8F0] print:border-slate-300">
                <span className="text-[10px] text-[#64748B] print:text-slate-600 uppercase font-semibold block">Total Tasks</span>
                <div className="text-2xl font-black text-[#102653] print:text-slate-900 font-mono mt-1">
                  {taskMetrics.total}
                </div>
                <div className="text-[10px] text-[#64748B] print:text-slate-600 mt-1">
                  {taskMetrics.inProgress} In Progress • {taskMetrics.notStarted} Not Started
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F4F6F9] print:bg-slate-100 border border-[#E2E8F0] print:border-slate-300">
                <span className="text-[10px] text-[#64748B] print:text-slate-600 uppercase font-semibold block">Completed Tasks</span>
                <div className="text-2xl font-black text-emerald-700 font-mono mt-1">{taskMetrics.completed}</div>
                <div className="text-[10px] text-[#64748B] print:text-slate-600 mt-1">Of {tasks.length} scheduled activities</div>
              </div>

              <div className="p-4 rounded-xl bg-[#F4F6F9] print:bg-slate-100 border border-[#E2E8F0] print:border-slate-300">
                <span className="text-[10px] text-[#64748B] print:text-slate-600 uppercase font-semibold block">Budget Expended</span>
                <div className="text-2xl font-black text-[#102653] print:text-slate-900 font-mono mt-1">EGP {(budgetMetrics.actualExpenditure / 1000000).toFixed(2)}M</div>
                <div className="text-[10px] text-[#64748B] print:text-slate-600 mt-1">
                  Of {(budgetMetrics.approvedBudget / 1000000).toFixed(1)}M approved fund
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#F4F6F9] print:bg-slate-100 border border-[#E2E8F0] print:border-slate-300">
                <span className="text-[10px] text-[#64748B] print:text-slate-600 uppercase font-semibold block">Overdue Tasks</span>
                <div className="text-2xl font-black text-rose-600 print:text-rose-700 font-mono mt-1">{taskMetrics.overdue}</div>
                <div className="text-[10px] text-[#64748B] print:text-slate-600 mt-1">
                  Confirmed schedule delays
                </div>
              </div>
            </div>

            {/* Dynamic Narrative Summary */}
            <div className="bg-[#EAF0F7] print:bg-slate-50 p-4 rounded-xl border border-[#CBD5E1] print:border-slate-200 text-xs leading-relaxed space-y-2">
              <h3 className="font-bold text-sm text-[#102653]">
                1. Executive Narrative & Project Health (As of {simulatedDate})
              </h3>
              <p className="text-[#243247] print:text-slate-700">
                As of <strong>{simulatedDate}</strong>, out of <strong>{taskMetrics.total}</strong> official MASAR activities,{' '}
                <strong>{taskMetrics.completed}</strong> are completed, <strong>{taskMetrics.inProgress}</strong> are in progress,{' '}
                <strong>{taskMetrics.notStarted}</strong> are not started, and <strong>{taskMetrics.overdue}</strong> are overdue.
              </p>
              <p className="text-[#243247] print:text-slate-700">
                {taskMetrics.overdue > 0 ? (
                  <>
                    Schedule variance watch: <strong>{taskMetrics.overdue}</strong> official {taskMetrics.overdue === 1 ? 'activity is' : 'activities are'} overdue past planned due date as of {simulatedDate} ({classifiedTasks.filter(ct => ct.classification === 'Overdue').slice(0, 5).map(ct => ct.task.id).join(', ')}{taskMetrics.overdue > 5 ? '…' : ''}).
                  </>
                ) : (
                  <>
                    Zero tasks are overdue as of {simulatedDate}.
                  </>
                )}
              </p>
            </div>

            {/* Milestone Status Breakdown Table (M1 to M9) */}
            <div>
              <h3 className="font-bold text-sm text-[#102653] print:text-slate-900 mb-2">
                2. Milestone Execution Status (M1 – M9 as of {simulatedDate})
              </h3>
              <table className="w-full text-left text-xs border border-[#E2E8F0] print:border-slate-300">
                <thead className="bg-[#EAF0F7] print:bg-slate-200 text-[#102653] print:text-slate-800 text-[11px] font-bold">
                  <tr>
                    <th className="p-2.5">Milestone</th>
                    <th className="p-2.5">Responsible Lead</th>
                    <th className="p-2.5">Planned Finish</th>
                    <th className="p-2.5">Activities</th>
                    <th className="p-2.5">Milestone Health</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] print:divide-slate-200 text-[#243247] print:text-slate-800">
                  {milestoneProgressList.map(m => {
                    const isCompleted = m.status === 'Completed';
                    const isOverdue = m.status === 'Overdue';

                    return (
                      <tr key={m.id}>
                        <td className="p-2.5 font-semibold text-[#102653]">
                          <span className="font-mono text-[#B07A14] font-bold mr-1.5">{m.id}</span>
                          {m.name}
                        </td>
                        <td className="p-2.5 text-[#243247] print:text-slate-700">{m.responsiblePerson}</td>
                        <td className="p-2.5 font-mono text-[11px]">{m.endDate}</td>
                        <td className="p-2.5 font-mono">
                          {m.completedTasks}/{m.totalTasks} Completed{m.completionPercentage !== null ? ` (${m.completionPercentage}%)` : ''}
                        </td>
                        <td className="p-2.5">
                          <span className={`text-[10px] px-2 py-0.5 rounded font-semibold border ${
                            isCompleted ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                            isOverdue ? 'bg-rose-50 text-rose-700 border-rose-200' :
                            m.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                            'bg-slate-100 text-slate-700 border-slate-200'
                          }`}>
                            {m.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* ======================================================== */}
        {/* REPORT 2: TASK COMPLETION & SCHEDULE PERFORMANCE */}
        {/* ======================================================== */}
        {selectedReport === 'task_completion' && (
          <div className="space-y-4">
            <div className="flex flex-wrap justify-between items-center gap-2 text-xs text-[#64748B] print:text-slate-800">
              <span>{classifiedTasks.length} Schedule Items (As of {simulatedDate})</span>
              <span className="font-mono font-bold text-[#102653]">
                {taskMetrics.completed} Completed • {taskMetrics.inProgress} In Progress • {taskMetrics.notStarted} Not Started • {taskMetrics.overdue} Overdue
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border border-[#E2E8F0] print:border-slate-300">
                <thead className="bg-[#EAF0F7] print:bg-slate-200 text-[#102653] print:text-slate-800 text-[10px] uppercase font-bold">
                  <tr>
                    <th className="p-2">ID</th>
                    <th className="p-2">WBS</th>
                    <th className="p-2">Activity Name</th>
                    <th className="p-2">Owner</th>
                    <th className="p-2">Due Date</th>
                    <th className="p-2">Status ({simulatedDate})</th>
                    <th className="p-2 text-right">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] print:divide-slate-200 text-[#243247] print:text-slate-800">
                  {classifiedTasks.map(({ task: t, classification, effectiveProgress, hasRecordedProgress, statusBadgeColor }) => (
                    <tr key={t.id} className="hover:bg-[#F4F6F9]">
                      <td className="p-2 font-mono font-bold text-[#102653] print:text-slate-900">{t.id}</td>
                      <td className="p-2 font-mono text-[10px] text-[#64748B]">{t.wbsId}</td>
                      <td className="p-2 font-semibold text-[#102653] print:text-black">{t.name}</td>
                      <td className="p-2">{t.assignedTo}</td>
                      <td className="p-2 font-mono text-[11px]">{t.dueDate}</td>
                      <td className="p-2">
                        <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${statusBadgeColor}`}>
                          {classification}
                        </span>
                      </td>
                      <td className="p-2 text-right font-mono font-bold">
                        {hasRecordedProgress && effectiveProgress !== null ? `${effectiveProgress}%` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* REPORT 3: TEAM PERFORMANCE & WORKLOAD */}
        {/* ======================================================== */}
        {selectedReport === 'team_performance' && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-[#102653] print:text-slate-900 mb-2">
              Ain Shams MASAR Project Core Team Allocation ({teamAccountabilityList.length} Members — As of {simulatedDate})
            </h3>
            <table className="w-full text-left text-xs border border-[#E2E8F0] print:border-slate-300">
              <thead className="bg-[#EAF0F7] print:bg-slate-200 text-[#102653] print:text-slate-800 text-[10px] uppercase font-bold">
                <tr>
                  <th className="p-2.5">Member Name</th>
                  <th className="p-2.5">Project Role</th>
                  <th className="p-2.5">Total</th>
                  <th className="p-2.5">Done</th>
                  <th className="p-2.5">Active</th>
                  <th className="p-2.5">Overdue</th>
                  <th className="p-2.5">Active / Planned Hrs</th>
                  <th className="p-2.5">Workload Utilization</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] print:divide-slate-200 text-[#243247] print:text-slate-800">
                {teamAccountabilityList.map(acc => (
                  <tr key={acc.memberId}>
                    <td className="p-2.5 font-bold text-[#102653] print:text-black">{acc.name}</td>
                    <td className="p-2.5 text-[#64748B] print:text-slate-700">{acc.role}</td>
                    <td className="p-2.5 font-mono">{acc.totalAssigned}</td>
                    <td className="p-2.5 font-mono text-emerald-700 font-bold">{acc.completed}</td>
                    <td className="p-2.5 font-mono text-blue-700 font-bold">{acc.inProgress}</td>
                    <td className={`p-2.5 font-mono font-bold ${acc.overdue > 0 ? 'text-rose-600' : 'text-[#64748B]'}`}>
                      {acc.overdue}
                    </td>
                    <td className="p-2.5 font-mono">{acc.activePeriodHours}h / {acc.totalPlannedHours}h</td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 rounded border font-mono font-bold text-xs ${
                        acc.isOverloaded ? 'bg-rose-50 text-rose-700 border-rose-200' :
                        acc.workloadState === 'Optimal' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {acc.workloadPercentage}% ({acc.workloadState})
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* REPORT 4: BUDGET & EXPENDITURE AUDIT */}
        {/* ======================================================== */}
        {selectedReport === 'budget_audit' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-[#F4F6F9] border border-[#E2E8F0] print:bg-slate-100 rounded-xl">
                <span className="text-[#64748B] block text-[10px]">Total Approved Capital:</span>
                <span className="text-lg font-bold font-mono text-[#102653] print:text-black">
                  EGP {budgetMetrics.approvedBudget.toLocaleString()}
                </span>
              </div>
              <div className="p-3 bg-[#F4F6F9] border border-[#E2E8F0] print:bg-slate-100 rounded-xl">
                <span className="text-[#64748B] block text-[10px]">Actual Paid Disbursements:</span>
                <span className="text-lg font-bold font-mono text-emerald-700">
                  EGP {budgetMetrics.actualExpenditure.toLocaleString()}
                </span>
              </div>
              <div className="p-3 bg-[#F4F6F9] border border-[#E2E8F0] print:bg-slate-100 rounded-xl">
                <span className="text-[#64748B] block text-[10px]">Remaining Uncommitted:</span>
                <span className="text-lg font-bold font-mono text-[#B07A14] print:text-amber-700">
                  EGP {budgetMetrics.remainingBudget.toLocaleString()}
                </span>
              </div>
            </div>

            <table className="w-full text-left text-xs border border-[#E2E8F0] print:border-slate-300">
              <thead className="bg-[#EAF0F7] print:bg-slate-200 text-[#102653] print:text-slate-800 text-[10px] uppercase font-bold">
                <tr>
                  <th className="p-2.5">Voucher</th>
                  <th className="p-2.5">Category</th>
                  <th className="p-2.5">Description</th>
                  <th className="p-2.5">Vendor</th>
                  <th className="p-2.5 text-right">Actual (EGP)</th>
                  <th className="p-2.5 text-right">Committed (EGP)</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] print:divide-slate-200 text-[#243247] print:text-slate-800">
                {expenses.map(e => (
                  <tr key={e.id}>
                    <td className="p-2.5 font-mono text-[#B07A14] font-bold">{e.id}</td>
                    <td className="p-2.5 text-[11px]">{e.category}</td>
                    <td className="p-2.5 font-semibold text-[#102653] print:text-black">{e.description}</td>
                    <td className="p-2.5 text-[11px] text-[#64748B]">{e.vendor}</td>
                    <td className="p-2.5 text-right font-mono font-bold text-emerald-700">
                      {e.actualAmount > 0 ? `EGP ${e.actualAmount.toLocaleString()}` : '—'}
                    </td>
                    <td className="p-2.5 text-right font-mono text-[#B07A14] font-semibold">
                      EGP {e.committedAmount.toLocaleString()}
                    </td>
                    <td className="p-2.5">
                      <span className="px-2 py-0.5 rounded bg-[#F4F6F9] border border-[#E2E8F0] text-[#243247] text-[10px] font-semibold">
                        {e.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* REPORT 5: SCHEDULE PERFORMANCE & MILESTONES */}
        {/* ======================================================== */}
        {selectedReport === 'schedule_performance' && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-[#102653] print:text-slate-900 mb-2">
              Milestone Gate Tracker & Critical Path Delivery (Evaluated as of {simulatedDate})
            </h3>
            <table className="w-full text-left text-xs border border-[#E2E8F0] print:border-slate-300">
              <thead className="bg-[#EAF0F7] print:bg-slate-200 text-[#102653] print:text-slate-800 text-[10px] uppercase font-bold">
                <tr>
                  <th className="p-2.5">Gate ID</th>
                  <th className="p-2.5">Milestone Name</th>
                  <th className="p-2.5">Target Window</th>
                  <th className="p-2.5">Progress</th>
                  <th className="p-2.5">Responsible Lead</th>
                  <th className="p-2.5">Gate Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] print:divide-slate-200 text-[#243247] print:text-slate-800">
                {milestoneProgressList.map(m => (
                  <tr key={m.id}>
                    <td className="p-2.5 font-mono font-bold text-[#B07A14]">{m.id}</td>
                    <td className="p-2.5 font-semibold text-[#102653] print:text-black">{m.name}</td>
                    <td className="p-2.5 font-mono">{m.startDate} → {m.endDate}</td>
                    <td className="p-2.5 font-mono">
                      {m.completedTasks}/{m.totalTasks} Completed{m.completionPercentage !== null ? ` (${m.completionPercentage}%)` : ''}
                    </td>
                    <td className="p-2.5">{m.responsiblePerson}</td>
                    <td className="p-2.5">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                        m.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        m.status === 'Overdue' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                        m.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ======================================================== */}
        {/* REPORT 6: RISK SUMMARY REPORT */}
        {/* ======================================================== */}
        {selectedReport === 'risk_summary' && (
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-[#102653] print:text-slate-900 mb-2">
              Project Risk Exposure & Response Strategy Summary
            </h3>
            <table className="w-full text-left text-xs border border-[#E2E8F0] print:border-slate-300">
              <thead className="bg-[#EAF0F7] print:bg-slate-200 text-[#102653] print:text-slate-800 text-[10px] uppercase font-bold">
                <tr>
                  <th className="p-2.5">Risk ID</th>
                  <th className="p-2.5">Category</th>
                  <th className="p-2.5">Threat Description</th>
                  <th className="p-2.5 text-center">Score</th>
                  <th className="p-2.5">Level</th>
                  <th className="p-2.5">Owner</th>
                  <th className="p-2.5">Mitigation Plan</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Schedule Monitor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] print:divide-slate-200 text-[#243247] print:text-slate-800">
                {risks.map(r => {
                  const mon = riskMonitoringMap[r.id];
                  return (
                  <tr key={r.id}>
                    <td className="p-2.5 font-mono font-bold text-[#B07A14]">{r.id}</td>
                    <td className="p-2.5 text-[11px]">{r.category}</td>
                    <td className="p-2.5 font-semibold text-[#102653] print:text-black">{r.description}</td>
                    <td className="p-2.5 text-center font-mono font-bold">
                      <span className={`inline-flex items-center justify-center min-w-[26px] px-1.5 py-0.5 rounded font-mono font-bold ${getRiskClassificationStyle(r.score).registerBadgeClass}`}>
                        {r.score}
                      </span>
                    </td>
                    <td className="p-2.5">
                      <span className={`inline-block whitespace-nowrap px-2 py-0.5 rounded text-[10px] font-bold ${getRiskClassificationStyle(r.score).registerBadgeClass}`}>
                        {getRiskClassificationStyle(r.score).label}
                      </span>
                    </td>
                    <td className="p-2.5">{r.owner}</td>
                    <td className="p-2.5 text-[11px] text-[#64748B] print:text-slate-700">{r.mitigationPlan}</td>
                    <td className="p-2.5">
                      <span className="px-2 py-0.5 rounded bg-[#F4F6F9] border border-[#E2E8F0] text-[#243247] text-[10px] font-semibold">
                        {r.status}
                      </span>
                    </td>
                    <td className="p-2.5 text-[10px]">
                      <span className={`px-2 py-0.5 rounded border font-bold ${
                        mon?.state === 'Trigger Alert' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                        mon?.state === 'Active Watch' ? 'bg-amber-50 text-amber-800 border-amber-200' :
                        mon?.state === 'Controls Verified' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {mon?.state || 'Monitored'}
                      </span>
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Document Footer Signatures */}
        <div className="mt-12 pt-6 border-t border-[#E2E8F0] print:border-slate-300 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs text-[#64748B] print:text-slate-700">
          <div>
            <div className="font-semibold text-[#102653] print:text-slate-900 mb-6">Aya Ashraf</div>
            <div className="border-t border-[#CBD5E1] print:border-slate-400 pt-1">
              Project Manager, MASAR Hub
            </div>
          </div>
          <div>
            <div className="font-semibold text-[#102653] print:text-slate-900 mb-6">Prof. Dean of Students</div>
            <div className="border-t border-[#CBD5E1] print:border-slate-400 pt-1">
              Ain Shams University Steering Committee
            </div>
          </div>
          <div className="hidden sm:block">
            <div className="font-semibold text-[#102653] print:text-slate-900 mb-6">MCIT Representative</div>
            <div className="border-t border-[#CBD5E1] print:border-slate-400 pt-1">
              Ministry of Communications & IT
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
