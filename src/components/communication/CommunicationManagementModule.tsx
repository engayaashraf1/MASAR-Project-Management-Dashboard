import React, { useState, useEffect, useMemo } from 'react';
import {
  MessageSquare,
  Plus,
  Search,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Eye,
  Edit3,
  Trash2,
  Calendar,
  CalendarDays,
  CalendarClock,
  CheckCircle2,
  ListChecks,
  AlertTriangle,
  ArrowUpDown,
  FileText,
  Clock,
  ShieldAlert,
  PlayCircle,
  PauseCircle,
  GitBranch,
  XCircle,
  Sparkles,
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import {
  INITIAL_COMMUNICATION_ACTIVITIES,
  BASELINE_MILESTONE_DATES,
  PROJECT_PHASE_MARKERS_2027,
  CommunicationActivity,
  CommunicationActivityStatus,
  SchedulingType,
  MeetingRecord,
  MeetingStatus,
  EffectiveMeetingStatus,
  CommunicationActionItem,
  ActionItemPriority,
  ActionItemStatus,
  generateBaselineMeetingOccurrences,
  getEffectiveMeetingStatus,
} from '../../data/officialCommunicationPlan';
import {
  ActivityFormModal,
  ActivityDetailsModal,
  MeetingFormModal,
  MeetingDetailsModal,
  ActionItemFormModal,
  ConfirmDialogModal,
} from './CommunicationModals';

const STORAGE_KEYS = {
  ACTIVITIES: 'masar_comm_activities_v2',
  OCCURRENCES: 'masar_comm_occurrences_v2',
  ACTION_ITEMS: 'masar_comm_action_items_v2',
  SIMULATION_MODE: 'masar_comm_sim_mode_v2',
  LEGACY_ACTIVITIES: 'masar_comm_activities_v1',
  LEGACY_MEETINGS: 'masar_comm_meetings_v1',
  LEGACY_ACTION_ITEMS: 'masar_comm_action_items_v1',
};

const MONTHS_2027 = [
  { value: '2027-01', label: 'January 2027', short: 'Jan' },
  { value: '2027-02', label: 'February 2027', short: 'Feb' },
  { value: '2027-03', label: 'March 2027', short: 'Mar' },
  { value: '2027-04', label: 'April 2027', short: 'Apr' },
  { value: '2027-05', label: 'May 2027', short: 'May' },
  { value: '2027-06', label: 'June 2027', short: 'Jun' },
  { value: '2027-07', label: 'July 2027', short: 'Jul' },
  { value: '2027-08', label: 'August 2027', short: 'Aug' },
  { value: '2027-09', label: 'September 2027', short: 'Sep' },
  { value: '2027-10', label: 'October 2027', short: 'Oct' },
  { value: '2027-11', label: 'November 2027', short: 'Nov' },
  { value: '2027-12', label: 'December 2027', short: 'Dec' },
];

type CommSubTab = 'calendar' | 'schedule' | 'timeline' | 'activities' | 'action_items';

type ActivitySortOption =
  | 'order'
  | 'name_asc'
  | 'name_desc'
  | 'date_asc'
  | 'date_desc';

function generateNextId(items: Array<{ id: string }>, prefix: string, pad = 2): string {
  const maxNum = items.reduce((max, item) => {
    const match = item.id.match(new RegExp(`^${prefix}-(\\d+)$`, 'i'));
    if (!match) return max;
    const n = parseInt(match[1], 10);
    return !isNaN(n) && n > max ? n : max;
  }, 0);
  return `${prefix}-${String(maxNum + 1).padStart(pad, '0')}`;
}

function getWeekdayShort(isoDate: string): string {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dt.getUTCDay()] || '';
}

function formatShortMonthDay(isoDate: string): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${names[m - 1] || ''}`;
}

function buildCalendarCells(monthStr: string): Array<{ dateStr: string; day: number } | null> {
  const [yearStr, monStr] = monthStr.split('-');
  const year = Number(yearStr) || 2027;
  const monthIdx = (Number(monStr) || 1) - 1;
  const firstDay = new Date(Date.UTC(year, monthIdx, 1));
  const daysInMonth = new Date(Date.UTC(year, monthIdx + 1, 0)).getUTCDate();
  const startWeekday = firstDay.getUTCDay(); // 0=Sun..6=Sat

  const cells: Array<{ dateStr: string; day: number } | null> = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ dateStr, day: d });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

function loadInitialActivities(): CommunicationActivity[] {
  try {
    const savedV2 = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
    if (savedV2) {
      const parsed = JSON.parse(savedV2);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const baselineMap = new Map(INITIAL_COMMUNICATION_ACTIVITIES.map((b) => [b.id, b]));
        return parsed.map((item: any) => {
          const base = baselineMap.get(item.id);
          return base ? { ...base, ...item } : item;
        });
      }
    }
    const legacy = localStorage.getItem(STORAGE_KEYS.LEGACY_ACTIVITIES);
    if (legacy) {
      const parsedLegacy = JSON.parse(legacy);
      if (Array.isArray(parsedLegacy) && parsedLegacy.length > 0) {
        const baselineMap = new Map(INITIAL_COMMUNICATION_ACTIVITIES.map((b) => [b.id, b]));
        return parsedLegacy.map((item: any) => {
          const base = baselineMap.get(item.id);
          if (base) {
            return {
              ...base,
              notes: item.notes || base.notes,
              scheduleApprovalStatus: item.scheduleApprovalStatus || base.scheduleApprovalStatus,
            };
          }
          return item;
        });
      }
    }
  } catch {
    // fallback to baseline
  }
  return INITIAL_COMMUNICATION_ACTIVITIES;
}

function loadInitialOccurrences(): MeetingRecord[] {
  try {
    const savedV2 = localStorage.getItem(STORAGE_KEYS.OCCURRENCES);
    if (savedV2) {
      const parsed = JSON.parse(savedV2);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
    // Seed once with all 174 dated 2027 baseline occurrences and merge any legacy custom records
    const baseline = generateBaselineMeetingOccurrences();
    const legacyRaw = localStorage.getItem(STORAGE_KEYS.LEGACY_MEETINGS);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      if (Array.isArray(legacy) && legacy.length > 0) {
        const baselineByKey = new Map(
          baseline.map((b) => [`${b.activityId}__${b.plannedMeetingDate}`, b])
        );
        const extras: MeetingRecord[] = [];
        legacy.forEach((m: any) => {
          const dateKey = m.plannedMeetingDate || m.meetingDate || m.actualMeetingDate || '';
          const normalizedStatus: MeetingStatus =
            m.status === 'Completed' || m.status === 'Cancelled' ? m.status : 'Scheduled';
          const existing = baselineByKey.get(`${m.activityId}__${dateKey}`);
          if (existing) {
            existing.status = normalizedStatus;
            existing.actualMeetingDate = m.actualMeetingDate || '';
            existing.minutesSummary = m.minutesSummary || '';
            existing.decisionsMade = m.decisionsMade || '';
            existing.issuesDiscussed = m.issuesDiscussed || '';
            existing.actionItemsSummary = m.actionItemsSummary || '';
            existing.followUpDate = m.followUpDate || '';
          } else if (dateKey) {
            extras.push({
              ...m,
              plannedMeetingDate: m.plannedMeetingDate || dateKey,
              actualMeetingDate: m.actualMeetingDate || '',
              status: normalizedStatus,
              isBaselineOccurrence: false,
            });
          }
        });
        return [...baseline, ...extras].sort((a, b) =>
          (a.plannedMeetingDate || a.actualMeetingDate).localeCompare(
            b.plannedMeetingDate || b.actualMeetingDate
          )
        );
      }
    }
    return baseline;
  } catch {
    return generateBaselineMeetingOccurrences();
  }
}

function loadInitialActionItems(): CommunicationActionItem[] {
  try {
    const savedV2 = localStorage.getItem(STORAGE_KEYS.ACTION_ITEMS);
    if (savedV2) {
      const parsed = JSON.parse(savedV2);
      if (Array.isArray(parsed)) return parsed;
    }
    const legacy = localStorage.getItem(STORAGE_KEYS.LEGACY_ACTION_ITEMS);
    if (legacy) {
      const parsedLegacy = JSON.parse(legacy);
      if (Array.isArray(parsedLegacy)) return parsedLegacy;
    }
  } catch {
    // fallback
  }
  return [];
}

const EFFECTIVE_STATUS_STYLES: Record<EffectiveMeetingStatus, string> = {
  Completed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  'Simulated Completed':
    'bg-teal-50 text-teal-700 border border-dashed border-teal-300',
  Upcoming: 'bg-blue-50 text-blue-700 border border-blue-200',
  Today: 'bg-amber-50 text-amber-800 border border-amber-300 font-bold',
  'Past / Due for Review': 'bg-orange-50 text-orange-700 border border-orange-200',
  Cancelled: 'bg-rose-50 text-rose-700 border border-rose-200',
};

const CALENDAR_CHIP_STYLES: Record<EffectiveMeetingStatus, string> = {
  Completed:
    'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200',
  'Simulated Completed':
    'bg-teal-50 hover:bg-teal-100 text-teal-800 border border-dashed border-teal-300',
  Upcoming: 'bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200',
  Today: 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300',
  'Past / Due for Review':
    'bg-orange-50 hover:bg-orange-100 text-orange-800 border border-orange-200',
  Cancelled:
    'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 line-through',
};

const SCHEDULING_TYPE_STYLES: Record<SchedulingType, string> = {
  'Fixed Date': 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  Recurring: 'bg-amber-50 text-amber-800 border border-amber-200',
  'Event-Based': 'bg-purple-50 text-purple-700 border border-purple-200',
  Unscheduled: 'bg-slate-100 text-slate-700 border border-slate-200',
};

const ACTIVITY_STATUS_STYLES: Record<CommunicationActivityStatus, string> = {
  Planned: 'bg-slate-100 text-slate-700 border border-slate-200',
  Scheduled: 'bg-blue-50 text-blue-700 border border-blue-200',
  Completed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border border-rose-200',
};

const PRIORITY_STYLES: Record<ActionItemPriority, string> = {
  High: 'bg-rose-50 text-rose-700 border border-rose-200',
  Medium: 'bg-amber-50 text-amber-800 border border-amber-200',
  Low: 'bg-slate-100 text-slate-700 border border-slate-200',
};

const ACTION_STATUS_STYLES: Record<ActionItemStatus, string> = {
  'Not Started': 'bg-slate-100 text-slate-700 border border-slate-200',
  'In Progress': 'bg-blue-50 text-blue-700 border border-blue-200',
  Completed: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

export const CommunicationManagementModule: React.FC = () => {
  const {
    teamMembers,
    milestones,
    projectInfo,
    actualToday,
    simulatedDate,
    setSimulatedDate,
    resetToActualToday,
    isSimulating,
  } = useProject();

  const reportingDate = simulatedDate;
  const pilotLaunchDate =
    milestones.find((m) => m.id === 'M6')?.plannedDate || '2027-11-01';

  // ==========================================
  // PERSISTENT STATE (localStorage)
  // ==========================================
  const [activities, setActivities] = useState<CommunicationActivity[]>(loadInitialActivities);
  const [meetings, setMeetings] = useState<MeetingRecord[]>(loadInitialOccurrences);
  const [actionItems, setActionItems] = useState<CommunicationActionItem[]>(loadInitialActionItems);
  const [simulationMode, setSimulationMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SIMULATION_MODE);
      return saved === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
  }, [activities]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.OCCURRENCES, JSON.stringify(meetings));
  }, [meetings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTION_ITEMS, JSON.stringify(actionItems));
  }, [actionItems]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SIMULATION_MODE, String(simulationMode));
  }, [simulationMode]);

  // ==========================================
  // VIEW & FILTER STATE
  // ==========================================
  const [activeSubTab, setActiveSubTab] = useState<CommSubTab>('calendar');
  const [selectedCalendarMonth, setSelectedCalendarMonth] = useState<string>(() => {
    if (reportingDate && reportingDate.startsWith('2027-')) {
      return reportingDate.slice(0, 7);
    }
    return '2027-01';
  });

  // Schedule filters (Full-Year Meeting Schedule + Calendar filters)
  const [scheduleSearch, setScheduleSearch] = useState('');
  const [scheduleActivityFilter, setScheduleActivityFilter] = useState('ALL');
  const [scheduleMonthFilter, setScheduleMonthFilter] = useState('ALL');
  const [scheduleOwnerFilter, setScheduleOwnerFilter] = useState('ALL');
  const [scheduleAudienceFilter, setScheduleAudienceFilter] = useState('ALL');
  const [scheduleStatusFilter, setScheduleStatusFilter] = useState<'ALL' | EffectiveMeetingStatus>('ALL');

  // Level 1 Activities filters
  const [activitySearch, setActivitySearch] = useState('');
  const [activityTypeFilter, setActivityTypeFilter] = useState<'ALL' | SchedulingType>('ALL');
  const [activityOwnerFilter, setActivityOwnerFilter] = useState('ALL');
  const [activityAudienceFilter, setActivityAudienceFilter] = useState('ALL');
  const [activityChannelFilter, setActivityChannelFilter] = useState('ALL');
  const [activitySort, setActivitySort] = useState<ActivitySortOption>('order');
  const [expandedActivityIds, setExpandedActivityIds] = useState<Record<string, boolean>>({});

  // Action items filters
  const [actionSearch, setActionSearch] = useState('');
  const [actionStatusFilter, setActionStatusFilter] = useState<
    'ALL' | ActionItemStatus | 'OVERDUE'
  >('ALL');
  const [actionPriorityFilter, setActionPriorityFilter] = useState<'ALL' | ActionItemPriority>(
    'ALL'
  );
  const [actionAssigneeFilter, setActionAssigneeFilter] = useState('ALL');
  const [actionMeetingFilter, setActionMeetingFilter] = useState('ALL');

  // ==========================================
  // MODALS STATE
  // ==========================================
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [activityToEdit, setActivityToEdit] = useState<CommunicationActivity | null>(null);
  const [viewingActivity, setViewingActivity] = useState<CommunicationActivity | null>(null);

  const [isMeetingModalOpen, setIsMeetingModalOpen] = useState(false);
  const [meetingToEdit, setMeetingToEdit] = useState<MeetingRecord | null>(null);
  const [preselectedActivityId, setPreselectedActivityId] = useState<string | undefined>(undefined);
  const [preselectedPlannedDate, setPreselectedPlannedDate] = useState<string | undefined>(undefined);
  const [viewingMeeting, setViewingMeeting] = useState<MeetingRecord | null>(null);

  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [actionItemToEdit, setActionItemToEdit] = useState<CommunicationActionItem | null>(null);
  const [preselectedMeetingId, setPreselectedMeetingId] = useState<string | undefined>(undefined);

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
  // MILESTONE TIMELINE CHANGE DETECTION
  // ==========================================
  const changedMilestones = useMemo(() => {
    return milestones
      .filter((m) => {
        const baselineDate = BASELINE_MILESTONE_DATES[m.id];
        return baselineDate && m.plannedDate !== baselineDate;
      })
      .map((m) => ({
        id: m.id,
        name: m.name,
        baselineDate: BASELINE_MILESTONE_DATES[m.id],
        currentDate: m.plannedDate,
      }));
  }, [milestones]);

  // ==========================================
  // DYNAMIC OCCURRENCES WITH EFFECTIVE STATUS
  // ==========================================
  const activitiesById = useMemo(
    () => new Map(activities.map((a) => [a.id, a])),
    [activities]
  );

  const enrichedMeetings = useMemo(() => {
    return meetings
      .map((m) => {
        const activity = activitiesById.get(m.activityId);
        const effectiveStatus = getEffectiveMeetingStatus(m, reportingDate, simulationMode);
        const effectiveDate = m.plannedMeetingDate || m.actualMeetingDate;
        return {
          meeting: m,
          activity,
          effectiveStatus,
          effectiveDate,
        };
      })
      .sort((a, b) => {
        const cmp = a.effectiveDate.localeCompare(b.effectiveDate);
        return cmp !== 0 ? cmp : a.meeting.activityId.localeCompare(b.meeting.activityId);
      });
  }, [meetings, activitiesById, reportingDate, simulationMode]);

  const meetingsByActivityId = useMemo(() => {
    const map = new Map<string, Array<{ meeting: MeetingRecord; effectiveStatus: EffectiveMeetingStatus }>>();
    enrichedMeetings.forEach(({ meeting, effectiveStatus }) => {
      const list = map.get(meeting.activityId) || [];
      list.push({ meeting, effectiveStatus });
      map.set(meeting.activityId, list);
    });
    return map;
  }, [enrichedMeetings]);

  // ==========================================
  // 7 DYNAMIC SUMMARY INDICATORS
  // ==========================================
  const summaryStats = useMemo(() => {
    let completed = 0;
    let simulatedCompleted = 0;
    let upcoming = 0;
    let today = 0;
    let pastDue = 0;
    let cancelled = 0;

    enrichedMeetings.forEach(({ effectiveStatus }) => {
      switch (effectiveStatus) {
        case 'Completed':
          completed++;
          break;
        case 'Simulated Completed':
          simulatedCompleted++;
          break;
        case 'Upcoming':
          upcoming++;
          break;
        case 'Today':
          today++;
          break;
        case 'Past / Due for Review':
          pastDue++;
          break;
        case 'Cancelled':
          cancelled++;
          break;
      }
    });

    return {
      totalActivities: activities.length,
      totalOccurrences: meetings.length,
      completed,
      simulatedCompleted,
      upcoming,
      today,
      pastDue,
      cancelled,
    };
  }, [activities.length, meetings.length, enrichedMeetings]);

  const overdueActionItemsCount = useMemo(() => {
    return actionItems.filter(
      (item) => item.status !== 'Completed' && item.dueDate && item.dueDate < reportingDate
    ).length;
  }, [actionItems, reportingDate]);

  // ==========================================
  // FILTERED COLLECTIONS
  // ==========================================
  const uniqueOwners = useMemo(
    () =>
      Array.from(
        new Set([
          ...activities.map((a) => a.responsibleOwner),
          ...meetings.map((m) => m.responsiblePerson),
        ])
      )
        .filter(Boolean)
        .sort(),
    [activities, meetings]
  );

  const uniqueAudiences = useMemo(
    () => Array.from(new Set(activities.map((a) => a.audience))).filter(Boolean).sort(),
    [activities]
  );

  const uniqueChannels = useMemo(
    () => Array.from(new Set(activities.map((a) => a.channel))).filter(Boolean).sort(),
    [activities]
  );

  const filteredScheduleOccurrences = useMemo(() => {
    const q = scheduleSearch.trim().toLowerCase();
    return enrichedMeetings.filter(({ meeting, activity, effectiveStatus, effectiveDate }) => {
      if (scheduleActivityFilter !== 'ALL' && meeting.activityId !== scheduleActivityFilter) {
        return false;
      }
      if (scheduleMonthFilter !== 'ALL' && !effectiveDate.startsWith(scheduleMonthFilter)) {
        return false;
      }
      if (scheduleOwnerFilter !== 'ALL' && meeting.responsiblePerson !== scheduleOwnerFilter) {
        return false;
      }
      if (
        scheduleAudienceFilter !== 'ALL' &&
        (activity?.audience || meeting.participants) !== scheduleAudienceFilter
      ) {
        return false;
      }
      if (scheduleStatusFilter !== 'ALL' && effectiveStatus !== scheduleStatusFilter) {
        return false;
      }
      if (q) {
        return (
          meeting.meetingTitle.toLowerCase().includes(q) ||
          meeting.activityId.toLowerCase().includes(q) ||
          meeting.activityNameSnapshot.toLowerCase().includes(q) ||
          meeting.responsiblePerson.toLowerCase().includes(q) ||
          meeting.participants.toLowerCase().includes(q) ||
          meeting.minutesSummary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [
    enrichedMeetings,
    scheduleSearch,
    scheduleActivityFilter,
    scheduleMonthFilter,
    scheduleOwnerFilter,
    scheduleAudienceFilter,
    scheduleStatusFilter,
  ]);

  // Calendar View Data for selectedCalendarMonth
  const calendarCells = useMemo(
    () => buildCalendarCells(selectedCalendarMonth),
    [selectedCalendarMonth]
  );

  const calendarMonthOccurrences = useMemo(() => {
    return enrichedMeetings.filter(({ effectiveDate }) =>
      effectiveDate.startsWith(selectedCalendarMonth)
    );
  }, [enrichedMeetings, selectedCalendarMonth]);

  const calendarMeetingsByDate = useMemo(() => {
    const map = new Map<
      string,
      Array<{ meeting: MeetingRecord; effectiveStatus: EffectiveMeetingStatus }>
    >();
    calendarMonthOccurrences.forEach(({ meeting, effectiveStatus, effectiveDate }) => {
      const list = map.get(effectiveDate) || [];
      list.push({ meeting, effectiveStatus });
      map.set(effectiveDate, list);
    });
    return map;
  }, [calendarMonthOccurrences]);

  // Level 1 Activities filtered & sorted
  const filteredAndSortedActivities = useMemo(() => {
    const q = activitySearch.trim().toLowerCase();
    const filtered = activities.filter((a) => {
      if (activityTypeFilter !== 'ALL' && a.schedulingType !== activityTypeFilter) return false;
      if (activityOwnerFilter !== 'ALL' && a.responsibleOwner !== activityOwnerFilter) return false;
      if (activityAudienceFilter !== 'ALL' && a.audience !== activityAudienceFilter) return false;
      if (activityChannelFilter !== 'ALL' && a.channel !== activityChannelFilter) return false;
      if (q) {
        return (
          a.name.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q) ||
          a.audience.toLowerCase().includes(q) ||
          a.responsibleOwner.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (activitySort) {
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'name_desc':
          return b.name.localeCompare(a.name);
        case 'date_asc': {
          const da = (meetingsByActivityId.get(a.id)?.[0]?.meeting.plannedMeetingDate) || a.plannedDate || '9999-12-31';
          const db = (meetingsByActivityId.get(b.id)?.[0]?.meeting.plannedMeetingDate) || b.plannedDate || '9999-12-31';
          return da.localeCompare(db);
        }
        case 'date_desc': {
          const da = (meetingsByActivityId.get(a.id)?.[0]?.meeting.plannedMeetingDate) || a.plannedDate || '';
          const db = (meetingsByActivityId.get(b.id)?.[0]?.meeting.plannedMeetingDate) || b.plannedDate || '';
          return db.localeCompare(da);
        }
        default:
          return a.order - b.order;
      }
    });
  }, [
    activities,
    activitySearch,
    activityTypeFilter,
    activityOwnerFilter,
    activityAudienceFilter,
    activityChannelFilter,
    activitySort,
    meetingsByActivityId,
  ]);

  // Action Items
  const uniqueAssignees = useMemo(
    () => Array.from(new Set(actionItems.map((i) => i.assignedTo))).filter(Boolean).sort(),
    [actionItems]
  );

  const filteredActionItems = useMemo(() => {
    const q = actionSearch.trim().toLowerCase();
    return [...actionItems]
      .filter((item) => {
        const isOverdue =
          item.status !== 'Completed' && item.dueDate && item.dueDate < reportingDate;
        if (actionStatusFilter === 'OVERDUE' && !isOverdue) return false;
        if (
          actionStatusFilter !== 'ALL' &&
          actionStatusFilter !== 'OVERDUE' &&
          item.status !== actionStatusFilter
        ) {
          return false;
        }
        if (actionPriorityFilter !== 'ALL' && item.priority !== actionPriorityFilter) return false;
        if (actionAssigneeFilter !== 'ALL' && item.assignedTo !== actionAssigneeFilter) return false;
        if (actionMeetingFilter !== 'ALL' && item.meetingId !== actionMeetingFilter) return false;
        if (q) {
          return (
            item.description.toLowerCase().includes(q) ||
            item.assignedTo.toLowerCase().includes(q) ||
            item.meetingTitleSnapshot.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31'));
  }, [
    actionItems,
    actionSearch,
    actionStatusFilter,
    actionPriorityFilter,
    actionAssigneeFilter,
    actionMeetingFilter,
    reportingDate,
  ]);

  // ==========================================
  // HANDLERS
  // ==========================================
  const handleReportingDateChange = (nextDate: string) => {
    setSimulatedDate(nextDate);
    if (nextDate && nextDate.startsWith('2027-')) {
      setSelectedCalendarMonth(nextDate.slice(0, 7));
    }
  };

  const handleSaveActivity = (
    data: Omit<CommunicationActivity, 'id' | 'order' | 'isBaseline'>,
    existingId?: string
  ) => {
    if (existingId) {
      setActivities((prev) =>
        prev.map((a) => (a.id === existingId ? { ...a, ...data } : a))
      );
    } else {
      const nextId = generateNextId(activities, 'CM', 2);
      const maxOrder = activities.reduce((m, a) => Math.max(m, a.order), 0);
      const newActivity: CommunicationActivity = {
        id: nextId,
        order: maxOrder + 1,
        isBaseline: false,
        ...data,
      };
      setActivities((prev) => [...prev, newActivity]);

      // Auto-populate dated occurrences for newly created activity if dates exist
      if (data.proposedDates && data.proposedDates.length > 0) {
        const now = new Date().toISOString();
        const createdOccurrences: MeetingRecord[] = data.proposedDates.map((d, idx) => ({
          id: `${nextId}-${d}`,
          activityId: nextId,
          activityNameSnapshot: data.name,
          meetingTitle:
            data.proposedDates.length > 1 ? `${data.name} – Session ${idx + 1}` : data.name,
          plannedMeetingDate: d,
          actualMeetingDate: '',
          meetingTime: '10:00',
          meetingChannel: data.channel,
          participants: data.audience,
          responsiblePerson: data.responsibleOwner,
          status: 'Scheduled',
          minutesSummary: '',
          decisionsMade: '',
          issuesDiscussed: '',
          actionItemsSummary: '',
          followUpDate: '',
          isBaselineOccurrence: false,
          createdAt: now,
          updatedAt: now,
        }));
        setMeetings((prev) => [...prev, ...createdOccurrences]);
      }
    }
  };

  const handleApproveProposedSchedule = (activityId: string) => {
    setActivities((prev) =>
      prev.map((a) =>
        a.id === activityId ? { ...a, scheduleApprovalStatus: 'Approved' } : a
      )
    );
  };

  const handleRequestDeleteActivity = (activity: CommunicationActivity) => {
    const linkedCount = (meetingsByActivityId.get(activity.id) || []).length;
    setConfirmState({
      isOpen: true,
      title: `Delete Communication Activity (${activity.id})`,
      message:
        linkedCount > 0
          ? `Delete "${activity.name}"? Its ${linkedCount} scheduled meeting occurrence(s) will remain in the schedule unless deleted separately.`
          : `Are you sure you want to delete "${activity.name}"?`,
      confirmLabel: 'Delete Activity',
      variant: 'danger',
      onConfirm: () => {
        setActivities((prev) => prev.filter((a) => a.id !== activity.id));
        setConfirmState((s) => ({ ...s, isOpen: false }));
      },
    });
  };

  const handleRequestRestoreDefaultSchedule = () => {
    setConfirmState({
      isOpen: true,
      title: 'Restore Default 2027 Communication Schedule',
      message:
        'This restores all 18 original communication activities and the complete 174-meeting 2027 schedule baseline. Any manual edits to meeting dates or minutes will be reset to defaults, while tracked Action Items will remain preserved.',
      confirmLabel: 'Restore Default Schedule (174 Meetings)',
      variant: 'warning',
      onConfirm: () => {
        setActivities(INITIAL_COMMUNICATION_ACTIVITIES);
        setMeetings(generateBaselineMeetingOccurrences());
        setConfirmState((s) => ({ ...s, isOpen: false }));
      },
    });
  };

  const handleSaveMeeting = (
    data: Omit<MeetingRecord, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      setMeetings((prev) =>
        prev.map((m) => (m.id === existingId ? { ...m, ...data, updatedAt: now } : m))
      );
      setActionItems((prev) =>
        prev.map((ai) =>
          ai.meetingId === existingId
            ? { ...ai, meetingTitleSnapshot: data.meetingTitle }
            : ai
        )
      );
    } else {
      const nextId = generateNextId(meetings, 'MTG', 3);
      setMeetings((prev) => [
        ...prev,
        {
          id: nextId,
          ...data,
          createdAt: now,
          updatedAt: now,
        },
      ]);
    }
  };

  const handleMarkMeetingCompleted = (meeting: MeetingRecord) => {
    const now = new Date().toISOString();
    setMeetings((prev) =>
      prev.map((m) =>
        m.id === meeting.id
          ? {
              ...m,
              status: 'Completed',
              actualMeetingDate: m.actualMeetingDate || m.plannedMeetingDate || reportingDate,
              updatedAt: now,
            }
          : m
      )
    );
  };

  const handleInlineMeetingStatusChange = (meetingId: string, nextStatus: MeetingStatus) => {
    const now = new Date().toISOString();
    setMeetings((prev) =>
      prev.map((m) => {
        if (m.id !== meetingId) return m;
        return {
          ...m,
          status: nextStatus,
          actualMeetingDate:
            nextStatus === 'Completed' && !m.actualMeetingDate
              ? m.plannedMeetingDate || reportingDate
              : nextStatus === 'Scheduled'
                ? ''
                : m.actualMeetingDate,
          updatedAt: now,
        };
      })
    );
  };

  const handleRequestDeleteMeeting = (meeting: MeetingRecord) => {
    const linkedActionsCount = actionItems.filter((a) => a.meetingId === meeting.id).length;
    setConfirmState({
      isOpen: true,
      title: `Delete Scheduled Meeting (${meeting.id})`,
      message:
        linkedActionsCount > 0
          ? `Delete "${meeting.meetingTitle}" (${meeting.plannedMeetingDate})? Note: ${linkedActionsCount} linked action item(s) will remain preserved in Action Items.`
          : `Are you sure you want to delete "${meeting.meetingTitle}" scheduled on ${meeting.plannedMeetingDate}?`,
      confirmLabel: 'Delete Meeting',
      variant: 'danger',
      onConfirm: () => {
        setMeetings((prev) => prev.filter((m) => m.id !== meeting.id));
        setConfirmState((s) => ({ ...s, isOpen: false }));
      },
    });
  };

  const handleSaveActionItem = (
    data: Omit<CommunicationActionItem, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => {
    const now = new Date().toISOString();
    if (existingId) {
      setActionItems((prev) =>
        prev.map((ai) => (ai.id === existingId ? { ...ai, ...data, updatedAt: now } : ai))
      );
    } else {
      const nextId = generateNextId(actionItems, 'AI', 3);
      setActionItems((prev) => [
        ...prev,
        {
          id: nextId,
          ...data,
          createdAt: now,
          updatedAt: now,
        },
      ]);
    }
  };

  const handleInlineActionStatusChange = (itemId: string, nextStatus: ActionItemStatus) => {
    const now = new Date().toISOString();
    setActionItems((prev) =>
      prev.map((ai) => (ai.id === itemId ? { ...ai, status: nextStatus, updatedAt: now } : ai))
    );
  };

  const handleRequestDeleteActionItem = (item: CommunicationActionItem) => {
    setConfirmState({
      isOpen: true,
      title: `Delete Action Item (${item.id})`,
      message: `Are you sure you want to delete action item "${item.description}"?`,
      confirmLabel: 'Delete Action Item',
      variant: 'danger',
      onConfirm: () => {
        setActionItems((prev) => prev.filter((ai) => ai.id !== item.id));
        setConfirmState((s) => ({ ...s, isOpen: false }));
      },
    });
  };

  const handleOpenCreateMeeting = (activityId?: string, plannedDate?: string) => {
    setMeetingToEdit(null);
    setPreselectedActivityId(activityId || activities[0]?.id);
    setPreselectedPlannedDate(plannedDate);
    setIsMeetingModalOpen(true);
  };

  const handleOpenEditMeeting = (meeting: MeetingRecord) => {
    setMeetingToEdit(meeting);
    setIsMeetingModalOpen(true);
  };

  const handleOpenNewActionItem = (meetingId?: string) => {
    setActionItemToEdit(null);
    setPreselectedMeetingId(meetingId);
    setIsActionModalOpen(true);
  };

  const handleStepCalendarMonth = (delta: number) => {
    const idx = MONTHS_2027.findIndex((m) => m.value === selectedCalendarMonth);
    const nextIdx = Math.max(0, Math.min(MONTHS_2027.length - 1, idx + delta));
    setSelectedCalendarMonth(MONTHS_2027[nextIdx].value);
  };

  const getTeamMember = (name: string) => teamMembers.find((m) => m.name === name);

  const hasActiveScheduleFilters =
    scheduleSearch.trim() !== '' ||
    scheduleActivityFilter !== 'ALL' ||
    scheduleMonthFilter !== 'ALL' ||
    scheduleOwnerFilter !== 'ALL' ||
    scheduleAudienceFilter !== 'ALL' ||
    scheduleStatusFilter !== 'ALL';

  const hasActiveActivityFilters =
    activitySearch.trim() !== '' ||
    activityTypeFilter !== 'ALL' ||
    activityOwnerFilter !== 'ALL' ||
    activityAudienceFilter !== 'ALL' ||
    activityChannelFilter !== 'ALL';

  return (
    <div className="space-y-5 pb-12">
      {/* Module Header & Primary Actions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#D99A24]" />
              Communication Management
            </h2>
            <span className="text-xs bg-amber-50 text-[#B07A14] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-amber-200">
              {projectInfo.startDate} – {projectInfo.endDate}
            </span>
            <span className="text-xs bg-emerald-50 text-emerald-700 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-emerald-200">
              Pilot Launch: {pilotLaunchDate}
            </span>
          </div>
          <div className="text-xs text-[#64748B] mt-1.5">
            {activities.length} Communication Plan Activities • {meetings.length} Dated Meeting
            Occurrences across Jan–Dec 2027
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRequestRestoreDefaultSchedule}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#F4F6F9] text-[#243247] border border-[#CBD5E1] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#D99A24]" />
            <span>Restore Default Schedule</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenCreateMeeting(activities[0]?.id, reportingDate)}
            className="px-3.5 py-2 rounded-xl bg-[#EAF0F7] hover:bg-blue-100 text-[#102653] border border-[#CBD5E1] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-[#102653]" />
            <span>+ Add Extra Meeting</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActivityToEdit(null);
              setIsActivityModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Activity</span>
          </button>
        </div>
      </div>

      {/* Reporting Date (As-of Date) & Simulated Project Progress Control Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#D99A24] shrink-0" />
            <label className="text-xs font-semibold text-[#102653]">
              Reporting Date (As of):
            </label>
            <input
              type="date"
              value={reportingDate}
              onChange={(e) => handleReportingDateChange(e.target.value)}
              className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-1.5 text-xs font-mono font-bold text-[#102653] focus:outline-none focus:border-[#D99A24]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: 'Kick-off (14 Jan)', date: '2027-01-14' },
              { label: 'Q1 End (31 Mar)', date: '2027-03-31' },
              { label: 'Mid-Year (15 Jul)', date: '2027-07-15' },
              { label: 'Pilot Launch (1 Nov)', date: '2027-11-01' },
              { label: 'Year End (31 Dec)', date: '2027-12-31' },
            ].map((preset) => {
              const active = reportingDate === preset.date;
              return (
                <button
                  key={preset.date}
                  type="button"
                  onClick={() => handleReportingDateChange(preset.date)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#D99A24] text-white border-[#D99A24] font-bold shadow-xs'
                      : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border-[#E2E8F0]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
            {isSimulating && (
              <button
                type="button"
                onClick={resetToActualToday}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 cursor-pointer"
                title={`Reset to Actual Today (${actualToday})`}
              >
                Actual Today ({actualToday})
              </button>
            )}
          </div>
        </div>

        {/* Simulated Project Progress Mode Toggle */}
        <div className="flex flex-wrap items-center gap-3 pt-2 xl:pt-0 border-t xl:border-t-0 border-[#E2E8F0]">
          <button
            type="button"
            onClick={() => setSimulationMode((prev) => !prev)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border flex items-center gap-2 transition-all cursor-pointer ${
              simulationMode
                ? 'bg-teal-50 text-teal-800 border-teal-300 shadow-xs'
                : 'bg-[#F4F6F9] text-[#243247] border-[#CBD5E1] hover:bg-[#EAF0F7]'
            }`}
          >
            {simulationMode ? (
              <PlayCircle className="w-4 h-4 text-teal-600" />
            ) : (
              <PauseCircle className="w-4 h-4 text-[#64748B]" />
            )}
            <span>Simulated Project Progress: {simulationMode ? 'ON' : 'OFF'}</span>
          </button>
          <span className="text-[11px] text-[#64748B] max-w-xs">
            {simulationMode
              ? 'Meetings before reporting date show as Simulated Completed (separate from manual actual records).'
              : 'Meetings before reporting date without minutes show as Past / Due for Review.'}
          </span>
        </div>
      </div>

      {/* Milestone Timeline Shift Banner (if any milestone date changed elsewhere) */}
      {changedMilestones.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-xs">
            <ShieldAlert className="w-4 h-4 shrink-0 text-[#D99A24]" />
            <span>Project Milestone Date Change Detected — Review Aligned Meetings</span>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-[#243247]">
            {changedMilestones.map((cm) => (
              <span key={cm.id} className="inline-flex items-center gap-1.5">
                <span className="font-mono text-[#B07A14] font-bold">{cm.id}</span>
                <span>{cm.name}:</span>
                <span className="font-mono text-[#64748B] line-through">{cm.baselineDate}</span>
                <span className="text-[#D99A24]">→</span>
                <span className="font-mono text-amber-800 font-bold">{cm.currentDate}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 7 Dynamic KPI Summary Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 shadow-sm">
          <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-medium">
            Communication Activities
          </span>
          <div className="text-2xl font-black text-[#102653] font-mono mt-1">
            {summaryStats.totalActivities}
          </div>
          <div className="text-[10px] text-[#64748B] mt-1">Level 1 Plan</div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 shadow-sm">
          <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-medium">
            Scheduled Occurrences
          </span>
          <div className="text-2xl font-black text-[#D99A24] font-mono mt-1">
            {summaryStats.totalOccurrences}
          </div>
          <div className="text-[10px] text-[#64748B] mt-1">2027 Dated Meetings</div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 shadow-sm">
          <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-medium">
            Completed Meetings
          </span>
          <div className="text-2xl font-black text-emerald-600 font-mono mt-1">
            {summaryStats.completed}
          </div>
          <div className="text-[10px] text-emerald-700 mt-1">Actual verified records</div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 shadow-sm">
          <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-medium">
            Upcoming Meetings
          </span>
          <div className="text-2xl font-black text-blue-600 font-mono mt-1">
            {summaryStats.upcoming}
          </div>
          <div className="text-[10px] text-blue-700 mt-1">After {reportingDate}</div>
        </div>

        <div
          className={`rounded-xl p-3.5 border shadow-sm ${
            summaryStats.today > 0
              ? 'bg-amber-50 border-amber-200'
              : 'bg-white border-[#E2E8F0]'
          }`}
        >
          <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-medium">
            Meetings Due Today
          </span>
          <div
            className={`text-2xl font-black font-mono mt-1 ${
              summaryStats.today > 0 ? 'text-[#B07A14]' : 'text-[#64748B]'
            }`}
          >
            {summaryStats.today}
          </div>
          <div className="text-[10px] text-[#64748B] mt-1">On {reportingDate}</div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 shadow-sm">
          <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-medium">
            Cancelled Meetings
          </span>
          <div className="text-2xl font-black text-rose-600 font-mono mt-1">
            {summaryStats.cancelled}
          </div>
          <div className="text-[10px] text-[#64748B] mt-1">Manually cancelled</div>
        </div>

        {simulationMode ? (
          <div className="bg-teal-50 border border-dashed border-teal-300 rounded-xl p-3.5 shadow-sm">
            <span className="text-[10px] text-teal-800 uppercase tracking-wider block font-medium">
              Simulated Completed
            </span>
            <div className="text-2xl font-black text-teal-700 font-mono mt-1">
              {summaryStats.simulatedCompleted}
            </div>
            <div className="text-[10px] text-teal-700 mt-1">
              Elapsed &lt; {reportingDate}
            </div>
          </div>
        ) : (
          <div
            className={`rounded-xl p-3.5 border shadow-sm ${
              summaryStats.pastDue > 0
                ? 'bg-orange-50 border-orange-200'
                : 'bg-white border-[#E2E8F0]'
            }`}
          >
            <span className="text-[10px] text-[#64748B] uppercase tracking-wider block font-medium">
              Past / Due for Review
            </span>
            <div
              className={`text-2xl font-black font-mono mt-1 ${
                summaryStats.pastDue > 0 ? 'text-orange-700' : 'text-[#64748B]'
              }`}
            >
              {summaryStats.pastDue}
            </div>
            <div className="text-[10px] text-[#64748B] mt-1">
              Elapsed &lt; {reportingDate}
            </div>
          </div>
        )}
      </div>

      {/* Sub-Tab Navigation & Status Legend */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 bg-white border border-[#E2E8F0] rounded-2xl p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            {
              id: 'calendar' as CommSubTab,
              label: 'Monthly Calendar View',
              icon: CalendarDays,
            },
            {
              id: 'schedule' as CommSubTab,
              label: `Full-Year Meeting Schedule (${meetings.length})`,
              icon: CalendarClock,
            },
            {
              id: 'timeline' as CommSubTab,
              label: 'Timeline View (2027)',
              icon: GitBranch,
            },
            {
              id: 'activities' as CommSubTab,
              label: `Communication Activities (${activities.length})`,
              icon: FileText,
            },
            {
              id: 'action_items' as CommSubTab,
              label: `Action Items (${actionItems.length})`,
              icon: ListChecks,
              alertCount: overdueActionItemsCount,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#D99A24] text-white font-bold shadow-sm'
                    : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] hover:text-[#102653] border border-[#E2E8F0]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.alertCount && tab.alertCount > 0 ? (
                  <span
                    className={`px-1.5 py-0.2 rounded font-mono text-[10px] ${
                      active
                        ? 'bg-rose-700 text-white'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {tab.alertCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Status Legend */}
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] px-1 font-medium">
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Completed (Actual)
          </span>
          <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-dashed border-teal-300">
            Simulated Completed
          </span>
          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300">
            Today
          </span>
          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
            Upcoming
          </span>
          <span className="px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
            Past / Due for Review
          </span>
        </div>
      </div>

      {/* ================================================================= */}
      {/* VIEW 1: MONTHLY CALENDAR VIEW                                     */}
      {/* ================================================================= */}
      {activeSubTab === 'calendar' && (
        <div className="space-y-4">
          {/* Month Switcher Bar */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStepCalendarMonth(-1)}
                  disabled={selectedCalendarMonth === '2027-01'}
                  className="p-2 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] disabled:opacity-40 text-[#102653] border border-[#CBD5E1] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h3 className="text-base font-bold text-[#102653] min-w-[150px] text-center">
                  {MONTHS_2027.find((m) => m.value === selectedCalendarMonth)?.label}
                </h3>
                <button
                  type="button"
                  onClick={() => handleStepCalendarMonth(1)}
                  disabled={selectedCalendarMonth === '2027-12'}
                  className="p-2 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] disabled:opacity-40 text-[#102653] border border-[#CBD5E1] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#243247]">
                <span className="font-mono px-2.5 py-1 rounded-lg bg-[#F4F6F9] border border-[#E2E8F0] text-[#102653] font-semibold">
                  {calendarMonthOccurrences.length} meeting
                  {calendarMonthOccurrences.length === 1 ? '' : 's'} in{' '}
                  {MONTHS_2027.find((m) => m.value === selectedCalendarMonth)?.short} 2027
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleOpenCreateMeeting(activities[0]?.id, `${selectedCalendarMonth}-15`)
                  }
                  className="px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#B07A14] border border-amber-200 font-semibold cursor-pointer"
                >
                  + Add Meeting in {MONTHS_2027.find((m) => m.value === selectedCalendarMonth)?.short}
                </button>
              </div>
            </div>

            {/* 12 Quick Month Pills */}
            <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
              {MONTHS_2027.map((m) => {
                const count = enrichedMeetings.filter(({ effectiveDate }) =>
                  effectiveDate.startsWith(m.value)
                ).length;
                const active = selectedCalendarMonth === m.value;
                return (
                  <button
                    key={m.value}
                    type="button"
                    onClick={() => setSelectedCalendarMonth(m.value)}
                    className={`px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer flex flex-col items-center ${
                      active
                        ? 'bg-[#D99A24] text-white border-[#D99A24] font-bold shadow-xs'
                        : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border-[#E2E8F0]'
                    }`}
                  >
                    <span>{m.short}</span>
                    <span
                      className={`text-[9px] font-mono ${
                        active ? 'text-white/90' : 'text-[#64748B]'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 7-Column Calendar Grid */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
            <div className="grid grid-cols-7 bg-[#EAF0F7] border-b border-[#E2E8F0] text-center text-[11px] font-bold uppercase tracking-wider text-[#102653]">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-2.5 border-r last:border-r-0 border-[#E2E8F0]">
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {calendarCells.map((cell, idx) => {
                if (!cell) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="min-h-[108px] bg-[#F4F6F9]/70 border-r border-b border-[#E2E8F0]"
                    />
                  );
                }
                const dayMeetings = calendarMeetingsByDate.get(cell.dateStr) || [];
                const isReportingDay = cell.dateStr === reportingDate;
                return (
                  <div
                    key={cell.dateStr}
                    className={`min-h-[108px] p-1.5 border-r border-b border-[#E2E8F0] flex flex-col gap-1 transition-colors ${
                      isReportingDay
                        ? 'bg-amber-50 ring-1 ring-inset ring-[#D99A24]'
                        : 'bg-white hover:bg-[#F4F6F9]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between px-1">
                      <span
                        className={`text-xs font-mono font-bold ${
                          isReportingDay ? 'text-[#B07A14]' : 'text-[#243247]'
                        }`}
                      >
                        {cell.day}
                      </span>
                      <div className="flex items-center gap-1">
                        {isReportingDay && (
                          <span className="text-[9px] font-bold px-1 rounded bg-[#D99A24] text-white">
                            AS OF
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleOpenCreateMeeting(activities[0]?.id, cell.dateStr)}
                          title={`Schedule meeting on ${cell.dateStr}`}
                          className="text-[10px] text-[#64748B] hover:text-[#D99A24] px-1 rounded cursor-pointer font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1 overflow-y-auto max-h-[82px]">
                      {dayMeetings.map(({ meeting, effectiveStatus }) => (
                        <button
                          key={meeting.id}
                          type="button"
                          onClick={() => setViewingMeeting(meeting)}
                          className={`w-full text-left px-1.5 py-1 rounded text-[10px] leading-tight transition-colors cursor-pointer truncate ${CALENDAR_CHIP_STYLES[effectiveStatus]}`}
                          title={`${meeting.activityId}: ${meeting.meetingTitle} (${effectiveStatus})`}
                        >
                          <span className="font-mono font-bold mr-1">{meeting.activityId}</span>
                          <span>{meeting.activityNameSnapshot.replace(' Meeting', '')}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Meeting List Underneath */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
            <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#EAF0F7] flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#102653] uppercase tracking-wider">
                Scheduled Meetings in {MONTHS_2027.find((m) => m.value === selectedCalendarMonth)?.label}
              </h4>
              <span className="text-[11px] font-mono text-[#64748B]">
                {calendarMonthOccurrences.length} occurrences
              </span>
            </div>
            {calendarMonthOccurrences.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#64748B]">
                No meetings scheduled in this month.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0]">
                {calendarMonthOccurrences.map(({ meeting, effectiveStatus, effectiveDate }) => (
                  <div
                    key={meeting.id}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F4F6F9] transition-colors"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-mono text-[#B07A14] font-bold">
                          {effectiveDate} ({getWeekdayShort(effectiveDate)})
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1] font-semibold">
                          {meeting.activityId}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${EFFECTIVE_STATUS_STYLES[effectiveStatus]}`}
                        >
                          {effectiveStatus}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-[#102653] truncate">
                        {meeting.meetingTitle}
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        Owner: {meeting.responsiblePerson} • {meeting.meetingChannel}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setViewingMeeting(meeting)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#CBD5E1] text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Details</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenEditMeeting(meeting)}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#B07A14] border border-amber-200 text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Edit / Minutes</span>
                      </button>
                      {meeting.status === 'Scheduled' && (
                        <button
                          type="button"
                          onClick={() => handleMarkMeetingCompleted(meeting)}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Complete</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenNewActionItem(meeting.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[11px] font-medium cursor-pointer"
                      >
                        + Action
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 2: FULL-YEAR MEETING SCHEDULE (ALL 174+ DATED OCCURRENCES)   */}
      {/* ================================================================= */}
      {activeSubTab === 'schedule' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-2.5">
              <div className="md:col-span-2 relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={scheduleSearch}
                  onChange={(e) => setScheduleSearch(e.target.value)}
                  placeholder="Search meetings, minutes, IDs, or owners..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl pl-9 pr-3 py-2 text-xs text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <select
                value={scheduleActivityFilter}
                onChange={(e) => setScheduleActivityFilter(e.target.value)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Activities (18)</option>
                {activities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} – {a.name}
                  </option>
                ))}
              </select>

              <select
                value={scheduleMonthFilter}
                onChange={(e) => setScheduleMonthFilter(e.target.value)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Months (2027)</option>
                {MONTHS_2027.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>

              <select
                value={scheduleOwnerFilter}
                onChange={(e) => setScheduleOwnerFilter(e.target.value)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Owners</option>
                {uniqueOwners.map((owner) => (
                  <option key={owner} value={owner}>
                    {owner}
                  </option>
                ))}
              </select>

              <select
                value={scheduleStatusFilter}
                onChange={(e) =>
                  setScheduleStatusFilter(e.target.value as 'ALL' | EffectiveMeetingStatus)
                }
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Statuses</option>
                <option value="Completed">Completed (Actual)</option>
                <option value="Simulated Completed">Simulated Completed</option>
                <option value="Today">Today (Due Today)</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Past / Due for Review">Past / Due for Review</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={scheduleAudienceFilter}
                  onChange={(e) => setScheduleAudienceFilter(e.target.value)}
                  className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-1.5 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24] max-w-xs"
                >
                  <option value="ALL">All Audiences</option>
                  {uniqueAudiences.map((aud) => (
                    <option key={aud} value={aud}>
                      {aud}
                    </option>
                  ))}
                </select>
                {hasActiveScheduleFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setScheduleSearch('');
                      setScheduleActivityFilter('ALL');
                      setScheduleMonthFilter('ALL');
                      setScheduleOwnerFilter('ALL');
                      setScheduleAudienceFilter('ALL');
                      setScheduleStatusFilter('ALL');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#B07A14] border border-amber-200 font-semibold cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              <span className="text-[#64748B] font-mono">
                Showing {filteredScheduleOccurrences.length} of {meetings.length} scheduled
                occurrences
              </span>
            </div>
          </div>

          {/* Full-Year Occurrences Table */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EAF0F7] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#102653]">
                    <th className="py-3.5 px-3.5 whitespace-nowrap">Planned Date</th>
                    <th className="py-3.5 px-3.5 whitespace-nowrap">Activity & Title</th>
                    <th className="py-3.5 px-3.5 whitespace-nowrap">Owner & Channel</th>
                    <th className="py-3.5 px-3.5 whitespace-nowrap">Effective Status</th>
                    <th className="py-3.5 px-3.5 whitespace-nowrap">Stored State / Minutes</th>
                    <th className="py-3.5 px-3.5 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-xs">
                  {filteredScheduleOccurrences.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-[#64748B]">
                        No scheduled meeting occurrences match your filters.
                      </td>
                    </tr>
                  ) : (
                    filteredScheduleOccurrences.map(
                      ({ meeting, effectiveStatus, effectiveDate }) => {
                        const linkedActions = actionItems.filter(
                          (ai) => ai.meetingId === meeting.id
                        ).length;
                        const member = getTeamMember(meeting.responsiblePerson);
                        return (
                          <tr
                            key={meeting.id}
                            className="hover:bg-[#F4F6F9] transition-colors align-top"
                          >
                            <td className="py-3 px-3.5 whitespace-nowrap">
                              <div className="font-mono text-[#B07A14] font-bold">
                                {effectiveDate}
                              </div>
                              <div className="text-[10px] text-[#64748B]">
                                {getWeekdayShort(effectiveDate)} • {meeting.meetingTime}
                              </div>
                              {meeting.actualMeetingDate && (
                                <div className="text-[10px] font-mono text-emerald-700 font-semibold mt-0.5">
                                  Actual: {meeting.actualMeetingDate}
                                </div>
                              )}
                            </td>

                            <td className="py-3 px-3.5 min-w-[240px] max-w-[340px]">
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1] font-bold">
                                  {meeting.activityId}
                                </span>
                                {meeting.isBaselineOccurrence ? (
                                  <span className="text-[9px] text-[#64748B]">Baseline</span>
                                ) : (
                                  <span className="text-[9px] text-indigo-700 font-semibold">Extra</span>
                                )}
                              </div>
                              <div className="font-semibold text-[#102653]">
                                {meeting.meetingTitle}
                              </div>
                              <div className="text-[11px] text-[#64748B] mt-0.5 line-clamp-1">
                                {meeting.participants}
                              </div>
                            </td>

                            <td className="py-3 px-3.5 min-w-[170px]">
                              <div className="flex items-center gap-1.5">
                                {member && (
                                  <span
                                    className={`w-5 h-5 rounded-full ${member.avatarColor} text-white text-[9px] font-bold flex items-center justify-center shrink-0`}
                                  >
                                    {member.initials}
                                  </span>
                                )}
                                <span className="text-[#243247] font-medium">
                                  {meeting.responsiblePerson}
                                </span>
                              </div>
                              <div className="text-[11px] text-[#64748B] mt-1">
                                {meeting.meetingChannel}
                              </div>
                            </td>

                            <td className="py-3 px-3.5 whitespace-nowrap">
                              <span
                                className={`inline-block text-[10px] font-semibold px-2.5 py-1 rounded-full ${EFFECTIVE_STATUS_STYLES[effectiveStatus]}`}
                              >
                                {effectiveStatus}
                              </span>
                            </td>

                            <td className="py-3 px-3.5 min-w-[170px]">
                              <select
                                value={meeting.status}
                                onChange={(e) =>
                                  handleInlineMeetingStatusChange(
                                    meeting.id,
                                    e.target.value as MeetingStatus
                                  )
                                }
                                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-lg px-2 py-1 text-[11px] text-[#243247] focus:outline-none focus:border-[#D99A24]"
                              >
                                <option value="Scheduled">Scheduled</option>
                                <option value="Completed">Completed (Actual)</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                              <div className="text-[10px] text-[#64748B] mt-1">
                                {meeting.minutesSummary
                                  ? 'Minutes recorded'
                                  : 'No minutes yet'}
                                {linkedActions > 0 ? ` • ${linkedActions} action(s)` : ''}
                              </div>
                            </td>

                            <td className="py-3 px-3.5 whitespace-nowrap text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setViewingMeeting(meeting)}
                                  title="View Details"
                                  className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0] cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditMeeting(meeting)}
                                  title="Edit Date / Reschedule / Add Minutes"
                                  className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#B07A14] border border-amber-200 cursor-pointer"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleOpenNewActionItem(meeting.id)}
                                  title="Add Action Item"
                                  className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 cursor-pointer"
                                >
                                  <ListChecks className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRequestDeleteMeeting(meeting)}
                                  title="Delete Occurrence"
                                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      }
                    )
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 3: TIMELINE VIEW (FULL 2027 12-MONTH CHRONOLOGY)             */}
      {/* ================================================================= */}
      {activeSubTab === 'timeline' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div>
              <h3 className="text-sm font-bold text-[#102653]">
                2027 MASAR Communication & Milestone Timeline
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Active Reporting Date:{' '}
                <span className="font-mono text-[#B07A14] font-semibold">{reportingDate}</span> •
                Simulated Progress:{' '}
                <span className="font-semibold text-[#102653]">
                  {simulationMode ? 'ON' : 'OFF'}
                </span>
              </p>
            </div>
            <div className="text-xs font-mono text-[#243247] font-semibold">
              Jan 2027 → Dec 2027 ({meetings.length} total meetings)
            </div>
          </div>

          <div className="space-y-3">
            {PROJECT_PHASE_MARKERS_2027.map((phase) => {
              const monthMeetings = enrichedMeetings.filter(({ effectiveDate }) =>
                effectiveDate.startsWith(phase.month)
              );
              const isCurrentReportingMonth = reportingDate.startsWith(phase.month);
              const monthCompleted = monthMeetings.filter(
                (x) => x.effectiveStatus === 'Completed'
              ).length;
              const monthSimCompleted = monthMeetings.filter(
                (x) => x.effectiveStatus === 'Simulated Completed'
              ).length;
              const monthMilestones = milestones.filter((ms) =>
                ms.plannedDate.startsWith(phase.month)
              );

              return (
                <div
                  key={phase.month}
                  className={`rounded-2xl border p-4 transition-colors shadow-sm ${
                    isCurrentReportingMonth
                      ? 'bg-amber-50/70 border-amber-300'
                      : 'bg-white border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1]">
                        {MONTHS_2027.find((m) => m.value === phase.month)?.label}
                      </span>
                      <span className="text-xs font-semibold text-[#102653]">{phase.label}</span>
                      {isCurrentReportingMonth && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D99A24] text-white">
                          Reporting Date ({reportingDate})
                        </span>
                      )}
                      {monthMilestones.map((ms) => (
                        <span
                          key={ms.id}
                          className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 font-semibold"
                        >
                          {ms.id}: {ms.name} ({ms.plannedDate})
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] font-mono text-[#64748B]">
                        {monthMeetings.length} meetings • {monthCompleted} actual
                        {simulationMode ? ` • ${monthSimCompleted} simulated` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCalendarMonth(phase.month);
                          setActiveSubTab('calendar');
                        }}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-[#B07A14] border border-amber-200 font-semibold cursor-pointer"
                      >
                        Open Month
                      </button>
                    </div>
                  </div>

                  {/* Clickable Dated Occurrences Chips */}
                  <div className="pt-3 flex flex-wrap gap-1.5">
                    {monthMeetings.map(({ meeting, effectiveStatus, effectiveDate }) => (
                      <button
                        key={meeting.id}
                        type="button"
                        onClick={() => setViewingMeeting(meeting)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer ${CALENDAR_CHIP_STYLES[effectiveStatus]}`}
                      >
                        <span className="font-mono font-bold">
                          {formatShortMonthDay(effectiveDate)}
                        </span>
                        <span className="opacity-75">•</span>
                        <span className="font-mono">{meeting.activityId}</span>
                        <span className="truncate max-w-[180px]">
                          {meeting.activityNameSnapshot.replace(' Meeting', '')}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 4: COMMUNICATION ACTIVITIES (LEVEL 1 PLAN)                   */}
      {/* ================================================================= */}
      {activeSubTab === 'activities' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-6 gap-2.5">
              <div className="md:col-span-2 relative">
                <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={activitySearch}
                  onChange={(e) => setActivitySearch(e.target.value)}
                  placeholder="Search communication activity, audience, owner..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl pl-9 pr-3 py-2 text-xs text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <select
                value={activityTypeFilter}
                onChange={(e) => setActivityTypeFilter(e.target.value as 'ALL' | SchedulingType)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Types</option>
                <option value="Fixed Date">Fixed Date</option>
                <option value="Recurring">Recurring</option>
                <option value="Event-Based">Event-Based</option>
              </select>

              <select
                value={activityOwnerFilter}
                onChange={(e) => setActivityOwnerFilter(e.target.value)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Owners</option>
                {uniqueOwners.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>

              <select
                value={activityChannelFilter}
                onChange={(e) => setActivityChannelFilter(e.target.value)}
                className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
              >
                <option value="ALL">All Channels</option>
                {uniqueChannels.map((ch) => (
                  <option key={ch} value={ch}>
                    {ch}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                <select
                  value={activitySort}
                  onChange={(e) => setActivitySort(e.target.value as ActivitySortOption)}
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
                >
                  <option value="order">Plan Order (1–18)</option>
                  <option value="name_asc">Name (A → Z)</option>
                  <option value="name_desc">Name (Z → A)</option>
                  <option value="date_asc">Earliest Date</option>
                  <option value="date_desc">Latest Date</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <select
                  value={activityAudienceFilter}
                  onChange={(e) => setActivityAudienceFilter(e.target.value)}
                  className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-1.5 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24] max-w-xs"
                >
                  <option value="ALL">All Audiences</option>
                  {uniqueAudiences.map((aud) => (
                    <option key={aud} value={aud}>
                      {aud}
                    </option>
                  ))}
                </select>
                {hasActiveActivityFilters && (
                  <button
                    type="button"
                    onClick={() => {
                      setActivitySearch('');
                      setActivityTypeFilter('ALL');
                      setActivityOwnerFilter('ALL');
                      setActivityAudienceFilter('ALL');
                      setActivityChannelFilter('ALL');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#EAF0F7] hover:bg-[#DCE6F2] text-[#B07A14] font-semibold border border-[#CBD5E1] cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              <span className="text-[#64748B] font-mono">
                Showing {filteredAndSortedActivities.length} of {activities.length} communication
                activities
              </span>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#EAF0F7] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="py-3.5 px-3 w-8"></th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Communication / Meeting</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Audience</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Frequency & 2027 Schedule</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Channel</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Owner / Record</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">Scheduled Dates</th>
                    <th className="py-3.5 px-3 text-right whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-xs">
                  {filteredAndSortedActivities.map((act) => {
                    const isExpanded = Boolean(expandedActivityIds[act.id]);
                    const occs = meetingsByActivityId.get(act.id) || [];
                    const completedCount = occs.filter(
                      (o) => o.effectiveStatus === 'Completed'
                    ).length;
                    const simCount = occs.filter(
                      (o) => o.effectiveStatus === 'Simulated Completed'
                    ).length;
                    const upcomingCount = occs.filter(
                      (o) => o.effectiveStatus === 'Upcoming' || o.effectiveStatus === 'Today'
                    ).length;
                    const member = getTeamMember(act.responsibleOwner);

                    return (
                      <React.Fragment key={act.id}>
                        <tr className="hover:bg-[#F8FAFC] transition-colors align-top">
                          <td className="py-3.5 px-3">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedActivityIds((prev) => ({
                                  ...prev,
                                  [act.id]: !prev[act.id],
                                }))
                              }
                              className="p-1 rounded hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] cursor-pointer"
                              title="Show all scheduled dates"
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4 text-[#D99A24]" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </button>
                          </td>

                          <td className="py-3.5 px-3 min-w-[210px] max-w-[260px]">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-[#B07A14] border border-amber-200">
                                {act.id}
                              </span>
                              <span
                                className={`text-[10px] px-1.5 py-0.5 rounded-full ${SCHEDULING_TYPE_STYLES[act.schedulingType]}`}
                              >
                                {act.schedulingType}
                              </span>
                            </div>
                            <div className="font-bold text-[#102653] leading-snug">{act.name}</div>
                          </td>

                          <td className="py-3.5 px-3 min-w-[170px] max-w-[230px] text-[#243247] leading-relaxed">
                            {act.audience}
                          </td>

                          <td className="py-3.5 px-3 min-w-[200px] max-w-[260px]">
                            <div className="text-[#243247]">{act.frequency}</div>
                            <div className="text-[11px] text-[#B07A14] font-medium mt-1">
                              {act.proposedSchedule}
                            </div>
                          </td>

                          <td className="py-3.5 px-3 min-w-[140px] max-w-[190px] text-[#243247]">
                            {act.channel}
                          </td>

                          <td className="py-3.5 px-3 min-w-[180px] max-w-[240px]">
                            <div className="flex items-center gap-1.5 mb-1">
                              {member && (
                                <span
                                  className={`w-5 h-5 rounded-full ${member.avatarColor} text-white text-[9px] font-bold flex items-center justify-center shrink-0`}
                                >
                                  {member.initials}
                                </span>
                              )}
                              <span className="font-semibold text-[#102653]">
                                {act.responsibleOwner}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#64748B] leading-snug">
                              {act.originalOwnerRecord}
                            </div>
                          </td>

                          <td className="py-3.5 px-3 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setScheduleActivityFilter(act.id);
                                setActiveSubTab('schedule');
                              }}
                              className="text-left group cursor-pointer"
                            >
                              <div className="font-mono font-bold text-[#B07A14] group-hover:underline">
                                {occs.length} occurrence{occs.length === 1 ? '' : 's'}
                              </div>
                              <div className="text-[10px] text-[#64748B] mt-0.5">
                                {completedCount} completed
                                {simulationMode ? ` • ${simCount} sim` : ''} • {upcomingCount}{' '}
                                upcoming
                              </div>
                            </button>
                          </td>

                          <td className="py-3.5 px-3 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setViewingActivity(act)}
                                title="View Activity Details"
                                className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#64748B] hover:text-[#102653] border border-[#E2E8F0] cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setActivityToEdit(act);
                                  setIsActivityModalOpen(true);
                                }}
                                title="Edit Activity"
                                className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-amber-50 text-[#B07A14] border border-[#E2E8F0] cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenCreateMeeting(act.id, reportingDate)}
                                title="Add Extra Meeting Occurrence"
                                className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-blue-50 text-blue-700 border border-[#E2E8F0] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRequestDeleteActivity(act)}
                                title="Delete Activity"
                                className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-rose-50 text-rose-600 border border-[#E2E8F0] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {/* Expandable Occurrence List for this Activity */}
                        {isExpanded && (
                          <tr className="bg-[#F4F6F9]">
                            <td colSpan={8} className="px-6 py-4">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#B07A14]">
                                  All {occs.length} Scheduled Occurrences for {act.id} ({act.name})
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleOpenCreateMeeting(act.id, reportingDate)}
                                  className="text-[11px] px-2.5 py-1 rounded-lg bg-white hover:bg-[#EAF0F7] text-blue-700 font-semibold border border-[#CBD5E1] cursor-pointer"
                                >
                                  + Add Occurrence
                                </button>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {occs.map(({ meeting, effectiveStatus }) => (
                                  <button
                                    key={meeting.id}
                                    type="button"
                                    onClick={() => setViewingMeeting(meeting)}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono cursor-pointer transition-colors ${CALENDAR_CHIP_STYLES[effectiveStatus]}`}
                                  >
                                    {meeting.plannedMeetingDate} ({effectiveStatus})
                                  </button>
                                ))}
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
        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 5: ACTION ITEMS                                              */}
      {/* ================================================================= */}
      {activeSubTab === 'action_items' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 flex-1">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={actionSearch}
                    onChange={(e) => setActionSearch(e.target.value)}
                    placeholder="Search action items..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl pl-9 pr-3 py-2 text-xs text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>

                <select
                  value={actionStatusFilter}
                  onChange={(e) =>
                    setActionStatusFilter(
                      e.target.value as 'ALL' | ActionItemStatus | 'OVERDUE'
                    )
                  }
                  className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                  <option value="OVERDUE">Overdue Only</option>
                </select>

                <select
                  value={actionPriorityFilter}
                  onChange={(e) =>
                    setActionPriorityFilter(e.target.value as 'ALL' | ActionItemPriority)
                  }
                  className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
                >
                  <option value="ALL">All Priorities</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>

                <select
                  value={actionAssigneeFilter}
                  onChange={(e) => setActionAssigneeFilter(e.target.value)}
                  className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
                >
                  <option value="ALL">All Assignees</option>
                  {uniqueAssignees.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>

                <select
                  value={actionMeetingFilter}
                  onChange={(e) => setActionMeetingFilter(e.target.value)}
                  className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-xs text-[#243247] focus:outline-none focus:border-[#D99A24]"
                >
                  <option value="ALL">All Meetings</option>
                  {meetings.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.plannedMeetingDate} • {m.meetingTitle}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => handleOpenNewActionItem(meetings[0]?.id)}
                className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>Add Action Item</span>
              </button>
            </div>
          </div>

          {filteredActionItems.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center space-y-2 shadow-sm">
              <ListChecks className="w-8 h-8 text-[#94A3B8] mx-auto" />
              <div className="text-sm font-semibold text-[#102653]">No Action Items Recorded</div>
              <div className="text-xs text-[#64748B]">
                Add follow-up action items directly from any meeting occurrence or click Add Action
                Item above.
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#EAF0F7] border-b border-[#E2E8F0] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                      <th className="py-3.5 px-4">ID</th>
                      <th className="py-3.5 px-4">Action Description</th>
                      <th className="py-3.5 px-4">Related Meeting</th>
                      <th className="py-3.5 px-4">Assignee</th>
                      <th className="py-3.5 px-4">Due Date</th>
                      <th className="py-3.5 px-4">Priority</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] text-xs">
                    {filteredActionItems.map((item) => {
                      const isOverdue =
                        item.status !== 'Completed' &&
                        Boolean(item.dueDate && item.dueDate < reportingDate);
                      return (
                        <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                          <td className="py-3 px-4 font-mono font-semibold text-[#B07A14] whitespace-nowrap">
                            {item.id}
                          </td>
                          <td className="py-3 px-4 text-[#102653] font-medium min-w-[220px]">
                            {item.description}
                          </td>
                          <td className="py-3 px-4 text-[#243247] min-w-[180px]">
                            <div className="font-mono text-[10px] text-[#64748B]">
                              {item.meetingId}
                            </div>
                            <div>{item.meetingTitleSnapshot}</div>
                          </td>
                          <td className="py-3 px-4 text-[#243247] whitespace-nowrap">
                            {item.assignedTo}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`font-mono ${
                                isOverdue ? 'text-rose-600 font-bold' : 'text-[#243247]'
                              }`}
                            >
                              {item.dueDate}
                            </span>
                            {isOverdue && (
                              <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-semibold">
                                Overdue
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${PRIORITY_STYLES[item.priority]}`}
                            >
                              {item.priority}
                            </span>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <select
                              value={item.status}
                              onChange={(e) =>
                                handleInlineActionStatusChange(
                                  item.id,
                                  e.target.value as ActionItemStatus
                                )
                              }
                              className={`rounded-lg px-2 py-1 text-[11px] font-semibold focus:outline-none ${ACTION_STATUS_STYLES[item.status]}`}
                            >
                              <option value="Not Started">Not Started</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Completed">Completed</option>
                            </select>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setActionItemToEdit(item);
                                  setIsActionModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg bg-[#F4F6F9] hover:bg-amber-50 text-[#B07A14] border border-[#E2E8F0] cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRequestDeleteActionItem(item)}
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
        </div>
      )}

      {/* ================================================================= */}
      {/* MODALS                                                            */}
      {/* ================================================================= */}
      <ActivityFormModal
        isOpen={isActivityModalOpen}
        onClose={() => setIsActivityModalOpen(false)}
        activityToEdit={activityToEdit}
        teamMembers={teamMembers}
        milestones={milestones}
        onSave={handleSaveActivity}
      />

      <ActivityDetailsModal
        activity={viewingActivity}
        linkedMeetings={
          viewingActivity
            ? (meetingsByActivityId.get(viewingActivity.id) || []).map((x) => x.meeting)
            : []
        }
        proposedDatesCount={
          viewingActivity ? (meetingsByActivityId.get(viewingActivity.id) || []).length : 0
        }
        teamMembers={teamMembers}
        onClose={() => setViewingActivity(null)}
        onLogMeeting={(act) => handleOpenCreateMeeting(act.id, reportingDate)}
        onEdit={(act) => {
          setActivityToEdit(act);
          setIsActivityModalOpen(true);
        }}
        onApproveSchedule={handleApproveProposedSchedule}
      />

      <MeetingFormModal
        isOpen={isMeetingModalOpen}
        onClose={() => setIsMeetingModalOpen(false)}
        activities={activities}
        teamMembers={teamMembers}
        preselectedActivityId={preselectedActivityId}
        preselectedPlannedDate={preselectedPlannedDate}
        meetingToEdit={meetingToEdit}
        defaultDate={reportingDate}
        onSave={handleSaveMeeting}
      />

      <MeetingDetailsModal
        meeting={viewingMeeting}
        effectiveStatus={
          viewingMeeting
            ? getEffectiveMeetingStatus(viewingMeeting, reportingDate, simulationMode)
            : undefined
        }
        linkedActionItems={
          viewingMeeting ? actionItems.filter((ai) => ai.meetingId === viewingMeeting.id) : []
        }
        onClose={() => setViewingMeeting(null)}
        onAddActionItem={(mId) => handleOpenNewActionItem(mId)}
        onEditMeeting={(m) => handleOpenEditMeeting(m)}
        onMarkCompleted={handleMarkMeetingCompleted}
      />

      <ActionItemFormModal
        isOpen={isActionModalOpen}
        onClose={() => setIsActionModalOpen(false)}
        meetings={meetings}
        teamMembers={teamMembers}
        preselectedMeetingId={preselectedMeetingId}
        itemToEdit={actionItemToEdit}
        defaultDueDate={reportingDate}
        onSave={handleSaveActionItem}
      />

      <ConfirmDialogModal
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
