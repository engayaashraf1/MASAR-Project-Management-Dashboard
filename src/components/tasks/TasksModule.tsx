import React, { useState, useMemo } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Search, 
  Filter, 
  Kanban, 
  Table as TableIcon, 
  ChevronRight, 
  Clock, 
  AlertTriangle, 
  Layers, 
  CheckCircle2, 
  Flag,
  User,
  Users,
  GitBranch,
  X,
  ArrowUpDown,
  Download,
  Calendar,
  Sparkles
} from 'lucide-react';
import { Task, TaskPriority, TaskStatus, MilestoneId } from '../../types';
import { useProject } from '../../context/ProjectContext';

interface TasksModuleProps {
  onOpenNewTaskModal: () => void;
  onSelectTask: (task: Task) => void;
  onEditTask: (task: Task) => void;
}

const MILESTONE_OPTIONS: { id: string; label: string }[] = [
  { id: 'ALL', label: 'All 9 Milestones (M1 – M9)' },
  { id: 'M1', label: 'M1 – Project Initiation, Stakeholders & Partnerships' },
  { id: 'M2', label: 'M2 – Planning & Design' },
  { id: 'M3', label: 'M3 – Platform Development' },
  { id: 'M4', label: 'M4 – Integration & Partner Activation' },
  { id: 'M5', label: 'M5 – Testing & Pilot Preparation' },
  { id: 'M6', label: 'M6 – MASAR Pilot Launch' },
  { id: 'M7', label: 'M7 – Pilot Monitoring & Operation' },
  { id: 'M8', label: 'M8 – Pilot Evaluation' },
  { id: 'M9', label: 'M9 – Project Closure' },
];

export const TasksModule: React.FC<TasksModuleProps> = ({
  onOpenNewTaskModal,
  onSelectTask,
  onEditTask,
}) => {
  const { 
    tasks, 
    teamMembers, 
    currentRole, 
    currentUser, 
    updateTask, 
    simulatedDate,
    dynamicMetrics
  } = useProject();

  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOwner, setSelectedOwner] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedTimeStatus, setSelectedTimeStatus] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');
  const [selectedMilestone, setSelectedMilestone] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'id' | 'dueDate' | 'priority' | 'progress' | 'milestone'>('id');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const classificationMap = useMemo(() => {
    const map = new Map<string, (typeof dynamicMetrics.classifiedTasks)[number]>();
    dynamicMetrics.classifiedTasks.forEach(ct => map.set(ct.task.id, ct));
    return map;
  }, [dynamicMetrics.classifiedTasks]);

  // Filtered & Sorted Tasks
  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      // Search
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        !q || 
        task.id.toLowerCase().includes(q) ||
        (task.wbsId && task.wbsId.toLowerCase().includes(q)) ||
        task.name.toLowerCase().includes(q) ||
        (task.description && task.description.toLowerCase().includes(q)) ||
        (task.milestone && task.milestone.toLowerCase().includes(q)) ||
        (task.milestoneId && task.milestoneId.toLowerCase().includes(q));

      // Owner filter (one of 6 official members)
      const matchesOwner = selectedOwner === 'ALL' || task.assignedTo === selectedOwner;

      // Status (uses dynamic date-driven classification)
      const ct = classificationMap.get(task.id);
      const dynamicStatus = ct?.classification || 'Not Started';
      const matchesStatus = selectedStatus === 'ALL' || dynamicStatus === selectedStatus;

      // Time-Based Classification filter
      const matchesTimeStatus =
        selectedTimeStatus === 'ALL' || ct?.classification === selectedTimeStatus;

      // Priority
      const matchesPriority = selectedPriority === 'ALL' || task.priority === selectedPriority;

      // Milestone Filter (M1 to M9)
      const matchesMilestone = 
        selectedMilestone === 'ALL' || 
        task.milestoneId === selectedMilestone ||
        (task.milestone && task.milestone.startsWith(selectedMilestone));

      return matchesSearch && matchesOwner && matchesStatus && matchesTimeStatus && matchesPriority && matchesMilestone;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'id') {
        const numA = parseInt(a.id.replace(/\D/g, ''), 10) || 0;
        const numB = parseInt(b.id.replace(/\D/g, ''), 10) || 0;
        comparison = numA - numB;
      } else if (sortBy === 'milestone') {
        const mA = a.milestoneId || '';
        const mB = b.milestoneId || '';
        comparison = mA.localeCompare(mB);
      } else if (sortBy === 'dueDate') {
        comparison = a.dueDate.localeCompare(b.dueDate);
      } else if (sortBy === 'progress') {
        const pA = classificationMap.get(a.id)?.effectiveProgress ?? -1;
        const pB = classificationMap.get(b.id)?.effectiveProgress ?? -1;
        comparison = pA - pB;
      } else if (sortBy === 'priority') {
        const priorityWeight: Record<TaskPriority, number> = { Critical: 4, High: 3, Medium: 2, Low: 1 };
        comparison = (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [tasks, searchQuery, selectedOwner, selectedStatus, selectedTimeStatus, selectedPriority, selectedMilestone, sortBy, sortOrder, classificationMap]);

  const handleExportCSV = () => {
    const headers = [
      'Task ID', 
      'WBS ID', 
      'Milestone ID', 
      'Milestone Name', 
      'Task Name', 
      'Description', 
      'Assigned Owner', 
      'Supporting Members', 
      'Start Date', 
      'Due Date', 
      'Status', 
      'Progress (%)', 
      'Priority', 
      'Effort Hours', 
      'Dependencies'
    ];

    const rows = filteredTasks.map(t => {
      const ct = classificationMap.get(t.id);
      const dynamicStatus = ct?.classification || 'Not Started';
      const dynamicProgress =
        ct?.hasRecordedProgress && ct?.effectiveProgress !== null && ct?.effectiveProgress !== undefined
          ? ct.effectiveProgress
          : '—';
      return [
        `"${t.id}"`,
        `"${t.wbsId || ''}"`,
        `"${t.milestoneId || ''}"`,
        `"${(t.milestone || '').replace(/"/g, '""')}"`,
        `"${t.name.replace(/"/g, '""')}"`,
        `"${(t.description || '').replace(/"/g, '""')}"`,
        `"${t.assignedTo}"`,
        `"${(t.supportingMembers || []).join('; ')}"`,
        `"${t.startDate}"`,
        `"${t.dueDate}"`,
        `"${dynamicStatus}"`,
        `"${dynamicProgress}"`,
        `"${t.priority}"`,
        t.effortHours || 40,
        `"${(t.dependencies || []).join('; ')}"`
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `MASAR_Project_Tasks_M1_to_M9_${simulatedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const kanbanColumns: {
    status: 'Not Started' | 'In Progress' | 'Completed' | 'Overdue';
    label: string;
    color: string;
    border: string;
  }[] = [
    { status: 'Not Started', label: 'Not Started', color: 'bg-[#EAF0F7] text-[#102653]', border: 'border-[#E2E8F0]' },
    { status: 'In Progress', label: 'In Progress', color: 'bg-blue-50 text-blue-800', border: 'border-blue-200' },
    { status: 'Completed', label: 'Completed', color: 'bg-emerald-50 text-emerald-800', border: 'border-emerald-200' },
    { status: 'Overdue', label: 'Overdue', color: 'bg-rose-50 text-rose-800', border: 'border-rose-200' },
  ];

  return (
    <div className="space-y-5 pb-12">
      
      {/* Module Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <CheckSquare className="w-5 h-5 text-[#D99A24]" />
              MASAR Task & Deliverables Schedule
            </h2>
            <span className="text-xs bg-amber-50 text-amber-800 font-mono font-semibold px-2.5 py-0.5 rounded-full border border-amber-200">
              {filteredTasks.length} / {tasks.length} Activities
            </span>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            {tasks.length} schedule activities across 9 milestones (M1–M9)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick "My Tasks" button for logged-in user */}
          <button
            onClick={() => setSelectedOwner(selectedOwner === currentUser.name ? 'ALL' : currentUser.name)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 border ${
              selectedOwner === currentUser.name 
                ? 'bg-[#D99A24] text-[#102653] border-[#D99A24] shadow-sm' 
                : 'bg-[#F4F6F9] text-[#243247] border-[#E2E8F0] hover:bg-[#EAF0F7] hover:text-[#102653]'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>My Tasks ({tasks.filter(t => t.assignedTo === currentUser.name).length})</span>
          </button>

          {/* Table / Kanban toggle */}
          <div className="flex items-center bg-[#F4F6F9] p-1 rounded-xl border border-[#E2E8F0]">
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                viewMode === 'table' ? 'bg-[#102653] text-white shadow-xs font-semibold' : 'text-[#64748B] hover:text-[#102653]'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                viewMode === 'kanban' ? 'bg-[#102653] text-white shadow-xs font-semibold' : 'text-[#64748B] hover:text-[#102653]'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
          </div>

          {/* Export CSV */}
          <button
            onClick={handleExportCSV}
            className="px-3 py-1.5 rounded-xl bg-white text-[#243247] border border-[#E2E8F0] hover:bg-[#EAF0F7] hover:text-[#102653] text-xs font-medium flex items-center gap-1.5 transition-colors"
            title="Export filtered tasks to Excel / CSV"
          >
            <Download className="w-3.5 h-3.5 text-[#64748B]" />
            <span className="hidden sm:inline">CSV Export</span>
          </button>

          {/* Add Task Button (PM role) */}
          {currentRole === 'project_manager' && (
            <button
              onClick={onOpenNewTaskModal}
              className="px-3.5 py-1.5 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-[#102653] font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Activity</span>
            </button>
          )}
        </div>
      </div>

      {/* Dynamic Time-Based Status Strip as of selectedDate */}
      <div className="bg-white border border-[#E2E8F0] p-3 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-[#64748B] font-medium mr-1">As of {simulatedDate}:</span>
          {[
            { key: 'ALL', label: `All (${dynamicMetrics.taskMetrics.total})`, style: 'bg-[#F4F6F9] text-[#243247] border-[#E2E8F0]' },
            { key: 'Completed', label: `Completed (${dynamicMetrics.taskMetrics.completed})`, style: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
            { key: 'In Progress', label: `In Progress (${dynamicMetrics.taskMetrics.inProgress})`, style: 'bg-blue-50 text-blue-700 border-blue-200' },
            { key: 'Not Started', label: `Not Started (${dynamicMetrics.taskMetrics.notStarted})`, style: 'bg-slate-100 text-slate-700 border-slate-200' },
            { key: 'Overdue', label: `Overdue (${dynamicMetrics.taskMetrics.overdue})`, style: 'bg-rose-50 text-rose-700 border-rose-200' },
          ].map(pill => (
            <button
              key={pill.key}
              onClick={() => setSelectedTimeStatus(pill.key)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer ${pill.style} ${
                selectedTimeStatus === pill.key ? 'ring-2 ring-[#D99A24] shadow-xs' : 'opacity-85 hover:opacity-100'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-mono text-[#64748B]">
          Reporting Date: <strong className="text-[#102653]">{simulatedDate}</strong>
        </span>
      </div>

      {/* Filter Toolbar with Milestone Selector (M1 - M9) */}
      <div className="bg-white border border-[#E2E8F0] p-4 rounded-xl space-y-3 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              placeholder="Search by ID, name, milestone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg pl-9 pr-3 py-1.5 text-[#243247] placeholder-[#64748B] focus:outline-none focus:border-[#D99A24] focus:bg-white"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#102653]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Milestone Filter (M1 to M9) */}
          <div className="lg:col-span-1">
            <select
              value={selectedMilestone}
              onChange={(e) => setSelectedMilestone(e.target.value)}
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[#102653] font-semibold focus:outline-none focus:border-[#D99A24] truncate"
            >
              {MILESTONE_OPTIONS.map(m => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Owner Filter (Strictly 6 Official Team Members) */}
          <div>
            <select
              value={selectedOwner}
              onChange={(e) => setSelectedOwner(e.target.value)}
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Official Owners (6 Members)</option>
              {teamMembers.map(m => (
                <option key={m.id} value={m.name}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Dynamic Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Statuses (as of {simulatedDate})</option>
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="w-full bg-[#F4F6F9] border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
            >
              <option value="ALL">All Priorities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

        </div>

        {/* Active filter badges / reset */}
        {(selectedOwner !== 'ALL' || selectedStatus !== 'ALL' || selectedTimeStatus !== 'ALL' || selectedPriority !== 'ALL' || selectedMilestone !== 'ALL' || searchQuery) && (
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E2E8F0] text-[11px] text-[#64748B]">
            <span>Active filters:</span>
            {selectedTimeStatus !== 'ALL' && <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">Timeline: {selectedTimeStatus}</span>}
            {selectedMilestone !== 'ALL' && <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-semibold">Milestone: {selectedMilestone}</span>}
            {selectedOwner !== 'ALL' && <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">Owner: {selectedOwner}</span>}
            {selectedStatus !== 'ALL' && <span className="px-2 py-0.5 rounded bg-[#EAF0F7] text-[#102653] border border-[#CBD5E1]">Status: {selectedStatus}</span>}
            {selectedPriority !== 'ALL' && <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">Priority: {selectedPriority}</span>}
            <button
              onClick={() => {
                setSelectedOwner('ALL');
                setSelectedStatus('ALL');
                setSelectedTimeStatus('ALL');
                setSelectedPriority('ALL');
                setSelectedMilestone('ALL');
                setSearchQuery('');
              }}
              className="text-[#B07A14] hover:underline font-semibold ml-auto"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>

      {/* VIEW 1: TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#243247] border-collapse">
              <thead className="bg-[#EAF0F7] text-[#102653] uppercase font-semibold text-[10px] tracking-wider border-b border-[#E2E8F0] select-none">
                <tr>
                  <th 
                    onClick={() => {
                      if (sortBy === 'id') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortBy('id'); setSortOrder('asc'); }
                    }}
                    className="py-3 px-3.5 cursor-pointer hover:text-[#D99A24]"
                  >
                    <div className="flex items-center gap-1">
                      <span>ID</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th 
                    onClick={() => {
                      if (sortBy === 'milestone') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortBy('milestone'); setSortOrder('asc'); }
                    }}
                    className="py-3 px-2 cursor-pointer hover:text-[#D99A24]"
                  >
                    <div className="flex items-center gap-1">
                      <span>Milestone</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3 px-3.5 min-w-[220px]">Activity Name & Description</th>
                  <th className="py-3 px-3">Assigned Owner</th>
                  <th className="py-3 px-2.5">Supporting</th>
                  <th 
                    onClick={() => {
                      if (sortBy === 'dueDate') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortBy('dueDate'); setSortOrder('asc'); }
                    }}
                    className="py-3 px-3 cursor-pointer hover:text-[#D99A24]"
                  >
                    <div className="flex items-center gap-1">
                      <span>Timeline Window</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3 px-2">Predecessors</th>
                  <th 
                    onClick={() => {
                      if (sortBy === 'priority') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortBy('priority'); setSortOrder('asc'); }
                    }}
                    className="py-3 px-2.5 cursor-pointer hover:text-[#D99A24]"
                  >
                    <div className="flex items-center gap-1">
                      <span>Priority</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3 px-3">Status</th>
                  <th 
                    onClick={() => {
                      if (sortBy === 'progress') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortBy('progress'); setSortOrder('asc'); }
                    }}
                    className="py-3 px-3 cursor-pointer hover:text-[#D99A24] min-w-[110px]"
                  >
                    <div className="flex items-center gap-1">
                      <span>Progress</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filteredTasks.length > 0 ? (
                  filteredTasks.map((task) => {
                    const ct = classificationMap.get(task.id);
                    const timeClassification = ct?.classification || 'Not Started';
                    const effectiveProgress = ct?.hasRecordedProgress ? ct.effectiveProgress : null;
                    const isOverdue = timeClassification === 'Overdue';
                    const assignedMember = teamMembers.find(m => m.name === task.assignedTo);

                    return (
                      <tr 
                        key={task.id} 
                        onClick={() => onSelectTask(task)}
                        className={`hover:bg-[#EAF0F7]/60 transition-colors cursor-pointer group ${
                          isOverdue ? 'bg-rose-50/40' : ''
                        }`}
                      >
                        {/* Task ID */}
                        <td className="py-3 px-3.5 font-mono font-bold text-[#102653] shrink-0">
                          <div className="flex items-center gap-1.5">
                            <span>{task.id}</span>
                            {task.isMilestone && (
                              <span title="Key Milestone Deliverable">
                                <Flag className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Milestone Badge */}
                        <td className="py-3 px-2">
                          <span 
                            className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200"
                            title={task.milestone || task.milestoneId}
                          >
                            {task.milestoneId || 'M1'}
                          </span>
                        </td>

                        {/* Name & Description */}
                        <td className="py-3 px-3.5">
                          <div className="font-semibold text-[#102653] group-hover:text-[#B07A14] transition-colors">
                            {task.name}
                          </div>
                          <div className="text-[10px] text-[#64748B] truncate max-w-sm mt-0.5">
                            {task.description}
                          </div>
                        </td>

                        {/* Assigned Owner */}
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5">
                            <div className={`w-5 h-5 rounded-full ${assignedMember?.avatarColor || 'bg-slate-600'} text-white text-[9px] font-bold flex items-center justify-center shrink-0`}>
                              {assignedMember?.initials || '??'}
                            </div>
                            <div className="min-w-0">
                              <span className="text-[#243247] truncate block font-medium">{task.assignedTo}</span>
                              <span className="text-[9px] text-[#64748B] truncate block">{assignedMember?.role.split('&')[0]}</span>
                            </div>
                          </div>
                        </td>

                        {/* Supporting Members */}
                        <td className="py-3 px-2.5">
                          {task.supportingMembers && task.supportingMembers.length > 0 ? (
                            <div className="flex items-center -space-x-1.5" title={`Supporting: ${task.supportingMembers.join(', ')}`}>
                              {task.supportingMembers.slice(0, 3).map((name, i) => {
                                const sm = teamMembers.find(m => m.name === name);
                                return (
                                  <div 
                                    key={i} 
                                    className={`w-4 h-4 rounded-full ${sm?.avatarColor || 'bg-slate-600'} text-white text-[8px] font-bold flex items-center justify-center border border-white`}
                                  >
                                    {sm?.initials || name.substring(0, 1)}
                                  </div>
                                );
                              })}
                              {task.supportingMembers.length > 3 && (
                                <span className="text-[9px] text-[#64748B] pl-2">+{task.supportingMembers.length - 3}</span>
                              )}
                            </div>
                          ) : (
                            <span className="text-[#64748B] text-[10px]">—</span>
                          )}
                        </td>

                        {/* Dates */}
                        <td className="py-3 px-3 font-mono text-[11px]">
                          <div className="text-[#243247]">{task.startDate} → {task.dueDate}</div>
                          {timeClassification === 'Completed' ? (
                            <div className="text-[10px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
                              <CheckCircle2 className="w-3 h-3 inline shrink-0" /> Finish: {task.dueDate}
                            </div>
                          ) : (
                            <div className={`text-[10px] mt-0.5 ${
                              isOverdue
                                ? 'text-rose-700 font-bold'
                                : 'text-[#64748B]'
                            }`}>
                              {isOverdue
                                ? `Overdue (${task.dueDate})`
                                : `Due: ${task.dueDate}`}
                            </div>
                          )}
                        </td>

                        {/* Dependencies */}
                        <td className="py-3 px-2">
                          {task.dependencies && task.dependencies.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {task.dependencies.map(d => (
                                <span key={d} className="px-1.5 py-0.2 rounded bg-[#EAF0F7] border border-[#CBD5E1] text-[10px] font-mono text-[#102653]">
                                  {d}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[#64748B] text-[10px]">—</span>
                          )}
                        </td>

                        {/* Priority */}
                        <td className="py-3 px-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            task.priority === 'Critical'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : task.priority === 'High'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                          }`}>
                            {task.priority}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-3 px-3">
                          <span
                            title={ct?.reason}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold inline-flex items-center gap-1.5 border ${
                              ct?.statusBadgeColor || 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              timeClassification === 'Completed' ? 'bg-emerald-500' :
                              timeClassification === 'Overdue' ? 'bg-rose-500' :
                              timeClassification === 'In Progress' ? 'bg-blue-500' :
                              'bg-slate-400'
                            }`} />
                            {timeClassification}
                          </span>
                        </td>

                        {/* Recorded Progress (No percentage displayed unless explicitly recorded) */}
                        <td className="py-3 px-3">
                          <div className="w-full space-y-1">
                            <div className="flex justify-between text-[10px] font-mono">
                              {effectiveProgress !== null ? (
                                <span className="text-[#102653] font-semibold">{effectiveProgress}%</span>
                              ) : (
                                <span className="text-[#64748B]">—</span>
                              )}
                              <span className="text-[#64748B]">{task.effortHours || 40}h</span>
                            </div>
                            {effectiveProgress !== null && (
                              <div className="w-full h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full ${
                                    effectiveProgress === 100
                                      ? 'bg-emerald-500'
                                      : isOverdue
                                        ? 'bg-rose-500'
                                        : 'bg-[#D99A24]'
                                  }`} 
                                  style={{ width: `${effectiveProgress}%` }} 
                                />
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <button
                              onClick={() => onEditTask(task)}
                              className="px-2 py-1 rounded bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#E2E8F0] text-[#243247] hover:text-[#102653] text-[11px] font-medium"
                              title="Edit Task"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => onSelectTask(task)}
                              className="p-1 rounded bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#E2E8F0] text-[#64748B] hover:text-[#102653]"
                              title="View Details"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={11} className="py-8 text-center text-[#64748B] text-xs">
                      No tasks matched your current filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: KANBAN BOARD VIEW */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 overflow-x-auto pb-4">
          {kanbanColumns.map(col => {
            const colTasks = filteredTasks.filter(t => {
              const ct = classificationMap.get(t.id);
              const cls = ct?.classification || 'Not Started';
              return cls === col.status;
            });

            return (
              <div 
                key={col.status}
                className="bg-white border border-[#E2E8F0] rounded-2xl flex flex-col min-w-[260px] max-h-[750px] shadow-sm"
              >
                {/* Column Header */}
                <div className={`p-3 rounded-t-2xl border-b flex items-center justify-between ${col.color} ${col.border}`}>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs">{col.label}</span>
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-white text-[#102653] border border-[#E2E8F0]">
                    {colTasks.length}
                  </span>
                </div>

                {/* Cards Container */}
                <div className="p-3 space-y-3 overflow-y-auto flex-1 bg-[#F4F6F9]/50">
                  {colTasks.map(task => {
                    const ct = classificationMap.get(task.id);
                    const effectiveProgress = ct?.hasRecordedProgress ? ct.effectiveProgress : null;
                    const cardStatus = ct?.classification || 'Not Started';
                    const isOverdue = cardStatus === 'Overdue';
                    const assignedMember = teamMembers.find(m => m.name === task.assignedTo);

                    return (
                      <div
                        key={task.id}
                        onClick={() => onSelectTask(task)}
                        className={`bg-white hover:bg-[#EAF0F7]/40 border rounded-xl p-3 shadow-xs transition-all cursor-pointer group ${
                          isOverdue ? 'border-rose-300' : 'border-[#E2E8F0] hover:border-[#CBD5E1]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-bold text-[#102653]">
                              {task.id}
                            </span>
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-200">
                              {task.milestoneId || 'M1'}
                            </span>
                          </div>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold border ${
                            task.priority === 'Critical' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                            task.priority === 'High' ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                          }`}>
                            {task.priority}
                          </span>
                        </div>

                        <h4 className="text-xs font-semibold text-[#243247] leading-snug group-hover:text-[#B07A14] transition-colors line-clamp-2 mb-2">
                          {task.name}
                        </h4>

                        <div className="flex items-center justify-between text-[10px] font-mono text-[#64748B] mb-2">
                          <span className="font-sans">{cardStatus}</span>
                          {effectiveProgress !== null && (
                            <span className="text-[#102653] font-bold">{effectiveProgress}%</span>
                          )}
                        </div>

                        {effectiveProgress !== null && (
                          <div className="w-full h-1 bg-[#E2E8F0] rounded-full overflow-hidden mb-2.5">
                            <div 
                              className={`h-full ${
                                effectiveProgress === 100
                                  ? 'bg-emerald-500'
                                  : isOverdue
                                    ? 'bg-rose-500'
                                    : 'bg-[#D99A24]'
                              }`}
                              style={{ width: `${effectiveProgress}%` }}
                            />
                          </div>
                        )}

                        <div className="flex items-center justify-between text-[10px] text-[#64748B] pt-1 border-t border-[#E2E8F0]">
                          <div className="flex items-center gap-1.5 truncate max-w-[130px]">
                            <div className={`w-4 h-4 rounded-full ${assignedMember?.avatarColor || 'bg-slate-600'} text-white text-[8px] font-bold flex items-center justify-center shrink-0`}>
                              {assignedMember?.initials || '??'}
                            </div>
                            <span className="truncate text-[#243247]">{task.assignedTo.split(' ')[0]}</span>
                          </div>

                          <span className={`font-mono ${isOverdue ? 'text-rose-700 font-bold' : ''}`}>
                            {task.dueDate.substring(5)}
                          </span>
                        </div>

                        {/* Supporting members indicator */}
                        {task.supportingMembers && task.supportingMembers.length > 0 && (
                          <div className="mt-2 text-[9px] text-[#64748B] flex items-center gap-1">
                            <Users className="w-2.5 h-2.5 text-[#64748B]" />
                            <span>Supporting: {task.supportingMembers.map(n => n.split(' ')[0]).join(', ')}</span>
                          </div>
                        )}

                        <div className="mt-2 pt-1.5 border-t border-[#E2E8F0] flex justify-end gap-1 text-[10px]">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectTask(task);
                            }}
                            className="px-2 py-0.5 rounded bg-[#EAF0F7] hover:bg-[#D99A24] text-[#102653] font-semibold cursor-pointer transition-colors"
                          >
                            Update Progress
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {colTasks.length === 0 && (
                    <div className="p-4 text-center text-[#64748B] italic text-[11px]">
                      No activities in this lane
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
