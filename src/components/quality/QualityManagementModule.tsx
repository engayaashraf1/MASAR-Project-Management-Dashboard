import React, { useState, useEffect, useMemo } from 'react';
import {
  ClipboardCheck,
  ShieldCheck,
  FlaskConical,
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
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  BarChart3,
  Link2,
  ExternalLink,
  Calendar,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import {
  INITIAL_QUALITY_REQUIREMENTS,
  INITIAL_QUALITY_TESTS,
  OFFICIAL_QUALITY_PDF_FILENAME,
  OFFICIAL_QUALITY_PDF_URL,
  QUALITY_TEST_STATUS_OPTIONS,
  QualityRequirementRecord,
  QualityTestRecord,
  QualityTestStatus,
} from '../../data/officialQualityManagement';

const REQUIREMENTS_STORAGE_KEY = 'masar_quality_requirements_v1';
const TESTS_STORAGE_KEY = 'masar_quality_tests_v1';

type QualitySubTab = 'requirements' | 'tests';

const TEST_STATUS_STYLES: Record<QualityTestStatus, string> = {
  Pass: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  Fail: 'bg-rose-50 text-rose-700 border border-rose-200',
  'Improvement Required': 'bg-amber-50 text-[#B07A14] border border-amber-200',
  'Retest Required': 'bg-orange-50 text-orange-700 border border-orange-200',
  'In Progress': 'bg-blue-50 text-blue-700 border border-blue-200',
  'Not Tested': 'bg-slate-100 text-slate-700 border border-slate-200',
};

function normalizeTestStatus(status: unknown): QualityTestStatus {
  if (
    status === 'Not Tested' ||
    status === 'Pass' ||
    status === 'Fail' ||
    status === 'Improvement Required' ||
    status === 'In Progress' ||
    status === 'Retest Required'
  ) {
    return status;
  }
  return 'Not Tested';
}

function generateNextTestId(tests: QualityTestRecord[]): string {
  const maxNum = tests.reduce((max, t) => {
    const match = t.id.trim().match(/^T-(\d+)$/i);
    if (!match) return max;
    const num = parseInt(match[1], 10);
    return !isNaN(num) && num > max ? num : max;
  }, 0);
  const next = maxNum + 1;
  return `T-${next < 10 ? `0${next}` : next}`;
}

function generateNextRequirementId(reqs: QualityRequirementRecord[]): string {
  const maxNum = reqs.reduce((max, r) => {
    const match = r.id.trim().match(/^REQ-(\d+)$/i);
    if (!match) return max;
    const num = parseInt(match[1], 10);
    return !isNaN(num) && num > max ? num : max;
  }, 0);
  const next = maxNum + 1;
  return `REQ-${next < 10 ? `0${next}` : next}`;
}

function splitOwners(ownerStr: string): string[] {
  return ownerStr
    .split(/[;+/,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export const QualityManagementModule: React.FC = () => {
  const { teamMembers } = useProject();

  // Persistent Quality Requirements
  const [requirements, setRequirements] = useState<QualityRequirementRecord[]>(() => {
    try {
      const saved = localStorage.getItem(REQUIREMENTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Fallback to PDF source of truth
    }
    return INITIAL_QUALITY_REQUIREMENTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(REQUIREMENTS_STORAGE_KEY, JSON.stringify(requirements));
    } catch {
      // Ignore storage errors
    }
  }, [requirements]);

  // Persistent Quality Tests
  const [tests, setTests] = useState<QualityTestRecord[]>(() => {
    try {
      const saved = localStorage.getItem(TESTS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((t) => ({
            ...t,
            requirementIds: Array.isArray(t?.requirementIds) ? t.requirementIds : [],
            status: normalizeTestStatus(t?.status),
          }));
        }
      }
    } catch {
      // Fallback to PDF source of truth
    }
    return INITIAL_QUALITY_TESTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(TESTS_STORAGE_KEY, JSON.stringify(tests));
    } catch {
      // Ignore storage errors
    }
  }, [tests]);

  // Navigation & Visual Controls
  const [activeSubTab, setActiveSubTab] = useState<QualitySubTab>('tests');
  const [showAnalyticsCharts, setShowAnalyticsCharts] = useState(true);
  const [expandedReqIds, setExpandedReqIds] = useState<Record<string, boolean>>({});
  const [expandedTestIds, setExpandedTestIds] = useState<Record<string, boolean>>({});

  // Test Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [reqFilter, setReqFilter] = useState('ALL');
  const [ownerFilter, setOwnerFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | QualityTestStatus>('ALL');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [retestOnlyFilter, setRetestOnlyFilter] = useState(false);

  // Requirement Search
  const [reqSearchQuery, setReqSearchQuery] = useState('');

  // Modals: PDF Preview
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);

  // Modals: Requirement Add / Edit / View / Delete
  const [isReqModalOpen, setIsReqModalOpen] = useState(false);
  const [editingReqOriginalId, setEditingReqOriginalId] = useState<string | null>(null);
  const [reqForm, setReqForm] = useState<QualityRequirementRecord>({
    id: '',
    title: '',
    description: '',
    plannedCheck: '',
    evidenceThreshold: '',
    owner: '',
  });
  const [reqFormError, setReqFormError] = useState('');
  const [viewingReq, setViewingReq] = useState<QualityRequirementRecord | null>(null);
  const [deletingReq, setDeletingReq] = useState<QualityRequirementRecord | null>(null);

  // Modals: Test Add / Edit / View / Delete
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [editingTestOriginalId, setEditingTestOriginalId] = useState<string | null>(null);
  const [testForm, setTestForm] = useState<QualityTestRecord>({
    id: '',
    requirementIds: [],
    title: '',
    issueDescription: '',
    method: '',
    expectedResult: '',
    actualResult: '',
    status: 'Not Tested',
    evidenceLink: '',
    testOwner: '',
    testDate: '',
    correctiveAction: '',
    correctiveActionOwner: '',
    retestResult: '',
    retestDate: '',
    notes: '',
    initialFinding: '',
  });
  const [testFormError, setTestFormError] = useState('');
  const [viewingTest, setViewingTest] = useState<QualityTestRecord | null>(null);
  const [deletingTest, setDeletingTest] = useState<QualityTestRecord | null>(null);

  // Escape handler for modals
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isPdfPreviewOpen) setIsPdfPreviewOpen(false);
        else if (deletingTest) setDeletingTest(null);
        else if (deletingReq) setDeletingReq(null);
        else if (viewingTest) setViewingTest(null);
        else if (viewingReq) setViewingReq(null);
        else if (isTestModalOpen) setIsTestModalOpen(false);
        else if (isReqModalOpen) setIsReqModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isPdfPreviewOpen,
    deletingTest,
    deletingReq,
    viewingTest,
    viewingReq,
    isTestModalOpen,
    isReqModalOpen,
  ]);

  // Dynamic Summary & Analytics Calculations
  const summaryStats = useMemo(() => {
    const totalReqs = requirements.length;
    let verifiedReqs = 0;
    let pendingReqs = 0;

    const reqVerificationMap: Record<
      string,
      { linkedTests: QualityTestRecord[]; verified: boolean }
    > = {};

    requirements.forEach((req) => {
      const linked = tests.filter((t) => t.requirementIds.includes(req.id));
      const verified = linked.length > 0 && linked.every((t) => t.status === 'Pass');
      reqVerificationMap[req.id] = { linkedTests: linked, verified };
      if (verified) verifiedReqs += 1;
      else pendingReqs += 1;
    });

    const totalTests = tests.length;
    const passed = tests.filter((t) => t.status === 'Pass').length;
    const failed = tests.filter((t) => t.status === 'Fail').length;
    const improvementRequired = tests.filter((t) => t.status === 'Improvement Required').length;
    const retestRequired = tests.filter((t) => t.status === 'Retest Required').length;
    const inProgress = tests.filter((t) => t.status === 'In Progress').length;
    const notTested = tests.filter((t) => t.status === 'Not Tested').length;

    // Finalized tests: reached a final outcome (Pass, Fail, or Improvement Required)
    const finalizedTests = passed + failed + improvementRequired;
    const testingCompletionPercentage =
      totalTests > 0 ? Math.round((finalizedTests / totalTests) * 100) : 0;

    const initialFailThenRetestPassed = tests.filter(
      (t) =>
        t.status === 'Pass' &&
        (t.initialFinding || '').toLowerCase().includes('fail')
    ).length;

    return {
      totalReqs,
      verifiedReqs,
      pendingReqs,
      reqVerificationMap,
      totalTests,
      passed,
      failed,
      improvementRequired,
      retestRequired,
      inProgress,
      notTested,
      finalizedTests,
      testingCompletionPercentage,
      initialFailThenRetestPassed,
    };
  }, [requirements, tests]);

  // Analytics Chart Data
  const analyticsData = useMemo(() => {
    const testsByReq = requirements.map((req) => {
      const linked = tests.filter((t) => t.requirementIds.includes(req.id));
      return {
        id: req.id,
        title: req.title,
        total: linked.length,
        passed: linked.filter((t) => t.status === 'Pass').length,
        attention: linked.filter(
          (t) =>
            t.status === 'Fail' ||
            t.status === 'Retest Required' ||
            t.status === 'Improvement Required'
        ).length,
      };
    });

    const ownerCountMap = new Map<string, number>();
    tests.forEach((t) => {
      const owners = splitOwners(t.testOwner);
      if (owners.length === 0) {
        ownerCountMap.set('Unassigned', (ownerCountMap.get('Unassigned') || 0) + 1);
      } else {
        owners.forEach((o) => {
          ownerCountMap.set(o, (ownerCountMap.get(o) || 0) + 1);
        });
      }
    });
    const testsByOwner = Array.from(ownerCountMap.entries())
      .map(([owner, count]) => ({ owner, count }))
      .sort((a, b) => b.count - a.count || a.owner.localeCompare(b.owner));

    return { testsByReq, testsByOwner };
  }, [requirements, tests]);

  // Dropdown Options
  const uniqueTestOwners = useMemo(() => {
    const set = new Set<string>();
    teamMembers.forEach((m) => set.add(m.name));
    tests.forEach((t) => {
      splitOwners(t.testOwner).forEach((o) => set.add(o));
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [teamMembers, tests]);

  const uniqueTestDates = useMemo(() => {
    const set = new Set<string>();
    tests.forEach((t) => {
      if (t.testDate.trim()) set.add(t.testDate.trim());
    });
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [tests]);

  const teamOwnerPresetOptions = useMemo(() => {
    const names = teamMembers.map((m) => m.name);
    return names;
  }, [teamMembers]);

  // Filtered Requirements
  const filteredRequirements = useMemo(() => {
    const q = reqSearchQuery.trim().toLowerCase();
    if (!q) return requirements;
    return requirements.filter((r) =>
      [r.id, r.title, r.description, r.plannedCheck, r.evidenceThreshold, r.owner]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [requirements, reqSearchQuery]);

  // Filtered Tests (all filters independent and dynamic)
  const filteredTests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tests.filter((t) => {
      if (q) {
        const haystack = [
          t.id,
          t.requirementIds.join(' '),
          t.title,
          t.issueDescription,
          t.method,
          t.actualResult,
          t.correctiveAction,
          t.testOwner,
          t.correctiveActionOwner,
          t.retestResult,
          t.notes,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      if (reqFilter !== 'ALL' && !t.requirementIds.includes(reqFilter)) {
        return false;
      }

      if (ownerFilter !== 'ALL') {
        const owners = splitOwners(t.testOwner).map((o) => o.toLowerCase());
        if (!owners.includes(ownerFilter.toLowerCase())) return false;
      }

      if (statusFilter !== 'ALL' && t.status !== statusFilter) {
        return false;
      }

      if (dateFilter === 'NO_DATE') {
        if (t.testDate.trim() !== '') return false;
      } else if (dateFilter !== 'ALL' && t.testDate.trim() !== dateFilter) {
        return false;
      }

      if (retestOnlyFilter && t.status !== 'Retest Required') {
        return false;
      }

      return true;
    });
  }, [tests, searchQuery, reqFilter, ownerFilter, statusFilter, dateFilter, retestOnlyFilter]);

  const hasActiveTestFilters =
    searchQuery.trim() !== '' ||
    reqFilter !== 'ALL' ||
    ownerFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    dateFilter !== 'ALL' ||
    retestOnlyFilter;

  const handleClearTestFilters = () => {
    setSearchQuery('');
    setReqFilter('ALL');
    setOwnerFilter('ALL');
    setStatusFilter('ALL');
    setDateFilter('ALL');
    setRetestOnlyFilter(false);
  };

  // Requirement CRUD Handlers
  const handleOpenAddReqModal = () => {
    setEditingReqOriginalId(null);
    setReqForm({
      id: generateNextRequirementId(requirements),
      title: '',
      description: '',
      plannedCheck: '',
      evidenceThreshold: '',
      owner: teamMembers[0]?.name || 'Hagar Saadi',
    });
    setReqFormError('');
    setIsReqModalOpen(true);
  };

  const handleOpenEditReqModal = (req: QualityRequirementRecord) => {
    setEditingReqOriginalId(req.id);
    setReqForm({ ...req });
    setReqFormError('');
    setIsReqModalOpen(true);
  };

  const handleSaveReqForm = (e: React.FormEvent) => {
    e.preventDefault();
    const id = reqForm.id.trim();
    const title = reqForm.title.trim();
    const description = reqForm.description.trim();
    const plannedCheck = reqForm.plannedCheck.trim();
    const evidenceThreshold = reqForm.evidenceThreshold.trim();
    const owner = reqForm.owner.trim();

    if (!id) {
      setReqFormError('Requirement ID is required (e.g. REQ-09).');
      return;
    }
    if (!title) {
      setReqFormError('Quality Requirement title is required.');
      return;
    }
    if (!description) {
      setReqFormError('Requirement Description is required.');
      return;
    }
    if (!plannedCheck) {
      setReqFormError('Planned Check is required.');
      return;
    }
    if (!evidenceThreshold) {
      setReqFormError('Evidence / Acceptance Threshold is required.');
      return;
    }
    if (!owner) {
      setReqFormError('Owner is required.');
      return;
    }

    const duplicate = requirements.some(
      (r) =>
        r.id.trim().toLowerCase() === id.toLowerCase() &&
        r.id.trim().toLowerCase() !== (editingReqOriginalId || '').trim().toLowerCase()
    );
    if (duplicate) {
      setReqFormError(`A Quality Requirement with ID "${id}" already exists. Use a unique ID.`);
      return;
    }

    const normalizedReq: QualityRequirementRecord = {
      id,
      title,
      description,
      plannedCheck,
      evidenceThreshold,
      owner,
    };

    if (editingReqOriginalId) {
      setRequirements((prev) =>
        prev.map((r) => (r.id === editingReqOriginalId ? normalizedReq : r))
      );
      if (editingReqOriginalId !== id) {
        // Keep linked tests synchronized if Requirement ID changed
        setTests((prev) =>
          prev.map((t) => ({
            ...t,
            requirementIds: t.requirementIds.map((rid) =>
              rid === editingReqOriginalId ? id : rid
            ),
          }))
        );
      }
    } else {
      setRequirements((prev) => [...prev, normalizedReq]);
    }

    setIsReqModalOpen(false);
  };

  const handleConfirmDeleteReq = () => {
    if (!deletingReq) return;
    const removedId = deletingReq.id;
    setRequirements((prev) => prev.filter((r) => r.id !== removedId));
    setTests((prev) =>
      prev.map((t) => ({
        ...t,
        requirementIds: t.requirementIds.filter((rid) => rid !== removedId),
      }))
    );
    if (reqFilter === removedId) setReqFilter('ALL');
    setDeletingReq(null);
  };

  // Test CRUD Handlers
  const handleOpenAddTestModal = (preselectedReqId?: string) => {
    setEditingTestOriginalId(null);
    setTestForm({
      id: generateNextTestId(tests),
      requirementIds: preselectedReqId ? [preselectedReqId] : [],
      title: '',
      issueDescription: '',
      method: '',
      expectedResult: '',
      actualResult: '',
      status: 'Not Tested',
      evidenceLink: '',
      testOwner: teamMembers[0]?.name || 'Hagar Saadi',
      testDate: '',
      correctiveAction: '',
      correctiveActionOwner: '',
      retestResult: '',
      retestDate: '',
      notes: '',
      initialFinding: '',
    });
    setTestFormError('');
    setIsTestModalOpen(true);
  };

  const handleOpenEditTestModal = (test: QualityTestRecord) => {
    setEditingTestOriginalId(test.id);
    setTestForm({
      ...test,
      requirementIds: [...test.requirementIds],
    });
    setTestFormError('');
    setIsTestModalOpen(true);
  };

  const handleToggleFormRequirementId = (reqId: string) => {
    setTestForm((prev) => {
      const exists = prev.requirementIds.includes(reqId);
      return {
        ...prev,
        requirementIds: exists
          ? prev.requirementIds.filter((id) => id !== reqId)
          : [...prev.requirementIds, reqId],
      };
    });
  };

  const handleSaveTestForm = (e: React.FormEvent) => {
    e.preventDefault();
    const id = testForm.id.trim();
    const title = testForm.title.trim();
    const issueDescription = testForm.issueDescription.trim();
    const method = testForm.method.trim();
    const testOwner = testForm.testOwner.trim();

    if (!id) {
      setTestFormError('Test ID is required (e.g. T-11).');
      return;
    }
    if (testForm.requirementIds.length === 0) {
      setTestFormError('Please link at least one Quality Requirement ID.');
      return;
    }
    if (!title && !issueDescription) {
      setTestFormError('Please enter Test Title / What Was Checked or Test Description / Issue.');
      return;
    }
    if (!method) {
      setTestFormError('Test Method is required.');
      return;
    }
    if (!testOwner) {
      setTestFormError('Test Owner is required.');
      return;
    }

    const duplicate = tests.some(
      (t) =>
        t.id.trim().toLowerCase() === id.toLowerCase() &&
        t.id.trim().toLowerCase() !== (editingTestOriginalId || '').trim().toLowerCase()
    );
    if (duplicate) {
      setTestFormError(`A Quality Test with ID "${id}" already exists. Please use a unique ID.`);
      return;
    }

    const normalizedTest: QualityTestRecord = {
      ...testForm,
      id,
      title: title || issueDescription,
      issueDescription: issueDescription || title,
      method,
      expectedResult: testForm.expectedResult.trim(),
      actualResult: testForm.actualResult.trim(),
      status: testForm.status,
      evidenceLink: testForm.evidenceLink.trim(),
      testOwner,
      testDate: testForm.testDate.trim(),
      correctiveAction: testForm.correctiveAction.trim(),
      correctiveActionOwner: testForm.correctiveActionOwner.trim(),
      retestResult: testForm.retestResult.trim(),
      retestDate: testForm.retestDate.trim(),
      notes: testForm.notes.trim(),
      initialFinding: testForm.initialFinding?.trim() || '',
    };

    if (editingTestOriginalId) {
      setTests((prev) =>
        prev.map((t) => (t.id === editingTestOriginalId ? normalizedTest : t))
      );
    } else {
      setTests((prev) => [...prev, normalizedTest]);
    }

    setIsTestModalOpen(false);
  };

  const handleInlineTestStatusChange = (testId: string, nextStatus: QualityTestStatus) => {
    setTests((prev) =>
      prev.map((t) => (t.id === testId ? { ...t, status: nextStatus } : t))
    );
  };

  const handleConfirmDeleteTest = () => {
    if (!deletingTest) return;
    setTests((prev) => prev.filter((t) => t.id !== deletingTest.id));
    setDeletingTest(null);
  };

  const openRequirementById = (reqId: string) => {
    const found = requirements.find((r) => r.id === reqId);
    if (found) setViewingReq(found);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Module Header */}
      <div className="bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
                <ClipboardCheck className="w-5 h-5 text-[#D99A24]" />
                Quality Management & Testing
              </h2>
              <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
                {summaryStats.totalReqs} Requirements
              </span>
              <span className="text-xs bg-amber-50 text-[#B07A14] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-amber-200">
                {summaryStats.totalTests} Tests / Reviews
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-1">
              Ongoing MASAR quality requirements baseline, requirements traceability, test execution, corrective actions, and retest tracking.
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
              href={OFFICIAL_QUALITY_PDF_URL}
              download={OFFICIAL_QUALITY_PDF_FILENAME}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#CBD5E1] text-[#102653] text-xs font-semibold transition-colors"
            >
              <Download className="w-4 h-4 text-[#64748B]" />
              <span>Download PDF</span>
            </a>

            <button
              type="button"
              onClick={() => handleOpenAddTestModal()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Quality Test</span>
            </button>
          </div>
        </div>

        {/* Subtabs & Analytics Toggle */}
        <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveSubTab('requirements')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeSubTab === 'requirements'
                  ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                  : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Quality Requirements</span>
              <span
                className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                  activeSubTab === 'requirements'
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-[#102653] border border-[#CBD5E1]'
                }`}
              >
                {summaryStats.totalReqs}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('tests')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                activeSubTab === 'tests'
                  ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                  : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
              }`}
            >
              <FlaskConical className="w-4 h-4" />
              <span>Test & Review Register</span>
              <span
                className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                  activeSubTab === 'tests'
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-[#102653] border border-[#CBD5E1]'
                }`}
              >
                {summaryStats.totalTests}
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowAnalyticsCharts((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1] text-xs font-semibold cursor-pointer"
          >
            <BarChart3 className="w-3.5 h-3.5 text-[#D99A24]" />
            <span>{showAnalyticsCharts ? 'Hide Visual Analytics' : 'Show Visual Analytics'}</span>
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* QUALITY DASHBOARD SUMMARY CARDS + QUALITY PROGRESS BAR            */}
      {/* ================================================================= */}
      <div className="space-y-3.5">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5">
          {/* Group 1: Quality Requirements Summary (3 cards) */}
          <div className="xl:col-span-4 bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-sm space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#102653] flex items-center justify-between">
              <span>Quality Requirements</span>
              <ShieldCheck className="w-4 h-4 text-[#D99A24]" />
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setActiveSubTab('requirements')}
                className="text-left bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#E2E8F0] rounded-xl p-3 transition-colors cursor-pointer"
              >
                <div className="text-[10px] font-bold uppercase text-[#64748B]">Total</div>
                <div className="text-xl font-extrabold text-[#102653] font-mono mt-1">
                  {summaryStats.totalReqs}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('requirements')}
                className="text-left bg-emerald-50/70 hover:bg-emerald-50 border border-emerald-200 rounded-xl p-3 transition-colors cursor-pointer"
              >
                <div className="text-[10px] font-bold uppercase text-emerald-700">Verified</div>
                <div className="text-xl font-extrabold text-emerald-700 font-mono mt-1">
                  {summaryStats.verifiedReqs}
                </div>
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab('requirements')}
                className="text-left bg-amber-50/70 hover:bg-amber-50 border border-amber-200 rounded-xl p-3 transition-colors cursor-pointer"
              >
                <div className="text-[10px] font-bold uppercase text-[#B07A14]">Pending</div>
                <div className="text-xl font-extrabold text-[#B07A14] font-mono mt-1">
                  {summaryStats.pendingReqs}
                </div>
              </button>
            </div>
          </div>

          {/* Group 2: Testing Summary (6 cards) */}
          <div className="xl:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-sm space-y-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#102653] flex items-center justify-between">
              <span>Testing Summary</span>
              <FlaskConical className="w-4 h-4 text-[#D99A24]" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setActiveSubTab('tests');
                  setStatusFilter('ALL');
                  setRetestOnlyFilter(false);
                }}
                className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                  statusFilter === 'ALL' && !retestOnlyFilter
                    ? 'bg-[#EAF0F7] border-[#102653]'
                    : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] border-[#E2E8F0]'
                }`}
              >
                <div className="text-[10px] font-bold uppercase text-[#64748B]">Total Tests</div>
                <div className="text-xl font-extrabold text-[#102653] font-mono mt-1">
                  {summaryStats.totalTests}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveSubTab('tests');
                  setRetestOnlyFilter(false);
                  setStatusFilter(statusFilter === 'Pass' ? 'ALL' : 'Pass');
                }}
                className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                  statusFilter === 'Pass'
                    ? 'bg-emerald-50 border-emerald-500 ring-1 ring-emerald-400/40'
                    : 'bg-emerald-50/60 hover:bg-emerald-50 border-emerald-200'
                }`}
              >
                <div className="text-[10px] font-bold uppercase text-emerald-700">Passed</div>
                <div className="text-xl font-extrabold text-emerald-700 font-mono mt-1">
                  {summaryStats.passed}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveSubTab('tests');
                  setRetestOnlyFilter(false);
                  setStatusFilter(statusFilter === 'Fail' ? 'ALL' : 'Fail');
                }}
                className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                  statusFilter === 'Fail'
                    ? 'bg-rose-50 border-rose-500 ring-1 ring-rose-400/40'
                    : 'bg-rose-50/60 hover:bg-rose-50 border-rose-200'
                }`}
              >
                <div className="text-[10px] font-bold uppercase text-rose-700">Failed</div>
                <div className="text-xl font-extrabold text-rose-700 font-mono mt-1">
                  {summaryStats.failed}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveSubTab('tests');
                  setRetestOnlyFilter(false);
                  setStatusFilter(
                    statusFilter === 'Improvement Required' ? 'ALL' : 'Improvement Required'
                  );
                }}
                className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                  statusFilter === 'Improvement Required'
                    ? 'bg-amber-50 border-[#D99A24] ring-1 ring-[#D99A24]/40'
                    : 'bg-amber-50/60 hover:bg-amber-50 border-amber-200'
                }`}
              >
                <div className="text-[10px] font-bold uppercase text-[#B07A14]">
                  Improvement Req
                </div>
                <div className="text-xl font-extrabold text-[#B07A14] font-mono mt-1">
                  {summaryStats.improvementRequired}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveSubTab('tests');
                  setRetestOnlyFilter(false);
                  setStatusFilter(
                    statusFilter === 'Retest Required' ? 'ALL' : 'Retest Required'
                  );
                }}
                className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                  statusFilter === 'Retest Required'
                    ? 'bg-orange-50 border-orange-500 ring-1 ring-orange-400/40'
                    : 'bg-orange-50/60 hover:bg-orange-50 border-orange-200'
                }`}
              >
                <div className="text-[10px] font-bold uppercase text-orange-700">Retest Req</div>
                <div className="text-xl font-extrabold text-orange-700 font-mono mt-1">
                  {summaryStats.retestRequired}
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveSubTab('tests');
                  setRetestOnlyFilter(false);
                  setStatusFilter(statusFilter === 'Not Tested' ? 'ALL' : 'Not Tested');
                }}
                className={`text-left rounded-xl p-3 border transition-all cursor-pointer ${
                  statusFilter === 'Not Tested'
                    ? 'bg-slate-100 border-slate-500 ring-1 ring-slate-400/40'
                    : 'bg-[#F4F6F9] hover:bg-slate-100 border-[#E2E8F0]'
                }`}
              >
                <div className="text-[10px] font-bold uppercase text-slate-600">Not Tested</div>
                <div className="text-xl font-extrabold text-slate-700 font-mono mt-1">
                  {summaryStats.notTested}
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Quality Progress Bar */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-bold uppercase tracking-wider text-[#102653]">
                Quality Testing Completion
              </span>
              <span className="text-[#64748B]">
                ({summaryStats.finalizedTests} of {summaryStats.totalTests} tests reached a final outcome: Pass, Fail, or Improvement Required)
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {summaryStats.failed + summaryStats.retestRequired > 0 && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                  {summaryStats.failed + summaryStats.retestRequired} Unresolved (Fail / Retest Required)
                </span>
              )}
              {summaryStats.inProgress > 0 && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  {summaryStats.inProgress} In Progress
                </span>
              )}
              <span className="text-base font-extrabold font-mono text-[#102653]">
                {summaryStats.testingCompletionPercentage}%
              </span>
            </div>
          </div>
          <div className="w-full h-2.5 bg-[#EAF0F7] rounded-full overflow-hidden border border-[#E2E8F0]">
            <div
              className="h-full bg-gradient-to-r from-[#102653] via-[#1B3A75] to-[#D99A24] rounded-full transition-all duration-300"
              style={{ width: `${summaryStats.testingCompletionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* VISUAL ANALYTICS (DYNAMIC CHARTS)                                 */}
      {/* ================================================================= */}
      {showAnalyticsCharts && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Chart 1: Test Results Distribution */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#102653]">
                Test Results Distribution
              </h3>
              <span className="text-[11px] font-mono text-[#64748B]">
                {summaryStats.totalTests} Total
              </span>
            </div>

            <div className="space-y-2">
              {[
                { label: 'Pass', count: summaryStats.passed, bar: 'bg-emerald-500' },
                {
                  label: 'Improvement Required',
                  count: summaryStats.improvementRequired,
                  bar: 'bg-[#D99A24]',
                },
                { label: 'Fail', count: summaryStats.failed, bar: 'bg-rose-500' },
                {
                  label: 'Retest Required',
                  count: summaryStats.retestRequired,
                  bar: 'bg-orange-500',
                },
                { label: 'In Progress', count: summaryStats.inProgress, bar: 'bg-blue-500' },
                { label: 'Not Tested', count: summaryStats.notTested, bar: 'bg-slate-400' },
              ].map((row) => {
                const pct =
                  summaryStats.totalTests > 0
                    ? Math.round((row.count / summaryStats.totalTests) * 100)
                    : 0;
                return (
                  <div key={row.label} className="space-y-1 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#243247]">{row.label}</span>
                      <span className="font-mono text-[#64748B]">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#F4F6F9] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${row.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart 2: Tests by Requirement */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#102653]">
                Tests by Requirement
              </h3>
              <span className="text-[11px] font-mono text-[#64748B]">
                {requirements.length} Requirements
              </span>
            </div>

            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {analyticsData.testsByReq.map((item) => {
                const maxTotal = Math.max(
                  1,
                  ...analyticsData.testsByReq.map((x) => x.total)
                );
                const widthPct = Math.round((item.total / maxTotal) * 100);
                return (
                  <div key={item.id} className="space-y-1 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#102653] truncate">
                        <span className="font-mono">{item.id}</span> · {item.title}
                      </span>
                      <span className="font-mono text-[#64748B] shrink-0">
                        {item.total} ({item.passed} Pass)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-[#F4F6F9] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#102653] rounded-full transition-all duration-300"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart 3: Tests by Owner */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#102653]">
                Tests by Owner
              </h3>
              <span className="text-[11px] font-mono text-[#64748B]">
                {analyticsData.testsByOwner.length} Owners
              </span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {analyticsData.testsByOwner.map((row) => {
                const maxOwner = Math.max(
                  1,
                  ...analyticsData.testsByOwner.map((x) => x.count)
                );
                const widthPct = Math.round((row.count / maxOwner) * 100);
                return (
                  <div key={row.owner} className="space-y-1 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#243247]">{row.owner}</span>
                      <span className="font-mono font-bold text-[#102653]">{row.count}</span>
                    </div>
                    <div className="w-full h-2 bg-[#F4F6F9] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#D99A24] rounded-full transition-all duration-300"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Chart 4: Passed vs Failed & Documented Retest Outcomes */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#102653]">
                Passed vs Failed & Retest Outcomes
              </h3>
              <span className="text-[11px] font-mono text-[#64748B]">Initial vs Final</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3">
                <div className="text-[10px] font-bold uppercase text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Currently Passed</span>
                </div>
                <div className="text-2xl font-extrabold text-emerald-700 font-mono mt-1">
                  {summaryStats.passed}
                </div>
                <div className="text-[11px] text-emerald-800/80 mt-0.5">
                  Includes {summaryStats.initialFailThenRetestPassed} retested pass(es)
                </div>
              </div>

              <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-3">
                <div className="text-[10px] font-bold uppercase text-rose-700 flex items-center gap-1">
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Failed / Retest Req</span>
                </div>
                <div className="text-2xl font-extrabold text-rose-700 font-mono mt-1">
                  {summaryStats.failed + summaryStats.retestRequired}
                </div>
                <div className="text-[11px] text-rose-800/80 mt-0.5">
                  {summaryStats.failed} Fail · {summaryStats.retestRequired} Retest Required
                </div>
              </div>

              <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3">
                <div className="text-[10px] font-bold uppercase text-[#B07A14] flex items-center gap-1">
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Initial Fail → Retest Pass</span>
                </div>
                <div className="text-xl font-extrabold text-[#B07A14] font-mono mt-1">
                  {summaryStats.initialFailThenRetestPassed}
                </div>
              </div>

              <div className="bg-[#EAF0F7] border border-[#CBD5E1] rounded-xl p-3">
                <div className="text-[10px] font-bold uppercase text-[#102653] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#D99A24]" />
                  <span>Improvement Required</span>
                </div>
                <div className="text-xl font-extrabold text-[#102653] font-mono mt-1">
                  {summaryStats.improvementRequired}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUBTAB 1: QUALITY REQUIREMENTS                                    */}
      {/* ================================================================= */}
      {activeSubTab === 'requirements' && (
        <section className="space-y-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={reqSearchQuery}
                onChange={(e) => setReqSearchQuery(e.target.value)}
                placeholder="Search requirements by ID, title, description, or owner..."
                className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl pl-9 pr-8 py-2 text-xs text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#D99A24]"
              />
              {reqSearchQuery && (
                <button
                  type="button"
                  onClick={() => setReqSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#102653] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleOpenAddReqModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Quality Requirement</span>
            </button>
          </div>

          {filteredRequirements.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center space-y-3 shadow-sm">
              <ShieldCheck className="w-8 h-8 text-[#94A3B8] mx-auto" />
              <div className="text-sm font-bold text-[#102653]">No Matching Quality Requirements</div>
              <p className="text-xs text-[#64748B]">
                {requirements.length === 0
                  ? 'Add a Quality Requirement to start tracking acceptance thresholds.'
                  : 'Try adjusting your search keywords.'}
              </p>
            </div>
          ) : (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#EAF0F7] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#102653]">
                      <th className="py-3.5 px-3.5 whitespace-nowrap">Requirement ID</th>
                      <th className="py-3.5 px-3.5 min-w-[175px]">Quality Requirement</th>
                      <th className="py-3.5 px-3.5 min-w-[230px] max-w-[300px]">
                        Requirement Description
                      </th>
                      <th className="py-3.5 px-3.5 min-w-[210px] max-w-[260px]">Planned Check</th>
                      <th className="py-3.5 px-3.5 min-w-[220px] max-w-[280px]">
                        Evidence / Acceptance Threshold
                      </th>
                      <th className="py-3.5 px-3.5 min-w-[155px]">Owner</th>
                      <th className="py-3.5 px-3.5 whitespace-nowrap">Traceability</th>
                      <th className="py-3.5 px-3.5 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-xs">
                    {filteredRequirements.map((req) => {
                      const isExpanded = Boolean(expandedReqIds[req.id]);
                      const trace = summaryStats.reqVerificationMap[req.id] || {
                        linkedTests: [],
                        verified: false,
                      };

                      return (
                        <tr
                          key={req.id}
                          className="hover:bg-[#F8FAFC] transition-colors align-top"
                        >
                          <td className="py-3.5 px-3.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setViewingReq(req)}
                              className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 hover:bg-amber-100 text-[#B07A14] border border-amber-200 font-mono font-bold text-[11px] cursor-pointer"
                            >
                              {req.id}
                            </button>
                          </td>

                          <td className="py-3.5 px-3.5 font-bold text-[#102653] leading-snug">
                            <div>{req.title}</div>
                            <span
                              className={`mt-1.5 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                trace.verified
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-[#B07A14] border border-amber-200'
                              }`}
                            >
                              {trace.verified ? 'Verified' : 'Pending Verification'}
                            </span>
                          </td>

                          <td className="py-3.5 px-3.5 min-w-[230px] max-w-[300px]">
                            <div
                              className={`text-[#243247] leading-relaxed ${
                                isExpanded ? '' : 'line-clamp-3'
                              }`}
                            >
                              {req.description}
                            </div>
                          </td>

                          <td className="py-3.5 px-3.5 min-w-[210px] max-w-[260px]">
                            <div
                              className={`text-[#243247] leading-relaxed ${
                                isExpanded ? '' : 'line-clamp-3'
                              }`}
                            >
                              {req.plannedCheck}
                            </div>
                          </td>

                          <td className="py-3.5 px-3.5 min-w-[220px] max-w-[280px]">
                            <div
                              className={`text-[#243247] leading-relaxed ${
                                isExpanded ? '' : 'line-clamp-3'
                              }`}
                            >
                              {req.evidenceThreshold}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedReqIds((prev) => ({
                                  ...prev,
                                  [req.id]: !prev[req.id],
                                }))
                              }
                              className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-[#B07A14] hover:text-[#102653] cursor-pointer"
                            >
                              {isExpanded ? (
                                <>
                                  <ChevronUp className="w-3 h-3" />
                                  <span>Show less</span>
                                </>
                              ) : (
                                <>
                                  <ChevronDown className="w-3 h-3" />
                                  <span>Expand details</span>
                                </>
                              )}
                            </button>
                          </td>

                          <td className="py-3.5 px-3.5 min-w-[155px] font-medium text-[#243247]">
                            {req.owner}
                          </td>

                          <td className="py-3.5 px-3.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setViewingReq(req)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EAF0F7] hover:bg-[#DCE6F2] text-[#102653] border border-[#CBD5E1] text-[11px] font-semibold cursor-pointer"
                            >
                              <Link2 className="w-3 h-3 text-[#D99A24]" />
                              <span>
                                {trace.linkedTests.length} Test
                                {trace.linkedTests.length === 1 ? '' : 's'}
                              </span>
                            </button>
                          </td>

                          <td className="py-3.5 px-3.5 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setViewingReq(req)}
                                title="View Requirement & Linked Tests"
                                className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] border border-[#E2E8F0] cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenEditReqModal(req)}
                                title="Edit Requirement"
                                className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-amber-50 text-[#B07A14] border border-[#E2E8F0] cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingReq(req)}
                                title="Delete Requirement"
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
        </section>
      )}

      {/* ================================================================= */}
      {/* SUBTAB 2: TEST & REVIEW REGISTER                                  */}
      {/* ================================================================= */}
      {activeSubTab === 'tests' && (
        <section className="space-y-4">
          {/* Search & Filters Bar */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
              {/* Search by Test ID, Requirement ID, or keywords */}
              <div className="lg:col-span-4 relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Test ID (T-02), REQ-01, or keywords..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl pl-9 pr-8 py-2 text-xs text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#102653] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Filter by Requirement */}
              <div className="lg:col-span-2">
                <select
                  value={reqFilter}
                  onChange={(e) => setReqFilter(e.target.value)}
                  aria-label="Filter by Requirement"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
                >
                  <option value="ALL">All Requirements</option>
                  {requirements.map((req) => (
                    <option key={req.id} value={req.id}>
                      {req.id} — {req.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter by Test Owner */}
              <div className="lg:col-span-2">
                <select
                  value={ownerFilter}
                  onChange={(e) => setOwnerFilter(e.target.value)}
                  aria-label="Filter by Test Owner"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
                >
                  <option value="ALL">All Test Owners</option>
                  {uniqueTestOwners.map((owner) => (
                    <option key={owner} value={owner}>
                      {owner}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter by Test Result */}
              <div className="lg:col-span-2">
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as 'ALL' | QualityTestStatus)
                  }
                  aria-label="Filter by Test Result"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
                >
                  <option value="ALL">All Test Results</option>
                  {QUALITY_TEST_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter by Test Date */}
              <div className="lg:col-span-2">
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  aria-label="Filter by Test Date"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
                >
                  <option value="ALL">All Test Dates</option>
                  {uniqueTestDates.map((dt) => (
                    <option key={dt} value={dt}>
                      {dt}
                    </option>
                  ))}
                  <option value="NO_DATE">No Test Date Set</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[#64748B]">
                  Showing <strong className="text-[#102653]">{filteredTests.length}</strong> of{' '}
                  <strong className="text-[#102653]">{tests.length}</strong> quality test records
                </span>

                {/* Filter by Retest Required */}
                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F4F6F9] border border-[#CBD5E1] text-[#102653] font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={retestOnlyFilter}
                    onChange={(e) => setRetestOnlyFilter(e.target.checked)}
                    className="accent-[#D99A24] rounded cursor-pointer"
                  />
                  <span>Retest Required Only</span>
                </label>
              </div>

              <button
                type="button"
                onClick={handleClearTestFilters}
                disabled={!hasActiveTestFilters}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold border transition-colors ${
                  hasActiveTestFilters
                    ? 'bg-[#EAF0F7] hover:bg-[#DCE6F2] text-[#102653] border-[#CBD5E1] cursor-pointer'
                    : 'bg-[#F4F6F9] text-[#94A3B8] border-[#E2E8F0] cursor-default'
                }`}
              >
                <RotateCcw
                  className={`w-3.5 h-3.5 ${
                    hasActiveTestFilters ? 'text-[#D99A24]' : 'text-[#94A3B8]'
                  }`}
                />
                <span>Clear Filters</span>
              </button>
            </div>
          </div>

          {/* Tests Table */}
          {filteredTests.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center space-y-3 shadow-sm">
              <FlaskConical className="w-8 h-8 text-[#94A3B8] mx-auto" />
              <div className="text-sm font-bold text-[#102653]">
                {tests.length === 0 ? 'No Quality Tests Recorded' : 'No Matching Quality Tests'}
              </div>
              <p className="text-xs text-[#64748B] max-w-md mx-auto">
                {tests.length === 0
                  ? 'Click "Add Quality Test" to create your first test record.'
                  : 'No tests match your active search or filters.'}
              </p>
              {hasActiveTestFilters && (
                <button
                  type="button"
                  onClick={handleClearTestFilters}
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
                      <th className="py-3.5 px-3.5 whitespace-nowrap">Test ID</th>
                      <th className="py-3.5 px-3.5 whitespace-nowrap min-w-[130px]">
                        Requirement(s) Checked
                      </th>
                      <th className="py-3.5 px-3.5 min-w-[230px] max-w-[300px]">
                        Issue / What Was Checked
                      </th>
                      <th className="py-3.5 px-3.5 min-w-[190px] max-w-[240px]">Method</th>
                      <th className="py-3.5 px-3.5 min-w-[230px] max-w-[290px]">
                        Result / Evidence
                      </th>
                      <th className="py-3.5 px-3.5 whitespace-nowrap min-w-[155px]">Status</th>
                      <th className="py-3.5 px-3.5 min-w-[200px] max-w-[260px]">
                        Action / Owner
                      </th>
                      <th className="py-3.5 px-3.5 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-xs">
                    {filteredTests.map((t) => {
                      const isExpanded = Boolean(expandedTestIds[t.id]);
                      const hasInitialFailResolved =
                        t.status === 'Pass' &&
                        (t.initialFinding || '').toLowerCase().includes('fail');

                      return (
                        <React.Fragment key={t.id}>
                          <tr className="hover:bg-[#F8FAFC] transition-colors align-top">
                            {/* Test ID */}
                            <td className="py-3.5 px-3.5 whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setViewingTest(t)}
                                className="inline-flex items-center px-2 py-0.5 rounded-md bg-amber-50 hover:bg-amber-100 text-[#B07A14] border border-amber-200 font-mono font-bold text-[11px] cursor-pointer"
                              >
                                {t.id}
                              </button>
                              {t.testDate && (
                                <div className="text-[10px] font-mono text-[#64748B] mt-1">
                                  {t.testDate}
                                </div>
                              )}
                            </td>

                            {/* Requirement(s) Checked */}
                            <td className="py-3.5 px-3.5">
                              <div className="flex flex-wrap gap-1">
                                {t.requirementIds.map((rid) => (
                                  <button
                                    key={rid}
                                    type="button"
                                    onClick={() => openRequirementById(rid)}
                                    title={`View ${rid} details`}
                                    className="px-2 py-0.5 rounded-md bg-[#EAF0F7] hover:bg-[#DCE6F2] text-[#102653] border border-[#CBD5E1] font-mono font-semibold text-[11px] cursor-pointer"
                                  >
                                    {rid}
                                  </button>
                                ))}
                              </div>
                            </td>

                            {/* Issue / What Was Checked */}
                            <td className="py-3.5 px-3.5 min-w-[230px] max-w-[300px]">
                              <div className="font-semibold text-[#102653] leading-snug mb-1">
                                {t.title}
                              </div>
                              <div
                                className={`text-[#243247] leading-relaxed ${
                                  isExpanded ? '' : 'line-clamp-2'
                                }`}
                              >
                                {t.issueDescription}
                              </div>
                            </td>

                            {/* Method */}
                            <td className="py-3.5 px-3.5 min-w-[190px] max-w-[240px]">
                              <div
                                className={`text-[#243247] leading-relaxed ${
                                  isExpanded ? '' : 'line-clamp-3'
                                }`}
                              >
                                {t.method}
                              </div>
                            </td>

                            {/* Result / Evidence */}
                            <td className="py-3.5 px-3.5 min-w-[230px] max-w-[290px]">
                              <div
                                className={`text-[#243247] leading-relaxed ${
                                  isExpanded ? '' : 'line-clamp-3'
                                }`}
                              >
                                {t.actualResult}
                              </div>
                              {hasInitialFailResolved && (
                                <span className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1] text-[10px] font-semibold">
                                  Initial: Fail → Retest: Pass
                                </span>
                              )}
                              <div className="mt-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedTestIds((prev) => ({
                                      ...prev,
                                      [t.id]: !prev[t.id],
                                    }))
                                  }
                                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#B07A14] hover:text-[#102653] cursor-pointer"
                                >
                                  {isExpanded ? (
                                    <>
                                      <ChevronUp className="w-3 h-3" />
                                      <span>Hide details</span>
                                    </>
                                  ) : (
                                    <>
                                      <ChevronDown className="w-3 h-3" />
                                      <span>Expand full record</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </td>

                            {/* Status (Manual Inline Dropdown) */}
                            <td className="py-3.5 px-3.5 whitespace-nowrap">
                              <select
                                value={t.status}
                                onChange={(e) =>
                                  handleInlineTestStatusChange(
                                    t.id,
                                    e.target.value as QualityTestStatus
                                  )
                                }
                                aria-label={`Test status for ${t.id}`}
                                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold focus:outline-none cursor-pointer ${TEST_STATUS_STYLES[t.status]}`}
                              >
                                {QUALITY_TEST_STATUS_OPTIONS.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>

                            {/* Action / Owner */}
                            <td className="py-3.5 px-3.5 min-w-[200px] max-w-[260px]">
                              <div className="font-semibold text-[#102653] text-[11px] mb-0.5">
                                {t.testOwner}
                              </div>
                              {t.correctiveAction && (
                                <div
                                  className={`text-[#64748B] leading-relaxed ${
                                    isExpanded ? '' : 'line-clamp-2'
                                  }`}
                                >
                                  {t.correctiveAction}
                                </div>
                              )}
                            </td>

                            {/* Actions */}
                            <td className="py-3.5 px-3.5 whitespace-nowrap text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setViewingTest(t)}
                                  title="View Full Test Details"
                                  className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] border border-[#E2E8F0] cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditTestModal(t)}
                                  title="Edit Test & Retest Tracking"
                                  className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-amber-50 text-[#B07A14] border border-[#E2E8F0] cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingTest(t)}
                                  title="Delete Test"
                                  className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-rose-50 text-rose-600 border border-[#E2E8F0] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>

                          {/* Expanded Retest, Expected Result & Evidence Strip */}
                          {isExpanded && (
                            <tr className="bg-[#F4F6F9]/80">
                              <td
                                colSpan={8}
                                className="px-4 py-3 border-t border-dashed border-[#CBD5E1]"
                              >
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-2.5">
                                    <div className="text-[10px] font-bold uppercase text-[#64748B]">
                                      Expected Result
                                    </div>
                                    <div className="mt-1 text-[#243247] leading-snug">
                                      {t.expectedResult || 'Not specified'}
                                    </div>
                                  </div>

                                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-2.5">
                                    <div className="text-[10px] font-bold uppercase text-[#64748B]">
                                      Corrective Action Owner
                                    </div>
                                    <div className="mt-1 font-semibold text-[#102653]">
                                      {t.correctiveActionOwner || 'Not assigned'}
                                    </div>
                                    {t.evidenceLink && (
                                      <a
                                        href={t.evidenceLink}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#B07A14] hover:underline"
                                      >
                                        <ExternalLink className="w-3 h-3" />
                                        <span>Open Evidence Link</span>
                                      </a>
                                    )}
                                  </div>

                                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-2.5">
                                    <div className="text-[10px] font-bold uppercase text-[#64748B]">
                                      Retest Result & Date
                                    </div>
                                    <div className="mt-1 text-[#243247] leading-snug">
                                      {t.retestResult || 'No retest recorded'}
                                    </div>
                                    {t.retestDate && (
                                      <div className="mt-1 text-[10px] font-mono text-[#102653]">
                                        Retest Date: {t.retestDate}
                                      </div>
                                    )}
                                  </div>

                                  <div className="bg-white border border-[#E2E8F0] rounded-xl p-2.5">
                                    <div className="text-[10px] font-bold uppercase text-[#64748B]">
                                      Notes
                                    </div>
                                    <div className="mt-1 text-[#243247] leading-snug">
                                      {t.notes || 'No additional notes.'}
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
        </section>
      )}

      {/* ================================================================= */}
      {/* ADD / EDIT QUALITY REQUIREMENT MODAL                              */}
      {/* ================================================================= */}
      {isReqModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsReqModalOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#102653] text-[#F3C465] flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#102653]">
                    {editingReqOriginalId
                      ? `Edit Quality Requirement (${editingReqOriginalId})`
                      : 'Add Quality Requirement'}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Define quality standard, planned check, acceptance threshold, and owner.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsReqModalOpen(false)}
                className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#64748B] hover:text-[#102653] border border-[#CBD5E1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveReqForm} className="p-5 space-y-4 text-xs overflow-y-auto">
              {reqFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{reqFormError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Requirement ID <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={reqForm.id}
                    onChange={(e) => setReqForm((s) => ({ ...s, id: e.target.value }))}
                    placeholder="e.g. REQ-09"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-mono font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#102653] mb-1">
                    Quality Requirement <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={reqForm.title}
                    onChange={(e) => setReqForm((s) => ({ ...s, title: e.target.value }))}
                    placeholder="Enter requirement title..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Requirement Description <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={3}
                  value={reqForm.description}
                  onChange={(e) => setReqForm((s) => ({ ...s, description: e.target.value }))}
                  placeholder="Describe the quality requirement..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Planned Check <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={2}
                  value={reqForm.plannedCheck}
                  onChange={(e) => setReqForm((s) => ({ ...s, plannedCheck: e.target.value }))}
                  placeholder="Describe planned verification / review check..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Evidence / Acceptance Threshold <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={2}
                  value={reqForm.evidenceThreshold}
                  onChange={(e) =>
                    setReqForm((s) => ({ ...s, evidenceThreshold: e.target.value }))
                  }
                  placeholder="Specify acceptance criteria and threshold..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Owner <span className="text-rose-600">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={
                      teamOwnerPresetOptions.includes(reqForm.owner) ? reqForm.owner : '__CUSTOM__'
                    }
                    onChange={(e) => {
                      if (e.target.value !== '__CUSTOM__') {
                        setReqForm((s) => ({ ...s, owner: e.target.value }));
                      }
                    }}
                    className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                  >
                    <option value="__CUSTOM__">Custom / Multiple Owners</option>
                    {teamOwnerPresetOptions.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={reqForm.owner}
                    onChange={(e) => setReqForm((s) => ({ ...s, owner: e.target.value }))}
                    placeholder="e.g. Hagar Saadi; Mai Rostom"
                    className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsReqModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold shadow-sm cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingReqOriginalId ? 'Save Changes' : 'Add Requirement'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW QUALITY REQUIREMENT & LINKED TESTS (TRACEABILITY MODAL)      */}
      {/* ================================================================= */}
      {viewingReq && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setViewingReq(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-[#B07A14] border border-amber-200 font-mono font-bold text-xs shrink-0">
                  {viewingReq.id}
                </span>
                <h3 className="text-sm font-bold text-[#102653] truncate">{viewingReq.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingReq(null)}
                className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#64748B] hover:text-[#102653] border border-[#CBD5E1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs overflow-y-auto">
              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
                <div className="text-[10px] uppercase font-bold text-[#64748B] mb-1">
                  Requirement Description
                </div>
                <p className="text-[#243247] leading-relaxed">{viewingReq.description}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
                  <div className="text-[10px] uppercase font-bold text-[#64748B] mb-1">
                    Planned Check
                  </div>
                  <p className="text-[#243247] leading-relaxed">{viewingReq.plannedCheck}</p>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
                  <div className="text-[10px] uppercase font-bold text-[#64748B] mb-1">
                    Evidence / Acceptance Threshold
                  </div>
                  <p className="text-[#243247] leading-relaxed">{viewingReq.evidenceThreshold}</p>
                </div>
              </div>

              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                <div className="text-[10px] uppercase font-bold text-[#64748B]">Owner</div>
                <div className="text-[#102653] font-semibold mt-0.5">{viewingReq.owner}</div>
              </div>

              {/* Linked Tests Traceability */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#102653] flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-[#D99A24]" />
                    <span>
                      Linked Quality Tests (
                      {(summaryStats.reqVerificationMap[viewingReq.id]?.linkedTests || []).length})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const reqId = viewingReq.id;
                      setViewingReq(null);
                      setActiveSubTab('tests');
                      handleOpenAddTestModal(reqId);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-white text-[11px] font-bold cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Linked Test</span>
                  </button>
                </div>

                {(summaryStats.reqVerificationMap[viewingReq.id]?.linkedTests || []).length === 0 ? (
                  <div className="bg-[#F4F6F9] border border-dashed border-[#CBD5E1] rounded-xl p-4 text-center text-[#64748B]">
                    No tests are currently linked to {viewingReq.id}.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {(summaryStats.reqVerificationMap[viewingReq.id]?.linkedTests || []).map(
                      (lt) => (
                        <div
                          key={lt.id}
                          className="bg-white border border-[#E2E8F0] rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono font-bold text-[#B07A14]">{lt.id}</span>
                              <span className="font-semibold text-[#102653]">{lt.title}</span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${TEST_STATUS_STYLES[lt.status]}`}
                              >
                                {lt.status}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#64748B] mt-1 line-clamp-2">
                              {lt.actualResult}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setViewingReq(null);
                              setViewingTest(lt);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#EAF0F7] hover:bg-[#DCE6F2] text-[#102653] font-semibold shrink-0 cursor-pointer"
                          >
                            Open Test
                          </button>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingReq;
                    setViewingReq(null);
                    handleOpenEditReqModal(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Requirement</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingReq(null)}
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
      {/* DELETE REQUIREMENT CONFIRMATION MODAL                             */}
      {/* ================================================================= */}
      {deletingReq && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeletingReq(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <h3 className="text-sm font-bold text-rose-800">Delete Quality Requirement</h3>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-[#243247] leading-relaxed">
                Are you sure you want to delete requirement{' '}
                <strong className="font-mono text-[#102653]">{deletingReq.id}</strong> —{' '}
                <strong className="text-[#102653]">{deletingReq.title}</strong>? Any links to this
                requirement in existing tests will also be removed.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setDeletingReq(null)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteReq}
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
      {/* ADD / EDIT QUALITY TEST MODAL (16 FIELDS)                         */}
      {/* ================================================================= */}
      {isTestModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsTestModalOpen(false)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#102653] text-[#F3C465] flex items-center justify-center">
                  <FlaskConical className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#102653]">
                    {editingTestOriginalId
                      ? `Edit Quality Test (${editingTestOriginalId})`
                      : 'Add Quality Test'}
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Record test scope, linked requirements, evidence, corrective actions, and retest results.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsTestModalOpen(false)}
                className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#64748B] hover:text-[#102653] border border-[#CBD5E1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTestForm} className="p-5 space-y-4 text-xs overflow-y-auto">
              {testFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{testFormError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Test ID <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={testForm.id}
                    onChange={(e) => setTestForm((s) => ({ ...s, id: e.target.value }))}
                    placeholder="e.g. T-11"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-mono font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#102653] mb-1">
                    Test Title / What Was Checked <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={testForm.title}
                    onChange={(e) => setTestForm((s) => ({ ...s, title: e.target.value }))}
                    placeholder="Concise summary of what was checked..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">
                    Test Result / Status <span className="text-rose-600">*</span>
                  </label>
                  <select
                    value={testForm.status}
                    onChange={(e) =>
                      setTestForm((s) => ({
                        ...s,
                        status: e.target.value as QualityTestStatus,
                      }))
                    }
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-semibold focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  >
                    {QUALITY_TEST_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Multi-select Quality Requirement ID(s) */}
              <div>
                <label className="block font-bold text-[#102653] mb-1.5">
                  Requirement ID(s) <span className="text-rose-600">*</span>{' '}
                  <span className="font-normal text-[#64748B]">
                    (select one or more linked requirements)
                  </span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl p-2.5 max-h-36 overflow-y-auto">
                  {requirements.map((req) => {
                    const checked = testForm.requirementIds.includes(req.id);
                    return (
                      <label
                        key={req.id}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] cursor-pointer transition-colors ${
                          checked
                            ? 'bg-[#EAF0F7] border-[#102653] text-[#102653] font-semibold'
                            : 'bg-white border-[#E2E8F0] text-[#243247] hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleFormRequirementId(req.id)}
                          className="accent-[#D99A24] cursor-pointer"
                        />
                        <span className="font-mono font-bold text-[#B07A14]">{req.id}</span>
                        <span className="truncate">{req.title}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Test Description / Issue <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={2}
                  value={testForm.issueDescription}
                  onChange={(e) =>
                    setTestForm((s) => ({ ...s, issueDescription: e.target.value }))
                  }
                  placeholder="Describe the issue, scenario, or scope checked..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Test Method <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={2}
                  value={testForm.method}
                  onChange={(e) => setTestForm((s) => ({ ...s, method: e.target.value }))}
                  placeholder="How the test or review was executed..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-bold text-[#102653] mb-1">Expected Result</label>
                  <textarea
                    rows={2}
                    value={testForm.expectedResult}
                    onChange={(e) =>
                      setTestForm((s) => ({ ...s, expectedResult: e.target.value }))
                    }
                    placeholder="Expected passing outcome..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">Actual Result</label>
                  <textarea
                    rows={2}
                    value={testForm.actualResult}
                    onChange={(e) =>
                      setTestForm((s) => ({ ...s, actualResult: e.target.value }))
                    }
                    placeholder="Observed test result and evidence..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#102653] mb-1">
                    Test Owner <span className="text-rose-600">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={
                        teamOwnerPresetOptions.includes(testForm.testOwner)
                          ? testForm.testOwner
                          : '__CUSTOM__'
                      }
                      onChange={(e) => {
                        if (e.target.value !== '__CUSTOM__') {
                          setTestForm((s) => ({ ...s, testOwner: e.target.value }));
                        }
                      }}
                      className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                    >
                      <option value="__CUSTOM__">Custom / Multiple</option>
                      {teamOwnerPresetOptions.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={testForm.testOwner}
                      onChange={(e) => setTestForm((s) => ({ ...s, testOwner: e.target.value }))}
                      placeholder="Test owner(s)..."
                      className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">Test Date</label>
                  <input
                    type="date"
                    value={testForm.testDate}
                    onChange={(e) => setTestForm((s) => ({ ...s, testDate: e.target.value }))}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-mono focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#102653] mb-1">
                  Evidence / Attachment Link
                </label>
                <input
                  type="text"
                  value={testForm.evidenceLink}
                  onChange={(e) => setTestForm((s) => ({ ...s, evidenceLink: e.target.value }))}
                  placeholder="https://... or reference path"
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                />
              </div>

              {/* Corrective Action & Retest Tracking */}
              <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B07A14]">
                  Corrective Action & Retest Tracking
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">Corrective Action</label>
                  <textarea
                    rows={2}
                    value={testForm.correctiveAction}
                    onChange={(e) =>
                      setTestForm((s) => ({ ...s, correctiveAction: e.target.value }))
                    }
                    placeholder="Action required or taken to resolve findings (does not auto-mark Pass)..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block font-bold text-[#102653] mb-1">
                      Corrective Action Owner
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={
                          teamOwnerPresetOptions.includes(testForm.correctiveActionOwner)
                            ? testForm.correctiveActionOwner
                            : '__CUSTOM__'
                        }
                        onChange={(e) => {
                          if (e.target.value !== '__CUSTOM__') {
                            setTestForm((s) => ({
                              ...s,
                              correctiveActionOwner: e.target.value,
                            }));
                          }
                        }}
                        className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                      >
                        <option value="__CUSTOM__">Custom / Multiple</option>
                        {teamOwnerPresetOptions.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={testForm.correctiveActionOwner}
                        onChange={(e) =>
                          setTestForm((s) => ({
                            ...s,
                            correctiveActionOwner: e.target.value,
                          }))
                        }
                        placeholder="Action owner..."
                        className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-[#102653] mb-1">Retest Date</label>
                    <input
                      type="date"
                      value={testForm.retestDate}
                      onChange={(e) => setTestForm((s) => ({ ...s, retestDate: e.target.value }))}
                      className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] font-mono focus:outline-none focus:bg-white focus:border-[#D99A24]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">Retest Result</label>
                  <input
                    type="text"
                    value={testForm.retestResult}
                    onChange={(e) => setTestForm((s) => ({ ...s, retestResult: e.target.value }))}
                    placeholder="Document retest outcome (update Test Result / Status manually)..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#102653] mb-1">Notes</label>
                  <textarea
                    rows={2}
                    value={testForm.notes}
                    onChange={(e) => setTestForm((s) => ({ ...s, notes: e.target.value }))}
                    placeholder="Additional context, initial findings, or verification notes..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] leading-relaxed focus:outline-none focus:bg-white focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsTestModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold shadow-sm cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingTestOriginalId ? 'Save Changes' : 'Add Quality Test'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW QUALITY TEST DETAILS & TRACEABILITY MODAL                    */}
      {/* ================================================================= */}
      {viewingTest && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setViewingTest(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#EAF0F7] border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-[#B07A14] border border-amber-200 font-mono font-bold text-xs shrink-0">
                  {viewingTest.id}
                </span>
                <h3 className="text-sm font-bold text-[#102653] truncate">{viewingTest.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingTest(null)}
                className="p-1.5 rounded-lg bg-white hover:bg-[#F4F6F9] text-[#64748B] hover:text-[#102653] border border-[#CBD5E1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs overflow-y-auto">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${TEST_STATUS_STYLES[viewingTest.status]}`}
                >
                  Status: {viewingTest.status}
                </span>
                {viewingTest.initialFinding && (
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1]">
                    {viewingTest.initialFinding}
                  </span>
                )}
                {viewingTest.testDate && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-mono bg-[#F4F6F9] text-[#243247] border border-[#E2E8F0]">
                    <Calendar className="w-3 h-3 text-[#D99A24]" />
                    Tested: {viewingTest.testDate}
                  </span>
                )}
              </div>

              {/* Linked Quality Requirements */}
              <div className="space-y-1.5">
                <div className="text-[10px] uppercase font-bold text-[#64748B]">
                  Linked Quality Requirement(s)
                </div>
                <div className="flex flex-wrap gap-2">
                  {viewingTest.requirementIds.map((rid) => {
                    const matchedReq = requirements.find((r) => r.id === rid);
                    return (
                      <button
                        key={rid}
                        type="button"
                        onClick={() => {
                          if (matchedReq) {
                            setViewingTest(null);
                            setViewingReq(matchedReq);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EAF0F7] hover:bg-[#DCE6F2] text-[#102653] border border-[#CBD5E1] font-semibold cursor-pointer"
                      >
                        <span className="font-mono font-bold text-[#B07A14]">{rid}</span>
                        {matchedReq && <span>— {matchedReq.title}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
                <div className="text-[10px] uppercase font-bold text-[#64748B] mb-1">
                  Issue / What Was Checked
                </div>
                <p className="text-[#243247] leading-relaxed">{viewingTest.issueDescription}</p>
              </div>

              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
                <div className="text-[10px] uppercase font-bold text-[#64748B] mb-1">Method</div>
                <p className="text-[#243247] leading-relaxed">{viewingTest.method}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
                  <div className="text-[10px] uppercase font-bold text-[#64748B] mb-1">
                    Expected Result
                  </div>
                  <p className="text-[#243247] leading-relaxed">
                    {viewingTest.expectedResult || 'Not specified'}
                  </p>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
                  <div className="text-[10px] uppercase font-bold text-[#64748B] mb-1">
                    Actual Result / Evidence
                  </div>
                  <p className="text-[#243247] leading-relaxed">
                    {viewingTest.actualResult || 'Not recorded yet'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] uppercase font-bold text-[#64748B]">Test Owner</div>
                  <div className="text-[#102653] font-semibold mt-1">{viewingTest.testOwner}</div>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] uppercase font-bold text-[#64748B]">
                    Corrective Action Owner
                  </div>
                  <div className="text-[#102653] font-semibold mt-1">
                    {viewingTest.correctiveActionOwner || 'Not assigned'}
                  </div>
                </div>
              </div>

              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5">
                <div className="text-[10px] uppercase font-bold text-[#64748B] mb-1">
                  Corrective Action
                </div>
                <p className="text-[#243247] leading-relaxed">
                  {viewingTest.correctiveAction || 'No corrective action recorded.'}
                </p>
              </div>

              {(viewingTest.retestResult || viewingTest.retestDate) && (
                <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3.5">
                  <div className="text-[10px] uppercase font-bold text-emerald-700 mb-1">
                    Retest Outcome {viewingTest.retestDate ? `(${viewingTest.retestDate})` : ''}
                  </div>
                  <p className="text-[#243247] leading-relaxed">
                    {viewingTest.retestResult || 'Retest date recorded'}
                  </p>
                </div>
              )}

              {(viewingTest.notes || viewingTest.evidenceLink) && (
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5 space-y-2">
                  {viewingTest.notes && (
                    <div>
                      <div className="text-[10px] uppercase font-bold text-[#64748B] mb-1">
                        Notes
                      </div>
                      <p className="text-[#243247] leading-relaxed">{viewingTest.notes}</p>
                    </div>
                  )}
                  {viewingTest.evidenceLink && (
                    <a
                      href={viewingTest.evidenceLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B07A14] hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{viewingTest.evidenceLink}</span>
                    </a>
                  )}
                </div>
              )}

              <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = viewingTest;
                    setViewingTest(null);
                    handleOpenEditTestModal(target);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Test</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingTest(null)}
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
      {/* DELETE TEST CONFIRMATION MODAL                                    */}
      {/* ================================================================= */}
      {deletingTest && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDeletingTest(null)}
        >
          <div
            className="bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-rose-50 border-b border-rose-200 flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <h3 className="text-sm font-bold text-rose-800">Delete Quality Test</h3>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <p className="text-[#243247] leading-relaxed">
                Are you sure you want to delete test{' '}
                <strong className="font-mono text-[#102653]">{deletingTest.id}</strong> —{' '}
                <strong className="text-[#102653]">{deletingTest.title}</strong>? This action cannot
                be undone.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setDeletingTest(null)}
                  className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] font-semibold border border-[#CBD5E1] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteTest}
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
                    {OFFICIAL_QUALITY_PDF_FILENAME}
                  </h3>
                  <p className="text-[11px] text-[#64748B] truncate">
                    Official MASAR Quality Requirements and Test / Review Register (Pages 1–4)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={OFFICIAL_QUALITY_PDF_URL}
                  download={OFFICIAL_QUALITY_PDF_FILENAME}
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
                src={`${OFFICIAL_QUALITY_PDF_URL}#view=FitH`}
                title="MASAR Quality Requirements and Test PDF Preview"
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
