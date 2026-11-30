import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle, Flag, Calendar, Clock, User, FileText, CheckCircle2, Users } from 'lucide-react';
import { Task, TaskPriority, TaskStatus, MilestoneId } from '../../types';
import { useProject } from '../../context/ProjectContext';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskToEdit?: Task | null;
}

const MILESTONES: { id: MilestoneId; name: string }[] = [
  { id: 'M1', name: 'M1 – Project Initiation, Stakeholders & Partnerships' },
  { id: 'M2', name: 'M2 – Planning & Design' },
  { id: 'M3', name: 'M3 – Platform Development' },
  { id: 'M4', name: 'M4 – Integration & Partner Activation' },
  { id: 'M5', name: 'M5 – Testing & Pilot Preparation' },
  { id: 'M6', name: 'M6 – MASAR Pilot Launch' },
  { id: 'M7', name: 'M7 – Pilot Monitoring & Operation' },
  { id: 'M8', name: 'M8 – Pilot Evaluation' },
  { id: 'M9', name: 'M9 – Project Closure' },
];

const STATUSES: TaskStatus[] = [
  'Not Updated',
  'Not Started',
  'In Progress',
  'Under Review',
  'Completed',
  'On Hold',
  'Delayed',
];

const PRIORITIES: TaskPriority[] = ['Critical', 'High', 'Medium', 'Low'];

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  taskToEdit,
}) => {
  const { teamMembers, tasks, addTask, updateTask, currentRole, simulatedDate } = useProject();

  const [wbsId, setWbsId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [milestoneId, setMilestoneId] = useState<MilestoneId>('M3');
  const [assignedTo, setAssignedTo] = useState(teamMembers[0]?.name || 'Aya Ashraf');
  const [supportingMembers, setSupportingMembers] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('2027-01-01');
  const [dueDate, setDueDate] = useState('2027-01-15');
  const [actualStartDate, setActualStartDate] = useState('');
  const [actualFinishDate, setActualFinishDate] = useState('');
  const [selectedDependencies, setSelectedDependencies] = useState<string[]>([]);
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [recordExplicitProgress, setRecordExplicitProgress] = useState(false);
  const [status, setStatus] = useState<TaskStatus>('Not Updated');
  const [progress, setProgress] = useState<number>(0);
  const [updateDate, setUpdateDate] = useState<string>(simulatedDate);
  const [effortHours, setEffortHours] = useState(40);
  const [actualHours, setActualHours] = useState(0);
  const [isMilestone, setIsMilestone] = useState(false);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (taskToEdit) {
      const hasRecorded =
        taskToEdit.progress !== null &&
        taskToEdit.progress !== undefined &&
        taskToEdit.status !== 'Not Updated';
      setWbsId(taskToEdit.wbsId || '');
      setName(taskToEdit.name);
      setDescription(taskToEdit.description || '');
      setMilestoneId(taskToEdit.milestoneId || 'M3');
      setAssignedTo(taskToEdit.assignedTo);
      setSupportingMembers(taskToEdit.supportingMembers || []);
      setStartDate(taskToEdit.startDate);
      setDueDate(taskToEdit.dueDate);
      setActualStartDate(taskToEdit.actualStartDate || '');
      setActualFinishDate(taskToEdit.actualFinishDate || '');
      setSelectedDependencies(taskToEdit.dependencies || []);
      setPriority(taskToEdit.priority);
      setRecordExplicitProgress(hasRecorded);
      setStatus(hasRecorded ? taskToEdit.status : 'Not Updated');
      setProgress(hasRecorded && taskToEdit.progress !== null ? taskToEdit.progress : 0);
      setUpdateDate(taskToEdit.lastUpdatedDate || simulatedDate);
      setEffortHours(taskToEdit.effortHours || 40);
      setActualHours(taskToEdit.actualHours || 0);
      setIsMilestone(!!taskToEdit.isMilestone);
      setNotes(taskToEdit.notes || '');
    } else {
      setWbsId('3.13');
      setName('');
      setDescription('');
      setMilestoneId('M3');
      setAssignedTo(teamMembers[0]?.name || 'Aya Ashraf');
      setSupportingMembers([]);
      setStartDate('2027-07-01');
      setDueDate('2027-07-20');
      setActualStartDate('');
      setActualFinishDate('');
      setSelectedDependencies([]);
      setPriority('Medium');
      setRecordExplicitProgress(false);
      setStatus('Not Updated');
      setProgress(0);
      setUpdateDate(simulatedDate);
      setEffortHours(40);
      setActualHours(0);
      setIsMilestone(false);
      setNotes('');
    }
    setError('');
  }, [taskToEdit, isOpen, teamMembers, simulatedDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Activity name is required.');
      return;
    }
    if (dueDate < startDate) {
      setError('Due date cannot be earlier than start date.');
      return;
    }

    const milestoneObj = MILESTONES.find(m => m.id === milestoneId);
    const milestoneName = milestoneObj ? milestoneObj.name : 'M3 – Platform Development';

    const effectiveStatus: TaskStatus = recordExplicitProgress
      ? status === 'Not Updated'
        ? progress === 100
          ? 'Completed'
          : progress === 0
            ? 'Not Started'
            : 'In Progress'
        : status
      : 'Not Updated';
    const effectiveProgress: number | null = recordExplicitProgress ? Number(progress) : null;

    if (taskToEdit) {
      const hadRecorded =
        taskToEdit.progress !== null &&
        taskToEdit.progress !== undefined &&
        taskToEdit.status !== 'Not Updated';
      const progressChanged =
        hadRecorded !== recordExplicitProgress ||
        taskToEdit.progress !== effectiveProgress ||
        taskToEdit.status !== effectiveStatus;

      const baseUpdates: Partial<Task> = {
        wbsId,
        name: name.trim(),
        description: description.trim(),
        milestoneId,
        milestone: milestoneName,
        assignedTo,
        supportingMembers,
        startDate,
        dueDate,
        actualStartDate: actualStartDate ? actualStartDate : undefined,
        actualFinishDate: actualFinishDate ? actualFinishDate : undefined,
        dependencies: selectedDependencies,
        priority,
        effortHours: Number(effortHours),
        actualHours: Number(actualHours),
        isMilestone,
        notes: notes.trim(),
      };

      if (progressChanged) {
        baseUpdates.status = effectiveStatus;
        baseUpdates.progress = effectiveProgress;
        baseUpdates.lastUpdatedDate = updateDate || simulatedDate;
      }

      updateTask(taskToEdit.id, baseUpdates);
    } else {
      if (currentRole !== 'project_manager') {
        setError('Access denied: Only the Project Manager can create new project activities.');
        return;
      }
      addTask({
        wbsId: wbsId.trim() || '3.13',
        name: name.trim(),
        description: description.trim(),
        milestoneId,
        milestone: milestoneName,
        assignedTo,
        supportingMembers,
        startDate,
        dueDate,
        actualStartDate: actualStartDate ? actualStartDate : undefined,
        actualFinishDate: actualFinishDate ? actualFinishDate : undefined,
        dependencies: selectedDependencies,
        priority,
        status: effectiveStatus,
        progress: effectiveProgress,
        lastUpdatedDate: recordExplicitProgress ? updateDate || simulatedDate : undefined,
        effortHours: Number(effortHours),
        actualHours: Number(actualHours),
        isMilestone,
        notes: notes.trim(),
      });
    }

    onClose();
  };

  const toggleDependency = (depId: string) => {
    if (selectedDependencies.includes(depId)) {
      setSelectedDependencies(selectedDependencies.filter(d => d !== depId));
    } else {
      setSelectedDependencies([...selectedDependencies, depId]);
    }
  };

  const toggleSupportingMember = (memberName: string) => {
    if (currentRole !== 'project_manager') return;
    if (supportingMembers.includes(memberName)) {
      setSupportingMembers(supportingMembers.filter(m => m !== memberName));
    } else {
      setSupportingMembers([...supportingMembers, memberName]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-2xl w-full shadow-2xl text-[#243247] my-8 overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#102653] text-[#D99A24] flex items-center justify-center font-bold text-xs font-mono">
              {taskToEdit ? taskToEdit.id : 'NEW'}
            </div>
            <div>
              <h3 className="font-bold text-base text-[#102653]">
                {taskToEdit ? `Edit Task: ${taskToEdit.id}` : 'Create New MASAR Activity'}
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Ain Shams University Pilot Schedule (2027) • 9 Milestones
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Row 1: Name & WBS */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3">
              <label className="block text-[#243247] font-medium mb-1">
                Activity / Task Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Implement Ain Shams University SSO & SIS API Adapter"
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#243247] placeholder-[#64748B] focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
              />
            </div>
            <div>
              <label className="block text-[#243247] font-medium mb-1">
                WBS ID
              </label>
              <input
                type="text"
                value={wbsId}
                onChange={(e) => setWbsId(e.target.value)}
                placeholder="e.g. 3.1"
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] font-mono focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
              />
            </div>
          </div>

          {/* Row 2: Milestone Selection (M1 to M9) */}
          <div>
            <label className="block text-[#243247] font-medium mb-1 flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5 text-[#D99A24]" />
              Project Milestone (M1 – M9) *
            </label>
            <select
              value={milestoneId}
              onChange={(e) => setMilestoneId(e.target.value as MilestoneId)}
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] font-semibold focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
            >
              {MILESTONES.map(m => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Row 3: Assigned Owner & Primary Area */}
          <div className="bg-[#F4F6F9] p-3.5 rounded-xl border border-[#E2E8F0] space-y-2">
            <label className="block text-[#243247] font-medium flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#D99A24]" />
                Assigned Task Owner *
              </span>
            </label>
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              disabled={currentRole !== 'project_manager'}
              className="w-full bg-white border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] focus:outline-none focus:border-[#D99A24] text-xs font-semibold disabled:opacity-80 disabled:cursor-not-allowed"
            >
              {teamMembers.map(m => (
                <option key={m.id} value={m.name}>
                  {m.name} — {m.role}
                </option>
              ))}
            </select>
            {currentRole !== 'project_manager' && (
              <span className="text-[10px] text-amber-800 block">
                * Only the Project Manager can change or reassign activity ownership.
              </span>
            )}
          </div>

          {/* Row 4: Supporting Team Members */}
          <div>
            <label className="block text-[#243247] font-medium mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-600" />
                Supporting Team Members ({supportingMembers.length} selected)
              </span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 bg-[#F4F6F9] p-2.5 rounded-xl border border-[#E2E8F0]">
              {teamMembers
                .filter(m => m.name !== assignedTo)
                .map(m => {
                  const isChecked = supportingMembers.includes(m.name);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleSupportingMember(m.name)}
                      className={`text-left p-1.5 rounded-lg text-[11px] flex items-center gap-2 transition-all border ${
                        isChecked 
                          ? 'bg-blue-50 text-blue-800 border-blue-200 font-semibold' 
                          : 'bg-white text-[#243247] border-[#E2E8F0] hover:bg-[#EAF0F7]'
                      }`}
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

          {/* Row 5: Description */}
          <div>
            <label className="block text-[#243247] font-medium mb-1 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-[#64748B]" />
              Activity Description & Deliverable Scope
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide technical or operational details for this activity..."
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg p-2.5 text-[#243247] placeholder-[#64748B] focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs leading-relaxed"
            />
          </div>

          {/* Row 6: Dates & Effort */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#EAF0F7]/70 p-3 rounded-xl border border-[#E2E8F0]">
            <div>
              <label className="block text-[#64748B] text-[11px] font-medium mb-1">Start Date</label>
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[#102653] font-mono text-xs focus:outline-none focus:border-[#D99A24]"
              />
            </div>
            <div>
              <label className="block text-[#64748B] text-[11px] font-medium mb-1">Due Date</label>
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-white border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[#102653] font-mono text-xs focus:outline-none focus:border-[#D99A24]"
              />
            </div>
            <div>
              <label className="block text-[#64748B] text-[11px] font-medium mb-1">Planned Effort (Hrs)</label>
              <input
                type="number"
                min="1"
                max="400"
                value={effortHours}
                onChange={(e) => setEffortHours(Number(e.target.value))}
                className="w-full bg-white border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[#102653] font-mono text-xs focus:outline-none focus:border-[#D99A24]"
              />
            </div>
            <div>
              <label className="block text-[#64748B] text-[11px] font-medium mb-1">Actual Hours Logged</label>
              <input
                type="number"
                min="0"
                max="400"
                value={actualHours}
                onChange={(e) => setActualHours(Number(e.target.value))}
                className="w-full bg-white border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[#102653] font-mono text-xs focus:outline-none focus:border-[#D99A24]"
              />
            </div>
          </div>

          {/* Actual Execution Tracking Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F4F6F9] p-3 rounded-xl border border-[#E2E8F0]">
            <div>
              <label className="block text-[#243247] text-[11px] font-medium mb-1">
                Actual Start Date (Work Commenced)
              </label>
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={actualStartDate}
                onChange={(e) => setActualStartDate(e.target.value)}
                className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[#102653] font-mono text-xs focus:outline-none focus:border-[#D99A24]"
              />
            </div>
            <div>
              <label className="block text-[#243247] text-[11px] font-medium mb-1">
                Actual Completion Date (Finish)
              </label>
              <input
                type="date"
                min="2027-01-01"
                max="2027-12-31"
                value={actualFinishDate}
                onChange={(e) => {
                  setActualFinishDate(e.target.value);
                  if (e.target.value) {
                    setRecordExplicitProgress(true);
                    setStatus('Completed');
                    setProgress(100);
                    setUpdateDate(e.target.value);
                  }
                }}
                className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-emerald-700 font-mono text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Row 7: Priority & Optional Explicit Progress */}
          <div className="bg-[#F4F6F9] p-3.5 rounded-xl border border-[#E2E8F0] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
              <div>
                <label className="block text-[#243247] font-medium mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full bg-white border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] focus:outline-none focus:border-[#D99A24] text-xs"
                >
                  {PRIORITIES.map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2 cursor-pointer select-none pt-4">
                <input
                  type="checkbox"
                  checked={recordExplicitProgress}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setRecordExplicitProgress(checked);
                    if (!checked) {
                      setStatus('Not Updated');
                    } else if (status === 'Not Updated') {
                      setStatus('In Progress');
                    }
                  }}
                  className="w-4 h-4 rounded accent-[#D99A24]"
                />
                <span className="text-[#243247] font-medium">
                  Record explicit progress update (otherwise leaves as Not Updated)
                </span>
              </label>
            </div>

            {recordExplicitProgress ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E2E8F0]">
                <div>
                  <label className="block text-[#243247] font-medium mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => {
                      const newStatus = e.target.value as TaskStatus;
                      setStatus(newStatus);
                      if (newStatus === 'Completed') setProgress(100);
                      if (newStatus === 'Not Started') setProgress(0);
                      if (newStatus === 'Not Updated') setRecordExplicitProgress(false);
                    }}
                    className="w-full bg-white border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#102653] focus:outline-none focus:border-[#D99A24] text-xs"
                  >
                    {STATUSES.filter(s => s !== 'Not Updated').map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[#243247] font-medium">Progress</label>
                    <span className="font-mono text-[#102653] font-bold">{progress}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={progress}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setProgress(val);
                      if (val === 100) setStatus('Completed');
                      else if (val > 0 && status === 'Not Started') setStatus('In Progress');
                    }}
                    className="w-full accent-[#D99A24] cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-[#243247] font-medium mb-1">Update Date</label>
                  <input
                    type="date"
                    value={updateDate}
                    onChange={(e) => setUpdateDate(e.target.value)}
                    className="w-full bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[#102653] font-mono text-xs focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
              </div>
            ) : (
              <div className="text-[11px] text-[#64748B] italic pt-1">
                Progress status will be saved as <strong className="text-[#102653]">Not Updated</strong> until explicitly entered.
              </div>
            )}
          </div>

          {/* Row 8: Predecessor Dependencies */}
          <div>
            <label className="block text-[#243247] font-medium mb-1">
              <span>Task Dependencies / Predecessors ({selectedDependencies.length} selected)</span>
            </label>
            <div className="max-h-28 overflow-y-auto bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg p-2 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {tasks
                .filter(t => !taskToEdit || t.id !== taskToEdit.id)
                .slice(0, 30)
                .map(t => {
                  const isChecked = selectedDependencies.includes(t.id);
                  return (
                    <button
                      type="button"
                      key={t.id}
                      onClick={() => toggleDependency(t.id)}
                      className={`text-left px-2 py-1 rounded text-[11px] truncate flex items-center gap-1.5 transition-colors border ${
                        isChecked 
                          ? 'bg-amber-50 text-amber-800 border-amber-300 font-semibold' 
                          : 'bg-white text-[#243247] border-[#E2E8F0] hover:bg-[#EAF0F7]'
                      }`}
                    >
                      <span className="font-mono text-[10px] text-[#64748B]">{t.id}</span>
                      <span className="truncate">{t.name}</span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Milestone Flag & Notes */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isMilestone}
                onChange={(e) => setIsMilestone(e.target.checked)}
                className="w-4 h-4 rounded accent-[#D99A24]"
              />
              <span className="text-[#243247] font-medium">Mark this activity as a Key Milestone Gate Deliverable</span>
            </label>

            <div>
              <label className="block text-[#243247] font-medium mb-1">
                Project Notes & Administrative Comments
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Verified by Ain Shams steering committee."
                className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#243247] placeholder-[#64748B] focus:outline-none focus:border-[#D99A24] focus:bg-white text-xs"
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#E2E8F0] bg-white text-[#243247] hover:bg-[#F4F6F9] transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-[#102653] font-bold transition-all shadow-sm flex items-center gap-1.5"
            >
              <Save className="w-4 h-4" />
              <span>{taskToEdit ? 'Save Changes' : 'Create Activity'}</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
