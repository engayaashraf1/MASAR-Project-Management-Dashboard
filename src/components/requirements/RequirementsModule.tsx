import React, { useState, useEffect, useMemo } from 'react';
import {
  ClipboardList,
  CheckSquare,
  Cpu,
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
} from 'lucide-react';
import {
  INITIAL_FUNCTIONAL_REQUIREMENTS,
  INITIAL_NON_FUNCTIONAL_REQUIREMENTS,
  RequirementItem,
  RequirementPriority,
} from '../../data/officialScopeAndRequirements';

const STORAGE_KEYS = {
  FUNCTIONAL: 'masar_req_functional_v1',
  NON_FUNCTIONAL: 'masar_req_non_functional_v1',
};

function generateNextReqId(items: RequirementItem[], prefix: 'FR' | 'NFR'): string {
  const maxNum = items.reduce((max, item) => {
    const match = item.id.match(new RegExp(`^${prefix}-(\\d+)$`, 'i'));
    if (!match) return max;
    const n = parseInt(match[1], 10);
    return !isNaN(n) && n > max ? n : max;
  }, 0);
  return `${prefix}-${String(maxNum + 1).padStart(2, '0')}`;
}

const PRIORITY_BADGE_STYLES: Record<RequirementPriority, string> = {
  High: 'bg-rose-50 text-rose-700 border border-rose-200',
  Medium: 'bg-amber-50 text-amber-800 border border-amber-200',
  Low: 'bg-slate-100 text-slate-700 border border-slate-200',
};

export const RequirementsModule: React.FC = () => {
  // Persistent States (browser localStorage only)
  const [functionalReqs, setFunctionalReqs] = useState<RequirementItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FUNCTIONAL);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback to initial baseline
    }
    return INITIAL_FUNCTIONAL_REQUIREMENTS;
  });

  const [nonFunctionalReqs, setNonFunctionalReqs] = useState<RequirementItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.NON_FUNCTIONAL);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fallback to initial baseline
    }
    return INITIAL_NON_FUNCTIONAL_REQUIREMENTS;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.FUNCTIONAL, JSON.stringify(functionalReqs));
  }, [functionalReqs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NON_FUNCTIONAL, JSON.stringify(nonFunctionalReqs));
  }, [nonFunctionalReqs]);

  // Independent Search & Priority Filters
  const [frSearch, setFrSearch] = useState('');
  const [frPriorityFilter, setFrPriorityFilter] = useState<'ALL' | RequirementPriority>('ALL');
  const [collapsedFrRows, setCollapsedFrRows] = useState<Record<string, boolean>>({});

  const [nfrSearch, setNfrSearch] = useState('');
  const [nfrPriorityFilter, setNfrPriorityFilter] = useState<'ALL' | RequirementPriority>('ALL');
  const [collapsedNfrRows, setCollapsedNfrRows] = useState<Record<string, boolean>>({});

  const filteredFrs = useMemo(() => {
    const q = frSearch.trim().toLowerCase();
    return functionalReqs.filter((r) => {
      if (frPriorityFilter !== 'ALL' && r.priority !== frPriorityFilter) return false;
      if (q) {
        return (
          r.id.toLowerCase().includes(q) ||
          r.area.toLowerCase().includes(q) ||
          r.owner.toLowerCase().includes(q) ||
          r.statement.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [functionalReqs, frSearch, frPriorityFilter]);

  const filteredNfrs = useMemo(() => {
    const q = nfrSearch.trim().toLowerCase();
    return nonFunctionalReqs.filter((r) => {
      if (nfrPriorityFilter !== 'ALL' && r.priority !== nfrPriorityFilter) return false;
      if (q) {
        return (
          r.id.toLowerCase().includes(q) ||
          r.area.toLowerCase().includes(q) ||
          r.owner.toLowerCase().includes(q) ||
          r.statement.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [nonFunctionalReqs, nfrSearch, nfrPriorityFilter]);

  const highCount = useMemo(
    () =>
      functionalReqs.filter((r) => r.priority === 'High').length +
      nonFunctionalReqs.filter((r) => r.priority === 'High').length,
    [functionalReqs, nonFunctionalReqs]
  );

  const mediumCount = useMemo(
    () =>
      functionalReqs.filter((r) => r.priority === 'Medium').length +
      nonFunctionalReqs.filter((r) => r.priority === 'Medium').length,
    [functionalReqs, nonFunctionalReqs]
  );

  // ==========================================
  // MODALS STATE
  // ==========================================
  const [modalCategory, setModalCategory] = useState<'fr' | 'nfr' | null>(null);
  const [editingReq, setEditingReq] = useState<RequirementItem | null>(null);
  const [reqForm, setReqForm] = useState<RequirementItem>({
    id: '',
    area: '',
    statement: '',
    priority: 'High',
    verificationMethod: '',
    owner: '',
  });
  const [reqFormError, setReqFormError] = useState('');

  const [viewingReq, setViewingReq] = useState<{
    category: 'fr' | 'nfr';
    item: RequirementItem;
  } | null>(null);

  const [deletingReq, setDeletingReq] = useState<{
    category: 'fr' | 'nfr';
    item: RequirementItem;
  } | null>(null);

  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);

  // ==========================================
  // HANDLERS
  // ==========================================
  const openAddReqModal = (category: 'fr' | 'nfr') => {
    setModalCategory(category);
    setEditingReq(null);
    const nextId =
      category === 'fr'
        ? generateNextReqId(functionalReqs, 'FR')
        : generateNextReqId(nonFunctionalReqs, 'NFR');
    setReqForm({
      id: nextId,
      area: '',
      statement: '',
      priority: 'High',
      verificationMethod: '',
      owner: '',
    });
    setReqFormError('');
  };

  const openEditReqModal = (category: 'fr' | 'nfr', item: RequirementItem) => {
    setModalCategory(category);
    setEditingReq(item);
    setReqForm({ ...item });
    setReqFormError('');
  };

  const handleSaveReq = (e: React.FormEvent) => {
    e.preventDefault();
    const area = reqForm.area.trim();
    const statement = reqForm.statement.trim();
    const verificationMethod = reqForm.verificationMethod.trim();
    const owner = reqForm.owner.trim();

    if (!area || !statement || !verificationMethod || !owner) {
      setReqFormError(
        'Area, Requirement Statement, Verification Method, and Owner are all required.'
      );
      return;
    }

    const cleaned: RequirementItem = {
      id: reqForm.id,
      area,
      statement,
      priority: reqForm.priority,
      verificationMethod,
      owner,
    };

    if (modalCategory === 'fr') {
      if (editingReq) {
        setFunctionalReqs((prev) =>
          prev.map((r) => (r.id === editingReq.id ? cleaned : r))
        );
      } else {
        setFunctionalReqs((prev) => [...prev, cleaned]);
      }
    } else if (modalCategory === 'nfr') {
      if (editingReq) {
        setNonFunctionalReqs((prev) =>
          prev.map((r) => (r.id === editingReq.id ? cleaned : r))
        );
      } else {
        setNonFunctionalReqs((prev) => [...prev, cleaned]);
      }
    }

    setModalCategory(null);
  };

  const confirmDeleteReq = () => {
    if (!deletingReq) return;
    if (deletingReq.category === 'fr') {
      setFunctionalReqs((prev) => prev.filter((r) => r.id !== deletingReq.item.id));
    } else {
      setNonFunctionalReqs((prev) => prev.filter((r) => r.id !== deletingReq.item.id));
    }
    setDeletingReq(null);
  };

  const handleRestoreBaseline = () => {
    setFunctionalReqs(INITIAL_FUNCTIONAL_REQUIREMENTS);
    setNonFunctionalReqs(INITIAL_NON_FUNCTIONAL_REQUIREMENTS);
    setFrSearch('');
    setFrPriorityFilter('ALL');
    setNfrSearch('');
    setNfrPriorityFilter('ALL');
    setCollapsedFrRows({});
    setCollapsedNfrRows({});
    localStorage.removeItem(STORAGE_KEYS.FUNCTIONAL);
    localStorage.removeItem(STORAGE_KEYS.NON_FUNCTIONAL);
    setIsRestoreModalOpen(false);
  };

  const toggleRowCollapse = (
    category: 'fr' | 'nfr',
    id: string
  ) => {
    if (category === 'fr') {
      setCollapsedFrRows((prev) => ({ ...prev, [id]: !prev[id] }));
    } else {
      setCollapsedNfrRows((prev) => ({ ...prev, [id]: !prev[id] }));
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-[#D99A24]" />
              Requirements Management
            </h2>
            <span className="text-xs bg-indigo-50 text-indigo-700 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-indigo-200">
              {functionalReqs.length} Functional
            </span>
            <span className="text-xs bg-blue-50 text-blue-700 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-blue-200">
              {nonFunctionalReqs.length} Non-Functional
            </span>
            <span className="text-xs bg-rose-50 text-rose-700 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-rose-200">
              {highCount} High
            </span>
            <span className="text-xs bg-amber-50 text-amber-800 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-amber-200">
              {mediumCount} Medium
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
      {/* SECTION A – FUNCTIONAL REQUIREMENTS */}
      {/* ===================================================================== */}
      <section className="bg-white border border-[#E2E8F0] border-l-4 border-l-indigo-600 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 lg:p-5 bg-[#EAF0F7] border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-indigo-600" />
              <h3 className="font-bold text-base text-[#102653]">
                Functional Requirements (FR)
              </h3>
              <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                {filteredFrs.length} of {functionalReqs.length} Requirements
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={frSearch}
                onChange={(e) => setFrSearch(e.target.value)}
                placeholder="Search ID, area, or owner..."
                className="bg-white border border-[#CBD5E1] text-[#243247] rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#D99A24]"
              />
            </div>

            <select
              value={frPriorityFilter}
              onChange={(e) =>
                setFrPriorityFilter(e.target.value as 'ALL' | RequirementPriority)
              }
              className="bg-white border border-[#CBD5E1] text-[#243247] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <button
              type="button"
              onClick={() => openAddReqModal('fr')}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Functional Requirement</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#243247] border-collapse min-w-[980px]">
            <thead className="bg-[#EAF0F7] text-[#102653] border-b border-[#CBD5E1]">
              <tr>
                <th className="py-3 px-4 w-24 font-bold text-[11px] uppercase tracking-wider text-indigo-700">
                  Req. ID
                </th>
                <th className="py-3 px-4 w-48 font-bold text-[11px] uppercase tracking-wider">
                  Area
                </th>
                <th className="py-3 px-4 font-bold text-[11px] uppercase tracking-wider">
                  Requirement Statement
                </th>
                <th className="py-3 px-4 w-28 font-bold text-[11px] uppercase tracking-wider">
                  Priority
                </th>
                <th className="py-3 px-4 w-60 font-bold text-[11px] uppercase tracking-wider">
                  Verification Method
                </th>
                <th className="py-3 px-4 w-44 font-bold text-[11px] uppercase tracking-wider">
                  Requirement Owner
                </th>
                <th className="py-3 px-4 w-28 text-right font-bold text-[11px] uppercase tracking-wider text-[#64748B]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredFrs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#64748B]">
                    No matching Functional Requirements found.
                  </td>
                </tr>
              ) : (
                filteredFrs.map((req) => {
                  const isCollapsed = Boolean(collapsedFrRows[req.id]);
                  const isLong = req.statement.length > 130;
                  return (
                    <tr
                      key={req.id}
                      className="hover:bg-[#EAF0F7]/60 transition-colors odd:bg-white even:bg-[#F4F6F9]/70"
                    >
                      <td className="py-3 px-4 align-top">
                        <span className="font-mono font-bold text-[11px] px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 whitespace-nowrap">
                          {req.id}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top font-semibold text-[#102653]">
                        {req.area}
                      </td>
                      <td className="py-3 px-4 align-top text-[#243247] leading-relaxed max-w-md">
                        <p className={isCollapsed ? 'line-clamp-2' : ''}>
                          {req.statement}
                        </p>
                        {isLong && (
                          <button
                            type="button"
                            onClick={() => toggleRowCollapse('fr', req.id)}
                            className="text-[11px] text-indigo-600 hover:text-indigo-700 font-medium mt-1 inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            {isCollapsed ? (
                              <>
                                <ChevronRight className="w-3 h-3" /> Expand statement
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3 h-3" /> Collapse
                              </>
                            )}
                          </button>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold ${PRIORITY_BADGE_STYLES[req.priority]}`}
                        >
                          {req.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top text-[#64748B] leading-snug">
                        {req.verificationMethod}
                      </td>
                      <td className="py-3 px-4 align-top font-medium text-[#B07A14] whitespace-nowrap">
                        {req.owner}
                      </td>
                      <td className="py-3 px-4 align-top text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingReq({ category: 'fr', item: req })}
                            className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] border border-[#E2E8F0] transition-colors cursor-pointer"
                            title="View Full Requirement"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditReqModal('fr', req)}
                            className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#B07A14] hover:text-[#102653] border border-[#E2E8F0] transition-colors cursor-pointer"
                            title="Edit Requirement"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingReq({ category: 'fr', item: req })}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                            title="Delete Requirement"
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
      {/* SECTION B – NON-FUNCTIONAL REQUIREMENTS */}
      {/* ===================================================================== */}
      <section className="bg-white border border-[#E2E8F0] border-l-4 border-l-blue-600 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 lg:p-5 bg-[#EAF0F7] border-b border-[#E2E8F0] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-base text-[#102653]">
                Non-Functional Requirements (NFR)
              </h3>
              <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {filteredNfrs.length} of {nonFunctionalReqs.length} Requirements
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
              <input
                type="text"
                value={nfrSearch}
                onChange={(e) => setNfrSearch(e.target.value)}
                placeholder="Search ID, area, or owner..."
                className="bg-white border border-[#CBD5E1] text-[#243247] rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#D99A24]"
              />
            </div>

            <select
              value={nfrPriorityFilter}
              onChange={(e) =>
                setNfrPriorityFilter(e.target.value as 'ALL' | RequirementPriority)
              }
              className="bg-white border border-[#CBD5E1] text-[#243247] rounded-xl px-3 py-1.5 text-xs focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Priorities</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>

            <button
              type="button"
              onClick={() => openAddReqModal('nfr')}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Non-Functional Requirement</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#243247] border-collapse min-w-[980px]">
            <thead className="bg-[#EAF0F7] text-[#102653] border-b border-[#CBD5E1]">
              <tr>
                <th className="py-3 px-4 w-24 font-bold text-[11px] uppercase tracking-wider text-blue-700">
                  Req. ID
                </th>
                <th className="py-3 px-4 w-48 font-bold text-[11px] uppercase tracking-wider">
                  Area
                </th>
                <th className="py-3 px-4 font-bold text-[11px] uppercase tracking-wider">
                  Requirement Statement
                </th>
                <th className="py-3 px-4 w-28 font-bold text-[11px] uppercase tracking-wider">
                  Priority
                </th>
                <th className="py-3 px-4 w-60 font-bold text-[11px] uppercase tracking-wider">
                  Verification Method
                </th>
                <th className="py-3 px-4 w-44 font-bold text-[11px] uppercase tracking-wider">
                  Owner
                </th>
                <th className="py-3 px-4 w-28 text-right font-bold text-[11px] uppercase tracking-wider text-[#64748B]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredNfrs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#64748B]">
                    No matching Non-Functional Requirements found.
                  </td>
                </tr>
              ) : (
                filteredNfrs.map((req) => {
                  const isCollapsed = Boolean(collapsedNfrRows[req.id]);
                  const isLong = req.statement.length > 130;
                  return (
                    <tr
                      key={req.id}
                      className="hover:bg-[#EAF0F7]/60 transition-colors odd:bg-white even:bg-[#F4F6F9]/70"
                    >
                      <td className="py-3 px-4 align-top">
                        <span className="font-mono font-bold text-[11px] px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
                          {req.id}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top font-semibold text-[#102653]">
                        {req.area}
                      </td>
                      <td className="py-3 px-4 align-top text-[#243247] leading-relaxed max-w-md">
                        <p className={isCollapsed ? 'line-clamp-2' : ''}>
                          {req.statement}
                        </p>
                        {isLong && (
                          <button
                            type="button"
                            onClick={() => toggleRowCollapse('nfr', req.id)}
                            className="text-[11px] text-blue-600 hover:text-blue-700 font-medium mt-1 inline-flex items-center gap-0.5 cursor-pointer"
                          >
                            {isCollapsed ? (
                              <>
                                <ChevronRight className="w-3 h-3" /> Expand statement
                              </>
                            ) : (
                              <>
                                <ChevronDown className="w-3 h-3" /> Collapse
                              </>
                            )}
                          </button>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] font-bold ${PRIORITY_BADGE_STYLES[req.priority]}`}
                        >
                          {req.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top text-[#64748B] leading-snug">
                        {req.verificationMethod}
                      </td>
                      <td className="py-3 px-4 align-top font-medium text-[#B07A14] whitespace-nowrap">
                        {req.owner}
                      </td>
                      <td className="py-3 px-4 align-top text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingReq({ category: 'nfr', item: req })}
                            className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] border border-[#E2E8F0] transition-colors cursor-pointer"
                            title="View Full Requirement"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditReqModal('nfr', req)}
                            className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#B07A14] hover:text-[#102653] border border-[#E2E8F0] transition-colors cursor-pointer"
                            title="Edit Requirement"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingReq({ category: 'nfr', item: req })}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                            title="Delete Requirement"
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
      {/* MODAL 1: ADD / EDIT REQUIREMENT */}
      {/* ===================================================================== */}
      {modalCategory && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-xl w-full shadow-2xl text-[#243247] my-8 overflow-hidden">
            <div className="px-6 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {modalCategory === 'fr' ? (
                  <CheckSquare className="w-5 h-5 text-indigo-600" />
                ) : (
                  <Cpu className="w-5 h-5 text-blue-600" />
                )}
                <h3 className="font-bold text-base text-[#102653]">
                  {editingReq
                    ? `Edit ${modalCategory === 'fr' ? 'Functional' : 'Non-Functional'} Requirement (${reqForm.id})`
                    : `Add New ${modalCategory === 'fr' ? 'Functional' : 'Non-Functional'} Requirement`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalCategory(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveReq} className="p-6 space-y-4 text-xs">
              {reqFormError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{reqFormError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[#64748B] font-medium mb-1">
                    Requirement ID
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={reqForm.id}
                    className="w-full bg-[#EAF0F7] border border-[#CBD5E1] rounded-lg px-3 py-2 font-mono font-bold text-[#102653] text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[#243247] font-medium mb-1">
                    Priority *
                  </label>
                  <select
                    value={reqForm.priority}
                    onChange={(e) =>
                      setReqForm({
                        ...reqForm,
                        priority: e.target.value as RequirementPriority,
                      })
                    }
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] text-xs font-semibold focus:outline-none focus:border-[#D99A24]"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[#243247] font-medium mb-1">
                    {modalCategory === 'fr' ? 'Requirement Owner *' : 'Owner *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={reqForm.owner}
                    onChange={(e) => setReqForm({ ...reqForm, owner: e.target.value })}
                    placeholder="e.g. Mai Rostom"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] text-xs focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#243247] font-medium mb-1">
                  Area *
                </label>
                <input
                  type="text"
                  required
                  value={reqForm.area}
                  onChange={(e) => setReqForm({ ...reqForm, area: e.target.value })}
                  placeholder="e.g. Student profile / Security / Operation"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] text-xs focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block text-[#243247] font-medium mb-1">
                  Requirement Statement *
                </label>
                <textarea
                  rows={4}
                  required
                  value={reqForm.statement}
                  onChange={(e) => setReqForm({ ...reqForm, statement: e.target.value })}
                  placeholder="Enter complete requirement specification..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] text-xs focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block text-[#243247] font-medium mb-1">
                  Verification Method *
                </label>
                <input
                  type="text"
                  required
                  value={reqForm.verificationMethod}
                  onChange={(e) =>
                    setReqForm({ ...reqForm, verificationMethod: e.target.value })
                  }
                  placeholder="e.g. Functional test; UAT"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-3 py-2 text-[#243247] text-xs focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalCategory(null)}
                  className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 rounded-xl font-bold text-white flex items-center gap-1.5 cursor-pointer ${
                    modalCategory === 'fr'
                      ? 'bg-indigo-600 hover:bg-indigo-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  <Save className="w-4 h-4" />
                  <span>{editingReq ? 'Save Requirement' : 'Add Requirement'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: VIEW FULL REQUIREMENT STATEMENT */}
      {/* ===================================================================== */}
      {viewingReq && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-lg w-full p-6 text-[#243247] shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono font-bold text-[11px] px-2 py-0.5 rounded border ${
                      viewingReq.category === 'fr'
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}
                  >
                    {viewingReq.item.id}
                  </span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded font-bold ${
                      PRIORITY_BADGE_STYLES[viewingReq.item.priority]
                    }`}
                  >
                    {viewingReq.item.priority} Priority
                  </span>
                </div>
                <h3 className="font-bold text-base text-[#102653] mt-2">
                  {viewingReq.item.area}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingReq(null)}
                className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-[#F4F6F9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="text-[11px] uppercase tracking-wider font-bold text-[#64748B] mb-1">
                  Full Requirement Statement
                </div>
                <p className="text-sm text-[#243247] leading-relaxed bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4">
                  {viewingReq.item.statement}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <span className="text-[10px] uppercase text-[#64748B] font-bold block">
                    Verification Method
                  </span>
                  <span className="text-[#243247] mt-1 block">
                    {viewingReq.item.verificationMethod}
                  </span>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <span className="text-[10px] uppercase text-[#64748B] font-bold block">
                    Owner
                  </span>
                  <span className="text-[#B07A14] font-semibold mt-1 block">
                    {viewingReq.item.owner}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setViewingReq(null)}
                className="px-4 py-2 rounded-xl bg-[#102653] hover:bg-[#1B3A75] text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 3: DELETE REQUIREMENT CONFIRMATION */}
      {/* ===================================================================== */}
      {deletingReq && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-sm w-full p-5 text-[#243247] shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-rose-600">
              <Trash2 className="w-5 h-5" />
              <h3 className="font-bold text-base">Delete {deletingReq.item.id}?</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Are you sure you want to remove requirement{' '}
              <strong className="text-[#102653]">
                {deletingReq.item.id} – {deletingReq.item.area}
              </strong>
              ?
            </p>
            <div className="flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setDeletingReq(null)}
                className="px-3.5 py-1.5 rounded-xl border border-[#CBD5E1] text-[#243247] hover:bg-[#F4F6F9] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteReq}
                className="px-4 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 4: RESTORE ORIGINAL BASELINE CONFIRMATION */}
      {/* ===================================================================== */}
      {isRestoreModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl max-w-md w-full p-5 text-[#243247] shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-[#102653]">
              <RotateCcw className="w-5 h-5 text-[#D99A24]" />
              <h3 className="font-bold text-base">
                Restore Original Requirements Baseline?
              </h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Restore Functional Requirements (22) and Non-Functional Requirements (21) to the original baseline?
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
                onClick={handleRestoreBaseline}
                className="px-4 py-1.5 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold cursor-pointer"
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
