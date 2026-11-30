import React, { useState, useEffect, useMemo } from 'react';
import {
  Handshake,
  Users,
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  RotateCcw,
  FileText,
  Download,
  X,
  Save,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Calendar,
  ShieldCheck,
  Layers,
  StickyNote,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import {
  ENGAGEMENT_STATUS_OPTIONS,
  EngagementStatus,
  INITIAL_STAKEHOLDER_ENGAGEMENT,
  INTEREST_INFLUENCE_OPTIONS,
  OFFICIAL_STAKEHOLDER_PDF_FILENAME,
  OFFICIAL_STAKEHOLDER_PDF_URL,
  StakeholderEngagementRecord,
} from '../../data/officialStakeholderEngagement';

const STORAGE_KEY = 'masar_stakeholder_engagement_v1';

const ENGAGEMENT_STATUS_STYLES: Record<EngagementStatus, string> = {
  'Not Started': 'bg-slate-100 text-slate-700 border border-slate-200',
  Planned: 'bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1]',
  'In Progress': 'bg-amber-50 text-[#B07A14] border border-amber-200',
  Engaged: 'bg-blue-50 text-blue-700 border border-blue-200',
  Completed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

function getInterestInfluenceStyle(value: string): string {
  const normalized = value.trim().toLowerCase();
  if (normalized === 'high / high') {
    return 'bg-[#102653] text-[#F3C465] border border-[#102653]';
  }
  if (normalized === 'high / medium' || normalized === 'medium / high') {
    return 'bg-amber-50 text-[#B07A14] border border-amber-200';
  }
  return 'bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1]';
}

function normalizeEngagementStatus(status: unknown): EngagementStatus {
  if (
    status === 'Not Started' ||
    status === 'Planned' ||
    status === 'In Progress' ||
    status === 'Engaged' ||
    status === 'Completed'
  ) {
    return status;
  }
  return 'Not Started';
}

export const StakeholderEngagementModule: React.FC = () => {
  const { teamMembers } = useProject();

  const [stakeholders, setStakeholders] = useState<StakeholderEngagementRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((item, idx) => ({
            id: String(item?.id || `STK-${idx + 1}`),
            stakeholderGroup: String(item?.stakeholderGroup || ''),
            interestInfluence: String(item?.interestInfluence || 'High / Medium'),
            whatTheyNeed: String(item?.whatTheyNeed || ''),
            engagementMethodTiming: String(item?.engagementMethodTiming || ''),
            owner: String(item?.owner || ''),
            engagementStatus: normalizeEngagementStatus(item?.engagementStatus),
            lastEngagementDate: String(item?.lastEngagementDate || ''),
            nextEngagementDate: String(item?.nextEngagementDate || ''),
            notes: String(item?.notes || ''),
          }));
        }
      }
    } catch {
      // Fallback to PDF source of truth
    }
    return INITIAL_STAKEHOLDER_ENGAGEMENT;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stakeholders));
    } catch {
      // Ignore storage quota issues
    }
  }, [stakeholders]);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('ALL');
  const [interestFilter, setInterestFilter] = useState('ALL');
  const [engagementStatusFilter, setEngagementStatusFilter] = useState<'ALL' | EngagementStatus>(
    'ALL'
  );

  // Expanded long-text / tracking rows
  const [expandedRowIds, setExpandedRowIds] = useState<Record<string, boolean>>({});

  // Modals
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Omit<StakeholderEngagementRecord, 'id'>>({
    stakeholderGroup: '',
    interestInfluence: 'High / High',
    whatTheyNeed: '',
    engagementMethodTiming: '',
    owner: '',
    engagementStatus: 'Not Started',
    lastEngagementDate: '',
    nextEngagementDate: '',
    notes: '',
  });
  const [formError, setFormError] = useState('');

  const [viewingStakeholder, setViewingStakeholder] =
    useState<StakeholderEngagementRecord | null>(null);
  const [deletingStakeholder, setDeletingStakeholder] =
    useState<StakeholderEngagementRecord | null>(null);
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);

  // Escape handler for modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPdfPreviewOpen) setIsPdfPreviewOpen(false);
        else if (deletingStakeholder) setDeletingStakeholder(null);
        else if (viewingStakeholder) setViewingStakeholder(null);
        else if (isFormModalOpen) setIsFormModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPdfPreviewOpen, deletingStakeholder, viewingStakeholder, isFormModalOpen]);

  // Dynamic Summary Cards Metrics
  const summaryStats = useMemo(() => {
    const total = stakeholders.length;
    const highHigh = stakeholders.filter(
      (s) => s.interestInfluence.trim().toLowerCase() === 'high / high'
    ).length;
    const highMedium = stakeholders.filter(
      (s) => s.interestInfluence.trim().toLowerCase() === 'high / medium'
    ).length;

    const ownerCountMap = new Map<string, number>();
    stakeholders.forEach((s) => {
      const key = s.owner.trim() || 'Unassigned';
      ownerCountMap.set(key, (ownerCountMap.get(key) || 0) + 1);
    });
    const byOwner = Array.from(ownerCountMap.entries())
      .map(([owner, count]) => ({ owner, count }))
      .sort((a, b) => b.count - a.count || a.owner.localeCompare(b.owner));

    return { total, highHigh, highMedium, byOwner };
  }, [stakeholders]);

  // Dynamic filter dropdown options
  const uniqueOwners = useMemo(() => {
    const set = new Set<string>();
    stakeholders.forEach((s) => {
      if (s.owner.trim()) set.add(s.owner.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [stakeholders]);

  const uniqueInterestLevels = useMemo(() => {
    const set = new Set<string>();
    stakeholders.forEach((s) => {
      if (s.interestInfluence.trim()) set.add(s.interestInfluence.trim());
    });
    return Array.from(set);
  }, [stakeholders]);

  // Keep owner/interest filters valid if records change
  useEffect(() => {
    if (ownerFilter !== 'ALL' && !uniqueOwners.includes(ownerFilter)) {
      setOwnerFilter('ALL');
    }
  }, [uniqueOwners, ownerFilter]);

  useEffect(() => {
    if (interestFilter !== 'ALL' && !uniqueInterestLevels.includes(interestFilter)) {
      setInterestFilter('ALL');
    }
  }, [uniqueInterestLevels, interestFilter]);

  // Owner options for Add / Edit modal
  const formOwnerOptions = useMemo(() => {
    const set = new Set<string>();
    stakeholders.forEach((s) => {
      if (s.owner.trim()) set.add(s.owner.trim());
    });
    teamMembers.forEach((m) => {
      set.add(`${m.name} – ${m.role}`);
    });
    if (formState.owner.trim()) {
      set.add(formState.owner.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [stakeholders, teamMembers, formState.owner]);

  const formInterestOptions = useMemo(() => {
    const set = new Set<string>(INTEREST_INFLUENCE_OPTIONS);
    stakeholders.forEach((s) => {
      if (s.interestInfluence.trim()) set.add(s.interestInfluence.trim());
    });
    if (formState.interestInfluence.trim()) {
      set.add(formState.interestInfluence.trim());
    }
    return Array.from(set);
  }, [stakeholders, formState.interestInfluence]);

  // Filtered stakeholders
  const filteredStakeholders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stakeholders.filter((s) => {
      if (q) {
        const haystack = [
          s.stakeholderGroup,
          s.interestInfluence,
          s.whatTheyNeed,
          s.engagementMethodTiming,
          s.owner,
          s.notes,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (ownerFilter !== 'ALL' && s.owner.trim() !== ownerFilter) {
        return false;
      }

      if (interestFilter !== 'ALL' && s.interestInfluence.trim() !== interestFilter) {
        return false;
      }

      if (engagementStatusFilter !== 'ALL' && s.engagementStatus !== engagementStatusFilter) {
        return false;
      }

      return true;
    });
  }, [stakeholders, searchQuery, ownerFilter, interestFilter, engagementStatusFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    ownerFilter !== 'ALL' ||
    interestFilter !== 'ALL' ||
    engagementStatusFilter !== 'ALL';

  const handleClearFilters = () => {
    setSearchQuery('');
    setOwnerFilter('ALL');
    setInterestFilter('ALL');
    setEngagementStatusFilter('ALL');
  };

  // Helper: find avatar initials if owner string starts with a team member name
  const getMemberFromOwnerLabel = (ownerLabel: string) => {
    const lower = ownerLabel.toLowerCase();
    return teamMembers.find((m) => lower.startsWith(m.name.toLowerCase()));
  };

  const getShortOwnerDisplay = (ownerLabel: string) => {
    const parts = ownerLabel.split('–');
    if (parts.length >= 2) {
      return {
        name: parts[0].trim(),
        role: parts.slice(1).join('–').trim(),
      };
    }
    return { name: ownerLabel.trim(), role: '' };
  };

  // Add / Edit Handlers
  const handleOpenAddModal = () => {
    const defaultMember =
      teamMembers.find((m) => m.systemRole === 'project_manager') || teamMembers[0];
    const defaultOwner = defaultMember
      ? `${defaultMember.name} – ${defaultMember.role}`
      : 'Aya Ashraf – Project Manager';

    setEditingId(null);
    setFormState({
      stakeholderGroup: '',
      interestInfluence: 'High / Medium',
      whatTheyNeed: '',
      engagementMethodTiming: '',
      owner: defaultOwner,
      engagementStatus: 'Not Started',
      lastEngagementDate: '',
      nextEngagementDate: '',
      notes: '',
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (record: StakeholderEngagementRecord) => {
    setEditingId(record.id);
    setFormState({
      stakeholderGroup: record.stakeholderGroup,
      interestInfluence: record.interestInfluence,
      whatTheyNeed: record.whatTheyNeed,
      engagementMethodTiming: record.engagementMethodTiming,
      owner: record.owner,
      engagementStatus: record.engagementStatus,
      lastEngagementDate: record.lastEngagementDate,
      nextEngagementDate: record.nextEngagementDate,
      notes: record.notes,
    });
    setFormError('');
    setIsFormModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const stakeholderGroup = formState.stakeholderGroup.trim();
    const interestInfluence = formState.interestInfluence.trim();
    const whatTheyNeed = formState.whatTheyNeed.trim();
    const engagementMethodTiming = formState.engagementMethodTiming.trim();
    const owner = formState.owner.trim();

    if (!stakeholderGroup) {
      setFormError('Stakeholder / Group name is required.');
      return;
    }
    if (!interestInfluence) {
      setFormError('Interest / Influence is required.');
      return;
    }
    if (!whatTheyNeed) {
      setFormError('What They Need is required.');
      return;
    }
    if (!engagementMethodTiming) {
      setFormError('Engagement Method / Timing is required.');
      return;
    }
    if (!owner) {
      setFormError('Owner is required.');
      return;
    }

    const updatedFields: Omit<StakeholderEngagementRecord, 'id'> = {
      stakeholderGroup,
      interestInfluence,
      whatTheyNeed,
      engagementMethodTiming,
      owner,
      engagementStatus: formState.engagementStatus,
      lastEngagementDate: formState.lastEngagementDate.trim(),
      nextEngagementDate: formState.nextEngagementDate.trim(),
      notes: formState.notes.trim(),
    };

    if (editingId) {
      setStakeholders((prev) =>
        prev.map((item) => (item.id === editingId ? { id: editingId, ...updatedFields } : item))
      );
    } else {
      const newRecord: StakeholderEngagementRecord = {
        id: `STK-${Date.now().toString(36)}`,
        ...updatedFields,
      };
      setStakeholders((prev) => [...prev, newRecord]);
    }

    setIsFormModalOpen(false);
  };

  const handleInlineEngagementStatusChange = (id: string, nextStatus: EngagementStatus) => {
    setStakeholders((prev) =>
      prev.map((item) => (item.id === id ? { ...item, engagementStatus: nextStatus } : item))
    );
  };

  const handleConfirmDelete = () => {
    if (!deletingStakeholder) return;
    setStakeholders((prev) => prev.filter((item) => item.id !== deletingStakeholder.id));
    setDeletingStakeholder(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Module Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <Handshake className="w-5 h-5 text-[#D99A24]" />
              Stakeholder & User Engagement
            </h2>
            <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
              {summaryStats.total} Group{summaryStats.total === 1 ? '' : 's'}
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Official MASAR stakeholder engagement register, communication needs, ownership, and ongoing engagement tracking.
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
            href={OFFICIAL_STAKEHOLDER_PDF_URL}
            download={OFFICIAL_STAKEHOLDER_PDF_FILENAME}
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
            <span>Add Stakeholder Group</span>
          </button>
        </div>
      </div>

      {/* Dashboard Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-3.5">
        {/* Total Stakeholder Groups */}
        <button
          type="button"
          onClick={() => {
            setInterestFilter('ALL');
            setOwnerFilter('ALL');
          }}
          className={`xl:col-span-2 text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
            interestFilter === 'ALL' && ownerFilter === 'ALL'
              ? 'border-[#102653] ring-1 ring-[#102653]/30'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
            <span>Total Stakeholder Groups</span>
            <Users className="w-4 h-4 text-[#102653] shrink-0" />
          </div>
          <div className="text-2xl font-extrabold text-[#102653] mt-2 font-mono">
            {summaryStats.total}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">All registered groups</div>
        </button>

        {/* High / High Stakeholders */}
        <button
          type="button"
          onClick={() =>
            setInterestFilter(interestFilter === 'High / High' ? 'ALL' : 'High / High')
          }
          className={`xl:col-span-2 text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
            interestFilter === 'High / High'
              ? 'border-[#102653] ring-1 ring-[#102653]/30'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#102653]">
            <span>High / High Stakeholders</span>
            <ShieldCheck className="w-4 h-4 text-[#D99A24] shrink-0" />
          </div>
          <div className="text-2xl font-extrabold text-[#102653] mt-2 font-mono">
            {summaryStats.highHigh}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">Manage closely</div>
        </button>

        {/* High / Medium Stakeholders */}
        <button
          type="button"
          onClick={() =>
            setInterestFilter(interestFilter === 'High / Medium' ? 'ALL' : 'High / Medium')
          }
          className={`xl:col-span-2 text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
            interestFilter === 'High / Medium'
              ? 'border-[#D99A24] ring-1 ring-[#D99A24]/40'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#B07A14]">
            <span>High / Medium Stakeholders</span>
            <Layers className="w-4 h-4 text-[#D99A24] shrink-0" />
          </div>
          <div className="text-2xl font-extrabold text-[#B07A14] mt-2 font-mono">
            {summaryStats.highMedium}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">Keep informed & aligned</div>
        </button>

        {/* Stakeholders by Owner */}
        <div className="sm:col-span-2 xl:col-span-6 bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#102653] mb-2.5">
            <span>Stakeholders by Owner</span>
            <span className="font-mono text-[#64748B]">
              {summaryStats.byOwner.length} Owner{summaryStats.byOwner.length === 1 ? '' : 's'}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {summaryStats.byOwner.map(({ owner, count }) => {
              const short = getShortOwnerDisplay(owner);
              const isSelected = ownerFilter === owner;
              return (
                <button
                  key={owner}
                  type="button"
                  onClick={() => setOwnerFilter(isSelected ? 'ALL' : owner)}
                  title={`${owner} (${count}) — click to filter`}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#D99A24] text-white border-[#D99A24]'
                      : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#102653] border-[#CBD5E1]'
                  }`}
                >
                  <span>{short.name}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded font-mono text-[10px] font-bold ${
                      isSelected
                        ? 'bg-white/25 text-white'
                        : 'bg-white text-[#102653] border border-[#E2E8F0]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Search & Filters Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
          {/* Search by stakeholder name or keywords */}
          <div className="lg:col-span-5 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search stakeholder group, needs, method, owner, or notes..."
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

          {/* Filter by Interest / Influence */}
          <div className="lg:col-span-2">
            <select
              value={interestFilter}
              onChange={(e) => setInterestFilter(e.target.value)}
              aria-label="Filter by Interest / Influence"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Interest / Influence</option>
              {uniqueInterestLevels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Engagement Status */}
          <div className="lg:col-span-2">
            <select
              value={engagementStatusFilter}
              onChange={(e) =>
                setEngagementStatusFilter(e.target.value as 'ALL' | EngagementStatus)
              }
              aria-label="Filter by Engagement Status"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Engagement Statuses</option>
              {ENGAGEMENT_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
          <span className="text-[#64748B]">
            Showing <strong className="text-[#102653]">{filteredStakeholders.length}</strong> of{' '}
            <strong className="text-[#102653]">{stakeholders.length}</strong> stakeholder groups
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

      {/* Stakeholder Table */}
      {filteredStakeholders.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center space-y-3 shadow-sm">
          <Users className="w-8 h-8 text-[#94A3B8] mx-auto" />
          <div className="text-sm font-bold text-[#102653]">
            {stakeholders.length === 0
              ? 'No Stakeholder Groups Registered'
              : 'No Matching Stakeholder Groups'}
          </div>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            {stakeholders.length === 0
              ? 'Click "Add Stakeholder Group" to add a stakeholder record.'
              : 'No stakeholder groups match your current search or filters.'}
          </p>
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
      ) : (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#EAF0F7] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#102653]">
                  <th className="py-3.5 px-4 min-w-[210px]">Stakeholder / Group</th>
                  <th className="py-3.5 px-3.5 whitespace-nowrap min-w-[130px]">
                    Interest / Influence
                  </th>
                  <th className="py-3.5 px-3.5 min-w-[250px] max-w-[330px]">What They Need</th>
                  <th className="py-3.5 px-3.5 min-w-[250px] max-w-[330px]">
                    Engagement Method / Timing
                  </th>
                  <th className="py-3.5 px-3.5 min-w-[190px]">Owner</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-xs">
                {filteredStakeholders.map((record) => {
                  const isExpanded = Boolean(expandedRowIds[record.id]);
                  const ownerMember = getMemberFromOwnerLabel(record.owner);
                  const ownerParts = getShortOwnerDisplay(record.owner);
                  const hasTrackingDetails = Boolean(
                    record.lastEngagementDate || record.nextEngagementDate || record.notes
                  );

                  return (
                    <React.Fragment key={record.id}>
                      <tr className="hover:bg-[#F8FAFC] transition-colors align-top">
                        {/* Stakeholder / Group + Inline Engagement Status Tracking */}
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-[#102653] leading-snug">
                            {record.stakeholderGroup}
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <select
                              value={record.engagementStatus}
                              onChange={(e) =>
                                handleInlineEngagementStatusChange(
                                  record.id,
                                  e.target.value as EngagementStatus
                                )
                              }
                              aria-label={`Engagement Status for ${record.stakeholderGroup}`}
                              className={`rounded-md px-2 py-0.5 text-[10px] font-semibold focus:outline-none cursor-pointer ${ENGAGEMENT_STATUS_STYLES[record.engagementStatus]}`}
                            >
                              {ENGAGEMENT_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() =>
                                setExpandedRowIds((prev) => ({
                                  ...prev,
                                  [record.id]: !prev[record.id],
                                }))
                              }
                              className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#B07A14] hover:text-[#102653] px-1.5 py-0.5 rounded bg-[#F4F6F9] border border-[#E2E8F0] cursor-pointer"
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp className="w-3 h-3" />
                                  <span>Hide details</span>
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="w-3 h-3" />
                                  <span>
                                    {hasTrackingDetails ? 'Details & Tracking' : 'Expand'}
                                  </span>
                                </>
                              )}
                            </button>
                          </div>
                        </td>

                        {/* Interest / Influence */}
                        <td className="py-3.5 px-3.5 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold ${getInterestInfluenceStyle(
                              record.interestInfluence
                            )}`}
                          >
                            {record.interestInfluence}
                          </span>
                        </td>

                        {/* What They Need */}
                        <td className="py-3.5 px-3.5 min-w-[250px] max-w-[330px]">
                          <div
                            className={`text-[#243247] leading-relaxed whitespace-normal break-words ${
                              isExpanded ? '' : 'line-clamp-3'
                            }`}
                          >
                            {record.whatTheyNeed}
                          </div>
                        </td>

                        {/* Engagement Method / Timing */}
                        <td className="py-3.5 px-3.5 min-w-[250px] max-w-[330px]">
                          <div
                            className={`text-[#243247] leading-relaxed whitespace-normal break-words ${
                              isExpanded ? '' : 'line-clamp-3'
                            }`}
                          >
                            {record.engagementMethodTiming}
                          </div>
                        </td>

                        {/* Owner */}
                        <td className="py-3.5 px-3.5 min-w-[190px]">
                          <div className="flex items-start gap-2">
                            {ownerMember && (
                              <span
                                className={`w-6 h-6 rounded-full ${ownerMember.avatarColor} text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5`}
                              >
                                {ownerMember.initials}
                              </span>
                            )}
                            <div className="min-w-0">
                              <div className="font-semibold text-[#102653] leading-snug">
                                {ownerParts.name}
                              </div>
                              {ownerParts.role && (
                                <div className="text-[11px] text-[#64748B] leading-snug">
                                  {ownerParts.role}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setViewingStakeholder(record)}
                              title="View Full Details & Tracking"
                              className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] border border-[#E2E8F0] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(record)}
                              title="Edit Stakeholder & Tracking"
                              className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-amber-50 text-[#B07A14] border border-[#E2E8F0] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingStakeholder(record)}
                              title="Delete Stakeholder Group"
                              className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-rose-50 text-rose-600 border border-[#E2E8F0] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Tracking Details Strip */}
                      {isExpanded && (
                        <tr className="bg-[#F4F6F9]/80">
                          <td colSpan={6} className="px-4 py-3 border-t border-dashed border-[#CBD5E1]">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                              <div className="bg-white border border-[#E2E8F0] rounded-xl p-2.5">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                                  Engagement Status
                                </div>
                                <div className="mt-1">
                                  <span
                                    className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${ENGAGEMENT_STATUS_STYLES[record.engagementStatus]}`}
                                  >
                                    {record.engagementStatus}
                                  </span>
                                </div>
                              </div>

                              <div className="bg-white border border-[#E2E8F0] rounded-xl p-2.5">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-[#D99A24]" />
                                  <span>Last Engagement Date</span>
                                </div>
                                <div className="mt-1 font-mono font-semibold text-[#102653]">
                                  {record.lastEngagementDate || 'Not recorded'}
                                </div>
                              </div>

                              <div className="bg-white border border-[#E2E8F0] rounded-xl p-2.5">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1">
                                  <Calendar className="w-3 h-3 text-[#102653]" />
                                  <span>Next Engagement Date</span>
                                </div>
                                <div className="mt-1 font-mono font-semibold text-[#102653]">
                                  {record.nextEngagementDate || 'Not scheduled'}
                                </div>
                              </div>

                              <div className="bg-white border border-[#E2E8F0] rounded-xl p-2.5">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] flex items-center gap-1">
                                  <StickyNote className="w-3 h-3 text-[#D99A24]" />
                                  <span>Notes / Feedback</span>
                                </div>
                                <div className="mt-1 text-[#243247] leading-snug">
                                  {record.notes || 'No notes recorded yet.'}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* ADD / EDIT STAKEHOLDER MODAL                                      */}
      {/* ================================================================= */}
      {isFormModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsFormModalOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#102653] text-[#F3C465] flex items-center justify-center">
                  <Handshake className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#102653]">
                    {editingId ? 'Edit Stakeholder & Engagement Tracking' : 'Add New Stakeholder Group'}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Manage official stakeholder details and optional ongoing engagement tracking.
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

            <form onSubmit={handleSaveForm} className="p-5 space-y-4 text-xs overflow-y-auto">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Original Stakeholder Register Fields */}
              <div className="space-y-3.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#102653] border-b border-[#E2E8F0] pb-1">
                  Stakeholder Register Information
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Stakeholder / Group <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={formState.stakeholderGroup}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, stakeholderGroup: e.target.value }))
                    }
                    placeholder="e.g. Students – Target Users"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-bold text-[#102653] mb-1">
                      Interest / Influence <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={formState.interestInfluence}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, interestInfluence: e.target.value }))
                      }
                      className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                    >
                      {formInterestOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#102653] mb-1">
                      Owner <span className="text-rose-600">*</span>
                    </label>
                    <select
                      value={formState.owner}
                      onChange={(e) => setFormState((s) => ({ ...s, owner: e.target.value }))}
                      className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                    >
                      {formOwnerOptions.map((owner) => (
                        <option key={owner} value={owner}>
                          {owner}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    What They Need <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={formState.whatTheyNeed}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, whatTheyNeed: e.target.value }))
                    }
                    placeholder="Enter stakeholder needs and expectations..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Engagement Method / Timing <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={formState.engagementMethodTiming}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, engagementMethodTiming: e.target.value }))
                    }
                    placeholder="Enter engagement channels, cadence, and timing..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>
              </div>

              {/* Optional Engagement Tracking Fields */}
              <div className="space-y-3.5 pt-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B07A14] border-b border-[#E2E8F0] pb-1">
                  Engagement Tracking (Optional Monitoring Fields)
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block font-bold text-[#102653] mb-1">
                      Engagement Status
                    </label>
                    <select
                      value={formState.engagementStatus}
                      onChange={(e) =>
                        setFormState((s) => ({
                          ...s,
                          engagementStatus: e.target.value as EngagementStatus,
                        }))
                      }
                      className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                    >
                      {ENGAGEMENT_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#102653] mb-1">
                      Last Engagement Date
                    </label>
                    <input
                      type="date"
                      value={formState.lastEngagementDate}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, lastEngagementDate: e.target.value }))
                      }
                      className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-mono focus:outline-none focus:bg-white focus:border-[#D99A24]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#102653] mb-1">
                      Next Engagement Date
                    </label>
                    <input
                      type="date"
                      value={formState.nextEngagementDate}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, nextEngagementDate: e.target.value }))
                      }
                      className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-mono focus:outline-none focus:bg-white focus:border-[#D99A24]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">Notes / Feedback</label>
                  <textarea
                    rows={3}
                    value={formState.notes}
                    onChange={(e) => setFormState((s) => ({ ...s, notes: e.target.value }))}
                    placeholder="Record engagement outcomes, stakeholder feedback, or follow-up actions..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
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
                  <span>{editingId ? 'Save Changes' : 'Add Stakeholder Group'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW STAKEHOLDER DETAILS MODAL                                    */}
      {/* ================================================================= */}
      {viewingStakeholder && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setViewingStakeholder(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${getInterestInfluenceStyle(
                    viewingStakeholder.interestInfluence
                  )}`}
                >
                  {viewingStakeholder.interestInfluence}
                </span>
                <h3 className="text-sm font-bold text-[#102653] truncate">
                  {viewingStakeholder.stakeholderGroup}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingStakeholder(null)}
                className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#64748B] hover:text-[#102653] border border-[#CBD5E1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-[#64748B]">
                    Owner
                  </div>
                  <div className="text-[#102653] font-semibold mt-1">
                    {viewingStakeholder.owner}
                  </div>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-[#64748B]">
                    Engagement Status
                  </div>
                  <div className="mt-1">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${ENGAGEMENT_STATUS_STYLES[viewingStakeholder.engagementStatus]}`}
                    >
                      {viewingStakeholder.engagementStatus}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
                <div className="text-[10px] uppercase tracking-wider font-bold text-[#64748B] mb-1">
                  What They Need
                </div>
                <p className="text-[#243247] leading-relaxed whitespace-normal">
                  {viewingStakeholder.whatTheyNeed}
                </p>
              </div>

              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
                <div className="text-[10px] uppercase tracking-wider font-bold text-[#64748B] mb-1">
                  Engagement Method / Timing
                </div>
                <p className="text-[#243247] leading-relaxed whitespace-normal">
                  {viewingStakeholder.engagementMethodTiming}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-[#64748B]">
                    Last Engagement Date
                  </div>
                  <div className="text-[#102653] font-mono font-semibold mt-1">
                    {viewingStakeholder.lastEngagementDate || 'Not recorded'}
                  </div>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-[#64748B]">
                    Next Engagement Date
                  </div>
                  <div className="text-[#102653] font-mono font-semibold mt-1">
                    {viewingStakeholder.nextEngagementDate || 'Not scheduled'}
                  </div>
                </div>
              </div>

              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
                <div className="text-[10px] uppercase tracking-wider font-bold text-[#64748B] mb-1">
                  Notes / Feedback
                </div>
                <p className="text-[#243247] leading-relaxed whitespace-pre-line">
                  {viewingStakeholder.notes || 'No notes or feedback recorded yet.'}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingStakeholder;
                    setViewingStakeholder(null);
                    handleOpenEditModal(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Stakeholder</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingStakeholder(null)}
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
      {deletingStakeholder && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeletingStakeholder(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <h3 className="text-sm font-bold text-rose-800">Delete Stakeholder Group</h3>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-[#243247] leading-relaxed">
                Are you sure you want to delete stakeholder group{' '}
                <strong className="text-[#102653]">{deletingStakeholder.stakeholderGroup}</strong>?
                This action cannot be undone.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setDeletingStakeholder(null)}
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
                    {OFFICIAL_STAKEHOLDER_PDF_FILENAME}
                  </h3>
                  <p className="text-[11px] text-[#64748B] truncate">
                    Official MASAR Stakeholder and User Engagement Matrix (Pages 1–2)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={OFFICIAL_STAKEHOLDER_PDF_URL}
                  download={OFFICIAL_STAKEHOLDER_PDF_FILENAME}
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
                src={`${OFFICIAL_STAKEHOLDER_PDF_URL}#view=FitH`}
                title="MASAR Stakeholder and User Engagement PDF Preview"
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
