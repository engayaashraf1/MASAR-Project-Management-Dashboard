import React, { useState, useEffect, useMemo } from 'react';
import {
  UsersRound,
  UserPlus,
  Plus,
  Edit3,
  Trash2,
  RotateCcw,
  Search,
  CheckCircle2,
  AlertTriangle,
  X,
  Save,
  ShieldCheck,
  Briefcase,
  ListChecks,
} from 'lucide-react';
import {
  INITIAL_RACI_TEAM_MEMBERS,
  INITIAL_RACI_EXTRA_COLUMNS,
  INITIAL_RACI_TASKS,
  RaciCode,
  RaciTeamMember,
  RaciTaskRow,
} from '../../data/officialTeamRaci';

const STORAGE_KEYS = {
  MEMBERS: 'masar_raci_team_members_v1',
  TASKS: 'masar_raci_tasks_v1',
};

const AVATAR_PALETTE = [
  'bg-indigo-700',
  'bg-teal-700',
  'bg-amber-600',
  'bg-blue-700',
  'bg-rose-700',
  'bg-purple-700',
  'bg-emerald-700',
  'bg-cyan-700',
];

const RACI_STYLES: Record<
  RaciCode,
  { badge: string; select: string; label: string }
> = {
  R: {
    badge: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    select: 'bg-emerald-50 text-emerald-700 border-emerald-300',
    label: 'Responsible',
  },
  A: {
    badge: 'bg-amber-50 text-amber-800 border border-amber-200',
    select: 'bg-amber-50 text-amber-800 border-amber-300',
    label: 'Accountable',
  },
  C: {
    badge: 'bg-sky-50 text-sky-700 border border-sky-200',
    select: 'bg-sky-50 text-sky-700 border-sky-300',
    label: 'Consulted',
  },
  I: {
    badge: 'bg-slate-100 text-slate-700 border border-slate-200',
    select: 'bg-slate-100 text-slate-700 border-slate-300',
    label: 'Informed',
  },
  '': {
    badge: 'bg-[#F4F6F9] text-[#64748B] border border-[#E2E8F0]',
    select: 'bg-[#F4F6F9] text-[#64748B] border-[#CBD5E1]',
    label: 'Unassigned',
  },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const TeamRaciModule: React.FC = () => {
  // Persistent State (browser localStorage only, zero sensitive data)
  const [members, setMembers] = useState<RaciTeamMember[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MEMBERS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback to initial official data
    }
    return INITIAL_RACI_TEAM_MEMBERS;
  });

  const [raciTasks, setRaciTasks] = useState<RaciTaskRow[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback to initial official data
    }
    return INITIAL_RACI_TASKS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(raciTasks));
  }, [raciTasks]);

  // Combined Matrix Columns (Active Team Members + Official Governance Columns)
  const matrixColumns = useMemo(() => {
    const memberCols = members.map((m) => ({
      id: m.id,
      name: m.name,
      role: m.shortRole || m.role,
      isTeamMember: true,
    }));
    const extraCols = INITIAL_RACI_EXTRA_COLUMNS.map((c) => ({
      id: c.id,
      name: c.name,
      role: c.role,
      isTeamMember: false,
    }));
    return [...memberCols, ...extraCols];
  }, [members]);

  // Matrix Filters
  const [taskSearch, setTaskSearch] = useState('');
  const [memberFilter, setMemberFilter] = useState<string>('ALL');

  const filteredTasks = useMemo(() => {
    return raciTasks.filter((t) => {
      if (taskSearch.trim()) {
        const q = taskSearch.toLowerCase();
        if (!t.name.toLowerCase().includes(q)) return false;
      }
      if (memberFilter !== 'ALL') {
        const code = t.assignments[memberFilter];
        if (!code || (code !== 'R' && code !== 'A')) return false;
      }
      return true;
    });
  }, [raciTasks, taskSearch, memberFilter]);

  // Live RACI involvement & assigned tasks per team member
  const memberSummaries = useMemo(() => {
    const map: Record<
      string,
      {
        counts: { R: number; A: number; C: number; I: number };
        primaryTasks: Array<{ id: string; name: string; code: 'R' | 'A' }>;
      }
    > = {};

    members.forEach((m) => {
      map[m.id] = {
        counts: { R: 0, A: 0, C: 0, I: 0 },
        primaryTasks: [],
      };
    });

    raciTasks.forEach((task) => {
      members.forEach((m) => {
        const code = task.assignments[m.id];
        if (code === 'R' || code === 'A' || code === 'C' || code === 'I') {
          map[m.id].counts[code] += 1;
          if (code === 'R' || code === 'A') {
            map[m.id].primaryTasks.push({ id: task.id, name: task.name, code });
          }
        }
      });
    });

    return map;
  }, [members, raciTasks]);

  // ==========================================
  // MODAL STATES
  // ==========================================

  // Member Add/Edit Modal
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<RaciTeamMember | null>(null);
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState('');
  const [memberBackup, setMemberBackup] = useState('');
  const [memberResponsibilities, setMemberResponsibilities] = useState<string[]>(['']);
  const [memberError, setMemberError] = useState('');

  // Member Delete Confirmation Modal
  const [memberToDelete, setMemberToDelete] = useState<RaciTeamMember | null>(null);
  const [deleteStrategy, setDeleteStrategy] = useState<'clear' | 'reassign'>('reassign');
  const [reassignTargetId, setReassignTargetId] = useState<string>('');

  // Task Add/Edit Modal
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<RaciTaskRow | null>(null);
  const [taskNameInput, setTaskNameInput] = useState('');
  const [taskResponsibleId, setTaskResponsibleId] = useState<string>('');
  const [taskAccountableId, setTaskAccountableId] = useState<string>('');
  const [taskConsultedIds, setTaskConsultedIds] = useState<string[]>([]);
  const [taskInformedIds, setTaskInformedIds] = useState<string[]>([]);
  const [taskError, setTaskError] = useState('');

  // Task Delete Confirmation Modal
  const [taskToDelete, setTaskToDelete] = useState<RaciTaskRow | null>(null);

  // Restore Official Data Modal
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);

  // ==========================================
  // MEMBER CRUD HANDLERS
  // ==========================================
  const openAddMemberModal = () => {
    setEditingMember(null);
    setMemberName('');
    setMemberRole('');
    setMemberBackup('');
    setMemberResponsibilities(['']);
    setMemberError('');
    setIsMemberModalOpen(true);
  };

  const openEditMemberModal = (member: RaciTeamMember) => {
    setEditingMember(member);
    setMemberName(member.name);
    setMemberRole(member.role);
    setMemberBackup(member.backup || '');
    setMemberResponsibilities(
      member.responsibilities.length > 0 ? [...member.responsibilities] : ['']
    );
    setMemberError('');
    setIsMemberModalOpen(true);
  };

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = memberName.trim();
    const cleanRole = memberRole.trim();
    const cleanResps = memberResponsibilities.map((r) => r.trim()).filter(Boolean);

    if (!cleanName) {
      setMemberError('Team member name is required.');
      return;
    }
    if (!cleanRole) {
      setMemberError('Assigned project role is required.');
      return;
    }

    if (editingMember) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === editingMember.id
            ? {
                ...m,
                name: cleanName,
                role: cleanRole,
                shortRole: cleanRole,
                backup: memberBackup.trim(),
                responsibilities: cleanResps,
              }
            : m
        )
      );
    } else {
      const newId = `member_${Date.now()}`;
      const avatarColor = AVATAR_PALETTE[members.length % AVATAR_PALETTE.length];
      const newMember: RaciTeamMember = {
        id: newId,
        name: cleanName,
        role: cleanRole,
        shortRole: cleanRole,
        backup: memberBackup.trim(),
        avatarColor,
        responsibilities: cleanResps,
      };
      setMembers((prev) => [...prev, newMember]);
      // Automatically add new column entry to all RACI rows
      setRaciTasks((prev) =>
        prev.map((t) => ({
          ...t,
          assignments: {
            ...t.assignments,
            [newId]: '',
          },
        }))
      );
    }

    setIsMemberModalOpen(false);
  };

  const openDeleteMemberModal = (member: RaciTeamMember) => {
    const remaining = members.filter((m) => m.id !== member.id);
    setMemberToDelete(member);
    if (remaining.length > 0) {
      setDeleteStrategy('reassign');
      setReassignTargetId(remaining[0].id);
    } else {
      setDeleteStrategy('clear');
      setReassignTargetId('');
    }
  };

  const confirmDeleteMember = () => {
    if (!memberToDelete) return;
    const deletedId = memberToDelete.id;
    const deletedName = memberToDelete.name;

    // Update RACI task assignments before removing member column
    setRaciTasks((prev) =>
      prev.map((task) => {
        const nextAssignments = { ...task.assignments };
        const oldRole = nextAssignments[deletedId];
        if (
          deleteStrategy === 'reassign' &&
          reassignTargetId &&
          oldRole &&
          !nextAssignments[reassignTargetId]
        ) {
          nextAssignments[reassignTargetId] = oldRole;
        } else if (
          deleteStrategy === 'reassign' &&
          reassignTargetId &&
          (oldRole === 'R' || oldRole === 'A')
        ) {
          nextAssignments[reassignTargetId] = oldRole;
        }
        delete nextAssignments[deletedId];
        return { ...task, assignments: nextAssignments };
      })
    );

    setMembers((prev) =>
      prev
        .filter((m) => m.id !== deletedId)
        .map((m) => (m.backup === deletedName ? { ...m, backup: '' } : m))
    );

    if (memberFilter === deletedId) {
      setMemberFilter('ALL');
    }
    setMemberToDelete(null);
  };

  // ==========================================
  // RACI TASK & ASSIGNMENT HANDLERS
  // ==========================================
  const handleCellChange = (taskId: string, colId: string, nextValue: RaciCode) => {
    setRaciTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              assignments: {
                ...t.assignments,
                [colId]: nextValue,
              },
            }
          : t
      )
    );
  };

  const openAddTaskModal = () => {
    setEditingTask(null);
    setTaskNameInput('');
    setTaskResponsibleId(members[0]?.id || '');
    setTaskAccountableId(members[0]?.id || '');
    setTaskConsultedIds([]);
    setTaskInformedIds([]);
    setTaskError('');
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (task: RaciTaskRow) => {
    setEditingTask(task);
    setTaskNameInput(task.name);

    let rId = '';
    let aId = '';
    const cIds: string[] = [];
    const iIds: string[] = [];

    matrixColumns.forEach((col) => {
      const code = task.assignments[col.id];
      if (code === 'R' && !rId) rId = col.id;
      else if (code === 'A' && !aId) aId = col.id;
      else if (code === 'C') cIds.push(col.id);
      else if (code === 'I') iIds.push(col.id);
    });

    setTaskResponsibleId(rId);
    setTaskAccountableId(aId);
    setTaskConsultedIds(cIds);
    setTaskInformedIds(iIds);
    setTaskError('');
    setIsTaskModalOpen(true);
  };

  const toggleMultiSelection = (
    id: string,
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    otherList: string[],
    setOtherList: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    if (list.includes(id)) {
      setList(list.filter((item) => item !== id));
    } else {
      setList([...list, id]);
      if (otherList.includes(id)) {
        setOtherList(otherList.filter((item) => item !== id));
      }
    }
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = taskNameInput.trim();
    if (!cleanName) {
      setTaskError('Task / Activity name is required.');
      return;
    }

    const assignments: Record<string, RaciCode> = {};
    matrixColumns.forEach((col) => {
      if (col.id === taskResponsibleId) {
        assignments[col.id] = 'R';
      } else if (col.id === taskAccountableId) {
        assignments[col.id] = 'A';
      } else if (taskConsultedIds.includes(col.id)) {
        assignments[col.id] = 'C';
      } else if (taskInformedIds.includes(col.id)) {
        assignments[col.id] = 'I';
      } else {
        assignments[col.id] = '';
      }
    });

    if (editingTask) {
      setRaciTasks((prev) =>
        prev.map((t) =>
          t.id === editingTask.id ? { ...t, name: cleanName, assignments } : t
        )
      );
    } else {
      const newTask: RaciTaskRow = {
        id: `raci-${Date.now()}`,
        name: cleanName,
        assignments,
      };
      setRaciTasks((prev) => [...prev, newTask]);
    }

    setIsTaskModalOpen(false);
  };

  const confirmDeleteTask = () => {
    if (!taskToDelete) return;
    setRaciTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id));
    setTaskToDelete(null);
  };

  const handleRestoreOfficialData = () => {
    setMembers(INITIAL_RACI_TEAM_MEMBERS);
    setRaciTasks(INITIAL_RACI_TASKS);
    setMemberFilter('ALL');
    setTaskSearch('');
    localStorage.removeItem(STORAGE_KEYS.MEMBERS);
    localStorage.removeItem(STORAGE_KEYS.TASKS);
    setIsRestoreModalOpen(false);
  };

  const assignedCountForDeleteTarget = memberToDelete
    ? raciTasks.filter((t) => Boolean(t.assignments[memberToDelete.id])).length
    : 0;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <UsersRound className="w-5 h-5 text-[#D99A24]" />
              Team & RACI Matrix
            </h2>
            <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
              {members.length} Team Members • {raciTasks.length} Activities
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsRestoreModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#CBD5E1] text-xs font-medium text-[#243247] hover:text-[#102653] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#D99A24]" />
            <span>Restore Original Data</span>
          </button>

          <button
            type="button"
            onClick={openAddMemberModal}
            className="px-3.5 py-2 rounded-xl bg-[#102653] hover:bg-[#1B3A75] text-white font-semibold text-xs shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Team Member</span>
          </button>

          <button
            type="button"
            onClick={openAddTaskModal}
            className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SECTION ONE – TEAM MEMBERS & RESPONSIBILITIES */}
      {/* ===================================================================== */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#102653] flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-[#D99A24]" />
              Team Members & Responsibilities
            </h3>
          </div>
          {memberFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => setMemberFilter('ALL')}
              className="text-xs text-[#B07A14] hover:text-[#102653] font-semibold underline self-start sm:self-auto cursor-pointer"
            >
              Showing matrix R/A tasks for selected member • Clear filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {members.map((member) => {
            const summary = memberSummaries[member.id] || {
              counts: { R: 0, A: 0, C: 0, I: 0 },
              primaryTasks: [],
            };
            const isFiltered = memberFilter === member.id;

            return (
              <div
                key={member.id}
                className={`bg-white border rounded-2xl p-5 shadow-sm flex flex-col justify-between transition-all ${
                  isFiltered
                    ? 'border-[#D99A24] ring-1 ring-[#D99A24]/40'
                    : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl ${member.avatarColor} text-white font-bold text-sm flex items-center justify-center shrink-0 shadow`}
                      >
                        {getInitials(member.name)}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-[#102653] truncate">
                          {member.name}
                        </h4>
                        <p className="text-[11px] font-semibold text-[#B07A14] leading-snug mt-0.5">
                          {member.role}
                        </p>
                        {member.backup && (
                          <p className="text-[10px] text-[#64748B] mt-0.5">
                            Backup: <span className="text-[#243247] font-medium">{member.backup}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditMemberModal(member)}
                        className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] border border-[#E2E8F0] transition-colors cursor-pointer"
                        title="Edit Member & Responsibilities"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openDeleteMemberModal(member)}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                        title="Delete Team Member"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Main Responsibilities */}
                  <div className="py-3.5 border-b border-[#E2E8F0]">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase tracking-wider font-bold text-[#64748B]">
                        Main Responsibilities ({member.responsibilities.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => openEditMemberModal(member)}
                        className="text-[10px] text-[#B07A14] hover:text-[#102653] font-semibold cursor-pointer"
                      >
                        + Edit / Assign
                      </button>
                    </div>
                    {member.responsibilities.length > 0 ? (
                      <ul className="space-y-1.5 text-xs text-[#243247] leading-snug">
                        {member.responsibilities.map((resp, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D99A24] mt-1.5 shrink-0" />
                            <span>{resp}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-[#64748B] italic">
                        No responsibilities assigned.
                      </p>
                    )}
                  </div>
                </div>

                {/* Assigned Tasks & RACI Involvement Footer */}
                <div className="pt-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-[#64748B]">
                      RACI Involvement
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setMemberFilter(isFiltered ? 'ALL' : member.id)
                      }
                      className="text-[10px] font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      {isFiltered ? 'Show All Tasks' : `Filter R/A (${summary.counts.R + summary.counts.A})`}
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 text-center font-mono text-[11px]">
                    <div className={`py-1 px-1.5 rounded-lg ${RACI_STYLES.R.badge}`}>
                      <span className="font-bold">R</span>: {summary.counts.R}
                    </div>
                    <div className={`py-1 px-1.5 rounded-lg ${RACI_STYLES.A.badge}`}>
                      <span className="font-bold">A</span>: {summary.counts.A}
                    </div>
                    <div className={`py-1 px-1.5 rounded-lg ${RACI_STYLES.C.badge}`}>
                      <span className="font-bold">C</span>: {summary.counts.C}
                    </div>
                    <div className={`py-1 px-1.5 rounded-lg ${RACI_STYLES.I.badge}`}>
                      <span className="font-bold">I</span>: {summary.counts.I}
                    </div>
                  </div>

                  {/* Primary R/A Assigned Tasks Preview */}
                  {summary.primaryTasks.length > 0 && (
                    <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-2.5 space-y-1 max-h-28 overflow-y-auto">
                      <div className="text-[10px] font-semibold text-[#64748B] mb-1">
                        Primary Activities (R / A):
                      </div>
                      {summary.primaryTasks.map((pt) => (
                        <div
                          key={pt.id}
                          className="flex items-start gap-1.5 text-[11px] text-[#243247] leading-snug"
                        >
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold shrink-0 mt-0.5 ${
                              RACI_STYLES[pt.code].badge
                            }`}
                          >
                            {pt.code}
                          </span>
                          <span className="line-clamp-1" title={pt.name}>
                            {pt.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SECTION TWO – INTERACTIVE RACI MATRIX */}
      {/* ===================================================================== */}
      <section className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
        {/* Matrix Toolbar & Legend */}
        <div className="p-4 lg:p-5 bg-[#EAF0F7] border-b border-[#E2E8F0] space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-[#102653] flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-[#D99A24]" />
                MASAR Project RACI Matrix
                <span className="text-xs bg-white text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
                  {filteredTasks.length} of {raciTasks.length} Tasks
                </span>
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={taskSearch}
                  onChange={(e) => setTaskSearch(e.target.value)}
                  placeholder="Search tasks..."
                  className="bg-white border border-[#CBD5E1] text-[#243247] rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <button
                type="button"
                onClick={openAddTaskModal}
                className="px-3.5 py-1.5 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Task</span>
              </button>
            </div>
          </div>

          {/* RACI Color Legend */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#CBD5E1] text-[11px]">
            <span className="text-[#64748B] font-semibold uppercase tracking-wider text-[10px]">
              Legend:
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md font-medium ${RACI_STYLES.R.badge}`}>
              <strong className="font-mono">R</strong> – Responsible
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md font-medium ${RACI_STYLES.A.badge}`}>
              <strong className="font-mono">A</strong> – Accountable
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md font-medium ${RACI_STYLES.C.badge}`}>
              <strong className="font-mono">C</strong> – Consulted
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md font-medium ${RACI_STYLES.I.badge}`}>
              <strong className="font-mono">I</strong> – Informed
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white text-[#64748B] border border-[#CBD5E1]">
              <strong className="font-mono">—</strong> Blank / Not Assigned
            </span>
          </div>
        </div>

        {/* Matrix Table (Horizontal & Vertical Scrollable) */}
        <div className="overflow-x-auto max-h-[680px] overflow-y-auto">
          <table className="w-full text-left text-xs text-[#243247] border-collapse">
            <thead className="sticky top-0 z-20 bg-[#EAF0F7] text-[#102653] border-b border-[#CBD5E1] shadow-sm">
              <tr>
                <th className="sticky left-0 z-30 bg-[#EAF0F7] py-3 px-4 min-w-[270px] border-r border-[#CBD5E1] font-bold text-[11px] uppercase tracking-wider text-[#102653]">
                  Activity / Task
                </th>
                {matrixColumns.map((col) => (
                  <th
                    key={col.id}
                    className="py-3 px-2.5 text-center min-w-[125px] border-r border-[#CBD5E1] align-top"
                  >
                    <div className="font-bold text-[11px] text-[#102653] leading-tight">
                      {col.name}
                    </div>
                    <div className="text-[10px] font-normal text-[#64748B] leading-tight mt-1">
                      {col.role}
                    </div>
                  </th>
                ))}
                <th className="py-3 px-3 text-right min-w-[90px] font-bold text-[11px] uppercase tracking-wider text-[#64748B]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredTasks.length === 0 ? (
                <tr>
                  <td
                    colSpan={matrixColumns.length + 2}
                    className="py-10 text-center text-[#64748B] text-xs"
                  >
                    No matching RACI tasks found. Try clearing your filter or adding a new task.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task, idx) => {
                  const rowBg = idx % 2 === 0 ? 'bg-white' : 'bg-[#F4F6F9]';
                  return (
                  <tr
                    key={task.id}
                    className={`transition-colors ${rowBg} hover:bg-[#EAF0F7]/70`}
                  >
                    <td className={`sticky left-0 z-10 ${rowBg} py-2.5 px-4 border-r border-[#E2E8F0] font-medium text-[#102653]`}>
                      <div className="flex items-start gap-2">
                        <span className="text-[10px] font-mono text-[#64748B] mt-0.5 shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="leading-snug">{task.name}</span>
                      </div>
                    </td>

                    {matrixColumns.map((col) => {
                      const val = (task.assignments[col.id] || '') as RaciCode;
                      const style = RACI_STYLES[val] || RACI_STYLES[''];
                      return (
                        <td
                          key={col.id}
                          className="py-2 px-2 text-center border-r border-[#E2E8F0]"
                        >
                          <select
                            aria-label={`${task.name} – ${col.name}`}
                            value={val}
                            onChange={(e) =>
                              handleCellChange(
                                task.id,
                                col.id,
                                e.target.value as RaciCode
                              )
                            }
                            className={`w-14 text-center font-mono font-bold text-xs rounded-lg px-1 py-1 border cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D99A24]/60 transition-colors ${style.select}`}
                          >
                            <option value="" className="bg-white text-slate-500">
                              —
                            </option>
                            <option value="R" className="bg-white text-emerald-700">
                              R
                            </option>
                            <option value="A" className="bg-white text-amber-800">
                              A
                            </option>
                            <option value="C" className="bg-white text-sky-700">
                              C
                            </option>
                            <option value="I" className="bg-white text-slate-700">
                              I
                            </option>
                          </select>
                        </td>
                      );
                    })}

                    <td className="py-2 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditTaskModal(task)}
                          className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] border border-[#E2E8F0] transition-colors cursor-pointer"
                          title="Edit Task & RACI Assignments"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setTaskToDelete(task)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                          title="Delete Task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* MODAL 1: ADD / EDIT TEAM MEMBER & RESPONSIBILITIES */}
      {/* ===================================================================== */}
      {isMemberModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-xl w-full shadow-2xl text-[#243247] my-8 overflow-hidden">
            <div className="px-6 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#102653]">
                    {editingMember
                      ? `Edit Team Member: ${editingMember.name}`
                      : 'Add New Team Member'}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMemberModalOpen(false)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveMember}
              className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs"
            >
              {memberError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{memberError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#243247] font-medium mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={memberName}
                    onChange={(e) => setMemberName(e.target.value)}
                    placeholder="e.g. Omar Khaled"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[#243247] font-medium mb-1">
                    Backup Person (Optional)
                  </label>
                  <input
                    type="text"
                    value={memberBackup}
                    onChange={(e) => setMemberBackup(e.target.value)}
                    placeholder="e.g. Aya Ashraf"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#243247] font-medium mb-1">
                  Assigned Project Role *
                </label>
                <input
                  type="text"
                  required
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value)}
                  placeholder="e.g. UI/UX Design Lead"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[#243247] font-medium">
                    Main Responsibilities
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setMemberResponsibilities([...memberResponsibilities, ''])
                    }
                    className="text-[11px] font-semibold text-[#B07A14] hover:text-[#102653] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Responsibility</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {memberResponsibilities.map((resp, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={resp}
                        onChange={(e) => {
                          const updated = [...memberResponsibilities];
                          updated[idx] = e.target.value;
                          setMemberResponsibilities(updated);
                        }}
                        placeholder={`Responsibility #${idx + 1}`}
                        className="flex-1 bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs"
                      />
                      {memberResponsibilities.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setMemberResponsibilities(
                              memberResponsibilities.filter((_, i) => i !== idx)
                            )
                          }
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer"
                          title="Remove responsibility"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsMemberModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingMember ? 'Save Member' : 'Add Member'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: DELETE TEAM MEMBER (WITH ASSIGNMENT HANDLING) */}
      {/* ===================================================================== */}
      {memberToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-md w-full p-5 text-[#243247] shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-rose-600">
              <Trash2 className="w-5 h-5" />
              <h3 className="font-bold text-base">
                Remove {memberToDelete.name}?
              </h3>
            </div>

            <p className="text-xs text-[#64748B] leading-relaxed">
              <strong className="text-[#102653]">{memberToDelete.name}</strong> currently has{' '}
              <strong className="text-[#B07A14]">
                {assignedCountForDeleteTarget} RACI task assignment
                {assignedCountForDeleteTarget === 1 ? '' : 's'}
              </strong>{' '}
              in the matrix. How would you like to handle their existing assignments before removing them?
            </p>

            {assignedCountForDeleteTarget > 0 && (
              <div className="space-y-2.5 bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3 text-xs">
                {members.filter((m) => m.id !== memberToDelete.id).length > 0 && (
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="deleteStrategy"
                      checked={deleteStrategy === 'reassign'}
                      onChange={() => setDeleteStrategy('reassign')}
                      className="mt-0.5 accent-[#D99A24]"
                    />
                    <div className="flex-1 space-y-1.5">
                      <span className="font-semibold text-[#102653] block">
                        Reassign their RACI roles to another team member
                      </span>
                      {deleteStrategy === 'reassign' && (
                        <select
                          value={reassignTargetId}
                          onChange={(e) => setReassignTargetId(e.target.value)}
                          className="w-full bg-white border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[#243247] text-xs focus:outline-none focus:border-[#D99A24]"
                        >
                          {members
                            .filter((m) => m.id !== memberToDelete.id)
                            .map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name} ({m.role})
                              </option>
                            ))}
                        </select>
                      )}
                    </div>
                  </label>
                )}

                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="deleteStrategy"
                    checked={deleteStrategy === 'clear'}
                    onChange={() => setDeleteStrategy('clear')}
                    className="mt-0.5 accent-rose-600"
                  />
                  <span className="font-semibold text-[#243247]">
                    Clear all RACI assignments for this member
                  </span>
                </label>
              </div>
            )}

            <div className="flex justify-end gap-2 text-xs pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={() => setMemberToDelete(null)}
                className="px-3.5 py-2 rounded-xl border border-[#CBD5E1] text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteMember}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                Confirm Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: ADD / EDIT RACI TASK */}
      {/* ===================================================================== */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-2xl w-full shadow-2xl text-[#243247] my-8 overflow-hidden">
            <div className="px-6 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-50 text-[#D99A24] border border-amber-200 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#102653]">
                    {editingTask ? 'Edit RACI Task & Assignments' : 'Add New RACI Task'}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Assign Responsible (R), Accountable (A), Consulted (C), and Informed (I) members
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTaskModalOpen(false)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveTask}
              className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs"
            >
              {taskError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{taskError}</span>
                </div>
              )}

              <div>
                <label className="block text-[#243247] font-medium mb-1">
                  Task / Activity Name *
                </label>
                <input
                  type="text"
                  required
                  value={taskNameInput}
                  onChange={(e) => setTaskNameInput(e.target.value)}
                  placeholder="e.g. Conduct Mid-Pilot Security Review"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-emerald-700 font-semibold mb-1">
                    R – Responsible
                  </label>
                  <select
                    value={taskResponsibleId}
                    onChange={(e) => {
                      const nextR = e.target.value;
                      setTaskResponsibleId(nextR);
                      if (nextR === taskAccountableId) setTaskAccountableId('');
                      setTaskConsultedIds((prev) => prev.filter((id) => id !== nextR));
                      setTaskInformedIds((prev) => prev.filter((id) => id !== nextR));
                    }}
                    className="w-full bg-[#F4F6F9] border border-emerald-300 rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-emerald-600 text-xs"
                  >
                    <option value="">— Unassigned —</option>
                    {matrixColumns.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.name} ({col.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-amber-800 font-semibold mb-1">
                    A – Accountable
                  </label>
                  <select
                    value={taskAccountableId}
                    onChange={(e) => {
                      const nextA = e.target.value;
                      setTaskAccountableId(nextA);
                      if (nextA === taskResponsibleId) setTaskResponsibleId('');
                      setTaskConsultedIds((prev) => prev.filter((id) => id !== nextA));
                      setTaskInformedIds((prev) => prev.filter((id) => id !== nextA));
                    }}
                    className="w-full bg-[#F4F6F9] border border-amber-300 rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs"
                  >
                    <option value="">— Unassigned —</option>
                    {matrixColumns.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.name} ({col.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* C – Consulted Multi-select */}
              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                <label className="block text-sky-700 font-semibold mb-2">
                  C – Consulted Members (Select Multiple)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {matrixColumns.map((col) => {
                    const disabled =
                      col.id === taskResponsibleId || col.id === taskAccountableId;
                    const checked = taskConsultedIds.includes(col.id);
                    return (
                      <label
                        key={col.id}
                        className={`flex items-center gap-2 p-2 rounded-lg border text-xs transition-colors ${
                          disabled
                            ? 'bg-slate-100 border-[#E2E8F0] text-slate-400 cursor-not-allowed'
                            : checked
                            ? 'bg-sky-50 border-sky-300 text-[#102653] font-semibold cursor-pointer'
                            : 'bg-white border-[#E2E8F0] text-[#243247] hover:border-[#CBD5E1] cursor-pointer'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={disabled}
                          checked={checked}
                          onChange={() =>
                            toggleMultiSelection(
                              col.id,
                              taskConsultedIds,
                              setTaskConsultedIds,
                              taskInformedIds,
                              setTaskInformedIds
                            )
                          }
                          className="accent-sky-600"
                        />
                        <span className="truncate">{col.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* I – Informed Multi-select */}
              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                <label className="block text-[#102653] font-semibold mb-2">
                  I – Informed Members (Select Multiple)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {matrixColumns.map((col) => {
                    const disabled =
                      col.id === taskResponsibleId || col.id === taskAccountableId;
                    const checked = taskInformedIds.includes(col.id);
                    return (
                      <label
                        key={col.id}
                        className={`flex items-center gap-2 p-2 rounded-lg border text-xs transition-colors ${
                          disabled
                            ? 'bg-slate-100 border-[#E2E8F0] text-slate-400 cursor-not-allowed'
                            : checked
                            ? 'bg-[#EAF0F7] border-[#CBD5E1] text-[#102653] font-semibold cursor-pointer'
                            : 'bg-white border-[#E2E8F0] text-[#243247] hover:border-[#CBD5E1] cursor-pointer'
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={disabled}
                          checked={checked}
                          onChange={() =>
                            toggleMultiSelection(
                              col.id,
                              taskInformedIds,
                              setTaskInformedIds,
                              taskConsultedIds,
                              setTaskConsultedIds
                            )
                          }
                          className="accent-[#102653]"
                        />
                        <span className="truncate">{col.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingTask ? 'Save Changes' : 'Add Task to Matrix'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 4: DELETE TASK CONFIRMATION */}
      {/* ===================================================================== */}
      {taskToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-sm w-full p-5 text-[#243247] shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-rose-600">
              <Trash2 className="w-5 h-5" />
              <h3 className="font-bold text-base">Delete RACI Task?</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Are you sure you want to remove{' '}
              <strong className="text-[#102653]">"{taskToDelete.name}"</strong> from the RACI Matrix?
            </p>
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setTaskToDelete(null)}
                className="px-3.5 py-1.5 rounded-xl border border-[#CBD5E1] text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteTask}
                className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 5: RESTORE OFFICIAL DATA CONFIRMATION */}
      {/* ===================================================================== */}
      {isRestoreModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-md w-full p-5 text-[#243247] shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-[#102653]">
              <RotateCcw className="w-5 h-5 text-[#D99A24]" />
              <h3 className="font-bold text-base">Restore Official Team & RACI Data?</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Restore the 6 original MASAR team members, their responsibilities, and all 38 RACI Matrix assignments to the original baseline?
            </p>
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setIsRestoreModalOpen(false)}
                className="px-3.5 py-1.5 rounded-xl border border-[#CBD5E1] text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRestoreOfficialData}
                className="px-4 py-1.5 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Restore Original Data</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
