import React, { useState, useMemo } from 'react';
import { 
  Users, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Mail, 
  Briefcase, 
  Calendar, 
  Edit3, 
  ArrowRightLeft, 
  BarChart2,
  Layers,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  Check,
  UserPlus,
  KeyRound,
  UserX,
  UserCheck,
  Copy,
  X,
  Building,
  ListChecks
} from 'lucide-react';
import { TeamMember, Task, UserRole } from '../../types';
import { useProject } from '../../context/ProjectContext';
import { AddMemberModal } from './AddMemberModal';

interface ResourceManagementModuleProps {
  onSelectTask: (task: Task) => void;
}

export const ResourceManagementModule: React.FC<ResourceManagementModuleProps> = ({
  onSelectTask,
}) => {
  const { 
    teamMembers, 
    tasks, 
    reassignTask, 
    updateTask, 
    updateTeamMember,
    toggleAccountStatus,
    resetUserPassword,
    currentRole,
    currentUser,
    simulatedDate,
    dynamicMetrics,
  } = useProject();

  const [selectedMemberId, setSelectedMemberId] = useState<string>(teamMembers[0]?.id || 'm1');
  const [editingEffortTaskId, setEditingEffortTaskId] = useState<string | null>(null);
  const [newEffortHours, setNewEffortHours] = useState<number>(40);
  const [reassignModalTaskId, setReassignModalTaskId] = useState<string | null>(null);
  const [targetMemberName, setTargetMemberName] = useState<string>(teamMembers[1]?.name || teamMembers[0]?.name);

  // PM Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [resetResult, setResetResult] = useState<{ name: string; username: string; tempPassword: string } | null>(null);
  const [copiedReset, setCopiedReset] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // Collapsible profile sections
  const [isResponsibilitiesExpanded, setIsResponsibilitiesExpanded] = useState(true);
  const [isAssignedTasksExpanded, setIsAssignedTasksExpanded] = useState(true);

  const classifiedTaskMap = useMemo(() => {
    const map = new Map<string, (typeof dynamicMetrics.classifiedTasks)[number]>();
    dynamicMetrics.classifiedTasks.forEach((ct) => {
      map.set(ct.task.id, ct);
    });
    return map;
  }, [dynamicMetrics.classifiedTasks]);

  // Dynamic date-driven workload statistics for each member in teamMembers
  const memberStats = useMemo(() => {
    const accountabilityMap = new Map(
      dynamicMetrics.teamAccountabilityList.map((a) => [a.memberId, a])
    );

    return teamMembers.map((member) => {
      const acc = accountabilityMap.get(member.id);
      const assigned = acc ? acc.assignedTasks : tasks.filter((t) => t.assignedTo === member.name);

      return {
        member,
        totalTasks: acc?.totalAssigned ?? assigned.length,
        completedCount: acc?.completed ?? 0,
        approvedCount: acc?.approved ?? 0,
        inProgressCount: acc?.inProgress ?? 0,
        overdueCount: acc?.overdue ?? 0,
        upcomingCount: acc?.upcoming ?? 0,
        notStartedCount: acc?.notStarted ?? 0,
        totalPlannedHours: acc?.totalPlannedHours ?? assigned.reduce((sum, t) => sum + (t.effortHours || 40), 0),
        activeHours: acc?.activePeriodHours ?? 0,
        remainingEffortHours: acc?.remainingEffortHours ?? 0,
        monthlyCapacity: acc?.monthlyCapacity ?? (member.capacityHoursPerWeek || 40) * 4,
        workloadPercentage: acc?.workloadPercentage ?? 0,
        isOverloaded: acc?.isOverloaded ?? false,
        workloadState: acc?.workloadState ?? (member.accountStatus === 'deactivated' ? 'Inactive' : 'Underutilized'),
        tasks: assigned,
      };
    });
  }, [teamMembers, tasks, dynamicMetrics.teamAccountabilityList]);

  const activeMemberStat = memberStats.find(s => s.member.id === selectedMemberId) || memberStats[0];

  const handleSaveEffort = (taskId: string) => {
    updateTask(taskId, { effortHours: Number(newEffortHours) });
    setEditingEffortTaskId(null);
  };

  const handleConfirmReassign = () => {
    if (reassignModalTaskId && targetMemberName) {
      reassignTask(reassignModalTaskId, targetMemberName);
      setReassignModalTaskId(null);
    }
  };

  const handleResetPassword = async (member: TeamMember) => {
    setActionError(null);
    const res = await resetUserPassword(member.id);
    if (!res.success) {
      setActionError(res.error || 'Failed to reset password.');
    } else {
      setResetResult({
        name: member.name,
        username: member.username,
        tempPassword: res.tempPassword || 'Masar#Reset2027!',
      });
    }
  };

  const handleToggleStatus = (member: TeamMember) => {
    setActionError(null);
    const res = toggleAccountStatus(member.id);
    if (!res.success) {
      setActionError(res.error || 'Failed to change status.');
    }
  };

  const handleSaveEditMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    const res = updateTeamMember(editingMember.id, {
      name: editingMember.name,
      username: editingMember.username,
      email: editingMember.email,
      role: editingMember.role,
      jobTitle: editingMember.jobTitle,
      primaryResponsibility: editingMember.primaryResponsibility,
      department: editingMember.department,
      systemRole: editingMember.systemRole,
      capacityHoursPerWeek: Number(editingMember.capacityHoursPerWeek),
    });

    if (!res.success) {
      setActionError(res.error || 'Failed to update member profile.');
    } else {
      setEditingMember(null);
    }
  };

  const handleCopyResetCredentials = () => {
    if (!resetResult) return;
    const text = `MASAR Hub Password Reset:\nUsername: ${resetResult.username}\nNew Temporary Password: ${resetResult.tempPassword}\nPlease log in and update your password immediately.`;
    navigator.clipboard.writeText(text);
    setCopiedReset(true);
    setTimeout(() => setCopiedReset(false), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <Users className="w-5 h-5 text-[#D99A24]" />
              MASAR Project Team & User Management
            </h2>
            <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
              {teamMembers.length} Accounts
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {memberStats.some(s => s.isOverloaded) && (
            <div className="px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Overload Alert</span>
            </div>
          )}

          {currentRole === 'project_manager' && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add Team Member</span>
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button onClick={() => setActionError(null)} className="text-[#64748B] hover:text-[#102653]">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Cross-Team Workload & Member Selector Carousel */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0] mb-4">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-[#D99A24]" />
            <h3 className="font-bold text-sm text-[#102653]">Team Accounts & Capacity Load</h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#EAF0F7] text-[#B07A14] font-semibold border border-[#CBD5E1]">
              As of {simulatedDate}
            </span>
          </div>
          <span className="text-[11px] text-[#64748B] font-mono">Active + Overdue Load vs. Monthly Capacity</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
          {memberStats.map(({ member, workloadPercentage, workloadState, isOverloaded, inProgressCount, overdueCount, activeHours, monthlyCapacity }) => {
            const isDeactivated = member.accountStatus === 'deactivated';
            const isPM = member.systemRole === 'project_manager';

            return (
              <button
                key={member.id}
                onClick={() => setSelectedMemberId(member.id)}
                className={`p-3.5 rounded-xl border text-left transition-all relative overflow-hidden flex flex-col justify-between cursor-pointer ${
                  selectedMemberId === member.id 
                    ? 'bg-[#EAF0F7] border-[#D99A24] shadow-md ring-1 ring-[#D99A24]/40' 
                    : isDeactivated
                      ? 'bg-[#F4F6F9] border-[#E2E8F0] opacity-60'
                      : 'bg-[#F4F6F9] border-[#E2E8F0] hover:bg-[#EAF0F7] hover:border-[#CBD5E1]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <div className={`w-7 h-7 rounded-full ${member.avatarColor} text-white font-bold text-xs flex items-center justify-center shrink-0`}>
                      {member.initials}
                    </div>
                    <div className="flex items-center gap-1">
                      {isPM && (
                        <span className="text-[9px] px-1 rounded bg-amber-50 text-amber-800 font-bold border border-amber-200">
                          PM
                        </span>
                      )}
                      <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold font-mono ${
                        isDeactivated ? 'bg-slate-100 text-slate-500' :
                        isOverloaded ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        workloadState === 'Optimal' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        'bg-white text-[#243247] border border-[#E2E8F0]'
                      }`}>
                        {isDeactivated ? 'Inactive' : `${workloadPercentage}%`}
                      </span>
                    </div>
                  </div>

                  <div className="font-bold text-xs text-[#102653] truncate">{member.name}</div>
                  <div
                    className="text-[10px] text-[#B07A14] font-medium leading-tight mt-0.5 line-clamp-2"
                    title={member.jobTitle || member.role}
                  >
                    {member.jobTitle || member.role}
                  </div>
                  <div className="text-[10px] text-[#64748B] font-mono truncate mt-0.5">@{member.username}</div>
                </div>

                <div className="mt-3 pt-2 border-t border-[#E2E8F0]">
                  <div className="w-full h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden mb-1.5">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        isDeactivated ? 'bg-slate-400' :
                        isOverloaded ? 'bg-rose-500' : workloadPercentage > 75 ? 'bg-[#D99A24]' : 'bg-blue-600'
                      }`}
                      style={{ width: `${Math.min(workloadPercentage, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-[#64748B] font-mono">
                    <span>
                      {inProgressCount} active{overdueCount > 0 ? ` • ${overdueCount} late` : ''}
                    </span>
                    <span>{activeHours}/{monthlyCapacity}h</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Member Detail Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Member Card, Profile & Administrative Controls */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-12 h-12 rounded-xl ${activeMemberStat.member.avatarColor} text-white font-bold text-lg flex items-center justify-center shadow`}>
                {activeMemberStat.member.initials}
              </div>
              <div>
                <h3 className="font-bold text-base text-[#102653] flex items-center gap-1.5">
                  {activeMemberStat.member.name}
                  {activeMemberStat.member.systemRole === 'project_manager' && (
                    <ShieldCheck className="w-4 h-4 text-[#D99A24]" />
                  )}
                </h3>
                <p className="text-xs font-semibold text-[#B07A14] leading-snug mt-0.5">
                  {activeMemberStat.member.jobTitle || activeMemberStat.member.role}
                </p>
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  <span className="text-xs text-[#64748B] font-mono">@{activeMemberStat.member.username}</span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${
                    activeMemberStat.member.accountStatus === 'active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    {activeMemberStat.member.accountStatus === 'active' ? 'Active' : 'Deactivated'}
                  </span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold border ${
                    activeMemberStat.member.systemRole === 'project_manager' ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                  }`}>
                    {activeMemberStat.member.systemRole === 'project_manager' ? 'Project Manager' : 'Team Member'}
                  </span>
                </div>
                <div className="mt-2 text-[10px] bg-[#EAF0F7] text-[#102653] px-2 py-0.5 rounded border border-[#CBD5E1] font-medium">
                  <span className="text-[#64748B]">Lead Domain:</span> {activeMemberStat.member.primaryResponsibility}
                </div>
              </div>
            </div>
          </div>

          <div className="text-xs text-[#243247] space-y-1.5 pt-2 border-t border-[#E2E8F0]">
            <div className="flex items-center gap-2 text-[#64748B]">
              <Mail className="w-3.5 h-3.5" />
              <span className="font-mono text-[#243247]">{activeMemberStat.member.email}</span>
            </div>
            <div className="flex items-center gap-2 text-[#64748B]">
              <Building className="w-3.5 h-3.5" />
              <span>Department: <strong className="text-[#102653]">{activeMemberStat.member.department}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-[#64748B]">
              <Clock className="w-3.5 h-3.5" />
              <span>Standard Capacity: <strong className="text-[#102653]">{activeMemberStat.member.capacityHoursPerWeek} hrs/week</strong></span>
            </div>
          </div>

          {/* Quick Member KPI Grid */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            <div className="bg-[#F4F6F9] p-2.5 rounded-xl border border-[#E2E8F0] text-center">
              <span className="text-[10px] text-[#64748B] block">Total Assigned</span>
              <span className="text-lg font-bold text-[#102653] font-mono">{activeMemberStat.totalTasks}</span>
              <span className="text-[9px] text-[#64748B] font-mono block">{activeMemberStat.notStartedCount} not started</span>
            </div>
            <div className="bg-[#F4F6F9] p-2.5 rounded-xl border border-[#E2E8F0] text-center">
              <span className="text-[10px] text-[#64748B] block">Completed</span>
              <span className="text-lg font-bold text-emerald-600 font-mono">{activeMemberStat.completedCount}</span>
            </div>
            <div className="bg-[#F4F6F9] p-2.5 rounded-xl border border-[#E2E8F0] text-center">
              <span className="text-[10px] text-[#64748B] block">Active / Overdue</span>
              <span className="text-lg font-bold text-blue-600 font-mono">
                {activeMemberStat.inProgressCount}
                <span className="text-slate-400 mx-1">/</span>
                <span className={activeMemberStat.overdueCount > 0 ? 'text-rose-600' : 'text-[#64748B]'}>
                  {activeMemberStat.overdueCount}
                </span>
              </span>
            </div>
            <div className="bg-[#F4F6F9] p-2.5 rounded-xl border border-[#E2E8F0] text-center">
              <span className="text-[10px] text-[#64748B] block">Capacity Load</span>
              <span className={`text-lg font-bold font-mono ${
                activeMemberStat.isOverloaded ? 'text-rose-600' : 'text-[#B07A14]'
              }`}>
                {activeMemberStat.workloadPercentage}%
              </span>
              <span className="text-[9px] text-[#64748B] font-mono block">
                {activeMemberStat.workloadState} ({activeMemberStat.remainingEffortHours}h rem)
              </span>
            </div>
          </div>

          {/* PM Account Administration Controls */}
          {currentRole === 'project_manager' && (
            <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] mb-1">
                PM Account Controls
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setEditingMember(activeMemberStat.member)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#CBD5E1] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#D99A24]" />
                  <span>Edit Profile</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleResetPassword(activeMemberStat.member)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#CBD5E1] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                  <span>Reset Password</span>
                </button>
              </div>

              {/* Activate / Deactivate button */}
              {activeMemberStat.member.id !== currentUser.id && (
                <button
                  type="button"
                  onClick={() => handleToggleStatus(activeMemberStat.member)}
                  className={`w-full py-1.5 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    activeMemberStat.member.accountStatus === 'active'
                      ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  {activeMemberStat.member.accountStatus === 'active' ? (
                    <>
                      <UserX className="w-3.5 h-3.5" />
                      <span>Deactivate User Account</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>Reactivate User Account</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Ordered Profile View (Name -> Job Title -> Main Responsibilities -> Assigned Tasks) */}
        <div className="lg:col-span-2 space-y-5 flex flex-col">
          {/* Profile Identity Header + Main Responsibilities */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm space-y-4">
            {/* 1. Team Member Name & 2. Job Title */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <div>
                <h3 className="font-bold text-base text-[#102653] flex items-center gap-2">
                  <span>{activeMemberStat.member.name}</span>
                  {activeMemberStat.member.systemRole === 'project_manager' && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                      Project Manager
                    </span>
                  )}
                </h3>
                <p className="text-xs font-semibold text-[#B07A14] mt-0.5">
                  {activeMemberStat.member.jobTitle || activeMemberStat.member.role}
                </p>
              </div>
              <span className="text-[11px] font-mono text-[#64748B] self-start sm:self-center">
                {activeMemberStat.member.department}
              </span>
            </div>

            {/* 3. Main Responsibilities Section (Collapsible) */}
            <div>
              <button
                type="button"
                onClick={() => setIsResponsibilitiesExpanded((prev) => !prev)}
                className="w-full flex items-center justify-between gap-3 text-left group cursor-pointer"
                aria-expanded={isResponsibilitiesExpanded}
              >
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-[#D99A24] shrink-0" />
                  <div>
                    <h4 className="font-bold text-sm text-[#102653] group-hover:text-[#D99A24] transition-colors">
                      Main Responsibilities
                    </h4>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1]">
                    {(activeMemberStat.member.mainResponsibilities || []).length} Responsibilities
                  </span>
                  {isResponsibilitiesExpanded ? (
                    <ChevronDown className="w-4 h-4 text-[#64748B] group-hover:text-[#102653]" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-[#102653]" />
                  )}
                </div>
              </button>

              {isResponsibilitiesExpanded && (
                <div className="mt-3 pt-3 border-t border-[#E2E8F0]">
                  {activeMemberStat.member.mainResponsibilities &&
                  activeMemberStat.member.mainResponsibilities.length > 0 ? (
                    <ul className="space-y-2 text-xs text-[#243247] leading-relaxed">
                      {activeMemberStat.member.mainResponsibilities.map((resp, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#D99A24] mt-1.5 shrink-0" />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-[#64748B] italic">
                      {activeMemberStat.member.primaryResponsibility}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 4. Assigned Tasks Section (Preserved Exactly As-Is, Collapsible) */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm flex flex-col">
            <button
              type="button"
              onClick={() => setIsAssignedTasksExpanded((prev) => !prev)}
              className={`w-full flex items-center justify-between gap-3 text-left group cursor-pointer ${
                isAssignedTasksExpanded ? 'pb-3 border-b border-[#E2E8F0] mb-3' : ''
              }`}
              aria-expanded={isAssignedTasksExpanded}
            >
              <div className="flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-blue-600 shrink-0" />
                <div>
                  <h4 className="font-bold text-sm text-[#102653] group-hover:text-[#D99A24] transition-colors">
                    Assigned Tasks — {activeMemberStat.member.name}
                  </h4>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-mono font-bold text-[#102653] bg-[#EAF0F7] px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
                  {activeMemberStat.tasks.length} Activities
                </span>
                {isAssignedTasksExpanded ? (
                  <ChevronDown className="w-4 h-4 text-[#64748B] group-hover:text-[#102653]" />
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#64748B] group-hover:text-[#102653]" />
                )}
              </div>
            </button>

            {isAssignedTasksExpanded && (
              <div className="space-y-2.5 overflow-y-auto max-h-[460px] pr-1">
            {activeMemberStat.tasks.map(task => {
              const isEditingEffort = editingEffortTaskId === task.id;
              const ct = classifiedTaskMap.get(task.id);
              const dynStatus = ct?.classification ?? 'Not Started';
              const dynProgress = ct?.hasRecordedProgress ? ct.effectiveProgress : null;
              const dynReason = ct?.reason;

              return (
                <div 
                  key={task.id}
                  className="p-3 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                >
                  <div 
                    onClick={() => onSelectTask(task)}
                    className="flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono font-bold text-[#102653] text-xs">
                        {task.id}
                      </span>
                      <span className="text-[10px] text-[#64748B] font-mono">
                        WBS {task.wbsId}
                      </span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        {task.milestoneId || 'M1'}
                      </span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded border font-bold ${
                        ct?.statusBadgeColor || 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {dynStatus}
                      </span>
                    </div>

                    <h4 className="text-xs font-semibold text-[#243247] truncate">
                      {task.name}
                    </h4>

                    <div className="text-[10px] text-[#64748B] mt-1 flex flex-wrap items-center gap-3">
                      <span>Timeline: {task.startDate} → {task.dueDate}</span>
                      {dynProgress !== null && (
                        <span>
                          Progress:{' '}
                          <strong className="font-mono text-[#102653]">{dynProgress}%</strong>
                        </span>
                      )}
                      {dynReason && <span className="text-[#64748B] italic">{dynReason}</span>}
                    </div>
                  </div>

                  {/* Effort Hours & Reassign Controls */}
                  <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0]">
                    
                    {/* Effort Hours Display / Edit */}
                    {isEditingEffort ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="1"
                          max="400"
                          value={newEffortHours}
                          onChange={(e) => setNewEffortHours(Number(e.target.value))}
                          className="w-16 bg-white border border-[#D99A24] rounded px-1.5 py-0.5 text-xs text-[#243247] font-mono focus:outline-none"
                        />
                        <button
                          onClick={() => handleSaveEffort(task.id)}
                          className="p-1 rounded bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold cursor-pointer"
                          title="Save Hours"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingEffortTaskId(task.id);
                          setNewEffortHours(task.effortHours || 40);
                        }}
                        className="px-2 py-1 rounded bg-white hover:bg-[#EAF0F7] border border-[#CBD5E1] text-[11px] font-mono text-[#243247] hover:text-[#102653] flex items-center gap-1 cursor-pointer"
                        title="Click to edit planned effort hours"
                      >
                        <Clock className="w-3 h-3 text-[#D99A24]" />
                        <span>{task.effortHours || 40}h</span>
                        <Edit3 className="w-2.5 h-2.5 text-[#64748B] ml-0.5" />
                      </button>
                    )}

                    {/* Reassign Button (PM only) */}
                    {currentRole === 'project_manager' && (
                      <button
                        onClick={() => {
                          setReassignModalTaskId(task.id);
                          setTargetMemberName(teamMembers.find(m => m.name !== task.assignedTo)?.name || teamMembers[0].name);
                        }}
                        className="px-2.5 py-1 rounded bg-white hover:bg-[#EAF0F7] border border-[#CBD5E1] text-[#243247] hover:text-[#102653] text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                        title="Reassign Task to Another Member"
                      >
                        <ArrowRightLeft className="w-3 h-3" />
                        <span>Reassign</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {activeMemberStat.tasks.length === 0 && (
              <div className="py-8 text-center text-[#64748B] italic text-xs">
                No tasks assigned to {activeMemberStat.member.name} yet.
              </div>
            )}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Reassign Modal */}
      {reassignModalTaskId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-sm w-full p-5 text-[#243247] shadow-2xl">
            <div className="flex items-center gap-2 text-[#102653] mb-2">
              <ArrowRightLeft className="w-5 h-5 text-[#D99A24]" />
              <h3 className="font-bold text-base">Reassign Task {reassignModalTaskId}</h3>
            </div>
            <p className="text-xs text-[#64748B] mb-3">
              Select a team member to take ownership of this activity:
            </p>
            <select
              value={targetMemberName}
              onChange={(e) => setTargetMemberName(e.target.value)}
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg p-2 text-[#243247] text-xs mb-4 focus:outline-none focus:border-[#D99A24]"
            >
              {teamMembers.map(m => (
                <option key={m.id} value={m.name}>
                  {m.name} (@{m.username})
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setReassignModalTaskId(null)}
                className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReassign}
                className="px-3 py-1.5 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold cursor-pointer"
              >
                Confirm Reassignment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Reset Confirmation Notification Modal */}
      {resetResult && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#D99A24]/50 rounded-2xl max-w-md w-full p-6 text-[#243247] shadow-2xl space-y-3">
            <div className="flex items-center gap-2 text-[#102653] font-bold text-base">
              <KeyRound className="w-5 h-5 text-[#D99A24]" />
              <span>Password Reset Generated</span>
            </div>
            <p className="text-xs text-[#64748B]">
              A temporary password was generated for <strong className="text-[#102653]">{resetResult.name}</strong> (@{resetResult.username}). The user will be required to change it on their next login:
            </p>
            <div className="p-3 bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl font-mono text-emerald-700 font-semibold text-xs flex items-center justify-between">
              <span>{resetResult.tempPassword}</span>
              <button
                type="button"
                onClick={handleCopyResetCredentials}
                className="text-[#64748B] hover:text-[#102653] p-1 cursor-pointer"
                title="Copy Temporary Password"
              >
                {copiedReset ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setResetResult(null)}
                className="px-4 py-1.5 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold text-xs cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Member Profile Modal (PM) */}
      {editingMember && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-md w-full p-6 text-[#243247] shadow-2xl relative">
            <button
              onClick={() => setEditingMember(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-[#F4F6F9] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-bold text-base text-[#102653] mb-3">Edit Team Member Account</h3>

            <form onSubmit={handleSaveEditMember} className="space-y-3 text-xs">
              <div>
                <label className="block text-[#64748B] font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editingMember.name}
                  onChange={(e) => setEditingMember({ ...editingMember, name: e.target.value })}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg p-2 text-[#243247] text-xs focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block text-[#64748B] font-medium mb-1">Username (Must be unique)</label>
                <input
                  type="text"
                  required
                  value={editingMember.username}
                  onChange={(e) => setEditingMember({ ...editingMember, username: e.target.value.toLowerCase().replace(/\s+/g, '') })}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg p-2 text-[#102653] font-mono text-xs focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block text-[#64748B] font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={editingMember.email}
                  onChange={(e) => setEditingMember({ ...editingMember, email: e.target.value })}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg p-2 text-[#243247] text-xs focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block text-[#64748B] font-medium mb-1">Job Title</label>
                <input
                  type="text"
                  required
                  value={editingMember.jobTitle || editingMember.role}
                  onChange={(e) => setEditingMember({ ...editingMember, jobTitle: e.target.value })}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg p-2 text-[#243247] text-xs focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block text-[#64748B] font-medium mb-1">Primary Responsibility / Lead Area</label>
                <input
                  type="text"
                  required
                  value={editingMember.primaryResponsibility}
                  onChange={(e) => setEditingMember({ ...editingMember, primaryResponsibility: e.target.value })}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg p-2 text-[#243247] text-xs focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[#64748B] font-medium mb-1">System Role</label>
                  <select
                    value={editingMember.systemRole}
                    onChange={(e) => setEditingMember({ ...editingMember, systemRole: e.target.value as UserRole })}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg p-2 text-[#243247] text-xs font-semibold focus:outline-none focus:border-[#D99A24]"
                  >
                    <option value="team_member">Team Member</option>
                    <option value="project_manager">Project Manager</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#64748B] font-medium mb-1">Weekly Capacity (hrs)</label>
                  <input
                    type="number"
                    min="10"
                    max="60"
                    value={editingMember.capacityHoursPerWeek}
                    onChange={(e) => setEditingMember({ ...editingMember, capacityHoursPerWeek: Number(e.target.value) })}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg p-2 text-[#243247] text-xs font-mono focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      <AddMemberModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

    </div>
  );
};
