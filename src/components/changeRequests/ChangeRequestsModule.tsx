import React, { useState, useEffect, useMemo } from 'react';
import {
  GitPullRequest,
  Search,
  RotateCcw,
  Eye,
  Edit3,
  Archive,
  Clock,
  ShieldAlert,
  BarChart3,
  Table2,
  ArrowUpDown,
  AlertTriangle,
  X,
  Info,
  EyeOff,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import {
  INITIAL_CHANGE_REQUESTS,
  getNextChangeRequestId,
  computeChangeRequestSummary,
  computeChangeRequestDateInsights,
  computeChangeRequestAnalytics,
  migrateChangeRequestRecord,
  projectChangeRequestAsOfDate,
} from '../../data/officialChangeRequests';
import {
  ChangeRequestRecord,
  ChangeCategory,
  ChangePriority,
  ChangeWorkflowStatus,
  ChangeDecision,
  ImplementationStatus,
  BaselineUpdateRecord,
  ChangeRequestHistoryEntry,
} from '../../types/changeRequest';
import {
  ChangeRequestFormModal,
  ChangeRequestDetailModal,
  ChangeConfirmModal,
} from './ChangeRequestModals';
import { NavigationTab } from '../layout/Sidebar';

const STORAGE_KEYS = {
  RECORDS: 'masar_change_requests_v1',
  MAX_SEQ: 'masar_change_requests_max_seq_v1',
  PREFS: 'masar_change_requests_prefs_v1',
  SCOPE_CR_LOG: 'masar_scope_change_requests_v1',
};

const WORKFLOW_BADGE_STYLES: Record<ChangeWorkflowStatus, string> = {
  Submitted: 'bg-slate-100 text-slate-700 border border-slate-200',
  'Under Review': 'bg-amber-50 text-amber-800 border border-amber-200',
  'Impact Assessment': 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  Decision: 'bg-purple-50 text-purple-700 border border-purple-200',
  Implementation: 'bg-blue-50 text-blue-700 border border-blue-200',
  Verification: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
  Closed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border border-rose-200',
  Deferred: 'bg-orange-50 text-orange-700 border border-orange-200',
  Cancelled: 'bg-slate-100 text-slate-500 border border-slate-200',
};

const DECISION_BADGE_STYLES: Record<ChangeDecision, string> = {
  Pending: 'bg-slate-100 text-slate-700 border border-slate-200',
  'Under Review': 'bg-amber-50 text-amber-800 border border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border border-rose-200',
  Deferred: 'bg-orange-50 text-orange-700 border border-orange-200',
};

const IMPL_BADGE_STYLES: Record<ImplementationStatus, string> = {
  'Not Started': 'bg-slate-100 text-slate-700 border border-slate-200',
  Planned: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  'In Progress': 'bg-blue-50 text-blue-700 border border-blue-200',
  Implemented: 'bg-teal-50 text-teal-700 border border-teal-200',
  Verified: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border border-rose-200',
};

const PRIORITY_BADGE_STYLES: Record<ChangePriority, string> = {
  Critical: 'bg-rose-50 text-rose-700 border border-rose-200',
  High: 'bg-orange-50 text-orange-700 border border-orange-200',
  Medium: 'bg-amber-50 text-amber-800 border border-amber-200',
  Low: 'bg-slate-100 text-slate-700 border border-slate-200',
};

interface ChangeRequestsModuleProps {
  onNavigate?: (tab: NavigationTab) => void;
}

export const ChangeRequestsModule: React.FC<ChangeRequestsModuleProps> = ({ onNavigate }) => {
  const {
    teamMembers,
    tasks,
    milestones,
    risks,
    currentUser,
    actualToday,
    simulatedDate,
    isSimulating,
  } = useProject();

  const reportingDate = simulatedDate;

  const normalizeCategory = (rawCategory: string): ChangeCategory => {
    if (rawCategory === 'Cost' || rawCategory === 'Cost / Budget') return 'Cost';
    if (rawCategory === 'Schedule') return 'Schedule';
    return 'Scope';
  };

  // ==========================================
  // PERSISTENT STATE (localStorage)
  // ==========================================
  const [records, setRecords] = useState<ChangeRequestRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RECORDS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item) =>
            migrateChangeRequestRecord({
              ...item,
              category: normalizeCategory(String(item.category || 'Scope')),
            })
          );
        }
      }
    } catch {
      // fallback
    }
    return INITIAL_CHANGE_REQUESTS;
  });

  const [maxSequence, setMaxSequence] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MAX_SEQ);
      const parsed = saved ? parseInt(saved, 10) : 14;
      return !isNaN(parsed) && parsed >= 14 ? parsed : 14;
    } catch {
      return 14;
    }
  });

  const [prefs, setPrefs] = useState<{
    showArchived: boolean;
  }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PREFS);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          showArchived: Boolean(parsed.showArchived),
        };
      }
    } catch {
      // fallback
    }
    return { showArchived: false };
  });

  // Administrative override (always defaults to false so Reporting Date visibility applies by default)
  const [showAllRecords, setShowAllRecords] = useState<boolean>(false);
  const [savedFutureNotice, setSavedFutureNotice] = useState<{
    id: string;
    title: string;
    requestDate: string;
  } | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MAX_SEQ, String(maxSequence));
  }, [maxSequence]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PREFS, JSON.stringify(prefs));
  }, [prefs]);

  // ==========================================
  // VIEW, SEARCH & FILTER STATE
  // ==========================================
  const [activeSubTab, setActiveSubTab] = useState<'register' | 'analytics'>('register');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ChangeWorkflowStatus>('ALL');
  const [decisionFilter, setDecisionFilter] = useState<'ALL' | ChangeDecision>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | ChangeCategory>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | ChangePriority>('ALL');
  const [implFilter, setImplFilter] = useState<'ALL' | ImplementationStatus>('ALL');
  const [requestedByFilter, setRequestedByFilter] = useState<string>('ALL');
  const [approverFilter, setApproverFilter] = useState<string>('ALL');
  const [originFilter, setOriginFilter] = useState<'ALL' | 'ORIGINAL' | 'NEW'>('ALL');
  const [sortOption, setSortOption] = useState<'id_asc' | 'date_desc' | 'date_asc'>('id_asc');

  // ==========================================
  // MODALS STATE
  // ==========================================
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [recordToEdit, setRecordToEdit] = useState<ChangeRequestRecord | null>(null);
  const [viewingRecordId, setViewingRecordId] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    variant: 'danger' | 'warning';
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    variant: 'danger',
    onConfirm: () => {},
  });

  // ==========================================
  // DATE-BASED VISIBILITY & COMPUTED METRICS
  // ==========================================
  // Whenever global Reporting Date changes, return to historical snapshot view for that date
  useEffect(() => {
    setShowAllRecords(false);
  }, [reportingDate]);

  const visibleRecords = useMemo(() => {
    if (showAllRecords) return records;
    return records
      .filter((r) => !r.requestDate || r.requestDate <= reportingDate)
      .map((r) => projectChangeRequestAsOfDate(r, reportingDate));
  }, [records, reportingDate, showAllRecords]);

  const viewingRecord = useMemo(() => {
    if (!viewingRecordId) return null;
    if (showAllRecords) {
      return records.find((r) => r.id === viewingRecordId) || null;
    }
    return visibleRecords.find((r) => r.id === viewingRecordId) || null;
  }, [records, visibleRecords, viewingRecordId, showAllRecords]);

  const activeVisibleRecords = useMemo(
    () => (prefs.showArchived ? visibleRecords : visibleRecords.filter((r) => !r.isArchived)),
    [visibleRecords, prefs.showArchived]
  );

  const summaryMetrics = useMemo(
    () => computeChangeRequestSummary(visibleRecords),
    [visibleRecords]
  );

  const dateInsights = useMemo(
    () => computeChangeRequestDateInsights(visibleRecords, reportingDate),
    [visibleRecords, reportingDate]
  );

  const futureRequests = useMemo(
    () =>
      records.filter(
        (r) =>
          (prefs.showArchived || !r.isArchived) &&
          Boolean(r.requestDate && r.requestDate > reportingDate)
      ),
    [records, reportingDate, prefs.showArchived]
  );

  const analyticsData = useMemo(
    () => computeChangeRequestAnalytics(visibleRecords),
    [visibleRecords]
  );

  const nextIdPreview = useMemo(
    () => getNextChangeRequestId(records, maxSequence),
    [records, maxSequence]
  );

  const unconfirmedApprovedCount = useMemo(
    () =>
      visibleRecords.filter(
        (r) => !r.isArchived && r.decision === 'Approved' && !r.baselineUpdateConfirmed
      ).length,
    [visibleRecords]
  );

  const requestedByOptions = useMemo(() => {
    const set = new Set<string>();
    activeVisibleRecords.forEach((r) => {
      if (r.requestedBy && r.requestedBy.trim()) set.add(r.requestedBy.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [activeVisibleRecords]);

  const approverOptions = useMemo(() => {
    const set = new Set<string>();
    activeVisibleRecords.forEach((r) => {
      if (r.approver && r.approver.trim()) set.add(r.approver.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [activeVisibleRecords]);

  // Revalidate active filters whenever Reporting Date, Show All Records, or visibleRecords changes
  useEffect(() => {
    if (statusFilter !== 'ALL' && !activeVisibleRecords.some((r) => r.workflowStatus === statusFilter)) {
      setStatusFilter('ALL');
    }
    if (decisionFilter !== 'ALL' && !activeVisibleRecords.some((r) => r.decision === decisionFilter)) {
      setDecisionFilter('ALL');
    }
    if (categoryFilter !== 'ALL' && !activeVisibleRecords.some((r) => r.category === categoryFilter)) {
      setCategoryFilter('ALL');
    }
    if (priorityFilter !== 'ALL' && !activeVisibleRecords.some((r) => r.priority === priorityFilter)) {
      setPriorityFilter('ALL');
    }
    if (implFilter !== 'ALL' && !activeVisibleRecords.some((r) => r.implementationStatus === implFilter)) {
      setImplFilter('ALL');
    }
    if (requestedByFilter !== 'ALL' && !requestedByOptions.includes(requestedByFilter)) {
      setRequestedByFilter('ALL');
    }
    if (approverFilter !== 'ALL' && !approverOptions.includes(approverFilter)) {
      setApproverFilter('ALL');
    }
    if (
      (originFilter === 'ORIGINAL' && !activeVisibleRecords.some((r) => r.isOriginalBaseline)) ||
      (originFilter === 'NEW' && !activeVisibleRecords.some((r) => !r.isOriginalBaseline))
    ) {
      setOriginFilter('ALL');
    }
  }, [
    reportingDate,
    showAllRecords,
    activeVisibleRecords,
    requestedByOptions,
    approverOptions,
    statusFilter,
    decisionFilter,
    categoryFilter,
    priorityFilter,
    implFilter,
    requestedByFilter,
    approverFilter,
    originFilter,
  ]);

  // Dismiss future-creation notice automatically if Reporting Date catches up or Show All Records is enabled
  useEffect(() => {
    if (
      savedFutureNotice &&
      (showAllRecords || savedFutureNotice.requestDate <= reportingDate)
    ) {
      setSavedFutureNotice(null);
    }
  }, [reportingDate, showAllRecords, savedFutureNotice]);

  // Filter & Sort logic strictly over visibleRecords
  const registerList = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = activeVisibleRecords.filter((cr) => {
      if (statusFilter !== 'ALL' && cr.workflowStatus !== statusFilter) return false;
      if (decisionFilter !== 'ALL' && cr.decision !== decisionFilter) return false;
      if (categoryFilter !== 'ALL' && cr.category !== categoryFilter) return false;
      if (priorityFilter !== 'ALL' && cr.priority !== priorityFilter) return false;
      if (implFilter !== 'ALL' && cr.implementationStatus !== implFilter) return false;
      if (requestedByFilter !== 'ALL' && cr.requestedBy.trim() !== requestedByFilter) return false;
      if (approverFilter !== 'ALL' && cr.approver.trim() !== approverFilter) return false;
      if (originFilter === 'ORIGINAL' && !cr.isOriginalBaseline) return false;
      if (originFilter === 'NEW' && cr.isOriginalBaseline) return false;
      if (q) {
        return (
          cr.id.toLowerCase().includes(q) ||
          cr.title.toLowerCase().includes(q) ||
          cr.description.toLowerCase().includes(q) ||
          cr.requestedBy.toLowerCase().includes(q) ||
          cr.approver.toLowerCase().includes(q) ||
          (cr.impactAssessment?.scope?.description || '').toLowerCase().includes(q) ||
          (cr.impactAssessment?.cost?.description || '').toLowerCase().includes(q) ||
          (cr.impactAssessment?.schedule?.description || '').toLowerCase().includes(q) ||
          (cr.impactAssessment?.quality?.description || '').toLowerCase().includes(q) ||
          (cr.impactAssessment?.security?.description || '').toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortOption === 'date_desc') {
        const cmp = (b.requestDate || '').localeCompare(a.requestDate || '');
        return cmp !== 0 ? cmp : a.id.localeCompare(b.id);
      }
      if (sortOption === 'date_asc') {
        const cmp = (a.requestDate || '').localeCompare(b.requestDate || '');
        return cmp !== 0 ? cmp : a.id.localeCompare(b.id);
      }
      return a.id.localeCompare(b.id, undefined, { numeric: true });
    });
  }, [
    activeVisibleRecords,
    searchQuery,
    statusFilter,
    decisionFilter,
    categoryFilter,
    priorityFilter,
    implFilter,
    requestedByFilter,
    approverFilter,
    originFilter,
    sortOption,
  ]);

  // ==========================================
  // CRUD & GOVERNANCE HANDLERS
  // ==========================================
  const handleSaveChangeRequest = (
    payload: Omit<
      ChangeRequestRecord,
      | 'id'
      | 'isOriginalBaseline'
      | 'history'
      | 'baselineUpdates'
      | 'baselineUpdateConfirmed'
      | 'timeline'
      | 'createdAt'
      | 'updatedAt'
    >,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    const actor = currentUser.name;

    if (existingId) {
      setRecords((prev) =>
        prev.map((cr) => {
          if (cr.id !== existingId) return cr;

          const newEntries: ChangeRequestHistoryEntry[] = [];
          const pushHist = (action: string, field: string, oldVal: string, newVal: string) => {
            if (oldVal !== newVal) {
              newEntries.push({
                id: `H-${cr.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                timestamp: now,
                action,
                field,
                previousValue: oldVal || '—',
                newValue: newVal || '—',
                updatedBy: actor,
              });
            }
          };

          pushHist('Workflow Status Updated', 'workflowStatus', cr.workflowStatus, payload.workflowStatus);
          pushHist('Decision Updated', 'decision', cr.decision, payload.decision);
          pushHist('Implementation Status Updated', 'implementationStatus', cr.implementationStatus, payload.implementationStatus);
          pushHist('Scope Impact Updated', 'impactAssessment.scope', cr.impactAssessment?.scope?.description || '', payload.impactAssessment?.scope?.description || '');
          pushHist('Cost Impact Updated', 'impactAssessment.cost', cr.impactAssessment?.cost?.description || '', payload.impactAssessment?.cost?.description || '');
          pushHist('Schedule Impact Updated', 'impactAssessment.schedule', cr.impactAssessment?.schedule?.description || '', payload.impactAssessment?.schedule?.description || '');
          pushHist('Quality Impact Updated', 'impactAssessment.quality', cr.impactAssessment?.quality?.description || '', payload.impactAssessment?.quality?.description || '');
          pushHist('Security Impact Updated', 'impactAssessment.security', cr.impactAssessment?.security?.description || 'N/A', payload.impactAssessment?.security?.description || 'N/A');
          if (newEntries.length === 0) {
            newEntries.push({
              id: `H-${cr.id}-${Date.now()}`,
              timestamp: now,
              action: 'Record Updated',
              updatedBy: actor,
              notes: 'Updated Change Request details or impact assessment.',
            });
          }

          const updatedTimeline = { ...cr.timeline };
          if (payload.decision !== 'Pending' && payload.decision !== 'Under Review' && payload.approvalDate && !updatedTimeline.decisionDate) {
            updatedTimeline.decisionDate = payload.approvalDate;
            updatedTimeline.decidedBy = payload.approver;
          }
          if ((payload.implementationStatus === 'Implemented' || payload.implementationStatus === 'Verified') && payload.actualImplementationDate && !updatedTimeline.implementationDate) {
            updatedTimeline.implementationDate = payload.actualImplementationDate;
            updatedTimeline.implementedBy = payload.assignedOwner;
          }
          if (payload.implementationStatus === 'Verified' && !updatedTimeline.verificationDate) {
            updatedTimeline.verificationDate = reportingDate;
            updatedTimeline.verifiedBy = actor;
          }
          if (payload.closureDate && !updatedTimeline.closureDate) {
            updatedTimeline.closureDate = payload.closureDate;
            updatedTimeline.closedBy = actor;
          }

          // Note: approving never auto-confirms baseline update!
          const baselineUpdateConfirmed =
            payload.decision === 'Approved' && cr.decision !== 'Approved'
              ? false
              : cr.baselineUpdateConfirmed;

          return {
            ...cr,
            ...payload,
            baselineUpdateConfirmed,
            timeline: updatedTimeline,
            history: [...cr.history, ...newEntries],
            updatedAt: now,
          };
        })
      );
    } else {
      const { id: newId, nextSequence } = getNextChangeRequestId(records, maxSequence);
      setMaxSequence(nextSequence);

      const created: ChangeRequestRecord = {
        ...payload,
        id: newId,
        isOriginalBaseline: false,
        baselineUpdateConfirmed: false,
        baselineUpdates: [],
        timeline: {
          submittedDate: payload.requestDate,
          submittedBy: payload.requestedBy,
          decisionDate:
            payload.decision !== 'Pending' && payload.decision !== 'Under Review'
              ? payload.approvalDate || undefined
              : undefined,
          decidedBy:
            payload.decision !== 'Pending' && payload.decision !== 'Under Review'
              ? payload.approver
              : undefined,
          implementationDate: payload.actualImplementationDate || undefined,
          implementedBy: payload.actualImplementationDate ? payload.assignedOwner : undefined,
          closureDate: payload.closureDate || undefined,
        },
        history: [
          {
            id: `H-${newId}-1`,
            timestamp: now,
            action: 'Change Request Submitted',
            newValue: payload.workflowStatus,
            updatedBy: actor,
            notes: payload.description,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      setRecords((prev) => [...prev, created]);

      if (!showAllRecords && payload.requestDate && payload.requestDate > reportingDate) {
        setSavedFutureNotice({
          id: newId,
          title: payload.title,
          requestDate: payload.requestDate,
        });
      } else {
        setSavedFutureNotice(null);
      }
    }
  };

  const handleAdvanceWorkflowStage = (id: string, nextStage: ChangeWorkflowStatus) => {
    const now = new Date().toISOString();
    const actor = currentUser.name;

    setRecords((prev) =>
      prev.map((cr) => {
        if (cr.id !== id || cr.workflowStatus === nextStage) return cr;
        const nextTimeline = { ...cr.timeline };
        if (nextStage === 'Impact Assessment' && !nextTimeline.impactAssessmentDate) {
          nextTimeline.impactAssessmentDate = reportingDate;
          nextTimeline.impactAssessedBy = actor;
        }
        if (nextStage === 'Under Review' && !nextTimeline.reviewDate) {
          nextTimeline.reviewDate = reportingDate;
          nextTimeline.reviewedBy = actor;
        }
        if (nextStage === 'Verification' && !nextTimeline.verificationDate) {
          nextTimeline.verificationDate = reportingDate;
          nextTimeline.verifiedBy = actor;
        }
        if (nextStage === 'Closed' && !nextTimeline.closureDate) {
          nextTimeline.closureDate = reportingDate;
          nextTimeline.closedBy = actor;
        }

        const entry: ChangeRequestHistoryEntry = {
          id: `H-${cr.id}-${Date.now()}`,
          timestamp: now,
          action: 'Workflow Stage Changed',
          field: 'workflowStatus',
          previousValue: cr.workflowStatus,
          newValue: nextStage,
          updatedBy: actor,
        };

        return {
          ...cr,
          workflowStatus: nextStage,
          closureDate: nextStage === 'Closed' ? cr.closureDate || reportingDate : cr.closureDate,
          timeline: nextTimeline,
          history: [...cr.history, entry],
          updatedAt: now,
        };
      })
    );
  };

  const handleConfirmBaselineUpdate = (
    id: string,
    affectedModules: string[],
    summary: string,
    alsoSyncScopeLog: boolean
  ) => {
    const now = new Date().toISOString();
    const actor = currentUser.name;
    const targetCr = records.find((r) => r.id === id);

    setRecords((prev) =>
      prev.map((cr) => {
        if (cr.id !== id) return cr;
        const updateRec: BaselineUpdateRecord = {
          id: `BU-${cr.id}-${Date.now()}`,
          updatedAt: now,
          updatedBy: actor,
          affectedModules,
          summary,
        };
        const histEntry: ChangeRequestHistoryEntry = {
          id: `H-${cr.id}-${Date.now()}`,
          timestamp: now,
          action: 'Baseline Update Confirmed',
          field: 'baselineUpdateConfirmed',
          previousValue: cr.baselineUpdateConfirmed ? 'Confirmed' : 'Unconfirmed',
          newValue: `Confirmed (${affectedModules.join(', ')})`,
          updatedBy: actor,
          notes: summary,
        };
        return {
          ...cr,
          baselineUpdateConfirmed: true,
          baselineUpdates: [...cr.baselineUpdates, updateRec],
          relatedPlanUpdated: summary,
          datePlanUpdatedDisplay: `${reportingDate} – ${summary}`,
          timeline: {
            ...cr.timeline,
            baselineUpdateDate: reportingDate,
            baselineUpdatedBy: actor,
          },
          history: [...cr.history, histEntry],
          updatedAt: now,
        };
      })
    );

    if (alsoSyncScopeLog && targetCr) {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.SCOPE_CR_LOG);
        const existing = raw ? JSON.parse(raw) : [];
        if (Array.isArray(existing)) {
          const alreadySynced = existing.some((item: any) => item.id === targetCr.id);
          if (!alreadySynced) {
            existing.push({
              id: targetCr.id,
              title: targetCr.title,
              description: targetCr.description,
              reason: targetCr.reason,
              requestedBy: targetCr.requestedBy,
              submissionDate: targetCr.requestDate,
              impactOnScope: targetCr.impactAssessment.scope.description || 'See Change Request Register',
              impactOnSchedule: targetCr.impactAssessment.schedule.description || 'See Change Request Register',
              impactOnBudget: targetCr.impactAssessment.cost.description || 'See Change Request Register',
              status: 'Approved',
              comments: summary,
              appliedToBaseline: true,
              appliedAt: now,
            });
            localStorage.setItem(STORAGE_KEYS.SCOPE_CR_LOG, JSON.stringify(existing));
          }
        }
      } catch {
        // non-fatal localStorage sync
      }
    }
  };

  const handleAddComment = (id: string, comment: string) => {
    const now = new Date().toISOString();
    const actor = currentUser.name;
    setRecords((prev) =>
      prev.map((cr) => {
        if (cr.id !== id) return cr;
        const entry: ChangeRequestHistoryEntry = {
          id: `H-${cr.id}-${Date.now()}`,
          timestamp: now,
          action: 'Review Comment Added',
          updatedBy: actor,
          notes: comment,
        };
        return {
          ...cr,
          history: [...cr.history, entry],
          updatedAt: now,
        };
      })
    );
  };

  const handleRequestArchiveToggle = (record: ChangeRequestRecord) => {
    const isRestoring = Boolean(record.isArchived);
    setConfirmState({
      isOpen: true,
      title: isRestoring
        ? `Restore Change Request (${record.id})`
        : `Archive (Soft Delete) Change Request (${record.id})`,
      message: isRestoring
        ? `Restore "${record.title}" back into the active Change Request Register?`
        : `Archive "${record.title}"? Its ID (${record.id}) and audit history remain preserved and will never be reused.`,
      confirmLabel: isRestoring ? 'Restore Record' : 'Archive Record',
      variant: isRestoring ? 'warning' : 'danger',
      onConfirm: () => {
        const now = new Date().toISOString();
        const actor = currentUser.name;
        setRecords((prev) =>
          prev.map((cr) => {
            if (cr.id !== record.id) return cr;
            return {
              ...cr,
              isArchived: !isRestoring,
              archivedAt: !isRestoring ? now : undefined,
              archivedBy: !isRestoring ? actor : undefined,
              history: [
                ...cr.history,
                {
                  id: `H-${cr.id}-${Date.now()}`,
                  timestamp: now,
                  action: isRestoring ? 'Record Restored' : 'Record Archived (Soft Delete)',
                  updatedBy: actor,
                },
              ],
              updatedAt: now,
            };
          })
        );
        setConfirmState((s) => ({ ...s, isOpen: false }));
      },
    });
  };

  const handleRequestRestoreBaseline = () => {
    setConfirmState({
      isOpen: true,
      title: 'Restore Original 14 Change Requests Baseline',
      message:
        'This restores CR-01 through CR-14 to their original MASAR Change Control Register state. Newly created Change Requests (CR-15+) will remain preserved.',
      confirmLabel: 'Restore CR-01 to CR-14',
      variant: 'warning',
      onConfirm: () => {
        setRecords((prev) => {
          const customOnes = prev.filter((r) => !r.isOriginalBaseline);
          return [...INITIAL_CHANGE_REQUESTS, ...customOnes];
        });
        setConfirmState((s) => ({ ...s, isOpen: false }));
      },
    });
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'ALL' ||
    decisionFilter !== 'ALL' ||
    categoryFilter !== 'ALL' ||
    priorityFilter !== 'ALL' ||
    implFilter !== 'ALL' ||
    requestedByFilter !== 'ALL' ||
    approverFilter !== 'ALL' ||
    originFilter !== 'ALL';

  const renderRegisterRows = (rows: ChangeRequestRecord[]) =>
    rows.map((cr) => (
      <tr
        key={cr.id}
        className={`hover:bg-[#F4F6F9] transition-colors align-top ${
          cr.isArchived ? 'opacity-60' : ''
        }`}
      >
        <td className="py-3 px-3 whitespace-nowrap">
          <button
            type="button"
            onClick={() => setViewingRecordId(cr.id)}
            className="font-mono font-bold text-[#102653] hover:text-[#D99A24] hover:underline cursor-pointer"
          >
            {cr.id}
          </button>
          <div className="mt-1">
            <span
              className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${
                cr.isOriginalBaseline
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                  : 'bg-cyan-50 text-cyan-700 border border-cyan-200'
              }`}
            >
              {cr.isOriginalBaseline ? 'Baseline' : 'New'}
            </span>
          </div>
        </td>

        <td className="py-3 px-3 min-w-[210px] max-w-[270px]">
          <button
            type="button"
            onClick={() => setViewingRecordId(cr.id)}
            className="text-left font-semibold text-[#102653] hover:text-[#D99A24] transition-colors cursor-pointer"
          >
            {cr.title}
          </button>
          <div className="text-[11px] text-[#64748B] mt-0.5 line-clamp-2">{cr.description}</div>
          {cr.decision === 'Approved' && !cr.baselineUpdateConfirmed && (
            <div className="mt-1 inline-flex items-center gap-1 text-[10px] text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
              <ShieldAlert className="w-3 h-3" />
              <span>Confirm baseline update</span>
            </div>
          )}
        </td>

        <td className="py-3 px-3 min-w-[290px] max-w-[360px]">
          <dl className="space-y-1 text-[11px] leading-snug">
            <div>
              <dt className="inline font-semibold text-[#102653]">Scope Impact: </dt>
              <dd className="inline text-[#243247]">
                {cr.impactAssessment?.scope?.description?.trim() || '—'}
              </dd>
            </div>
            <div>
              <dt className="inline font-semibold text-[#102653]">Cost Impact: </dt>
              <dd className="inline text-[#243247] tabular-nums">
                {cr.impactAssessment?.cost?.description?.trim() || '—'}
              </dd>
            </div>
            <div>
              <dt className="inline font-semibold text-[#102653]">Schedule Impact: </dt>
              <dd className="inline text-[#243247] tabular-nums">
                {cr.impactAssessment?.schedule?.description?.trim() || '—'}
              </dd>
            </div>
            <div>
              <dt className="inline font-semibold text-[#102653]">Quality Impact: </dt>
              <dd className="inline text-[#243247]">
                {cr.impactAssessment?.quality?.description?.trim() || '—'}
              </dd>
            </div>
            <div>
              <dt className="inline font-semibold text-[#102653]">Security Impact: </dt>
              <dd
                className={`inline ${
                  (cr.impactAssessment?.security?.description?.trim() || 'N/A') === 'N/A'
                    ? 'text-[#64748B] font-mono'
                    : 'text-[#243247]'
                }`}
              >
                {cr.impactAssessment?.security?.description?.trim() || 'N/A'}
              </dd>
            </div>
          </dl>
        </td>

        <td className="py-3 px-3 min-w-[130px] text-[#243247]">{cr.requestedBy}</td>
        <td className="py-3 px-3 whitespace-nowrap font-mono text-[#243247]">
          <div>{cr.requestDate}</div>
          {showAllRecords && cr.requestDate > reportingDate && (
            <span className="inline-block mt-1 text-[9px] font-sans font-semibold px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
              Future (&gt; {reportingDate})
            </span>
          )}
        </td>
        <td className="py-3 px-3 whitespace-nowrap text-[#243247] font-medium">{cr.category}</td>
        <td className="py-3 px-3 whitespace-nowrap">
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${PRIORITY_BADGE_STYLES[cr.priority]}`}
          >
            {cr.priority}
          </span>
        </td>
        <td className="py-3 px-3 whitespace-nowrap">
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${WORKFLOW_BADGE_STYLES[cr.workflowStatus]}`}
          >
            {cr.workflowStatus}
          </span>
        </td>
        <td className="py-3 px-3 whitespace-nowrap">
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${DECISION_BADGE_STYLES[cr.decision]}`}
          >
            {cr.decision === 'Pending' ? 'Pending Approval' : cr.decision}
          </span>
        </td>
        <td className="py-3 px-3 min-w-[150px] text-[#243247]">{cr.approver || '—'}</td>
        <td className="py-3 px-3 whitespace-nowrap">
          <span
            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${IMPL_BADGE_STYLES[cr.implementationStatus]}`}
          >
            {cr.implementationStatus}
          </span>
        </td>
        <td className="py-3 px-3 min-w-[190px] text-[#64748B]">
          {cr.datePlanUpdatedDisplay || cr.relatedPlanUpdated || '—'}
        </td>
        <td className="py-3 px-3 whitespace-nowrap text-right">
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={() => setViewingRecordId(cr.id)}
              title="View Details, Timeline & History"
              className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                const raw = records.find((r) => r.id === cr.id) || cr;
                setRecordToEdit(raw);
                setIsFormOpen(true);
              }}
              title="Edit Change Request"
              className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-amber-50 text-[#B07A14] border border-[#E2E8F0] cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                const raw = records.find((r) => r.id === cr.id) || cr;
                handleRequestArchiveToggle(raw);
              }}
              title={cr.isArchived ? 'Restore Record' : 'Archive (Soft Delete)'}
              className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-rose-50 text-rose-700 border border-[#E2E8F0] cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
            </button>
          </div>
        </td>
      </tr>
    ));

  return (
    <div className="space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <GitPullRequest className="w-5 h-5 text-[#D99A24]" />
              Change Requests
            </h2>
            <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
              MASAR Change Control Register
            </span>
            <span className="text-xs bg-indigo-50 text-indigo-700 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-indigo-200">
              {visibleRecords.filter((r) => !r.isArchived && r.isOriginalBaseline).length} Original •{' '}
              {visibleRecords.filter((r) => !r.isArchived && !r.isOriginalBaseline).length} Added
            </span>
          </div>
          <div className="text-xs text-[#64748B] mt-1.5">
            Next Auto-Generated ID: <span className="font-mono font-semibold text-[#102653]">{nextIdPreview.id}</span>
            {unconfirmedApprovedCount > 0 && (
              <span className="ml-3 text-[#B07A14] font-semibold">
                • {unconfirmedApprovedCount} approved change{unconfirmedApprovedCount === 1 ? '' : 's'} awaiting PM baseline confirmation
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRequestRestoreBaseline}
            className="px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#D99A24]" />
            <span>Restore Original 14 CRs</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRecordToEdit(null);
              setIsFormOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold text-xs shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <span>+ Add Change Request</span>
          </button>
        </div>
      </div>

      {/* Global Reporting Date Status & Administrative Override Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 bg-[#EAF0F7] border border-[#CBD5E1] rounded-xl px-3 py-1.5">
              <Clock className="w-4 h-4 text-[#D99A24] shrink-0" />
              <span className="text-xs font-semibold text-[#243247]">
                Active Reporting Date:
              </span>
              <span className="text-xs font-mono font-bold text-[#102653]">
                {reportingDate}
              </span>
              {isSimulating && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  Simulated (Today: {actualToday})
                </span>
              )}
            </div>

            {!showAllRecords ? (
              <span className="text-xs text-[#64748B]">
                Historical snapshot showing cumulative Change Requests and statuses as of{' '}
                <span className="font-mono font-semibold text-[#102653]">{reportingDate}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200">
                <AlertTriangle className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                <span>All Records – Includes Future Change Requests</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowAllRecords((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 cursor-pointer transition-colors ${
              showAllRecords
                ? 'bg-indigo-50 text-indigo-700 border-indigo-300 hover:bg-indigo-100'
                : 'bg-[#F4F6F9] text-[#243247] border-[#E2E8F0] hover:bg-[#EAF0F7]'
            }`}
          >
            {showAllRecords ? (
              <EyeOff className="w-3.5 h-3.5 text-indigo-600" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-[#64748B]" />
            )}
            <span>Show All Records</span>
          </button>
        </div>

        {/* Date-Based Reporting Insights Strip (derived strictly from visibleRecords) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-2 border-t border-[#E2E8F0] text-[11px]">
          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
            <span className="text-[#64748B] block text-[10px]">Submitted to Date</span>
            <strong className="font-mono text-[#102653] text-sm">{dateInsights.submittedByDate.length}</strong>
          </div>
          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
            <span className="text-[#64748B] block text-[10px]">Awaiting Review</span>
            <strong className="font-mono text-[#B07A14] text-sm">{dateInsights.awaitingReview.length}</strong>
          </div>
          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
            <span className="text-[#64748B] block text-[10px]">Awaiting Approval</span>
            <strong className="font-mono text-[#B07A14] text-sm">{dateInsights.awaitingApproval.length}</strong>
          </div>
          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
            <span className="text-[#64748B] block text-[10px]">Approved Not Impl.</span>
            <strong className="font-mono text-orange-700 text-sm">{dateInsights.approvedNotImplemented.length}</strong>
          </div>
          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
            <span className="text-[#64748B] block text-[10px]">Scheduled Impl.</span>
            <strong className="font-mono text-blue-700 text-sm">{dateInsights.upcomingImplementations.length}</strong>
          </div>
          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
            <span className="text-[#64748B] block text-[10px]">Overdue Impl.</span>
            <strong className={`font-mono text-sm ${dateInsights.overdueImplementations.length > 0 ? 'text-rose-600' : 'text-[#64748B]'}`}>
              {dateInsights.overdueImplementations.length}
            </strong>
          </div>
          <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5">
            <span className="text-[#64748B] block text-[10px]">Impl. Not Verified</span>
            <strong className="font-mono text-teal-700 text-sm">{dateInsights.implementedNotVerified.length}</strong>
          </div>
        </div>
      </div>

      {/* Feedback Banner when a newly saved CR has a future Request Date */}
      {savedFutureNotice && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-start justify-between gap-3 text-xs text-[#243247]">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#D99A24] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-800">
                {savedFutureNotice.id} saved with future Request Date ({savedFutureNotice.requestDate}).
              </span>{' '}
              It is stored in the register and will appear automatically when the selected Reporting Date reaches{' '}
              <span className="font-mono font-semibold text-[#102653]">{savedFutureNotice.requestDate}</span> or later (currently{' '}
              <span className="font-mono font-semibold text-[#102653]">{reportingDate}</span>).
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSavedFutureNotice(null)}
            className="p-1 rounded-lg hover:bg-amber-100 text-amber-800 cursor-pointer shrink-0"
            title="Dismiss notice"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 8 Dynamic Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {[
          { label: 'Total Change Requests', value: summaryMetrics.total, color: 'text-[#102653]' },
          { label: 'Pending Requests', value: summaryMetrics.pending, color: 'text-[#64748B]' },
          { label: 'Under Review', value: summaryMetrics.underReview, color: 'text-[#B07A14]' },
          { label: 'Approved', value: summaryMetrics.approved, color: 'text-emerald-700' },
          { label: 'Rejected', value: summaryMetrics.rejected, color: 'text-rose-600' },
          { label: 'Deferred', value: summaryMetrics.deferred, color: 'text-orange-700' },
          { label: 'Implemented', value: summaryMetrics.implemented, color: 'text-teal-700' },
          { label: 'Awaiting Implementation', value: summaryMetrics.awaitingImplementation, color: 'text-blue-700' },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 shadow-sm"
          >
            <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-medium leading-tight">
              {card.label}
            </span>
            <div className={`text-2xl font-black font-mono mt-1.5 ${card.color}`}>
              {card.value}
            </div>
          </div>
        ))}
      </div>

      {/* Sub-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E2E8F0] rounded-2xl p-3 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveSubTab('register')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeSubTab === 'register'
                ? 'bg-[#102653] text-white font-bold shadow-sm'
                : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
            }`}
          >
            <Table2 className="w-3.5 h-3.5" />
            <span>Change Request Register ({summaryMetrics.total})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('analytics')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
              activeSubTab === 'analytics'
                ? 'bg-[#102653] text-white font-bold shadow-sm'
                : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Change Request Analytics</span>
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs text-[#243247] cursor-pointer px-2">
          <input
            type="checkbox"
            checked={prefs.showArchived}
            onChange={(e) => setPrefs((p) => ({ ...p, showArchived: e.target.checked }))}
            className="rounded border-[#CBD5E1] bg-white text-[#D99A24]"
          />
          <span>Show Archived Records ({visibleRecords.filter((r) => r.isArchived).length})</span>
        </label>
      </div>

      {/* ================================================================= */}
      {/* SUB-TAB 1: CHANGE REQUEST REGISTER                                */}
      {/* ================================================================= */}
      {activeSubTab === 'register' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
              <div className="lg:col-span-2 relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ID, title, description, or requester..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl pl-9 pr-3 py-2 text-xs text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ChangeWorkflowStatus)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Workflow Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Under Review">Under Review</option>
                <option value="Impact Assessment">Impact Assessment</option>
                <option value="Decision">Decision</option>
                <option value="Implementation">Implementation</option>
                <option value="Verification">Verification</option>
                <option value="Closed">Closed</option>
                <option value="Rejected">Rejected</option>
                <option value="Deferred">Deferred</option>
                <option value="Cancelled">Cancelled</option>
              </select>

              <select
                value={decisionFilter}
                onChange={(e) => setDecisionFilter(e.target.value as 'ALL' | ChangeDecision)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Decisions</option>
                <option value="Pending">Pending Approval</option>
                <option value="Under Review">Under Review</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Deferred">Deferred</option>
              </select>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | ChangeCategory)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Categories</option>
                <option value="Scope">Scope</option>
                <option value="Cost">Cost</option>
                <option value="Schedule">Schedule</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as 'ALL' | ChangePriority)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Priorities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>

              <select
                value={implFilter}
                onChange={(e) => setImplFilter(e.target.value as 'ALL' | ImplementationStatus)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Implementations</option>
                <option value="Not Started">Not Started</option>
                <option value="Planned">Planned</option>
                <option value="In Progress">In Progress</option>
                <option value="Implemented">Implemented</option>
                <option value="Verified">Verified</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <select
                value={requestedByFilter}
                onChange={(e) => setRequestedByFilter(e.target.value)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Requesters</option>
                {requestedByOptions.map((req) => (
                  <option key={req} value={req}>
                    {req}
                  </option>
                ))}
              </select>

              <select
                value={approverFilter}
                onChange={(e) => setApproverFilter(e.target.value)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Approvers</option>
                {approverOptions.map((app) => (
                  <option key={app} value={app}>
                    {app}
                  </option>
                ))}
              </select>

              <select
                value={originFilter}
                onChange={(e) => setOriginFilter(e.target.value as 'ALL' | 'ORIGINAL' | 'NEW')}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Origins (Baseline + New)</option>
                <option value="ORIGINAL">Original Imported (CR-01–CR-14)</option>
                <option value="NEW">Dashboard Created (CR-15+)</option>
              </select>

              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                <select
                  value={sortOption}
                  onChange={(e) =>
                    setSortOption(e.target.value as 'id_asc' | 'date_desc' | 'date_asc')
                  }
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
                >
                  <option value="id_asc">Sort by ID (CR-01 → CR-14+)</option>
                  <option value="date_desc">Sort by Request Date (Newest)</option>
                  <option value="date_asc">Sort by Request Date (Oldest)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('ALL');
                      setDecisionFilter('ALL');
                      setCategoryFilter('ALL');
                      setPriorityFilter('ALL');
                      setImplFilter('ALL');
                      setRequestedByFilter('ALL');
                      setApproverFilter('ALL');
                      setOriginFilter('ALL');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#EAF0F7] hover:bg-[#DCE6F3] text-[#102653] font-semibold border border-[#CBD5E1] cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              <span className="font-mono text-[#64748B]">
                Showing {registerList.length} of {activeVisibleRecords.length} visible change requests
              </span>
            </div>
          </div>

          {/* Primary Register Table */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
            <div className="px-4 py-2.5 bg-[#EAF0F7] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#102653]">
                {showAllRecords
                  ? 'All Records – Includes Future Change Requests'
                  : `Change Requests Submitted on or before ${reportingDate}`}
              </span>
              <span className="font-mono font-semibold text-[#64748B]">{registerList.length} records</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EAF0F7] border-b border-[#CBD5E1] text-[11px] font-bold uppercase tracking-wider text-[#102653]">
                    <th className="py-3.5 px-3 whitespace-nowrap">CR ID</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Title</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Impact Assessment</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Requested By</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Request Date</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Category</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Priority</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Status</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Decision</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Approver</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Implementation</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Date / Plan Updated</th>
                    <th className="py-3.5 px-3 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-xs">
                  {registerList.length === 0 ? (
                    <tr>
                      <td colSpan={13} className="py-10 text-center text-[#64748B]">
                        {activeVisibleRecords.length === 0 ? (
                          <div className="space-y-1.5">
                            <div className="font-semibold text-[#102653]">
                              No Change Requests have been submitted on or before {reportingDate}.
                            </div>
                            {futureRequests.length > 0 && (
                              <div className="text-[11px] text-[#64748B]">
                                {futureRequests.length} Change Request
                                {futureRequests.length === 1 ? '' : 's'} exist after{' '}
                                <span className="font-mono">{reportingDate}</span> (earliest:{' '}
                                <span className="font-mono font-semibold text-[#102653]">
                                  {[...futureRequests]
                                    .sort((a, b) => a.requestDate.localeCompare(b.requestDate))[0]
                                    .requestDate}
                                </span>
                                ). Update the global Reporting Date in the header to view later milestones.
                              </div>
                            )}
                          </div>
                        ) : (
                          'No Change Requests match the active search or filter criteria.'
                        )}
                      </td>
                    </tr>
                  ) : (
                    renderRegisterRows(registerList)
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* SUB-TAB 2: CHANGE REQUEST ANALYTICS                               */}
      {/* ================================================================= */}
      {activeSubTab === 'analytics' && (
        <div className="space-y-4">
          {/* Top Metric Insights */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
              <span className="text-[10px] uppercase text-[#64748B] font-semibold block">
                Affecting Scope
              </span>
              <div className="text-2xl font-black font-mono text-indigo-700 mt-1">
                {analyticsData.affectingScope}
              </div>
              <span className="text-[10px] text-[#64748B]">Non-zero scope impact</span>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
              <span className="text-[10px] uppercase text-[#64748B] font-semibold block">
                Affecting Schedule
              </span>
              <div className="text-2xl font-black font-mono text-[#B07A14] mt-1">
                {analyticsData.affectingSchedule}
              </div>
              <span className="text-[10px] text-[#64748B]">Non-zero time impact</span>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
              <span className="text-[10px] uppercase text-[#64748B] font-semibold block">
                Affecting Budget
              </span>
              <div className="text-2xl font-black font-mono text-rose-600 mt-1">
                {analyticsData.affectingBudget}
              </div>
              <span className="text-[10px] text-[#64748B]">Non-zero cost impact</span>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
              <span className="text-[10px] uppercase text-[#64748B] font-semibold block">
                Affecting Quality
              </span>
              <div className="text-2xl font-black font-mono text-emerald-700 mt-1">
                {analyticsData.affectingQuality}
              </div>
              <span className="text-[10px] text-[#64748B]">Non-zero quality impact</span>
            </div>
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm">
              <span className="text-[10px] uppercase text-[#64748B] font-semibold block">
                Avg Review Lead Time
              </span>
              <div className="text-2xl font-black font-mono text-[#102653] mt-1">
                {analyticsData.averageReviewDays !== null
                  ? `${analyticsData.averageReviewDays}d`
                  : 'N/A'}
              </div>
              <span className="text-[10px] text-[#64748B]">
                From {analyticsData.eligibleReviewCount} dated decisions
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Decision Breakdown */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3 shadow-sm">
              <h3 className="text-sm font-bold text-[#102653]">
                Approved vs Rejected vs Deferred
              </h3>
              <div className="space-y-2.5">
                {analyticsData.byDecision.map((d) => {
                  const pct = summaryMetrics.total > 0 ? Math.round((d.count / summaryMetrics.total) * 100) : 0;
                  const barColor =
                    d.label === 'Approved'
                      ? 'bg-emerald-500'
                      : d.label === 'Rejected'
                        ? 'bg-rose-500'
                        : d.label === 'Deferred'
                          ? 'bg-orange-400'
                          : 'bg-[#D99A24]';
                  return (
                    <div key={d.label} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#243247] font-medium">{d.label}</span>
                        <span className="font-mono text-[#64748B]">
                          {d.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                        <div className={`h-full ${barColor}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Category Breakdown */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3 shadow-sm">
              <h3 className="text-sm font-bold text-[#102653]">Change Requests by Category</h3>
              <div className="space-y-2.5">
                {analyticsData.byCategory.map((c) => {
                  const pct = summaryMetrics.total > 0 ? Math.round((c.count / summaryMetrics.total) * 100) : 0;
                  return (
                    <div key={c.label} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="text-[#243247] font-medium">{c.label}</span>
                        <span className="font-mono font-semibold text-[#102653]">
                          {c.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                        <div className="h-full bg-[#D99A24]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Workflow Status & Implementation */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4 shadow-sm">
              <h3 className="text-sm font-bold text-[#102653]">
                By Workflow Status & Implementation
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <span className="text-[#64748B] block">Implemented / Verified</span>
                  <div className="text-xl font-black font-mono text-emerald-700 mt-1">
                    {analyticsData.implementedCount}
                  </div>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <span className="text-[#64748B] block">Not Implemented</span>
                  <div className="text-xl font-black font-mono text-[#102653] mt-1">
                    {analyticsData.notImplementedCount}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {analyticsData.byStatus.map((s) => (
                  <div
                    key={s.label}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${WORKFLOW_BADGE_STYLES[s.label]}`}
                  >
                    <span>{s.label}</span>
                    <span className="font-mono font-bold">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Submitted by Month (2027) */}
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3 shadow-sm">
              <h3 className="text-sm font-bold text-[#102653]">
                Change Requests Submitted by Month (2027)
              </h3>
              <div className="h-44 flex items-end gap-2 pt-4">
                {analyticsData.byMonth2027.map((m) => {
                  const maxVal = Math.max(
                    1,
                    ...analyticsData.byMonth2027.map((x) => x.count)
                  );
                  const heightPct = Math.round((m.count / maxVal) * 100);
                  return (
                    <div key={m.month} className="flex-1 flex flex-col items-center gap-1.5">
                      <span className="text-[10px] font-mono font-semibold text-[#102653]">
                        {m.count > 0 ? m.count : ''}
                      </span>
                      <div className="w-full h-28 bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg flex items-end overflow-hidden p-0.5">
                        <div
                          className={`w-full rounded ${
                            m.count > 0 ? 'bg-[#D99A24]' : 'bg-transparent'
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-[#64748B]">
                        {m.shortLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* MODALS                                                            */}
      {/* ================================================================= */}
      <ChangeRequestFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        recordToEdit={recordToEdit}
        nextGeneratedId={nextIdPreview.id}
        defaultDate={reportingDate}
        currentUserName={currentUser.name}
        teamMembers={teamMembers}
        tasks={tasks}
        milestones={milestones}
        risks={risks}
        onSave={handleSaveChangeRequest}
      />

      <ChangeRequestDetailModal
        record={viewingRecord}
        currentUserName={currentUser.name}
        reportingDate={reportingDate}
        isHistoricalSnapshot={!showAllRecords}
        onClose={() => setViewingRecordId(null)}
        onEdit={(rec) => {
          const raw = records.find((r) => r.id === rec.id) || rec;
          setRecordToEdit(raw);
          setIsFormOpen(true);
        }}
        onAdvanceStage={handleAdvanceWorkflowStage}
        onConfirmBaselineUpdate={handleConfirmBaselineUpdate}
        onAddComment={handleAddComment}
        onArchiveToggle={(rec) => {
          const raw = records.find((r) => r.id === rec.id) || rec;
          handleRequestArchiveToggle(raw);
        }}
        onNavigateModule={onNavigate}
      />

      <ChangeConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        variant={confirmState.variant}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, isOpen: false }))}
      />
    </div>
  );
};
