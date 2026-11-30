import React, { useState, useEffect, useMemo } from 'react';
import {
  FolderOpen,
  CheckCircle2,
  XCircle,
  GitPullRequest,
  Plus,
  Edit3,
  Trash2,
  Search,
  Eye,
  RotateCcw,
  AlertTriangle,
  X,
  Save,
  ChevronDown,
  ChevronRight,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';
import {
  INITIAL_IN_SCOPE_ITEMS,
  INITIAL_OUT_OF_SCOPE_ITEMS,
  INITIAL_SCOPE_CHANGE_REQUESTS,
  ScopeItem,
  ScopeChangeRequest,
  ScopeChangeStatus,
} from '../../data/officialScopeAndRequirements';

const STORAGE_KEYS = {
  IN_SCOPE: 'masar_scope_in_items_v1',
  OUT_OF_SCOPE: 'masar_scope_out_items_v1',
  CHANGE_REQUESTS: 'masar_scope_change_requests_v1',
};

function generateNextId(items: Array<{ id: string }>, prefix: string): string {
  const maxNum = items.reduce((max, item) => {
    const match = item.id.match(new RegExp(`^${prefix}-(\\d+)$`, 'i'));
    if (!match) return max;
    const n = parseInt(match[1], 10);
    return !isNaN(n) && n > max ? n : max;
  }, 0);
  return `${prefix}-${String(maxNum + 1).padStart(2, '0')}`;
}

const CHANGE_STATUS_STYLES: Record<ScopeChangeStatus, string> = {
  Pending: 'bg-slate-100 text-slate-700 border border-slate-200',
  'Under Review': 'bg-amber-50 text-amber-800 border border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border border-rose-200',
};

export const ScopeDocumentsModule: React.FC = () => {
  // Persistent States (browser localStorage only)
  const [inScopeItems, setInScopeItems] = useState<ScopeItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.IN_SCOPE);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback to initial baseline
    }
    return INITIAL_IN_SCOPE_ITEMS;
  });

  const [outOfScopeItems, setOutOfScopeItems] = useState<ScopeItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.OUT_OF_SCOPE);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback to initial baseline
    }
    return INITIAL_OUT_OF_SCOPE_ITEMS;
  });

  const [changeRequests, setChangeRequests] = useState<ScopeChangeRequest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CHANGE_REQUESTS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback to initial
    }
    return INITIAL_SCOPE_CHANGE_REQUESTS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.IN_SCOPE, JSON.stringify(inScopeItems));
  }, [inScopeItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.OUT_OF_SCOPE, JSON.stringify(outOfScopeItems));
  }, [outOfScopeItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CHANGE_REQUESTS, JSON.stringify(changeRequests));
  }, [changeRequests]);

  // Filters & Row Expansion
  const [inSearch, setInSearch] = useState('');
  const [inAreaFilter, setInAreaFilter] = useState('ALL');
  const [expandedInIds, setExpandedInIds] = useState<Record<string, boolean>>({});

  const [outSearch, setOutSearch] = useState('');
  const [outAreaFilter, setOutAreaFilter] = useState('ALL');
  const [expandedOutIds, setExpandedOutIds] = useState<Record<string, boolean>>({});

  const [crSearch, setCrSearch] = useState('');
  const [crStatusFilter, setCrStatusFilter] = useState<'ALL' | ScopeChangeStatus>('ALL');

  const inAreas = useMemo(
    () => Array.from(new Set(inScopeItems.map((i) => i.area))),
    [inScopeItems]
  );
  const outAreas = useMemo(
    () => Array.from(new Set(outOfScopeItems.map((i) => i.area))),
    [outOfScopeItems]
  );

  const filteredInScope = useMemo(() => {
    const q = inSearch.trim().toLowerCase();
    return inScopeItems.filter((item) => {
      if (inAreaFilter !== 'ALL' && item.area !== inAreaFilter) return false;
      if (q) {
        return (
          item.id.toLowerCase().includes(q) ||
          item.area.toLowerCase().includes(q) ||
          item.statement.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [inScopeItems, inSearch, inAreaFilter]);

  const filteredOutOfScope = useMemo(() => {
    const q = outSearch.trim().toLowerCase();
    return outOfScopeItems.filter((item) => {
      if (outAreaFilter !== 'ALL' && item.area !== outAreaFilter) return false;
      if (q) {
        return (
          item.id.toLowerCase().includes(q) ||
          item.area.toLowerCase().includes(q) ||
          item.statement.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [outOfScopeItems, outSearch, outAreaFilter]);

  const filteredChangeRequests = useMemo(() => {
    const q = crSearch.trim().toLowerCase();
    return changeRequests.filter((cr) => {
      if (crStatusFilter !== 'ALL' && cr.status !== crStatusFilter) return false;
      if (q) {
        return (
          cr.id.toLowerCase().includes(q) ||
          cr.title.toLowerCase().includes(q) ||
          cr.requestedBy.toLowerCase().includes(q) ||
          cr.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [changeRequests, crSearch, crStatusFilter]);

  // ==========================================
  // MODALS STATE
  // ==========================================

  // Scope Item Add/Edit Modal
  const [scopeModalType, setScopeModalType] = useState<'in' | 'out' | null>(null);
  const [editingScopeItem, setEditingScopeItem] = useState<ScopeItem | null>(null);
  const [scopeIdInput, setScopeIdInput] = useState('');
  const [scopeAreaInput, setScopeAreaInput] = useState('');
  const [scopeStatementInput, setScopeStatementInput] = useState('');
  const [scopeFormError, setScopeFormError] = useState('');

  // Scope Item View Full Modal
  const [viewingScopeItem, setViewingScopeItem] = useState<{
    type: 'in' | 'out';
    item: ScopeItem;
  } | null>(null);

  // Scope Item Delete Confirmation Modal
  const [deletingScopeItem, setDeletingScopeItem] = useState<{
    type: 'in' | 'out';
    item: ScopeItem;
  } | null>(null);

  // Change Request Add/Edit Modal
  const [isCrModalOpen, setIsCrModalOpen] = useState(false);
  const [editingCr, setEditingCr] = useState<ScopeChangeRequest | null>(null);
  const [crForm, setCrForm] = useState<ScopeChangeRequest>({
    id: '',
    title: '',
    description: '',
    reason: '',
    requestedBy: '',
    submissionDate: new Date().toISOString().slice(0, 10),
    impactOnScope: '',
    impactOnSchedule: '',
    impactOnBudget: '',
    status: 'Pending',
    comments: '',
  });
  const [crFormError, setCrFormError] = useState('');

  // Change Request View Details Modal
  const [viewingCr, setViewingCr] = useState<ScopeChangeRequest | null>(null);

  // Change Request Delete Confirmation Modal
  const [deletingCr, setDeletingCr] = useState<ScopeChangeRequest | null>(null);

  // Explicit Apply Approved Change to Baseline Modal
  const [applyingCr, setApplyingCr] = useState<ScopeChangeRequest | null>(null);
  const [applyTargetScope, setApplyTargetScope] = useState<'in_scope' | 'out_of_scope'>('in_scope');
  const [applyMode, setApplyMode] = useState<'add' | 'update'>('add');
  const [applyExistingItemId, setApplyExistingItemId] = useState<string>('');
  const [applyArea, setApplyArea] = useState('');
  const [applyStatement, setApplyStatement] = useState('');
  const [applyError, setApplyError] = useState('');

  // Restore Baseline Confirmation Modal
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);

  // ==========================================
  // SCOPE ITEM HANDLERS (IN-SCOPE & OUT-OF-SCOPE)
  // ==========================================
  const openAddScopeModal = (type: 'in' | 'out') => {
    setScopeModalType(type);
    setEditingScopeItem(null);
    const nextId =
      type === 'in'
        ? generateNextId(inScopeItems, 'IS')
        : generateNextId(outOfScopeItems, 'OOS');
    setScopeIdInput(nextId);
    setScopeAreaInput('');
    setScopeStatementInput('');
    setScopeFormError('');
  };

  const openEditScopeModal = (type: 'in' | 'out', item: ScopeItem) => {
    setScopeModalType(type);
    setEditingScopeItem(item);
    setScopeIdInput(item.id);
    setScopeAreaInput(item.area);
    setScopeStatementInput(item.statement);
    setScopeFormError('');
  };

  const handleSaveScopeItem = (e: React.FormEvent) => {
    e.preventDefault();
    const area = scopeAreaInput.trim();
    const statement = scopeStatementInput.trim();
    if (!area || !statement) {
      setScopeFormError('Both the Area and Statement are required.');
      return;
    }

    if (scopeModalType === 'in') {
      if (editingScopeItem) {
        setInScopeItems((prev) =>
          prev.map((item) =>
            item.id === editingScopeItem.id ? { ...item, area, statement } : item
          )
        );
      } else {
        setInScopeItems((prev) => [...prev, { id: scopeIdInput, area, statement }]);
      }
    } else if (scopeModalType === 'out') {
      if (editingScopeItem) {
        setOutOfScopeItems((prev) =>
          prev.map((item) =>
            item.id === editingScopeItem.id ? { ...item, area, statement } : item
          )
        );
      } else {
        setOutOfScopeItems((prev) => [...prev, { id: scopeIdInput, area, statement }]);
      }
    }

    setScopeModalType(null);
  };

  const confirmDeleteScopeItem = () => {
    if (!deletingScopeItem) return;
    if (deletingScopeItem.type === 'in') {
      setInScopeItems((prev) => prev.filter((i) => i.id !== deletingScopeItem.item.id));
    } else {
      setOutOfScopeItems((prev) => prev.filter((i) => i.id !== deletingScopeItem.item.id));
    }
    setDeletingScopeItem(null);
  };

  // ==========================================
  // SCOPE CHANGE REQUEST HANDLERS
  // ==========================================
  const openNewCrModal = () => {
    setEditingCr(null);
    setCrForm({
      id: generateNextId(changeRequests, 'SCR'),
      title: '',
      description: '',
      reason: '',
      requestedBy: '',
      submissionDate: new Date().toISOString().slice(0, 10),
      impactOnScope: '',
      impactOnSchedule: '',
      impactOnBudget: '',
      status: 'Pending',
      comments: '',
    });
    setCrFormError('');
    setIsCrModalOpen(true);
  };

  const openEditCrModal = (cr: ScopeChangeRequest) => {
    setEditingCr(cr);
    setCrForm({ ...cr });
    setCrFormError('');
    setIsCrModalOpen(true);
  };

  const handleSaveCr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!crForm.title.trim() || !crForm.description.trim() || !crForm.requestedBy.trim()) {
      setCrFormError('Change Title, Change Description, and Requested By are required.');
      return;
    }

    const cleaned: ScopeChangeRequest = {
      ...crForm,
      title: crForm.title.trim(),
      description: crForm.description.trim(),
      reason: crForm.reason.trim(),
      requestedBy: crForm.requestedBy.trim(),
      impactOnScope: crForm.impactOnScope.trim(),
      impactOnSchedule: crForm.impactOnSchedule.trim(),
      impactOnBudget: crForm.impactOnBudget.trim(),
      comments: crForm.comments.trim(),
    };

    if (editingCr) {
      setChangeRequests((prev) =>
        prev.map((item) => (item.id === editingCr.id ? cleaned : item))
      );
    } else {
      setChangeRequests((prev) => [cleaned, ...prev]);
    }

    setIsCrModalOpen(false);
  };

  const handleUpdateCrStatus = (id: string, nextStatus: ScopeChangeStatus) => {
    setChangeRequests((prev) =>
      prev.map((cr) => (cr.id === id ? { ...cr, status: nextStatus } : cr))
    );
  };

  const confirmDeleteCr = () => {
    if (!deletingCr) return;
    setChangeRequests((prev) => prev.filter((c) => c.id !== deletingCr.id));
    setDeletingCr(null);
  };

  const openApplyCrModal = (cr: ScopeChangeRequest) => {
    setApplyingCr(cr);
    setApplyTargetScope('in_scope');
    setApplyMode('add');
    setApplyExistingItemId(inScopeItems[0]?.id || '');
    setApplyArea(cr.title);
    setApplyStatement(cr.description);
    setApplyError('');
  };

  const handleApplyApprovedChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingCr || applyingCr.status !== 'Approved') return;

    const cleanArea = applyArea.trim();
    const cleanStatement = applyStatement.trim();
    if (!cleanArea || !cleanStatement) {
      setApplyError('Baseline Area and Statement are required to apply this approved change.');
      return;
    }

    let appliedId = '';
    if (applyTargetScope === 'in_scope') {
      if (applyMode === 'add') {
        appliedId = generateNextId(inScopeItems, 'IS');
        setInScopeItems((prev) => [
          ...prev,
          { id: appliedId, area: cleanArea, statement: cleanStatement },
        ]);
      } else {
        appliedId = applyExistingItemId;
        setInScopeItems((prev) =>
          prev.map((item) =>
            item.id === applyExistingItemId
              ? { ...item, area: cleanArea, statement: cleanStatement }
              : item
          )
        );
      }
    } else {
      if (applyMode === 'add') {
        appliedId = generateNextId(outOfScopeItems, 'OOS');
        setOutOfScopeItems((prev) => [
          ...prev,
          { id: appliedId, area: cleanArea, statement: cleanStatement },
        ]);
      } else {
        appliedId = applyExistingItemId;
        setOutOfScopeItems((prev) =>
          prev.map((item) =>
            item.id === applyExistingItemId
              ? { ...item, area: cleanArea, statement: cleanStatement }
              : item
          )
        );
      }
    }

    setChangeRequests((prev) =>
      prev.map((cr) =>
        cr.id === applyingCr.id
          ? {
              ...cr,
              appliedToBaseline: true,
              appliedAt: new Date().toISOString().slice(0, 10),
              appliedTarget: applyTargetScope,
              appliedItemId: appliedId,
            }
          : cr
      )
    );
    setApplyingCr(null);
  };

  const handleRestoreBaseline = () => {
    setInScopeItems(INITIAL_IN_SCOPE_ITEMS);
    setOutOfScopeItems(INITIAL_OUT_OF_SCOPE_ITEMS);
    setChangeRequests(INITIAL_SCOPE_CHANGE_REQUESTS);
    setInSearch('');
    setInAreaFilter('ALL');
    setOutSearch('');
    setOutAreaFilter('ALL');
    setCrSearch('');
    setCrStatusFilter('ALL');
    localStorage.removeItem(STORAGE_KEYS.IN_SCOPE);
    localStorage.removeItem(STORAGE_KEYS.OUT_OF_SCOPE);
    localStorage.removeItem(STORAGE_KEYS.CHANGE_REQUESTS);
    setIsRestoreModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-[#D99A24]" />
              Scope Documents
            </h2>
            <span className="text-xs bg-emerald-50 text-emerald-700 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-emerald-200">
              {inScopeItems.length} In-Scope
            </span>
            <span className="text-xs bg-rose-50 text-rose-700 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-rose-200">
              {outOfScopeItems.length} Out-of-Scope
            </span>
            <span className="text-xs bg-amber-50 text-amber-800 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-amber-200">
              {changeRequests.length} Change Requests
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsRestoreModalOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#CBD5E1] text-xs font-medium text-[#243247] hover:text-[#102653] flex items-center gap-1.5 transition-colors cursor-pointer self-start lg:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#D99A24]" />
          <span>Restore Original Baseline</span>
        </button>
      </div>

      {/* ===================================================================== */}
      {/* SECTION A – IN-SCOPE ITEMS */}
      {/* ===================================================================== */}
      <section className="bg-white border border-[#E2E8F0] border-l-4 border-l-emerald-600 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 lg:p-5 bg-[#EAF0F7] border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-base text-[#102653]">
                In-Scope Items
              </h3>
              <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                {filteredInScope.length} of {inScopeItems.length} Included
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={inSearch}
                onChange={(e) => setInSearch(e.target.value)}
                placeholder="Search ID, area, statement..."
                className="bg-white border border-[#CBD5E1] text-[#243247] rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#D99A24]"
              />
            </div>

            <select
              value={inAreaFilter}
              onChange={(e) => setInAreaFilter(e.target.value)}
              className="bg-white border border-[#CBD5E1] text-[#243247] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#D99A24] max-w-[200px]"
            >
              <option value="ALL">All In-Scope Areas</option>
              {inAreas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => openAddScopeModal('in')}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add In-Scope Item</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#243247] border-collapse">
            <thead className="bg-[#EAF0F7] text-[#102653] border-b border-[#CBD5E1]">
              <tr>
                <th className="py-3 px-4 w-24 font-bold text-[11px] uppercase tracking-wider text-emerald-700">
                  ID
                </th>
                <th className="py-3 px-4 w-64 font-bold text-[11px] uppercase tracking-wider">
                  In-Scope Area
                </th>
                <th className="py-3 px-4 font-bold text-[11px] uppercase tracking-wider">
                  Scope Statement
                </th>
                <th className="py-3 px-4 w-32 text-right font-bold text-[11px] uppercase tracking-wider text-[#64748B]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredInScope.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-[#64748B]">
                    No matching In-Scope items found.
                  </td>
                </tr>
              ) : (
                filteredInScope.map((item) => {
                  const isExpanded = Boolean(expandedInIds[item.id]);
                  const isLong = item.statement.length > 125;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#EAF0F7]/60 transition-colors odd:bg-white even:bg-[#F4F6F9]/70"
                    >
                      <td className="py-3 px-4 align-top">
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                          {item.id}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top font-semibold text-[#102653]">
                        {item.area}
                      </td>
                      <td className="py-3 px-4 align-top text-[#243247] leading-relaxed">
                        <p className={!isExpanded && isLong ? 'line-clamp-2' : ''}>
                          {item.statement}
                        </p>
                        {isLong && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedInIds((prev) => ({
                                ...prev,
                                [item.id]: !prev[item.id],
                              }))
                            }
                            className="text-[11px] text-emerald-700 hover:text-emerald-800 font-medium mt-1 inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronDown className="w-3 h-3" /> Show less
                              </>
                            ) : (
                              <>
                                <ChevronRight className="w-3 h-3" /> Read full statement
                              </>
                            )}
                          </button>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingScopeItem({ type: 'in', item })}
                            className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] border border-[#E2E8F0] transition-colors cursor-pointer"
                            title="View Complete Statement"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditScopeModal('in', item)}
                            className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#B07A14] hover:text-[#102653] border border-[#E2E8F0] transition-colors cursor-pointer"
                            title="Edit Item"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingScopeItem({ type: 'in', item })}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                            title="Delete Item"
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
      {/* SECTION B – OUT-OF-SCOPE ITEMS */}
      {/* ===================================================================== */}
      <section className="bg-white border border-[#E2E8F0] border-l-4 border-l-rose-600 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 lg:p-5 bg-[#EAF0F7] border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <XCircle className="w-5 h-5 text-rose-600" />
              <h3 className="font-bold text-base text-[#102653]">
                Out-of-Scope Items
              </h3>
              <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                {filteredOutOfScope.length} of {outOfScopeItems.length} Excluded
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={outSearch}
                onChange={(e) => setOutSearch(e.target.value)}
                placeholder="Search ID, area, exclusion..."
                className="bg-white border border-[#CBD5E1] text-[#243247] rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#D99A24]"
              />
            </div>

            <select
              value={outAreaFilter}
              onChange={(e) => setOutAreaFilter(e.target.value)}
              className="bg-white border border-[#CBD5E1] text-[#243247] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#D99A24] max-w-[200px]"
            >
              <option value="ALL">All Out-of-Scope Areas</option>
              {outAreas.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => openAddScopeModal('out')}
              className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Out-of-Scope Item</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#243247] border-collapse">
            <thead className="bg-[#EAF0F7] text-[#102653] border-b border-[#CBD5E1]">
              <tr>
                <th className="py-3 px-4 w-24 font-bold text-[11px] uppercase tracking-wider text-rose-700">
                  ID
                </th>
                <th className="py-3 px-4 w-64 font-bold text-[11px] uppercase tracking-wider">
                  Out-of-Scope Area
                </th>
                <th className="py-3 px-4 font-bold text-[11px] uppercase tracking-wider">
                  Out-of-Scope Statement
                </th>
                <th className="py-3 px-4 w-32 text-right font-bold text-[11px] uppercase tracking-wider text-[#64748B]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredOutOfScope.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-[#64748B]">
                    No matching Out-of-Scope items found.
                  </td>
                </tr>
              ) : (
                filteredOutOfScope.map((item) => {
                  const isExpanded = Boolean(expandedOutIds[item.id]);
                  const isLong = item.statement.length > 125;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#EAF0F7]/60 transition-colors odd:bg-white even:bg-[#F4F6F9]/70"
                    >
                      <td className="py-3 px-4 align-top">
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-[11px] px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
                          {item.id}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top font-semibold text-[#102653]">
                        {item.area}
                      </td>
                      <td className="py-3 px-4 align-top text-[#243247] leading-relaxed">
                        <p className={!isExpanded && isLong ? 'line-clamp-2' : ''}>
                          {item.statement}
                        </p>
                        {isLong && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedOutIds((prev) => ({
                                ...prev,
                                [item.id]: !prev[item.id],
                              }))
                            }
                            className="text-[11px] text-rose-700 hover:text-rose-800 font-medium mt-1 inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronDown className="w-3 h-3" /> Show less
                              </>
                            ) : (
                              <>
                                <ChevronRight className="w-3 h-3" /> Read full exclusion
                              </>
                            )}
                          </button>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingScopeItem({ type: 'out', item })}
                            className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] border border-[#E2E8F0] transition-colors cursor-pointer"
                            title="View Complete Exclusion Statement"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditScopeModal('out', item)}
                            className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#B07A14] hover:text-[#102653] border border-[#E2E8F0] transition-colors cursor-pointer"
                            title="Edit Item"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingScopeItem({ type: 'out', item })}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                            title="Delete Item"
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
      {/* SECTION C – SCOPE CHANGE REQUESTS */}
      {/* ===================================================================== */}
      <section className="bg-white border border-[#E2E8F0] border-l-4 border-l-[#D99A24] rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 lg:p-5 bg-[#EAF0F7] border-b border-[#E2E8F0] space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <GitPullRequest className="w-5 h-5 text-[#D99A24]" />
                <h3 className="font-bold text-base text-[#102653]">
                  Scope Change Requests
                </h3>
                <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  {changeRequests.length} Logged
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  value={crSearch}
                  onChange={(e) => setCrSearch(e.target.value)}
                  placeholder="Search requests..."
                  className="bg-white border border-[#CBD5E1] text-[#243247] rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <select
                value={crStatusFilter}
                onChange={(e) =>
                  setCrStatusFilter(e.target.value as 'ALL' | ScopeChangeStatus)
                }
                className="bg-white border border-[#CBD5E1] text-[#243247] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Under Review">Under Review</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>

              <button
                type="button"
                onClick={openNewCrModal}
                className="px-4 py-1.5 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ New Change Request</span>
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredChangeRequests.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-2">
              <p className="text-xs text-[#64748B]">
                {changeRequests.length === 0
                  ? 'No Scope Change Requests have been submitted yet. The approved In-Scope (IS-01–IS-17) and Out-of-Scope (OOS-01–OOS-16) baseline is active.'
                  : 'No change requests match your current search or status filter.'}
              </p>
              {changeRequests.length === 0 && (
                <button
                  type="button"
                  onClick={openNewCrModal}
                  className="px-3.5 py-1.5 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#CBD5E1] text-[#B07A14] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log First Scope Change Request</span>
                </button>
              )}
            </div>
          ) : (
            <table className="w-full text-left text-xs text-[#243247] border-collapse">
              <thead className="bg-[#EAF0F7] text-[#102653] border-b border-[#CBD5E1]">
                <tr>
                  <th className="py-3 px-4 font-bold text-[11px] uppercase tracking-wider text-[#B07A14]">
                    CR ID
                  </th>
                  <th className="py-3 px-4 font-bold text-[11px] uppercase tracking-wider">
                    Change Title & Summary
                  </th>
                  <th className="py-3 px-4 font-bold text-[11px] uppercase tracking-wider">
                    Requested By
                  </th>
                  <th className="py-3 px-4 font-bold text-[11px] uppercase tracking-wider">
                    Date
                  </th>
                  <th className="py-3 px-4 font-bold text-[11px] uppercase tracking-wider">
                    Decision Status
                  </th>
                  <th className="py-3 px-4 font-bold text-[11px] uppercase tracking-wider">
                    Baseline Sync
                  </th>
                  <th className="py-3 px-4 text-right font-bold text-[11px] uppercase tracking-wider text-[#64748B]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredChangeRequests.map((cr) => (
                  <tr
                    key={cr.id}
                    className="hover:bg-[#EAF0F7]/60 transition-colors odd:bg-white even:bg-[#F4F6F9]/70"
                  >
                    <td className="py-3 px-4 align-top font-mono font-bold text-[#102653]">
                      {cr.id}
                    </td>
                    <td className="py-3 px-4 align-top max-w-md">
                      <div className="font-semibold text-[#102653]">{cr.title}</div>
                      <div className="text-[11px] text-[#64748B] line-clamp-2 mt-0.5">
                        {cr.description}
                      </div>
                    </td>
                    <td className="py-3 px-4 align-top text-[#243247] whitespace-nowrap">
                      {cr.requestedBy}
                    </td>
                    <td className="py-3 px-4 align-top font-mono text-[#64748B] whitespace-nowrap">
                      {cr.submissionDate}
                    </td>
                    <td className="py-3 px-4 align-top">
                      <select
                        value={cr.status}
                        onChange={(e) =>
                          handleUpdateCrStatus(cr.id, e.target.value as ScopeChangeStatus)
                        }
                        aria-label={`Decision status for ${cr.id}`}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer focus:outline-none ${CHANGE_STATUS_STYLES[cr.status]}`}
                      >
                        <option value="Pending" className="bg-white text-slate-700">
                          Pending
                        </option>
                        <option value="Under Review" className="bg-white text-amber-800">
                          Under Review
                        </option>
                        <option value="Approved" className="bg-white text-emerald-700">
                          Approved
                        </option>
                        <option value="Rejected" className="bg-white text-rose-700">
                          Rejected
                        </option>
                      </select>
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      {cr.appliedToBaseline ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          <CheckCircle2 className="w-3 h-3" />
                          Applied ({cr.appliedItemId})
                        </span>
                      ) : cr.status === 'Approved' ? (
                        <button
                          type="button"
                          onClick={() => openApplyCrModal(cr)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                        >
                          <ArrowUpRight className="w-3 h-3" />
                          Apply to Baseline
                        </button>
                      ) : (
                        <span className="text-[11px] text-[#64748B] italic">
                          Not applied
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 align-top text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingCr(cr)}
                          className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] border border-[#E2E8F0] transition-colors cursor-pointer"
                          title="View Change Request Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditCrModal(cr)}
                          className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#B07A14] hover:text-[#102653] border border-[#E2E8F0] transition-colors cursor-pointer"
                          title="Edit Change Request"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingCr(cr)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                          title="Delete Change Request"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* MODAL 1: ADD / EDIT IN-SCOPE OR OUT-OF-SCOPE ITEM */}
      {/* ===================================================================== */}
      {scopeModalType && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-lg w-full shadow-2xl text-[#243247] overflow-hidden">
            <div className="px-6 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {scopeModalType === 'in' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600" />
                )}
                <h3 className="font-bold text-base text-[#102653]">
                  {editingScopeItem
                    ? `Edit ${scopeModalType === 'in' ? 'In-Scope' : 'Out-of-Scope'} Item (${scopeIdInput})`
                    : `Add New ${scopeModalType === 'in' ? 'In-Scope' : 'Out-of-Scope'} Item`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setScopeModalType(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white/80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveScopeItem} className="p-6 space-y-4 text-xs">
              {scopeFormError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{scopeFormError}</span>
                </div>
              )}

              <div>
                <label className="block text-[#64748B] font-medium mb-1">
                  Item ID (Auto-generated)
                </label>
                <input
                  type="text"
                  readOnly
                  value={scopeIdInput}
                  className="w-full bg-[#EAF0F7] border border-[#CBD5E1] rounded-lg px-3 py-2 font-mono font-bold text-[#B07A14] text-xs"
                />
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  {scopeModalType === 'in' ? 'In-Scope Area *' : 'Out-of-Scope Area *'}
                </label>
                <input
                  type="text"
                  required
                  value={scopeAreaInput}
                  onChange={(e) => setScopeAreaInput(e.target.value)}
                  placeholder="e.g. Alumni mentorship directory"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  {scopeModalType === 'in' ? 'Scope Statement *' : 'Out-of-Scope Statement *'}
                </label>
                <textarea
                  rows={4}
                  required
                  value={scopeStatementInput}
                  onChange={(e) => setScopeStatementInput(e.target.value)}
                  placeholder="Enter complete scope definition..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setScopeModalType(null)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 rounded-xl font-bold text-white flex items-center gap-1.5 cursor-pointer shadow-sm ${
                    scopeModalType === 'in'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  <Save className="w-4 h-4" />
                  <span>{editingScopeItem ? 'Save Changes' : 'Add Item'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: VIEW COMPLETE SCOPE / EXCLUSION STATEMENT */}
      {/* ===================================================================== */}
      {viewingScopeItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-lg w-full p-6 text-[#243247] shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2.5">
                {viewingScopeItem.type === 'in' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
                <div>
                  <span
                    className={`font-mono font-bold text-[11px] px-2 py-0.5 rounded border ${
                      viewingScopeItem.type === 'in'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {viewingScopeItem.item.id} •{' '}
                    {viewingScopeItem.type === 'in' ? 'In-Scope' : 'Out-of-Scope'}
                  </span>
                  <h3 className="font-bold text-base text-[#102653] mt-1.5">
                    {viewingScopeItem.item.area}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingScopeItem(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-[#F4F6F9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] uppercase tracking-wider font-bold text-[#64748B]">
                {viewingScopeItem.type === 'in'
                  ? 'Complete Scope Statement'
                  : 'Complete Exclusion Statement'}
              </div>
              <p className="text-sm text-[#243247] leading-relaxed bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4">
                {viewingScopeItem.item.statement}
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setViewingScopeItem(null)}
                className="px-4 py-2 rounded-xl bg-[#102653] hover:bg-[#1B3A75] text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: DELETE SCOPE ITEM CONFIRMATION */}
      {/* ===================================================================== */}
      {deletingScopeItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-sm w-full p-5 text-[#243247] shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-rose-600">
              <Trash2 className="w-5 h-5" />
              <h3 className="font-bold text-base">
                Delete {deletingScopeItem.item.id}?
              </h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Are you sure you want to delete{' '}
              <strong className="text-[#102653]">{deletingScopeItem.item.area}</strong> from{' '}
              {deletingScopeItem.type === 'in' ? 'In-Scope Items' : 'Out-of-Scope Items'}?
            </p>
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setDeletingScopeItem(null)}
                className="px-3.5 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteScopeItem}
                className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 4: CREATE / EDIT SCOPE CHANGE REQUEST */}
      {/* ===================================================================== */}
      {isCrModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-2xl w-full shadow-2xl text-[#243247] my-8 overflow-hidden">
            <div className="px-6 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <GitPullRequest className="w-5 h-5 text-[#D99A24]" />
                <div>
                  <h3 className="font-bold text-base text-[#102653]">
                    {editingCr
                      ? `Edit Scope Change Request (${crForm.id})`
                      : 'New Scope Change Request'}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Logged changes remain separate from the approved baseline until formally approved and applied.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCrModalOpen(false)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white/80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveCr}
              className="p-6 space-y-4 max-h-[78vh] overflow-y-auto text-xs"
            >
              {crFormError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{crFormError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#64748B] font-medium mb-1">
                    Change Request ID
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={crForm.id}
                    className="w-full bg-[#EAF0F7] border border-[#CBD5E1] rounded-lg px-3 py-2 font-mono font-bold text-[#B07A14] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[#243247] font-semibold mb-1">
                    Submission Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={crForm.submissionDate}
                    onChange={(e) =>
                      setCrForm({ ...crForm, submissionDate: e.target.value })
                    }
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[#243247] font-semibold mb-1">
                    Decision Status
                  </label>
                  <select
                    value={crForm.status}
                    onChange={(e) =>
                      setCrForm({
                        ...crForm,
                        status: e.target.value as ScopeChangeStatus,
                      })
                    }
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs font-semibold"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1">
                    Change Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={crForm.title}
                    onChange={(e) => setCrForm({ ...crForm, title: e.target.value })}
                    placeholder="e.g. Add Bilingual Arabic CV Templates"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[#243247] font-semibold mb-1">
                    Requested By *
                  </label>
                  <input
                    type="text"
                    required
                    value={crForm.requestedBy}
                    onChange={(e) =>
                      setCrForm({ ...crForm, requestedBy: e.target.value })
                    }
                    placeholder="e.g. Weaam Abdel Moneim"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  Change Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={crForm.description}
                  onChange={(e) =>
                    setCrForm({ ...crForm, description: e.target.value })
                  }
                  placeholder="Describe the proposed addition, modification, or removal..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  Reason for Change
                </label>
                <textarea
                  rows={2}
                  value={crForm.reason}
                  onChange={(e) => setCrForm({ ...crForm, reason: e.target.value })}
                  placeholder="Business or pilot justification..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1">
                    Impact on Scope
                  </label>
                  <input
                    type="text"
                    value={crForm.impactOnScope}
                    onChange={(e) =>
                      setCrForm({ ...crForm, impactOnScope: e.target.value })
                    }
                    placeholder="e.g. Extends IS-06"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[#243247] font-semibold mb-1">
                    Impact on Schedule
                  </label>
                  <input
                    type="text"
                    value={crForm.impactOnSchedule}
                    onChange={(e) =>
                      setCrForm({ ...crForm, impactOnSchedule: e.target.value })
                    }
                    placeholder="e.g. +5 working days"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[#243247] font-semibold mb-1">
                    Impact on Budget
                  </label>
                  <input
                    type="text"
                    value={crForm.impactOnBudget}
                    onChange={(e) =>
                      setCrForm({ ...crForm, impactOnBudget: e.target.value })
                    }
                    placeholder="e.g. EGP 0 / Within contingency"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  Comments
                </label>
                <textarea
                  rows={2}
                  value={crForm.comments}
                  onChange={(e) => setCrForm({ ...crForm, comments: e.target.value })}
                  placeholder="Review notes or governance remarks..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCrModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingCr ? 'Save Change Request' : 'Submit Change Request'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 5: VIEW CHANGE REQUEST DETAILS */}
      {/* ===================================================================== */}
      {viewingCr && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-xl w-full p-6 text-[#243247] shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-[#B07A14] bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    {viewingCr.id}
                  </span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded font-semibold ${
                      CHANGE_STATUS_STYLES[viewingCr.status]
                    }`}
                  >
                    {viewingCr.status}
                  </span>
                  {viewingCr.appliedToBaseline && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                      Applied to Baseline ({viewingCr.appliedItemId})
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-base text-[#102653] mt-2">
                  {viewingCr.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingCr(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-[#F4F6F9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                <div>
                  <span className="text-[#64748B] block">Requested By</span>
                  <strong className="text-[#102653]">{viewingCr.requestedBy}</strong>
                </div>
                <div>
                  <span className="text-[#64748B] block">Submission Date</span>
                  <strong className="text-[#102653] font-mono">
                    {viewingCr.submissionDate}
                  </strong>
                </div>
              </div>

              <div>
                <span className="text-[#64748B] font-semibold block mb-1">
                  Change Description
                </span>
                <p className="text-[#243247] bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3 leading-relaxed">
                  {viewingCr.description}
                </p>
              </div>

              {viewingCr.reason && (
                <div>
                  <span className="text-[#64748B] font-semibold block mb-1">
                    Reason for Change
                  </span>
                  <p className="text-[#243247] bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3 leading-relaxed">
                    {viewingCr.reason}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <span className="text-[10px] uppercase text-[#64748B] font-bold block">
                    Impact on Scope
                  </span>
                  <span className="text-[#243247] mt-1 block">
                    {viewingCr.impactOnScope || '—'}
                  </span>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <span className="text-[10px] uppercase text-[#64748B] font-bold block">
                    Impact on Schedule
                  </span>
                  <span className="text-[#243247] mt-1 block">
                    {viewingCr.impactOnSchedule || '—'}
                  </span>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <span className="text-[10px] uppercase text-[#64748B] font-bold block">
                    Impact on Budget
                  </span>
                  <span className="text-[#243247] mt-1 block">
                    {viewingCr.impactOnBudget || '—'}
                  </span>
                </div>
              </div>

              {viewingCr.comments && (
                <div>
                  <span className="text-[#64748B] font-semibold block mb-1">
                    Comments
                  </span>
                  <p className="text-[#243247] bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                    {viewingCr.comments}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
              {viewingCr.status === 'Approved' && !viewingCr.appliedToBaseline && (
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingCr;
                    setViewingCr(null);
                    openApplyCrModal(target);
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs cursor-pointer shadow-sm"
                >
                  Apply to Scope Baseline
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewingCr(null)}
                className="px-4 py-2 rounded-xl bg-[#102653] hover:bg-[#1B3A75] text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 6: EXPLICITLY APPLY APPROVED CHANGE TO BASELINE */}
      {/* ===================================================================== */}
      {applyingCr && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-emerald-200 rounded-2xl max-w-lg w-full shadow-2xl text-[#243247] overflow-hidden">
            <div className="px-6 py-4 bg-emerald-50 border-b border-emerald-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ArrowUpRight className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-base text-[#102653]">
                  Apply Approved Change ({applyingCr.id}) to Baseline
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setApplyingCr(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white/80 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplyApprovedChange} className="p-6 space-y-4 text-xs">
              {applyError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
                  {applyError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1">
                    Target Scope Baseline
                  </label>
                  <select
                    value={applyTargetScope}
                    onChange={(e) => {
                      const val = e.target.value as 'in_scope' | 'out_of_scope';
                      setApplyTargetScope(val);
                      setApplyExistingItemId(
                        val === 'in_scope'
                          ? inScopeItems[0]?.id || ''
                          : outOfScopeItems[0]?.id || ''
                      );
                    }}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs"
                  >
                    <option value="in_scope">In-Scope Items (IS)</option>
                    <option value="out_of_scope">Out-of-Scope Items (OOS)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[#243247] font-semibold mb-1">
                    Baseline Action
                  </label>
                  <select
                    value={applyMode}
                    onChange={(e) => setApplyMode(e.target.value as 'add' | 'update')}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs"
                  >
                    <option value="add">Add New Scope Item</option>
                    <option value="update">Update Existing Scope Item</option>
                  </select>
                </div>
              </div>

              {applyMode === 'update' && (
                <div>
                  <label className="block text-[#243247] font-semibold mb-1">
                    Select Existing Item to Update
                  </label>
                  <select
                    value={applyExistingItemId}
                    onChange={(e) => setApplyExistingItemId(e.target.value)}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs"
                  >
                    {(applyTargetScope === 'in_scope'
                      ? inScopeItems
                      : outOfScopeItems
                    ).map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.id} – {item.area}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  Scope Area *
                </label>
                <input
                  type="text"
                  required
                  value={applyArea}
                  onChange={(e) => setApplyArea(e.target.value)}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1">
                  Approved Statement *
                </label>
                <textarea
                  rows={3}
                  required
                  value={applyStatement}
                  onChange={(e) => setApplyStatement(e.target.value)}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24] text-xs"
                />
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setApplyingCr(null)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] bg-white text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer shadow-sm"
                >
                  Confirm & Update Baseline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 7: DELETE CHANGE REQUEST CONFIRMATION */}
      {/* ===================================================================== */}
      {deletingCr && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-sm w-full p-5 text-[#243247] shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-rose-600">
              <Trash2 className="w-5 h-5" />
              <h3 className="font-bold text-base">Delete {deletingCr.id}?</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Are you sure you want to delete change request{' '}
              <strong className="text-[#102653]">"{deletingCr.title}"</strong>?
            </p>
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setDeletingCr(null)}
                className="px-3.5 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteCr}
                className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 8: RESTORE ORIGINAL BASELINE CONFIRMATION */}
      {/* ===================================================================== */}
      {isRestoreModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-md w-full p-5 text-[#243247] shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-[#D99A24]">
              <RotateCcw className="w-5 h-5" />
              <h3 className="font-bold text-base text-[#102653]">Restore Original Scope Baseline?</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Restore In-Scope items (17), Out-of-Scope items (16), and Scope Change Requests to the original baseline?
            </p>
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setIsRestoreModalOpen(false)}
                className="px-3.5 py-1.5 rounded-xl border border-[#CBD5E1] bg-white text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRestoreBaseline}
                className="px-4 py-1.5 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold cursor-pointer shadow-sm"
              >
                Confirm Restore Baseline
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
