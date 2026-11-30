import React, { useState, useMemo } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  CheckSquare, 
  Flag, 
  Calendar, 
  TrendingUp, 
  ChevronRight, 
  Sparkles,
  ArrowUpRight,
  Briefcase,
  Layers,
  Edit3,
  MessageSquare,
  Check,
  RotateCcw,
  X
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { Task } from '../../types';
import { NavigationTab } from '../layout/Sidebar';

interface PersonalDashboardProps {
  onNavigate: (tab: NavigationTab) => void;
  onSelectTask: (task: Task) => void;
}

export const PersonalDashboard: React.FC<PersonalDashboardProps> = ({
  onNavigate,
  onSelectTask,
}) => {
  const { 
    currentUser, 
    tasks, 
    milestones, 
    simulatedDate, 
    actualToday,
    isSimulating,
    dynamicMetrics,
    recordTaskProgress,
    addTaskComment 
  } = useProject();

  const [editingProgressTaskId, setEditingProgressTaskId] = useState<string | null>(null);
  const [tempProgress, setTempProgress] = useState<string>('');
  const [tempUpdateDate, setTempUpdateDate] = useState<string>(simulatedDate);
  const [tempUpdateNote, setTempUpdateNote] = useState<string>('');
  const [commentingTaskId, setCommentingTaskId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState('');

  // Dynamic classified tasks assigned to current member
  const myClassifiedTasks = useMemo(() => {
    return dynamicMetrics.classifiedTasks.filter(
      (ct) => ct.task.assignedTo === currentUser.name
    );
  }, [dynamicMetrics.classifiedTasks, currentUser.name]);

  // Tasks where member is listed as supporting
  const mySupportingTasks = useMemo(() => {
    return tasks.filter(t => (t.supportingMembers || []).includes(currentUser.name));
  }, [tasks, currentUser.name]);

  // Personal Metrics evaluated as of simulatedDate
  const personalMetrics = useMemo(() => {
    const total = myClassifiedTasks.length;
    const completed = myClassifiedTasks.filter((ct) => ct.classification === 'Completed').length;
    const inProgress = myClassifiedTasks.filter((ct) => ct.classification === 'In Progress').length;
    const notStarted = myClassifiedTasks.filter((ct) => ct.classification === 'Not Started').length;
    const overdue = myClassifiedTasks.filter((ct) => ct.classification === 'Overdue').length;

    // Incomplete tasks due within the next 25 days from simulatedDate
    const currTime = new Date(simulatedDate).getTime();
    const dueSoon = myClassifiedTasks.filter((ct) => {
      if (ct.classification === 'Completed') return false;
      const dueTime = new Date(ct.task.dueDate).getTime();
      const diffDays = (dueTime - currTime) / (1000 * 60 * 60 * 24);
      return diffDays >= 0 && diffDays <= 25;
    });

    return {
      total,
      completed,
      inProgress,
      notStarted,
      overdue,
      dueSoon,
    };
  }, [myClassifiedTasks, simulatedDate]);

  // Relevant milestones evaluated dynamically as of simulatedDate
  const relevantMilestones = useMemo(() => {
    const myTaskIds = new Set([
      ...myClassifiedTasks.map((ct) => ct.task.id),
      ...mySupportingTasks.map((t) => t.id),
    ]);
    const relevantIds = new Set(
      milestones.filter((m) => m.relatedTaskIds.some((id) => myTaskIds.has(id))).map((m) => m.id)
    );
    return dynamicMetrics.milestoneProgressList.filter((m) => relevantIds.has(m.id));
  }, [milestones, dynamicMetrics.milestoneProgressList, myClassifiedTasks, mySupportingTasks]);

  const handleSaveProgress = (taskId: string) => {
    if (tempProgress.trim() === '') return;
    const num = Number(tempProgress);
    if (Number.isNaN(num) || num < 0 || num > 100) return;

    recordTaskProgress(taskId, {
      progress: num,
      updateDate: tempUpdateDate || simulatedDate,
      notes: tempUpdateNote.trim() || undefined,
    });
    setEditingProgressTaskId(null);
    setTempUpdateNote('');
  };

  const handleClearProgress = (taskId: string) => {
    recordTaskProgress(taskId, {
      progress: null,
      clearProgress: true,
      updateDate: tempUpdateDate || simulatedDate,
      notes: 'Cleared progress to Not Updated',
    });
    setEditingProgressTaskId(null);
    setTempUpdateNote('');
  };

  const handleAddComment = (taskId: string) => {
    if (!newCommentText.trim()) return;
    addTaskComment(taskId, newCommentText.trim());
    setNewCommentText('');
    setCommentingTaskId(null);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Welcome Hero Banner */}
      <div className="bg-white border border-[#E2E8F0] border-t-4 border-t-[#102653] rounded-2xl p-5 lg:p-6 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#D99A24]/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-semibold">
                Team Member Portal
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-[#D99A24]/40 text-xs font-semibold">
                Ain Shams Hub Pilot
              </span>
              <span className="text-xs text-[#64748B] font-mono">
                {isSimulating ? 'As Of:' : 'Today:'}{' '}
                <strong className="text-[#102653]">{simulatedDate}</strong>
                {isSimulating && <span className="text-[#64748B] ml-1">(Today: {actualToday})</span>}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-[#102653] tracking-tight">
              Welcome back, {currentUser.name}
            </h1>

            <div className="flex items-center gap-2 text-xs text-[#243247]">
              <Briefcase className="w-4 h-4 text-[#D99A24] shrink-0" />
              <span><strong>Primary Coordination Lead:</strong> {currentUser.primaryResponsibility}</span>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-4 bg-[#EAF0F7] border border-[#CBD5E1] rounded-2xl shrink-0 text-center">
            <span className="text-xs text-[#64748B] font-medium block mb-1">My Completed Tasks</span>
            <div className="text-3xl font-black font-mono text-[#102653]">
              {personalMetrics.completed} / {personalMetrics.total}
            </div>
            <span className="text-[10px] text-[#64748B] font-mono mt-1.5">
              {personalMetrics.inProgress} In Progress • {personalMetrics.notStarted} Not Started
            </span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid for Personal Workload */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        
        {/* KPI 1: Total Assigned */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#64748B] mb-2">
            <span className="text-xs font-semibold text-[#243247]">My Assigned</span>
            <div className="p-1.5 rounded-lg bg-[#EAF0F7] text-[#D99A24]">
              <CheckSquare className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-[#102653] font-mono">{personalMetrics.total}</div>
            <div className="text-[10px] text-[#64748B] mt-1">Activities Owned</div>
          </div>
        </div>

        {/* KPI 2: Completed */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#64748B] mb-2">
            <span className="text-xs font-semibold text-emerald-700">Completed</span>
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-700 font-mono">{personalMetrics.completed}</div>
            <div className="text-[10px] text-[#64748B] mt-1">Finished Deliverables</div>
          </div>
        </div>

        {/* KPI 3: In Progress */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#64748B] mb-2">
            <span className="text-xs font-semibold text-blue-700">In Progress</span>
            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-blue-700 font-mono">{personalMetrics.inProgress}</div>
            <div className="text-[10px] text-[#64748B] mt-1">Active Tasks</div>
          </div>
        </div>

        {/* KPI 4: Not Started */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#64748B] mb-2">
            <span className="text-xs font-semibold text-[#64748B]">Not Started</span>
            <div className="p-1.5 rounded-lg bg-[#F4F6F9] text-[#64748B]">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-[#243247] font-mono">{personalMetrics.notStarted}</div>
            <div className="text-[10px] text-[#64748B] mt-1">Upcoming Schedule</div>
          </div>
        </div>

        {/* KPI 5: Overdue */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#64748B] mb-2">
            <span className={`text-xs font-semibold ${personalMetrics.overdue > 0 ? 'text-rose-700' : 'text-[#64748B]'}`}>Overdue</span>
            <div className={`p-1.5 rounded-lg ${personalMetrics.overdue > 0 ? 'bg-rose-50 text-rose-700' : 'bg-[#F4F6F9] text-[#64748B]'}`}>
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className={`text-2xl font-black font-mono ${personalMetrics.overdue > 0 ? 'text-rose-700' : 'text-[#243247]'}`}>{personalMetrics.overdue}</div>
            <div className="text-[10px] text-[#64748B] mt-1">Confirmed Overdue</div>
          </div>
        </div>

        {/* KPI 6: Supporting Tasks */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-[#64748B] mb-2">
            <span className="text-xs font-semibold text-indigo-700">Supporting</span>
            <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-black text-indigo-700 font-mono">{mySupportingTasks.length}</div>
            <div className="text-[10px] text-[#64748B] mt-1">Collaborative Tasks</div>
          </div>
        </div>

      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column (2 Cols): My Assigned Tasks Interactive Workspace */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-3">
              <div>
                <h3 className="font-bold text-sm text-[#102653] flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-[#D99A24]" />
                  My Assigned Activities ({myClassifiedTasks.length})
                </h3>
                <p className="text-[11px] text-[#64748B]">
                  As of {simulatedDate}
                </p>
              </div>
              <button
                onClick={() => onNavigate('tasks')}
                className="text-xs text-[#102653] hover:text-[#D99A24] font-semibold flex items-center gap-1 hover:underline cursor-pointer"
              >
                <span>View All {tasks.length} Project Tasks</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3 overflow-y-auto max-h-[600px] pr-1">
              {myClassifiedTasks.length > 0 ? (
                myClassifiedTasks.map(({ task, classification, effectiveProgress, hasRecordedProgress, statusBadgeColor, isDueToday, reason }) => {
                  const isOverdue = classification === 'Overdue';
                  const isDone = classification === 'Completed';
                  const isEditingProgress = editingProgressTaskId === task.id;
                  const isCommenting = commentingTaskId === task.id;

                  return (
                    <div 
                      key={task.id}
                      className={`p-3.5 rounded-xl border transition-all ${
                        isDone ? 'bg-[#F4F6F9] border-[#E2E8F0]' :
                        isOverdue ? 'bg-rose-50/70 border-rose-200' :
                        'bg-white hover:bg-[#EAF0F7]/50 border-[#E2E8F0]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div 
                          className="flex-1 min-w-0 cursor-pointer"
                          onClick={() => onSelectTask(task)}
                        >
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-mono text-xs font-bold text-[#102653]">
                              {task.id}
                            </span>
                            <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-amber-50 text-amber-800 border border-[#D99A24]/40 font-bold">
                              {task.milestoneId || 'M1'}
                            </span>
                            <span className={`text-[10px] px-2 py-0.2 rounded border font-bold ${statusBadgeColor}`}>
                              {classification}
                            </span>
                            {isDueToday && (
                              <span className="text-[10px] px-2 py-0.2 rounded font-bold bg-amber-50 text-amber-800 border border-[#D99A24]/40">
                                Due Today
                              </span>
                            )}
                            <span className={`text-[10px] px-2 py-0.2 rounded font-bold ${
                              task.priority === 'Critical' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                              task.priority === 'High' ? 'bg-amber-50 text-amber-800 border border-amber-200' : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}>
                              {task.priority}
                            </span>
                          </div>

                          <h4 className="font-semibold text-xs text-[#102653] hover:text-[#D99A24] transition-colors">
                            {task.name}
                          </h4>

                          <p className="text-[11px] text-[#64748B] line-clamp-2 mt-1">
                            {task.description}
                          </p>

                          <div className="flex flex-wrap items-center gap-3 text-[10px] text-[#64748B] mt-2 font-mono">
                            <span>Window: {task.startDate} → {task.dueDate}</span>
                            {hasRecordedProgress && effectiveProgress !== null && (
                              <span>
                                Recorded Progress: <strong className="text-[#102653]">{effectiveProgress}%</strong>
                              </span>
                            )}
                            <span>Effort: {task.effortHours || 40}h</span>
                            <span className="font-sans italic text-[#64748B]">{reason}</span>
                          </div>
                        </div>

                        {/* Explicit Progress Entry Controls */}
                        <div className="flex flex-col sm:items-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0]">
                          {isEditingProgress ? (
                            <div className="bg-[#EAF0F7] border border-[#D99A24] rounded-xl p-2.5 space-y-2 w-56">
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  placeholder="%"
                                  value={tempProgress}
                                  onChange={(e) => setTempProgress(e.target.value)}
                                  className="w-16 bg-white border border-[#CBD5E1] rounded px-1.5 py-1 text-xs text-[#102653] font-mono font-bold"
                                />
                                <span className="text-xs text-[#64748B]">%</span>
                                <input
                                  type="date"
                                  value={tempUpdateDate}
                                  onChange={(e) => setTempUpdateDate(e.target.value)}
                                  className="flex-1 bg-white border border-[#CBD5E1] rounded px-1.5 py-1 text-[10px] text-[#243247] font-mono"
                                />
                              </div>
                              <input
                                type="text"
                                placeholder="Progress note (optional)"
                                value={tempUpdateNote}
                                onChange={(e) => setTempUpdateNote(e.target.value)}
                                className="w-full bg-white border border-[#CBD5E1] rounded px-2 py-1 text-[11px] text-[#243247]"
                              />
                              <div className="flex items-center justify-end gap-1">
                                {hasRecordedProgress && (
                                  <button
                                    type="button"
                                    onClick={() => handleClearProgress(task.id)}
                                    className="px-2 py-1 rounded bg-white hover:bg-[#F4F6F9] border border-[#CBD5E1] text-[#243247] text-[10px] flex items-center gap-1"
                                    title="Clear back to Not Updated"
                                  >
                                    <RotateCcw className="w-2.5 h-2.5" />
                                    <span>Clear</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setEditingProgressTaskId(null)}
                                  className="p-1 rounded bg-white hover:bg-[#F4F6F9] border border-[#CBD5E1] text-[#64748B]"
                                  title="Cancel"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSaveProgress(task.id)}
                                  disabled={tempProgress.trim() === ''}
                                  className="px-2.5 py-1 rounded bg-[#D99A24] hover:bg-[#C2861B] disabled:opacity-40 text-white font-bold text-[10px] flex items-center gap-1"
                                  title="Save Progress"
                                >
                                  <Check className="w-3 h-3" />
                                  <span>Save</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProgressTaskId(task.id);
                                setTempProgress(hasRecordedProgress && effectiveProgress !== null ? String(effectiveProgress) : '');
                                setTempUpdateDate(simulatedDate);
                                setTempUpdateNote('');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-[#EAF0F7] hover:bg-[#DCE6F2] border border-[#CBD5E1] text-[11px] font-mono font-semibold text-[#102653] flex items-center gap-1.5 cursor-pointer"
                              title="Enter explicit progress percentage"
                            >
                              <span>
                                {hasRecordedProgress && effectiveProgress !== null ? `${effectiveProgress}%` : 'Update Progress'}
                              </span>
                              <Edit3 className="w-3 h-3 text-[#64748B]" />
                            </button>
                          )}

                          {/* Quick Add Comment button */}
                          <button
                            onClick={() => setCommentingTaskId(isCommenting ? null : task.id)}
                            className="text-[11px] text-[#64748B] hover:text-[#102653] flex items-center gap-1 mt-1 cursor-pointer"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>Comment ({task.comments?.length || 0})</span>
                          </button>
                        </div>
                      </div>

                      {/* Comment input box */}
                      {isCommenting && (
                        <div className="mt-3 pt-2.5 border-t border-[#E2E8F0]">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Post a progress note or blocker update..."
                              value={newCommentText}
                              onChange={(e) => setNewCommentText(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleAddComment(task.id);
                              }}
                              className="flex-1 bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1 text-xs text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                            />
                            <button
                              onClick={() => handleAddComment(task.id)}
                              className="px-3 py-1 bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold rounded-lg text-xs"
                            >
                              Post
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="py-12 text-center text-[#64748B] italic text-xs">
                  No activities are assigned to you at this moment.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (1 Col): Upcoming Deadlines & Relevant Milestones */}
        <div className="space-y-4">
          
          {/* Upcoming Deadlines Widget */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#D99A24]" />
                <h3 className="font-bold text-sm text-[#102653]">Upcoming Deadlines</h3>
              </div>
              <span className="text-[10px] font-mono text-[#64748B]">Next 25 Days</span>
            </div>

            <div className="space-y-2.5 overflow-y-auto max-h-[260px] pr-1">
              {personalMetrics.dueSoon.length > 0 ? (
                personalMetrics.dueSoon.map(({ task, effectiveProgress, isDueToday }) => (
                  <div 
                    key={task.id}
                    onClick={() => onSelectTask(task)}
                    className="p-2.5 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#E2E8F0] cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-mono font-bold text-[#102653]">{task.id}</span>
                      <span className={`font-mono text-[10px] ${isDueToday ? 'text-[#B07A14] font-bold' : 'text-[#64748B]'}`}>
                        {isDueToday ? 'Due Today' : `Due ${task.dueDate}`}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-[#243247] truncate">{task.name}</div>
                    <div className="w-full h-1.5 bg-[#E2E8F0] rounded-full mt-2 overflow-hidden">
                      <div className="h-full bg-[#D99A24] rounded-full" style={{ width: `${effectiveProgress ?? 0}%` }} />
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-[#64748B] text-xs italic">
                  No deliverables due in the next 25 days.
                </div>
              )}
            </div>
          </div>

          {/* Connected Milestones Widget */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-3">
              <div className="flex items-center gap-2">
                <Flag className="w-4 h-4 text-[#102653]" />
                <h3 className="font-bold text-sm text-[#102653]">Connected Milestones</h3>
              </div>
              <span className="text-[10px] font-mono text-[#64748B]">{relevantMilestones.length} Gates</span>
            </div>

            <div className="space-y-2.5 overflow-y-auto max-h-[260px] pr-1">
              {relevantMilestones.map((m) => {
                const isDone = m.status === 'Completed';
                const isOverdue = m.status === 'Overdue';
                return (
                  <div 
                    key={m.id}
                    className={`p-2.5 rounded-xl border ${
                      isDone ? 'bg-emerald-50/70 border-emerald-200' :
                      isOverdue ? 'bg-rose-50/70 border-rose-200' :
                      'bg-[#F4F6F9] border-[#E2E8F0]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <div className="flex items-center gap-1.5 font-bold">
                        <span className="font-mono text-[#D99A24]">{m.id}</span>
                        <span className="text-[#102653] truncate max-w-[150px]">{m.shortName}</span>
                      </div>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold ${
                        isDone ? 'bg-emerald-100 text-emerald-700' :
                        isOverdue ? 'bg-rose-100 text-rose-700' :
                        m.status === 'In Progress' ? 'bg-blue-100 text-blue-700' :
                        'bg-white text-[#64748B] border border-[#E2E8F0]'
                      }`}>
                        {m.status}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#64748B] line-clamp-1">{m.name}</p>
                    <div className="flex items-center justify-between text-[10px] text-[#64748B] mt-1.5 font-mono">
                      <span>Target: {m.endDate}</span>
                      <span className="text-[#102653] font-semibold">
                        {m.completedTasks}/{m.totalTasks} Completed
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 mt-3 border-t border-[#E2E8F0] text-right">
              <button
                onClick={() => onNavigate('milestones')}
                className="text-xs text-[#102653] hover:text-[#D99A24] font-semibold inline-flex items-center gap-1 hover:underline cursor-pointer"
              >
                <span>View Full Roadmap</span>
                <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
