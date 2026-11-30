import React, { useState, useEffect, useMemo } from 'react';
import {
  FileSignature,
  Plus,
  Search,
  Edit3,
  Trash2,
  RotateCcw,
  ArrowUpDown,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  X,
  Save,
  FileText,
  Download,
  ShieldCheck,
  Users,
  Layers,
  History,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import {
  APPROVAL_STATUS_OPTIONS,
  ApprovalCommitmentRecord,
  ApprovalStatus,
  INITIAL_APPROVAL_COMMITMENT_RECORDS,
  OFFICIAL_APPROVAL_PDF_FILENAME,
  OFFICIAL_APPROVAL_PDF_URL,
  parseApprovalDate,
  SIGNATURE_CONFIRMATION_PRESETS,
} from '../../data/officialApprovalCommitment';

const STORAGE_KEY = 'masar_approval_commitment_v1';
const VIEW_SCOPE_STORAGE_KEY = 'masar_approval_view_scope_v1';

type ApprovalViewScope = 'reporting_date' | 'all';
type SortField = 'default' | 'name' | 'role' | 'date' | 'status';
type SortDirection = 'asc' | 'desc';

const STATUS_SELECT_STYLES: Record<ApprovalStatus, string> = {
  Approved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  Pending: 'bg-slate-100 text-slate-700 border border-slate-200',
  Rejected: 'bg-rose-50 text-rose-700 border border-rose-200',
  'Changes Required': 'bg-amber-50 text-[#B07A14] border border-amber-200',
};

function normalizeApprovalStatus(status: unknown): ApprovalStatus {
  if (
    status === 'Pending' ||
    status === 'Approved' ||
    status === 'Rejected' ||
    status === 'Changes Required'
  ) {
    return status;
  }
  return 'Pending';
}

function isSupervisorRecord(record: Pick<ApprovalCommitmentRecord, 'role' | 'isSupervisor'>): boolean {
  return Boolean(record.isSupervisor) || record.role.toLowerCase().includes('supervisor');
}

export const ApprovalCommitmentModule: React.FC = () => {
  const { teamMembers, simulatedDate, setSimulatedDate, currentRole } = useProject();

  // Persistent Approval & Commitment Records
  const [records, setRecords] = useState<ApprovalCommitmentRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((item, idx) => ({
            id: String(item?.id || `AC-${idx + 1}`),
            role: String(item?.role || ''),
            name: String(item?.name || ''),
            signatureConfirmation: String(item?.signatureConfirmation ?? ''),
            date: String(item?.date ?? ''),
            approvalStatus: normalizeApprovalStatus(item?.approvalStatus),
            isSupervisor: Boolean(item?.isSupervisor),
          }));
        }
      }
    } catch {
      // Fallback to PDF source of truth
    }
    return INITIAL_APPROVAL_COMMITMENT_RECORDS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Ignore storage quota errors
    }
  }, [records]);

  // View Scope integrated with Dashboard Reporting Date
  const [viewScope, setViewScope] = useState<ApprovalViewScope>(() => {
    try {
      const saved = localStorage.getItem(VIEW_SCOPE_STORAGE_KEY);
      if (saved === 'reporting_date' || saved === 'all') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'reporting_date';
  });

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_SCOPE_STORAGE_KEY, viewScope);
    } catch {
      // ignore
    }
  }, [viewScope]);

  // Search, Filters & Sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ApprovalStatus>('ALL');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [sortField, setSortField] = useState<SortField>('default');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Omit<ApprovalCommitmentRecord, 'id'>>({
    role: '',
    name: '',
    signatureConfirmation: 'Pending signature',
    date: '',
    approvalStatus: 'Pending',
    isSupervisor: false,
  });
  const [formError, setFormError] = useState('');
  const [deletingRecord, setDeletingRecord] = useState<ApprovalCommitmentRecord | null>(null);
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);

  // Escape handler for modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPdfPreviewOpen) setIsPdfPreviewOpen(false);
        else if (deletingRecord) setDeletingRecord(null);
        else if (isFormModalOpen) setIsFormModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPdfPreviewOpen, deletingRecord, isFormModalOpen]);

  // Reporting Date Filtering (do not display future-dated approvals in historical reporting view)
  const { scopeRecords, futureHiddenCount } = useMemo(() => {
    let futureCount = 0;
    const filtered = records.filter((rec) => {
      const parsed = parseApprovalDate(rec.date);
      const isFuture = Boolean(parsed.comparableIso && parsed.comparableIso > simulatedDate);
      if (isFuture) futureCount += 1;
      if (viewScope === 'reporting_date' && isFuture) {
        return false;
      }
      return true;
    });
    return { scopeRecords: filtered, futureHiddenCount: futureCount };
  }, [records, simulatedDate, viewScope]);

  // Check invalid dates in visible scope (e.g. 31/11/2026 from PDF)
  const invalidDateRecords = useMemo(() => {
    return scopeRecords.filter((rec) => !parseApprovalDate(rec.date).isValid);
  }, [scopeRecords]);

  // Dynamic Summary Cards & Approval Progress (based on active scope records)
  const summaryStats = useMemo(() => {
    const total = scopeRecords.length;
    const approved = scopeRecords.filter((r) => r.approvalStatus === 'Approved').length;
    const pending = scopeRecords.filter((r) => r.approvalStatus === 'Pending').length;
    const rejected = scopeRecords.filter((r) => r.approvalStatus === 'Rejected').length;
    const changesRequired = scopeRecords.filter(
      (r) => r.approvalStatus === 'Changes Required'
    ).length;
    const completionPercentage = total > 0 ? Math.round((approved / total) * 100) : 0;

    return {
      total,
      approved,
      pending,
      rejected,
      changesRequired,
      completionPercentage,
    };
  }, [scopeRecords]);

  // Unique Dates for Filter Dropdown
  const uniqueDates = useMemo(() => {
    const set = new Set<string>();
    scopeRecords.forEach((r) => {
      if (r.date.trim()) set.add(r.date.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [scopeRecords]);

  // Auto-reset dateFilter if Reporting Date change excludes that date
  useEffect(() => {
    if (dateFilter !== 'ALL' && !uniqueDates.includes(dateFilter)) {
      setDateFilter('ALL');
    }
  }, [uniqueDates, dateFilter]);

  // Search, Filter & Sort
  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = scopeRecords.filter((rec) => {
      if (q) {
        const match =
          rec.name.toLowerCase().includes(q) ||
          rec.role.toLowerCase().includes(q) ||
          rec.signatureConfirmation.toLowerCase().includes(q);
        if (!match) return false;
      }

      if (statusFilter !== 'ALL' && rec.approvalStatus !== statusFilter) {
        return false;
      }

      if (dateFilter !== 'ALL' && rec.date.trim() !== dateFilter) {
        return false;
      }

      return true;
    });

    if (sortField === 'default') {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else if (sortField === 'role') {
        cmp = a.role.localeCompare(b.role);
      } else if (sortField === 'status') {
        cmp = a.approvalStatus.localeCompare(b.approvalStatus);
      } else if (sortField === 'date') {
        const pa = parseApprovalDate(a.date).comparableIso || a.date;
        const pb = parseApprovalDate(b.date).comparableIso || b.date;
        cmp = pa.localeCompare(pb);
      }
      return sortDirection === 'asc' ? cmp : -cmp;
    });
  }, [scopeRecords, searchQuery, statusFilter, dateFilter, sortField, sortDirection]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'ALL' ||
    dateFilter !== 'ALL' ||
    sortField !== 'default';

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setDateFilter('ALL');
    setSortField('default');
    setSortDirection('asc');
  };

  const handleSortHeader = (field: Exclude<SortField, 'default'>) => {
    if (sortField === field) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortField('default');
        setSortDirection('asc');
      }
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getMemberAvatar = (name: string) =>
    teamMembers.find((m) => m.name.toLowerCase() === name.trim().toLowerCase());

  // CRUD Handlers
  const handleOpenAddModal = () => {
    const todayFormatted = (() => {
      const m = simulatedDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      return m ? `${m[3]}/${m[2]}/${m[1]}` : '30/11/2026';
    })();

    setEditingId(null);
    setFormState({
      role: '',
      name: '',
      signatureConfirmation: 'Pending signature',
      date: todayFormatted,
      approvalStatus: 'Pending',
      isSupervisor: false,
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (rec: ApprovalCommitmentRecord) => {
    setEditingId(rec.id);
    setFormState({
      role: rec.role,
      name: rec.name,
      signatureConfirmation: rec.signatureConfirmation,
      date: rec.date,
      approvalStatus: rec.approvalStatus,
      isSupervisor: isSupervisorRecord(rec),
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const role = formState.role.trim();
    const name = formState.name.trim();
    const signatureConfirmation = formState.signatureConfirmation.trim();
    const date = formState.date.trim();

    if (!role) {
      setFormError('Role is required.');
      return;
    }
    if (!name) {
      setFormError('Name is required.');
      return;
    }
    if (!date) {
      setFormError('Date is required.');
      return;
    }

    const updatedRecord: Omit<ApprovalCommitmentRecord, 'id'> = {
      role,
      name,
      signatureConfirmation: signatureConfirmation || 'Pending signature',
      date,
      approvalStatus: formState.approvalStatus, // Never auto-changed based on signature or date
      isSupervisor: Boolean(formState.isSupervisor) || role.toLowerCase().includes('supervisor'),
    };

    if (editingId) {
      setRecords((prev) =>
        prev.map((r) => (r.id === editingId ? { id: editingId, ...updatedRecord } : r))
      );
    } else {
      setRecords((prev) => [
        ...prev,
        {
          id: `AC-${Date.now().toString(36)}`,
          ...updatedRecord,
        },
      ]);
    }

    setIsFormModalOpen(false);
  };

  const handleInlineStatusChange = (id: string, nextStatus: ApprovalStatus) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, approvalStatus: nextStatus } : r))
    );
  };

  const handleConfirmDelete = () => {
    if (!deletingRecord) return;
    setRecords((prev) => prev.filter((r) => r.id !== deletingRecord.id));
    setDeletingRecord(null);
  };

  const formDateValidation = parseApprovalDate(formState.date);

  return (
    <div className="space-y-6 pb-12">
      {/* Module Header */}
      <div className="bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
                <FileSignature className="w-5 h-5 text-[#D99A24]" />
                Approval & Commitment
              </h2>
              <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
                {summaryStats.total} Record{summaryStats.total === 1 ? '' : 's'}
              </span>
              <span className="text-xs bg-amber-50 text-[#B07A14] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                Reporting Date: {simulatedDate}
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-1">
              Team and Supervisor / Assessor sign-off tracking, commitment confirmation, and approval status as of {simulatedDate}.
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
              href={OFFICIAL_APPROVAL_PDF_URL}
              download={OFFICIAL_APPROVAL_PDF_FILENAME}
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
              <span>Add Approver</span>
            </button>
          </div>
        </div>

        {/* Reporting Date Scope Switcher */}
        <div className="pt-3 border-t border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewScope('reporting_date')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                viewScope === 'reporting_date'
                  ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                  : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>As of Reporting Date (≤ {simulatedDate})</span>
              <span
                className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                  viewScope === 'reporting_date'
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-[#102653] border border-[#CBD5E1]'
                }`}
              >
                {records.length - futureHiddenCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setViewScope('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                viewScope === 'all'
                  ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                  : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Approval Records</span>
              <span
                className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                  viewScope === 'all'
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-[#102653] border border-[#CBD5E1]'
                }`}
              >
                {records.length}
              </span>
            </button>
          </div>

          <div className="text-xs text-[#64748B]">
            {viewScope === 'reporting_date' && futureHiddenCount > 0 ? (
              <span>
                <strong className="text-[#102653]">{futureHiddenCount}</strong> future-dated
                record(s) hidden after <strong className="font-mono">{simulatedDate}</strong>
              </span>
            ) : (
              <span>
                Showing approvals relevant to <strong className="font-mono text-[#102653]">{simulatedDate}</strong>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Invalid Date Warning Banner (e.g., preserved "31/11/2026" from source PDF) */}
      {invalidDateRecords.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900">
          <div className="flex items-start sm:items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#B07A14] shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Date Validation Notice:</strong> {invalidDateRecords.length} record(s)
              contain an invalid calendar date as imported from the PDF (e.g.{' '}
              <span className="font-mono font-semibold">{invalidDateRecords[0].date}</span> —
              November only has 30 days). The original value is preserved; use{' '}
              <strong>Edit</strong> on any row to correct it if needed.
            </span>
          </div>
        </div>
      )}

      {/* Dynamic Summary Cards + Approval Progress Bar */}
      <div className="space-y-3.5">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* Total Approvers / Team Members */}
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
              <span>Total Approvers</span>
              <Users className="w-4 h-4 text-[#102653] shrink-0" />
            </div>
            <div className="text-2xl font-extrabold text-[#102653] mt-1.5 font-mono">
              {summaryStats.total}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Team & Supervisor</div>
          </button>

          {/* Approved */}
          <button
            type="button"
            onClick={() =>
              setStatusFilter(statusFilter === 'Approved' ? 'ALL' : 'Approved')
            }
            className={`text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
              statusFilter === 'Approved'
                ? 'border-emerald-500 ring-1 ring-emerald-400/40'
                : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-emerald-700">
              <span>Approved</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            </div>
            <div className="text-2xl font-extrabold text-emerald-700 mt-1.5 font-mono">
              {summaryStats.approved}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Confirmed & approved</div>
          </button>

          {/* Pending */}
          <button
            type="button"
            onClick={() => setStatusFilter(statusFilter === 'Pending' ? 'ALL' : 'Pending')}
            className={`text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
              statusFilter === 'Pending'
                ? 'border-slate-500 ring-1 ring-slate-400/40'
                : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <span>Pending</span>
              <Clock className="w-4 h-4 text-slate-500 shrink-0" />
            </div>
            <div className="text-2xl font-extrabold text-slate-700 mt-1.5 font-mono">
              {summaryStats.pending}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Awaiting approval</div>
          </button>

          {/* Rejected */}
          <button
            type="button"
            onClick={() =>
              setStatusFilter(statusFilter === 'Rejected' ? 'ALL' : 'Rejected')
            }
            className={`text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
              statusFilter === 'Rejected'
                ? 'border-rose-500 ring-1 ring-rose-400/40'
                : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-rose-700">
              <span>Rejected</span>
              <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
            </div>
            <div className="text-2xl font-extrabold text-rose-700 mt-1.5 font-mono">
              {summaryStats.rejected}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Declined sign-off</div>
          </button>

          {/* Changes Required */}
          <button
            type="button"
            onClick={() =>
              setStatusFilter(
                statusFilter === 'Changes Required' ? 'ALL' : 'Changes Required'
              )
            }
            className={`text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer col-span-2 sm:col-span-1 ${
              statusFilter === 'Changes Required'
                ? 'border-[#D99A24] ring-1 ring-[#D99A24]/40'
                : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#B07A14]">
              <span>Changes Required</span>
              <AlertCircle className="w-4 h-4 text-[#D99A24] shrink-0" />
            </div>
            <div className="text-2xl font-extrabold text-[#B07A14] mt-1.5 font-mono">
              {summaryStats.changesRequired}
            </div>
            <div className="text-[11px] text-[#64748B] mt-0.5">Revision requested</div>
          </button>
        </div>

        {/* Approval Progress Indicator */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-[#102653]">
                Approval Progress
              </span>
              <span className="text-[#64748B]">
                ({summaryStats.approved} of {summaryStats.total} approvals completed ={' '}
                <strong className="text-[#102653]">{summaryStats.completionPercentage}%</strong>)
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

      {/* Search, Filters & Sort Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
          {/* Search by Name or Role */}
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Name, Role, or Signature..."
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

          {/* Filter by Approval Status */}
          <div className="lg:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ApprovalStatus)}
              aria-label="Filter by Approval Status"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Approval Statuses</option>
              {APPROVAL_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Date */}
          <div className="lg:col-span-2">
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter by Date"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Dates</option>
              {uniqueDates.map((dt) => (
                <option key={dt} value={dt}>
                  {dt}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="lg:col-span-2 flex items-center gap-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
            <select
              value={sortField}
              onChange={(e) => {
                setSortField(e.target.value as SortField);
                setSortDirection('asc');
              }}
              aria-label="Sort approval records"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="default">Default Order</option>
              <option value="name">Sort by Name</option>
              <option value="role">Sort by Role</option>
              <option value="date">Sort by Date</option>
              <option value="status">Sort by Status</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
          <span className="text-[#64748B]">
            Showing <strong className="text-[#102653]">{filteredRecords.length}</strong> of{' '}
            <strong className="text-[#102653]">{scopeRecords.length}</strong> approval records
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

      {/* Approval & Commitment Table or Empty State */}
      {filteredRecords.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center space-y-3 shadow-sm">
          <FileSignature className="w-8 h-8 text-[#94A3B8] mx-auto" />
          <div className="text-sm font-bold text-[#102653]">
            {scopeRecords.length === 0 && futureHiddenCount > 0
              ? `No Approval Records Dated on or Before ${simulatedDate}`
              : records.length === 0
                ? 'No Approval Records Found'
                : 'No Matching Approval Records'}
          </div>
          <p className="text-xs text-[#64748B] max-w-lg mx-auto">
            {scopeRecords.length === 0 && futureHiddenCount > 0
              ? `${futureHiddenCount} approval record(s) have dates after the selected Reporting Date (${simulatedDate}) and are excluded from this historical view.`
              : records.length === 0
                ? 'Click "Add Approver" to record team and supervisor approvals.'
                : 'No records match your current search or filters.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {scopeRecords.length === 0 && futureHiddenCount > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setViewScope('all')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#102653] hover:bg-[#1B3A75] text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-[#F3C465]" />
                  <span>Show All Approval Records ({records.length})</span>
                </button>
                {currentRole === 'project_manager' && (
                  <button
                    type="button"
                    onClick={() => setSimulatedDate('2026-12-01')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-sm cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Set Reporting Date to Dec 2026 (2026-12-01)</span>
                  </button>
                )}
              </>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-sm cursor-pointer"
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
                  <th className="py-3.5 px-4 min-w-[230px]">
                    <button
                      type="button"
                      onClick={() => handleSortHeader('role')}
                      className="inline-flex items-center gap-1 hover:text-[#D99A24] cursor-pointer uppercase"
                    >
                      <span>Role</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-3.5 min-w-[180px]">
                    <button
                      type="button"
                      onClick={() => handleSortHeader('name')}
                      className="inline-flex items-center gap-1 hover:text-[#D99A24] cursor-pointer uppercase"
                    >
                      <span>Name</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-3.5 min-w-[190px]">Signature / Confirmation</th>
                  <th className="py-3.5 px-3.5 whitespace-nowrap min-w-[140px]">
                    <button
                      type="button"
                      onClick={() => handleSortHeader('date')}
                      className="inline-flex items-center gap-1 hover:text-[#D99A24] cursor-pointer uppercase"
                    >
                      <span>Date</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-3.5 whitespace-nowrap min-w-[165px]">
                    <button
                      type="button"
                      onClick={() => handleSortHeader('status')}
                      className="inline-flex items-center gap-1 hover:text-[#D99A24] cursor-pointer uppercase"
                    >
                      <span>Approval Status</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {filteredRecords.map((rec) => {
                  const supervisor = isSupervisorRecord(rec);
                  const dateInfo = parseApprovalDate(rec.date);
                  const avatarMember = getMemberAvatar(rec.name);

                  return (
                    <tr
                      key={rec.id}
                      className={`transition-colors align-middle ${
                        supervisor
                          ? 'bg-[#EAF0F7]/75 hover:bg-[#EAF0F7] border-l-4 border-l-[#D99A24]'
                          : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {/* Role */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`font-bold leading-snug ${
                              supervisor ? 'text-[#102653]' : 'text-[#243247]'
                            }`}
                          >
                            {rec.role}
                          </span>
                          {supervisor && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#102653] text-[#F3C465] text-[10px] font-bold">
                              <ShieldCheck className="w-3 h-3" />
                              <span>Supervisor / Assessor</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Name */}
                      <td className="py-3.5 px-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {avatarMember ? (
                            <span
                              className={`w-6 h-6 rounded-full ${avatarMember.avatarColor} text-white text-[10px] font-bold flex items-center justify-center shrink-0`}
                            >
                              {avatarMember.initials}
                            </span>
                          ) : (
                            <span
                              className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${
                                supervisor
                                  ? 'bg-[#102653] text-[#F3C465]'
                                  : 'bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1]'
                              }`}
                            >
                              {rec.name
                                .split(/\s+/)
                                .slice(0, 2)
                                .map((p) => p[0] || '')
                                .join('')
                                .toUpperCase()}
                            </span>
                          )}
                          <span className="font-semibold text-[#102653]">{rec.name}</span>
                        </div>
                      </td>

                      {/* Signature / Confirmation */}
                      <td className="py-3.5 px-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                            rec.signatureConfirmation.toLowerCase().includes('pending')
                              ? 'bg-slate-100 text-slate-600 border border-slate-200'
                              : 'bg-[#F4F6F9] text-[#102653] border border-[#CBD5E1]'
                          }`}
                        >
                          {rec.signatureConfirmation || 'Pending signature'}
                        </span>
                      </td>

                      {/* Date (verbatim + validation warning if invalid) */}
                      <td className="py-3.5 px-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`font-mono font-semibold ${
                              dateInfo.isValid ? 'text-[#243247]' : 'text-[#B07A14]'
                            }`}
                          >
                            {rec.date || '—'}
                          </span>
                          {!dateInfo.isValid && (
                            <span
                              title={dateInfo.validationWarning || 'Invalid calendar date'}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 text-[#B07A14] border border-amber-200 text-[10px] font-semibold"
                            >
                              <AlertTriangle className="w-3 h-3" />
                              <span>Invalid date</span>
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Approval Status (Manual Only) */}
                      <td className="py-3.5 px-3.5 whitespace-nowrap">
                        <select
                          value={rec.approvalStatus}
                          onChange={(e) =>
                            handleInlineStatusChange(rec.id, e.target.value as ApprovalStatus)
                          }
                          aria-label={`Approval status for ${rec.name}`}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold focus:outline-none cursor-pointer ${STATUS_SELECT_STYLES[rec.approvalStatus]}`}
                        >
                          {APPROVAL_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(rec)}
                            title="Edit Approval Record"
                            className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-amber-50 text-[#B07A14] border border-[#E2E8F0] cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingRecord(rec)}
                            title="Delete Approval Record"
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
      {/* ADD / EDIT APPROVAL RECORD MODAL                                  */}
      {/* ================================================================= */}
      {isFormModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsFormModalOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#102653] text-[#F3C465] flex items-center justify-center">
                  <FileSignature className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#102653]">
                    {editingId ? 'Edit Approval & Commitment Record' : 'Add Approver / Team Member'}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Changes apply only to Approval & Commitment and persist automatically.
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

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Role <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={formState.role}
                  onChange={(e) => setFormState((s) => ({ ...s, role: e.target.value }))}
                  placeholder="e.g. Project Manager / Team Lead"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={formState.name}
                  onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                  placeholder="Enter full name..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Signature / Confirmation
                </label>
                <input
                  type="text"
                  value={formState.signatureConfirmation}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, signatureConfirmation: e.target.value }))
                  }
                  placeholder="Enter name or confirmation text..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {SIGNATURE_CONFIRMATION_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() =>
                        setFormState((s) => ({ ...s, signatureConfirmation: preset }))
                      }
                      className="px-2 py-0.5 rounded bg-[#EAF0F7] hover:bg-[#DCE6F2] text-[#102653] border border-[#CBD5E1] text-[10px] font-medium cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                  {formState.name.trim() && (
                    <button
                      type="button"
                      onClick={() =>
                        setFormState((s) => ({
                          ...s,
                          signatureConfirmation: formState.name.trim(),
                        }))
                      }
                      className="px-2 py-0.5 rounded bg-amber-50 hover:bg-amber-100 text-[#B07A14] border border-amber-200 text-[10px] font-medium cursor-pointer"
                    >
                      Use Name ({formState.name.trim()})
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Date <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formState.date}
                    onChange={(e) => setFormState((s) => ({ ...s, date: e.target.value }))}
                    placeholder="DD/MM/YYYY or YYYY-MM-DD"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-mono focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                  {!formDateValidation.isValid && formState.date.trim() !== '' && (
                    <div className="mt-1.5 p-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-[#B07A14] flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{formDateValidation.validationWarning}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Approval Status <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={formState.approvalStatus}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        approvalStatus: e.target.value as ApprovalStatus,
                      }))
                    }
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  >
                    {APPROVAL_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#102653] cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(formState.isSupervisor)}
                  onChange={(e) =>
                    setFormState((s) => ({ ...s, isSupervisor: e.target.checked }))
                  }
                  className="accent-[#D99A24] cursor-pointer"
                />
                <span>Mark as Supervisor / Assessor Approval record</span>
              </label>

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
                  <span>{editingId ? 'Save Changes' : 'Add Approver'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* DELETE CONFIRMATION MODAL                                         */}
      {/* ================================================================= */}
      {deletingRecord && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeletingRecord(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <h3 className="text-sm font-bold text-rose-800">Delete Approval Record</h3>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-[#243247] leading-relaxed">
                Are you sure you want to delete the approval record for{' '}
                <strong className="text-[#102653]">{deletingRecord.name}</strong> (
                {deletingRecord.role})? This action cannot be undone.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setDeletingRecord(null)}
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
                    {OFFICIAL_APPROVAL_PDF_FILENAME}
                  </h3>
                  <p className="text-[11px] text-[#64748B] truncate">
                    Official MASAR Approval and Commitment Sign-Off Sheet
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={OFFICIAL_APPROVAL_PDF_URL}
                  download={OFFICIAL_APPROVAL_PDF_FILENAME}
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
                src={`${OFFICIAL_APPROVAL_PDF_URL}#view=FitH`}
                title="MASAR Approval and Commitment PDF Preview"
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
