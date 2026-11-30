import React, { useState, useEffect, useMemo } from 'react';
import {
  PackageCheck,
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  RotateCcw,
  ArrowUpDown,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Circle,
  X,
  Save,
  ChevronDown,
  ChevronUp,
  FileText,
  Download,
  Layers,
  History,
  CheckSquare,
  Square,
  Percent,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import {
  DELIVERABLE_STATUS_OPTIONS,
  DeliverableRecord,
  DeliverableStatus,
  formatDeliverableDate,
  INITIAL_DELIVERABLES_REGISTER,
  OFFICIAL_DELIVERABLES_PDF_FILENAME,
  OFFICIAL_DELIVERABLES_PDF_URL,
} from '../../data/officialDeliverablesRegister';

const STORAGE_KEY = 'masar_deliverables_register_v2';
const VIEW_MODE_STORAGE_KEY = 'masar_deliverables_view_mode_v2';
const PROJECT_START_DATE = '2027-01-01';
const PROJECT_START_JANUARY_END = '2027-01-31';

export type DeliverablesViewMode = 'cumulative' | 'full';

const STATUS_BADGE_STYLES: Record<DeliverableStatus, string> = {
  Finished: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  'Not Finished': 'bg-amber-50 text-amber-800 border border-amber-200',
};

type DueDateSortOption = 'due_asc' | 'due_desc' | 'id_asc';

function normalizeStatus(status: unknown): DeliverableStatus {
  return status === 'Not Finished' ? 'Not Finished' : 'Finished';
}

function generateNextDeliverableId(items: DeliverableRecord[]): string {
  const maxNum = items.reduce((max, item) => {
    const match = item.id.trim().match(/^D(\d+)$/i);
    if (!match) return max;
    const num = parseInt(match[1], 10);
    return !isNaN(num) && num > max ? num : max;
  }, 0);
  return `D${maxNum + 1}`;
}

function getDeliverableNumericId(id: string): number {
  const match = id.trim().match(/^D(\d+)$/i);
  return match ? parseInt(match[1], 10) : Number.MAX_SAFE_INTEGER;
}

export const DeliverablesRegisterModule: React.FC = () => {
  const { teamMembers, simulatedDate, setSimulatedDate, currentRole } = useProject();

  const [deliverables, setDeliverables] = useState<DeliverableRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => ({
            ...item,
            status: normalizeStatus(item?.status),
          }));
        }
      }
    } catch {
      // Fallback to official baseline
    }
    return INITIAL_DELIVERABLES_REGISTER;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(deliverables));
    } catch {
      // Ignore storage quota issues
    }
  }, [deliverables]);

  // View Mode integrated with Dashboard Reporting Date (default: Cumulative View)
  const [viewMode, setViewMode] = useState<DeliverablesViewMode>(() => {
    try {
      const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      if (saved === 'cumulative' || saved === 'full') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'cumulative';
  });

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, viewMode);
    } catch {
      // ignore
    }
  }, [viewMode]);

  const [savedOutOfWindowNotice, setSavedOutOfWindowNotice] = useState<{
    id: string;
    dueDate: string;
  } | null>(null);

  // Filters & Sorting (default: earliest due date ascending)
  const [searchQuery, setSearchQuery] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | DeliverableStatus>('ALL');
  const [sortOption, setSortOption] = useState<DueDateSortOption>('due_asc');

  // Expanded Acceptance Criteria rows
  const [expandedCriteriaIds, setExpandedCriteriaIds] = useState<Record<string, boolean>>({});

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingOriginalId, setEditingOriginalId] = useState<string | null>(null);
  const [formState, setFormState] = useState<DeliverableRecord>({
    id: '',
    name: '',
    owner: teamMembers[0]?.name || '',
    dueDate: '2027-01-14',
    acceptanceCriteria: '',
    approver: teamMembers[0]?.name || '',
    status: 'Finished',
  });
  const [formError, setFormError] = useState('');

  const [viewingDeliverable, setViewingDeliverable] = useState<DeliverableRecord | null>(null);
  const [deletingDeliverable, setDeletingDeliverable] = useState<DeliverableRecord | null>(null);
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);

  // Escape handler for modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPdfPreviewOpen) setIsPdfPreviewOpen(false);
        else if (deletingDeliverable) setDeletingDeliverable(null);
        else if (viewingDeliverable) setViewingDeliverable(null);
        else if (isFormModalOpen) setIsFormModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPdfPreviewOpen, deletingDeliverable, viewingDeliverable, isFormModalOpen]);

  const isBeforeProjectStart = simulatedDate < PROJECT_START_DATE;

  // Counts across Cumulative vs Full Project View
  const viewModeCounts = useMemo(() => {
    const cumulative = deliverables.filter(
      (d) => Boolean(d.dueDate) && d.dueDate <= simulatedDate
    ).length;
    const full = deliverables.length;
    return { cumulative, full };
  }, [deliverables, simulatedDate]);

  // Step 1: Scope deliverables strictly by Cumulative (<= Reporting Date) or Full Project View
  const scopeFilteredDeliverables = useMemo(() => {
    if (viewMode === 'cumulative') {
      return deliverables.filter((d) => Boolean(d.dueDate) && d.dueDate <= simulatedDate);
    }
    return deliverables;
  }, [deliverables, viewMode, simulatedDate]);

  // Step 2: Dynamic Progress Summary based strictly on currently visible scope
  const summaryStats = useMemo(() => {
    const total = scopeFilteredDeliverables.length;
    const finished = scopeFilteredDeliverables.filter((d) => d.status === 'Finished').length;
    const notFinished = scopeFilteredDeliverables.filter((d) => d.status === 'Not Finished').length;
    const completionPercentage = total > 0 ? Math.round((finished / total) * 100) : 0;

    return {
      total,
      finished,
      notFinished,
      completionPercentage,
    };
  }, [scopeFilteredDeliverables]);

  // Owner dropdown options derived from current scope
  const uniqueOwners = useMemo(() => {
    const set = new Set<string>();
    scopeFilteredDeliverables.forEach((d) => {
      if (d.owner) set.add(d.owner);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [scopeFilteredDeliverables]);

  // Auto-reset owner filter if selected owner does not exist in updated Reporting Date scope
  useEffect(() => {
    if (ownerFilter !== 'ALL' && !uniqueOwners.includes(ownerFilter)) {
      setOwnerFilter('ALL');
    }
  }, [uniqueOwners, ownerFilter]);

  // Step 3: Apply search, owner, status filters & sorting (default: due_asc)
  const filteredDeliverables = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = scopeFilteredDeliverables.filter((d) => {
      if (q) {
        const matchIdOrName =
          d.id.toLowerCase().includes(q) || d.name.toLowerCase().includes(q);
        if (!matchIdOrName) return false;
      }

      if (ownerFilter !== 'ALL' && d.owner !== ownerFilter) {
        return false;
      }

      if (statusFilter !== 'ALL' && d.status !== statusFilter) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortOption === 'due_asc') {
        return (
          a.dueDate.localeCompare(b.dueDate) ||
          getDeliverableNumericId(a.id) - getDeliverableNumericId(b.id)
        );
      }
      if (sortOption === 'due_desc') {
        return (
          b.dueDate.localeCompare(a.dueDate) ||
          getDeliverableNumericId(a.id) - getDeliverableNumericId(b.id)
        );
      }
      return (
        getDeliverableNumericId(a.id) - getDeliverableNumericId(b.id) ||
        a.id.localeCompare(b.id)
      );
    });
  }, [scopeFilteredDeliverables, searchQuery, ownerFilter, statusFilter, sortOption]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    ownerFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    sortOption !== 'due_asc';

  const handleClearFilters = () => {
    setSearchQuery('');
    setOwnerFilter('ALL');
    setStatusFilter('ALL');
    setSortOption('due_asc');
  };

  const handleGoToProjectStart = () => {
    setSimulatedDate(PROJECT_START_JANUARY_END);
    handleClearFilters();
    setViewMode('cumulative');
  };

  // Team member avatar lookup
  const getMemberByName = (name: string) =>
    teamMembers.find((m) => m.name.toLowerCase() === name.trim().toLowerCase());

  // Open Add Deliverable Modal (defaults status to 'Finished')
  const handleOpenAddModal = () => {
    const defaultOwner = teamMembers[0]?.name || 'Aya Ashraf';
    const defaultApprover =
      teamMembers.find((m) => m.systemRole === 'project_manager')?.name || defaultOwner;
    setEditingOriginalId(null);
    setFormState({
      id: generateNextDeliverableId(deliverables),
      name: '',
      owner: defaultOwner,
      dueDate: simulatedDate >= PROJECT_START_DATE ? simulatedDate : '2027-01-31',
      acceptanceCriteria: '',
      approver: defaultApprover,
      status: 'Finished',
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  // Open Edit Deliverable Modal
  const handleOpenEditModal = (d: DeliverableRecord) => {
    setEditingOriginalId(d.id);
    setFormState({ ...d });
    setFormError('');
    setIsFormModalOpen(true);
  };

  // Save Add / Edit Form
  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedId = formState.id.trim();
    const trimmedName = formState.name.trim();
    const trimmedOwner = formState.owner.trim();
    const trimmedDueDate = formState.dueDate.trim();
    const trimmedCriteria = formState.acceptanceCriteria.trim();
    const trimmedApprover = formState.approver.trim();

    if (!trimmedId) {
      setFormError('Deliverable ID is required (e.g., D22).');
      return;
    }
    if (!trimmedName) {
      setFormError('Deliverable Name is required.');
      return;
    }
    if (!trimmedOwner) {
      setFormError('Owner is required.');
      return;
    }
    if (!trimmedDueDate) {
      setFormError('Due Date is required.');
      return;
    }
    if (!trimmedCriteria) {
      setFormError('Acceptance Criteria / Evidence is required.');
      return;
    }
    if (!trimmedApprover) {
      setFormError('Approver is required.');
      return;
    }

    const duplicate = deliverables.some(
      (item) =>
        item.id.trim().toLowerCase() === trimmedId.toLowerCase() &&
        item.id.trim().toLowerCase() !== (editingOriginalId || '').trim().toLowerCase()
    );
    if (duplicate) {
      setFormError(`A deliverable with ID "${trimmedId}" already exists. Please use a unique ID.`);
      return;
    }

    const normalizedRecord: DeliverableRecord = {
      id: trimmedId,
      name: trimmedName,
      owner: trimmedOwner,
      dueDate: trimmedDueDate,
      acceptanceCriteria: trimmedCriteria,
      approver: trimmedApprover,
      status: normalizeStatus(formState.status),
    };

    if (editingOriginalId) {
      setDeliverables((prev) =>
        prev.map((item) => (item.id === editingOriginalId ? normalizedRecord : item))
      );
    } else {
      setDeliverables((prev) => [...prev, normalizedRecord]);
    }

    const isVisibleInCurrentView =
      viewMode === 'full' || normalizedRecord.dueDate <= simulatedDate;

    if (!isVisibleInCurrentView) {
      setSavedOutOfWindowNotice({
        id: normalizedRecord.id,
        dueDate: normalizedRecord.dueDate,
      });
    } else {
      setSavedOutOfWindowNotice(null);
    }

    setIsFormModalOpen(false);
  };

  // Manual toggle between Finished and Not Finished
  const handleToggleStatus = (id: string) => {
    setDeliverables((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'Finished' ? 'Not Finished' : 'Finished',
            }
          : item
      )
    );
  };

  // Delete Deliverable (confirmed)
  const handleConfirmDelete = () => {
    if (!deletingDeliverable) return;
    setDeliverables((prev) => prev.filter((item) => item.id !== deletingDeliverable.id));
    setDeletingDeliverable(null);
  };

  // Toggle Due Date Header Sort
  const handleToggleDueSort = () => {
    setSortOption((prev) =>
      prev === 'due_asc' ? 'due_desc' : prev === 'due_desc' ? 'id_asc' : 'due_asc'
    );
  };

  // Ensure dropdown includes current value even if owner/approver was customized
  const ownerDropdownOptions = useMemo(() => {
    const names = teamMembers.map((m) => m.name);
    if (formState.owner && !names.includes(formState.owner)) {
      return [...names, formState.owner];
    }
    return names;
  }, [teamMembers, formState.owner]);

  const approverDropdownOptions = useMemo(() => {
    const names = teamMembers.map((m) => m.name);
    if (formState.approver && !names.includes(formState.approver)) {
      return [...names, formState.approver];
    }
    return names;
  }, [teamMembers, formState.approver]);

  return (
    <div className="space-y-6 pb-12">
      {/* Module Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <PackageCheck className="w-5 h-5 text-[#D99A24]" />
              Deliverables Register
            </h2>
            <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
              {summaryStats.total} Deliverable{summaryStats.total === 1 ? '' : 's'}
            </span>
            <span className="text-xs bg-amber-50 text-[#B07A14] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Reporting Date: {simulatedDate}
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Cumulative MASAR deliverables scheduled on or before the selected Dashboard Reporting Date ({simulatedDate}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsPdfPreviewOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#102653] hover:bg-[#1B3A75] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#F3C465]" />
            <span>View Original PDF</span>
          </button>

          <a
            href={OFFICIAL_DELIVERABLES_PDF_URL}
            download={OFFICIAL_DELIVERABLES_PDF_FILENAME}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#CBD5E1] text-[#102653] text-xs font-semibold transition-colors"
          >
            <Download className="w-4 h-4 text-[#64748B]" />
            <span>Download PDF</span>
          </a>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Deliverable</span>
          </button>
        </div>
      </div>

      {/* View Mode Switcher: Cumulative View (Default) & Full Project View */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('cumulative')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
              viewMode === 'cumulative'
                ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Cumulative View — Due Up to Reporting Date</span>
            <span
              className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                viewMode === 'cumulative'
                  ? 'bg-white/20 text-white'
                  : 'bg-white text-[#102653] border border-[#CBD5E1]'
              }`}
            >
              {viewModeCounts.cumulative}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('full')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
              viewMode === 'full'
                ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Full Project View</span>
            <span
              className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                viewMode === 'full'
                  ? 'bg-white/20 text-white'
                  : 'bg-white text-[#102653] border border-[#CBD5E1]'
              }`}
            >
              {viewModeCounts.full}
            </span>
          </button>
        </div>

        <div className="text-xs text-[#64748B] flex items-center gap-2 bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl px-3 py-2">
          <Calendar className="w-3.5 h-3.5 text-[#D99A24] shrink-0" />
          <span>
            {viewMode === 'cumulative' ? (
              <>
                Showing deliverables due on or before{' '}
                <strong className="text-[#102653] font-mono">{simulatedDate}</strong>
              </>
            ) : (
              <>
                Showing <strong className="text-[#102653]">all {viewModeCounts.full}</strong>{' '}
                project deliverables regardless of Reporting Date
              </>
            )}
          </span>
        </div>
      </div>

      {isBeforeProjectStart && viewMode === 'full' && (
        <div className="bg-[#EAF0F7] border border-[#CBD5E1] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#102653]">
          <span>
            Selected Reporting Date (<strong className="font-mono">{simulatedDate}</strong>) is
            before the MASAR project start date (<strong>January 1, 2027</strong>). Displaying all{' '}
            <strong>{deliverables.length}</strong> deliverables in Full Project View.
          </span>
          {currentRole === 'project_manager' && (
            <button
              type="button"
              onClick={handleGoToProjectStart}
              className="px-3 py-1.5 rounded-lg bg-[#102653] hover:bg-[#1B3A75] text-white font-semibold cursor-pointer"
            >
              Go to Project Start — January 2027
            </button>
          )}
        </div>
      )}

      {savedOutOfWindowNotice && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
          <span>
            Deliverable <strong className="font-mono">{savedOutOfWindowNotice.id}</strong> (due{' '}
            <strong className="font-mono">{savedOutOfWindowNotice.dueDate}</strong>) was saved, but
            its due date is after the current Reporting Date (
            <strong className="font-mono">{simulatedDate}</strong>).
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setViewMode('full');
                setSavedOutOfWindowNotice(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold cursor-pointer"
            >
              Switch to Full Project View
            </button>
            <button
              type="button"
              onClick={() => setSavedOutOfWindowNotice(null)}
              className="p-1 rounded hover:bg-amber-100 text-amber-800 cursor-pointer"
              aria-label="Dismiss notice"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Dynamic Progress Summary Cards + Progress Bar */}
      <div className="space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card 1: Total Deliverables Due by Reporting Date */}
          <button
            type="button"
            onClick={() => setStatusFilter('ALL')}
            className={`text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
              statusFilter === 'ALL'
                ? 'border-[#102653] ring-1 ring-[#102653]/30'
                : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              <span>
                {viewMode === 'cumulative'
                  ? 'Total Deliverables Due by Reporting Date'
                  : 'Total Project Deliverables'}
              </span>
              <PackageCheck className="w-4 h-4 text-[#102653] shrink-0" />
            </div>
            <div className="text-2xl font-extrabold text-[#102653] mt-1.5 font-mono">
              {summaryStats.total}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">
              {viewMode === 'cumulative' ? `Due ≤ ${simulatedDate}` : 'Full project scope'}
            </div>
          </button>

          {/* Card 2: Finished */}
          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'Finished' ? 'ALL' : 'Finished')}
            className={`text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
              statusFilter === 'Finished'
                ? 'border-emerald-500 ring-1 ring-emerald-400/40'
                : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              <span>Finished</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            </div>
            <div className="text-2xl font-extrabold text-emerald-700 mt-1.5 font-mono">
              {summaryStats.finished}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Manually marked finished</div>
          </button>

          {/* Card 3: Not Finished */}
          <button
            type="button"
            onClick={() =>
              setStatusFilter(statusFilter === 'Not Finished' ? 'ALL' : 'Not Finished')
            }
            className={`text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
              statusFilter === 'Not Finished'
                ? 'border-[#D99A24] ring-1 ring-[#D99A24]/40'
                : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#B07A14]">
              <span>Not Finished</span>
              <Circle className="w-4 h-4 text-[#D99A24] shrink-0" />
            </div>
            <div className="text-2xl font-extrabold text-[#B07A14] mt-1.5 font-mono">
              {summaryStats.notFinished}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Pending completion</div>
          </button>

          {/* Card 4: Completion Percentage */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#102653]">
              <span>Completion Percentage</span>
              <Percent className="w-4 h-4 text-[#D99A24] shrink-0" />
            </div>
            <div className="text-2xl font-extrabold text-[#102653] mt-1.5 font-mono">
              {summaryStats.completionPercentage}%
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">
              {summaryStats.finished} of {summaryStats.total} finished
            </div>
          </div>
        </div>

        {/* Live Completion Progress Bar */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#102653]">
                {viewMode === 'cumulative'
                  ? `Cumulative Deliverables Progress (Through ${simulatedDate})`
                  : 'Full Project Deliverables Progress'}
              </span>
              <span className="text-xs text-[#64748B]">
                ({summaryStats.finished} Finished / {summaryStats.total} Visible)
              </span>
            </div>
            <span className="text-base font-extrabold font-mono text-[#102653]">
              {summaryStats.completionPercentage}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#EAF0F7] rounded-full overflow-hidden border border-[#E2E8F0]">
            <div
              className="h-full bg-gradient-to-r from-[#102653] via-[#1B3A75] to-[#D99A24] rounded-full transition-all duration-300"
              style={{ width: `${summaryStats.completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Search, Filters & Sorting Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
          {/* Search by ID or deliverable name */}
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID (e.g. D5) or deliverable name..."
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl pl-9 pr-8 py-2 text-xs text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#D99A24]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#102653] cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter by Owner */}
          <div className="lg:col-span-3">
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              aria-label="Filter by Owner"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Owners</option>
              {uniqueOwners.map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Status (Finished / Not Finished) */}
          <div className="lg:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | DeliverableStatus)}
              aria-label="Filter by Status"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Statuses</option>
              {DELIVERABLE_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Sort by Due Date */}
          <div className="lg:col-span-2 flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as DueDateSortOption)}
              aria-label="Sort by Due Date"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="due_asc">Due Date (Earliest)</option>
              <option value="due_desc">Due Date (Latest)</option>
              <option value="id_asc">ID Order (D1–D21)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
          <span className="text-[#64748B]">
            Showing <strong className="text-[#102653]">{filteredDeliverables.length}</strong> of{' '}
            <strong className="text-[#102653]">{scopeFilteredDeliverables.length}</strong>{' '}
            deliverables in{' '}
            {viewMode === 'cumulative' ? `Cumulative View (≤ ${simulatedDate})` : 'Full Project View'}
          </span>

          <button
            type="button"
            onClick={handleClearFilters}
            disabled={!hasActiveFilters}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold border transition-colors ${
              hasActiveFilters
                ? 'bg-[#EAF0F7] hover:bg-[#DCE6F2] text-[#102653] border-[#CBD5E1] cursor-pointer'
                : 'bg-[#F4F6F9] text-[#94A3B8] border-[#E2E8F0] cursor-default'
            }`}
          >
            <RotateCcw
              className={`w-3.5 h-3.5 ${hasActiveFilters ? 'text-[#D99A24]' : 'text-[#94A3B8]'}`}
            />
            <span>Clear Filters</span>
          </button>
        </div>
      </div>

      {/* Deliverables Table or Empty State */}
      {filteredDeliverables.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center space-y-3 shadow-sm">
          <PackageCheck className="w-8 h-8 text-[#94A3B8] mx-auto" />
          <div className="text-sm font-bold text-[#102653]">
            {scopeFilteredDeliverables.length === 0
              ? isBeforeProjectStart
                ? 'The MASAR project has not started yet for the selected Reporting Date.'
                : `No Deliverables Due on or Before ${simulatedDate}`
              : 'No Matching Deliverables'}
          </div>
          <p className="text-xs text-[#64748B] max-w-lg mx-auto">
            {deliverables.length === 0
              ? 'No deliverables are currently in the register. Click "Add Deliverable" to create one.'
              : scopeFilteredDeliverables.length === 0
                ? isBeforeProjectStart
                  ? `The selected Reporting Date (${simulatedDate}) is before the MASAR project start date (January 1, 2027). Go to January 2027 to view the first deliverables or switch to Full Project View.`
                  : `The earliest deliverable (D1 Project Charter) is due 14 Jan 2027. Advance the Reporting Date to January 31, 2027 or switch to Full Project View.`
                : 'No deliverables match your current search or filters.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {scopeFilteredDeliverables.length === 0 && currentRole === 'project_manager' && (
              <button
                type="button"
                onClick={handleGoToProjectStart}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  {isBeforeProjectStart
                    ? 'Go to Project Start — January 2027'
                    : 'Go to End of January 2027 (2027-01-31)'}
                </span>
              </button>
            )}
            {scopeFilteredDeliverables.length === 0 && viewMode !== 'full' && (
              <button
                type="button"
                onClick={() => setViewMode('full')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#102653] hover:bg-[#1B3A75] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5 text-[#F3C465]" />
                <span>Switch to Full Project View ({deliverables.length})</span>
              </button>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#EAF0F7] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#102653]">
                  <th className="py-3.5 px-3.5 whitespace-nowrap">Deliverable ID</th>
                  <th className="py-3.5 px-3.5 min-w-[200px]">Deliverable Name</th>
                  <th className="py-3.5 px-3.5 whitespace-nowrap min-w-[155px]">Owner</th>
                  <th className="py-3.5 px-3.5 whitespace-nowrap min-w-[125px]">
                    <button
                      type="button"
                      onClick={handleToggleDueSort}
                      className="inline-flex items-center gap-1 hover:text-[#D99A24] cursor-pointer uppercase"
                      title="Click to toggle Due Date sort"
                    >
                      <span>Due Date</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-3.5 whitespace-nowrap min-w-[150px]">Status</th>
                  <th className="py-3.5 px-3.5 min-w-[260px] max-w-[360px]">
                    Acceptance Criteria / Evidence
                  </th>
                  <th className="py-3.5 px-3.5 whitespace-nowrap min-w-[155px]">Approver</th>
                  <th className="py-3.5 px-3.5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {filteredDeliverables.map((d) => {
                  const isCriteriaExpanded = Boolean(expandedCriteriaIds[d.id]);
                  const ownerMember = getMemberByName(d.owner);
                  const approverMember = getMemberByName(d.approver);
                  const isFinished = d.status === 'Finished';

                  return (
                    <tr
                      key={d.id}
                      className="hover:bg-[#F8FAFC] transition-colors align-top"
                    >
                      {/* Deliverable ID */}
                      <td className="py-3.5 px-3.5 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-[#B07A14] border border-amber-200 font-mono font-bold text-[11px]">
                          {d.id}
                        </span>
                      </td>

                      {/* Deliverable Name */}
                      <td className="py-3.5 px-3.5 font-bold text-[#102653] leading-snug">
                        <div>{d.name}</div>
                      </td>

                      {/* Owner */}
                      <td className="py-3.5 px-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {ownerMember && (
                            <span
                              className={`w-6 h-6 rounded-full ${ownerMember.avatarColor} text-white text-[10px] font-bold flex items-center justify-center shrink-0`}
                            >
                              {ownerMember.initials}
                            </span>
                          )}
                          <span className="font-medium text-[#243247]">{d.owner}</span>
                        </div>
                      </td>

                      {/* Due Date */}
                      <td className="py-3.5 px-3.5 whitespace-nowrap">
                        <div className="font-mono font-semibold text-[#243247]">
                          {formatDeliverableDate(d.dueDate)}
                        </div>
                      </td>

                      {/* Manual Status Toggle (Finished / Not Finished) */}
                      <td className="py-3.5 px-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isFinished}
                          aria-label={`Toggle status for ${d.id}: currently ${d.status}`}
                          onClick={() => handleToggleStatus(d.id)}
                          title="Click to switch between Finished and Not Finished"
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                            isFinished
                              ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {isFinished ? (
                            <CheckSquare className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          ) : (
                            <Square className="w-3.5 h-3.5 text-[#D99A24] shrink-0" />
                          )}
                          <span>{d.status}</span>
                        </button>
                      </td>

                      {/* Acceptance Criteria / Evidence (Expandable) */}
                      <td className="py-3.5 px-3.5 min-w-[260px] max-w-[360px]">
                        <div
                          className={`text-[#243247] leading-relaxed whitespace-normal break-words ${
                            isCriteriaExpanded ? '' : 'line-clamp-2'
                          }`}
                        >
                          {d.acceptanceCriteria}
                        </div>
                        {d.acceptanceCriteria.length > 95 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCriteriaIds((prev) => ({
                                ...prev,
                                [d.id]: !prev[d.id],
                              }))
                            }
                            className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#B07A14] hover:text-[#102653] cursor-pointer"
                          >
                            {isCriteriaExpanded ? (
                              <>
                                <ChevronUp className="w-3 h-3" />
                                <span>Show less</span>
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3 h-3" />
                                <span>Read full criteria</span>
                              </>
                            )}
                          </button>
                        )}
                      </td>

                      {/* Approver */}
                      <td className="py-3.5 px-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {approverMember && (
                            <span
                              className={`w-6 h-6 rounded-full ${approverMember.avatarColor} text-white text-[10px] font-bold flex items-center justify-center shrink-0`}
                            >
                              {approverMember.initials}
                            </span>
                          )}
                          <span className="font-medium text-[#243247]">{d.approver}</span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingDeliverable(d)}
                            title="View Deliverable Details"
                            className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] border border-[#E2E8F0] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(d)}
                            title="Edit Deliverable"
                            className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-amber-50 text-[#B07A14] border border-[#E2E8F0] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingDeliverable(d)}
                            title="Delete Deliverable"
                            className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-rose-50 text-rose-600 border border-[#E2E8F0] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ADD / EDIT DELIVERABLE MODAL                                      */}
      {/* ================================================================= */}
      {isFormModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsFormModalOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#102653] text-[#F3C465] flex items-center justify-center">
                  <PackageCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#102653]">
                    {editingOriginalId
                      ? `Edit Deliverable (${editingOriginalId})`
                      : 'Add New Deliverable'}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    All changes are saved automatically to the Deliverables Register.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFormModalOpen(false)}
                className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#64748B] hover:text-[#102653] border border-[#CBD5E1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="p-5 space-y-4 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Deliverable ID <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formState.id}
                    onChange={(e) => setFormState((s) => ({ ...s, id: e.target.value }))}
                    placeholder="e.g. D22"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-mono font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#102653] mb-1">
                    Deliverable Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formState.name}
                    onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                    placeholder="Enter deliverable title..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Owner <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={formState.owner}
                    onChange={(e) => setFormState((s) => ({ ...s, owner: e.target.value }))}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  >
                    {ownerDropdownOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Approver <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={formState.approver}
                    onChange={(e) => setFormState((s) => ({ ...s, approver: e.target.value }))}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  >
                    {approverDropdownOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Due Date <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="date"
                    value={formState.dueDate}
                    onChange={(e) => setFormState((s) => ({ ...s, dueDate: e.target.value }))}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-mono focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Status <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        status: e.target.value as DeliverableStatus,
                      }))
                    }
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  >
                    {DELIVERABLE_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Acceptance Criteria / Evidence <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={4}
                  value={formState.acceptanceCriteria}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, acceptanceCriteria: e.target.value }))
                  }
                  placeholder="Describe required acceptance criteria and verification evidence..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold shadow-sm cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingOriginalId ? 'Save Changes' : 'Add Deliverable'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW DELIVERABLE DETAILS MODAL                                    */}
      {/* ================================================================= */}
      {viewingDeliverable && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setViewingDeliverable(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-[#B07A14] border border-amber-200 font-mono font-bold text-xs">
                  {viewingDeliverable.id}
                </span>
                <h3 className="text-sm font-bold text-[#102653]">{viewingDeliverable.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingDeliverable(null)}
                className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#64748B] hover:text-[#102653] border border-[#CBD5E1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-[#64748B]">
                    Owner
                  </div>
                  <div className="text-[#102653] font-semibold mt-1">
                    {viewingDeliverable.owner}
                  </div>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-[#64748B]">
                    Approver
                  </div>
                  <div className="text-[#102653] font-semibold mt-1">
                    {viewingDeliverable.approver}
                  </div>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-[#64748B]">
                    Due Date
                  </div>
                  <div className="text-[#102653] font-mono font-semibold mt-1">
                    <span>{formatDeliverableDate(viewingDeliverable.dueDate)}</span>
                  </div>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-[#64748B]">
                    Status
                  </div>
                  <div className="mt-1">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${STATUS_BADGE_STYLES[viewingDeliverable.status]}`}
                    >
                      {viewingDeliverable.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
                <div className="text-[10px] uppercase tracking-wider font-bold text-[#64748B] mb-1.5">
                  Acceptance Criteria / Evidence
                </div>
                <p className="text-[#243247] leading-relaxed whitespace-normal">
                  {viewingDeliverable.acceptanceCriteria}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingDeliverable;
                    setViewingDeliverable(null);
                    handleOpenEditModal(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Deliverable</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingDeliverable(null)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* DELETE CONFIRMATION MODAL                                         */}
      {/* ================================================================= */}
      {deletingDeliverable && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeletingDeliverable(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <h3 className="text-sm font-bold text-rose-800">Delete Deliverable</h3>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-[#243247] leading-relaxed">
                Are you sure you want to delete deliverable{' '}
                <strong className="font-mono text-[#102653]">{deletingDeliverable.id}</strong> —{' '}
                <strong className="text-[#102653]">{deletingDeliverable.name}</strong>? This
                action cannot be undone.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setDeletingDeliverable(null)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-sm cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ORIGINAL PDF PREVIEW MODAL                                        */}
      {/* ================================================================= */}
      {isPdfPreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setIsPdfPreviewOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 sm:px-5 py-3.5 bg-[#EAF0F7] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#102653] text-[#F3C465] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#102653] truncate">
                    {OFFICIAL_DELIVERABLES_PDF_FILENAME}
                  </h3>
                  <p className="text-[11px] text-[#64748B] truncate">
                    Official MASAR Deliverables and Acceptance Criteria Register (Pages 1–2)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={OFFICIAL_DELIVERABLES_PDF_URL}
                  download={OFFICIAL_DELIVERABLES_PDF_FILENAME}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-xs transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>
                <button
                  type="button"
                  onClick={() => setIsPdfPreviewOpen(false)}
                  className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#64748B] hover:text-[#102653] border border-[#CBD5E1] transition-colors cursor-pointer"
                  aria-label="Close PDF preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-[#F4F6F9]">
              <iframe
                src={`${OFFICIAL_DELIVERABLES_PDF_URL}#view=FitH`}
                title="MASAR Deliverables Register PDF Preview"
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
