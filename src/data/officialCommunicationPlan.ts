export type CommunicationActivityStatus = 'Planned' | 'Scheduled' | 'Completed' | 'Cancelled';
export type SchedulingType = 'Fixed Date' | 'Recurring' | 'Event-Based' | 'Unscheduled';
export type ScheduleApprovalStatus = 'Proposed' | 'Approved' | 'Rescheduled';
export type MeetingStatus = 'Scheduled' | 'Completed' | 'Cancelled';
export type EffectiveMeetingStatus =
  | 'Completed'
  | 'Simulated Completed'
  | 'Upcoming'
  | 'Today'
  | 'Past / Due for Review'
  | 'Cancelled';
export type ActionItemPriority = 'High' | 'Medium' | 'Low';
export type ActionItemStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface RecurrencePattern {
  kind: 'weekly_monday' | 'twice_monthly_15_last_week' | 'custom_dates';
  startDate?: string; // YYYY-MM-DD
  endDate?: string;   // YYYY-MM-DD
  label: string;
}

export interface ProjectDeliverableRef {
  id: string;
  name: string;
  dueDate: string; // YYYY-MM-DD
  milestoneId: string;
}

export interface CommunicationActivity {
  id: string;
  order: number;
  name: string;
  audience: string;
  frequency: string;
  channel: string;
  ownerRole: string;
  responsibleOwner: string;
  expectedRecord: string;
  originalOwnerRecord: string;
  schedulingType: SchedulingType;
  proposedSchedule: string;
  proposedDates: string[]; // Explicit proposed dates (YYYY-MM-DD)
  recurrencePattern?: RecurrencePattern;
  scheduleApprovalStatus: ScheduleApprovalStatus;
  relatedMilestoneIds: string[];
  relatedDeliverables: string[];
  plannedDate: string; // Primary / first proposed date
  notes: string;
  status: CommunicationActivityStatus;
  isBaseline: boolean;
}

export interface MeetingRecord {
  id: string;
  activityId: string;
  activityNameSnapshot: string;
  meetingTitle: string;
  plannedMeetingDate: string; // YYYY-MM-DD
  actualMeetingDate: string;  // YYYY-MM-DD (recorded when manually completed/held)
  meetingTime: string;        // HH:mm
  meetingChannel: string;
  participants: string;
  responsiblePerson: string;
  status: MeetingStatus;
  minutesSummary: string;
  decisionsMade: string;
  issuesDiscussed: string;
  actionItemsSummary: string;
  followUpDate: string; // Optional YYYY-MM-DD
  isBaselineOccurrence: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CommunicationActionItem {
  id: string;
  description: string;
  assignedTo: string;
  dueDate: string; // YYYY-MM-DD
  priority: ActionItemPriority;
  status: ActionItemStatus;
  meetingId: string;
  meetingTitleSnapshot: string;
  createdAt: string;
  updatedAt: string;
}

export const BASELINE_MILESTONE_DATES: Record<string, string> = {
  M1: '2027-02-28',
  M2: '2027-03-31',
  M3: '2027-07-31',
  M4: '2027-09-30',
  M5: '2027-10-31',
  M6: '2027-11-01',
  M7: '2027-12-15',
  M8: '2027-12-23',
  M9: '2027-12-31',
};

export const OFFICIAL_PROJECT_DELIVERABLES: ProjectDeliverableRef[] = [
  { id: 'DEL-01', name: 'Project Charter', dueDate: '2027-01-14', milestoneId: 'M1' },
  { id: 'DEL-02', name: 'Stakeholder Register', dueDate: '2027-01-21', milestoneId: 'M1' },
  { id: 'DEL-03', name: 'Project Communication Plan', dueDate: '2027-01-31', milestoneId: 'M1' },
  { id: 'DEL-04', name: 'User & Market Research Report', dueDate: '2027-02-15', milestoneId: 'M1' },
  { id: 'DEL-05', name: 'Project Scope & Requirements Document', dueDate: '2027-02-28', milestoneId: 'M1' },
  { id: 'DEL-06', name: 'Project Risk Register', dueDate: '2027-03-07', milestoneId: 'M2' },
  { id: 'DEL-07', name: 'Activity List', dueDate: '2027-03-12', milestoneId: 'M2' },
  { id: 'DEL-08', name: 'WBS', dueDate: '2027-03-14', milestoneId: 'M2' },
  { id: 'DEL-09', name: 'Project Schedule Baseline', dueDate: '2027-03-19', milestoneId: 'M2' },
  { id: 'DEL-10', name: 'Project Budget / Cost Baseline', dueDate: '2027-03-24', milestoneId: 'M2' },
  { id: 'DEL-11', name: 'System Design & UI/UX Prototype', dueDate: '2027-03-31', milestoneId: 'M2' },
  { id: 'DEL-12', name: 'Partnership & Procurement Agreements', dueDate: '2027-05-21', milestoneId: 'M4' },
  { id: 'DEL-13', name: 'Platform Development Completion Report', dueDate: '2027-07-28', milestoneId: 'M3' },
  { id: 'DEL-14', name: 'Cybersecurity Testing & Validation Report', dueDate: '2027-10-12', milestoneId: 'M5' },
  { id: 'DEL-15', name: 'Integration & Functional Testing Report', dueDate: '2027-10-17', milestoneId: 'M5' },
  { id: 'DEL-16', name: 'Training Materials & User Onboarding', dueDate: '2027-10-20', milestoneId: 'M5' },
  { id: 'DEL-17', name: 'User Acceptance Testing Report', dueDate: '2027-10-26', milestoneId: 'M5' },
  { id: 'DEL-18', name: 'MASAR Platform Launch', dueDate: '2027-11-01', milestoneId: 'M6' },
  { id: 'DEL-19', name: 'Pilot Evaluation Report', dueDate: '2027-12-18', milestoneId: 'M8' },
  { id: 'DEL-20', name: 'Final Change Request Register', dueDate: '2027-12-23', milestoneId: 'M8' },
  { id: 'DEL-21', name: 'Project Closure Package & Lessons Learned', dueDate: '2027-12-29', milestoneId: 'M9' },
];

export const PROJECT_PHASE_MARKERS_2027 = [
  { month: '2027-01', label: 'Project Start & Charter (14 Jan)' },
  { month: '2027-02', label: 'Research & Requirements Baseline' },
  { month: '2027-03', label: 'Planning Baseline & UI/UX Design' },
  { month: '2027-04', label: 'Development & Partnerships Kickoff' },
  { month: '2027-05', label: 'Partnerships & Procurement (21 May)' },
  { month: '2027-06', label: 'Core Platform Engineering' },
  { month: '2027-07', label: 'Development Completion (28 Jul)' },
  { month: '2027-08', label: 'Integration & Environment Setup' },
  { month: '2027-09', label: 'Module Integration & Partner Activation' },
  { month: '2027-10', label: 'Security, QA, UAT (26 Oct) & Readiness (27 Oct)' },
  { month: '2027-11', label: 'Pilot Launch (1 Nov) & Monitoring' },
  { month: '2027-12', label: 'Pilot Evaluation (18 Dec) & Closure (29 Dec)' },
];

// ==========================================
// UTC DATE & RECURRENCE GENERATION HELPERS
// ==========================================
function parseUtcDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

function formatUtcDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateWeeklyMondayDates(startDate: string, endDate: string): string[] {
  if (!startDate || !endDate || startDate > endDate) return [];
  const start = parseUtcDate(startDate);
  const end = parseUtcDate(endDate);
  const day = start.getUTCDay();
  const offsetToMonday = (1 - day + 7) % 7;
  const cursor = new Date(start.getTime() + offsetToMonday * 86400000);

  const result: string[] = [];
  while (cursor.getTime() <= end.getTime()) {
    result.push(formatUtcDate(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 7);
  }
  return result;
}

/**
 * Generates two meetings per month (Jan–Dec 2027):
 * 1) 15th of each month
 * 2) Last working weekday (Mon–Fri) of each month (using 30 Dec for Dec so it precedes 31 Dec project finish)
 */
export function generateTwiceMonthlySupervisorDates(year = 2027): string[] {
  const result: string[] = [];
  for (let month = 0; month < 12; month++) {
    const midDate = `${year}-${String(month + 1).padStart(2, '0')}-15`;
    result.push(midDate);

    if (month === 11) {
      // Last working week of Dec 2027 (Thu 30 Dec, preceding Dec 31 year-end cutoff)
      result.push(`${year}-12-30`);
    } else {
      const lastDay = new Date(Date.UTC(year, month + 1, 0));
      while (lastDay.getUTCDay() === 0 || lastDay.getUTCDay() === 6) {
        lastDay.setUTCDate(lastDay.getUTCDate() - 1);
      }
      result.push(formatUtcDate(lastDay));
    }
  }
  return result;
}

export function getActivityProposedDates(
  activity: CommunicationActivity,
  projectStartDate = '2027-01-01',
  projectEndDate = '2027-12-31'
): string[] {
  const explicit = Array.isArray(activity.proposedDates)
    ? activity.proposedDates.filter(Boolean)
    : [];

  if (activity.recurrencePattern?.kind === 'weekly_monday') {
    const start = activity.recurrencePattern.startDate || projectStartDate;
    const end = activity.recurrencePattern.endDate || projectEndDate;
    return Array.from(new Set([...generateWeeklyMondayDates(start, end), ...explicit])).sort();
  }

  if (activity.recurrencePattern?.kind === 'twice_monthly_15_last_week') {
    return Array.from(new Set([...generateTwiceMonthlySupervisorDates(2027), ...explicit])).sort();
  }

  if (explicit.length > 0) {
    return Array.from(new Set(explicit)).sort();
  }

  return activity.plannedDate ? [activity.plannedDate] : [];
}

/**
 * Computes the dynamic display status of a MeetingRecord as of `reportingDate`,
 * cleanly separating verified actual completion from Simulated Project Progress.
 * Never mutates stored planned/actual dates or manualStatus.
 */
export function getEffectiveMeetingStatus(
  meeting: MeetingRecord,
  reportingDate: string,
  simulationMode: boolean
): EffectiveMeetingStatus {
  if (meeting.status === 'Completed') return 'Completed';
  if (meeting.status === 'Cancelled') return 'Cancelled';

  const comparisonDate = meeting.plannedMeetingDate || meeting.actualMeetingDate;
  if (!comparisonDate) return 'Upcoming';

  if (comparisonDate > reportingDate) return 'Upcoming';
  if (comparisonDate === reportingDate) return 'Today';
  return simulationMode ? 'Simulated Completed' : 'Past / Due for Review';
}

export const INITIAL_COMMUNICATION_ACTIVITIES: CommunicationActivity[] = [
  {
    id: 'CM-01',
    order: 1,
    name: 'Project Kick-off Meeting',
    audience: 'Project Team, Project Supervisor, and Project Sponsor Representative',
    frequency: 'Once, at project initiation',
    channel: 'Face-to-face meeting',
    ownerRole: 'Project Manager',
    responsibleOwner: 'Aya Ashraf',
    expectedRecord: 'Kick-off minutes, confirmed roles, initial action log',
    originalOwnerRecord: 'Project Manager – Kick-off minutes, confirmed roles, initial action log',
    schedulingType: 'Fixed Date',
    proposedSchedule: '14 January 2027',
    proposedDates: ['2027-01-14'],
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M1'],
    relatedDeliverables: ['Project Charter (14 Jan 2027)'],
    plannedDate: '2027-01-14',
    notes: 'Official project kick-off aligned with Project Charter.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-02',
    order: 2,
    name: 'Weekly Team Progress Meeting',
    audience: 'All MASAR team members',
    frequency: 'Weekly throughout the project',
    channel: 'Face-to-face meeting',
    ownerRole: 'Project Manager',
    responsibleOwner: 'Aya Ashraf',
    expectedRecord: 'Weekly progress update, action log, blockers and decisions',
    originalOwnerRecord: 'Project Manager – Weekly progress update, action log, blockers and decisions',
    schedulingType: 'Recurring',
    proposedSchedule: 'Every Monday from 4 January to 27 December 2027 (52 meetings)',
    proposedDates: generateWeeklyMondayDates('2027-01-04', '2027-12-27'),
    recurrencePattern: {
      kind: 'weekly_monday',
      startDate: '2027-01-04',
      endDate: '2027-12-27',
      label: 'Every Monday (4 Jan – 27 Dec 2027)',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9'],
    relatedDeliverables: ['All 2027 Weekly Deliverables & Milestones'],
    plannedDate: '2027-01-04',
    notes: 'Separate dated occurrence generated for every Monday across 2027.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-03',
    order: 3,
    name: 'Supervisor Progress Meeting',
    audience: 'Project Manager and Project Supervisor',
    frequency: 'Every month',
    channel: 'Online meeting; email for report circulation',
    ownerRole: 'Project Manager',
    responsibleOwner: 'Aya Ashraf',
    expectedRecord: 'Project status report, risks and issues update',
    originalOwnerRecord: 'Project Manager – Project status report, risks and issues update',
    schedulingType: 'Recurring',
    proposedSchedule: 'Twice monthly: 15th & last working week of each month (24 meetings)',
    proposedDates: generateTwiceMonthlySupervisorDates(2027),
    recurrencePattern: {
      kind: 'twice_monthly_15_last_week',
      startDate: '2027-01-01',
      endDate: '2027-12-31',
      label: '15th & last working week of every month (Jan – Dec 2027)',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9'],
    relatedDeliverables: ['Bi-monthly Supervisor Status & Risk Updates'],
    plannedDate: '2027-01-15',
    notes: 'Two planned meetings per month (15th and last working week); editable for weekends/holidays.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-04',
    order: 4,
    name: 'University Coordination Meeting',
    audience: 'Project Manager and Ain Shams University representatives',
    frequency: 'Every three months and when coordination is required',
    channel: 'Face-to-face; online meeting; formal email',
    ownerRole: 'Project Manager',
    responsibleOwner: 'Aya Ashraf',
    expectedRecord: 'Quarterly progress report, university feedback and coordination actions',
    originalOwnerRecord: 'Project Manager – Quarterly progress report, university feedback and coordination actions',
    schedulingType: 'Recurring',
    proposedSchedule: '28 January, 29 April, 29 July, 28 October 2027 (4 meetings)',
    proposedDates: ['2027-01-28', '2027-04-29', '2027-07-29', '2027-10-28'],
    recurrencePattern: {
      kind: 'custom_dates',
      label: 'Quarterly (28 Jan, 29 Apr, 29 Jul, 28 Oct 2027)',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M1', 'M3', 'M5', 'M6'],
    relatedDeliverables: [
      'Project Communication Plan (31 Jan 2027)',
      'Platform Development Completion Report (28 Jul 2027)',
      'MASAR Platform Launch (1 Nov 2027)',
    ],
    plannedDate: '2027-01-28',
    notes: 'Quarterly coordination checkpoints with Ain Shams University.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-05',
    order: 5,
    name: 'Sponsor Milestone Review Meeting',
    audience: 'Project Sponsor Representative, Project Manager, and relevant Team Leads',
    frequency: 'At the completion of each major milestone',
    channel: 'Face-to-face or online presentation',
    ownerRole: 'Project Manager',
    responsibleOwner: 'Aya Ashraf',
    expectedRecord: 'Milestone progress report, deliverable review, decisions and approvals',
    originalOwnerRecord: 'Project Manager – Milestone progress report, deliverable review, decisions and approvals',
    schedulingType: 'Recurring',
    proposedSchedule: '19 Mar, 21 May, 28 Jul, 26 Oct, 1 Nov, 18 Dec 2027 (6 meetings)',
    proposedDates: [
      '2027-03-19',
      '2027-05-21',
      '2027-07-28',
      '2027-10-26',
      '2027-11-01',
      '2027-12-18',
    ],
    recurrencePattern: {
      kind: 'custom_dates',
      label: 'Major Milestone Reviews (6 gates)',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M2', 'M3', 'M4', 'M5', 'M6', 'M8'],
    relatedDeliverables: [
      'Project Schedule Baseline (19 Mar 2027)',
      'Partnership & Procurement Agreements (21 May 2027)',
      'Platform Development Completion Report (28 Jul 2027)',
      'User Acceptance Testing Report (26 Oct 2027)',
      'MASAR Platform Launch (1 Nov 2027)',
      'Pilot Evaluation Report (18 Dec 2027)',
    ],
    plannedDate: '2027-03-19',
    notes: 'Aligned directly with major project milestones and deliverable gates.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-06',
    order: 6,
    name: 'Technical Development & Integration Meeting',
    audience: 'Technical Development, Cybersecurity, and QA Leads',
    frequency: 'Weekly during development and integration',
    channel: 'Face-to-face meeting',
    ownerRole: 'Technical Development Lead',
    responsibleOwner: 'Mai Rostom',
    expectedRecord: 'Development update, integration issues and technical action log',
    originalOwnerRecord: 'Technical Development Lead – Development update, integration issues and technical action log',
    schedulingType: 'Recurring',
    proposedSchedule: 'Every Monday from 5 April to 25 October 2027 (30 meetings)',
    proposedDates: generateWeeklyMondayDates('2027-04-05', '2027-10-25'),
    recurrencePattern: {
      kind: 'weekly_monday',
      startDate: '2027-04-05',
      endDate: '2027-10-25',
      label: 'Every Monday (5 Apr – 25 Oct 2027)',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M3', 'M4', 'M5'],
    relatedDeliverables: [
      'System Design & UI/UX Prototype (31 Mar 2027)',
      'Platform Development Completion Report (28 Jul 2027)',
      'Integration & Functional Testing Report (17 Oct 2027)',
    ],
    plannedDate: '2027-04-05',
    notes: 'Weekly engineering sync covering development, integration, and QA handoff.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-07',
    order: 7,
    name: 'Cybersecurity & Data Protection Review',
    audience: 'Cybersecurity Lead and Technical Development Lead',
    frequency: 'During security implementation and before pilot deployment',
    channel: 'Face-to-face meeting',
    ownerRole: 'Cybersecurity Lead',
    responsibleOwner: 'Merna Gamil',
    expectedRecord: 'Security review, identified vulnerabilities and corrective actions',
    originalOwnerRecord: 'Cybersecurity Lead – Security review, identified vulnerabilities and corrective actions',
    schedulingType: 'Recurring',
    proposedSchedule: '12 October, 20 October, and 27 October 2027 (3 meetings)',
    proposedDates: ['2027-10-12', '2027-10-20', '2027-10-27'],
    recurrencePattern: {
      kind: 'custom_dates',
      label: '12 Oct, 20 Oct & 27 Oct 2027',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M5', 'M6'],
    relatedDeliverables: [
      'Cybersecurity Testing & Validation Report (12 Oct 2027)',
      'MASAR Platform Launch (1 Nov 2027)',
    ],
    plannedDate: '2027-10-12',
    notes: 'Covers security validation, corrective actions, and pre-pilot readiness.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-08',
    order: 8,
    name: 'Quality Assurance & Testing Review',
    audience: 'QA Lead, Technical Development Lead, Cybersecurity Lead, and Project Manager',
    frequency: 'During testing and before User Acceptance Testing (UAT)',
    channel: 'Online or face-to-face meeting',
    ownerRole: 'QA Lead',
    responsibleOwner: 'Hagar Saadi',
    expectedRecord: 'Test results, defect log, corrective actions and testing summary',
    originalOwnerRecord: 'QA Lead – Test results, defect log, corrective actions and testing summary',
    schedulingType: 'Recurring',
    proposedSchedule: '17 October, 20 October, and 26 October 2027 (3 meetings)',
    proposedDates: ['2027-10-17', '2027-10-20', '2027-10-26'],
    recurrencePattern: {
      kind: 'custom_dates',
      label: '17 Oct, 20 Oct & 26 Oct 2027',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M5'],
    relatedDeliverables: [
      'Integration & Functional Testing Report (17 Oct 2027)',
      'User Acceptance Testing Report (26 Oct 2027)',
    ],
    plannedDate: '2027-10-17',
    notes: 'Covers testing results, defect triage, corrective actions, and UAT readiness.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-09',
    order: 9,
    name: 'Employer Partnership Meeting',
    audience: 'Business Development & Partnerships Lead, employers, and relevant team members',
    frequency: 'During initial partnership development; then quarterly or when required',
    channel: 'Online or face-to-face meeting; email follow-up',
    ownerRole: 'Business Development Lead',
    responsibleOwner: 'Mohamed Diaa',
    expectedRecord: 'Employer partnership records, job/internship opportunities and agreed actions',
    originalOwnerRecord: 'Business Development Lead – Employer partnership records, job/internship opportunities and agreed actions',
    schedulingType: 'Recurring',
    proposedSchedule: '28 Jan, 25 Feb, 25 Mar, 22 Apr, 20 May, 29 Jul, 28 Oct 2027 (7 meetings)',
    proposedDates: [
      '2027-01-28',
      '2027-02-25',
      '2027-03-25',
      '2027-04-22',
      '2027-05-20',
      '2027-07-29',
      '2027-10-28',
    ],
    recurrencePattern: {
      kind: 'custom_dates',
      label: 'Jan–May monthly + Jul & Oct follow-ups (7 meetings)',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M1', 'M2', 'M4'],
    relatedDeliverables: ['Partnership & Procurement Agreements (21 May 2027)'],
    plannedDate: '2027-01-28',
    notes: 'Employer onboarding Jan–May with Q3 and pre-launch follow-ups.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-10',
    order: 10,
    name: 'Training Provider Partnership Meeting',
    audience: 'Business Development & Partnerships Lead, training providers, and relevant team members',
    frequency: 'During initial partnership development; then quarterly or when required',
    channel: 'Online or face-to-face meeting; email follow-up',
    ownerRole: 'Business Development Lead',
    responsibleOwner: 'Mohamed Diaa',
    expectedRecord: 'Provider records, course information, discounts and agreed actions',
    originalOwnerRecord: 'Business Development Lead – Provider records, course information, discounts and agreed actions',
    schedulingType: 'Recurring',
    proposedSchedule: '1 Feb, 1 Mar, 1 Apr, 3 May, 21 May, 29 Jul, 28 Oct 2027 (7 meetings)',
    proposedDates: [
      '2027-02-01',
      '2027-03-01',
      '2027-04-01',
      '2027-05-03',
      '2027-05-21',
      '2027-07-29',
      '2027-10-28',
    ],
    recurrencePattern: {
      kind: 'custom_dates',
      label: 'Feb–May onboarding + Jul & Oct follow-ups (7 meetings)',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M1', 'M2', 'M4'],
    relatedDeliverables: ['Partnership & Procurement Agreements (21 May 2027)'],
    plannedDate: '2027-02-01',
    notes: 'Training provider negotiations, catalog onboarding, and quarterly follow-ups.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-11',
    order: 11,
    name: 'Mentorship Partner Coordination Meeting',
    audience: 'Business Development & Partnerships Lead, mentorship partners/providers, and relevant team members',
    frequency: 'During partnership setup and before mentorship activities; follow-up as needed',
    channel: 'Online meeting; email',
    ownerRole: 'Business Development Lead',
    responsibleOwner: 'Mohamed Diaa',
    expectedRecord: 'Mentor availability, mentorship arrangements and follow-up records',
    originalOwnerRecord: 'Business Development Lead – Mentor availability, mentorship arrangements and follow-up records',
    schedulingType: 'Recurring',
    proposedSchedule: '15 Feb, 15 Mar, 15 Apr, 15 May, 20 Oct, 28 Oct 2027 (6 meetings)',
    proposedDates: [
      '2027-02-15',
      '2027-03-15',
      '2027-04-15',
      '2027-05-15',
      '2027-10-20',
      '2027-10-28',
    ],
    recurrencePattern: {
      kind: 'custom_dates',
      label: 'Partnership setup & pre-launch mentorship alignment (6 meetings)',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M2', 'M4', 'M5'],
    relatedDeliverables: [
      'Partnership & Procurement Agreements (21 May 2027)',
      'Training Materials & User Onboarding (20 Oct 2027)',
    ],
    plannedDate: '2027-02-15',
    notes: 'Partnership setup checkpoints and pre-mentorship readiness.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-12',
    order: 12,
    name: 'Partner Performance Review',
    audience: 'Project Manager, Business Development & Partnerships Lead, and active partners',
    frequency: 'Every 3–6 months or at agreed review points',
    channel: 'Online or face-to-face meeting',
    ownerRole: 'Business Development Lead',
    responsibleOwner: 'Mohamed Diaa',
    expectedRecord: 'Partner performance summary, feedback, issues and improvement actions',
    originalOwnerRecord: 'Business Development Lead – Partner performance summary, feedback, issues and improvement actions',
    schedulingType: 'Recurring',
    proposedSchedule: '21 May and 20 October 2027 (2 meetings)',
    proposedDates: ['2027-05-21', '2027-10-20'],
    recurrencePattern: {
      kind: 'custom_dates',
      label: '21 May & 20 Oct 2027',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M4', 'M5'],
    relatedDeliverables: [
      'Partnership & Procurement Agreements (21 May 2027)',
      'Training Materials & User Onboarding (20 Oct 2027)',
    ],
    plannedDate: '2027-05-21',
    notes: 'Semi-annual partner performance evaluation.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-13',
    order: 13,
    name: 'Pilot Readiness Meeting',
    audience: 'Project Team, Project Supervisor, Sponsor Representative, and relevant University Representatives',
    frequency: 'Once, before pilot launch',
    channel: 'Face-to-face or online meeting',
    ownerRole: 'Project Manager',
    responsibleOwner: 'Aya Ashraf',
    expectedRecord: 'Pilot readiness checklist, UAT results, training and deployment status',
    originalOwnerRecord: 'Project Manager – Pilot readiness checklist, UAT results, training and deployment status',
    schedulingType: 'Fixed Date',
    proposedSchedule: '27 October 2027 (1 meeting)',
    proposedDates: ['2027-10-27'],
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M5', 'M6'],
    relatedDeliverables: [
      'User Acceptance Testing Report (26 Oct 2027)',
      'MASAR Platform Launch (1 Nov 2027)',
    ],
    plannedDate: '2027-10-27',
    notes: 'Main go/no-go readiness review before 1 November 2027 pilot launch.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-14',
    order: 14,
    name: 'Pilot Monitoring Meeting',
    audience: 'Project Team and relevant University Representatives',
    frequency: 'Weekly during pilot operation',
    channel: 'Online meeting',
    ownerRole: 'Project Manager',
    responsibleOwner: 'Aya Ashraf',
    expectedRecord: 'Weekly pilot progress report, registration statistics, issues and feedback',
    originalOwnerRecord: 'Project Manager – Weekly pilot progress report, registration statistics, issues and feedback',
    schedulingType: 'Recurring',
    proposedSchedule: 'Every Monday during November and December 2027 (9 meetings)',
    proposedDates: generateWeeklyMondayDates('2027-11-01', '2027-12-27'),
    recurrencePattern: {
      kind: 'weekly_monday',
      startDate: '2027-11-01',
      endDate: '2027-12-27',
      label: 'Every Monday (1 Nov – 27 Dec 2027)',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M6', 'M7'],
    relatedDeliverables: [
      'MASAR Platform Launch (1 Nov 2027)',
      'Pilot Evaluation Report (18 Dec 2027)',
    ],
    plannedDate: '2027-11-01',
    notes: 'Separate dated occurrence for every Monday during the pilot window.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-15',
    order: 15,
    name: 'Pilot Evaluation Meeting',
    audience: 'Project Team, Supervisor, Sponsor Representative, and University Representatives',
    frequency: 'At the end of the pilot',
    channel: 'Face-to-face or online presentation',
    ownerRole: 'Project Manager',
    responsibleOwner: 'Aya Ashraf',
    expectedRecord: 'Pilot evaluation report, KPI results, student feedback and lessons learned',
    originalOwnerRecord: 'Project Manager – Pilot evaluation report, KPI results, student feedback and lessons learned',
    schedulingType: 'Fixed Date',
    proposedSchedule: '18 December 2027 (1 meeting)',
    proposedDates: ['2027-12-18'],
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M8'],
    relatedDeliverables: ['Pilot Evaluation Report (18 Dec 2027)'],
    plannedDate: '2027-12-18',
    notes: 'Aligned with Pilot Evaluation Report deliverable.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-16',
    order: 16,
    name: 'Change Control Review Meeting',
    audience: 'Project Manager, relevant Team Leads, Supervisor and Sponsor Representative when approval is required',
    frequency: 'Whenever a significant change is proposed',
    channel: 'Online or face-to-face meeting; formal email for approval record',
    ownerRole: 'Project Manager',
    responsibleOwner: 'Aya Ashraf',
    expectedRecord: 'Change request, impact assessment, decision and change log',
    originalOwnerRecord: 'Project Manager – Change request, impact assessment, decision and change log',
    schedulingType: 'Event-Based',
    proposedSchedule: 'Checkpoints: 31 Mar, 31 May, 31 Jul, 30 Sep, 15 Dec 2027 + event-triggered',
    proposedDates: ['2027-03-31', '2027-05-31', '2027-07-31', '2027-09-30', '2027-12-15'],
    recurrencePattern: {
      kind: 'custom_dates',
      label: '5 planned checkpoints + event-triggered Change Requests',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M8', 'M9'],
    relatedDeliverables: ['Final Change Request Register (23 Dec 2027)'],
    plannedDate: '2027-03-31',
    notes: 'Includes 5 planned governance checkpoints plus ad-hoc sessions when a significant Change Request is submitted.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-17',
    order: 17,
    name: 'Issue & Risk Escalation Meeting',
    audience: 'Relevant team member, responsible Team Lead, Project Manager, and Supervisor when necessary',
    frequency: 'As soon as a critical issue, risk or blocker occurs',
    channel: 'Urgent online meeting, phone or agreed messaging channel',
    ownerRole: 'Issue/Risk Owner',
    responsibleOwner: 'Issue/Risk Owner',
    expectedRecord: 'Issue log, risk register update and corrective action',
    originalOwnerRecord: 'Issue/Risk Owner – Issue log, risk register update and corrective action',
    schedulingType: 'Event-Based',
    proposedSchedule: '12 monthly risk-review checkpoints (Jan–Dec 2027) + urgent escalations',
    proposedDates: [
      '2027-01-31',
      '2027-02-28',
      '2027-03-31',
      '2027-04-30',
      '2027-05-31',
      '2027-06-30',
      '2027-07-31',
      '2027-08-31',
      '2027-09-30',
      '2027-10-31',
      '2027-11-30',
      '2027-12-15',
    ],
    recurrencePattern: {
      kind: 'custom_dates',
      label: '12 monthly risk checkpoints + urgent issue escalations',
    },
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9'],
    relatedDeliverables: ['Project Risk Register (7 Mar 2027) & Escalation Logs'],
    plannedDate: '2027-01-31',
    notes: 'Includes 12 planned risk-review checkpoints plus urgent meetings whenever a critical issue or risk occurs.',
    status: 'Planned',
    isBaseline: true,
  },
  {
    id: 'CM-18',
    order: 18,
    name: 'Final Project Closure Meeting',
    audience: 'Project Team, Supervisor, and Project Sponsor Representative',
    frequency: 'Once, at project completion',
    channel: 'Face-to-face or final online presentation',
    ownerRole: 'Project Manager',
    responsibleOwner: 'Aya Ashraf',
    expectedRecord: 'Final project report, acceptance record, lessons learned and closure documentation',
    originalOwnerRecord: 'Project Manager – Final project report, acceptance record, lessons learned and closure documentation',
    schedulingType: 'Fixed Date',
    proposedSchedule: '29 December 2027 (1 meeting)',
    proposedDates: ['2027-12-29'],
    scheduleApprovalStatus: 'Proposed',
    relatedMilestoneIds: ['M9'],
    relatedDeliverables: ['Project Closure Package & Lessons Learned (29 Dec 2027)'],
    plannedDate: '2027-12-29',
    notes: 'Final closure review and handover sign-off.',
    status: 'Planned',
    isBaseline: true,
  },
];

/**
 * Generates all 174 individual dated MeetingRecord occurrences from the 18 baseline activities.
 * Used for initial population and "Restore Default Schedule" without duplicating on refresh.
 */
export function generateBaselineMeetingOccurrences(): MeetingRecord[] {
  const occurrences: MeetingRecord[] = [];
  const baseTimestamp = '2027-01-01T09:00:00.000Z';

  INITIAL_COMMUNICATION_ACTIVITIES.forEach((act) => {
    const dates = getActivityProposedDates(act, '2027-01-01', '2027-12-31');
    dates.forEach((dateStr, idx) => {
      const seqLabel =
        dates.length > 1 ? ` – Session ${idx + 1}` : '';
      const checkpointNote =
        act.id === 'CM-16'
          ? ' (Planned Change Control Checkpoint)'
          : act.id === 'CM-17'
            ? ' (Planned Risk Review Checkpoint)'
            : '';

      occurrences.push({
        id: `${act.id}-${dateStr}`,
        activityId: act.id,
        activityNameSnapshot: act.name,
        meetingTitle: `${act.name}${seqLabel}${checkpointNote}`,
        plannedMeetingDate: dateStr,
        actualMeetingDate: '',
        meetingTime: '10:00',
        meetingChannel: act.channel,
        participants: act.audience,
        responsiblePerson: act.responsibleOwner,
        status: 'Scheduled',
        minutesSummary: '',
        decisionsMade: '',
        issuesDiscussed: '',
        actionItemsSummary: '',
        followUpDate: '',
        isBaselineOccurrence: true,
        createdAt: baseTimestamp,
        updatedAt: baseTimestamp,
      });
    });
  });

  return occurrences.sort((a, b) => {
    const cmp = a.plannedMeetingDate.localeCompare(b.plannedMeetingDate);
    return cmp !== 0 ? cmp : a.activityId.localeCompare(b.activityId);
  });
}
