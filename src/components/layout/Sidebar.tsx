import React from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  CalendarRange, 
  DollarSign, 
  Users, 
  ShieldAlert, 
  Flag, 
  FileBarChart2, 
  ChevronLeft, 
  ChevronRight,
  School,
  Briefcase,
  UserCheck,
  Sparkles,
  Network,
  FileText,
  UsersRound,
  FolderOpen,
  ClipboardList,
  MessageSquare,
  GitPullRequest,
  FileSpreadsheet,
  PackageCheck,
  Award,
  Handshake,
  ClipboardCheck,
  FileSignature,
  TrendingUp
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';

export type NavigationTab = 
  | 'overview'
  | 'my_dashboard'
  | 'tasks'
  | 'deliverables_register'
  | 'schedule'
  | 'wbs'
  | 'charter'
  | 'scope'
  | 'requirements'
  | 'progress_monitoring'
  | 'quality_management'
  | 'budget'
  | 'resources'
  | 'communication'
  | 'risks'
  | 'change_requests'
  | 'issue_decision_log'
  | 'team_raci'
  | 'milestones'
  | 'reports'
  | 'approval_commitment'
  | 'project_closure'
  | 'stakeholder_engagement';

interface SidebarProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  collapsed,
  onToggleCollapse,
}) => {
  const { 
    taskMetrics, 
    dynamicMetrics,
    simulatedDate,
    isSimulating,
    budgetMetrics, 
    risks, 
    tasks, 
    currentRole, 
    currentUser, 
    teamMembers 
  } = useProject();

  const myAssignedCount = tasks.filter(t => t.assignedTo === currentUser.name).length;
  const completedMilestonesCount = dynamicMetrics.milestoneProgressList.filter(m => m.id !== 'M7' && m.status === 'Completed').length;
  const dynamicOverdueCount = dynamicMetrics.taskMetrics.overdue;
  const riskAlertCount = Object.values(dynamicMetrics.riskMonitoringMap || {}).filter(
    (m) => m.state === 'Trigger Alert'
  ).length;

  // Build nav items dynamically based on system role
  const navItems = currentRole === 'team_member' ? [
    {
      id: 'my_dashboard' as NavigationTab,
      label: 'My Personal Dashboard',
      shortLabel: 'My Tasks',
      icon: UserCheck,
      badge: `${myAssignedCount}`,
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Assigned Work & Progress',
    },
    {
      id: 'overview' as NavigationTab,
      label: 'Project Overview',
      shortLabel: 'Overview',
      icon: LayoutDashboard,
      badge: null,
      description: 'Ain Shams Hub Progress',
    },
    {
      id: 'charter' as NavigationTab,
      label: 'Project Charter',
      shortLabel: 'Charter',
      icon: FileText,
      badge: 'v1.0',
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'Official Scope & Mandate',
    },
    {
      id: 'resources' as NavigationTab,
      label: 'Team & Workload',
      shortLabel: 'Team',
      icon: Users,
      badge: `${teamMembers.length}`,
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'Workload & Responsibilities',
    },
    {
      id: 'stakeholder_engagement' as NavigationTab,
      label: 'Stakeholder & User Engagement',
      shortLabel: 'Stakeholders',
      icon: Handshake,
      badge: '11',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Groups, Needs & Engagement',
    },
    {
      id: 'scope' as NavigationTab,
      label: 'Scope Documents',
      shortLabel: 'Scope',
      icon: FolderOpen,
      badge: '17/16',
      badgeColor: 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40',
      description: 'In/Out Scope & Changes',
    },
    {
      id: 'requirements' as NavigationTab,
      label: 'Requirements',
      shortLabel: 'Reqs',
      icon: ClipboardList,
      badge: '43',
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'FR & NFR Baseline',
    },
    {
      id: 'wbs' as NavigationTab,
      label: 'Work Breakdown Structure',
      shortLabel: 'WBS',
      icon: Network,
      badge: dynamicMetrics.wbsProgress.root.progressPercentage !== null
        ? `${dynamicMetrics.wbsProgress.root.progressPercentage}%`
        : '—',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Hierarchical Scope Tree',
    },
    {
      id: 'tasks' as NavigationTab,
      label: 'Project Deliverables',
      shortLabel: 'Tasks',
      icon: CheckSquare,
      badge: `${tasks.length}`,
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'Official Activities & Kanban',
    },
    {
      id: 'deliverables_register' as NavigationTab,
      label: 'Deliverables Register',
      shortLabel: 'Deliverables',
      icon: PackageCheck,
      badge: 'Log',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Acceptance Criteria & Status',
    },
    {
      id: 'team_raci' as NavigationTab,
      label: 'Team & RACI Matrix',
      shortLabel: 'RACI',
      icon: UsersRound,
      badge: 'RACI',
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'Roles & RACI Matrix',
    },
    {
      id: 'milestones' as NavigationTab,
      label: 'Milestones & Roadmaps',
      shortLabel: 'Milestones',
      icon: Flag,
      badge: `${completedMilestonesCount}/8`,
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'Contractual Gates (M1–M9)',
    },
    {
      id: 'schedule' as NavigationTab,
      label: 'Schedule & Gantt Chart',
      shortLabel: 'Gantt',
      icon: CalendarRange,
      badge: null,
      description: 'Dependencies & Timeline',
    },
    {
      id: 'communication' as NavigationTab,
      label: 'Communication Management',
      shortLabel: 'Comms',
      icon: MessageSquare,
      badge: null,
      description: 'Meetings, Minutes & Actions',
    },
    {
      id: 'issue_decision_log' as NavigationTab,
      label: 'Issue, Assumption, Dependency & Decision Log',
      shortLabel: 'RAID Log',
      icon: FileSpreadsheet,
      badge: '41',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Issues, Assumptions & Decisions',
    },
    {
      id: 'progress_monitoring' as NavigationTab,
      label: 'Progress Monitoring & Reporting',
      shortLabel: 'Progress',
      icon: TrendingUp,
      badge: '3',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Status Reports & Trend',
    },
    {
      id: 'quality_management' as NavigationTab,
      label: 'Quality Management & Testing',
      shortLabel: 'Quality',
      icon: ClipboardCheck,
      badge: 'QA',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Quality Reqs & Test Register',
    },
    {
      id: 'change_requests' as NavigationTab,
      label: 'Change Requests',
      shortLabel: 'Changes',
      icon: GitPullRequest,
      badge: 'CR',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Change Control & Baselines',
    },
    {
      id: 'budget' as NavigationTab,
      label: 'Budget & EVM',
      shortLabel: 'Budget',
      icon: DollarSign,
      badge: `${(budgetMetrics.approvedBudget / 1000000).toFixed(1).replace(/\.0$/, '')}M EGP`,
      badgeColor: 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40',
      description: 'EVM, Expenses & Progress',
    },
    {
      id: 'reports' as NavigationTab,
      label: 'Reports & Audits',
      shortLabel: 'Reports',
      icon: FileBarChart2,
      badge: null,
      description: 'Institutional Analytics',
    },
    {
      id: 'project_closure' as NavigationTab,
      label: 'Project Closure & Lessons Learned',
      shortLabel: 'Closure',
      icon: Award,
      badge: 'Close',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Closure Record & Lessons',
    },
    {
      id: 'approval_commitment' as NavigationTab,
      label: 'Approval & Commitment',
      shortLabel: 'Approval',
      icon: FileSignature,
      badge: '7',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Sign-Off & Commitment',
    },
  ] : [
    {
      id: 'my_dashboard' as NavigationTab,
      label: 'My PM Dashboard',
      shortLabel: 'PM Tasks',
      icon: UserCheck,
      badge: `${myAssignedCount}`,
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Personal PM Deliverables',
    },
    {
      id: 'overview' as NavigationTab,
      label: 'Executive Overview',
      shortLabel: 'Overview',
      icon: LayoutDashboard,
      badge: null,
      description: 'KPIs, Health & Summary',
    },
    {
      id: 'charter' as NavigationTab,
      label: 'Project Charter',
      shortLabel: 'Charter',
      icon: FileText,
      badge: 'v1.0',
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'Official Scope & Mandate',
    },
    {
      id: 'resources' as NavigationTab,
      label: 'Team & User Accounts',
      shortLabel: 'Team',
      icon: Users,
      badge: `${teamMembers.length} Staff`,
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'Workload & Accounts',
    },
    {
      id: 'stakeholder_engagement' as NavigationTab,
      label: 'Stakeholder & User Engagement',
      shortLabel: 'Stakeholders',
      icon: Handshake,
      badge: '11',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Groups, Needs & Engagement',
    },
    {
      id: 'scope' as NavigationTab,
      label: 'Scope Documents',
      shortLabel: 'Scope',
      icon: FolderOpen,
      badge: '17/16',
      badgeColor: 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40',
      description: 'In/Out Scope & Changes',
    },
    {
      id: 'requirements' as NavigationTab,
      label: 'Requirements',
      shortLabel: 'Reqs',
      icon: ClipboardList,
      badge: '43',
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'FR & NFR Baseline',
    },
    {
      id: 'wbs' as NavigationTab,
      label: 'Work Breakdown Structure',
      shortLabel: 'WBS',
      icon: Network,
      badge: dynamicMetrics.wbsProgress.root.progressPercentage !== null
        ? `${dynamicMetrics.wbsProgress.root.progressPercentage}%`
        : '—',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Hierarchical Scope Tree',
    },
    {
      id: 'tasks' as NavigationTab,
      label: 'Task Management',
      shortLabel: 'Tasks',
      icon: CheckSquare,
      badge: `${tasks.length}`,
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'Official Activities & Kanban',
    },
    {
      id: 'deliverables_register' as NavigationTab,
      label: 'Deliverables Register',
      shortLabel: 'Deliverables',
      icon: PackageCheck,
      badge: 'Log',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Acceptance Criteria & Status',
    },
    {
      id: 'team_raci' as NavigationTab,
      label: 'Team & RACI Matrix',
      shortLabel: 'RACI',
      icon: UsersRound,
      badge: 'RACI',
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'Roles & RACI Matrix',
    },
    {
      id: 'milestones' as NavigationTab,
      label: 'Milestones & Roadmaps',
      shortLabel: 'Milestones',
      icon: Flag,
      badge: `${completedMilestonesCount}/8`,
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'Contractual Deliverables',
    },
    {
      id: 'schedule' as NavigationTab,
      label: 'Schedule & Gantt Chart',
      shortLabel: 'Gantt',
      icon: CalendarRange,
      badge: dynamicOverdueCount > 0 ? `${dynamicOverdueCount} Overdue` : null,
      badgeColor: 'bg-rose-500/30 text-rose-100 border border-rose-400/50',
      description: 'Dependencies & Timeline',
    },
    {
      id: 'communication' as NavigationTab,
      label: 'Communication Management',
      shortLabel: 'Comms',
      icon: MessageSquare,
      badge: null,
      description: 'Meetings, Minutes & Actions',
    },
    {
      id: 'issue_decision_log' as NavigationTab,
      label: 'Issue, Assumption, Dependency & Decision Log',
      shortLabel: 'RAID Log',
      icon: FileSpreadsheet,
      badge: '41',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Issues, Assumptions & Decisions',
    },
    {
      id: 'risks' as NavigationTab,
      label: 'Risk Register & 5x5',
      shortLabel: 'Risks',
      icon: ShieldAlert,
      badge: riskAlertCount > 0 ? `${riskAlertCount} Alert` : `${risks.length}`,
      badgeColor: riskAlertCount > 0
        ? 'bg-rose-500/30 text-rose-100 border border-rose-400/50'
        : 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Exposure Matrix & Mitigation',
    },
    {
      id: 'progress_monitoring' as NavigationTab,
      label: 'Progress Monitoring & Reporting',
      shortLabel: 'Progress',
      icon: TrendingUp,
      badge: '3',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Status Reports & Trend',
    },
    {
      id: 'quality_management' as NavigationTab,
      label: 'Quality Management & Testing',
      shortLabel: 'Quality',
      icon: ClipboardCheck,
      badge: 'QA',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Quality Reqs & Test Register',
    },
    {
      id: 'change_requests' as NavigationTab,
      label: 'Change Requests',
      shortLabel: 'Changes',
      icon: GitPullRequest,
      badge: 'CR',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Change Control & Baselines',
    },
    {
      id: 'budget' as NavigationTab,
      label: 'Budget Management',
      shortLabel: 'Budget',
      icon: DollarSign,
      badge: `${(budgetMetrics.approvedBudget / 1000000).toFixed(1).replace(/\.0$/, '')}M EGP`,
      badgeColor: 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40',
      description: 'Expenses, Commitments & CPI',
    },
    {
      id: 'reports' as NavigationTab,
      label: 'Reports & Analytics',
      shortLabel: 'Reports',
      icon: FileBarChart2,
      badge: 'Export',
      badgeColor: 'bg-white/15 text-white border border-white/20',
      description: 'Status, EVM & Exports',
    },
    {
      id: 'project_closure' as NavigationTab,
      label: 'Project Closure & Lessons Learned',
      shortLabel: 'Closure',
      icon: Award,
      badge: 'Close',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Closure Record & Lessons',
    },
    {
      id: 'approval_commitment' as NavigationTab,
      label: 'Approval & Commitment',
      shortLabel: 'Approval',
      icon: FileSignature,
      badge: '7',
      badgeColor: 'bg-[#D99A24]/25 text-[#FDE68A] border border-[#D99A24]/50',
      description: 'Sign-Off & Commitment',
    },
  ];

  return (
    <aside 
      className={`relative z-20 h-full min-h-0 shrink-0 flex flex-col bg-[#102653] border-r border-[#1B3A75] text-white transition-all duration-300 select-none ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      {/* Pilot University Context Banner */}
      {!collapsed ? (
        <div className="shrink-0 p-3.5 border-b border-white/10 bg-[#0B1C3F]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-[#D99A24]">
              <School className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-white tracking-wide truncate">Ain Shams University</div>
              <div className="text-[10px] text-[#F3C465] flex items-center gap-1 font-medium truncate">
                <Briefcase className="w-3 h-3 shrink-0" />
                <span>Career & Employability Hub</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="shrink-0 p-3 border-b border-white/10 flex justify-center text-[#D99A24]">
          <School className="w-5 h-5" />
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 min-h-0 py-3 px-2 space-y-1 overflow-y-auto overscroll-y-contain sidebar-scrollbar">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              title={collapsed ? `${item.label} - ${item.description}` : item.label}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all group relative cursor-pointer ${
                isActive
                  ? 'bg-[#D99A24] text-[#102653] font-bold shadow-sm'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              <Icon 
                className={`w-5 h-5 shrink-0 transition-colors ${
                  isActive ? 'text-[#102653]' : 'text-white/80 group-hover:text-white'
                }`} 
              />

              {!collapsed && (
                <div className="flex-1 min-w-0 flex items-center justify-between gap-1">
                  <div className="min-w-0">
                    <div className="text-xs leading-snug">{item.label}</div>
                    <div className={`text-[10px] truncate leading-tight ${
                      isActive ? 'text-[#102653]/80 font-medium' : 'text-white/65 font-normal'
                    }`}>
                      {item.description}
                    </div>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-semibold shrink-0 ml-1.5 ${
                      isActive
                        ? 'bg-[#102653] text-white border border-[#102653]'
                        : (item.badgeColor || 'bg-white/15 text-white')
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Status Bar in Sidebar Footer */}
      {!collapsed && (
        <div className="shrink-0 p-3 border-t border-white/10 bg-[#0B1C3F] text-[11px]">
          <div className="flex items-center gap-2 mb-1.5">
            <div className={`w-5 h-5 rounded-full ${currentUser.avatarColor} text-white font-bold text-[9px] flex items-center justify-center shrink-0`}>
              {currentUser.initials}
            </div>
            <div className="min-w-0">
              <span className="text-white font-bold truncate block">{currentUser.name}</span>
              <span className="text-white/65 text-[10px] truncate block font-mono">@{currentUser.username}</span>
            </div>
          </div>
          <div className="text-[10px] text-white/75 flex items-center justify-between pt-1 border-t border-white/10">
            <span>Role: <strong className="text-[#F3C465]">{currentRole === 'project_manager' ? 'PM' : 'Team Member'}</strong></span>
            <span>{myAssignedCount} Tasks</span>
          </div>
          <div className="text-[10px] text-white/75 flex items-center justify-between pt-1 mt-1 border-t border-white/10 font-mono">
            <span>{isSimulating ? 'As Of:' : 'Today:'}</span>
            <strong className={isSimulating ? 'text-[#F3C465]' : 'text-emerald-300'}>{simulatedDate}</strong>
          </div>
        </div>
      )}

      {/* Collapse Toggle Button */}
      <div className="shrink-0 p-2 border-t border-white/10 flex justify-end">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/85 hover:text-white transition-colors cursor-pointer"
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
