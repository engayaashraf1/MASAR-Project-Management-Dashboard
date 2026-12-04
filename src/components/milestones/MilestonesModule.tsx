import React, { useState } from 'react';
import { 
  Flag, 
  CheckCircle2, 
  Calendar, 
  User, 
  FileCheck, 
  ChevronRight,
  Layers
} from 'lucide-react';
import { Task } from '../../types';
import { useProject } from '../../context/ProjectContext';

interface MilestonesModuleProps {
  onSelectTask: (task: Task) => void;
}

export const MilestonesModule: React.FC<MilestonesModuleProps> = ({
  onSelectTask,
}) => {
  const { milestones, simulatedDate, dynamicMetrics } = useProject();

  const mapDisplayMilestone = (id: string, name: string) => {
    if (id === 'M8') {
      return {
        sourceId: id,
        displayId: 'M7',
        displayName: name.replace(/^M8\b/, 'M7'),
      };
    }
    if (id === 'M9') {
      return {
        sourceId: id,
        displayId: 'M8',
        displayName: name.replace(/^M9\b/, 'M8'),
      };
    }
    return {
      sourceId: id,
      displayId: id,
      displayName: name,
    };
  };

  const visibleMilestones = milestones
    .filter((m) => m.id !== 'M7')
    .map((m) => {
      const mapped = mapDisplayMilestone(m.id, m.name);
      return {
        ...m,
        sourceId: mapped.sourceId,
        id: mapped.displayId,
        name: mapped.displayName,
      };
    });

  const visibleMilestoneProgressList = dynamicMetrics.milestoneProgressList
    .filter((m) => m.id !== 'M7')
    .map((m) => {
      const mapped = mapDisplayMilestone(m.id, m.name);
      return {
        ...m,
        sourceId: mapped.sourceId,
        id: mapped.displayId,
        name: mapped.displayName,
      };
    });

  const { classifiedTasks } = dynamicMetrics;
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(visibleMilestones[0]?.sourceId || 'M1');

  const selectedMilestone = visibleMilestones.find(m => m.sourceId === selectedMilestoneId) || visibleMilestones[0];
  const selectedDynamic = visibleMilestoneProgressList.find(m => m.sourceId === selectedMilestoneId) || visibleMilestoneProgressList[0];

  // Resolve related classified tasks for the selected milestone
  const relatedClassifiedTasks = classifiedTasks.filter(ct => ct.task.milestoneId === selectedMilestone?.sourceId);
  const completedCount = visibleMilestoneProgressList.filter(m => m.status === 'Completed').length;
  const inProgressCount = visibleMilestoneProgressList.filter(m => m.status === 'In Progress').length;
  const notStartedCount = visibleMilestoneProgressList.filter(m => m.status === 'Not Started').length;
  const overdueCount = visibleMilestoneProgressList.filter(m => m.status === 'Overdue').length;

  return (
    <div className="space-y-6 pb-12">
      
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <Flag className="w-5 h-5 text-[#D99A24]" />
              MASAR Project Milestones & Contractual Gates
            </h2>
            <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
              {completedCount} / {visibleMilestoneProgressList.length} Completed as of {simulatedDate}
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Stage-gate status as of {simulatedDate}
          </p>
        </div>
      </div>

      {/* Milestone Status Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-emerald-200 rounded-xl px-4 py-3 flex items-center justify-between shadow-sm">
          <span className="text-xs text-emerald-700 font-semibold">Completed</span>
          <span className="text-base font-black font-mono text-emerald-700">{completedCount}</span>
        </div>
        <div className="bg-white border border-blue-200 rounded-xl px-4 py-3 flex items-center justify-between shadow-sm">
          <span className="text-xs text-blue-700 font-semibold">In Progress</span>
          <span className="text-base font-black font-mono text-blue-700">{inProgressCount}</span>
        </div>
        <div className="bg-white border border-[#E2E8F0] rounded-xl px-4 py-3 flex items-center justify-between shadow-sm">
          <span className="text-xs text-[#64748B] font-semibold">Not Started</span>
          <span className="text-base font-black font-mono text-[#102653]">{notStartedCount}</span>
        </div>
        <div className="bg-white border border-rose-200 rounded-xl px-4 py-3 flex items-center justify-between shadow-sm">
          <span className="text-xs text-rose-700 font-semibold">Overdue</span>
          <span className="text-base font-black font-mono text-rose-600">{overdueCount}</span>
        </div>
      </div>

      {/* Milestones Horizontal Timeline Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-8 gap-2.5">
        {visibleMilestoneProgressList.map((m) => {
          const isCompleted = m.status === 'Completed';
          const isSelected = m.sourceId === selectedMilestone?.sourceId;
          const isOverdue = m.status === 'Overdue';
          const isInProgress = m.status === 'In Progress';

          return (
            <button
              key={m.id}
              onClick={() => setSelectedMilestoneId(m.sourceId)}
              className={`p-3.5 rounded-xl border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                isSelected 
                  ? 'bg-[#EAF0F7] border-[#D99A24] ring-2 ring-[#D99A24]/30 shadow-md' 
                  : isCompleted 
                    ? 'bg-emerald-50/70 border-emerald-200 hover:bg-emerald-50'
                    : isOverdue
                      ? 'bg-rose-50/70 border-rose-200 hover:bg-rose-50'
                      : isInProgress
                        ? 'bg-blue-50/70 border-blue-200 hover:bg-blue-50'
                        : 'bg-white border-[#E2E8F0] hover:bg-[#F4F6F9]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                    isCompleted ? 'bg-emerald-100 text-emerald-800' :
                    isOverdue ? 'bg-rose-100 text-rose-800' :
                    isInProgress ? 'bg-blue-100 text-blue-800' :
                    'bg-[#F4F6F9] text-[#243247] border border-[#E2E8F0]'
                  }`}>
                    {m.id}
                  </span>
                  <div className={`w-2.5 h-2.5 rounded-full ${
                    isCompleted ? 'bg-emerald-500' :
                    isOverdue ? 'bg-rose-500 animate-pulse' :
                    isInProgress ? 'bg-blue-500' : 'bg-slate-400'
                  }`} />
                </div>

                <h4 className="font-bold text-xs text-[#102653] leading-snug line-clamp-2">
                  {m.shortName}
                </h4>
              </div>

              <div className="mt-3 pt-2 border-t border-[#E2E8F0] text-[10px] text-[#64748B] font-mono">
                <div className="flex items-center justify-between gap-1">
                  <span>{m.completedTasks}/{m.totalTasks} Done</span>
                  {m.completionPercentage !== null && (
                    <span className="font-bold text-[#B07A14]">{m.completionPercentage}%</span>
                  )}
                </div>
                <div className={`mt-1 font-bold ${
                  isCompleted ? 'text-emerald-700' :
                  isOverdue ? 'text-rose-600' :
                  isInProgress ? 'text-blue-700' :
                  'text-[#64748B]'
                }`}>
                  {m.status}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Milestone Inspection Card */}
      {selectedMilestone && selectedDynamic && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Milestone Details */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                    {selectedMilestone.id}
                  </span>
                  <span className="text-xs font-mono text-[#64748B]">
                    WBS {selectedMilestone.wbsId}
                  </span>
                </div>
                <h3 className="font-bold text-lg text-[#102653]">
                  {selectedMilestone.name}
                </h3>
              </div>

              <span className={`px-2.5 py-1 rounded-full text-xs font-bold shrink-0 border ${
                selectedDynamic.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                selectedDynamic.status === 'Overdue' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                selectedDynamic.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                'bg-slate-100 text-slate-700 border-slate-200'
              }`}>
                {selectedDynamic.status}
              </span>
            </div>

            <p className="text-xs text-[#243247] leading-relaxed bg-[#F4F6F9] p-3 rounded-xl border border-[#E2E8F0]">
              {selectedMilestone.description}
            </p>

            {/* Dynamic Milestone Activity Summary */}
            <div className="bg-[#F4F6F9] p-3.5 rounded-xl border border-[#E2E8F0] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#243247] font-semibold">Activities as of {simulatedDate}</span>
                <span className="font-mono font-bold text-emerald-700">
                  {selectedDynamic.completedTasks} / {selectedDynamic.totalTasks} Completed
                  {selectedDynamic.completionPercentage !== null ? ` (${selectedDynamic.completionPercentage}%)` : ''}
                </span>
              </div>
              {selectedDynamic.completionPercentage !== null && (
                <div className="w-full h-2 bg-[#E2E8F0] rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      selectedDynamic.status === 'Completed' ? 'bg-emerald-500' :
                      selectedDynamic.status === 'Overdue' ? 'bg-rose-500' :
                      'bg-[#D99A24]'
                    }`}
                    style={{ width: `${selectedDynamic.completionPercentage}%` }}
                  />
                </div>
              )}
              <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
                <div className="bg-white border border-[#E2E8F0] p-1.5 rounded">
                  <span className="text-[#64748B] block">Tasks</span>
                  <strong className="font-mono text-[#102653]">{selectedDynamic.totalTasks}</strong>
                </div>
                <div className="bg-white border border-[#E2E8F0] p-1.5 rounded">
                  <span className="text-emerald-700 block">Done</span>
                  <strong className="font-mono text-emerald-700">{selectedDynamic.completedTasks}</strong>
                </div>
                <div className="bg-white border border-[#E2E8F0] p-1.5 rounded">
                  <span className="text-blue-700 block">Active</span>
                  <strong className="font-mono text-blue-700">{selectedDynamic.inProgressTasks}</strong>
                </div>
                <div className="bg-white border border-[#E2E8F0] p-1.5 rounded">
                  <span className="text-rose-600 block">Overdue</span>
                  <strong className="font-mono text-rose-600">{selectedDynamic.overdueTasks}</strong>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs text-[#243247]">
              <div className="flex items-center justify-between py-1.5 border-b border-[#E2E8F0]">
                <span className="text-[#64748B] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#D99A24]" />
                  Planned Start → Finish:
                </span>
                <span className="font-mono font-bold text-[#102653]">{selectedDynamic.startDate} → {selectedDynamic.endDate}</span>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-[#E2E8F0]">
                <span className="text-[#64748B] flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-600" />
                  Responsible Lead:
                </span>
                <span className="text-[#102653] font-semibold">{selectedMilestone.responsiblePerson}</span>
              </div>
            </div>

            {/* Contractual Deliverables Checklist */}
            <div>
              <h4 className="text-xs font-bold text-[#102653] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
                Required Artifacts & Deliverables
              </h4>
              <div className="space-y-1.5">
                {selectedMilestone.deliverables.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] text-xs text-[#243247]">
                    <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${selectedDynamic.status === 'Completed' ? 'text-emerald-600' : 'text-[#64748B]'}`} />
                    <span>{d}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Precursor & Dependent Tasks */}
          <div className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-4">
              <div>
                <h3 className="font-bold text-sm text-[#102653] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#D99A24]" />
                  Activities in {selectedMilestone.id} (As of {simulatedDate})
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-[#B07A14]">
                {relatedClassifiedTasks.length} Activities
              </span>
            </div>

            <div className="space-y-2.5 overflow-y-auto max-h-[500px] pr-1">
              {relatedClassifiedTasks.map(({ task, classification, effectiveProgress, hasRecordedProgress, statusBadgeColor, reason }) => (
                <div
                  key={task.id}
                  onClick={() => onSelectTask(task)}
                  className="p-3.5 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#E2E8F0] transition-colors cursor-pointer flex items-center justify-between gap-3 group"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-[#102653] text-xs">
                        {task.id}
                      </span>
                      <span className="text-[10px] text-[#64748B] font-mono">
                        WBS {task.wbsId}
                      </span>
                      <span className="text-[10px] text-[#64748B]">
                        • {task.assignedTo}
                      </span>
                    </div>

                    <h4 className="text-xs font-semibold text-[#102653] group-hover:text-[#D99A24] transition-colors truncate">
                      {task.name}
                    </h4>

                    <div className="text-[10px] text-[#64748B] mt-1 flex flex-wrap items-center gap-2">
                      <span className="font-mono">Planned: {task.startDate} → {task.dueDate}</span>
                      <span className="text-[#94A3B8]">•</span>
                      <span className="italic text-[#243247]">{reason}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {hasRecordedProgress && effectiveProgress !== null ? (
                      <div className="text-right">
                        <div className="font-mono text-xs font-bold text-[#102653]">
                          {effectiveProgress}%
                        </div>
                        <div className="w-16 h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden mt-1 ml-auto">
                          <div 
                            className={`h-full ${effectiveProgress === 100 ? 'bg-emerald-500' : classification === 'Overdue' ? 'bg-rose-500' : 'bg-[#D99A24]'}`}
                            style={{ width: `${effectiveProgress}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <span className="font-mono text-xs text-[#94A3B8]">—</span>
                    )}

                    <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${statusBadgeColor}`}>
                      {classification}
                    </span>

                    <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-[#102653]" />
                  </div>
                </div>
              ))}

              {relatedClassifiedTasks.length === 0 && (
                <div className="py-8 text-center text-[#64748B] italic text-xs">
                  No linked tasks associated.
                </div>
              )}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
