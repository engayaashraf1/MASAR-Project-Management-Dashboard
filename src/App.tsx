import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { ProjectProvider, useProject } from './context/ProjectContext';
import { EvmProvider } from './context/EvmContext';
import { Header } from './components/layout/Header';
import { Sidebar, NavigationTab } from './components/layout/Sidebar';
import { OverviewDashboard } from './components/dashboard/OverviewDashboard';
import { PersonalDashboard } from './components/dashboard/PersonalDashboard';
import { TasksModule } from './components/tasks/TasksModule';
import { TaskModal } from './components/tasks/TaskModal';
import { TaskDrawer } from './components/tasks/TaskDrawer';
import { GanttChartModule } from './components/schedule/GanttChartModule';
import { EvmBudgetWorkspace } from './components/budget/EvmBudgetWorkspace';
import { ExpenseModal } from './components/budget/ExpenseModal';
import { ResourceManagementModule } from './components/resources/ResourceManagementModule';
import { RiskManagementModule } from './components/risks/RiskManagementModule';
import { RiskModal } from './components/risks/RiskModal';
import { TeamRaciModule } from './components/raci/TeamRaciModule';
import { MilestonesModule } from './components/milestones/MilestonesModule';
import { WbsModule } from './components/wbs/WbsModule';
import { ProjectCharterModule } from './components/charter/ProjectCharterModule';
import { ScopeDocumentsModule } from './components/scope/ScopeDocumentsModule';
import { RequirementsModule } from './components/requirements/RequirementsModule';
import { ReportsModule } from './components/reports/ReportsModule';
import { CommunicationManagementModule } from './components/communication/CommunicationManagementModule';
import { ChangeRequestsModule } from './components/changeRequests/ChangeRequestsModule';
import { IssueAssumptionDependencyDecisionLogModule } from './components/raidLog/IssueAssumptionDependencyDecisionLogModule';
import { DeliverablesRegisterModule } from './components/deliverables/DeliverablesRegisterModule';
import { ProjectClosureModule } from './components/closure/ProjectClosureModule';
import { StakeholderEngagementModule } from './components/stakeholders/StakeholderEngagementModule';
import { QualityManagementModule } from './components/quality/QualityManagementModule';
import { ProgressMonitoringModule } from './components/progress/ProgressMonitoringModule';
import { ApprovalCommitmentModule } from './components/approval/ApprovalCommitmentModule';
import { LoginView } from './components/auth/LoginView';
import { ChangePasswordModal } from './components/auth/ChangePasswordModal';
import { Task, ExpenseRecord, RiskItem } from './types';

function DashboardContent() {
  const { 
    isAuthenticated, 
    mustChangePasswordPrompt, 
    dismissPasswordPrompt, 
    currentRole, 
    currentUser, 
    tasks, 
    risks 
  } = useProject();

  // Team members land on 'my_dashboard'; Project Manager lands on 'overview'
  const [activeTab, setActiveTab] = useState<NavigationTab>(() => {
    return currentRole === 'team_member' ? 'my_dashboard' : 'overview';
  });

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const mainContentRef = useRef<HTMLElement | null>(null);

  // Immediately reset only the main content scroll position when switching tabs
  useLayoutEffect(() => {
    if (mainContentRef.current) {
      mainContentRef.current.scrollTop = 0;
    }
  }, [activeTab]);

  // Switch default tab automatically when role changes (e.g. switching accounts)
  useEffect(() => {
    if (currentRole === 'team_member' && activeTab === 'overview') {
      setActiveTab('my_dashboard');
    } else if (currentRole === 'project_manager' && activeTab === 'my_dashboard') {
      // PM can keep my_dashboard or switch
    }
  }, [currentUser.id, currentRole]);

  // Modals & Panels State
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isTaskDrawerOpen, setIsTaskDrawerOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState<ExpenseRecord | null>(null);

  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  const [riskToEdit, setRiskToEdit] = useState<RiskItem | null>(null);

  // If not authenticated, show the secure Multi-User Login Portal
  if (!isAuthenticated) {
    return <LoginView />;
  }

  // Handlers
  const handleOpenTaskDetails = (task: Task) => {
    setSelectedTask(task);
    setIsTaskDrawerOpen(true);
  };

  const handleOpenNewTaskModal = () => {
    setTaskToEdit(null);
    setIsTaskModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setTaskToEdit(task);
    setIsTaskModalOpen(true);
  };

  const handleOpenNewExpense = () => {
    setExpenseToEdit(null);
    setIsExpenseModalOpen(true);
  };

  const handleEditExpense = (expense: ExpenseRecord) => {
    setExpenseToEdit(expense);
    setIsExpenseModalOpen(true);
  };

  const handleOpenNewRisk = () => {
    setRiskToEdit(null);
    setIsRiskModalOpen(true);
  };

  const handleEditRisk = (risk: RiskItem) => {
    setRiskToEdit(risk);
    setIsRiskModalOpen(true);
  };

  const handleGlobalSearchSelect = (type: string, id: string) => {
    if (type === 'task') {
      const found = tasks.find(t => t.id === id);
      if (found) {
        handleOpenTaskDetails(found);
      }
    } else if (type === 'risk') {
      setActiveTab('risks');
    }
  };

  return (
    <div className="dashboard-shell h-screen h-dvh overflow-hidden bg-[#F4F6F9] text-[#243247] flex flex-col font-sans selection:bg-[#D99A24] selection:text-[#102653]">
      
      {/* Top Header */}
      <Header onSearchSelect={handleGlobalSearchSelect} />

      {/* Main Workspace with Left Sidebar & Content View */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        
        {/* Left Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Primary Viewport Area */}
        <main
          ref={mainContentRef}
          className="flex-1 min-w-0 min-h-0 overflow-y-auto overscroll-y-contain px-4 lg:px-8 py-6"
        >
          <div className="max-w-7xl mx-auto w-full">
          {/* Personal Dashboard for Team Members or PM personal view */}
          {activeTab === 'my_dashboard' && (
            <PersonalDashboard
              onNavigate={setActiveTab}
              onSelectTask={handleOpenTaskDetails}
            />
          )}

          {activeTab === 'overview' && (
            <OverviewDashboard
              onNavigate={setActiveTab}
              onOpenTaskModal={handleOpenNewTaskModal}
              onOpenExpenseModal={handleOpenNewExpense}
              onOpenRiskModal={handleOpenNewRisk}
              onSelectTask={handleOpenTaskDetails}
            />
          )}

          {activeTab === 'tasks' && (
            <TasksModule
              onOpenNewTaskModal={handleOpenNewTaskModal}
              onSelectTask={handleOpenTaskDetails}
              onEditTask={handleEditTask}
            />
          )}

          {activeTab === 'deliverables_register' && (
            <DeliverablesRegisterModule />
          )}

          {activeTab === 'schedule' && (
            <GanttChartModule
              onSelectTask={handleOpenTaskDetails}
              onEditTask={handleEditTask}
            />
          )}

          {activeTab === 'budget' && (
            <EvmBudgetWorkspace
              onOpenExpenseModal={handleOpenNewExpense}
              onEditExpense={handleEditExpense}
            />
          )}

          {activeTab === 'resources' && (
            <ResourceManagementModule
              onSelectTask={handleOpenTaskDetails}
            />
          )}

          {activeTab === 'communication' && (
            <CommunicationManagementModule />
          )}

          {activeTab === 'risks' && (
            <RiskManagementModule
              onOpenRiskModal={handleOpenNewRisk}
              onEditRisk={handleEditRisk}
            />
          )}

          {activeTab === 'change_requests' && (
            <ChangeRequestsModule onNavigate={setActiveTab} />
          )}

          {activeTab === 'issue_decision_log' && (
            <IssueAssumptionDependencyDecisionLogModule />
          )}

          {activeTab === 'team_raci' && (
            <TeamRaciModule />
          )}

          {activeTab === 'milestones' && (
            <MilestonesModule
              onSelectTask={handleOpenTaskDetails}
            />
          )}

          {activeTab === 'wbs' && (
            <WbsModule />
          )}

          {activeTab === 'charter' && (
            <ProjectCharterModule />
          )}

          {activeTab === 'scope' && (
            <ScopeDocumentsModule />
          )}

          {activeTab === 'requirements' && (
            <RequirementsModule />
          )}

          {activeTab === 'progress_monitoring' && (
            <ProgressMonitoringModule />
          )}

          {activeTab === 'quality_management' && (
            <QualityManagementModule />
          )}

          {activeTab === 'reports' && (
            <ReportsModule />
          )}

          {activeTab === 'approval_commitment' && (
            <ApprovalCommitmentModule />
          )}

          {activeTab === 'project_closure' && (
            <ProjectClosureModule />
          )}

          {activeTab === 'stakeholder_engagement' && (
            <StakeholderEngagementModule />
          )}
          </div>
        </main>
      </div>

      {/* Forced Password Change Modal for First Login or Admin Reset */}
      <ChangePasswordModal
        isOpen={mustChangePasswordPrompt}
        onClose={dismissPasswordPrompt}
        isMandatory={true}
      />

      {/* Slideout Task Details Panel */}
      <TaskDrawer
        task={selectedTask ? (tasks.find(t => t.id === selectedTask.id) || selectedTask) : null}
        isOpen={isTaskDrawerOpen}
        onClose={() => setIsTaskDrawerOpen(false)}
        onEdit={(task) => {
          setIsTaskDrawerOpen(false);
          handleEditTask(task);
        }}
      />

      {/* Task Creation & Edit Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        taskToEdit={taskToEdit}
      />

      {/* Budget Expense Modal */}
      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        expenseToEdit={expenseToEdit}
      />

      {/* Risk Register Modal */}
      <RiskModal
        isOpen={isRiskModalOpen}
        onClose={() => setIsRiskModalOpen(false)}
        riskToEdit={riskToEdit}
      />

    </div>
  );
}

export default function App() {
  return (
    <ProjectProvider>
      <EvmProvider>
        <DashboardContent />
      </EvmProvider>
    </ProjectProvider>
  );
}
