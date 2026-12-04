import React, { useState } from 'react';
import { 
  Search, 
  Bell, 
  BellRing,
  Calendar, 
  ShieldCheck, 
  UserCheck, 
  RefreshCw, 
  ChevronDown, 
  AlertTriangle,
  Clock,
  Sparkles,
  ExternalLink,
  X,
  LogOut,
  KeyRound,
  User,
  Lock,
  Briefcase,
  RotateCcw
} from 'lucide-react';
import { useProject } from '../../context/ProjectContext';
import { UserRole } from '../../types';
import { UserProfileModal } from '../auth/UserProfileModal';
import { ChangePasswordModal } from '../auth/ChangePasswordModal';
import { getRiskClassificationStyle } from '../../utils/riskClassification';

interface HeaderProps {
  onSearchSelect?: (type: string, id: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ onSearchSelect }) => {
  const { 
    projectInfo, 
    currentRole, 
    currentUser, 
    setCurrentRole, 
    setCurrentUser, 
    teamMembers,
    actualToday,
    simulatedDate,
    isSimulating,
    setSimulatedDate,
    resetToActualToday,
    taskMetrics,
    dynamicMetrics,
    budgetMetrics,
    risks,
    tasks,
    resetToInitialData,
    logout
  } = useProject();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);

  // Profile & Password Modals
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);

  // Search results
  const searchResults = searchQuery.trim().length > 1 ? {
    tasks: tasks.filter(t => 
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.wbsId && t.wbsId.includes(searchQuery))
    ).slice(0, 5),
    risks: risks.filter(r => 
      r.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
      r.description.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 3)
  } : null;

  // Active alerts count (actual confirmed overdue tasks, triggered risk alerts, or budget overrun only)
  const dynamicOverdueTasks = dynamicMetrics.classifiedTasks.filter(ct => ct.classification === 'Overdue');
  const triggeredRiskAlerts = Object.values(dynamicMetrics.riskMonitoringMap || {}).filter(
    (m) => m.state === 'Trigger Alert'
  );
  const isOverBudget = budgetMetrics.remainingBudget < 0;
  const nextMilestone = dynamicMetrics.milestoneProgressList.find(m => m.status !== 'Completed');
  const activeAlertCount =
    dynamicOverdueTasks.length + triggeredRiskAlerts.length + (isOverBudget ? 1 : 0);
  const hasActiveAlerts = activeAlertCount > 0;

  return (
    <header className="sticky top-0 z-30 shrink-0 bg-white text-[#243247] border-b border-[#E2E8F0] shadow-xs">
      <div className="px-4 lg:px-6 py-3 flex items-center justify-between gap-4">
        
        {/* Left: Project Branding & Institution Badges */}
        <div className="flex items-center gap-3 md:gap-5 min-w-0">
          {/* MASAR & MCIT Logos Combined Emblem (Preserved) */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-[#122347] border border-amber-500/30 px-2.5 py-1.5 rounded-lg shadow-inner">
              {/* MASAR Geometric Icon */}
              <div className="w-8 h-8 rounded-md bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 flex items-center justify-center shadow-sm">
                <svg viewBox="0 0 24 24" className="w-5 h-5 text-slate-950 font-black" fill="currentColor">
                  <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
                </svg>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-wider text-white">MASAR</span>
                  <span className="text-xs font-bold text-amber-400 bg-amber-400/10 px-1 rounded border border-amber-400/20">مسار</span>
                </div>
                <span className="text-[10px] text-slate-300 font-medium tracking-tight">Ain Shams Hub</span>
              </div>
            </div>

            {/* MCIT Crest Badge */}
            <div className="hidden sm:flex items-center gap-2 border-l border-[#E2E8F0] pl-3">
              <div className="w-7 h-7 rounded-full bg-[#EAF0F7] border border-[#CBD5E1] flex items-center justify-center p-1" title="Ministry of Communications and Information Technology">
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-[#102653]" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                  <path d="M2 12h20" />
                </svg>
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-[11px] font-semibold text-[#102653]">MCIT Egypt</span>
                <span className="text-[9px] text-[#64748B] font-arabic">وزارة الاتصالات وتكنولوجيا المعلومات</span>
              </div>
            </div>
          </div>

          {/* Project Active Period & University Indicator */}
          <div className="hidden xl:flex items-center gap-2 pl-3 border-l border-[#E2E8F0] text-xs text-[#243247]">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EAF0F7] border border-[#CBD5E1] text-[#102653]">
              <Calendar className="w-3.5 h-3.5 text-[#D99A24]" />
              <span>Project Period: <strong>2027</strong> (Jan 1 – Dec 31)</span>
            </span>
          </div>
        </div>

        {/* Center: Global Search */}
        <div className="flex-1 max-w-md relative hidden md:block">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              placeholder="Search official tasks (e.g. 'T05', 'UAT'), risks, WBS..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchDropdown(true);
              }}
              onFocus={() => setShowSearchDropdown(true)}
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg pl-9 pr-8 py-1.5 text-xs text-[#243247] placeholder-[#64748B] focus:outline-none focus:bg-white focus:border-[#D99A24] focus:ring-1 focus:ring-[#D99A24]/40 transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#243247]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Dropdown */}
          {showSearchDropdown && searchResults && (
            <div 
              className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#E2E8F0] rounded-lg shadow-xl py-2 z-50 text-xs"
              onMouseLeave={() => setShowSearchDropdown(false)}
            >
              <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-[#64748B] font-semibold border-b border-[#E2E8F0]">
                Matching Tasks ({searchResults.tasks.length})
              </div>
              {searchResults.tasks.length > 0 ? (
                searchResults.tasks.map(t => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setShowSearchDropdown(false);
                      onSearchSelect?.('task', t.id);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#EAF0F7] flex items-center justify-between text-[#243247] transition-colors"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span className="font-mono font-bold text-[#102653]">{t.id}</span>
                      <span className="truncate">{t.name}</span>
                    </div>
                    <span className="text-[10px] text-[#64748B] shrink-0 ml-2">{t.assignedTo}</span>
                  </button>
                ))
              ) : (
                <div className="px-3 py-2 text-[#64748B] italic">No tasks found</div>
              )}

              {searchResults.risks.length > 0 && (
                <>
                  <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-[#64748B] font-semibold border-t border-b border-[#E2E8F0] mt-1">
                    Matching Risks
                  </div>
                  {searchResults.risks.map(r => (
                    <button
                      key={r.id}
                      onClick={() => {
                        setShowSearchDropdown(false);
                        onSearchSelect?.('risk', r.id);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-[#EAF0F7] flex items-center justify-between text-[#243247]"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="font-mono font-bold text-rose-700">{r.id}</span>
                        <span className="truncate">{r.description}</span>
                      </div>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${getRiskClassificationStyle(r.score).registerBadgeClass}`}>{getRiskClassificationStyle(r.score).label}</span>
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        {/* Right: Simulated Date, Notifications, User Account Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Central Project Date Control (Admin Simulation vs Actual Today) */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border ${
              isSimulating
                ? 'bg-amber-50 border-[#D99A24]'
                : 'bg-[#EAF0F7] border-[#CBD5E1]'
            }`}
          >
            <Clock className={`w-3.5 h-3.5 ${isSimulating ? 'text-[#D99A24]' : 'text-emerald-600'}`} />
            <span className="hidden xl:inline text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-white border border-[#E2E8F0] text-[#102653]">
              {isSimulating ? 'As Of' : 'Today'}
            </span>

            {currentRole === 'project_manager' ? (
              <>
                <input
                  type="date"
                  value={simulatedDate}
                  onChange={(e) => {
                    if (e.target.value) setSimulatedDate(e.target.value);
                  }}
                  className="bg-transparent text-[#102653] font-semibold font-mono text-xs focus:outline-none cursor-pointer"
                  title={`Evaluation date (Today: ${actualToday})`}
                />
                {isSimulating && (
                  <button
                    type="button"
                    onClick={resetToActualToday}
                    className="ml-1 px-1.5 py-0.5 rounded bg-[#D99A24] hover:bg-[#C2861B] text-white text-[10px] font-semibold flex items-center gap-1 cursor-pointer"
                    title={`Reset to Today (${actualToday})`}
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    <span className="hidden lg:inline">Today</span>
                  </button>
                )}
              </>
            ) : (
              <span
                className="font-mono text-xs text-[#102653] font-semibold flex items-center gap-1"
                title={`Evaluation date (Today: ${actualToday})`}
              >
                <span>{simulatedDate}</span>
                <Lock className="w-3 h-3 text-[#64748B]" />
              </span>
            )}
          </div>

          {/* Notifications / Alarm Button */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`relative p-2 rounded-lg border transition-colors cursor-pointer ${
                hasActiveAlerts
                  ? 'bg-rose-50 hover:bg-rose-100 border-rose-300 text-rose-700 animate-alarm-flash'
                  : 'bg-[#F4F6F9] hover:bg-[#EAF0F7] border-[#E2E8F0] text-[#243247]'
              }`}
              title={
                hasActiveAlerts
                  ? `Active Project Alerts (${activeAlertCount})`
                  : 'Project Alerts & Notifications (All Clear)'
              }
            >
              {hasActiveAlerts ? (
                <BellRing className="w-4 h-4 text-rose-600 animate-alarm-ring" />
              ) : (
                <Bell className="w-4 h-4 text-[#102653]" />
              )}
              {hasActiveAlerts && (
                <>
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 opacity-75 animate-ping" />
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {activeAlertCount}
                  </span>
                </>
              )}
            </button>

            {/* Notifications Panel */}
            {showNotifications && (
              <div 
                className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white border border-[#E2E8F0] rounded-xl shadow-xl p-4 z-50 text-xs"
                onMouseLeave={() => setShowNotifications(false)}
              >
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={`w-4 h-4 ${hasActiveAlerts ? 'text-rose-600' : 'text-[#D99A24]'}`} />
                    <span className="font-semibold text-[#102653] text-sm">System Alerts & Deadlines</span>
                  </div>
                  {hasActiveAlerts ? (
                    <span className="text-[10px] bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded-full font-mono font-semibold">
                      {activeAlertCount} Active
                    </span>
                  ) : (
                    <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full font-semibold">
                      All Clear
                    </span>
                  )}
                </div>

                <div className="divide-y divide-[#E2E8F0] max-h-72 overflow-y-auto mt-2">
                  {dynamicOverdueTasks.length > 0 ? (
                    <div className="py-2.5 flex items-start gap-2.5 text-rose-700">
                      <div className="w-2 h-2 rounded-full bg-rose-600 mt-1 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#243247]">
                          {dynamicOverdueTasks.length} Overdue Task{dynamicOverdueTasks.length > 1 ? 's' : ''} as of {simulatedDate}
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          {dynamicOverdueTasks.slice(0, 2).map(ct => `${ct.task.id} (${ct.task.assignedTo})`).join(', ')}
                          {dynamicOverdueTasks.length > 2 ? ` +${dynamicOverdueTasks.length - 2} more` : ''}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="py-2.5 flex items-start gap-2.5 text-emerald-700">
                      <div className="w-2 h-2 rounded-full bg-emerald-600 mt-1 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#243247]">No Overdue Tasks</div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          {taskMetrics.completed} completed, {taskMetrics.inProgress} in progress as of {simulatedDate}.
                        </div>
                      </div>
                    </div>
                  )}

                  {triggeredRiskAlerts.length > 0 && (
                    <div className="py-2.5 flex items-start gap-2.5 text-rose-700">
                      <div className="w-2 h-2 rounded-full bg-rose-600 mt-1 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#243247]">
                          {triggeredRiskAlerts.length} Triggered Risk Alert{triggeredRiskAlerts.length > 1 ? 's' : ''}
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">
                          {triggeredRiskAlerts.slice(0, 2).map(m => `${m.riskId}: ${m.summary}`).join(' • ')}
                          {triggeredRiskAlerts.length > 2 ? ` +${triggeredRiskAlerts.length - 2} more` : ''}
                        </div>
                      </div>
                    </div>
                  )}

                  {nextMilestone && (
                    <div className="py-2.5 flex items-start gap-2.5 text-blue-700">
                      <div className="w-2 h-2 rounded-full bg-blue-600 mt-1 shrink-0" />
                      <div>
                        <div className="font-semibold text-[#243247]">
                          Active Milestone: {nextMilestone.id} ({nextMilestone.completedTasks}/{nextMilestone.totalTasks} Completed)
                        </div>
                        <div className="text-[11px] text-[#64748B] mt-0.5">{nextMilestone.shortName} • Planned end {nextMilestone.endDate}</div>
                      </div>
                    </div>
                  )}

                  <div className="py-2.5 flex items-start gap-2.5 text-emerald-700">
                    <div className={`w-2 h-2 rounded-full mt-1 shrink-0 ${budgetMetrics.remainingBudget < 0 ? 'bg-rose-600' : 'bg-emerald-600'}`} />
                    <div>
                      <div className="font-semibold text-[#243247]">
                        Budget Status: {budgetMetrics.remainingBudget < 0 ? 'Over Approved Limit' : 'Within Limit'}
                      </div>
                      <div className="text-[11px] text-[#64748B] mt-0.5">
                        {budgetMetrics.utilizationPercentage}% of EGP {budgetMetrics.approvedBudget.toLocaleString()} committed. Remaining: EGP {budgetMetrics.remainingBudget.toLocaleString()}.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Account & Role Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className="flex items-center gap-2 bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 transition-colors text-left cursor-pointer"
            >
              <div className={`w-7 h-7 rounded-full ${currentUser.avatarColor} text-white font-bold flex items-center justify-center text-xs shadow-xs`}>
                {currentUser.initials}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-xs font-semibold text-[#102653] flex items-center gap-1.5">
                  {currentUser.name}
                  {currentRole === 'project_manager' ? (
                    <span className="text-[9px] bg-amber-50 text-amber-800 border border-[#D99A24]/50 px-1 py-0.2 rounded font-semibold">PM</span>
                  ) : (
                    <span className="text-[9px] bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1] px-1 py-0.2 rounded font-semibold">Member</span>
                  )}
                </div>
                <div className="text-[10px] text-[#64748B] truncate max-w-[130px]">@{currentUser.username}</div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-[#64748B]" />
            </button>

            {/* User Account Menu Dropdown */}
            {showRoleMenu && (
              <div 
                className="absolute right-0 top-full mt-2 w-80 bg-white border border-[#E2E8F0] rounded-xl shadow-xl p-3 z-50 text-xs"
                onMouseLeave={() => setShowRoleMenu(false)}
              >
                {/* User info banner */}
                <div className="p-2.5 rounded-lg bg-[#EAF0F7] border border-[#CBD5E1] mb-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#102653] text-xs">{currentUser.name}</span>
                    <span className="font-mono text-[#B07A14] font-semibold text-[10px]">@{currentUser.username}</span>
                  </div>
                  <div className="text-[10px] text-[#64748B]">
                    Lead: <strong className="text-[#243247]">{currentUser.primaryResponsibility.split('&')[0]}</strong>
                  </div>
                </div>

                {/* Account Actions */}
                <div className="space-y-1 pb-2 border-b border-[#E2E8F0]">
                  <button
                    onClick={() => {
                      setShowRoleMenu(false);
                      setIsProfileModalOpen(true);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#EAF0F7] text-[#243247] flex items-center gap-2 transition-colors"
                  >
                    <User className="w-3.5 h-3.5 text-[#D99A24]" />
                    <span>My Profile & Lead Domain</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowRoleMenu(false);
                      setIsChangePasswordModalOpen(true);
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-[#EAF0F7] text-[#243247] flex items-center gap-2 transition-colors"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#102653]" />
                    <span>Change Password</span>
                  </button>
                </div>

                {/* Persona Switcher (For testing all accounts) */}
                <div className="py-2 border-b border-[#E2E8F0]">
                  <div className="text-[10px] uppercase tracking-wider text-[#64748B] font-bold mb-1.5 px-1">
                    Switch Account
                  </div>
                  <div className="space-y-1 max-h-44 overflow-y-auto pr-1">
                    {teamMembers.map(member => {
                      const isSelected = member.id === currentUser.id;
                      const isPM = member.systemRole === 'project_manager';

                      return (
                        <button
                          key={member.id}
                          onClick={() => {
                            setCurrentUser(member);
                            setShowRoleMenu(false);
                          }}
                          className={`w-full text-left p-1.5 rounded-lg flex items-center justify-between transition-colors ${
                            isSelected 
                              ? 'bg-amber-50 border border-[#D99A24] text-[#102653]' 
                              : 'hover:bg-[#F4F6F9] text-[#243247]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className={`w-5 h-5 rounded-full ${member.avatarColor} text-white font-bold text-[9px] flex items-center justify-center shrink-0`}>
                              {member.initials}
                            </div>
                            <div className="truncate">
                              <span className="font-semibold text-xs truncate block">{member.name}</span>
                              <span className="text-[9px] text-[#64748B] truncate block">@{member.username}</span>
                            </div>
                          </div>
                          {isPM && <span className="text-[9px] font-bold text-[#B07A14] shrink-0">PM</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Logout and Baseline Reset */}
                <div className="pt-2 flex items-center justify-between">
                  <button
                    onClick={() => {
                      setShowRoleMenu(false);
                      logout();
                    }}
                    className="text-xs text-rose-700 hover:text-rose-800 font-semibold flex items-center gap-1.5 px-1 py-1 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowRoleMenu(false);
                      setShowConfirmReset(true);
                    }}
                    className="text-[11px] text-[#64748B] hover:text-[#102653] flex items-center gap-1 transition-colors"
                    title="Reset all tasks, budget and team accounts to baseline"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reset Data</span>
                  </button>
                </div>

              </div>
            )}
          </div>

        </div>
      </div>

      {/* Role Notice Banner if in Team Member view */}
      {currentRole === 'team_member' && (
        <div className="bg-[#EAF0F7] border-t border-b border-[#CBD5E1] px-4 py-1.5 text-xs text-[#102653] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserCheck className="w-3.5 h-3.5 text-[#D99A24]" />
            <span>
              Signed in as <strong>{currentUser.name}</strong> (@{currentUser.username}) · <em>{currentUser.primaryResponsibility}</em>
            </span>
          </div>
          <button
            onClick={() => {
              const pm = teamMembers.find(m => m.systemRole === 'project_manager') || teamMembers[0];
              setCurrentUser(pm);
            }}
            className="text-[11px] font-bold text-[#102653] hover:text-[#D99A24] underline flex items-center gap-1 shrink-0 ml-3 cursor-pointer"
          >
            Switch to PM Aya Ashraf
          </button>
        </div>
      )}

      {/* Profile Modal */}
      <UserProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onOpenChangePassword={() => setIsChangePasswordModalOpen(true)}
      />

      {/* Change Password Modal */}
      <ChangePasswordModal
        isOpen={isChangePasswordModalOpen}
        onClose={() => setIsChangePasswordModalOpen(false)}
      />

      {/* Reset Confirmation Modal */}
      {showConfirmReset && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-md w-full p-5 text-[#243247] shadow-2xl">
            <div className="flex items-center gap-2 text-[#102653] mb-3">
              <RefreshCw className="w-5 h-5 text-[#D99A24] animate-spin" />
              <h3 className="font-bold text-base">Reset Project Data to Baseline?</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed mb-4">
              Restore all tasks, budget allocations, risks, milestones, and user accounts to the original project baseline?
            </p>
            <div className="flex justify-end gap-2 text-xs">
              <button
                onClick={() => setShowConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-[#243247] hover:bg-[#F4F6F9] font-medium"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  resetToInitialData();
                  setShowConfirmReset(false);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
