import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  User, 
  Layers, 
  AlertTriangle, 
  CheckCircle2, 
  Trash2, 
  Edit3, 
  Send, 
  GitBranch, 
  Flag,
  MessageSquare,
  Users,
  ShieldCheck,
  History as HistoryIcon,
  Save,
  RotateCcw,
  Lock
} from 'lucide-react';
import { Task, TaskStatus } from '../../types';
import { useProject } from '../../context/ProjectContext';

interface TaskDrawerProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (task: Task) => void;
}

export const TaskDrawer: React.FC<TaskDrawerProps> = ({
  task,
  isOpen,
  onClose,
  onEdit,
}) => {
  const { 
    updateTask, 
    recordTaskProgress,
    canEditTaskProgress,
    deleteTask, 
    addTaskComment, 
    reassignTask, 
    teamMembers, 
    tasks, 
    currentRole, 
    currentUser, 
    simulatedDate,
    dynamicMetrics,
  } = useProject();

  const [commentInput, setCommentInput] = useState('');
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const ct = task ? dynamicMetrics.classifiedTasks.find(c => c.task.id === task.id) : undefined;
  const recordedPct = ct?.hasRecordedProgress && ct.effectiveProgress !== null ? ct.effectiveProgress : null;

  const [draftProgress, setDraftProgress] = useState<string>(recordedPct !== null ? String(recordedPct) : '');
  const [draftStatus, setDraftStatus] = useState<TaskStatus>('In Progress');
  const [draftUpdateDate, setDraftUpdateDate] = useState<string>(simulatedDate);
  const [draftNotes, setDraftNotes] = useState<string>('');
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!task) return;
    const currentCt = dynamicMetrics.classifiedTasks.find(c => c.task.id === task.id);
    const pct =
      currentCt?.hasRecordedProgress && currentCt.effectiveProgress !== null
        ? currentCt.effectiveProgress
        : null;
    setDraftProgress(pct !== null ? String(pct) : '');
    setDraftStatus(task.status === 'Not Updated' ? 'In Progress' : task.status);
    setDraftUpdateDate(simulatedDate);
    setDraftNotes('');
    setSaveFeedback(null);
  }, [task?.id, simulatedDate, ct?.effectiveProgress, ct?.hasRecordedProgress]);

  if (!isOpen || !task) return null;

  // Resolve date-driven classification as of simulatedDate
  const isOverdue = ct ? ct.classification === 'Overdue' : false;
  const hasFutureHistory = !!task.history && task.history.some(h => h.date > simulatedDate);
  const canEditProgress = canEditTaskProgress(task);
  const assignedMember = teamMembers.find(m => m.name === task.assignedTo);

  // Resolve dependencies
  const dependencyTasks = (task.dependencies || []).map(depId => {
    return tasks.find(t => t.id === depId);
  }).filter(Boolean) as Task[];

  const parsedDraftNumber = draftProgress.trim() === '' ? null : Number(draftProgress);
  const isDraftValid =
    parsedDraftNumber !== null &&
    !Number.isNaN(parsedDraftNumber) &&
    parsedDraftNumber >= 0 &&
    parsedDraftNumber <= 100;

  const handleSaveExplicitProgress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditProgress || !isDraftValid || parsedDraftNumber === null) return;

    const ok = recordTaskProgress(task.id, {
      progress: parsedDraftNumber,
      updateDate: draftUpdateDate || simulatedDate,
      notes: draftNotes,
      status: draftStatus,
    });
    if (ok) {
      setSaveFeedback(`Saved ${Math.round(parsedDraftNumber)}% as of ${draftUpdateDate || simulatedDate}.`);
      setDraftNotes('');
    }
  };

  const handleMarkNotStarted = () => {
    if (!canEditProgress) return;
    const ok = recordTaskProgress(task.id, {
      progress: 0,
      status: 'Not Started',
      updateDate: draftUpdateDate || simulatedDate,
      notes: draftNotes.trim() || 'Confirmed Not Started (0%)',
    });
    if (ok) {
      setDraftProgress('0');
      setDraftStatus('Not Started');
      setSaveFeedback(`Recorded Not Started (0%) as of ${draftUpdateDate || simulatedDate}.`);
      setDraftNotes('');
    }
  };

  const handleClearProgress = () => {
    if (!canEditProgress) return;
    const ok = recordTaskProgress(task.id, {
      progress: null,
      clearProgress: true,
      updateDate: draftUpdateDate || simulatedDate,
      notes: draftNotes.trim() || 'Cleared progress to Not Updated',
    });
    if (ok) {
      setDraftProgress('');
      setSaveFeedback('Cleared progress back to Not Updated.');
      setDraftNotes('');
    }
  };

  const handleToggleSupportingMember = (memberName: string) => {
    const current = task.supportingMembers || [];
    const updated = current.includes(memberName)
      ? current.filter(m => m !== memberName)
      : [...current, memberName];
    updateTask(task.id, { supportingMembers: updated });
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    addTaskComment(task.id, commentInput);
    setCommentInput('');
  };

  const handleDelete = () => {
    if (deleteTask(task.id)) {
      setShowConfirmDelete(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-xl bg-white border-l border-[#E2E8F0] h-full flex flex-col shadow-2xl text-[#243247]">
        
        {/* Drawer Header */}
        <div className="p-5 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-start justify-between gap-4">
          <div className="space-y-1.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#102653] text-[#D99A24]">
                {task.id}
              </span>
              <span className="text-[11px] font-mono text-[#64748B]">
                WBS {task.wbsId}
              </span>
              <span className="text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">
                {task.milestoneId || 'M1'}
              </span>
              {task.isMilestone && (
                <span className="text-[10px] bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                  <Flag className="w-3 h-3" /> Milestone Gate
                </span>
              )}
              {ct && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${ct.statusBadgeColor}`}>
                  {ct.classification} ({simulatedDate})
                </span>
              )}
              {isOverdue && (
                <span className="text-[10px] bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Overdue
                </span>
              )}
            </div>

            <h2 className="text-lg font-bold text-[#102653] leading-snug">
              {task.name}
            </h2>
            <div className="text-xs text-[#B07A14] font-semibold">
              {task.milestone || `Milestone ${task.milestoneId || 'M1'}`}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onEdit(task)}
              className="p-2 rounded-lg bg-white hover:bg-[#F4F6F9] border border-[#E2E8F0] text-[#243247] hover:text-[#102653] transition-colors"
              title="Full Edit"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            {currentRole === 'project_manager' && (
              <button
                onClick={() => setShowConfirmDelete(true)}
                className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors border border-rose-200"
                title="Delete Activity (PM Only)"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs bg-[#F4F6F9]/40">
          
          {/* Explicit Progress & Status Recording Box */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="font-semibold text-[#102653] block">Recorded Actual Progress</span>
                <span className="text-[10px] text-[#64748B]">
                  Evaluated as of <span className="font-mono text-[#243247]">{simulatedDate}</span>
                </span>
              </div>
              {ct?.hasRecordedProgress && ct.effectiveProgress !== null ? (
                <span className="font-mono text-base font-extrabold text-[#102653]">
                  {ct.effectiveProgress}%
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded font-semibold text-[11px] border bg-slate-100 text-slate-700 border-slate-200">
                  Not Recorded
                </span>
              )}
            </div>

            {ct?.hasRecordedProgress ? (
              <div className="p-2.5 rounded-lg bg-[#EAF0F7]/70 border border-[#E2E8F0] text-[11px] space-y-1">
                <div className="flex items-center justify-between text-[#243247]">
                  <span>Updated on <strong className="font-mono text-[#102653]">{ct.lastUpdatedDate || simulatedDate}</strong></span>
                  {ct.lastUpdatedBy && <span>By <strong className="text-[#102653]">{ct.lastUpdatedBy}</strong></span>}
                </div>
                {ct.lastUpdateNote && (
                  <div className="text-[#64748B] italic">{ct.lastUpdateNote}</div>
                )}
              </div>
            ) : (
              <div className="p-2.5 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] text-[11px] text-[#64748B]">
                {hasFutureHistory
                  ? `No progress update recorded on or before ${simulatedDate}.`
                  : 'No progress percentage recorded.'}
              </div>
            )}

            {task.documentStatus && (
              <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-[11px]">
                <span className="text-[#64748B]">Schedule Document Status:</span>
                <span className={`px-2 py-0.5 rounded font-mono font-semibold border ${
                  task.documentStatus === 'Accepted'
                    ? 'bg-purple-50 text-purple-700 border-purple-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  {task.documentStatus}
                </span>
              </div>
            )}

            {canEditProgress ? (
              <form onSubmit={handleSaveExplicitProgress} className="pt-2 border-t border-[#E2E8F0] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[10px] text-[#64748B] font-semibold uppercase block mb-1">
                      Progress % (0 – 100)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        placeholder="Enter %"
                        value={draftProgress}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setDraftProgress(raw);
                          const num = Number(raw);
                          if (raw !== '' && !Number.isNaN(num)) {
                            if (num >= 100) setDraftStatus('Completed');
                            else if (num > 0 && draftStatus === 'Not Started') setDraftStatus('In Progress');
                            else if (num === 0) setDraftStatus('Not Started');
                          }
                        }}
                        className="w-24 bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[#102653] font-mono font-bold text-xs focus:outline-none focus:border-[#D99A24] focus:bg-white"
                      />
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={isDraftValid && parsedDraftNumber !== null ? parsedDraftNumber : 0}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setDraftProgress(String(val));
                          if (val === 100) setDraftStatus('Completed');
                          else if (val > 0 && draftStatus === 'Not Started') setDraftStatus('In Progress');
                          else if (val === 0) setDraftStatus('Not Started');
                        }}
                        className="flex-1 accent-[#D99A24] cursor-pointer"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-[#64748B] font-semibold uppercase block mb-1">
                      Execution Status
                    </label>
                    <select
                      value={draftStatus}
                      onChange={(e) => {
                        const s = e.target.value as TaskStatus;
                        setDraftStatus(s);
                        if (s === 'Completed') setDraftProgress('100');
                        if (s === 'Not Started' && draftProgress === '') setDraftProgress('0');
                      }}
                      className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[#102653] font-medium focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Completed">Completed</option>
                      <option value="On Hold">On Hold</option>
                      <option value="Delayed">Delayed</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[10px] text-[#64748B] font-semibold uppercase block mb-1">
                      Update Date
                    </label>
                    <input
                      type="date"
                      value={draftUpdateDate}
                      onChange={(e) => setDraftUpdateDate(e.target.value)}
                      className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[#102653] font-mono text-xs focus:outline-none focus:border-[#D99A24] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-[#64748B] font-semibold uppercase block mb-1">
                      Progress Notes (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Deliverable or status note..."
                      value={draftNotes}
                      onChange={(e) => setDraftNotes(e.target.value)}
                      className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[#243247] placeholder-[#64748B] text-xs focus:outline-none focus:border-[#D99A24] focus:bg-white"
                    />
                  </div>
                </div>

                {saveFeedback && (
                  <div className="text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                    {saveFeedback}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleMarkNotStarted}
                      className="px-2.5 py-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#E2E8F0] text-[#243247] text-[11px] font-medium cursor-pointer"
                    >
                      Confirm 0%
                    </button>
                    {(ct?.hasRecordedProgress || task.progress !== null) && (
                      <button
                        type="button"
                        onClick={handleClearProgress}
                        className="px-2.5 py-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#E2E8F0] text-[#243247] text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={!isDraftValid}
                    className="px-3.5 py-1.5 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] disabled:opacity-40 text-[#102653] font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Progress Update</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="pt-2 border-t border-[#E2E8F0] flex items-center gap-2 text-[11px] text-[#64748B]">
                <Lock className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                <span>Only the Project Manager or assigned/supporting team member can update task progress.</span>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-[#64748B] mb-1.5">
              Description & Objectives
            </h4>
            <div className="bg-white p-3 rounded-xl border border-[#E2E8F0] text-[#243247] leading-relaxed shadow-xs">
              {task.description || 'No description provided.'}
            </div>
          </div>

          {/* Assigned Owner & Primary Lead Responsibility */}
          <div className="bg-white p-3.5 rounded-xl border border-[#E2E8F0] space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#64748B] uppercase tracking-wider font-semibold">
                Assigned Task Owner (6 Official Members)
              </span>
              <span className="text-[10px] text-[#B07A14] font-semibold">Official MASAR Schedule</span>
            </div>

            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full ${assignedMember?.avatarColor || 'bg-slate-600'} text-white text-xs font-bold flex items-center justify-center shrink-0`}>
                {assignedMember?.initials || '??'}
              </div>
              <div className="flex-1 min-w-0">
                <select
                  value={task.assignedTo}
                  onChange={(e) => reassignTask(task.id, e.target.value)}
                  disabled={currentRole !== 'project_manager'}
                  className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1 text-[#102653] font-semibold text-xs disabled:opacity-90"
                >
                  {teamMembers.map(m => (
                    <option key={m.id} value={m.name}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <div className="text-[10px] text-[#64748B] mt-1 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[#D99A24] shrink-0" />
                  <span>Primary Lead Role: <strong className="text-[#243247]">{assignedMember?.role}</strong></span>
                </div>
              </div>
            </div>
          </div>

          {/* Supporting Team Members */}
          <div className="bg-white p-3.5 rounded-xl border border-[#E2E8F0] space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#64748B] uppercase tracking-wider font-semibold flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-600" />
                Supporting Team Members
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {teamMembers
                .filter(m => m.name !== task.assignedTo)
                .map(m => {
                  const isSupporting = (task.supportingMembers || []).includes(m.name);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      disabled={currentRole !== 'project_manager'}
                      onClick={() => handleToggleSupportingMember(m.name)}
                      className={`text-left p-1.5 rounded-lg text-[11px] flex items-center gap-2 transition-all border ${
                        isSupporting 
                          ? 'bg-blue-50 text-blue-800 border-blue-200 font-semibold' 
                          : 'bg-[#F4F6F9] text-[#64748B] border-[#E2E8F0] hover:text-[#102653]'
                      } ${currentRole !== 'project_manager' ? 'cursor-default' : 'cursor-pointer'}`}
                    >
                      <div className={`w-4 h-4 rounded-full ${m.avatarColor} text-white text-[8px] font-bold flex items-center justify-center shrink-0`}>
                        {m.initials}
                      </div>
                      <span className="truncate">{m.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Priority & Effort Hours */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white p-3 rounded-xl border border-[#E2E8F0] shadow-xs">
              <span className="text-[10px] text-[#64748B] uppercase tracking-wider font-semibold block mb-1">
                Priority Level
              </span>
              <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold border ${
                task.priority === 'Critical' 
                  ? 'bg-rose-50 text-rose-700 border-rose-200' 
                  : task.priority === 'High' 
                    ? 'bg-amber-50 text-amber-800 border-amber-200' 
                    : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}>
                {task.priority} Priority
              </span>
            </div>

            <div className="bg-white p-3 rounded-xl border border-[#E2E8F0] shadow-xs">
              <span className="text-[10px] text-[#64748B] uppercase tracking-wider font-semibold block mb-1">
                Effort Hours
              </span>
              <div className="font-mono text-xs font-bold text-[#102653]">
                {task.effortHours || 40}h planned
              </div>
              <div className="text-[10px] text-[#64748B] mt-0.5">
                Logged: {task.actualHours || 0}h
              </div>
            </div>
          </div>

          {/* Planned vs Actual Schedule Window */}
          <div className="bg-white p-3.5 rounded-xl border border-[#E2E8F0] space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-[#64748B] uppercase tracking-wider font-semibold block">
                Schedule & Actual Execution Tracking
              </span>
              <span className="text-[10px] text-[#64748B] font-mono">
                Last Updated: {task.lastUpdatedDate || task.updatedAt?.slice(0, 10) || 'Baseline'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-[#EAF0F7]/70 border border-[#E2E8F0] space-y-1">
                <span className="text-[10px] text-blue-700 font-semibold block">Planned Schedule Baseline</span>
                <div className="font-mono text-[#102653] text-xs">
                  Start: {task.startDate}
                </div>
                <div className="font-mono text-[#102653] text-xs">
                  Finish: {task.dueDate}
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] space-y-1">
                <span className="text-[10px] text-[#B07A14] font-semibold block">Actual Progress Dates</span>
                <div className="font-mono text-xs">
                  <span className="text-[#64748B]">Started: </span>
                  <span className={task.actualStartDate ? 'text-[#102653] font-semibold' : 'text-[#64748B] italic'}>
                    {task.actualStartDate || 'Not recorded'}
                  </span>
                </div>
                <div className="font-mono text-xs">
                  <span className="text-[#64748B]">Completed: </span>
                  <span className={task.actualFinishDate ? 'text-emerald-700 font-bold' : 'text-[#64748B] italic'}>
                    {task.actualFinishDate || 'Pending'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actual Date Setter for Authorized User / PM */}
            {canEditProgress && (
              <div className="pt-2 border-t border-[#E2E8F0] grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[10px] text-[#64748B] block mb-0.5">Set Actual Start:</label>
                  <input 
                    type="date"
                    value={task.actualStartDate || ''}
                    onChange={(e) => updateTask(task.id, { actualStartDate: e.target.value || undefined })}
                    className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded px-2 py-1 text-[#102653] text-[11px] font-mono focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#64748B] block mb-0.5">Set Actual Finish:</label>
                  <input 
                    type="date"
                    value={task.actualFinishDate || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val) {
                        recordTaskProgress(task.id, {
                          progress: 100,
                          updateDate: val,
                          notes: 'Completed on actual finish date',
                          status: 'Completed',
                        });
                      } else {
                        updateTask(task.id, { actualFinishDate: undefined });
                      }
                    }}
                    className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded px-2 py-1 text-[#102653] text-[11px] font-mono focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Historical Status & Audit Log */}
          <div>
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-[#64748B] mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <HistoryIcon className="w-3.5 h-3.5 text-[#D99A24]" />
                Historical Progress Snapshots ({task.history?.length || 0})
              </span>
              <span className="text-[10px] text-[#64748B] font-normal">Immutable Audit</span>
            </h4>

            {task.history && task.history.length > 0 ? (
              <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                {task.history.map((hist) => (
                  <div key={hist.id} className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] text-xs shadow-xs">
                    <div className="flex items-center justify-between text-[10px] mb-1">
                      <span className="font-mono text-[#B07A14] font-semibold">{hist.date}</span>
                      <span className="font-semibold text-[#102653]">{hist.updatedBy}</span>
                      <span className={`px-1.5 py-0.2 rounded font-bold font-mono border ${
                        hist.progress !== null ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {hist.progress !== null ? `${hist.progress}%` : 'Not Updated'}
                      </span>
                    </div>
                    <p className="text-[#243247] text-[11px]">{hist.notes || `Status: ${hist.status}`}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-2.5 rounded-lg bg-white border border-[#E2E8F0] text-[#64748B] italic text-[11px]">
                No historical snapshots recorded.
              </div>
            )}
          </div>

          {/* Dependencies / Predecessors */}
          <div>
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-[#64748B] mb-1.5 flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5 text-[#D99A24]" />
              Predecessor Dependencies ({task.dependencies?.length || 0})
            </h4>
            {dependencyTasks.length > 0 ? (
              <div className="space-y-1.5">
                {dependencyTasks.map(dep => {
                  const depCt = dynamicMetrics.classifiedTasks.find(c => c.task.id === dep.id);
                  const depStatus = depCt?.classification || 'Not Started';
                  return (
                    <div 
                      key={dep.id}
                      className="p-2.5 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-between shadow-xs"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="font-mono text-[#102653] font-bold">{dep.id}</span>
                        <span className="truncate text-[#243247]">{dep.name}</span>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium shrink-0 ml-2 ${
                        depCt?.statusBadgeColor || 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {depStatus}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-2.5 rounded-lg bg-white border border-[#E2E8F0] text-[#64748B] italic text-xs">
                No dependencies defined. Activity can start independently.
              </div>
            )}
          </div>

          {/* Notes */}
          {task.notes && (
            <div>
              <h4 className="text-[11px] uppercase tracking-wider font-bold text-[#64748B] mb-1.5">
                Executive Notes
              </h4>
              <div className="p-3 rounded-xl bg-amber-50 border border-[#D99A24]/40 text-amber-900 text-xs leading-relaxed">
                {task.notes}
              </div>
            </div>
          )}

          {/* Comments & Collaboration Stream */}
          <div>
            <h4 className="text-[11px] uppercase tracking-wider font-bold text-[#64748B] mb-2 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
              Team Comments & Status Updates ({task.comments?.length || 0})
            </h4>

            <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
              {(task.comments && task.comments.length > 0) ? (
                task.comments.map(c => (
                  <div key={c.id} className="p-2.5 rounded-xl bg-white border border-[#E2E8F0] shadow-xs">
                    <div className="flex items-center justify-between text-[10px] text-[#64748B] mb-1">
                      <span className="font-semibold text-[#102653]">{c.author}</span>
                      <span>{c.timestamp}</span>
                    </div>
                    <p className="text-[#243247] text-xs">{c.text}</p>
                  </div>
                ))
              ) : (
                <div className="text-[#64748B] italic text-[11px] p-2 bg-white border border-[#E2E8F0] rounded-lg">
                  No comments yet. Post an update below.
                </div>
              )}
            </div>

            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                placeholder={`Post a comment as ${currentUser.name}...`}
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                className="flex-1 bg-white border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#243247] placeholder-[#64748B] focus:outline-none focus:border-[#D99A24] text-xs"
              />
              <button
                type="submit"
                disabled={!commentInput.trim()}
                className="px-3 py-2 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-[#102653] font-bold disabled:opacity-40 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

        </div>

        {/* Delete Confirmation Modal */}
        {showConfirmDelete && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
            <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-sm w-full p-5 text-[#243247] shadow-2xl">
              <div className="flex items-center gap-2 text-rose-700 mb-2">
                <Trash2 className="w-5 h-5" />
                <h3 className="font-bold text-base">Delete Activity {task.id}?</h3>
              </div>
              <p className="text-xs text-[#64748B] mb-4">
                Are you sure you want to delete <strong className="text-[#102653]">{task.name}</strong>? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-2 text-xs">
                <button
                  onClick={() => setShowConfirmDelete(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-[#243247] hover:bg-[#F4F6F9]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
