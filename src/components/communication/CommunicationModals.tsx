import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  AlertTriangle,
  Calendar,
  MessageSquare,
  ListChecks,
  RotateCcw,
  Plus,
  CalendarClock,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import {
  CommunicationActivity,
  CommunicationActivityStatus,
  SchedulingType,
  ScheduleApprovalStatus,
  RecurrencePattern,
  OFFICIAL_PROJECT_DELIVERABLES,
  MeetingRecord,
  MeetingStatus,
  EffectiveMeetingStatus,
  CommunicationActionItem,
  ActionItemPriority,
  ActionItemStatus,
} from '../../data/officialCommunicationPlan';
import { TeamMember, Milestone } from '../../types';

// ==========================================
// 1. ACTIVITY ADD / EDIT / RESCHEDULE MODAL
// ==========================================
interface ActivityFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  activityToEdit: CommunicationActivity | null;
  teamMembers: TeamMember[];
  milestones: Milestone[];
  onSave: (
    data: Omit<CommunicationActivity, 'id' | 'order' | 'isBaseline'>,
    existingId?: string
  ) => void;
}

export const ActivityFormModal: React.FC<ActivityFormModalProps> = ({
  isOpen,
  onClose,
  activityToEdit,
  teamMembers,
  milestones,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [audience, setAudience] = useState('');
  const [frequency, setFrequency] = useState('');
  const [channel, setChannel] = useState('');
  const [responsibleOwner, setResponsibleOwner] = useState('');
  const [ownerRole, setOwnerRole] = useState('');
  const [expectedRecord, setExpectedRecord] = useState('');
  const [schedulingType, setSchedulingType] = useState<SchedulingType>('Fixed Date');
  const [proposedSchedule, setProposedSchedule] = useState('');
  const [proposedDates, setProposedDates] = useState<string[]>([]);
  const [newDateInput, setNewDateInput] = useState('');
  const [recurrenceKind, setRecurrenceKind] = useState<RecurrencePattern['kind']>('custom_dates');
  const [recurrenceStart, setRecurrenceStart] = useState('2027-01-04');
  const [recurrenceEnd, setRecurrenceEnd] = useState('2027-12-31');
  const [scheduleApprovalStatus, setScheduleApprovalStatus] = useState<ScheduleApprovalStatus>('Proposed');
  const [relatedMilestoneIds, setRelatedMilestoneIds] = useState<string[]>([]);
  const [relatedDeliverablesText, setRelatedDeliverablesText] = useState('');
  const [plannedDate, setPlannedDate] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<CommunicationActivityStatus>('Planned');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setNewDateInput('');
    if (activityToEdit) {
      setName(activityToEdit.name);
      setAudience(activityToEdit.audience);
      setFrequency(activityToEdit.frequency);
      setChannel(activityToEdit.channel);
      setResponsibleOwner(activityToEdit.responsibleOwner);
      setOwnerRole(activityToEdit.ownerRole);
      setExpectedRecord(activityToEdit.expectedRecord);
      setSchedulingType(activityToEdit.schedulingType);
      setProposedSchedule(activityToEdit.proposedSchedule || '');
      setProposedDates(activityToEdit.proposedDates || []);
      setRecurrenceKind(activityToEdit.recurrencePattern?.kind || 'custom_dates');
      setRecurrenceStart(activityToEdit.recurrencePattern?.startDate || '2027-01-04');
      setRecurrenceEnd(activityToEdit.recurrencePattern?.endDate || '2027-12-31');
      setScheduleApprovalStatus(activityToEdit.scheduleApprovalStatus || 'Proposed');
      setRelatedMilestoneIds(activityToEdit.relatedMilestoneIds || []);
      setRelatedDeliverablesText((activityToEdit.relatedDeliverables || []).join('\n'));
      setPlannedDate(activityToEdit.plannedDate || '');
      setNotes(activityToEdit.notes || '');
      setStatus(activityToEdit.status);
    } else {
      setName('');
      setAudience('');
      setFrequency('');
      setChannel('');
      setResponsibleOwner(teamMembers[0]?.name || 'Aya Ashraf');
      setOwnerRole(teamMembers[0]?.role || 'Project Manager');
      setExpectedRecord('');
      setSchedulingType('Fixed Date');
      setProposedSchedule('');
      setProposedDates([]);
      setRecurrenceKind('custom_dates');
      setRecurrenceStart('2027-01-04');
      setRecurrenceEnd('2027-12-31');
      setScheduleApprovalStatus('Proposed');
      setRelatedMilestoneIds([]);
      setRelatedDeliverablesText('');
      setPlannedDate('');
      setNotes('');
      setStatus('Planned');
    }
  }, [isOpen, activityToEdit, teamMembers]);

  if (!isOpen) return null;

  const handleOwnerSelectChange = (selectedName: string) => {
    setResponsibleOwner(selectedName);
    const matched = teamMembers.find((m) => m.name === selectedName);
    if (matched) {
      setOwnerRole(matched.jobTitle || matched.role);
    }
  };

  const handleToggleMilestone = (mId: string) => {
    setRelatedMilestoneIds((prev) =>
      prev.includes(mId) ? prev.filter((id) => id !== mId) : [...prev, mId]
    );
  };

  const handleAddProposedDate = () => {
    if (!newDateInput) return;
    if (!proposedDates.includes(newDateInput)) {
      const updated = [...proposedDates, newDateInput].sort();
      setProposedDates(updated);
      if (!plannedDate) setPlannedDate(updated[0]);
    }
    setNewDateInput('');
  };

  const handleRemoveProposedDate = (dateStr: string) => {
    const updated = proposedDates.filter((d) => d !== dateStr);
    setProposedDates(updated);
    if (plannedDate === dateStr) {
      setPlannedDate(updated[0] || '');
    }
  };

  const handleAddDeliverableRef = (delId: string) => {
    const del = OFFICIAL_PROJECT_DELIVERABLES.find((d) => d.id === delId);
    if (!del) return;
    const label = `${del.name} (${del.dueDate})`;
    const lines = relatedDeliverablesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.some((l) => l.toLowerCase().includes(del.name.toLowerCase()))) {
      setRelatedDeliverablesText([...lines, label].join('\n'));
    }
    if (!relatedMilestoneIds.includes(del.milestoneId)) {
      setRelatedMilestoneIds((prev) => [...prev, del.milestoneId]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !audience.trim() || !frequency.trim() || !channel.trim() || !responsibleOwner.trim()) {
      setError('Please complete all required fields: Activity Name, Audience, Frequency, Channel, and Responsible Owner.');
      return;
    }

    const cleanRole = ownerRole.trim() || responsibleOwner.trim();
    const cleanRecord = expectedRecord.trim();
    const originalOwnerRecord = cleanRecord ? `${cleanRole} – ${cleanRecord}` : cleanRole;

    const isUndatedType = schedulingType === 'Event-Based' || schedulingType === 'Unscheduled';
    const finalPlannedDate = isUndatedType
      ? ''
      : schedulingType === 'Fixed Date'
        ? plannedDate || proposedDates[0] || ''
        : plannedDate || proposedDates[0] || (recurrenceKind !== 'custom_dates' ? recurrenceStart : '');

    const finalProposedDates = isUndatedType
      ? []
      : schedulingType === 'Fixed Date'
        ? finalPlannedDate
          ? [finalPlannedDate]
          : []
        : proposedDates;

    let recurrencePattern: RecurrencePattern | undefined = undefined;
    if (schedulingType === 'Recurring') {
      recurrencePattern = {
        kind: recurrenceKind,
        startDate: recurrenceKind === 'custom_dates' ? undefined : recurrenceStart,
        endDate: recurrenceKind === 'custom_dates' ? undefined : recurrenceEnd,
        label: proposedSchedule.trim() || frequency.trim(),
      };
    }

    const deliverablesList = relatedDeliverablesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    onSave(
      {
        name: name.trim(),
        audience: audience.trim(),
        frequency: frequency.trim(),
        channel: channel.trim(),
        ownerRole: cleanRole,
        responsibleOwner: responsibleOwner.trim(),
        expectedRecord: cleanRecord,
        originalOwnerRecord,
        schedulingType,
        proposedSchedule:
          proposedSchedule.trim() ||
          (isUndatedType
            ? `${schedulingType}: triggered as required`
            : finalPlannedDate || frequency.trim()),
        proposedDates: finalProposedDates,
        recurrencePattern,
        scheduleApprovalStatus,
        relatedMilestoneIds,
        relatedDeliverables: deliverablesList,
        plannedDate: finalPlannedDate,
        notes: notes.trim(),
        status,
      },
      activityToEdit?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-[#243247]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#EAF0F7]">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 text-[#D99A24]" />
            <h3 className="text-base font-bold text-[#102653]">
              {activityToEdit
                ? `Edit / Reschedule Communication Activity (${activityToEdit.id})`
                : 'Add Communication Activity'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white/80 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-[#243247] font-semibold mb-1.5">
              Activity / Meeting Name <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Weekly Team Progress Meeting"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Audience <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder="e.g., All MASAR team members"
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                required
              />
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Frequency / Timing <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                placeholder="e.g., Weekly throughout the project"
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Communication Channel <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                placeholder="e.g., Online or face-to-face meeting"
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                required
              />
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Activity Status <span className="text-rose-600">*</span>
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as CommunicationActivityStatus)}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="Planned">Planned</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Scheduling Type & Proposed Schedule Section */}
          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4 space-y-3">
            <div className="text-[11px] font-bold text-[#B07A14] uppercase tracking-wider">
              Proposed Communication Schedule
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[#243247] font-semibold mb-1.5">
                  Scheduling Type
                </label>
                <select
                  value={schedulingType}
                  onChange={(e) => setSchedulingType(e.target.value as SchedulingType)}
                  className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                >
                  <option value="Fixed Date">Fixed Date</option>
                  <option value="Recurring">Recurring</option>
                  <option value="Event-Based">Event-Based</option>
                  <option value="Unscheduled">Unscheduled</option>
                </select>
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1.5">
                  Schedule Approval
                </label>
                <select
                  value={scheduleApprovalStatus}
                  onChange={(e) =>
                    setScheduleApprovalStatus(e.target.value as ScheduleApprovalStatus)
                  }
                  className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                >
                  <option value="Proposed">Proposed</option>
                  <option value="Approved">Approved by PM</option>
                  <option value="Rescheduled">Rescheduled</option>
                </select>
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1.5">
                  Primary Planned Date
                </label>
                <input
                  type="date"
                  value={plannedDate}
                  disabled={schedulingType === 'Event-Based' || schedulingType === 'Unscheduled'}
                  onChange={(e) => setPlannedDate(e.target.value)}
                  className="w-full bg-white border border-[#CBD5E1] disabled:opacity-50 rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Proposed Schedule Description / Rule
              </label>
              <input
                type="text"
                value={proposedSchedule}
                onChange={(e) => setProposedSchedule(e.target.value)}
                placeholder="e.g., Every Monday, starting 4 January 2027"
                className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
              />
            </div>

            {schedulingType === 'Recurring' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="block text-[#64748B] font-medium mb-1">
                    Recurrence Pattern
                  </label>
                  <select
                    value={recurrenceKind}
                    onChange={(e) =>
                      setRecurrenceKind(e.target.value as RecurrencePattern['kind'])
                    }
                    className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                  >
                    <option value="custom_dates">Specific Proposed Dates</option>
                    <option value="weekly_monday">Weekly (Every Monday)</option>
                    <option value="twice_monthly_15_last_week">Twice Monthly (15th & Last Week)</option>
                  </select>
                </div>

                {recurrenceKind !== 'custom_dates' && (
                  <>
                    <div>
                      <label className="block text-[#64748B] font-medium mb-1">
                        Recurrence Start
                      </label>
                      <input
                        type="date"
                        value={recurrenceStart}
                        onChange={(e) => setRecurrenceStart(e.target.value)}
                        className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                      />
                    </div>
                    <div>
                      <label className="block text-[#64748B] font-medium mb-1">
                        Recurrence End
                      </label>
                      <input
                        type="date"
                        value={recurrenceEnd}
                        onChange={(e) => setRecurrenceEnd(e.target.value)}
                        className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {(schedulingType === 'Recurring' || schedulingType === 'Fixed Date') && (
              <div className="space-y-2 pt-1">
                <label className="block text-[#64748B] font-medium">
                  Proposed Planning Dates List ({proposedDates.length})
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    value={newDateInput}
                    onChange={(e) => setNewDateInput(e.target.value)}
                    className="bg-white border border-[#CBD5E1] rounded-lg px-3 py-1.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                  />
                  <button
                    type="button"
                    onClick={handleAddProposedDate}
                    className="px-3 py-1.5 rounded-lg bg-[#EAF0F7] hover:bg-amber-50 text-[#B07A14] border border-[#CBD5E1] font-semibold cursor-pointer"
                  >
                    + Add Date
                  </button>
                </div>
                {proposedDates.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {proposedDates.map((d) => (
                      <span
                        key={d}
                        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-[#CBD5E1] font-mono text-[11px] text-[#243247]"
                      >
                        <span>{d}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveProposedDate(d)}
                          className="text-[#64748B] hover:text-rose-600 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(schedulingType === 'Event-Based' || schedulingType === 'Unscheduled') && (
              <div className="text-[11px] text-[#64748B] bg-white border border-[#E2E8F0] rounded-lg px-3 py-2">
                {schedulingType === 'Event-Based'
                  ? 'Event-Based activities remain undated until a triggering Change Request, risk, or critical issue occurs.'
                  : 'Unscheduled activities remain undated until readiness criteria are confirmed.'}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Responsible Owner <span className="text-rose-600">*</span>
              </label>
              <select
                value={
                  teamMembers.some((m) => m.name === responsibleOwner)
                    ? responsibleOwner
                    : '__custom__'
                }
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    handleOwnerSelectChange(e.target.value);
                  }
                }}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24] mb-2"
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name} ({m.role})
                  </option>
                ))}
                <option value="__custom__">Other / Role-Based Owner...</option>
              </select>
              <input
                type="text"
                value={responsibleOwner}
                onChange={(e) => setResponsibleOwner(e.target.value)}
                placeholder="Owner name or role"
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                required
              />
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Owner Role Title
              </label>
              <input
                type="text"
                value={ownerRole}
                onChange={(e) => setOwnerRole(e.target.value)}
                placeholder="e.g., Project Manager"
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] mb-2"
              />
              <label className="block text-[#243247] font-semibold mb-1">
                Expected Record / Deliverable
              </label>
              <input
                type="text"
                value={expectedRecord}
                onChange={(e) => setExpectedRecord(e.target.value)}
                placeholder="e.g., Weekly progress update, action log..."
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
              />
            </div>
          </div>

          {/* Milestones & Deliverables Alignment */}
          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#102653] uppercase tracking-wider">
                Aligned Milestones & Deliverables
              </span>
              <select
                value=""
                onChange={(e) => handleAddDeliverableRef(e.target.value)}
                className="bg-white border border-[#CBD5E1] rounded-lg px-2.5 py-1 text-[11px] text-[#B07A14] font-semibold focus:outline-none focus:border-[#D99A24]"
              >
                <option value="">+ Link Project Deliverable...</option>
                {OFFICIAL_PROJECT_DELIVERABLES.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.dueDate})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {milestones.map((m) => {
                const selected = relatedMilestoneIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleToggleMilestone(m.id)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-mono border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-amber-50 text-[#B07A14] border-amber-300 font-bold'
                        : 'bg-white text-[#64748B] border-[#CBD5E1] hover:text-[#102653]'
                    }`}
                    title={m.name}
                  >
                    {m.id} ({m.plannedDate})
                  </button>
                );
              })}
            </div>

            <textarea
              rows={2}
              value={relatedDeliverablesText}
              onChange={(e) => setRelatedDeliverablesText(e.target.value)}
              placeholder="One aligned deliverable per line..."
              className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
            />
          </div>

          <div>
            <label className="block text-[#243247] font-semibold mb-1.5">
              Additional Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional coordination details or rescheduling notes..."
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F4F6F9] text-[#243247] font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{activityToEdit ? 'Save Activity & Schedule' : 'Save Activity'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// 2. ACTIVITY VIEW DETAILS MODAL
// ==========================================
interface ActivityDetailsModalProps {
  activity: CommunicationActivity | null;
  linkedMeetings: MeetingRecord[];
  proposedDatesCount: number;
  teamMembers: TeamMember[];
  onClose: () => void;
  onLogMeeting: (activity: CommunicationActivity) => void;
  onEdit: (activity: CommunicationActivity) => void;
  onApproveSchedule: (activityId: string) => void;
}

export const ActivityDetailsModal: React.FC<ActivityDetailsModalProps> = ({
  activity,
  linkedMeetings,
  proposedDatesCount,
  teamMembers,
  onClose,
  onLogMeeting,
  onEdit,
  onApproveSchedule,
}) => {
  if (!activity) return null;
  const matchedMember = teamMembers.find((m) => m.name === activity.responsibleOwner);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-[#243247]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#EAF0F7]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white text-[#B07A14] font-bold border border-[#CBD5E1]">
                {activity.id}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-white text-[#243247] border border-[#CBD5E1]">
                {activity.isBaseline ? 'Baseline Plan' : 'Custom Activity'}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold">
                {activity.schedulingType}
              </span>
            </div>
            <h3 className="text-base font-bold text-[#102653] mt-1.5 truncate">{activity.name}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white/80 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold mb-1">
                1. Communication / Meeting
              </div>
              <div className="text-[#102653] font-semibold">{activity.name}</div>
            </div>
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold mb-1">
                Proposed Schedule ({activity.scheduleApprovalStatus})
              </div>
              <div className="text-[#B07A14] font-semibold">{activity.proposedSchedule}</div>
              {proposedDatesCount > 0 && (
                <div className="text-[10px] text-[#64748B] font-mono mt-1">
                  {proposedDatesCount} proposed planning date{proposedDatesCount === 1 ? '' : 's'}
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
            <div className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold mb-1">
              2. Audience
            </div>
            <div className="text-[#243247] leading-relaxed">{activity.audience}</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold mb-1">
                3. Frequency / Timing
              </div>
              <div className="text-[#243247] leading-relaxed">{activity.frequency}</div>
            </div>
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold mb-1">
                4. Channel
              </div>
              <div className="text-[#243247] leading-relaxed">{activity.channel}</div>
            </div>
          </div>

          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5 space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold">
              5. Owner / Record
            </div>
            <div className="text-[#243247] leading-relaxed">{activity.originalOwnerRecord}</div>
            <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {matchedMember ? (
                  <>
                    <span
                      className={`w-6 h-6 rounded-full ${matchedMember.avatarColor} text-white text-[10px] font-bold flex items-center justify-center`}
                    >
                      {matchedMember.initials}
                    </span>
                    <div>
                      <div className="text-[#102653] font-semibold">{matchedMember.name}</div>
                      <div className="text-[10px] text-[#64748B]">{matchedMember.role}</div>
                    </div>
                  </>
                ) : (
                  <div className="text-[#243247] font-medium">
                    Responsible Owner: {activity.responsibleOwner} ({activity.ownerRole})
                  </div>
                )}
              </div>
              <span className="text-[11px] text-[#64748B] font-mono">
                {linkedMeetings.length} scheduled occurrence{linkedMeetings.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          {(activity.relatedMilestoneIds.length > 0 || activity.relatedDeliverables.length > 0) && (
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5 space-y-1.5">
              <div className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold">
                Aligned Milestones & Deliverables
              </div>
              {activity.relatedMilestoneIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {activity.relatedMilestoneIds.map((mId) => (
                    <span
                      key={mId}
                      className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-50 text-[#B07A14] border border-amber-200 font-bold"
                    >
                      {mId}
                    </span>
                  ))}
                </div>
              )}
              {activity.relatedDeliverables.length > 0 && (
                <ul className="list-disc list-inside text-[#243247] space-y-0.5">
                  {activity.relatedDeliverables.map((del) => (
                    <li key={del}>{del}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {activity.notes && (
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold mb-1">
                Planning Notes
              </div>
              <div className="text-[#243247] whitespace-pre-wrap leading-relaxed">{activity.notes}</div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
            {activity.scheduleApprovalStatus !== 'Approved' && (
              <button
                type="button"
                onClick={() => {
                  onApproveSchedule(activity.id);
                  onClose();
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve Proposed Schedule</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(activity);
              }}
              className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F4F6F9] text-[#243247] font-medium transition-colors cursor-pointer"
            >
              Edit / Reschedule
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogMeeting(activity);
              }}
              className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Meeting Record</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. MEETING CREATE / EDIT / RESCHEDULE MODAL
// ==========================================
interface MeetingFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  activities: CommunicationActivity[];
  teamMembers: TeamMember[];
  preselectedActivityId?: string;
  preselectedPlannedDate?: string;
  meetingToEdit: MeetingRecord | null;
  defaultDate: string;
  onSave: (
    data: Omit<MeetingRecord, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => void;
}

export const MeetingFormModal: React.FC<MeetingFormModalProps> = ({
  isOpen,
  onClose,
  activities,
  teamMembers,
  preselectedActivityId,
  preselectedPlannedDate,
  meetingToEdit,
  defaultDate,
  onSave,
}) => {
  const [activityId, setActivityId] = useState('');
  const [meetingTitle, setMeetingTitle] = useState('');
  const [plannedMeetingDate, setPlannedMeetingDate] = useState('');
  const [actualMeetingDate, setActualMeetingDate] = useState('');
  const [meetingTime, setMeetingTime] = useState('10:00');
  const [meetingChannel, setMeetingChannel] = useState('');
  const [participants, setParticipants] = useState('');
  const [responsiblePerson, setResponsiblePerson] = useState('');
  const [status, setStatus] = useState<MeetingStatus>('Scheduled');
  const [minutesSummary, setMinutesSummary] = useState('');
  const [decisionsMade, setDecisionsMade] = useState('');
  const [issuesDiscussed, setIssuesDiscussed] = useState('');
  const [actionItemsSummary, setActionItemsSummary] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (meetingToEdit) {
      setActivityId(meetingToEdit.activityId);
      setMeetingTitle(meetingToEdit.meetingTitle);
      setPlannedMeetingDate(meetingToEdit.plannedMeetingDate || '');
      setActualMeetingDate(meetingToEdit.actualMeetingDate || '');
      setMeetingTime(meetingToEdit.meetingTime || '10:00');
      setMeetingChannel(meetingToEdit.meetingChannel);
      setParticipants(meetingToEdit.participants);
      setResponsiblePerson(meetingToEdit.responsiblePerson);
      setStatus(meetingToEdit.status);
      setMinutesSummary(meetingToEdit.minutesSummary);
      setDecisionsMade(meetingToEdit.decisionsMade);
      setIssuesDiscussed(meetingToEdit.issuesDiscussed);
      setActionItemsSummary(meetingToEdit.actionItemsSummary);
      setFollowUpDate(meetingToEdit.followUpDate || '');
    } else {
      const targetAct =
        activities.find((a) => a.id === preselectedActivityId) || activities[0];
      const isEventOrUnscheduled =
        targetAct?.schedulingType === 'Event-Based' || targetAct?.schedulingType === 'Unscheduled';
      const initialPlanned =
        preselectedPlannedDate ||
        (!isEventOrUnscheduled ? targetAct?.plannedDate || defaultDate : '');

      setActivityId(targetAct?.id || '');
      setMeetingTitle(
        targetAct
          ? preselectedPlannedDate
            ? `${targetAct.name} (${preselectedPlannedDate})`
            : targetAct.name
          : ''
      );
      setPlannedMeetingDate(initialPlanned);
      setActualMeetingDate('');
      setMeetingTime('10:00');
      setMeetingChannel(targetAct?.channel || 'Online meeting');
      setParticipants(targetAct?.audience || '');
      setResponsiblePerson(targetAct?.responsibleOwner || teamMembers[0]?.name || 'Aya Ashraf');
      setStatus('Scheduled');
      setMinutesSummary('');
      setDecisionsMade('');
      setIssuesDiscussed('');
      setActionItemsSummary('');
      setFollowUpDate('');
    }
  }, [
    isOpen,
    meetingToEdit,
    preselectedActivityId,
    preselectedPlannedDate,
    activities,
    teamMembers,
    defaultDate,
  ]);

  if (!isOpen) return null;

  const handleActivityChange = (nextActId: string) => {
    setActivityId(nextActId);
    if (!meetingToEdit) {
      const found = activities.find((a) => a.id === nextActId);
      if (found) {
        setMeetingTitle(found.name);
        setMeetingChannel(found.channel);
        setParticipants(found.audience);
        setResponsiblePerson(found.responsibleOwner);
        if (found.schedulingType === 'Event-Based' || found.schedulingType === 'Unscheduled') {
          setPlannedMeetingDate('');
        } else if (found.plannedDate) {
          setPlannedMeetingDate(found.plannedDate);
        }
      }
    }
  };

  const appendTeamMemberParticipant = (memberName: string) => {
    const current = participants.trim();
    if (!current) {
      setParticipants(memberName);
      return;
    }
    if (!current.toLowerCase().includes(memberName.toLowerCase())) {
      setParticipants(`${current}, ${memberName}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !activityId ||
      !meetingTitle.trim() ||
      (!plannedMeetingDate && !actualMeetingDate) ||
      !meetingChannel.trim() ||
      !responsiblePerson.trim()
    ) {
      setError(
        'Please complete Communication Activity, Meeting Title, at least a Planned or Actual Date, Channel, and Responsible Owner.'
      );
      return;
    }
    if (status === 'Completed' && !actualMeetingDate && !plannedMeetingDate) {
      setError('Completed meetings require an Actual Meeting Date.');
      return;
    }

    const linked = activities.find((a) => a.id === activityId);
    onSave(
      {
        activityId,
        activityNameSnapshot:
          linked?.name || meetingToEdit?.activityNameSnapshot || 'Communication Activity',
        meetingTitle: meetingTitle.trim(),
        plannedMeetingDate,
        actualMeetingDate:
          status === 'Completed' && !actualMeetingDate ? plannedMeetingDate : actualMeetingDate,
        meetingTime: meetingTime || '10:00',
        meetingChannel: meetingChannel.trim(),
        participants: participants.trim(),
        responsiblePerson: responsiblePerson.trim(),
        status,
        minutesSummary: minutesSummary.trim(),
        decisionsMade: decisionsMade.trim(),
        issuesDiscussed: issuesDiscussed.trim(),
        actionItemsSummary: actionItemsSummary.trim(),
        followUpDate,
        isBaselineOccurrence: meetingToEdit?.isBaselineOccurrence ?? false,
      },
      meetingToEdit?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-[#243247]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#EAF0F7]">
          <div className="flex items-center gap-2.5">
            <CalendarClock className="w-5 h-5 text-[#D99A24]" />
            <h3 className="text-base font-bold text-[#102653]">
              {meetingToEdit
                ? `Edit / Reschedule Meeting Record (${meetingToEdit.id})`
                : 'Create Meeting Record'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white/80 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Related Communication Activity <span className="text-rose-600">*</span>
              </label>
              <select
                value={activityId}
                onChange={(e) => handleActivityChange(e.target.value)}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                required
              >
                {activities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} – {a.name} ({a.schedulingType})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Meeting Status <span className="text-rose-600">*</span>
              </label>
              <select
                value={status}
                onChange={(e) => {
                  const next = e.target.value as MeetingStatus;
                  setStatus(next);
                  if (next === 'Completed' && !actualMeetingDate) {
                    setActualMeetingDate(plannedMeetingDate || defaultDate);
                  }
                }}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed (Actual Record)</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[#243247] font-semibold mb-1.5">
              Meeting Title <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              placeholder="e.g., Weekly Team Progress Meeting – 18 Jan 2027"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Planned Meeting Date
              </label>
              <input
                type="date"
                value={plannedMeetingDate}
                onChange={(e) => setPlannedMeetingDate(e.target.value)}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
              />
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Actual Meeting Date
              </label>
              <input
                type="date"
                value={actualMeetingDate}
                onChange={(e) => setActualMeetingDate(e.target.value)}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
              />
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Meeting Time
              </label>
              <input
                type="time"
                value={meetingTime}
                onChange={(e) => setMeetingTime(e.target.value)}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
              />
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Follow-up Date
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Channel <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                value={meetingChannel}
                onChange={(e) => setMeetingChannel(e.target.value)}
                placeholder="e.g., Face-to-face meeting / Online meeting"
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                required
              />
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Responsible Owner <span className="text-rose-600">*</span>
              </label>
              <select
                value={
                  teamMembers.some((m) => m.name === responsiblePerson)
                    ? responsiblePerson
                    : '__custom__'
                }
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    setResponsiblePerson(e.target.value);
                  }
                }}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24] mb-1.5"
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name} ({m.role})
                  </option>
                ))}
                <option value="__custom__">Other / Custom...</option>
              </select>
              <input
                type="text"
                value={responsiblePerson}
                onChange={(e) => setResponsiblePerson(e.target.value)}
                placeholder="Responsible owner"
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <label className="text-[#243247] font-semibold">Participants</label>
              <div className="flex flex-wrap items-center gap-1">
                {teamMembers.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => appendTeamMemberParticipant(m.name)}
                    className="text-[10px] px-2 py-0.5 rounded bg-[#EAF0F7] hover:bg-amber-50 text-[#102653] border border-[#CBD5E1] transition-colors cursor-pointer font-medium"
                  >
                    + {m.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={participants}
              onChange={(e) => setParticipants(e.target.value)}
              placeholder="List attendees..."
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
            />
          </div>

          <div>
            <label className="block text-[#243247] font-semibold mb-1.5">
              Meeting Minutes / Summary
            </label>
            <textarea
              rows={3}
              value={minutesSummary}
              onChange={(e) => setMinutesSummary(e.target.value)}
              placeholder="Key discussion points and summary..."
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">Decisions Made</label>
              <textarea
                rows={2}
                value={decisionsMade}
                onChange={(e) => setDecisionsMade(e.target.value)}
                placeholder="Approved decisions..."
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
              />
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">Issues Discussed</label>
              <textarea
                rows={2}
                value={issuesDiscussed}
                onChange={(e) => setIssuesDiscussed(e.target.value)}
                placeholder="Blockers, risks, or open issues..."
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[#243247] font-semibold mb-1.5">Action Items</label>
            <textarea
              rows={2}
              value={actionItemsSummary}
              onChange={(e) => setActionItemsSummary(e.target.value)}
              placeholder="Summary of action items (structured items can also be linked in the Action Items tab)..."
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F4F6F9] text-[#243247] font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{meetingToEdit ? 'Update Meeting' : 'Save Meeting Record'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// 4. MEETING DETAILS VIEW MODAL
// ==========================================
interface MeetingDetailsModalProps {
  meeting: MeetingRecord | null;
  effectiveStatus?: EffectiveMeetingStatus;
  linkedActionItems: CommunicationActionItem[];
  onClose: () => void;
  onAddActionItem: (meetingId: string) => void;
  onEditMeeting: (meeting: MeetingRecord) => void;
  onMarkCompleted?: (meeting: MeetingRecord) => void;
}

export const MeetingDetailsModal: React.FC<MeetingDetailsModalProps> = ({
  meeting,
  effectiveStatus,
  linkedActionItems,
  onClose,
  onAddActionItem,
  onEditMeeting,
  onMarkCompleted,
}) => {
  if (!meeting) return null;

  const displayStatus = effectiveStatus || meeting.status;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-[#243247]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#EAF0F7]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white text-[#B07A14] font-bold border border-[#CBD5E1]">
                {meeting.id}
              </span>
              <span className="text-[11px] text-[#64748B]">
                {meeting.activityId} • {meeting.activityNameSnapshot}
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  displayStatus === 'Completed'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : displayStatus === 'Simulated Completed'
                      ? 'bg-teal-50 text-teal-700 border-teal-300 border-dashed'
                      : displayStatus === 'Today'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : displayStatus === 'Upcoming'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : displayStatus === 'Cancelled'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-orange-50 text-orange-700 border-orange-200'
                }`}
              >
                {displayStatus}
              </span>
            </div>
            <h3 className="text-base font-bold text-[#102653] mt-1.5 truncate">{meeting.meetingTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white/80 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
              <div className="text-[10px] text-[#64748B] uppercase font-semibold">Planned Date</div>
              <div className="text-[#102653] font-mono font-semibold mt-1">
                {meeting.plannedMeetingDate || '—'}
              </div>
            </div>
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
              <div className="text-[10px] text-[#64748B] uppercase font-semibold">Actual Date</div>
              <div className="text-emerald-700 font-mono font-semibold mt-1">
                {meeting.actualMeetingDate || '—'} {meeting.meetingTime}
              </div>
            </div>
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
              <div className="text-[10px] text-[#64748B] uppercase font-semibold">Stored / Effective</div>
              <div className="text-[#102653] font-semibold mt-1">{displayStatus}</div>
            </div>
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
              <div className="text-[10px] text-[#64748B] uppercase font-semibold">Follow-up</div>
              <div className="text-[#102653] font-mono font-semibold mt-1">{meeting.followUpDate || '—'}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] text-[#64748B] uppercase font-semibold mb-1">
                Channel & Owner
              </div>
              <div className="text-[#243247] font-medium">{meeting.meetingChannel}</div>
              <div className="text-[#64748B] mt-1">Owner: {meeting.responsiblePerson}</div>
            </div>
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] text-[#64748B] uppercase font-semibold mb-1">
                Participants
              </div>
              <div className="text-[#243247]">{meeting.participants || '—'}</div>
            </div>
          </div>

          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
            <div className="text-[10px] text-[#64748B] uppercase font-semibold mb-1">
              Meeting Minutes / Summary
            </div>
            <div className="text-[#243247] whitespace-pre-wrap leading-relaxed">
              {meeting.minutesSummary || 'No minutes recorded yet.'}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] text-[#64748B] uppercase font-semibold mb-1">
                Decisions Made
              </div>
              <div className="text-[#243247] whitespace-pre-wrap">{meeting.decisionsMade || '—'}</div>
            </div>
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] text-[#64748B] uppercase font-semibold mb-1">
                Issues Discussed
              </div>
              <div className="text-[#243247] whitespace-pre-wrap">{meeting.issuesDiscussed || '—'}</div>
            </div>
          </div>

          {meeting.actionItemsSummary && (
            <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
              <div className="text-[10px] text-[#64748B] uppercase font-semibold mb-1">
                Action Items Notes
              </div>
              <div className="text-[#243247] whitespace-pre-wrap">{meeting.actionItemsSummary}</div>
            </div>
          )}

          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] text-[#64748B] uppercase font-semibold">
                Tracked Action Items ({linkedActionItems.length})
              </span>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAddActionItem(meeting.id);
                }}
                className="text-[11px] text-[#B07A14] hover:text-[#D99A24] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Add Action Item</span>
              </button>
            </div>
            {linkedActionItems.length === 0 ? (
              <div className="text-[#64748B]">No tracked action items linked to this meeting yet.</div>
            ) : (
              <div className="space-y-2">
                {linkedActionItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 bg-white border border-[#E2E8F0] rounded-lg px-3 py-2"
                  >
                    <div>
                      <div className="text-[#102653] font-medium">{item.description}</div>
                      <div className="text-[10px] text-[#64748B]">
                        {item.assignedTo} • Due {item.dueDate || '—'} • {item.priority}
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 font-semibold shrink-0">
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F4F6F9] text-[#243247] font-medium transition-colors cursor-pointer"
            >
              Close
            </button>
            {onMarkCompleted && meeting.status === 'Scheduled' && (
              <button
                type="button"
                onClick={() => {
                  onMarkCompleted(meeting);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark Completed (Actual)</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onEditMeeting(meeting);
              }}
              className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold transition-colors cursor-pointer shadow-sm"
            >
              Edit / Reschedule Meeting
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 5. ACTION ITEM CREATE / EDIT MODAL
// ==========================================
interface ActionItemFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  meetings: MeetingRecord[];
  teamMembers: TeamMember[];
  preselectedMeetingId?: string;
  itemToEdit: CommunicationActionItem | null;
  defaultDueDate: string;
  onSave: (
    data: Omit<CommunicationActionItem, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => void;
}

export const ActionItemFormModal: React.FC<ActionItemFormModalProps> = ({
  isOpen,
  onClose,
  meetings,
  teamMembers,
  preselectedMeetingId,
  itemToEdit,
  defaultDueDate,
  onSave,
}) => {
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState(defaultDueDate);
  const [priority, setPriority] = useState<ActionItemPriority>('Medium');
  const [status, setStatus] = useState<ActionItemStatus>('Not Started');
  const [meetingId, setMeetingId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (itemToEdit) {
      setDescription(itemToEdit.description);
      setAssignedTo(itemToEdit.assignedTo);
      setDueDate(itemToEdit.dueDate);
      setPriority(itemToEdit.priority);
      setStatus(itemToEdit.status);
      setMeetingId(itemToEdit.meetingId);
    } else {
      setDescription('');
      setAssignedTo(teamMembers[0]?.name || 'Aya Ashraf');
      setDueDate(defaultDueDate);
      setPriority('Medium');
      setStatus('Not Started');
      setMeetingId(preselectedMeetingId || meetings[0]?.id || '');
    }
  }, [isOpen, itemToEdit, preselectedMeetingId, meetings, teamMembers, defaultDueDate]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !assignedTo.trim() || !dueDate || !meetingId) {
      setError('Please complete Action Description, Assigned Team Member, Due Date, and Related Meeting.');
      return;
    }

    const linkedMeeting = meetings.find((m) => m.id === meetingId);
    onSave(
      {
        description: description.trim(),
        assignedTo: assignedTo.trim(),
        dueDate,
        priority,
        status,
        meetingId,
        meetingTitleSnapshot:
          linkedMeeting?.meetingTitle || itemToEdit?.meetingTitleSnapshot || 'Meeting Record',
      },
      itemToEdit?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-[#243247]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#EAF0F7]">
          <div className="flex items-center gap-2.5">
            <ListChecks className="w-5 h-5 text-[#D99A24]" />
            <h3 className="text-base font-bold text-[#102653]">
              {itemToEdit ? `Edit Action Item (${itemToEdit.id})` : 'Add Action Item'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white/80 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-[#243247] font-semibold mb-1.5">
              Related Meeting <span className="text-rose-600">*</span>
            </label>
            <select
              value={meetingId}
              onChange={(e) => setMeetingId(e.target.value)}
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
              required
            >
              {meetings.length === 0 ? (
                <option value="">No meeting records available — create a meeting first</option>
              ) : (
                meetings.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.id} – {m.meetingTitle} ({m.actualMeetingDate || m.plannedMeetingDate || 'Undated'})
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-[#243247] font-semibold mb-1.5">
              Action Description <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the required action item..."
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Assigned Team Member <span className="text-rose-600">*</span>
              </label>
              <select
                value={teamMembers.some((m) => m.name === assignedTo) ? assignedTo : '__custom__'}
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    setAssignedTo(e.target.value);
                  }
                }}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24] mb-1.5"
              >
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name} ({m.role})
                  </option>
                ))}
                <option value="__custom__">External / Other...</option>
              </select>
              <input
                type="text"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                placeholder="Assignee name"
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                required
              />
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">
                Due Date <span className="text-rose-600">*</span>
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ActionItemPriority)}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-[#243247] font-semibold mb-1.5">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ActionItemStatus)}
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F4F6F9] text-[#243247] font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={meetings.length === 0}
              className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{itemToEdit ? 'Save Action Item' : 'Add Action Item'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// 6. CONFIRMATION MODAL (DELETE / RESTORE)
// ==========================================
interface ConfirmDialogModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  variant?: 'danger' | 'warning';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialogModal: React.FC<ConfirmDialogModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel,
  variant = 'danger',
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4 text-[#243247]">
        <div className="flex items-start gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
              variant === 'danger'
                ? 'bg-rose-50 text-rose-600 border-rose-200'
                : 'bg-amber-50 text-[#D99A24] border-amber-200'
            }`}
          >
            {variant === 'danger' ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <RotateCcw className="w-5 h-5" />
            )}
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#102653]">{title}</h4>
            <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] bg-white hover:bg-[#F4F6F9] text-[#243247] text-xs font-medium transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition-colors cursor-pointer shadow-sm ${
              variant === 'danger'
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-[#D99A24] hover:bg-[#C2861B]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
