import {
  Task,
  Milestone,
  MilestoneId,
  TeamMember,
  RiskItem,
  TimeBasedTaskStatus,
  TimeBasedTaskMetrics,
  DynamicMilestoneProgress,
  MemberAccountability,
  MemberWorkloadState,
  DynamicWbsNodeProgress,
  WbsActivityStatus,
  RiskScheduleMonitoring,
} from '../types';
import { OFFICIAL_WBS_DATA } from '../data/officialWbs';

export interface TaskClassificationResult {
  classification: TimeBasedTaskStatus;
  hasRecordedProgress: boolean;
  recordedProgress: number | null;
  effectiveProgress: number | null;
  isProgressNotUpdatedPastDue: boolean;
  historicalNoUpdateRecorded: boolean;
  isUpcoming: boolean;
  isDueToday: boolean;
  isHistoricalRecord: boolean;
  isHistoricalUnavailable: boolean;
  lastUpdatedDate?: string;
  lastUpdatedBy?: string;
  lastUpdateNote?: string;
  statusBadgeColor: string;
  reason: string;
}

/**
 * Returns the device's local calendar date formatted as YYYY-MM-DD.
 */
export function getDeviceTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Official mapping between MASAR WBS Work Packages (1.1 – 1.9 & Sub-Packages)
 * and the 39 official schedule activities (T01 – T39).
 */
export const WBS_SUBPACKAGE_TASK_MAP: Record<string, string[]> = {
  // 1.1 Project Management
  '1.1.1': ['T01', 'T02'],
  '1.1.2': ['T06'],
  '1.1.3': ['T08', 'T09'],
  '1.1.4': ['T07'],

  // 1.2 Research & Requirements
  '1.2.1': ['T03'],
  '1.2.2': ['T05'],
  '1.2.3': ['T10', 'T12'],

  // 1.3 Procurement & Partnerships
  '1.3.1': ['T04', 'T13', 'T23'],
  '1.3.2': ['T04', 'T13', 'T23'],
  '1.3.3': ['T04', 'T13', 'T23'],
  '1.3.4': ['T14'],

  // 1.4 Platform Development
  '1.4.1': ['T15'],
  '1.4.2': ['T16', 'T20'],
  '1.4.3': ['T17'],
  '1.4.4': ['T18'],

  // 1.5 Cybersecurity Implementation
  '1.5.1': ['T11'],
  '1.5.2': ['T19'],
  '1.5.3': ['T11', 'T19'],

  // 1.6 Platform Integration
  '1.6.1': ['T21'],
  '1.6.2': ['T21'],
  '1.6.3': ['T21', 'T24'],
  '1.6.4': ['T22'],

  // 1.7 Testing & Quality Assurance
  '1.7.1': ['T25'],
  '1.7.2': ['T26'],
  '1.7.3': ['T27'],
  '1.7.4': ['T28', 'T29'],

  // 1.8 Training & Pilot Implementation
  '1.8.1': ['T30'],
  '1.8.2': ['T30'],
  '1.8.3': ['T31', 'T32', 'T33'],
  '1.8.4': ['T34', 'T35', 'T36'],

  // 1.9 Project Closure
  '1.9.1': ['T37'],
  '1.9.2': ['T38'],
  '1.9.3': ['T39'],
};

/**
 * Schedule-linked risk dependencies for dynamic date-based risk monitoring indicators.
 * Does NOT alter approved probability, impact, score, level, or response strategies.
 */
export const RISK_SCHEDULE_LINKS: Record<
  string,
  { taskIds: string[]; milestones: MilestoneId[]; monitorOverload?: boolean }
> = {
  R1: { taskIds: ['T01', 'T30', 'T31'], milestones: ['M1', 'M5', 'M6'] },
  R2: { taskIds: ['T04', 'T13', 'T23'], milestones: ['M1', 'M2', 'M4'] },
  R3: { taskIds: ['T05', 'T06'], milestones: ['M1'] },
  R4: { taskIds: ['T15', 'T16', 'T17', 'T18', 'T19', 'T20'], milestones: ['M3'] },
  R5: { taskIds: ['T21', 'T22', 'T24'], milestones: ['M4'] },
  R6: { taskIds: ['T11', 'T19', 'T26'], milestones: ['M2', 'M3', 'M5'] },
  R7: { taskIds: ['T11', 'T19', 'T26'], milestones: ['M2', 'M3', 'M5'] },
  R8: { taskIds: ['T14', 'T17', 'T18', 'T22'], milestones: ['M2', 'M3', 'M4'] },
  R9: { taskIds: ['T31', 'T32', 'T34'], milestones: ['M6', 'M7'] },
  R10: { taskIds: ['T25', 'T27', 'T28', 'T29'], milestones: ['M5'] },
  R11: { taskIds: ['T08', 'T09', 'T14'], milestones: ['M2'] },
  R12: { taskIds: [], milestones: [], monitorOverload: true },
  R13: { taskIds: ['T13', 'T23', 'T33'], milestones: ['M2', 'M4', 'M7'] },
  R14: { taskIds: ['T04', 'T23', 'T33'], milestones: ['M1', 'M4', 'M7'] },
  R15: { taskIds: ['T14', 'T22', 'T26'], milestones: ['M2', 'M4', 'M5'] },
  R16: { taskIds: ['T14', 'T15'], milestones: ['M2', 'M3'] },
  R17: { taskIds: ['T23', 'T33'], milestones: ['M4', 'M7'] },
  R18: { taskIds: ['T17', 'T18', 'T25', 'T28'], milestones: ['M3', 'M5'] },
  R19: { taskIds: ['T10', 'T12', 'T27', 'T28'], milestones: ['M2', 'M5'] },
  R20: { taskIds: ['T30', 'T31', 'T32'], milestones: ['M5', 'M6', 'M7'] },
  R21: { taskIds: ['T18', 'T23', 'T33'], milestones: ['M3', 'M4', 'M7'] },
};

/**
 * Finds the most recent recorded progress snapshot on or before selectedDate.
 */
function getHistorySnapshotAtDate(task: Task, selectedDate: string) {
  if (!task.history || task.history.length === 0) return null;
  const eligible = task.history
    .map((h, idx) => ({ h, idx }))
    .filter((item) => item.h.date <= selectedDate)
    .sort((a, b) => a.h.date.localeCompare(b.h.date) || a.idx - b.idx);
  return eligible.length > 0 ? eligible[eligible.length - 1].h : null;
}

/**
 * Classifies an official MASAR activity dynamically as of selectedDate using
 * its planned schedule dates:
 *
 * 1. Not Started: selectedDate < task.startDate
 * 2. In Progress: selectedDate >= task.startDate && selectedDate < task.dueDate
 * 3. Completed:   selectedDate >= task.dueDate
 *
 * Overdue is ONLY assigned if explicitly recorded project data on or before
 * selectedDate confirms the task missed its deadline (dueDate < selectedDate)
 * and remains incomplete (< 100% or Delayed).
 *
 * Progress percentages are NEVER fabricated or inferred from dates.
 */
export function classifyTaskAtDate(
  task: Task,
  selectedDate: string,
  _baselineDate: string = '2027-07-15'
): TaskClassificationResult {
  const snapshot = getHistorySnapshotAtDate(task, selectedDate);

  const hasDirectUnloggedProgress =
    (!task.history || task.history.length === 0) &&
    task.progress !== null &&
    task.progress !== undefined &&
    task.status !== 'Not Updated' &&
    (!task.lastUpdatedDate || task.lastUpdatedDate <= selectedDate);

  const effectiveProgressValue: number | null = snapshot
    ? snapshot.progress
    : hasDirectUnloggedProgress
      ? task.progress
      : null;

  const effectiveStatus = snapshot
    ? snapshot.status
    : hasDirectUnloggedProgress
      ? task.status
      : 'Not Updated';

  const hasRecordedProgress =
    effectiveProgressValue !== null &&
    effectiveProgressValue !== undefined &&
    effectiveStatus !== 'Not Updated';

  const normalizedProgress = hasRecordedProgress
    ? Math.max(0, Math.min(100, Number(effectiveProgressValue)))
    : null;

  const lastUpdatedDate = snapshot?.date ?? (hasDirectUnloggedProgress ? task.lastUpdatedDate : undefined);
  const lastUpdatedBy = snapshot?.updatedBy ?? (hasDirectUnloggedProgress ? task.lastUpdatedBy : undefined);
  const lastUpdateNote = snapshot?.notes ?? (hasDirectUnloggedProgress ? task.lastUpdateNote : undefined);
  const isDueToday = task.dueDate === selectedDate;
  const isUpcoming = selectedDate < task.startDate;

  // 1. Explicitly confirmed Overdue ONLY when recorded data confirms incomplete past deadline
  if (
    task.dueDate < selectedDate &&
    ((normalizedProgress !== null && normalizedProgress < 100) || effectiveStatus === 'Delayed')
  ) {
    return {
      classification: 'Overdue',
      hasRecordedProgress,
      recordedProgress: normalizedProgress,
      effectiveProgress: normalizedProgress,
      isProgressNotUpdatedPastDue: false,
      historicalNoUpdateRecorded: !hasRecordedProgress,
      isUpcoming: false,
      isDueToday: false,
      isHistoricalRecord: true,
      isHistoricalUnavailable: false,
      lastUpdatedDate,
      lastUpdatedBy,
      lastUpdateNote,
      statusBadgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
      reason:
        normalizedProgress !== null
          ? `Confirmed incomplete (${normalizedProgress}%) past planned finish ${task.dueDate}`
          : `Confirmed delayed past planned finish ${task.dueDate}`,
    };
  }

  // 2. Date-driven 3-status schedule logic (Not Started -> In Progress -> Completed)
  let classification: TimeBasedTaskStatus;
  let statusBadgeColor: string;
  let reason: string;

  if (selectedDate < task.startDate) {
    classification = 'Not Started';
    statusBadgeColor = 'bg-slate-100 text-slate-700 border-slate-200';
    reason = `Planned start ${task.startDate} is after ${selectedDate}`;
  } else if (selectedDate < task.dueDate) {
    classification = 'In Progress';
    statusBadgeColor = 'bg-blue-50 text-blue-700 border-blue-200';
    reason = `Active within planned schedule (${task.startDate} → ${task.dueDate})`;
  } else {
    classification = 'Completed';
    statusBadgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    reason = `Planned finish ${task.dueDate} reached on or before ${selectedDate}`;
  }

  return {
    classification,
    hasRecordedProgress,
    recordedProgress: normalizedProgress,
    effectiveProgress: normalizedProgress,
    isProgressNotUpdatedPastDue: false,
    historicalNoUpdateRecorded: !hasRecordedProgress,
    isUpcoming,
    isDueToday,
    isHistoricalRecord: hasRecordedProgress,
    isHistoricalUnavailable: !hasRecordedProgress,
    lastUpdatedDate,
    lastUpdatedBy,
    lastUpdateNote,
    statusBadgeColor,
    reason,
  };
}

export interface WbsTaskSimulationResult {
  task: Task;
  status: WbsActivityStatus;
  progress: number | null;
  hasRecordedProgress: boolean;
}

/**
 * Derives 3-status WBS activity state directly from the task's date-driven classification.
 * Uses ONLY Not Started (Gray), In Progress (Blue), and Completed (Green).
 */
function toWbsActivityFromClassification(
  task: Task,
  cls: TaskClassificationResult
): WbsTaskSimulationResult {
  if (cls.classification === 'Completed') {
    return {
      task,
      status: 'Completed',
      progress: cls.effectiveProgress,
      hasRecordedProgress: cls.hasRecordedProgress,
    };
  }

  if (cls.classification === 'In Progress' || cls.classification === 'Overdue') {
    return {
      task,
      status: 'In Progress',
      progress: cls.effectiveProgress,
      hasRecordedProgress: cls.hasRecordedProgress,
    };
  }

  return {
    task,
    status: 'Not Started',
    progress: cls.effectiveProgress,
    hasRecordedProgress: cls.hasRecordedProgress,
  };
}

/**
 * Aggregates 3-status WBS progress. Status derives from child task statuses;
 * progressPercentage remains null unless explicitly recorded.
 */
function aggregateWbsNode(
  code: string,
  linkedTaskIds: string[],
  wbsTasksById: Map<string, WbsTaskSimulationResult>
): DynamicWbsNodeProgress {
  const uniqueIds = Array.from(new Set(linkedTaskIds));
  const nodes = uniqueIds
    .map((id) => wbsTasksById.get(id))
    .filter((x): x is WbsTaskSimulationResult => !!x);

  const totalTasks = nodes.length;
  if (totalTasks === 0) {
    return {
      code,
      status: 'Not Started',
      totalTasks: 0,
      updatedTasks: 0,
      notUpdatedTasks: 0,
      completedTasks: 0,
      inProgressTasks: 0,
      notStartedTasks: 0,
      progressPercentage: null,
      linkedTaskIds: [],
    };
  }

  let updatedTasks = 0;
  let notUpdatedTasks = 0;
  let completedTasks = 0;
  let inProgressTasks = 0;
  let notStartedTasks = 0;
  let updatedEffort = 0;
  let earnedEffort = 0;

  nodes.forEach((n) => {
    const effort = n.task.effortHours || 40;
    if (n.hasRecordedProgress && n.progress !== null) {
      updatedTasks++;
      updatedEffort += effort;
      earnedEffort += (n.progress / 100) * effort;
    } else {
      notUpdatedTasks++;
    }

    if (n.status === 'Completed') {
      completedTasks++;
    } else if (n.status === 'In Progress') {
      inProgressTasks++;
    } else {
      notStartedTasks++;
    }
  });

  const progressPercentage =
    updatedEffort > 0 ? Math.round((earnedEffort / updatedEffort) * 100) : null;

  let status: WbsActivityStatus = 'Not Started';
  if (completedTasks === totalTasks) {
    status = 'Completed';
  } else if (inProgressTasks > 0 || completedTasks > 0) {
    status = 'In Progress';
  }

  return {
    code,
    status,
    totalTasks,
    updatedTasks,
    notUpdatedTasks,
    completedTasks,
    inProgressTasks,
    notStartedTasks,
    progressPercentage,
    linkedTaskIds: uniqueIds,
  };
}

/**
 * Central Project Date Engine:
 * Calculates task statuses, overview counts, milestones, WBS, and team metrics
 * dynamically from the selected Reporting Date and planned schedule dates.
 */
export function calculateDynamicMetrics(
  tasks: Task[],
  milestones: Milestone[],
  teamMembers: TeamMember[],
  selectedDate: string,
  baselineDate: string = '2027-07-15',
  risks: RiskItem[] = []
) {
  let updatedTasksCount = 0;
  let notUpdatedCount = 0;

  let completed = 0;
  let inProgress = 0;
  let notStarted = 0;
  let overdue = 0;
  let upcoming = 0;
  let dueTodayCount = 0;

  let updatedEffort = 0;
  let earnedEffort = 0;
  let simpleProgressSum = 0;

  const classifiedTasks = tasks.map((task) => {
    const classification = classifyTaskAtDate(task, selectedDate, baselineDate);
    const effort = task.effortHours || 40;

    if (classification.hasRecordedProgress && classification.effectiveProgress !== null) {
      updatedTasksCount++;
      updatedEffort += effort;
      earnedEffort += (classification.effectiveProgress / 100) * effort;
      simpleProgressSum += classification.effectiveProgress;
    } else {
      notUpdatedCount++;
    }

    if (classification.isUpcoming) {
      upcoming++;
    }
    if (classification.isDueToday && classification.classification !== 'Completed') {
      dueTodayCount++;
    }

    switch (classification.classification) {
      case 'Completed':
        completed++;
        break;
      case 'In Progress':
        inProgress++;
        break;
      case 'Not Started':
        notStarted++;
        break;
      case 'Overdue':
        overdue++;
        break;
    }

    return {
      task,
      ...classification,
    };
  });

  const classifiedById = new Map(classifiedTasks.map((ct) => [ct.task.id, ct]));

  const total = tasks.length;
  const completionPercentage =
    updatedTasksCount > 0 ? Math.round((completed / updatedTasksCount) * 100) : null;
  const effortWeightedProgress =
    updatedEffort > 0 ? Math.round((earnedEffort / updatedEffort) * 1000) / 10 : null;
  const simpleAvgProgress =
    updatedTasksCount > 0 ? Math.round((simpleProgressSum / updatedTasksCount) * 10) / 10 : null;

  const taskMetrics: TimeBasedTaskMetrics = {
    total,
    updatedTasksCount,
    notUpdatedCount,
    progressNotUpdatedPastDueCount: 0,
    approved: 0,
    completed,
    completedOnly: completed,
    inProgress,
    overdue,
    upcoming,
    notStarted,
    notStartedInWindow: 0,
    dueTodayCount,
    completionPercentage,
    effortWeightedProgress,
    plannedCompletionPercentage: 0,
    plannedEffortPercentage: 0,
  };

  // ==========================================================
  // MILESTONE STATUS (M1 – M9) DERIVED FROM SCHEDULED TASKS
  // ==========================================================
  const milestoneProgressList: DynamicMilestoneProgress[] = milestones.map((m) => {
    const mTasks = classifiedTasks.filter((ct) => ct.task.milestoneId === m.id);
    const mTotal = mTasks.length;
    const mUpdated = mTasks.filter((ct) => ct.hasRecordedProgress).length;
    const mNotUpdated = mTotal - mUpdated;

    const mCompleted = mTasks.filter((ct) => ct.classification === 'Completed').length;
    const mInProgress = mTasks.filter((ct) => ct.classification === 'In Progress').length;
    const mOverdue = mTasks.filter((ct) => ct.classification === 'Overdue').length;
    const mNotStarted = mTasks.filter((ct) => ct.classification === 'Not Started').length;

    const mUpdatedEffort = mTasks.reduce(
      (s, ct) =>
        ct.hasRecordedProgress && ct.effectiveProgress !== null
          ? s + (ct.task.effortHours || 40)
          : s,
      0
    );
    const mEarnedEffort = mTasks.reduce(
      (s, ct) =>
        ct.hasRecordedProgress && ct.effectiveProgress !== null
          ? s + (ct.effectiveProgress / 100) * (ct.task.effortHours || 40)
          : s,
      0
    );

    const mCompletionPercentage =
      mUpdated > 0 ? Math.round((mCompleted / mUpdated) * 100) : null;
    const effortProgressPercentage =
      mUpdatedEffort > 0 ? Math.round((mEarnedEffort / mUpdatedEffort) * 100) : null;

    const startDates = mTasks.map((t) => t.task.startDate).sort();
    const dueDates = mTasks.map((t) => t.task.dueDate).sort();
    const startDate = startDates[0] || m.plannedDate;
    const endDate = dueDates[dueDates.length - 1] || m.plannedDate;

    const isDueOnSelectedDate = endDate === selectedDate && mCompleted < mTotal;

    let status: DynamicMilestoneProgress['status'] = 'Not Started';
    if (mTotal > 0 && mCompleted === mTotal) {
      status = 'Completed';
    } else if (mOverdue > 0) {
      status = 'Overdue';
    } else if (mInProgress > 0 || (mCompleted > 0 && mCompleted < mTotal)) {
      status = 'In Progress';
    }

    return {
      id: m.id,
      name: m.name,
      shortName: m.shortName,
      startDate,
      endDate,
      responsiblePerson: m.responsiblePerson,
      totalTasks: mTotal,
      updatedTasks: mUpdated,
      notUpdatedTasks: mNotUpdated,
      progressNotUpdatedPastDueTasks: 0,
      approvedTasks: 0,
      completedTasks: mCompleted,
      inProgressTasks: mInProgress,
      overdueTasks: mOverdue,
      upcomingTasks: mNotStarted,
      notStartedTasks: mNotStarted,
      isDueOnSelectedDate,
      completionPercentage: mCompletionPercentage,
      effortProgressPercentage,
      status,
    };
  });

  // ==========================================================
  // TEAM ACCOUNTABILITY & PERIOD WORKLOAD
  // ==========================================================
  const selectedYearMonth = selectedDate.slice(0, 7);
  const periodStart = `${selectedYearMonth}-01`;
  const periodEnd = `${selectedYearMonth}-31`;

  const teamAccountabilityList: MemberAccountability[] = teamMembers.map((member) => {
    const memClassified = classifiedTasks.filter((ct) => ct.task.assignedTo === member.name);
    const mTotal = memClassified.length;
    const mUpdated = memClassified.filter((ct) => ct.hasRecordedProgress).length;
    const mNotUpdated = mTotal - mUpdated;

    const mCompleted = memClassified.filter((ct) => ct.classification === 'Completed').length;
    const mInProgress = memClassified.filter((ct) => ct.classification === 'In Progress').length;
    const mOverdue = memClassified.filter((ct) => ct.classification === 'Overdue').length;
    const mNotStarted = memClassified.filter((ct) => ct.classification === 'Not Started').length;

    const mUpdatedEffort = memClassified.reduce(
      (sum, ct) =>
        ct.hasRecordedProgress && ct.effectiveProgress !== null
          ? sum + (ct.task.effortHours || 40)
          : sum,
      0
    );
    const mEarnedEffort = memClassified.reduce(
      (sum, ct) =>
        ct.hasRecordedProgress && ct.effectiveProgress !== null
          ? sum + (ct.effectiveProgress / 100) * (ct.task.effortHours || 40)
          : sum,
      0
    );

    const mCompletionPercentage =
      mUpdatedEffort > 0 ? Math.round((mEarnedEffort / mUpdatedEffort) * 100) : null;

    const totalPlannedHours = memClassified.reduce(
      (sum, ct) => sum + (ct.task.effortHours || 40),
      0
    );

    const remainingEffortHours = Math.round(
      memClassified.reduce((sum, ct) => {
        if (ct.classification === 'Completed') return sum;
        const eff = ct.task.effortHours || 40;
        const pct = ct.hasRecordedProgress && ct.effectiveProgress !== null ? ct.effectiveProgress : 0;
        return sum + eff * (1 - pct / 100);
      }, 0)
    );

    const activePeriodHours = Math.round(
      memClassified.reduce((sum, ct) => {
        if (ct.classification === 'Completed') return sum;

        const overlapsPeriod = ct.task.startDate <= periodEnd && ct.task.dueDate >= periodStart;
        if (
          ct.classification === 'In Progress' ||
          ct.classification === 'Overdue' ||
          overlapsPeriod
        ) {
          return sum + (ct.task.effortHours || 40);
        }
        return sum;
      }, 0)
    );

    const monthlyCapacity = Math.max(1, (member.capacityHoursPerWeek || 40) * 4);
    const workloadPercentage =
      member.accountStatus === 'deactivated'
        ? 0
        : Math.round((activePeriodHours / monthlyCapacity) * 100);
    const isOverloaded = member.accountStatus === 'active' && workloadPercentage > 100;

    let workloadState: MemberWorkloadState = 'Underutilized';
    if (member.accountStatus === 'deactivated') {
      workloadState = 'Inactive';
    } else if (workloadPercentage > 100) {
      workloadState = 'Overloaded';
    } else if (workloadPercentage >= 50) {
      workloadState = 'Optimal';
    } else if (workloadPercentage > 0) {
      workloadState = 'Light Load';
    }

    return {
      memberId: member.id,
      name: member.name,
      role: member.role,
      avatarColor: member.avatarColor,
      initials: member.initials,
      assignedTasks: memClassified.map((ct) => ct.task),
      totalAssigned: mTotal,
      updatedCount: mUpdated,
      notUpdated: mNotUpdated,
      progressNotUpdatedPastDue: 0,
      approved: 0,
      completed: mCompleted,
      inProgress: mInProgress,
      overdue: mOverdue,
      upcoming: mNotStarted,
      notStarted: mNotStarted,
      completionPercentage: mCompletionPercentage,
      pendingCount: mTotal - mCompleted,
      totalPlannedHours,
      activePeriodHours,
      remainingEffortHours,
      monthlyCapacity,
      workloadPercentage,
      isOverloaded,
      workloadState,
    };
  });

  // ==========================================================
  // WBS PROGRESS (LEVEL 1 ROOT + LEVEL 2 WPs + LEVEL 3 SUB-WPs)
  // ==========================================================
  const wbsTasksById = new Map<string, WbsTaskSimulationResult>();
  classifiedTasks.forEach((ct) => {
    wbsTasksById.set(ct.task.id, toWbsActivityFromClassification(ct.task, ct));
  });

  const wbsSubPackages: Record<string, DynamicWbsNodeProgress> = {};
  const wbsWorkPackages: Record<string, DynamicWbsNodeProgress> = {};
  const allMappedIds = new Set<string>();

  OFFICIAL_WBS_DATA.workPackages.forEach((wp) => {
    const wpTaskIds: string[] = [];

    wp.subPackages.forEach((sub) => {
      const mapped = [...(WBS_SUBPACKAGE_TASK_MAP[sub.code] || [])];
      tasks.forEach((t) => {
        if (t.wbsId === sub.code && !mapped.includes(t.id)) {
          mapped.push(t.id);
        }
      });
      mapped.forEach((id) => {
        wpTaskIds.push(id);
        allMappedIds.add(id);
      });
      wbsSubPackages[sub.code] = aggregateWbsNode(sub.code, mapped, wbsTasksById);
    });

    tasks.forEach((t) => {
      if (t.wbsId === wp.code && !allMappedIds.has(t.id)) {
        wpTaskIds.push(t.id);
        allMappedIds.add(t.id);
      }
    });

    wbsWorkPackages[wp.code] = aggregateWbsNode(wp.code, wpTaskIds, wbsTasksById);
  });

  const wbsRoot = aggregateWbsNode(
    OFFICIAL_WBS_DATA.code,
    tasks.map((t) => t.id),
    wbsTasksById
  );

  // ==========================================================
  // RISK SCHEDULE MONITORING (CONFIRMED OVERDUE ONLY)
  // ==========================================================
  const overloadedMemberNames = teamAccountabilityList
    .filter((m) => m.isOverloaded)
    .map((m) => m.name);

  const riskMonitoringMap: Record<string, RiskScheduleMonitoring> = {};
  risks.forEach((risk) => {
    const link = RISK_SCHEDULE_LINKS[risk.id] || { taskIds: [], milestones: [] };
    const linkedTasks = link.taskIds
      .map((id) => classifiedById.get(id))
      .filter((x): x is { task: Task } & TaskClassificationResult => !!x);

    const overdueTaskIds = linkedTasks
      .filter((ct) => ct.classification === 'Overdue')
      .map((ct) => ct.task.id);
    const inProgressTaskIds = linkedTasks
      .filter((ct) => ct.classification === 'In Progress')
      .map((ct) => ct.task.id);
    const completedTaskIds = linkedTasks.filter(
      (ct) => ct.classification === 'Completed'
    );

    const hasOverloadTrigger = !!link.monitorOverload && overloadedMemberNames.length > 0;

    if (risk.status === 'Resolved' || risk.status === 'Closed') {
      riskMonitoringMap[risk.id] = {
        riskId: risk.id,
        state: 'Resolved',
        linkedTaskIds: link.taskIds,
        linkedMilestones: link.milestones,
        overdueTaskIds,
        inProgressTaskIds,
        overloadedMembers: [],
        summary: 'Risk closed / resolved in register',
      };
      return;
    }

    if (overdueTaskIds.length > 0 || hasOverloadTrigger) {
      const parts: string[] = [];
      if (overdueTaskIds.length > 0) {
        parts.push(`Confirmed Overdue: ${overdueTaskIds.join(', ')}`);
      }
      if (hasOverloadTrigger) {
        parts.push(`Overloaded: ${overloadedMemberNames.map((n) => n.split(' ')[0]).join(', ')}`);
      }
      riskMonitoringMap[risk.id] = {
        riskId: risk.id,
        state: 'Trigger Alert',
        linkedTaskIds: link.taskIds,
        linkedMilestones: link.milestones,
        overdueTaskIds,
        inProgressTaskIds,
        overloadedMembers: hasOverloadTrigger ? overloadedMemberNames : [],
        summary: parts.join(' • '),
      };
    } else if (inProgressTaskIds.length > 0) {
      riskMonitoringMap[risk.id] = {
        riskId: risk.id,
        state: 'Active Watch',
        linkedTaskIds: link.taskIds,
        linkedMilestones: link.milestones,
        overdueTaskIds: [],
        inProgressTaskIds,
        overloadedMembers: [],
        summary: `Active execution: ${inProgressTaskIds.join(', ')}`,
      };
    } else if (linkedTasks.length > 0 && completedTaskIds.length === linkedTasks.length) {
      riskMonitoringMap[risk.id] = {
        riskId: risk.id,
        state: 'Controls Verified',
        linkedTaskIds: link.taskIds,
        linkedMilestones: link.milestones,
        overdueTaskIds: [],
        inProgressTaskIds: [],
        overloadedMembers: [],
        summary: `Linked deliverables completed (${link.taskIds.join(', ')})`,
      };
    } else {
      riskMonitoringMap[risk.id] = {
        riskId: risk.id,
        state: 'Upcoming Watch',
        linkedTaskIds: link.taskIds,
        linkedMilestones: link.milestones,
        overdueTaskIds: [],
        inProgressTaskIds: [],
        overloadedMembers: [],
        summary:
          link.taskIds.length > 0
            ? `Linked tasks: ${link.taskIds.join(', ')}`
            : 'Capacity monitored across 2027 schedule',
      };
    }
  });

  let viewMode: 'historical' | 'current' | 'future' = 'current';
  if (selectedDate < baselineDate) {
    viewMode = 'historical';
  } else if (selectedDate > baselineDate) {
    viewMode = 'future';
  }

  return {
    taskMetrics,
    milestoneProgressList,
    teamAccountabilityList,
    classifiedTasks,
    wbsProgress: {
      root: wbsRoot,
      workPackages: wbsWorkPackages,
      subPackages: wbsSubPackages,
    },
    riskMonitoringMap,
    effortWeightedProgress,
    simpleAvgProgress,
    viewMode,
    selectedDate,
  };
}
