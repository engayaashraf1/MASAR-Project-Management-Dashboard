import React, { useState, useMemo, useEffect } from 'react';
import {
  FileSpreadsheet,
  AlertCircle,
  Lightbulb,
  Link2,
  CheckCircle2,
  Search,
  RotateCcw,
  Eye,
  Download,
  X,
  Filter,
  Layers,
  FileText,
} from 'lucide-react';
import {
  ALL_OFFICIAL_LOG_RECORDS,
  OFFICIAL_ASSUMPTIONS,
  OFFICIAL_DECISIONS,
  OFFICIAL_DEPENDENCIES,
  OFFICIAL_ISSUES,
  OFFICIAL_LOG_PDF_FILENAME,
  OFFICIAL_LOG_PDF_URL,
  LogRecord,
  LogRecordType,
} from '../../data/officialIssueAssumptionDependencyDecisionLog';

type LogSectionFilter = 'ALL' | LogRecordType;

interface SectionMeta {
  type: LogRecordType;
  pluralTitle: string;
  idRange: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeClass: string;
  accentBorderClass: string;
  iconBgClass: string;
}

const SECTION_META: Record<LogRecordType, SectionMeta> = {
  Issue: {
    type: 'Issue',
    pluralTitle: 'Issues',
    idRange: 'ISS-01 to ISS-10',
    subtitle: 'Identified operational, technical, scope, and delivery issues and their resolutions.',
    icon: AlertCircle,
    badgeClass: 'bg-rose-50 text-rose-700 border border-rose-200',
    accentBorderClass: 'border-l-4 border-l-rose-500',
    iconBgClass: 'bg-rose-50 text-rose-700 border border-rose-200',
  },
  Assumption: {
    type: 'Assumption',
    pluralTitle: 'Assumptions',
    idRange: 'A-01 to A-10',
    subtitle: 'Planning assumptions validated during research, onboarding, technical design, and pilot delivery.',
    icon: Lightbulb,
    badgeClass: 'bg-amber-50 text-amber-800 border border-amber-200',
    accentBorderClass: 'border-l-4 border-l-[#D99A24]',
    iconBgClass: 'bg-amber-50 text-[#B07A14] border border-amber-200',
  },
  Dependency: {
    type: 'Dependency',
    pluralTitle: 'Dependencies',
    idRange: 'D-01 to D-10',
    subtitle: 'External, institutional, technical, and governance dependencies tracked through pilot closure.',
    icon: Link2,
    badgeClass: 'bg-blue-50 text-blue-700 border border-blue-200',
    accentBorderClass: 'border-l-4 border-l-blue-600',
    iconBgClass: 'bg-blue-50 text-blue-700 border border-blue-200',
  },
  Decision: {
    type: 'Decision',
    pluralTitle: 'Decisions',
    idRange: 'DEC-01 to DEC-11',
    subtitle: 'Formal executive, scope, budget, partner, AI, and KPI baseline decisions.',
    icon: CheckCircle2,
    badgeClass: 'bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1]',
    accentBorderClass: 'border-l-4 border-l-[#102653]',
    iconBgClass: 'bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1]',
  },
};

const SECTION_ORDER: LogRecordType[] = ['Issue', 'Assumption', 'Dependency', 'Decision'];

function extractOwnerOptionLabel(part: string): string {
  const trimmed = part.trim();
  const parenIndex = trimmed.indexOf('(');
  if (parenIndex > 0) {
    return trimmed.slice(0, parenIndex).trim();
  }
  return trimmed;
}

export const IssueAssumptionDependencyDecisionLogModule: React.FC = () => {
  const [activeSection, setActiveSection] = useState<LogSectionFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);

  // Close PDF preview modal on Escape
  useEffect(() => {
    if (!isPdfPreviewOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPdfPreviewOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPdfPreviewOpen]);

  // Distinct owners/approvers across all 41 records
  const ownerOptions = useMemo(() => {
    const set = new Set<string>();
    ALL_OFFICIAL_LOG_RECORDS.forEach((rec) => {
      rec.owner.split(';').forEach((part) => {
        const label = extractOwnerOptionLabel(part);
        if (label) set.add(label);
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, []);

  // Distinct statuses across all 41 records
  const statusOptions = useMemo(() => {
    const set = new Set<string>();
    ALL_OFFICIAL_LOG_RECORDS.forEach((rec) => {
      if (rec.status) set.add(rec.status);
    });
    return Array.from(set);
  }, []);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_OFFICIAL_LOG_RECORDS.filter((rec) => {
      if (activeSection !== 'ALL' && rec.type !== activeSection) return false;
      if (statusFilter !== 'ALL' && rec.status !== statusFilter) return false;
      if (ownerFilter !== 'ALL') {
        const owners = rec.owner
          .split(';')
          .map((p) => extractOwnerOptionLabel(p).toLowerCase());
        if (!owners.includes(ownerFilter.toLowerCase())) {
          return false;
        }
      }
      if (q) {
        const matches =
          rec.id.toLowerCase().includes(q) ||
          rec.type.toLowerCase().includes(q) ||
          rec.descriptionAndImpact.toLowerCase().includes(q) ||
          rec.owner.toLowerCase().includes(q) ||
          rec.actionTakenAndDueDate.toLowerCase().includes(q) ||
          rec.status.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [activeSection, searchQuery, ownerFilter, statusFilter]);

  const recordsBySection = useMemo(() => {
    const grouped: Record<LogRecordType, LogRecord[]> = {
      Issue: [],
      Assumption: [],
      Dependency: [],
      Decision: [],
    };
    filteredRecords.forEach((rec) => {
      grouped[rec.type].push(rec);
    });
    return grouped;
  }, [filteredRecords]);

  const visibleSections = useMemo(() => {
    if (activeSection !== 'ALL') {
      return [activeSection];
    }
    return SECTION_ORDER.filter((sec) => recordsBySection[sec].length > 0);
  }, [activeSection, recordsBySection]);

  const hasActiveFilters =
    activeSection !== 'ALL' ||
    searchQuery.trim() !== '' ||
    ownerFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const handleResetFilters = () => {
    setActiveSection('ALL');
    setSearchQuery('');
    setOwnerFilter('ALL');
    setStatusFilter('ALL');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Module Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-[#D99A24]" />
              Issue, Assumption, Dependency & Decision Log
            </h2>
            <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
              {ALL_OFFICIAL_LOG_RECORDS.length} Official Records
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Official MASAR pilot register documenting Issues, Assumptions, Dependencies, and
            Decisions from{' '}
            <span className="font-mono text-[#243247] font-medium">
              9-MASAR_Issue_Assumption_Dependency_Decision_Log.pdf
            </span>
          </p>
        </div>

        {/* PDF Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsPdfPreviewOpen(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#102653] hover:bg-[#1B3A75] text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#F3C465]" />
            <span>View Original PDF</span>
          </button>

          <a
            href={OFFICIAL_LOG_PDF_URL}
            download={OFFICIAL_LOG_PDF_FILENAME}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </a>
        </div>
      </div>

      {/* Summary Area */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <button
          type="button"
          onClick={() => setActiveSection('ALL')}
          className={`text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
            activeSection === 'ALL'
              ? 'border-[#D99A24] ring-1 ring-[#D99A24]/40'
              : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
              Overall Total
            </span>
            <Layers className="w-4 h-4 text-[#102653]" />
          </div>
          <div className="text-2xl font-extrabold text-[#102653] mt-1 font-mono">
            {ALL_OFFICIAL_LOG_RECORDS.length}
          </div>
          <div className="text-[11px] text-[#64748B] mt-0.5">All 4 log categories</div>
        </button>

        {SECTION_ORDER.map((type) => {
          const meta = SECTION_META[type];
          const Icon = meta.icon;
          const count =
            type === 'Issue'
              ? OFFICIAL_ISSUES.length
              : type === 'Assumption'
                ? OFFICIAL_ASSUMPTIONS.length
                : type === 'Dependency'
                  ? OFFICIAL_DEPENDENCIES.length
                  : OFFICIAL_DECISIONS.length;
          const isSelected = activeSection === type;

          return (
            <button
              key={type}
              type="button"
              onClick={() => setActiveSection(isSelected ? 'ALL' : type)}
              className={`text-left bg-white border rounded-xl p-4 shadow-sm transition-all cursor-pointer ${
                isSelected
                  ? 'border-[#D99A24] ring-1 ring-[#D99A24]/40'
                  : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  {meta.pluralTitle}
                </span>
                <Icon className="w-4 h-4 text-[#D99A24]" />
              </div>
              <div className="text-2xl font-extrabold text-[#102653] mt-1 font-mono">{count}</div>
              <div className="text-[11px] text-[#64748B] font-mono mt-0.5">{meta.idRange}</div>
            </button>
          );
        })}
      </div>

      {/* Subtabs & Search/Filter Toolbar */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3.5 shadow-sm">
        {/* Subtabs */}
        <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-[#E2E8F0]">
          <button
            type="button"
            onClick={() => setActiveSection('ALL')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
              activeSection === 'ALL'
                ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Sections ({ALL_OFFICIAL_LOG_RECORDS.length})</span>
          </button>

          {SECTION_ORDER.map((type) => {
            const meta = SECTION_META[type];
            const Icon = meta.icon;
            const totalForType =
              type === 'Issue'
                ? OFFICIAL_ISSUES.length
                : type === 'Assumption'
                  ? OFFICIAL_ASSUMPTIONS.length
                  : type === 'Dependency'
                    ? OFFICIAL_DEPENDENCIES.length
                    : OFFICIAL_DECISIONS.length;
            const isActive = activeSection === type;

            return (
              <button
                key={type}
                type="button"
                onClick={() => setActiveSection(type)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                    : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>
                  {meta.pluralTitle} ({totalForType})
                </span>
              </button>
            );
          })}
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID (e.g. ISS-04, DEC-09) or keywords..."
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

          <div className="md:col-span-2">
            <select
              value={activeSection}
              onChange={(e) => setActiveSection(e.target.value as LogSectionFilter)}
              aria-label="Filter by category"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Categories</option>
              <option value="Issue">Issues</option>
              <option value="Assumption">Assumptions</option>
              <option value="Dependency">Dependencies</option>
              <option value="Decision">Decisions</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={ownerFilter}
              onChange={(e) => setOwnerFilter(e.target.value)}
              aria-label="Filter by owner"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Owners</option>
              {ownerOptions.map((owner) => (
                <option key={owner} value={owner}>
                  {owner}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Statuses</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
          <div className="flex items-center gap-2 text-[#64748B]">
            <Filter className="w-3.5 h-3.5 text-[#D99A24]" />
            <span>
              Showing <strong className="text-[#102653]">{filteredRecords.length}</strong> of{' '}
              <strong className="text-[#102653]">{ALL_OFFICIAL_LOG_RECORDS.length}</strong> records
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EAF0F7] hover:bg-[#DCE6F2] text-[#102653] font-semibold border border-[#CBD5E1] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#D99A24]" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Records Tables Organized by Section */}
      {visibleSections.length === 0 || filteredRecords.length === 0 ? (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center space-y-3 shadow-sm">
          <Search className="w-8 h-8 text-[#94A3B8] mx-auto" />
          <div className="text-sm font-bold text-[#102653]">No Matching Log Records Found</div>
          <p className="text-xs text-[#64748B] max-w-md mx-auto">
            No Issue, Assumption, Dependency, or Decision records match your current search or
            filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear All Filters</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleSections.map((sectionType) => {
            const meta = SECTION_META[sectionType];
            const Icon = meta.icon;
            const rows = recordsBySection[sectionType];

            return (
              <section
                key={sectionType}
                className={`bg-white border border-[#E2E8F0] ${meta.accentBorderClass} rounded-2xl overflow-hidden shadow-sm`}
              >
                {/* Section Header */}
                <div className="px-4 lg:px-5 py-3.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-start sm:items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${meta.iconBgClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#102653]">{meta.pluralTitle}</h3>
                        <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-white text-[#102653] border border-[#CBD5E1]">
                          {rows.length} record{rows.length === 1 ? '' : 's'}
                        </span>
                        <span className="text-[11px] font-mono text-[#64748B]">
                          ({meta.idRange})
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] mt-0.5">{meta.subtitle}</p>
                    </div>
                  </div>
                </div>

                {/* Responsive Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#EAF0F7] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#102653]">
                        <th className="py-3.5 px-4 whitespace-nowrap w-[95px]">ID</th>
                        <th className="py-3.5 px-4 whitespace-nowrap w-[115px]">Type</th>
                        <th className="py-3.5 px-4 min-w-[260px]">
                          Item / Description and Impact
                        </th>
                        <th className="py-3.5 px-4 min-w-[200px]">Owner</th>
                        <th className="py-3.5 px-4 min-w-[270px]">Action Taken / Due Date</th>
                        <th className="py-3.5 px-4 whitespace-nowrap w-[95px]">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E8F0] text-xs">
                      {rows.map((rec) => (
                        <tr
                          key={rec.id}
                          className="hover:bg-[#F8FAFC] transition-colors align-top"
                        >
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 text-[#B07A14] border border-amber-200 font-mono font-bold text-[11px]">
                              {rec.id}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${meta.badgeClass}`}
                            >
                              {rec.type}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-[#243247] leading-relaxed whitespace-normal break-words">
                            {rec.descriptionAndImpact}
                          </td>
                          <td className="py-3.5 px-4 text-[#102653] font-medium leading-relaxed whitespace-normal break-words">
                            {rec.owner}
                          </td>
                          <td className="py-3.5 px-4 text-[#243247] leading-relaxed whitespace-normal break-words">
                            {rec.actionTakenAndDueDate}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {rec.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Embedded Original PDF Preview Modal */}
      {isPdfPreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setIsPdfPreviewOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-4 sm:px-5 py-3.5 bg-[#EAF0F7] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#102653] text-[#F3C465] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#102653] truncate">
                    {OFFICIAL_LOG_PDF_FILENAME}
                  </h3>
                  <p className="text-[11px] text-[#64748B] truncate">
                    Official MASAR Issue, Assumption, Dependency & Decision Log (Pages 1–7)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={OFFICIAL_LOG_PDF_URL}
                  download={OFFICIAL_LOG_PDF_FILENAME}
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

            {/* Embedded PDF Frame */}
            <div className="flex-1 bg-[#F4F6F9] relative">
              <iframe
                src={`${OFFICIAL_LOG_PDF_URL}#view=FitH`}
                title="MASAR Issue, Assumption, Dependency & Decision Log PDF Preview"
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
