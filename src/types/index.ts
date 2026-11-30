/**
 * MASAR - University Career & Employability Hub
 * Project Management Types & Schemas
 */

export type UserRole = 'project_manager' | 'team_member';

export type TaskStatus = 
  | 'Not Updated'
  | 'Not Started'
  | 'In Progress'
  | 'Under Review'
  | 'Completed'
  | 'On Hold'
  | 'Delayed';

export type TaskPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type MilestoneId = 
  | 'M1'
  | 'M2'
  | 'M3'
  | 'M4'
  | 'M5'
  | 'M6'
  | 'M7'
  | 'M8'
  | 'M9';

export type ProjectMilestoneName = 
  | 'M1 – Project Initiation, Stakeholders & Partnerships'
  | 'M2 – Planning & Design'
  | 'M3 – Platform Development'
  | 'M4 – Integration & Partner Activation'
  | 'M5 – Testing & Pilot Preparation'
  | 'M6 – MASAR Pilot Launch'
  | 'M7 – Pilot Monitoring & Operation'
  | 'M8 – Pilot Evaluation'
  | 'M9 – Project Closure';

export type ProjectPhase = 
  | 'Phase 1: Initiation & Governance'
  | 'Phase 2: Platform Architecture & UX'
  | 'Phase 3: Core Hub Development'
  | 'Phase 4: Pilot Deployment & QA'
  | 'Phase 5: Launch & Handover';

export interface TaskComment {
  id: string;
  author: string;
  avatar?: string;
  timestamp: string;
  text: string;
}

export type TimeBasedTaskStatus = 
  | 'Completed'
  | 'In Progress'
  | 'Not Started'
  | 'Overdue';

export interface TaskHistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  status: TaskStatus;
  progress: number | null; // 0 - 100 when explicitly recorded, null if cleared
  actualStartDate?: string;
  actualFinishDate?: string;
  updatedBy: string;
  notes?: string;
}

export interface Task {
  id: string; // T01 to T39
  wbsId: string; // e.g. "1.1", "2.4"
  name: string;
  description: string;
  milestoneId: MilestoneId;
  milestone: string; // e.g. "M1 – Project Initiation, Stakeholders & Partnerships"
  phase?: string; // Phase reference
  assignedTo: string; // Assigned Task Owner (one of the 6 official members)
  supportingMembers?: string[]; // Supporting team members working on this activity
  startDate: string; // Planned Start Date (YYYY-MM-DD)
  dueDate: string; // Planned Finish Date (YYYY-MM-DD)
  actualStartDate?: string; // Actual Start Date (YYYY-MM-DD)
  actualFinishDate?: string; // Actual Finish Date (YYYY-MM-DD)
  dependencies: string[]; // Task IDs e.g. ["T01", "T02"]
  priority: TaskPriority;
  status: TaskStatus;
  documentStatus?: 'Complete' | 'Accepted'; // Exact status from official schedule document
  progress: number | null; // 0 - 100 when explicitly recorded, null when Not Updated
  effortHours: number; // Planned hours
  actualHours: number; // Logged hours
  isMilestone?: boolean;
  notes?: string;
  comments?: TaskComment[];
  history?: TaskHistoryEntry[];
  updatedAt?: string;
  lastUpdatedDate?: string;
  lastUpdatedBy?: string;
  lastUpdateNote?: string;
}

export interface TimeBasedTaskMetrics {
  total: number;
  updatedTasksCount: number; // Tasks with explicit progress update recorded on or before selectedDate
  notUpdatedCount: number; // Tasks with no recorded progress update on or before selectedDate
  progressNotUpdatedPastDueCount: number; // Subset of notUpdatedCount whose planned dueDate < selectedDate
  approved: number;
  completed: number; // Completed + Approved combined count for completion tracking
  completedOnly: number; // Completed without formal acceptance
  inProgress: number;
  overdue: number; // Confirmed incomplete tasks past planned dueDate ONLY
  upcoming: number; // Planned startDate > selectedDate without recorded start
  notStarted: number; // Explicitly confirmed Not Started (0%)
  notStartedInWindow: number; // Confirmed Not Started within schedule window
  dueTodayCount: number; // Tasks whose planned dueDate === selectedDate and not completed
  completionPercentage: number | null; // (completed / updatedTasksCount) * 100, or null if 0 updated
  effortWeightedProgress: number | null; // Effort-weighted actual progress % across updated tasks only, or null if 0 updated
  plannedCompletionPercentage: number; // Tasks with dueDate <= selectedDate / total
  plannedEffortPercentage: number; // Effort-weighted planned progress % as of selectedDate
}

export interface DynamicMilestoneProgress {
  id: MilestoneId;
  name: string;
  shortName: string;
  startDate: string;
  endDate: string;
  responsiblePerson: string;
  totalTasks: number;
  updatedTasks: number;
  notUpdatedTasks: number;
  progressNotUpdatedPastDueTasks: number;
  approvedTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
  upcomingTasks: number;
  notStartedTasks: number;
  isDueOnSelectedDate: boolean;
  completionPercentage: number | null;
  effortProgressPercentage: number | null;
  status:
    | 'Completed'
    | 'In Progress'
    | 'Not Started'
    | 'Overdue';
}

export type MemberWorkloadState = 'Inactive' | 'Overloaded' | 'Optimal' | 'Light Load' | 'Underutilized';

export interface MemberAccountability {
  memberId: string;
  name: string;
  role: string;
  avatarColor: string;
  initials: string;
  assignedTasks: Task[];
  totalAssigned: number;
  updatedCount: number;
  notUpdated: number;
  progressNotUpdatedPastDue: number;
  approved: number;
  completed: number;
  inProgress: number;
  overdue: number;
  upcoming: number;
  notStarted: number;
  completionPercentage: number | null;
  pendingCount: number;
  totalPlannedHours: number;
  activePeriodHours: number;
  remainingEffortHours: number;
  monthlyCapacity: number;
  workloadPercentage: number;
  isOverloaded: boolean;
  workloadState: MemberWorkloadState;
}

export type WbsActivityStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface DynamicWbsNodeProgress {
  code: string;
  status: WbsActivityStatus;
  totalTasks: number;
  updatedTasks: number;
  notUpdatedTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  notStartedTasks: number;
  progressPercentage: number | null;
  linkedTaskIds: string[];
}

export interface RiskScheduleMonitoring {
  riskId: string;
  state: 'Trigger Alert' | 'Active Watch' | 'Controls Verified' | 'Upcoming Watch' | 'Resolved';
  linkedTaskIds: string[];
  linkedMilestones: MilestoneId[];
  overdueTaskIds: string[];
  inProgressTaskIds: string[];
  overloadedMembers: string[];
  summary: string;
}

export type AccountStatus = 'active' | 'deactivated';

export interface TeamMember {
  id: string;
  name: string;
  username: string; // Unique username (e.g. aya.ashraf)
  systemRole: UserRole; // 'project_manager' | 'team_member' (determines application RBAC permissions)
  role: string; // Institutional title e.g. "Project Management & Risk Management Lead"
  jobTitle?: string; // Official Job Title displayed directly under Team Member Name
  primaryResponsibility: string; // Official primary coordination domain
  mainResponsibilities?: string[]; // Official bulleted Main Responsibilities list
  department: string;
  email: string;
  avatarColor: string;
  initials: string;
  capacityHoursPerWeek: number;
  accountStatus: AccountStatus; // 'active' | 'deactivated'
  passwordHash: string; // Salted cryptographic hash (never plain text)
  passwordSalt: string; // Cryptographic salt
  mustChangePassword?: boolean; // Required on first login or after PM reset
  phone?: string;
  bio?: string;
  lastLogin?: string;
}

export interface UserSession {
  token: string;
  userId: string;
  username: string;
  name: string;
  systemRole: UserRole;
  loginTime: string;
}

export type ExpenseCategory = 
  | 'Software & Cloud Infrastructure'
  | 'Technical Personnel & Development'
  | 'Content Development & Curriculum'
  | 'Lab Equipment & Campus Facilities'
  | 'Marketing, Training & Events'
  | 'Quality Audits & Contingency';

export interface ExpenseRecord {
  id: string;
  wbsPackage: string;
  category: ExpenseCategory;
  description: string;
  plannedAmount: number;
  actualAmount: number;
  committedAmount: number;
  paymentDate: string;
  invoiceNumber: string;
  vendor: string;
  status: 'Approved' | 'Paid' | 'Pending' | 'Committed';
  notes?: string;
}

export type RiskCategory = 'Technical' | 'Operational' | 'Financial' | 'Scope' | 'Strategic' | 'Compliance';
export type RiskResponseStrategy = 'Mitigate' | 'Avoid' | 'Transfer' | 'Accept';
export type RiskStatus = 'Active' | 'In Mitigation' | 'Monitored' | 'Resolved' | 'Closed';
export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Critical';

export interface RiskItem {
  id: string; // R1, R2...
  title?: string;
  description: string;
  category: RiskCategory;
  probability: number; // 1 to 5
  impact: number; // 1 to 5
  score: number; // probability * impact
  level: RiskLevel;
  owner: string;
  trigger?: string; // Document trigger condition
  responseStrategy: RiskResponseStrategy;
  mitigationPlan: string;
  contingencyPlan?: string;
  status: RiskStatus;
  updatedDate: string;
}

export interface Milestone {
  id: MilestoneId;
  name: string;
  shortName: string;
  wbsId?: string;
  relatedTaskIds: string[];
  plannedDate: string;
  actualDate?: string;
  responsiblePerson: string;
  status: 'Completed' | 'On Track' | 'At Risk' | 'Overdue';
  description: string;
  deliverables: string[];
}

export interface ProjectInfo {
  name: string;
  subtitle: string;
  type: string;
  pilotUniversity: string;
  partnerInstitution: string;
  startDate: string;
  endDate: string;
  approvedBudget: number; // 3,000,000 EGP
  currency: string;
  projectManager: string;
  teamSize: number;
  currentSimulatedDate: string; // for progress & delay evaluation
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  type: 'task' | 'budget' | 'risk' | 'milestone' | 'member';
}
