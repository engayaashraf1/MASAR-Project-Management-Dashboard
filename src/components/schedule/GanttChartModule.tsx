import React, { useState, useMemo } from 'react';
import { 
  CalendarRange, 
  ChevronLeft, 
  ChevronRight, 
  Flag, 
  AlertTriangle, 
  Filter, 
  ZoomIn, 
  Layers, 
  GitBranch, 
  CheckCircle2, 
  Clock,
  ArrowRight
} from 'lucide-react';
import { Task, TaskStatus } from '../../types';
import { useProject } from '../../context/ProjectContext';

interface GanttChartModuleProps {
  onSelectTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
}

const MILESTONE_OPTIONS = [
  { id: 'ALL', label: 'All 9 Milestones (M1 – M9)' },
  { id: 'M1', label: 'M1 – Project Initiation, Stakeholders & Partnerships' },
  { id: 'M2', label: 'M2 – Planning & Design' },
  { id: 'M3', label: 'M3 – Platform Development' },
  { id: 'M4', label: 'M4 – Integration & Partner Activation' },
  { id: 'M5', label: 'M5 – Testing & Pilot Preparation' },
  { id: 'M6', label: 'M6 – MASAR Pilot Launch' },
  { id: 'M7', label: 'M7 – Pilot Monitoring & Operation' },
  { id: 'M8', label: 'M8 – Pilot Evaluation' },
  { id: 'M9', label: 'M9 – Project Closure' },
];

export const GanttChartModule: React.FC<GanttChartModuleProps> = ({
  onSelectTask,
  onEditTask,
}) => {
  const { tasks, simulatedDate, dynamicMetrics } = useProject();

  const [zoomMode, setZoomMode] = useState<'month' | 'quarter' | 'week'>('month');
  const [selectedMilestone, setSelectedMilestone] = useState<string>('ALL');
  const [highlightDelayedOnly, setHighlightDelayedOnly] = useState<boolean>(false);

  // 2027 Baseline Range: Jan 1, 2027 to Dec 31, 2027 (365 days)
  const projectStart = new Date('2027-01-01').getTime();
  const projectEnd = new Date('2027-12-31').getTime();

  const classificationMap = useMemo(() => {
    const map = new Map<string, (typeof dynamicMetrics.classifiedTasks)[number]>();
    dynamicMetrics.classifiedTasks.forEach(ct => map.set(ct.task.id, ct));
    return map;
  }, [dynamicMetrics.classifiedTasks]);

  // Identify dynamically Overdue tasks as of simulatedDate and downstream ripple impact
  const delayedTasks = useMemo(() => {
    return dynamicMetrics.classifiedTasks
      .filter(ct => ct.classification === 'Overdue')
      .map(ct => ct.task);
  }, [dynamicMetrics.classifiedTasks]);

  const delayedIds = useMemo(() => new Set(delayedTasks.map(t => t.id)), [delayedTasks]);

  const downstreamImpactedTasks = useMemo(() => {
    return tasks.filter(t => {
      if (delayedIds.has(t.id)) return false;
      const ct = classificationMap.get(t.id);
      if (ct && ct.classification === 'Completed') return false;
      return (t.dependencies || []).some(depId => delayedIds.has(depId));
    });
  }, [tasks, delayedIds, classificationMap]);

  // Filter tasks
  const visibleTasks = useMemo(() => {
    return tasks.filter(t => {
      if (selectedMilestone !== 'ALL' && t.milestoneId !== selectedMilestone && !t.milestone?.startsWith(selectedMilestone)) {
        return false;
      }
      if (highlightDelayedOnly) {
        const isOverdue = delayedIds.has(t.id);
        const hasOverduePredecessor = (t.dependencies || []).some(depId => delayedIds.has(depId));
        return isOverdue || hasOverduePredecessor;
      }
      return true;
    });
  }, [tasks, selectedMilestone, highlightDelayedOnly, delayedIds]);

  // Generate timeline headers based on zoomMode
  const timelineColumns = useMemo(() => {
    if (zoomMode === 'month') {
      return [
        { label: 'Jan 2027', days: 31, start: '2027-01-01' },
        { label: 'Feb 2027', days: 28, start: '2027-02-01' },
        { label: 'Mar 2027', days: 31, start: '2027-03-01' },
        { label: 'Apr 2027', days: 30, start: '2027-04-01' },
        { label: 'May 2027', days: 31, start: '2027-05-01' },
        { label: 'Jun 2027', days: 30, start: '2027-06-01' },
        { label: 'Jul 2027', days: 31, start: '2027-07-01' },
        { label: 'Aug 2027', days: 31, start: '2027-08-01' },
        { label: 'Sep 2027', days: 30, start: '2027-09-01' },
        { label: 'Oct 2027', days: 31, start: '2027-10-01' },
        { label: 'Nov 2027', days: 30, start: '2027-11-01' },
        { label: 'Dec 2027', days: 31, start: '2027-12-01' },
      ];
    } else if (zoomMode === 'quarter') {
      return [
        { label: 'Q1 (Jan–Mar 2027)', days: 90, start: '2027-01-01' },
        { label: 'Q2 (Apr–Jun 2027)', days: 91, start: '2027-04-01' },
        { label: 'Q3 (Jul–Sep 2027)', days: 92, start: '2027-07-01' },
        { label: 'Q4 (Oct–Dec 2027)', days: 92, start: '2027-10-01' },
      ];
    } else {
      // Zoom by Weeks: 52 weeks of 2027
      const weeks = [];
      for (let w = 1; w <= 52; w++) {
        weeks.push({
          label: `W${w}`,
          days: 7,
          start: `Week ${w}`,
        });
      }
      return weeks;
    }
  }, [zoomMode]);

  // Calculate percentage offset & width for a task bar
  const getTaskCoordinates = (startStr: string, dueStr: string) => {
    const start = new Date(startStr).getTime();
    const due = new Date(dueStr).getTime();

    const startOffsetMs = Math.max(0, start - projectStart);
    const durationMs = Math.max(86400000, due - start + 86400000); // at least 1 day

    const totalMs = projectEnd - projectStart + 86400000;
    const leftPercent = (startOffsetMs / totalMs) * 100;
    const widthPercent = Math.max((durationMs / totalMs) * 100, 1.2);

    return { left: `${leftPercent}%`, width: `${widthPercent}%` };
  };

  // Current simulated date line position (clamped to 2027 timeline for visual safety)
  const simDateMs = new Date(simulatedDate).getTime();
  const rawLeftPercent = ((simDateMs - projectStart) / (projectEnd - projectStart)) * 100;
  const simDateLeftPercent = Math.min(100, Math.max(0, rawLeftPercent));
  const isDateIn2027 = simulatedDate >= '2027-01-01' && simulatedDate <= '2027-12-31';
  const simDateLabel = isDateIn2027
    ? `Month ${parseInt(simulatedDate.slice(5, 7), 10)} of 12`
    : simulatedDate < '2027-01-01'
      ? 'Pre-Launch (Before Jan 2027)'
      : 'Post-2027 Baseline';

  return (
    <div className="space-y-5 pb-12">
      
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <CalendarRange className="w-5 h-5 text-[#D99A24]" />
              MASAR Interactive Project Schedule & Gantt Chart
            </h2>
            <span className="text-xs bg-amber-50 text-amber-800 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-amber-200">
              {tasks.length} Tasks • 9 Milestones (2027)
            </span>
          </div>
        </div>

        {/* Zoom & Milestone Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Zoom Selector */}
          <div className="flex items-center bg-[#F4F6F9] p-1 rounded-xl border border-[#E2E8F0] text-xs">
            <button
              onClick={() => setZoomMode('month')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                zoomMode === 'month' ? 'bg-[#102653] text-white shadow-xs font-semibold' : 'text-[#64748B] hover:text-[#102653]'
              }`}
            >
              Month View
            </button>
            <button
              onClick={() => setZoomMode('quarter')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                zoomMode === 'quarter' ? 'bg-[#102653] text-white shadow-xs font-semibold' : 'text-[#64748B] hover:text-[#102653]'
              }`}
            >
              Quarter View
            </button>
            <button
              onClick={() => setZoomMode('week')}
              className={`px-3 py-1 rounded-lg font-medium transition-all ${
                zoomMode === 'week' ? 'bg-[#102653] text-white shadow-xs font-semibold' : 'text-[#64748B] hover:text-[#102653]'
              }`}
            >
              Week View
            </button>
          </div>

          {/* Milestone Filter (M1 - M9) */}
          <select
            value={selectedMilestone}
            onChange={(e) => setSelectedMilestone(e.target.value)}
            className="bg-[#F4F6F9] border border-[#E2E8F0] text-[#102653] font-semibold rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#D99A24] max-w-[220px] truncate"
          >
            {MILESTONE_OPTIONS.map(m => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>

          {/* Highlight Delays Button */}
          <button
            onClick={() => setHighlightDelayedOnly(!highlightDelayedOnly)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
              highlightDelayedOnly
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-[#F4F6F9] text-[#243247] border-[#E2E8F0] hover:bg-[#EAF0F7] hover:text-[#102653]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Delayed Ripple Filter</span>
          </button>
        </div>
      </div>

      {/* Downstream Overdue / Delay Impact Warning Alert */}
      {delayedTasks.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 text-xs text-rose-800 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-rose-100 text-rose-700 mt-0.5 shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm text-rose-900">
                Schedule Alert ({simulatedDate}): {delayedTasks.length} Overdue Task{delayedTasks.length > 1 ? 's' : ''} ({delayedTasks.slice(0, 4).map(d => d.id).join(', ')}{delayedTasks.length > 4 ? ` +${delayedTasks.length - 4}` : ''})
              </div>
              <p className="text-rose-700 text-[11px] mt-0.5">
                {downstreamImpactedTasks.length > 0 ? (
                  <>
                    Impacting downstream dependencies:{' '}
                    <strong className="text-rose-900">
                      {downstreamImpactedTasks.slice(0, 5).map(t => t.id).join(', ')}
                      {downstreamImpactedTasks.length > 5 ? ` +${downstreamImpactedTasks.length - 5} more` : ''}
                    </strong>.
                  </>
                ) : (
                  'Tasks passed their planned finish date without recorded completion as of this evaluation date.'
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-[10px] bg-white text-rose-700 border border-rose-200 px-2 py-1 rounded font-mono font-semibold">
              {delayedTasks.length} Overdue • {downstreamImpactedTasks.length} Downstream
            </span>
          </div>
        </div>
      )}

      {/* Gantt Chart Container */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
        
        {/* Timeline Top Navigation Legend */}
        <div className="p-3 bg-[#EAF0F7] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-[#243247] font-medium">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-600 inline-block" />
              <span>Completed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-blue-600 inline-block" />
              <span>In Progress</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-slate-500 inline-block" />
              <span>Not Started</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-rose-600 inline-block" />
              <span>Overdue</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rotate-45 bg-purple-600 inline-block" />
              <span>Milestone Gate</span>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-[11px] text-[#102653] font-semibold">
            <Clock className="w-3.5 h-3.5 text-[#D99A24]" />
            <span>Evaluation Date: {simulatedDate} ({simDateLabel})</span>
          </div>
        </div>

        {/* Gantt Interactive Area */}
        <div className="overflow-x-auto">
          <div className="min-w-[980px]">
            
            {/* Header: Task Info Columns + Timeline Grid */}
            <div className="flex border-b border-[#E2E8F0] bg-[#EAF0F7]/70 text-[#102653] text-[11px] font-mono select-none">
              
              {/* Left Fixed Labels */}
              <div className="w-88 shrink-0 p-3 border-r border-[#E2E8F0] flex items-center justify-between font-sans">
                <span className="font-semibold text-[#102653] uppercase text-[10px] tracking-wider">
                  Milestone & Activity Name ({visibleTasks.length})
                </span>
                <span className="text-[10px] text-[#64748B]">Owner & Dates</span>
              </div>

              {/* Right Timeline Header Columns */}
              <div className="flex-1 flex relative">
                {timelineColumns.map((col, idx) => (
                  <div 
                    key={idx}
                    className="flex-1 text-center py-2.5 px-1 border-r border-[#E2E8F0] text-[10px] font-semibold truncate"
                  >
                    {col.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Task Rows */}
            <div className="divide-y divide-[#E2E8F0] relative">
              
              {/* Today Simulated Marker Vertical Line */}
              <div 
                className="absolute top-0 bottom-0 z-10 w-0.5 bg-[#D99A24] pointer-events-none"
                style={{ left: `calc(352px + (100% - 352px) * ${simDateLeftPercent / 100})` }}
              >
                <div className="sticky top-2 -translate-x-1/2 bg-[#D99A24] text-white font-mono font-bold text-[9px] px-1.5 py-0.5 rounded shadow">
                  NOW
                </div>
              </div>

              {visibleTasks.map((task) => {
                const coords = getTaskCoordinates(task.startDate, task.dueDate);
                const ct = classificationMap.get(task.id);
                const dynamicStatus = ct?.classification || 'Not Started';
                const hasRecordedProgress = !!ct?.hasRecordedProgress;
                const effectiveProgress = hasRecordedProgress ? ct?.effectiveProgress ?? null : null;
                const isDelayed = dynamicStatus === 'Overdue';
                const isDownstream = downstreamImpactedTasks.some(d => d.id === task.id);

                let barColor = 'bg-slate-500 border-slate-600';
                if (dynamicStatus === 'Completed') {
                  barColor = 'bg-emerald-600 border-emerald-700';
                } else if (dynamicStatus === 'In Progress') {
                  barColor = 'bg-blue-600 border-blue-700';
                } else if (dynamicStatus === 'Overdue') {
                  barColor = 'bg-rose-600 border-rose-700 animate-pulse';
                } else if (isDownstream) {
                  barColor = 'bg-amber-600 border-amber-700';
                }

                return (
                  <div 
                    key={task.id}
                    onClick={() => onSelectTask(task)}
                    className={`flex items-center hover:bg-[#EAF0F7]/60 transition-colors cursor-pointer group ${
                      isDelayed ? 'bg-rose-50/50' : isDownstream ? 'bg-amber-50/50' : ''
                    }`}
                  >
                    {/* Left Column: Task ID, Milestone, Name, Owner, Dates */}
                    <div className="w-88 shrink-0 p-2.5 border-r border-[#E2E8F0] flex items-center justify-between text-xs font-sans">
                      <div className="flex items-center gap-2 min-w-0 pr-2">
                        <span className="font-mono font-bold text-[#102653] shrink-0 text-[11px]">
                          {task.id}
                        </span>
                        <span className="font-mono text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                          {task.milestoneId || 'M1'}
                        </span>
                        {task.isMilestone && (
                          <div className="w-2.5 h-2.5 rotate-45 bg-purple-600 shrink-0" title="Key Milestone Deliverable" />
                        )}
                        <span className="truncate text-[#243247] group-hover:text-[#B07A14] font-medium">
                          {task.name}
                        </span>
                      </div>
                      
                      <div className="text-right shrink-0">
                        <div className="text-[10px] text-[#102653] font-mono font-semibold">{task.assignedTo.split(' ')[0]}</div>
                        <div className="text-[9px] text-[#64748B] font-mono">{task.startDate.substring(5)} → {task.dueDate.substring(5)}</div>
                      </div>
                    </div>

                    {/* Right Column: Interactive Gantt Bar Track */}
                    <div className="flex-1 h-12 relative flex items-center px-1">
                      
                      {/* Background Grid Lines for Months */}
                      <div className="absolute inset-0 flex pointer-events-none">
                        {timelineColumns.map((_, i) => (
                          <div key={i} className="flex-1 border-r border-[#E2E8F0]/70" />
                        ))}
                      </div>

                      {/* The Gantt Bar */}
                      <div 
                        title={`${task.id}: ${dynamicStatus}${effectiveProgress !== null ? ` (${effectiveProgress}%)` : ''}`}
                        className={`absolute h-6 rounded-md border flex items-center px-2 text-[10px] font-bold text-white shadow-sm transition-all duration-300 group-hover:shadow-md ${barColor}`}
                        style={{
                          left: coords.left,
                          width: coords.width,
                        }}
                      >
                        {/* Progress fill only when explicitly recorded */}
                        {effectiveProgress !== null && (
                          <div 
                            className="absolute left-0 top-0 bottom-0 bg-white/25 rounded-l-md pointer-events-none"
                            style={{ width: `${effectiveProgress}%` }}
                          />
                        )}

                        {/* Bar Label */}
                        <div className="relative z-10 flex items-center gap-1.5 truncate">
                          <span className="font-mono">{task.id}</span>
                          <span className="truncate hidden sm:inline">{task.name}</span>
                          {effectiveProgress !== null && (
                            <span className="font-mono text-[9px] opacity-90">
                              ({effectiveProgress}%)
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Milestone Diamond Marker if Milestone */}
                      {task.isMilestone && (
                        <div 
                          className="absolute z-20 w-4 h-4 rotate-45 bg-purple-600 border-2 border-white shadow-md flex items-center justify-center -translate-x-1/2 pointer-events-none"
                          style={{ left: `calc(${coords.left} + ${coords.width})` }}
                          title={`Milestone Gate: ${task.name}`}
                        />
                      )}

                      {/* Predecessor link indicator badge */}
                      {task.dependencies && task.dependencies.length > 0 && (
                        <div 
                          className="absolute z-10 text-[9px] text-[#64748B] flex items-center gap-0.5 -translate-x-full pr-1 font-mono pointer-events-none"
                          style={{ left: coords.left }}
                        >
                          <GitBranch className="w-2.5 h-2.5 text-[#D99A24]" />
                          <span>{task.dependencies[0]}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>

        {/* Footer info bar */}
        <div className="p-3 bg-[#EAF0F7] border-t border-[#E2E8F0] flex items-center justify-end text-xs text-[#64748B]">
          <span className="text-[11px] font-mono text-[#102653] font-medium">
            Total Cycle: 365 Days across 9 Milestones
          </span>
        </div>

      </div>

    </div>
  );
};
