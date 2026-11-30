import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  DollarSign, 
  PieChart as PieIcon, 
  Users, 
  Flag, 
  Layers,
  ChevronRight,
  CalendarDays,
  RotateCcw,
  CircleDashed
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { NavigationTab } from '../layout/Sidebar';
import { Task } from '../../types';

interface OverviewDashboardProps {
  onNavigate: (tab: NavigationTab) => void;
  onOpenTaskModal: () => void;
  onOpenExpenseModal: () => void;
  onOpenRiskModal: () => void;
  onSelectTask?: (task: Task) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  onNavigate,
  onSelectTask,
}) => {
  const { 
    budgetMetrics, 
    actualToday,
    simulatedDate,
    isSimulating,
    setSimulatedDate,
    resetToActualToday,
    dynamicMetrics,
    currentRole
  } = useProject();

  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null);

  const { taskMetrics, milestoneProgressList, teamAccountabilityList, classifiedTasks } = dynamicMetrics;
  const isAdmin = currentRole === 'project_manager';

  // Preset Date Options across the 2027 project lifecycle + Actual Today
  const datePresets = [
    { label: 'Actual Today', date: actualToday, desc: 'Return to device calendar date' },
    { label: 'Project Start', date: '2027-01-01', desc: '1 Jan 2027 — Kickoff (M1 Initiation)' },
    { label: 'Mid-Q1 Check', date: '2027-03-15', desc: '15 Mar 2027 — M2 Execution Checkpoint' },
    { label: 'Design Gate', date: '2027-03-22', desc: '22 Mar 2027 — M2 UI/UX Approval' },
    { label: 'Integration Close', date: '2027-08-31', desc: '31 Aug 2027 — M4 Integration & Hosting' },
    { label: 'Year End Close', date: '2027-12-31', desc: '31 Dec 2027 — Final Project Closure (M9)' },
  ];

  // Confirmed overdue tasks (0 unless explicitly recorded as incomplete past deadline)
  const overdueTasksList = classifiedTasks.filter(ct => ct.classification === 'Overdue');

  // Task status distribution for donut chart
  const statusCounts = [
    { label: 'Completed', count: taskMetrics.completed, color: '#10B981' },
    { label: 'In Progress', count: taskMetrics.inProgress, color: '#3B82F6' },
    { label: 'Not Started', count: taskMetrics.notStarted, color: '#64748B' },
    { label: 'Overdue', count: taskMetrics.overdue, color: '#EF4444' },
  ].filter(s => s.count > 0);

  const totalForDonut = taskMetrics.total || 1;
  let cumulativeAngle = 0;
  const donutSlices = statusCounts.map(s => {
    const fraction = s.count / totalForDonut;
    const startAngle = cumulativeAngle;
    cumulativeAngle += fraction * 360;
    const endAngle = cumulativeAngle;
    return { ...s, fraction, startAngle, endAngle };
  });

  return (
    <div className="space-y-6 pb-16">
      
      {/* ========================================================================= */}
      {/* 1. CENTRAL PROJECT DATE ENGINE */}
      {/* ========================================================================= */}
      <div className={`bg-white border-2 rounded-2xl p-4 lg:p-5 shadow-xs relative overflow-hidden ${
        isSimulating ? 'border-[#D99A24]' : 'border-emerald-500/70'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
              isSimulating
                ? 'bg-amber-50 text-[#D99A24] border-[#D99A24]/40'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}>
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-[#102653] tracking-tight">
                  Reporting Date
                </h2>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  isSimulating
                    ? 'bg-amber-50 text-amber-800 border-[#D99A24]/50'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  {isSimulating ? `As Of: ${simulatedDate}` : `Today: ${actualToday}`}
                </span>
                {isSimulating && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1]">
                    Today: {actualToday}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#64748B] mt-0.5">
                Baseline Period: 01 Jan 2027 – 31 Dec 2027
              </p>
            </div>
          </div>

          {isAdmin ? (
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-xs font-semibold text-[#243247] shrink-0">
                Reporting Date:
              </label>
              <input 
                type="date"
                value={simulatedDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setSimulatedDate(e.target.value);
                  }
                }}
                className="bg-[#F4F6F9] border border-[#D99A24] rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-[#102653] focus:outline-none focus:ring-2 focus:ring-[#D99A24] cursor-pointer"
              />
              {isSimulating && (
                <button
                  type="button"
                  onClick={resetToActualToday}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset to Today</span>
                </button>
              )}
            </div>
          ) : (
            <div className="px-3 py-1.5 rounded-xl bg-[#EAF0F7] border border-[#CBD5E1] text-xs text-[#243247] font-mono">
              Reporting Date: <strong className="text-[#102653]">{simulatedDate}</strong>
            </div>
          )}

        </div>

        {isAdmin && (
          <div className="mt-3.5 pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[#64748B] font-medium mr-1">Quick Dates:</span>
              {datePresets.map((preset) => {
                const isSelected = simulatedDate === preset.date;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      preset.label === 'Actual Today'
                        ? resetToActualToday()
                        : setSimulatedDate(preset.date)
                    }
                    title={preset.desc}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                      isSelected 
                        ? 'bg-[#D99A24] text-white font-bold shadow-xs' 
                        : 'bg-[#EAF0F7] hover:bg-[#DCE6F2] text-[#102653] border border-[#CBD5E1]'
                    }`}
                  >
                    <span>{preset.label}</span>
                    <span className={`text-[10px] font-mono ${isSelected ? 'text-white/90' : 'text-[#64748B]'}`}>
                      ({preset.date.slice(5)})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

      </div>

      {/* ========================================================================= */}
      {/* 2. FIVE ESSENTIAL TASK OVERVIEW CARDS */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        
        {/* Total Tasks */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#64748B] mb-3">
            <span className="text-xs font-semibold text-[#243247]">Total Tasks</span>
            <div className="p-1.5 rounded-lg bg-[#EAF0F7] text-[#D99A24]">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-[#102653] font-mono">
            {taskMetrics.total}
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#64748B] mb-3">
            <span className="text-xs font-semibold text-emerald-700">Completed Tasks</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-emerald-700 font-mono">
            {taskMetrics.completed}
          </div>
        </div>

        {/* In Progress Tasks */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#64748B] mb-3">
            <span className="text-xs font-semibold text-blue-700">In Progress Tasks</span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-blue-700 font-mono">
            {taskMetrics.inProgress}
          </div>
        </div>

        {/* Not Started Tasks */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#64748B] mb-3">
            <span className="text-xs font-semibold text-[#64748B]">Not Started Tasks</span>
            <div className="p-1.5 rounded-lg bg-[#F4F6F9] text-[#64748B]">
              <CircleDashed className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-black text-[#243247] font-mono">
            {taskMetrics.notStarted}
          </div>
        </div>

        {/* Overdue Tasks */}
        <div className={`border rounded-xl p-4 shadow-xs flex flex-col justify-between ${
          taskMetrics.overdue > 0 
            ? 'bg-rose-50 border-rose-300' 
            : 'bg-white border-[#E2E8F0]'
        }`}>
          <div className="flex items-center justify-between text-[#64748B] mb-3">
            <span className={`text-xs font-semibold ${taskMetrics.overdue > 0 ? 'text-rose-700 font-bold' : 'text-[#64748B]'}`}>
              Overdue Tasks
            </span>
            <div className={`p-1.5 rounded-lg ${taskMetrics.overdue > 0 ? 'bg-rose-100 text-rose-700' : 'bg-[#F4F6F9] text-[#64748B]'}`}>
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className={`text-3xl font-black font-mono ${taskMetrics.overdue > 0 ? 'text-rose-700' : 'text-[#243247]'}`}>
            {taskMetrics.overdue}
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 3. CONFIRMED OVERDUE TASKS (SHOWN ONLY WHEN EXPLICITLY RECORDED) */}
      {/* ========================================================================= */}
      {overdueTasksList.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 lg:p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-rose-200 mb-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-700" />
              <h3 className="font-bold text-sm text-[#102653]">
                Overdue Tasks ({overdueTasksList.length}) as of {simulatedDate}
              </h3>
            </div>
            <span className="text-[10px] font-mono font-semibold bg-rose-100 text-rose-700 border border-rose-200 px-2.5 py-0.5 rounded-full">
              Action Required
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#243247]">
              <thead className="text-[10px] uppercase font-bold text-rose-800 border-b border-rose-200">
                <tr>
                  <th className="py-2 px-2.5">Task ID</th>
                  <th className="py-2 px-2.5">Task Name</th>
                  <th className="py-2 px-2.5">Milestone</th>
                  <th className="py-2 px-2.5">Assigned Owner</th>
                  <th className="py-2 px-2.5 text-center">Planned Finish</th>
                  <th className="py-2 px-2.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose-200/70">
                {overdueTasksList.map(({ task, reason }) => (
                  <tr
                    key={task.id}
                    onClick={() => onSelectTask && onSelectTask(task)}
                    className="hover:bg-rose-100/60 transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 px-2.5 font-mono font-bold text-rose-700">{task.id}</td>
                    <td className="py-2.5 px-2.5 font-semibold text-[#102653] max-w-xs truncate">{task.name}</td>
                    <td className="py-2.5 px-2.5 text-[#64748B] font-mono text-[11px]">{task.milestoneId}</td>
                    <td className="py-2.5 px-2.5 text-[#243247]">{task.assignedTo}</td>
                    <td className="py-2.5 px-2.5 text-center font-mono text-rose-700 font-semibold">{task.dueDate}</td>
                    <td className="py-2.5 px-2.5 text-right text-[11px] text-rose-700 italic">{reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. TASK STATUS DISTRIBUTION & APPROVED BUDGET SUMMARY */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Task Status Distribution Donut Chart */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-[#D99A24]" />
              <h3 className="font-bold text-sm text-[#102653]">Task Status Distribution ({simulatedDate})</h3>
            </div>
            <span className="text-[10px] font-mono font-semibold bg-[#EAF0F7] text-[#102653] px-2 py-0.5 rounded-full">
              {taskMetrics.total} Total
            </span>
          </div>

          <div className="flex items-center justify-center gap-6 py-4">
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                {donutSlices.map((slice, i) => {
                  const strokeDasharray = `${slice.fraction * 251.2} 251.2`;
                  const strokeDashoffset = -slice.startAngle / 360 * 251.2;
                  return (
                    <circle
                      key={i}
                      cx="50"
                      cy="50"
                      r="40"
                      fill="transparent"
                      stroke={slice.color}
                      strokeWidth="16"
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-500"
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-xl font-bold font-mono text-[#102653] leading-none">{taskMetrics.total}</span>
                <span className="text-[9px] text-[#64748B] uppercase tracking-wider font-semibold mt-0.5">Tasks</span>
              </div>
            </div>

            <div className="flex-1 max-w-xs space-y-2 text-xs">
              <div className="flex items-center justify-between py-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <span className="text-[#243247]">Completed</span>
                </div>
                <span className="font-mono font-bold text-emerald-700">{taskMetrics.completed}</span>
              </div>
              <div className="flex items-center justify-between py-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shrink-0" />
                  <span className="text-[#243247]">In Progress</span>
                </div>
                <span className="font-mono font-bold text-blue-700">{taskMetrics.inProgress}</span>
              </div>
              <div className="flex items-center justify-between py-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-500 shrink-0" />
                  <span className="text-[#243247]">Not Started</span>
                </div>
                <span className="font-mono font-bold text-[#243247]">{taskMetrics.notStarted}</span>
              </div>
              <div className="flex items-center justify-between py-0.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <span className="text-[#243247]">Overdue</span>
                </div>
                <span className={`font-mono font-bold ${taskMetrics.overdue > 0 ? 'text-rose-700' : 'text-[#64748B]'}`}>
                  {taskMetrics.overdue}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E2E8F0] text-[11px] text-[#64748B] flex items-center justify-between">
            <span>Schedule Status as of {simulatedDate}</span>
            <button 
              onClick={() => onNavigate('tasks')}
              className="text-[#102653] hover:text-[#D99A24] hover:underline font-semibold flex items-center gap-0.5 cursor-pointer"
            >
              Task Management <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Budget Summary Card */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-700" />
              <h3 className="font-bold text-sm text-[#102653]">Approved Project Budget (EGP {budgetMetrics.approvedBudget.toLocaleString()})</h3>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-700">
              {budgetMetrics.utilizationPercentage}% Committed
            </span>
          </div>

          <div className="py-3 grid grid-cols-3 gap-3 text-center">
            <div className="bg-[#EAF0F7] p-3 rounded-xl border border-[#CBD5E1]">
              <span className="text-[10px] text-[#64748B] uppercase tracking-wider font-semibold block">Actual Paid</span>
              <span className="text-base font-bold text-emerald-700 font-mono mt-1 block">
                {(budgetMetrics.actualExpenditure / 1000).toFixed(0)}k EGP
              </span>
            </div>
            <div className="bg-[#EAF0F7] p-3 rounded-xl border border-[#CBD5E1]">
              <span className="text-[10px] text-[#64748B] uppercase tracking-wider font-semibold block">Committed POs</span>
              <span className="text-base font-bold text-blue-700 font-mono mt-1 block">
                {(budgetMetrics.committedCosts / 1000).toFixed(0)}k EGP
              </span>
            </div>
            <div className="bg-[#EAF0F7] p-3 rounded-xl border border-[#CBD5E1]">
              <span className="text-[10px] text-[#64748B] uppercase tracking-wider font-semibold block">Available Balance</span>
              <span className="text-base font-bold text-[#102653] font-mono mt-1 block">
                {(budgetMetrics.remainingBudget / 1000).toFixed(0)}k EGP
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E2E8F0] text-[11px] text-[#64748B] flex items-center justify-between">
            <span>Ain Shams University Pilot</span>
            <button 
              onClick={() => onNavigate('budget')}
              className="text-emerald-700 hover:underline font-semibold flex items-center gap-0.5 cursor-pointer"
            >
              Budget Ledger <ChevronRight className="w-3 h-3" />
            </button>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 5. MILESTONE STATUS (M1 TO M9) */}
      {/* ========================================================================= */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E2E8F0] gap-2 mb-4">
          <h3 className="font-bold text-sm text-[#102653] flex items-center gap-2">
            <Flag className="w-4 h-4 text-[#D99A24]" />
            Official Milestones Status (M1 – M9)
          </h3>
          <button 
            onClick={() => onNavigate('milestones')}
            className="text-[#102653] hover:text-[#D99A24] hover:underline text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            Milestone Details <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {milestoneProgressList.map((m) => {
            const isCompleted = m.status === 'Completed';
            const isOverdue = m.status === 'Overdue';
            const isInProgress = m.status === 'In Progress';

            return (
              <div 
                key={m.id}
                className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between ${
                  isCompleted 
                    ? 'bg-emerald-50/70 border-emerald-200 hover:border-emerald-300' 
                    : isOverdue 
                      ? 'bg-rose-50/70 border-rose-200 hover:border-rose-300'
                      : isInProgress
                        ? 'bg-[#EAF0F7] border-[#CBD5E1] hover:border-[#94A3B8]'
                        : 'bg-[#F4F6F9] border-[#E2E8F0] hover:border-[#CBD5E1]'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      isCompleted ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                      isOverdue ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                      isInProgress ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                      'bg-white text-[#243247] border border-[#E2E8F0]'
                    }`}>
                      {m.id}
                    </span>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isCompleted ? 'bg-emerald-100 text-emerald-700' :
                      isOverdue ? 'bg-rose-100 text-rose-700' :
                      isInProgress ? 'bg-blue-100 text-blue-700' :
                      'bg-white text-[#64748B] border border-[#E2E8F0]'
                    }`}>
                      {m.status}
                    </span>
                  </div>

                  <h4 className="font-bold text-xs text-[#102653] leading-tight">{m.name}</h4>
                  <div className="text-[10px] text-[#64748B] font-mono mt-1">
                    {m.startDate} → {m.endDate}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#CBD5E1]/60 flex items-center justify-between text-[11px] text-[#64748B]">
                  <span>Lead: {m.responsiblePerson.split(' ')[0]}</span>
                  <span className="font-mono text-[#102653] font-semibold">
                    {m.completedTasks}/{m.totalTasks} Completed
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 6. TEAM ACCOUNTABILITY MATRIX */}
      {/* ========================================================================= */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E2E8F0] gap-2 mb-4">
          <h3 className="font-bold text-sm text-[#102653] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#D99A24]" />
            Team Task Allocation Matrix
          </h3>
          <button 
            onClick={() => onNavigate('resources')}
            className="text-[#102653] hover:text-[#D99A24] hover:underline text-xs font-semibold flex items-center gap-1 cursor-pointer"
          >
            Resource Workload <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {teamAccountabilityList.map((member) => {
            const hasOverdue = member.overdue > 0;
            const isAllCompleted = member.totalAssigned > 0 && member.completed === member.totalAssigned;
            const isExpanded = expandedMemberId === member.memberId;

            return (
              <div 
                key={member.memberId}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                  hasOverdue 
                    ? 'bg-rose-50/70 border-rose-200' 
                    : isAllCompleted
                      ? 'bg-emerald-50/70 border-emerald-200'
                      : 'bg-[#F4F6F9] border-[#E2E8F0]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-full ${member.avatarColor} text-white font-bold text-xs flex items-center justify-center shrink-0`}>
                        {member.initials}
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-[#102653]">{member.name}</h4>
                        <p className="text-[10px] text-[#64748B] line-clamp-1">{member.role}</p>
                      </div>
                    </div>
                  </div>

                  {/* Task Counts Summary Pills */}
                  <div className="grid grid-cols-4 gap-1.5 my-3 text-center">
                    <div className="bg-white p-1.5 rounded-lg border border-[#E2E8F0]">
                      <span className="text-[9px] text-[#64748B] block">Assigned</span>
                      <span className="text-xs font-mono font-bold text-[#102653]">{member.totalAssigned}</span>
                    </div>
                    <div className="bg-white p-1.5 rounded-lg border border-[#E2E8F0]">
                      <span className="text-[9px] text-emerald-700 block">Completed</span>
                      <span className="text-xs font-mono font-bold text-emerald-700">{member.completed}</span>
                    </div>
                    <div className="bg-white p-1.5 rounded-lg border border-[#E2E8F0]">
                      <span className="text-[9px] text-blue-700 block">In Progress</span>
                      <span className="text-xs font-mono font-bold text-blue-700">{member.inProgress}</span>
                    </div>
                    <div className={`p-1.5 rounded-lg border ${
                      member.overdue > 0 ? 'bg-rose-100 border-rose-200 text-rose-700' : 'bg-white border-[#E2E8F0] text-[#64748B]'
                    }`}>
                      <span className="text-[9px] block">Overdue</span>
                      <span className="text-xs font-mono font-bold">{member.overdue}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-1 pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-[11px]">
                  <span className="text-[#64748B] font-mono">
                    {member.notStarted} Not Started
                  </span>
                  <button
                    onClick={() => setExpandedMemberId(isExpanded ? null : member.memberId)}
                    className="text-[#102653] hover:text-[#D99A24] hover:underline font-semibold text-[11px] cursor-pointer"
                  >
                    {isExpanded ? 'Hide Activities' : `View ${member.totalAssigned} Tasks`}
                  </button>
                </div>

                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-[#E2E8F0] space-y-2 max-h-48 overflow-y-auto pr-1">
                    {member.assignedTasks.map((t) => {
                      const ct = classifiedTasks.find(c => c.task.id === t.id);
                      return (
                        <div 
                          key={t.id}
                          onClick={() => onSelectTask && onSelectTask(t)}
                          className="bg-white p-2 rounded-lg border border-[#E2E8F0] text-xs flex items-center justify-between gap-2 hover:border-[#D99A24] cursor-pointer transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-[#102653] text-[10px]">{t.id}</span>
                              <span className="font-medium text-[#243247] truncate text-[11px]">{t.name}</span>
                            </div>
                            <div className="text-[9px] text-[#64748B] font-mono mt-0.5">
                              {t.startDate} → {t.dueDate}
                            </div>
                          </div>
                          {ct && (
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${ct.statusBadgeColor}`}>
                              {ct.classification}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
