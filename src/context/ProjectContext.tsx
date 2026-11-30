import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { 
  Task, 
  TaskStatus,
  TeamMember, 
  ExpenseRecord, 
  RiskItem, 
  Milestone, 
  ProjectInfo, 
  ActivityLog, 
  UserRole,
  UserSession
} from '../types';
import { 
  INITIAL_PROJECT_INFO, 
  INITIAL_TEAM_MEMBERS, 
  INITIAL_TASKS, 
  INITIAL_EXPENSES, 
  INITIAL_RISKS, 
  INITIAL_MILESTONES, 
  INITIAL_ACTIVITY_LOGS 
} from '../data/initialData';
import { 
  verifyPassword, 
  hashPassword, 
  generateSalt, 
  generateSecureTempPassword, 
  hashPasswordSync 
} from '../services/authService';
import { calculateDynamicMetrics, getDeviceTodayDate } from '../utils/timeCalculations';
import { classifyRiskLevel } from '../utils/riskClassification';

interface TaskMetrics {
  total: number;
  updatedTasksCount: number;
  notUpdatedCount: number;
  progressNotUpdatedPastDueCount: number;
  approved: number;
  completed: number;
  completedOnly: number;
  inProgress: number;
  underReview: number;
  notStarted: number;
  onHold: number;
  delayed: number;
  overdue: number;
  upcoming: number;
  plannedEffortPercentage: number;
  criticalTotal: number;
}

export interface BudgetMetrics {
  approvedBudget: number;
  actualExpenditure: number;
  committedCosts: number;
  totalCommitment: number;
  remainingBudget: number;
  utilizationPercentage: number;
  plannedSpendingToDate: number;
  costVariance: number;
}

export interface NewMemberInput {
  name: string;
  username: string;
  email: string;
  role: string;
  primaryResponsibility: string;
  department: string;
  systemRole: UserRole;
  tempPassword?: string;
  capacityHoursPerWeek?: number;
}

interface ProjectContextType {
  projectInfo: ProjectInfo;
  tasks: Task[];
  teamMembers: TeamMember[];
  expenses: ExpenseRecord[];
  risks: RiskItem[];
  milestones: Milestone[];
  activityLogs: ActivityLog[];
  currentRole: UserRole;
  currentUser: TeamMember;
  actualToday: string;
  simulatedDate: string;
  isSimulating: boolean;
  taskMetrics: TaskMetrics;
  budgetMetrics: BudgetMetrics;
  overallProgress: number | null; // Weighted by effort hours across updated tasks only
  simpleAvgProgress: number | null;
  dynamicMetrics: ReturnType<typeof calculateDynamicMetrics>;
  
  // Authentication & Session
  isAuthenticated: boolean;
  mustChangePasswordPrompt: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  changePassword: (userId: string, newPassword: string, oldPassword?: string) => Promise<{ success: boolean; error?: string }>;
  dismissPasswordPrompt: () => void;
  
  // User & Role Switching (For Admin/Testing)
  setCurrentRole: (role: UserRole) => void;
  setCurrentUser: (member: TeamMember) => void;
  setSimulatedDate: (date: string) => void;
  resetToActualToday: () => void;
  
  // Team Management (PM Role)
  addTeamMember: (data: NewMemberInput) => Promise<{ success: boolean; error?: string; tempPassword?: string; member?: TeamMember }>;
  updateTeamMember: (id: string, updates: Partial<TeamMember>) => { success: boolean; error?: string };
  toggleAccountStatus: (id: string) => { success: boolean; error?: string };
  resetUserPassword: (userId: string) => Promise<{ success: boolean; error?: string; tempPassword?: string }>;
  
  // Task Actions
  canEditTaskProgress: (task: Task) => boolean;
  recordTaskProgress: (
    taskId: string,
    payload: {
      progress: number | null;
      updateDate?: string;
      notes?: string;
      status?: TaskStatus;
      clearProgress?: boolean;
    }
  ) => boolean;
  addTask: (task: Omit<Task, 'id'>) => boolean;
  updateTask: (id: string, updates: Partial<Task>) => boolean;
  deleteTask: (id: string) => boolean;
  addTaskComment: (taskId: string, text: string) => void;
  reassignTask: (taskId: string, newMemberName: string) => boolean;
  
  // Budget Actions
  addExpense: (expense: Omit<ExpenseRecord, 'id'>) => boolean;
  updateExpense: (id: string, updates: Partial<ExpenseRecord>) => boolean;
  deleteExpense: (id: string) => boolean;
  updateApprovedBudget: (newBudget: number) => void;
  
  // Risk Actions
  addRisk: (risk: Omit<RiskItem, 'id' | 'score' | 'level'>) => boolean;
  updateRisk: (id: string, updates: Partial<RiskItem>) => boolean;
  deleteRisk: (id: string) => boolean;
  
  // Milestone Actions
  updateMilestone: (id: string, updates: Partial<Milestone>) => void;
  
  // Member Actions
  updateMemberCapacity: (id: string, capacityHours: number) => void;
  
  // Reset
  resetToInitialData: () => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

const STORAGE_KEYS = {
  TASKS: 'masar_tasks_v7',
  EXPENSES: 'masar_expenses_v6',
  RISKS: 'masar_risks_v7',
  MILESTONES: 'masar_milestones_v6',
  PROJECT_INFO: 'masar_project_info_v6',
  ACTIVITIES: 'masar_activities_v6',
  TEAM_MEMBERS: 'masar_team_members_v6',
  SESSION: 'masar_auth_session_v6',
  SIM_DATE_OVERRIDE: 'masar_sim_date_override_v7',
};

export const ProjectProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [projectInfo, setProjectInfo] = useState<ProjectInfo>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PROJECT_INFO);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return {
          ...parsed,
          approvedBudget: INITIAL_PROJECT_INFO.approvedBudget,
        };
      } catch {
        return INITIAL_PROJECT_INFO;
      }
    }
    return INITIAL_PROJECT_INFO;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
    if (saved) {
      try {
        const parsed: Task[] = JSON.parse(saved);
        return parsed.map(t =>
          t.id === 'T08' && t.description?.includes('5,000,000')
            ? { ...t, description: t.description.replace(/5,000,000/g, '3,000,000') }
            : t
        );
      } catch {
        return INITIAL_TASKS;
      }
    }
    return INITIAL_TASKS;
  });

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TEAM_MEMBERS) || 
                  localStorage.getItem('masar_team_members_v5') || 
                  localStorage.getItem('masar_team_members_v4') || 
                  localStorage.getItem('masar_team_members_v3');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 6 && parsed[0].username) {
          return parsed.map((member: TeamMember) => {
            const official = INITIAL_TEAM_MEMBERS.find(m => m.id === member.id);
            if (!official) return member;
            return {
              ...member,
              jobTitle: member.jobTitle || official.jobTitle,
              mainResponsibilities:
                Array.isArray(member.mainResponsibilities) && member.mainResponsibilities.length > 0
                  ? member.mainResponsibilities
                  : official.mainResponsibilities,
            };
          });
        }
      } catch {
        // fallback to initial
      }
    }
    return INITIAL_TEAM_MEMBERS;
  });

  const [expenses, setExpenses] = useState<ExpenseRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.EXPENSES);
    return saved ? JSON.parse(saved) : INITIAL_EXPENSES;
  });

  const [risks, setRisks] = useState<RiskItem[]>(() => {
    const savedV7 = localStorage.getItem(STORAGE_KEYS.RISKS);
    if (savedV7) {
      try {
        const parsed: RiskItem[] = JSON.parse(savedV7);
        return parsed.map(r => {
          const score = r.probability * r.impact;
          return { ...r, score, level: classifyRiskLevel(score) };
        });
      } catch {
        return INITIAL_RISKS;
      }
    }
    const savedV6 = localStorage.getItem('masar_risks_v6');
    if (savedV6) {
      try {
        const parsed: RiskItem[] = JSON.parse(savedV6);
        return parsed.map(r => {
          const official = INITIAL_RISKS.find(o => o.id === r.id);
          const probability =
            (r.id === 'R13' || r.id === 'R16') && official ? official.probability : r.probability;
          const impact =
            (r.id === 'R13' || r.id === 'R16') && official ? official.impact : r.impact;
          const score = probability * impact;
          const base = { ...r, probability, impact, score, level: classifyRiskLevel(score) };
          return base.id === 'R11'
            ? {
                ...base,
                title: base.title ? base.title.replace(/EGP 5 million/g, 'EGP 3 million') : base.title,
                description: base.description.replace(/EGP 5 million/g, 'EGP 3 million'),
              }
            : base;
        });
      } catch {
        return INITIAL_RISKS;
      }
    }
    return INITIAL_RISKS;
  });

  const [milestones, setMilestones] = useState<Milestone[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MILESTONES);
    return saved ? JSON.parse(saved) : INITIAL_MILESTONES;
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITY_LOGS;
  });

  const [actualToday, setActualToday] = useState<string>(() => getDeviceTodayDate());

  // Refresh device date if the browser session crosses midnight or regains focus
  useEffect(() => {
    const syncToday = () => {
      const today = getDeviceTodayDate();
      setActualToday(prev => (prev === today ? prev : today));
    };
    const timer = window.setInterval(syncToday, 60000);
    window.addEventListener('focus', syncToday);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncToday);
    };
  }, []);

  const [simulatedOverride, setSimulatedOverride] = useState<string | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SIM_DATE_OVERRIDE);
    return saved && /^\d{4}-\d{2}-\d{2}$/.test(saved) ? saved : null;
  });

  const simulatedDate = simulatedOverride || actualToday;
  const isSimulating = !!simulatedOverride && simulatedOverride !== actualToday;

  // Session & Authentication state
  const [session, setSession] = useState<UserSession | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SESSION) || 
                  localStorage.getItem('masar_auth_session_v4') || 
                  localStorage.getItem('masar_auth_session_v3');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    // Default initial session is Aya Ashraf (Project Manager) for immediate review convenience
    return {
      token: `sess_${Date.now()}`,
      userId: 'm1',
      username: 'aya.ashraf',
      name: 'Aya Ashraf',
      systemRole: 'project_manager',
      loginTime: new Date().toISOString(),
    };
  });

  const [mustChangePasswordPrompt, setMustChangePasswordPrompt] = useState<boolean>(false);

  // Derive Current User and Current Role from authenticated session
  const currentUser = useMemo(() => {
    if (!session) return teamMembers[0];
    const found = teamMembers.find(m => m.id === session.userId || m.username === session.username);
    return found || teamMembers[0];
  }, [teamMembers, session]);

  const currentRole: UserRole = currentUser.systemRole || 'team_member';
  const isAuthenticated = !!session;

  // Persist state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TEAM_MEMBERS, JSON.stringify(teamMembers));
  }, [teamMembers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RISKS, JSON.stringify(risks));
  }, [risks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MILESTONES, JSON.stringify(milestones));
  }, [milestones]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    if (session) {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
  }, [session]);

  useEffect(() => {
    if (simulatedOverride) {
      localStorage.setItem(STORAGE_KEYS.SIM_DATE_OVERRIDE, simulatedOverride);
    } else {
      localStorage.removeItem(STORAGE_KEYS.SIM_DATE_OVERRIDE);
    }
  }, [simulatedOverride]);

  const logActivity = (action: string, target: string, type: ActivityLog['type']) => {
    const newLog: ActivityLog = {
      id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      actor: currentUser?.name || 'System',
      action,
      target,
      type,
    };
    setActivityLogs(prev => [newLog, ...prev.slice(0, 40)]);
  };

  const setSimulatedDate = (date: string) => {
    // Admin-only date simulation control (Project Manager role)
    if (currentRole !== 'project_manager') return;
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date === actualToday) {
      setSimulatedOverride(null);
      return;
    }
    setSimulatedOverride(date);
  };

  const resetToActualToday = () => {
    if (currentRole !== 'project_manager') return;
    setSimulatedOverride(null);
  };

  // Direct switch functions for manual role override or switching personas
  const setCurrentUser = (member: TeamMember) => {
    const newSession: UserSession = {
      token: `sess_${Date.now()}`,
      userId: member.id,
      username: member.username,
      name: member.name,
      systemRole: member.systemRole,
      loginTime: new Date().toISOString(),
    };
    setSession(newSession);
    if (member.mustChangePassword) {
      setMustChangePasswordPrompt(true);
    }
  };

  const setCurrentRole = (role: UserRole) => {
    // Updates systemRole of currentUser in team list
    setTeamMembers(prev => prev.map(m => m.id === currentUser.id ? { ...m, systemRole: role } : m));
    if (session) {
      setSession({ ...session, systemRole: role });
    }
  };

  // ==========================================
  // AUTHENTICATION: LOGIN, LOGOUT & PASSWORDS
  // ==========================================
  const login = async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const cleanUser = username.trim().toLowerCase();
    const user = teamMembers.find(m => m.username.toLowerCase() === cleanUser || m.email.toLowerCase() === cleanUser);

    if (!user) {
      return { success: false, error: 'User account not found. Please check your username.' };
    }

    if (user.accountStatus === 'deactivated') {
      return { 
        success: false, 
        error: 'This account has been deactivated by the Project Manager. Please contact Aya Ashraf.' 
      };
    }

    const isValid = await verifyPassword(password, user.passwordSalt, user.passwordHash);
    if (!isValid) {
      return { success: false, error: 'Incorrect password. Passwords are case-sensitive.' };
    }

    // Update lastLogin
    const nowIso = new Date().toISOString();
    setTeamMembers(prev => prev.map(m => m.id === user.id ? { ...m, lastLogin: nowIso } : m));

    // Establish session
    const newSession: UserSession = {
      token: `tok_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      userId: user.id,
      username: user.username,
      name: user.name,
      systemRole: user.systemRole,
      loginTime: nowIso,
    };
    setSession(newSession);

    logActivity(`User authenticated`, `${user.name} (${user.username})`, 'member');

    if (user.mustChangePassword) {
      setMustChangePasswordPrompt(true);
    }

    return { success: true };
  };

  const logout = () => {
    const prevName = currentUser.name;
    setSession(null);
    setMustChangePasswordPrompt(false);
    logActivity(`User logged out`, prevName, 'member');
  };

  const changePassword = async (
    userId: string, 
    newPassword: string, 
    oldPassword?: string
  ): Promise<{ success: boolean; error?: string }> => {
    const user = teamMembers.find(m => m.id === userId);
    if (!user) return { success: false, error: 'User not found' };

    // If oldPassword is provided (self-change), verify it
    if (oldPassword) {
      const isOldValid = await verifyPassword(oldPassword, user.passwordSalt, user.passwordHash);
      if (!isOldValid) {
        return { success: false, error: 'Current password is not correct.' };
      }
    }

    if (newPassword.length < 8) {
      return { success: false, error: 'New password must be at least 8 characters long.' };
    }

    // Generate fresh salt and compute cryptographic hash
    const freshSalt = generateSalt();
    const newHash = await hashPassword(newPassword, freshSalt);

    setTeamMembers(prev => prev.map(m => {
      if (m.id === userId) {
        return {
          ...m,
          passwordSalt: freshSalt,
          passwordHash: newHash,
          mustChangePassword: false,
        };
      }
      return m;
    }));

    setMustChangePasswordPrompt(false);
    logActivity(`Password updated`, `Account ${user.username}`, 'member');
    return { success: true };
  };

  const dismissPasswordPrompt = () => {
    setMustChangePasswordPrompt(false);
  };

  // ==========================================
  // PROJECT MANAGER TEAM MANAGEMENT
  // ==========================================
  const addTeamMember = async (
    data: NewMemberInput
  ): Promise<{ success: boolean; error?: string; tempPassword?: string; member?: TeamMember }> => {
    if (currentRole !== 'project_manager') {
      return { success: false, error: 'Access denied: Only the Project Manager can add team members.' };
    }

    const cleanUsername = data.username.trim().toLowerCase();
    if (!cleanUsername) {
      return { success: false, error: 'Username is required.' };
    }

    // Verify uniqueness
    const exists = teamMembers.some(m => m.username.toLowerCase() === cleanUsername);
    if (exists) {
      return { success: false, error: `Username "${cleanUsername}" is already taken. Please choose another.` };
    }

    const emailExists = teamMembers.some(m => m.email.toLowerCase() === data.email.trim().toLowerCase());
    if (emailExists) {
      return { success: false, error: `Email "${data.email}" is already registered to another member.` };
    }

    const tempPassword = data.tempPassword || generateSecureTempPassword();
    const salt = generateSalt();
    const passwordHash = await hashPassword(tempPassword, salt);

    // Compute initials & avatar color
    const parts = data.name.trim().split(' ');
    const initials = parts.length > 1 ? `${parts[0][0]}${parts[1][0]}`.toUpperCase() : data.name.substring(0, 2).toUpperCase();
    const colorPalette = ['bg-indigo-700', 'bg-blue-700', 'bg-purple-700', 'bg-teal-700', 'bg-emerald-700', 'bg-amber-600', 'bg-cyan-700'];
    const avatarColor = colorPalette[teamMembers.length % colorPalette.length];

    const newMember: TeamMember = {
      id: `m${Date.now()}`,
      name: data.name.trim(),
      username: cleanUsername,
      systemRole: data.systemRole || 'team_member',
      role: data.role.trim(),
      primaryResponsibility: data.primaryResponsibility.trim(),
      department: data.department.trim(),
      email: data.email.trim().toLowerCase(),
      avatarColor,
      initials,
      capacityHoursPerWeek: data.capacityHoursPerWeek || 40,
      accountStatus: 'active',
      passwordSalt: salt,
      passwordHash,
      mustChangePassword: true,
      phone: '',
      bio: '',
    };

    setTeamMembers(prev => [...prev, newMember]);
    logActivity(`Added team member`, `${newMember.name} (@${newMember.username})`, 'member');

    return { 
      success: true, 
      tempPassword, 
      member: newMember 
    };
  };

  const updateTeamMember = (id: string, updates: Partial<TeamMember>): { success: boolean; error?: string } => {
    // Only PM can update other members; members can update their own phone/bio
    const isSelf = id === currentUser.id;
    if (currentRole !== 'project_manager' && !isSelf) {
      return { success: false, error: 'Access denied: You cannot edit other member profiles.' };
    }

    // Check username uniqueness if changing username
    if (updates.username) {
      const clean = updates.username.trim().toLowerCase();
      const duplicate = teamMembers.some(m => m.id !== id && m.username.toLowerCase() === clean);
      if (duplicate) {
        return { success: false, error: `Username "${clean}" is already taken.` };
      }
      updates.username = clean;
    }

    // Disallow team members from changing their own systemRole
    if (currentRole !== 'project_manager' && updates.systemRole && updates.systemRole !== currentUser.systemRole) {
      return { success: false, error: 'Team members cannot change their own system role.' };
    }

    setTeamMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
    logActivity(`Updated member profile`, updates.name || id, 'member');
    return { success: true };
  };

  const toggleAccountStatus = (id: string): { success: boolean; error?: string } => {
    if (currentRole !== 'project_manager') {
      return { success: false, error: 'Access denied: Only Project Manager can activate/deactivate accounts.' };
    }

    const target = teamMembers.find(m => m.id === id);
    if (!target) return { success: false, error: 'Member not found.' };

    // Prevent deactivating own account if only PM
    if (id === currentUser.id && target.systemRole === 'project_manager') {
      return { success: false, error: 'You cannot deactivate your own active Project Manager account.' };
    }

    const nextStatus = target.accountStatus === 'active' ? 'deactivated' : 'active';
    setTeamMembers(prev => prev.map(m => m.id === id ? { ...m, accountStatus: nextStatus } : m));
    logActivity(`Account status changed`, `${target.name} is now ${nextStatus}`, 'member');
    return { success: true };
  };

  const resetUserPassword = async (userId: string): Promise<{ success: boolean; error?: string; tempPassword?: string }> => {
    if (currentRole !== 'project_manager') {
      return { success: false, error: 'Access denied: Only Project Manager can reset user passwords.' };
    }

    const target = teamMembers.find(m => m.id === userId);
    if (!target) return { success: false, error: 'User not found.' };

    const tempPassword = generateSecureTempPassword();
    const salt = generateSalt();
    const hash = await hashPassword(tempPassword, salt);

    setTeamMembers(prev => prev.map(m => {
      if (m.id === userId) {
        return {
          ...m,
          passwordSalt: salt,
          passwordHash: hash,
          mustChangePassword: true,
        };
      }
      return m;
    }));

    logActivity(`Reset user password`, `Generated temporary credentials for ${target.name}`, 'member');
    return { success: true, tempPassword };
  };

  // ==========================================
  // PROGRESS & EARNED VALUE CALCULATIONS
  // ==========================================
  const dynamicMetrics = useMemo(() => {
    return calculateDynamicMetrics(
      tasks,
      milestones,
      teamMembers,
      simulatedDate,
      INITIAL_PROJECT_INFO.currentSimulatedDate,
      risks
    );
  }, [tasks, milestones, teamMembers, simulatedDate, risks]);

  const overallProgress = dynamicMetrics.effortWeightedProgress;
  const simpleAvgProgress = dynamicMetrics.simpleAvgProgress;

  const taskMetrics: TaskMetrics = useMemo(() => {
    let criticalTotal = 0;
    let underReview = 0;
    let onHold = 0;

    tasks.forEach(task => {
      if (task.priority === 'Critical') criticalTotal++;
      if (task.status === 'Under Review') underReview++;
      if (task.status === 'On Hold') onHold++;
    });

    return {
      total: dynamicMetrics.taskMetrics.total,
      updatedTasksCount: dynamicMetrics.taskMetrics.updatedTasksCount,
      notUpdatedCount: dynamicMetrics.taskMetrics.notUpdatedCount,
      progressNotUpdatedPastDueCount: dynamicMetrics.taskMetrics.progressNotUpdatedPastDueCount,
      approved: dynamicMetrics.taskMetrics.approved,
      completed: dynamicMetrics.taskMetrics.completed,
      completedOnly: dynamicMetrics.taskMetrics.completedOnly,
      inProgress: dynamicMetrics.taskMetrics.inProgress,
      underReview,
      notStarted: dynamicMetrics.taskMetrics.notStarted,
      onHold,
      delayed: dynamicMetrics.taskMetrics.overdue,
      overdue: dynamicMetrics.taskMetrics.overdue,
      upcoming: dynamicMetrics.taskMetrics.upcoming,
      plannedEffortPercentage: dynamicMetrics.taskMetrics.plannedEffortPercentage,
      criticalTotal,
    };
  }, [tasks, dynamicMetrics]);

  const budgetMetrics: BudgetMetrics = useMemo(() => {
    const approvedBudget = projectInfo.approvedBudget; // 3,000,000 EGP
    let actualExpenditure = 0;
    let committedCosts = 0;
    let plannedSpendingToDate = 0;

    expenses.forEach(exp => {
      if (exp.paymentDate > simulatedDate) return;
      actualExpenditure += exp.actualAmount;
      if (exp.status === 'Committed' || exp.status === 'Approved') {
        committedCosts += (exp.committedAmount - exp.actualAmount > 0 ? exp.committedAmount - exp.actualAmount : 0);
      }
      plannedSpendingToDate += exp.plannedAmount;
    });

    const totalCommitment = actualExpenditure + committedCosts;
    const remainingBudget = approvedBudget - totalCommitment;
    const utilizationPercentage = approvedBudget > 0 ? Math.round((totalCommitment / approvedBudget) * 1000) / 10 : 0;
    const costVariance = plannedSpendingToDate - totalCommitment;

    return {
      approvedBudget,
      actualExpenditure,
      committedCosts,
      totalCommitment,
      remainingBudget,
      utilizationPercentage,
      plannedSpendingToDate,
      costVariance,
    };
  }, [expenses, projectInfo.approvedBudget, simulatedDate]);

  // ==========================================
  // TASK ACTIONS (ENFORCING RBAC PERMISSIONS)
  // ==========================================
  const canEditTaskProgress = (task: Task): boolean => {
    if (currentRole === 'project_manager') return true;
    if (task.assignedTo === currentUser.name) return true;
    return (task.supportingMembers || []).includes(currentUser.name);
  };

  const recordTaskProgress = (
    taskId: string,
    payload: {
      progress: number | null;
      updateDate?: string;
      notes?: string;
      status?: TaskStatus;
      clearProgress?: boolean;
    }
  ): boolean => {
    const target = tasks.find(t => t.id === taskId);
    if (!target) return false;
    if (!canEditTaskProgress(target)) return false;

    const effectiveDate =
      payload.updateDate && /^\d{4}-\d{2}-\d{2}$/.test(payload.updateDate)
        ? payload.updateDate
        : simulatedDate;
    const trimmedNotes = payload.notes?.trim() || undefined;

    if (payload.clearProgress || payload.progress === null) {
      const clearEntry = {
        id: `hist_${taskId}_${Date.now()}`,
        date: effectiveDate,
        status: 'Not Updated' as TaskStatus,
        progress: null,
        updatedBy: currentUser.name,
        notes: trimmedNotes || 'Progress cleared to Not Updated',
      };

      setTasks(prev =>
        prev.map(t =>
          t.id === taskId
            ? {
                ...t,
                status: 'Not Updated',
                progress: null,
                actualStartDate: undefined,
                actualFinishDate: undefined,
                lastUpdatedDate: effectiveDate,
                lastUpdatedBy: currentUser.name,
                lastUpdateNote: trimmedNotes,
                updatedAt: new Date().toISOString(),
                history: [...(t.history || []), clearEntry],
              }
            : t
        )
      );
      logActivity(`Cleared task progress ${taskId}`, `Reset to Not Updated (${effectiveDate})`, 'task');
      return true;
    }

    const nextProgress = Math.max(0, Math.min(100, Math.round(Number(payload.progress))));
    if (Number.isNaN(nextProgress)) return false;

    let nextStatus: TaskStatus;
    if (nextProgress === 100) {
      nextStatus = 'Completed';
    } else if (payload.status && payload.status !== 'Not Updated' && payload.status !== 'Completed') {
      nextStatus = payload.status;
    } else if (nextProgress === 0) {
      nextStatus = 'Not Started';
    } else {
      nextStatus = 'In Progress';
    }

    const nextActualStartDate =
      nextProgress > 0 ? target.actualStartDate || effectiveDate : target.actualStartDate;
    const nextActualFinishDate = nextProgress === 100 ? effectiveDate : undefined;

    const historyEntry = {
      id: `hist_${taskId}_${Date.now()}`,
      date: effectiveDate,
      status: nextStatus,
      progress: nextProgress,
      actualStartDate: nextActualStartDate,
      actualFinishDate: nextActualFinishDate,
      updatedBy: currentUser.name,
      notes: trimmedNotes || `Progress updated to ${nextProgress}% (${nextStatus})`,
    };

    setTasks(prev =>
      prev.map(t =>
        t.id === taskId
          ? {
              ...t,
              status: nextStatus,
              progress: nextProgress,
              actualStartDate: nextActualStartDate,
              actualFinishDate: nextActualFinishDate,
              lastUpdatedDate: effectiveDate,
              lastUpdatedBy: currentUser.name,
              lastUpdateNote: trimmedNotes,
              updatedAt: new Date().toISOString(),
              history: [...(t.history || []), historyEntry],
            }
          : t
      )
    );

    logActivity(`Updated progress for ${taskId}`, `${nextProgress}% (${nextStatus}) as of ${effectiveDate}`, 'task');
    return true;
  };

  const addTask = (newTaskData: Omit<Task, 'id'>): boolean => {
    if (currentRole !== 'project_manager') {
      return false;
    }

    const maxNumber = tasks.reduce((max, t) => {
      const num = parseInt(t.id.replace(/\D/g, ''), 10);
      return !isNaN(num) && num > max ? num : max;
    }, 0);
    const newId = `T${String(maxNumber + 1).padStart(2, '0')}`;

    const initialStatus: TaskStatus = newTaskData.status || 'Not Updated';
    const initialProgress =
      initialStatus === 'Not Updated' || newTaskData.progress === null || newTaskData.progress === undefined
        ? null
        : Math.max(0, Math.min(100, Math.round(Number(newTaskData.progress))));
    const updateDate = newTaskData.lastUpdatedDate || simulatedDate;
    const hasInitialUpdate = initialProgress !== null && initialStatus !== 'Not Updated';

    const task: Task = {
      ...newTaskData,
      id: newId,
      status: hasInitialUpdate ? initialStatus : 'Not Updated',
      progress: hasInitialUpdate ? initialProgress : null,
      actualHours: newTaskData.actualHours || 0,
      lastUpdatedDate: hasInitialUpdate ? updateDate : undefined,
      lastUpdatedBy: hasInitialUpdate ? currentUser.name : undefined,
      history: hasInitialUpdate
        ? [
            {
              id: `hist_${newId}_${Date.now()}`,
              date: updateDate,
              status: initialStatus,
              progress: initialProgress,
              actualStartDate: newTaskData.actualStartDate,
              actualFinishDate: newTaskData.actualFinishDate,
              updatedBy: currentUser.name,
              notes: newTaskData.lastUpdateNote || `Initial progress recorded: ${initialProgress}%`,
            },
          ]
        : [],
      comments: [],
      updatedAt: new Date().toISOString(),
    };

    setTasks(prev => [...prev, task]);
    logActivity(`Created task ${task.id}`, `${task.name}`, 'task');
    return true;
  };

  const updateTask = (id: string, updates: Partial<Task>): boolean => {
    const target = tasks.find(t => t.id === id);
    if (!target) return false;

    // RBAC Check: Team Members cannot reassign tasks or change core fields outside their assignment
    if (currentRole === 'team_member') {
      if (updates.assignedTo && updates.assignedTo !== target.assignedTo) {
        return false;
      }
      if ((updates.progress !== undefined || updates.status !== undefined) && !canEditTaskProgress(target)) {
        return false;
      }
    }

    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const progressWasProvided = updates.progress !== undefined;
        const statusWasProvided = updates.status !== undefined;
        const finishDateWasProvided = updates.actualFinishDate !== undefined;
        const hasProgressMutation = progressWasProvided || statusWasProvided || finishDateWasProvided;

        let newStatus: TaskStatus = statusWasProvided ? (updates.status as TaskStatus) : t.status;
        let newProgress: number | null = progressWasProvided ? (updates.progress as number | null) : t.progress;
        let newActualStartDate = updates.actualStartDate !== undefined ? updates.actualStartDate : t.actualStartDate;
        let newActualFinishDate = updates.actualFinishDate !== undefined ? updates.actualFinishDate : t.actualFinishDate;

        if (newStatus === 'Not Updated' || newProgress === null) {
          newStatus = 'Not Updated';
          newProgress = null;
          newActualFinishDate = undefined;
        } else if (newProgress === 100) {
          newStatus = 'Completed';
          if (!newActualFinishDate) {
            newActualFinishDate = updates.lastUpdatedDate || simulatedDate;
          }
          if (!newActualStartDate) {
            newActualStartDate = t.actualStartDate || updates.lastUpdatedDate || simulatedDate;
          }
        } else if (newProgress > 0 && newStatus === 'Not Started') {
          newStatus = 'In Progress';
          if (!newActualStartDate) {
            newActualStartDate = updates.lastUpdatedDate || simulatedDate;
          }
        }

        const effectiveUpdateDate = updates.lastUpdatedDate || simulatedDate;
        const nextHistory = [...(t.history || [])];

        if (hasProgressMutation) {
          nextHistory.push({
            id: `hist_${id}_${Date.now()}`,
            date: effectiveUpdateDate,
            status: newStatus,
            progress: newProgress,
            actualStartDate: newActualStartDate,
            actualFinishDate: newActualFinishDate,
            updatedBy: currentUser.name,
            notes:
              updates.lastUpdateNote ||
              updates.notes ||
              (newProgress === null
                ? 'Progress cleared to Not Updated'
                : `Progress updated to ${newProgress}% (${newStatus})`),
          });
        }

        return {
          ...t,
          ...updates,
          status: newStatus,
          progress: newProgress,
          actualStartDate: newActualStartDate,
          actualFinishDate: newActualFinishDate,
          lastUpdatedDate: hasProgressMutation ? effectiveUpdateDate : t.lastUpdatedDate,
          lastUpdatedBy: hasProgressMutation ? currentUser.name : t.lastUpdatedBy,
          updatedAt: new Date().toISOString(),
          history: nextHistory,
        };
      }
      return t;
    }));

    logActivity(`Updated task ${id}`, updates.name || `Fields: ${Object.keys(updates).join(', ')}`, 'task');
    return true;
  };

  const deleteTask = (id: string): boolean => {
    if (currentRole !== 'project_manager') {
      return false;
    }
    const target = tasks.find(t => t.id === id);
    setTasks(prev => prev.filter(t => t.id !== id));
    logActivity(`Deleted task ${id}`, target ? target.name : '', 'task');
    return true;
  };

  const addTaskComment = (taskId: string, text: string) => {
    if (!text.trim()) return;
    const newComment = {
      id: `c-${Date.now()}`,
      author: currentUser.name,
      timestamp: new Date().toISOString().substring(0, 10),
      text: text.trim(),
    };

    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          comments: [...(t.comments || []), newComment],
        };
      }
      return t;
    }));
    logActivity(`Commented on task ${taskId}`, text.slice(0, 30) + '...', 'task');
  };

  const reassignTask = (taskId: string, newMemberName: string): boolean => {
    if (currentRole !== 'project_manager') {
      return false;
    }
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        return { ...t, assignedTo: newMemberName };
      }
      return t;
    }));
    logActivity(`Reassigned ${taskId}`, `New owner: ${newMemberName}`, 'task');
    return true;
  };

  // ==========================================
  // BUDGET & RISK ACTIONS (PM RBAC ENFORCED)
  // ==========================================
  const addExpense = (newExpData: Omit<ExpenseRecord, 'id'>): boolean => {
    if (currentRole !== 'project_manager') return false;
    const newId = `EXP-${String(expenses.length + 1).padStart(3, '0')}`;
    const newExp: ExpenseRecord = { ...newExpData, id: newId };
    setExpenses(prev => [newExp, ...prev]);
    logActivity(`Added expense ${newId}`, `${newExp.description}`, 'budget');
    return true;
  };

  const updateExpense = (id: string, updates: Partial<ExpenseRecord>): boolean => {
    if (currentRole !== 'project_manager') return false;
    setExpenses(prev => prev.map(exp => (exp.id === id ? { ...exp, ...updates } : exp)));
    logActivity(`Updated expense ${id}`, `Amount or metadata modified`, 'budget');
    return true;
  };

  const deleteExpense = (id: string): boolean => {
    if (currentRole !== 'project_manager') return false;
    setExpenses(prev => prev.filter(exp => exp.id !== id));
    logActivity(`Deleted expense ${id}`, '', 'budget');
    return true;
  };

  const updateApprovedBudget = (newBudget: number) => {
    if (typeof newBudget !== 'number' || Number.isNaN(newBudget) || newBudget <= 0) return;
    setProjectInfo(prev => ({ ...prev, approvedBudget: Math.round(newBudget) }));
  };

  const addRisk = (newRiskData: Omit<RiskItem, 'id' | 'score' | 'level'>): boolean => {
    if (currentRole !== 'project_manager') return false;
    const score = newRiskData.probability * newRiskData.impact;
    const level = classifyRiskLevel(score);

    const maxNum = risks.reduce((max, r) => {
      const num = parseInt(r.id.replace(/\D/g, ''), 10);
      return !isNaN(num) && num > max ? num : max;
    }, 0);
    const newId = `R${maxNum + 1}`;

    const newRisk: RiskItem = {
      ...newRiskData,
      id: newId,
      score,
      level,
      updatedDate: new Date().toISOString().substring(0, 10),
    };
    setRisks(prev => [newRisk, ...prev]);
    logActivity(`Logged risk ${newId}`, newRisk.description, 'risk');
    return true;
  };

  const updateRisk = (id: string, updates: Partial<RiskItem>): boolean => {
    if (currentRole !== 'project_manager') return false;
    setRisks(prev => prev.map(r => {
      if (r.id === id) {
        const prob = updates.probability ?? r.probability;
        const imp = updates.impact ?? r.impact;
        const score = prob * imp;
        const level = classifyRiskLevel(score);

        return {
          ...r,
          ...updates,
          probability: prob,
          impact: imp,
          score,
          level,
          updatedDate: new Date().toISOString().substring(0, 10),
        };
      }
      return r;
    }));
    logActivity(`Updated risk ${id}`, `Status/Score updated`, 'risk');
    return true;
  };

  const deleteRisk = (id: string): boolean => {
    if (currentRole !== 'project_manager') return false;
    setRisks(prev => prev.filter(r => r.id !== id));
    logActivity(`Deleted risk ${id}`, '', 'risk');
    return true;
  };

  const updateMilestone = (id: string, updates: Partial<Milestone>) => {
    setMilestones(prev => prev.map(m => (m.id === id ? { ...m, ...updates } : m)));
    logActivity(`Updated milestone ${id}`, updates.status || 'Metadata', 'milestone');
  };

  const updateMemberCapacity = (id: string, capacityHours: number) => {
    setTeamMembers(prev => prev.map(m => m.id === id ? { ...m, capacityHoursPerWeek: capacityHours } : m));
    logActivity(`Updated member capacity`, `${capacityHours} hrs/week`, 'member');
  };

  const resetToInitialData = () => {
    setProjectInfo(INITIAL_PROJECT_INFO);
    setTasks(INITIAL_TASKS);
    setTeamMembers(INITIAL_TEAM_MEMBERS);
    setExpenses(INITIAL_EXPENSES);
    setRisks(INITIAL_RISKS);
    setMilestones(INITIAL_MILESTONES);
    setActivityLogs(INITIAL_ACTIVITY_LOGS);
    setSimulatedOverride(null);
    setSession({
      token: `sess_${Date.now()}`,
      userId: 'm1',
      username: 'aya.ashraf',
      name: 'Aya Ashraf',
      systemRole: 'project_manager',
      loginTime: new Date().toISOString(),
    });
    setMustChangePasswordPrompt(false);
    localStorage.clear();
  };

  return (
    <ProjectContext.Provider
      value={{
        projectInfo,
        tasks,
        teamMembers,
        expenses,
        risks,
        milestones,
        activityLogs,
        currentRole,
        currentUser,
        actualToday,
        simulatedDate,
        isSimulating,
        taskMetrics,
        budgetMetrics,
        overallProgress,
        simpleAvgProgress,
        dynamicMetrics,
        isAuthenticated,
        mustChangePasswordPrompt,
        login,
        logout,
        changePassword,
        dismissPasswordPrompt,
        setCurrentRole,
        setCurrentUser,
        setSimulatedDate,
        resetToActualToday,
        addTeamMember,
        updateTeamMember,
        toggleAccountStatus,
        resetUserPassword,
        canEditTaskProgress,
        recordTaskProgress,
        addTask,
        updateTask,
        deleteTask,
        addTaskComment,
        reassignTask,
        addExpense,
        updateExpense,
        deleteExpense,
        updateApprovedBudget,
        addRisk,
        updateRisk,
        deleteRisk,
        updateMilestone,
        updateMemberCapacity,
        resetToInitialData,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = (): ProjectContextType => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};
