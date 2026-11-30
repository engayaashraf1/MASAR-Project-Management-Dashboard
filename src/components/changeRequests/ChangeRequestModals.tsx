import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  AlertTriangle,
  GitPullRequest,
  CheckCircle2,
  Clock,
  ShieldAlert,
  History,
  Link2,
  MessageSquarePlus,
  RotateCcw,
  Archive,
  ArrowUpRight,
  Layers,
} from 'lucide-react';
import {
  ChangeRequestRecord,
  ChangeCategory,
  ChangePriority,
  ChangeWorkflowStatus,
  ChangeDecision,
  ImplementationStatus,
  ImpactLevel,
  ChangeImpactAssessment,
  ChangeModuleLinks,
  BaselineUpdateRecord,
} from '../../types/changeRequest';
import { WORKFLOW_STAGES } from '../../data/officialChangeRequests';
import {
  INITIAL_IN_SCOPE_ITEMS,
  INITIAL_OUT_OF_SCOPE_ITEMS,
  INITIAL_FUNCTIONAL_REQUIREMENTS,
  INITIAL_NON_FUNCTIONAL_REQUIREMENTS,
} from '../../data/officialScopeAndRequirements';
import { OFFICIAL_WBS_DATA } from '../../data/officialWbs';
import { OFFICIAL_COST_CATEGORIES } from '../../data/officialBudgetPlan';
import { INITIAL_COMMUNICATION_ACTIVITIES, OFFICIAL_PROJECT_DELIVERABLES } from '../../data/officialCommunicationPlan';
import { Task, Milestone, RiskItem, TeamMember } from '../../types';
import { NavigationTab } from '../layout/Sidebar';

const CATEGORIES: ChangeCategory[] = ['Scope', 'Cost', 'Schedule'];

const PRIORITIES: ChangePriority[] = ['Critical', 'High', 'Medium', 'Low'];
const IMPACT_LEVELS: ImpactLevel[] = ['None', 'Low', 'Medium', 'High', 'Critical'];
const DECISIONS: ChangeDecision[] = ['Pending', 'Under Review', 'Approved', 'Rejected', 'Deferred'];
const IMPL_STATUSES: ImplementationStatus[] = [
  'Not Started',
  'Planned',
  'In Progress',
  'Implemented',
  'Verified',
  'Cancelled',
];

const ALL_WORKFLOW_STATUSES: ChangeWorkflowStatus[] = [
  'Submitted',
  'Under Review',
  'Impact Assessment',
  'Decision',
  'Implementation',
  'Verification',
  'Closed',
  'Rejected',
  'Deferred',
  'Cancelled',
];

const IMPACT_BADGE_STYLES: Record<ImpactLevel, string> = {
  None: 'bg-slate-100 text-slate-600 border-slate-200',
  Low: 'bg-blue-50 text-blue-700 border-blue-200',
  Medium: 'bg-amber-50 text-amber-800 border-amber-200',
  High: 'bg-orange-50 text-orange-700 border-orange-200',
  Critical: 'bg-rose-50 text-rose-700 border-rose-200',
};

const BASELINE_MODULES_OPTIONS = [
  'Scope Baseline',
  'Requirements Baseline',
  'WBS',
  'Project Schedule / Gantt',
  'Project Tasks',
  'Cost Baseline / Budget',
  'Quality / Test Plan',
  'Security Plan',
  'Risk Register',
  'Communication Plan',
];

// ==========================================
// 1. CREATE / EDIT CHANGE REQUEST MODAL
// ==========================================
interface ChangeRequestFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  recordToEdit: ChangeRequestRecord | null;
  nextGeneratedId: string;
  defaultDate: string;
  currentUserName: string;
  teamMembers: TeamMember[];
  tasks: Task[];
  milestones: Milestone[];
  risks: RiskItem[];
  onSave: (
    payload: Omit<
      ChangeRequestRecord,
      'id' | 'isOriginalBaseline' | 'history' | 'baselineUpdates' | 'baselineUpdateConfirmed' | 'timeline' | 'createdAt' | 'updatedAt'
    >,
    existingId?: string
  ) => void;
}

export const ChangeRequestFormModal: React.FC<ChangeRequestFormModalProps> = ({
  isOpen,
  onClose,
  recordToEdit,
  nextGeneratedId,
  defaultDate,
  currentUserName,
  teamMembers,
  tasks,
  milestones,
  risks,
  onSave,
}) => {
  const [formSection, setFormSection] = useState<'basic' | 'details' | 'impact' | 'decision' | 'impl'>('basic');
  const [error, setError] = useState('');

  // Basic
  const [title, setTitle] = useState('');
  const [requestedBy, setRequestedBy] = useState('');
  const [requestDate, setRequestDate] = useState(defaultDate);
  const [category, setCategory] = useState<ChangeCategory>('Scope');
  const [priority, setPriority] = useState<ChangePriority>('Medium');
  const [workflowStatus, setWorkflowStatus] = useState<ChangeWorkflowStatus>('Submitted');

  // Details & Links
  const [description, setDescription] = useState('');
  const [reason, setReason] = useState('');
  const [expectedBenefits, setExpectedBenefits] = useState('');
  const [impactIfRejected, setImpactIfRejected] = useState('');
  const [relatedDeliverable, setRelatedDeliverable] = useState('');
  const [relatedWbsPackage, setRelatedWbsPackage] = useState('');
  const [relatedRequirement, setRelatedRequirement] = useState('');
  const [relatedRisk, setRelatedRisk] = useState('');
  const [moduleLinks, setModuleLinks] = useState<ChangeModuleLinks>({
    scopeItemIds: [],
    requirementIds: [],
    wbsPackageCodes: [],
    taskIds: [],
    milestoneIds: [],
    deliverableNames: [],
    budgetCategories: [],
    riskIds: [],
    teamMemberNames: [],
    meetingReferences: [],
  });

  // 5-Dimension Impact Assessment
  const [impactAssessment, setImpactAssessment] = useState<ChangeImpactAssessment>({
    scope: { level: 'None', description: '' },
    cost: { level: 'None', description: '' },
    schedule: { level: 'None', description: '' },
    quality: { level: 'None', description: '' },
    security: { level: 'None', description: 'N/A' },
  });

  // Decision & Approval
  const [decision, setDecision] = useState<ChangeDecision>('Pending');
  const [approver, setApprover] = useState('');
  const [approvalDate, setApprovalDate] = useState('');
  const [decisionComments, setDecisionComments] = useState('');
  const [conditionsOfApproval, setConditionsOfApproval] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');

  // Implementation Tracking
  const [implementationStatus, setImplementationStatus] = useState<ImplementationStatus>('Not Started');
  const [assignedOwner, setAssignedOwner] = useState('');
  const [plannedImplementationDate, setPlannedImplementationDate] = useState('');
  const [actualImplementationDate, setActualImplementationDate] = useState('');
  const [relatedPlanUpdated, setRelatedPlanUpdated] = useState('');
  const [datePlanUpdatedDisplay, setDatePlanUpdatedDisplay] = useState('');
  const [verificationEvidence, setVerificationEvidence] = useState('');
  const [closureDate, setClosureDate] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setFormSection('basic');

    if (recordToEdit) {
      setTitle(recordToEdit.title);
      setRequestedBy(recordToEdit.requestedBy);
      setRequestDate(recordToEdit.requestDate);
      setCategory(recordToEdit.category);
      setPriority(recordToEdit.priority);
      setWorkflowStatus(recordToEdit.workflowStatus);
      setDescription(recordToEdit.description);
      setReason(recordToEdit.reason);
      setExpectedBenefits(recordToEdit.expectedBenefits);
      setImpactIfRejected(recordToEdit.impactIfRejected);
      setRelatedDeliverable(recordToEdit.relatedDeliverable);
      setRelatedWbsPackage(recordToEdit.relatedWbsPackage);
      setRelatedRequirement(recordToEdit.relatedRequirement);
      setRelatedRisk(recordToEdit.relatedRisk);
      setModuleLinks({
        scopeItemIds: recordToEdit.moduleLinks?.scopeItemIds || [],
        requirementIds: recordToEdit.moduleLinks?.requirementIds || [],
        wbsPackageCodes: recordToEdit.moduleLinks?.wbsPackageCodes || [],
        taskIds: recordToEdit.moduleLinks?.taskIds || [],
        milestoneIds: recordToEdit.moduleLinks?.milestoneIds || [],
        deliverableNames: recordToEdit.moduleLinks?.deliverableNames || [],
        budgetCategories: recordToEdit.moduleLinks?.budgetCategories || [],
        riskIds: recordToEdit.moduleLinks?.riskIds || [],
        teamMemberNames: recordToEdit.moduleLinks?.teamMemberNames || [],
        meetingReferences: recordToEdit.moduleLinks?.meetingReferences || [],
      });
      setImpactAssessment({
        scope: recordToEdit.impactAssessment?.scope || { level: 'None', description: '' },
        cost: recordToEdit.impactAssessment?.cost || { level: 'None', description: '' },
        schedule: recordToEdit.impactAssessment?.schedule || { level: 'None', description: '' },
        quality: recordToEdit.impactAssessment?.quality || { level: 'None', description: '' },
        security: {
          level: recordToEdit.impactAssessment?.security?.level || 'None',
          description: recordToEdit.impactAssessment?.security?.description?.trim()
            ? recordToEdit.impactAssessment.security.description
            : 'N/A',
        },
        resource: recordToEdit.impactAssessment?.resource,
        risk: recordToEdit.impactAssessment?.risk,
        technical: recordToEdit.impactAssessment?.technical,
        stakeholder: recordToEdit.impactAssessment?.stakeholder,
      });
      setDecision(recordToEdit.decision);
      setApprover(recordToEdit.approver);
      setApprovalDate(recordToEdit.approvalDate);
      setDecisionComments(recordToEdit.decisionComments);
      setConditionsOfApproval(recordToEdit.conditionsOfApproval);
      setReviewNotes(recordToEdit.reviewNotes);
      setImplementationStatus(recordToEdit.implementationStatus);
      setAssignedOwner(recordToEdit.assignedOwner);
      setPlannedImplementationDate(recordToEdit.plannedImplementationDate);
      setActualImplementationDate(recordToEdit.actualImplementationDate);
      setRelatedPlanUpdated(recordToEdit.relatedPlanUpdated);
      setDatePlanUpdatedDisplay(recordToEdit.datePlanUpdatedDisplay);
      setVerificationEvidence(recordToEdit.verificationEvidence);
      setClosureDate(recordToEdit.closureDate);
    } else {
      setTitle('');
      setRequestedBy(currentUserName || teamMembers[0]?.name || 'Aya Ashraf');
      setRequestDate(defaultDate);
      setCategory('Scope');
      setPriority('Medium');
      setWorkflowStatus('Submitted');
      setDescription('');
      setReason('');
      setExpectedBenefits('');
      setImpactIfRejected('');
      setRelatedDeliverable('');
      setRelatedWbsPackage('');
      setRelatedRequirement('');
      setRelatedRisk('');
      setModuleLinks({
        scopeItemIds: [],
        requirementIds: [],
        wbsPackageCodes: [],
        taskIds: [],
        milestoneIds: [],
        deliverableNames: [],
        budgetCategories: [],
        riskIds: [],
        teamMemberNames: [],
        meetingReferences: [],
      });
      setImpactAssessment({
        scope: { level: 'None', description: '' },
        cost: { level: 'None', description: '' },
        schedule: { level: 'None', description: '' },
        quality: { level: 'None', description: '' },
        security: { level: 'None', description: 'N/A' },
      });
      setDecision('Pending');
      setApprover('');
      setApprovalDate('');
      setDecisionComments('');
      setConditionsOfApproval('');
      setReviewNotes('');
      setImplementationStatus('Not Started');
      setAssignedOwner(teamMembers[0]?.name || 'Aya Ashraf');
      setPlannedImplementationDate('');
      setActualImplementationDate('');
      setRelatedPlanUpdated('');
      setDatePlanUpdatedDisplay('');
      setVerificationEvidence('');
      setClosureDate('');
    }
  }, [isOpen, recordToEdit, defaultDate, currentUserName, teamMembers]);

  if (!isOpen) return null;

  const toggleLinkItem = (key: keyof ChangeModuleLinks, value: string) => {
    setModuleLinks((prev) => {
      const current = prev[key] || [];
      return {
        ...prev,
        [key]: current.includes(value)
          ? current.filter((x) => x !== value)
          : [...current, value],
      };
    });
  };

  const updateImpactField = (
    dim: 'scope' | 'cost' | 'schedule' | 'quality' | 'security',
    field: 'level' | 'description',
    val: string
  ) => {
    setImpactAssessment((prev) => ({
      ...prev,
      [dim]: {
        ...(prev[dim] || { level: 'None', description: '' }),
        [field]: val,
      },
    }));
  };

  const handleDecisionChange = (nextDecision: ChangeDecision) => {
    setDecision(nextDecision);
    if (nextDecision === 'Rejected') {
      setWorkflowStatus('Rejected');
      setImplementationStatus('Cancelled');
    } else if (nextDecision === 'Deferred') {
      setWorkflowStatus('Deferred');
    } else if (nextDecision === 'Approved' && (workflowStatus === 'Submitted' || workflowStatus === 'Under Review' || workflowStatus === 'Impact Assessment')) {
      setWorkflowStatus('Decision');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !requestedBy.trim() || !requestDate || !description.trim()) {
      setError('Please complete Change Title, Requested By, Request Date, and Description.');
      return;
    }

    const computedPlanDisplay =
      datePlanUpdatedDisplay.trim() ||
      (approvalDate && relatedPlanUpdated.trim()
        ? `${approvalDate} – ${relatedPlanUpdated.trim()}`
        : relatedPlanUpdated.trim() || (decision === 'Pending' ? 'Pending review' : `${decision} (${approvalDate || requestDate})`));

    const normalizedImpact: ChangeImpactAssessment = {
      ...impactAssessment,
      scope: {
        level: impactAssessment.scope.level,
        description: impactAssessment.scope.description.trim(),
      },
      cost: {
        level: impactAssessment.cost.level,
        description: impactAssessment.cost.description.trim(),
      },
      schedule: {
        level: impactAssessment.schedule.level,
        description: impactAssessment.schedule.description.trim(),
      },
      quality: {
        level: impactAssessment.quality.level,
        description: impactAssessment.quality.description.trim(),
      },
      security: {
        level: impactAssessment.security.level,
        description: impactAssessment.security.description.trim() || 'N/A',
      },
    };

    onSave(
      {
        title: title.trim(),
        requestedBy: requestedBy.trim(),
        requestDate,
        category,
        priority,
        workflowStatus,
        description: description.trim(),
        reason: reason.trim() || description.trim(),
        expectedBenefits: expectedBenefits.trim(),
        impactIfRejected: impactIfRejected.trim(),
        relatedDeliverable: relatedDeliverable.trim(),
        relatedWbsPackage: relatedWbsPackage.trim(),
        relatedRequirement: relatedRequirement.trim(),
        relatedRisk: relatedRisk.trim(),
        moduleLinks,
        impactAssessment: normalizedImpact,
        impactAssessmentVersion: 2,
        originalImpactSummary: [
          `Scope Impact: ${normalizedImpact.scope.description || '—'}`,
          `Cost Impact: ${normalizedImpact.cost.description || '—'}`,
          `Schedule Impact: ${normalizedImpact.schedule.description || '—'}`,
          `Quality Impact: ${normalizedImpact.quality.description || '—'}`,
          `Security Impact: ${normalizedImpact.security.description || 'N/A'}`,
        ],
        decision,
        approver: approver.trim() || (decision === 'Pending' ? 'Pending Assignment' : 'Project Manager'),
        approvalDate,
        decisionComments: decisionComments.trim(),
        conditionsOfApproval: conditionsOfApproval.trim(),
        reviewNotes: reviewNotes.trim(),
        implementationStatus,
        assignedOwner: assignedOwner.trim() || requestedBy.trim(),
        plannedImplementationDate,
        actualImplementationDate,
        relatedPlanUpdated: relatedPlanUpdated.trim(),
        datePlanUpdatedDisplay: computedPlanDisplay,
        verificationEvidence: verificationEvidence.trim(),
        closureDate,
      },
      recordToEdit?.id
    );
    onClose();
  };

  const allScopeItems = [...INITIAL_IN_SCOPE_ITEMS, ...INITIAL_OUT_OF_SCOPE_ITEMS];
  const allReqs = [...INITIAL_FUNCTIONAL_REQUIREMENTS, ...INITIAL_NON_FUNCTIONAL_REQUIREMENTS];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#EAF0F7]">
          <div className="flex items-center gap-2.5">
            <GitPullRequest className="w-5 h-5 text-[#D99A24]" />
            <div>
              <h3 className="text-base font-bold text-[#102653]">
                {recordToEdit
                  ? `Edit Change Request (${recordToEdit.id})`
                  : `New Change Request (${nextGeneratedId})`}
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Approved changes require explicit PM baseline confirmation before modifying project plans.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="px-6 py-2.5 bg-[#F4F6F9] border-b border-[#E2E8F0] flex flex-wrap gap-1.5 text-xs">
          {[
            { id: 'basic', label: '1. Basic Information' },
            { id: 'details', label: '2. Request Details & Links' },
            { id: 'impact', label: '3. Impact Assessment' },
            { id: 'decision', label: '4. Decision & Approval' },
            { id: 'impl', label: '5. Implementation Tracking' },
          ].map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setFormSection(sec.id as any)}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                formSection === sec.id
                  ? 'bg-[#102653] text-white'
                  : 'bg-white text-[#243247] hover:bg-[#EAF0F7] border border-[#E2E8F0]'
              }`}
            >
              {sec.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs flex-1">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* SECTION 1: BASIC INFORMATION */}
          {formSection === 'basic' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Change Request ID
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={recordToEdit ? recordToEdit.id : nextGeneratedId}
                    className="w-full bg-[#EAF0F7] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#102653] font-mono font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Change Title <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Concise title of the requested change..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Requested By <span className="text-rose-600">*</span>
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={teamMembers.some((m) => m.name === requestedBy) ? requestedBy : '__custom__'}
                      onChange={(e) => {
                        if (e.target.value !== '__custom__') setRequestedBy(e.target.value);
                      }}
                      className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-2.5 py-2 text-[#243247] max-w-[160px] focus:outline-none focus:border-[#D99A24]"
                    >
                      {teamMembers.map((m) => (
                        <option key={m.id} value={m.name}>
                          {m.name}
                        </option>
                      ))}
                      <option value="__custom__">Other...</option>
                    </select>
                    <input
                      type="text"
                      value={requestedBy}
                      onChange={(e) => setRequestedBy(e.target.value)}
                      placeholder="Requester name or role"
                      className="flex-1 bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Request Date <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="date"
                    value={requestDate}
                    onChange={(e) => setRequestDate(e.target.value)}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ChangeCategory)}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as ChangePriority)}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">Workflow Stage</label>
                  <select
                    value={workflowStatus}
                    onChange={(e) => setWorkflowStatus(e.target.value as ChangeWorkflowStatus)}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                  >
                    {ALL_WORKFLOW_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1.5">
                  Description of Requested Change <span className="text-rose-600">*</span>
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the requested change clearly..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                  required
                />
              </div>
            </div>
          )}

          {/* SECTION 2: REQUEST DETAILS & MODULE LINKS */}
          {formSection === 'details' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Reason / Justification
                  </label>
                  <textarea
                    rows={2}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Business or technical driver for this change..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Expected Benefits
                  </label>
                  <textarea
                    rows={2}
                    value={expectedBenefits}
                    onChange={(e) => setExpectedBenefits(e.target.value)}
                    placeholder="Expected value, quality, or risk reduction benefits..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1.5">
                  Impact if the Change is Rejected
                </label>
                <textarea
                  rows={2}
                  value={impactIfRejected}
                  onChange={(e) => setImpactIfRejected(e.target.value)}
                  placeholder="Consequences of keeping the baseline unchanged..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Related Project Deliverable
                  </label>
                  <input
                    type="text"
                    value={relatedDeliverable}
                    onChange={(e) => setRelatedDeliverable(e.target.value)}
                    placeholder="e.g., DEL-11 – System Design & UI/UX Prototype"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] placeholder-[#94A3B8] mb-1.5 focus:outline-none focus:border-[#D99A24]"
                  />
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        setRelatedDeliverable(e.target.value);
                        toggleLinkItem('deliverableNames', e.target.value);
                      }
                    }}
                    className="w-full bg-[#EAF0F7] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[#102653]"
                  >
                    <option value="">+ Pick Official Deliverable...</option>
                    {OFFICIAL_PROJECT_DELIVERABLES.map((d) => (
                      <option key={d.id} value={`${d.id} – ${d.name} (${d.dueDate})`}>
                        {d.id} – {d.name} ({d.dueDate})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Related WBS Work Package
                  </label>
                  <input
                    type="text"
                    value={relatedWbsPackage}
                    onChange={(e) => setRelatedWbsPackage(e.target.value)}
                    placeholder="e.g., 1.4.3 Student Career Readiness Modules"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] placeholder-[#94A3B8] mb-1.5 focus:outline-none focus:border-[#D99A24]"
                  />
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        const [code, ...rest] = e.target.value.split('::');
                        setRelatedWbsPackage(`${code} ${rest.join('::')}`);
                        toggleLinkItem('wbsPackageCodes', code);
                      }
                    }}
                    className="w-full bg-[#EAF0F7] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[#102653]"
                  >
                    <option value="">+ Pick WBS Work Package...</option>
                    {OFFICIAL_WBS_DATA.workPackages.flatMap((wp) => [
                      <option key={wp.code} value={`${wp.code}::${wp.name}`}>
                        {wp.code} – {wp.name}
                      </option>,
                      ...wp.subPackages.map((sp) => (
                        <option key={sp.code} value={`${sp.code}::${sp.name}`}>
                          &nbsp;&nbsp;{sp.code} – {sp.name}
                        </option>
                      )),
                    ])}
                  </select>
                </div>

                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Related Requirement
                  </label>
                  <input
                    type="text"
                    value={relatedRequirement}
                    onChange={(e) => setRelatedRequirement(e.target.value)}
                    placeholder="e.g., FR-04, NFR-06"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] placeholder-[#94A3B8] mb-1.5 focus:outline-none focus:border-[#D99A24]"
                  />
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        setRelatedRequirement((prev) =>
                          prev ? `${prev}, ${e.target.value}` : e.target.value
                        );
                        toggleLinkItem('requirementIds', e.target.value.split(' ')[0]);
                      }
                    }}
                    className="w-full bg-[#EAF0F7] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[#102653]"
                  >
                    <option value="">+ Link Requirement (FR / NFR)...</option>
                    {allReqs.map((r) => (
                      <option key={r.id} value={`${r.id} – ${r.area}`}>
                        {r.id} – {r.area}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Related Risk
                  </label>
                  <input
                    type="text"
                    value={relatedRisk}
                    onChange={(e) => setRelatedRisk(e.target.value)}
                    placeholder="e.g., R3 – Scope creep"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] placeholder-[#94A3B8] mb-1.5 focus:outline-none focus:border-[#D99A24]"
                  />
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) {
                        setRelatedRisk((prev) =>
                          prev ? `${prev}; ${e.target.value}` : e.target.value
                        );
                        toggleLinkItem('riskIds', e.target.value.split(' ')[0]);
                      }
                    }}
                    className="w-full bg-[#EAF0F7] border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[#102653]"
                  >
                    <option value="">+ Link Risk Register Item...</option>
                    {risks.map((r) => (
                      <option key={r.id} value={`${r.id} – ${r.title}`}>
                        {r.id} – {r.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cross-Module References */}
              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4 space-y-3">
                <div className="text-[11px] font-bold text-[#102653] uppercase tracking-wider">
                  Cross-Module Reference Links
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#64748B] font-medium mb-1">Affected Milestones</label>
                    <div className="flex flex-wrap gap-1">
                      {milestones.map((m) => {
                        const active = moduleLinks.milestoneIds.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => toggleLinkItem('milestoneIds', m.id)}
                            className={`px-2 py-0.5 rounded font-mono text-[10px] border cursor-pointer ${
                              active
                                ? 'bg-amber-50 text-amber-800 border-amber-300 font-bold'
                                : 'bg-white text-[#64748B] border-[#E2E8F0]'
                            }`}
                          >
                            {m.id}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[#64748B] font-medium mb-1">Affected Budget Categories</label>
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) toggleLinkItem('budgetCategories', e.target.value);
                      }}
                      className="w-full bg-white border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[11px] text-[#243247]"
                    >
                      <option value="">+ Toggle Budget Category...</option>
                      {OFFICIAL_COST_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {moduleLinks.budgetCategories.includes(cat) ? '✓ ' : ''}
                          {cat}
                        </option>
                      ))}
                    </select>
                    {moduleLinks.budgetCategories.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {moduleLinks.budgetCategories.map((c) => (
                          <span
                            key={c}
                            className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[#64748B] font-medium mb-1">Affected Tasks</label>
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) toggleLinkItem('taskIds', e.target.value);
                      }}
                      className="w-full bg-white border border-[#CBD5E1] rounded-lg px-2.5 py-1.5 text-[11px] text-[#243247]"
                    >
                      <option value="">+ Toggle Project Task...</option>
                      {tasks.map((t) => (
                        <option key={t.id} value={t.id}>
                          {moduleLinks.taskIds.includes(t.id) ? '✓ ' : ''}
                          {t.id} – {t.name}
                        </option>
                      ))}
                    </select>
                    {moduleLinks.taskIds.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {moduleLinks.taskIds.map((id) => (
                          <span
                            key={id}
                            className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200"
                          >
                            {id}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[#64748B] font-medium mb-1">Scope Items & Meetings</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) toggleLinkItem('scopeItemIds', e.target.value);
                        }}
                        className="bg-white border border-[#CBD5E1] rounded-lg px-2 py-1.5 text-[11px] text-[#243247]"
                      >
                        <option value="">+ Scope Item...</option>
                        {allScopeItems.map((s) => (
                          <option key={s.id} value={s.id}>
                            {moduleLinks.scopeItemIds.includes(s.id) ? '✓ ' : ''}
                            {s.id} – {s.area}
                          </option>
                        ))}
                      </select>
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) toggleLinkItem('meetingReferences', e.target.value);
                        }}
                        className="bg-white border border-[#CBD5E1] rounded-lg px-2 py-1.5 text-[11px] text-[#243247]"
                      >
                        <option value="">+ Comm Activity...</option>
                        {INITIAL_COMMUNICATION_ACTIVITIES.map((cm) => (
                          <option key={cm.id} value={cm.id}>
                            {moduleLinks.meetingReferences.includes(cm.id) ? '✓ ' : ''}
                            {cm.id} – {cm.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: 5-DIMENSION IMPACT ASSESSMENT */}
          {formSection === 'impact' && (
            <div className="space-y-3">
              <div className="bg-[#EAF0F7] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[11px] text-[#102653]">
                Capture each impact dimension independently. Enter <strong>N/A</strong> for Security Impact when not applicable.
              </div>
              <div className="grid grid-cols-1 gap-3">
                {(
                  [
                    {
                      key: 'scope',
                      label: 'Scope Impact',
                      hint: 'Describe whether the change adds, modifies, or removes scope, features, requirements, or workflows.',
                      placeholder: 'e.g., Minor enhancement / New workflow and controls...',
                    },
                    {
                      key: 'cost',
                      label: 'Cost Impact',
                      hint: 'Include the estimated financial impact, using EGP when applicable.',
                      placeholder: 'e.g., EGP 25,000 (estimated)...',
                    },
                    {
                      key: 'schedule',
                      label: 'Schedule Impact',
                      hint: 'Include the estimated time impact, such as working days or milestone changes.',
                      placeholder: 'e.g., 4 working days...',
                    },
                    {
                      key: 'quality',
                      label: 'Quality Impact',
                      hint: 'Explain the effect on quality, usability, completeness, performance, or user experience.',
                      placeholder: 'e.g., Improves transparency, usability, and recommendation relevance...',
                    },
                    {
                      key: 'security',
                      label: 'Security Impact',
                      hint: 'Include security implications when applicable. If not applicable, display "N/A".',
                      placeholder: 'N/A',
                    },
                  ] as const
                ).map(({ key, label, hint, placeholder }) => {
                  const dim = impactAssessment[key] || { level: 'None', description: '' };
                  return (
                    <div
                      key={key}
                      className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3.5 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-[#102653]">{label}</span>
                          <p className="text-[10px] text-[#64748B] mt-0.5">{hint}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {key === 'security' && dim.description.trim() !== 'N/A' && (
                            <button
                              type="button"
                              onClick={() => {
                                updateImpactField('security', 'level', 'None');
                                updateImpactField('security', 'description', 'N/A');
                              }}
                              className="px-2 py-1 rounded-lg bg-white hover:bg-[#EAF0F7] border border-[#CBD5E1] text-[10px] font-semibold text-[#102653] cursor-pointer"
                            >
                              Set N/A
                            </button>
                          )}
                          <select
                            value={dim.level}
                            onChange={(e) => updateImpactField(key, 'level', e.target.value)}
                            className="bg-white border border-[#CBD5E1] rounded-lg px-2 py-1 text-[11px] text-[#102653] font-semibold focus:outline-none focus:border-[#D99A24]"
                          >
                            {IMPACT_LEVELS.map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={dim.description}
                        onChange={(e) => updateImpactField(key, 'description', e.target.value)}
                        placeholder={placeholder}
                        className="w-full bg-white border border-[#CBD5E1] rounded-lg px-3 py-2 text-xs text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SECTION 4: DECISION & APPROVAL */}
          {formSection === 'decision' && (
            <div className="space-y-4">
              {decision === 'Approved' && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2.5 text-[#243247]">
                  <ShieldAlert className="w-4 h-4 text-[#D99A24] shrink-0 mt-0.5" />
                  <div>
                    Approving a Change Request does <strong>not</strong> automatically modify
                    project baselines. After saving, use the Baseline Update Confirmation step in
                    the Change Request details view to confirm which project plans were updated.
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">Decision</label>
                  <select
                    value={decision}
                    onChange={(e) => handleDecisionChange(e.target.value as ChangeDecision)}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                  >
                    {DECISIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">Approver</label>
                  <input
                    type="text"
                    value={approver}
                    onChange={(e) => setApprover(e.target.value)}
                    placeholder="e.g., Project Sponsor / Project Manager"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>

                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Approval / Decision Date
                  </label>
                  <input
                    type="date"
                    value={approvalDate}
                    onChange={(e) => setApprovalDate(e.target.value)}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1.5">
                  Decision Comments
                </label>
                <textarea
                  rows={2}
                  value={decisionComments}
                  onChange={(e) => setDecisionComments(e.target.value)}
                  placeholder="Rationale for approval, rejection, or deferral..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Conditions of Approval
                  </label>
                  <textarea
                    rows={2}
                    value={conditionsOfApproval}
                    onChange={(e) => setConditionsOfApproval(e.target.value)}
                    placeholder="Any constraints, budget guardrails, or scope conditions..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">Review Notes</label>
                  <textarea
                    rows={2}
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="CCB or supervisor review notes..."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SECTION 5: IMPLEMENTATION TRACKING */}
          {formSection === 'impl' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Implementation Status
                  </label>
                  <select
                    value={implementationStatus}
                    onChange={(e) =>
                      setImplementationStatus(e.target.value as ImplementationStatus)
                    }
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                  >
                    {IMPL_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Assigned Owner
                  </label>
                  <input
                    type="text"
                    value={assignedOwner}
                    onChange={(e) => setAssignedOwner(e.target.value)}
                    placeholder="Responsible team member"
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>

                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Closure Date
                  </label>
                  <input
                    type="date"
                    value={closureDate}
                    onChange={(e) => setClosureDate(e.target.value)}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Planned Implementation Date
                  </label>
                  <input
                    type="date"
                    value={plannedImplementationDate}
                    onChange={(e) => setPlannedImplementationDate(e.target.value)}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Actual Implementation Date
                  </label>
                  <input
                    type="date"
                    value={actualImplementationDate}
                    onChange={(e) => setActualImplementationDate(e.target.value)}
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Related Plan / Baseline Updated
                  </label>
                  <input
                    type="text"
                    value={relatedPlanUpdated}
                    onChange={(e) => setRelatedPlanUpdated(e.target.value)}
                    placeholder="e.g., Requirements & Design updated."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
                <div>
                  <label className="block text-[#243247] font-semibold mb-1.5">
                    Date / Plan Updated Display
                  </label>
                  <input
                    type="text"
                    value={datePlanUpdatedDisplay}
                    onChange={(e) => setDatePlanUpdatedDisplay(e.target.value)}
                    placeholder="e.g., 15 Mar 2027 – Requirements & Design updated."
                    className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2.5 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#243247] font-semibold mb-1.5">
                  Verification / Acceptance Evidence
                </label>
                <textarea
                  rows={2}
                  value={verificationEvidence}
                  onChange={(e) => setVerificationEvidence(e.target.value)}
                  placeholder="Test evidence, sign-off document, or acceptance record..."
                  className="w-full bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                />
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0]">
            <div className="text-[11px] text-[#64748B]">
              All edits are logged to the immutable Change Request History.
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{recordToEdit ? 'Save Changes' : 'Submit Change Request'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// ==========================================
// 2. CHANGE REQUEST DETAIL MODAL (WORKFLOW, BASELINE GUARD, TIMELINE, HISTORY)
// ==========================================
interface ChangeRequestDetailModalProps {
  record: ChangeRequestRecord | null;
  currentUserName: string;
  reportingDate?: string;
  isHistoricalSnapshot?: boolean;
  onClose: () => void;
  onEdit: (record: ChangeRequestRecord) => void;
  onAdvanceStage: (id: string, nextStage: ChangeWorkflowStatus) => void;
  onConfirmBaselineUpdate: (
    id: string,
    affectedModules: string[],
    summary: string,
    alsoSyncScopeLog: boolean
  ) => void;
  onAddComment: (id: string, comment: string) => void;
  onArchiveToggle: (record: ChangeRequestRecord) => void;
  onNavigateModule?: (tab: NavigationTab) => void;
}

export const ChangeRequestDetailModal: React.FC<ChangeRequestDetailModalProps> = ({
  record,
  currentUserName,
  reportingDate,
  isHistoricalSnapshot,
  onClose,
  onEdit,
  onAdvanceStage,
  onConfirmBaselineUpdate,
  onAddComment,
  onArchiveToggle,
  onNavigateModule,
}) => {
  const [activeTab, setActiveTab] = useState<'details' | 'impact' | 'workflow' | 'history'>('details');
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [baselineSummary, setBaselineSummary] = useState('');
  const [alsoSyncScopeLog, setAlsoSyncScopeLog] = useState(false);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    if (!record) return;
    setActiveTab('details');
    setSelectedModules([]);
    setBaselineSummary(record.relatedPlanUpdated || '');
    setAlsoSyncScopeLog(false);
    setCommentText('');
  }, [record?.id]);

  if (!record) return null;

  const currentStageIndex = WORKFLOW_STAGES.indexOf(record.workflowStatus);
  const isTerminalBranch =
    record.workflowStatus === 'Rejected' ||
    record.workflowStatus === 'Deferred' ||
    record.workflowStatus === 'Cancelled';

  const handleToggleModule = (mod: string) => {
    setSelectedModules((prev) =>
      prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]
    );
  };

  const handleBaselineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedModules.length === 0 || !baselineSummary.trim()) return;
    onConfirmBaselineUpdate(
      record.id,
      selectedModules,
      baselineSummary.trim(),
      alsoSyncScopeLog
    );
    setSelectedModules([]);
    setBaselineSummary('');
    setAlsoSyncScopeLog(false);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(record.id, commentText.trim());
    setCommentText('');
  };

  const timelineStages = [
    { step: 1, label: 'Request Submitted', date: record.timeline.submittedDate || record.requestDate, person: record.timeline.submittedBy || record.requestedBy },
    { step: 2, label: 'Impact Assessment', date: record.timeline.impactAssessmentDate, person: record.timeline.impactAssessedBy },
    { step: 3, label: 'Review', date: record.timeline.reviewDate, person: record.timeline.reviewedBy },
    { step: 4, label: 'Decision', date: record.timeline.decisionDate || record.approvalDate, person: record.timeline.decidedBy || (record.decision !== 'Pending' ? record.approver : undefined) },
    { step: 5, label: 'Baseline Update', date: record.timeline.baselineUpdateDate, person: record.timeline.baselineUpdatedBy },
    { step: 6, label: 'Implementation', date: record.timeline.implementationDate || record.actualImplementationDate, person: record.timeline.implementedBy || (record.actualImplementationDate ? record.assignedOwner : undefined) },
    { step: 7, label: 'Verification', date: record.timeline.verificationDate, person: record.timeline.verifiedBy },
    { step: 8, label: 'Closure', date: record.timeline.closureDate || record.closureDate, person: record.timeline.closedBy },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] bg-[#EAF0F7] flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-white text-[#102653] border border-[#CBD5E1]">
                {record.id}
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                  record.isOriginalBaseline
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-cyan-50 text-cyan-700 border-cyan-200'
                }`}
              >
                {record.isOriginalBaseline ? 'Original Baseline (CR-01–CR-14)' : 'Dashboard Created'}
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-[#243247] border border-[#CBD5E1]">
                {record.category}
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                {record.priority} Priority
              </span>
              {record.isArchived && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                  Archived
                </span>
              )}
              {isHistoricalSnapshot && reportingDate && (
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-[#102653] border border-[#CBD5E1] font-mono">
                  As of {reportingDate}
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-[#102653] mt-1.5">{record.title}</h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#102653] hover:bg-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="px-6 py-2.5 bg-[#F4F6F9] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'details', label: 'Details & Linked Modules' },
              { id: 'impact', label: 'Impact Assessment' },
              { id: 'workflow', label: 'Workflow, Baseline & Timeline' },
              { id: 'history', label: `History & Audit (${record.history.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id as any)}
                className={`px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-[#102653] text-white'
                    : 'bg-white text-[#243247] hover:bg-[#EAF0F7] border border-[#E2E8F0]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onArchiveToggle(record)}
              className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0] flex items-center gap-1 cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>{record.isArchived ? 'Restore' : 'Archive'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(record);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold cursor-pointer"
            >
              Edit Record
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-xs flex-1">
          {/* Baseline Protection Warning if Approved & Unconfirmed */}
          {record.decision === 'Approved' && !record.baselineUpdateConfirmed && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-[#D99A24] shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-amber-800">
                    Baseline Update Confirmation Required
                  </div>
                  <div className="text-[#243247] mt-0.5">
                    This approved change has not automatically modified any project baseline. Confirm
                    which plans or modules should be updated and record the update explicitly.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('workflow')}
                className="px-3 py-1.5 rounded-lg bg-[#D99A24] hover:bg-[#C2861B] text-white font-bold shrink-0 cursor-pointer"
              >
                Confirm Baseline Update
              </button>
            </div>
          )}

          {/* TAB 1: DETAILS & LINKED MODULES */}
          {activeTab === 'details' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] text-[#64748B] uppercase font-semibold">Requested By</div>
                  <div className="text-[#102653] font-semibold mt-1">{record.requestedBy}</div>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] text-[#64748B] uppercase font-semibold">Request Date</div>
                  <div className="text-[#B07A14] font-mono font-bold mt-1">{record.requestDate}</div>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] text-[#64748B] uppercase font-semibold">Decision</div>
                  <div className="text-[#102653] font-bold mt-1">
                    {record.decision === 'Pending' ? 'Pending Approval' : record.decision}
                  </div>
                </div>
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[10px] text-[#64748B] uppercase font-semibold">Implementation</div>
                  <div className="text-emerald-700 font-semibold mt-1">{record.implementationStatus}</div>
                </div>
              </div>

              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4 space-y-3">
                <div>
                  <div className="text-[10px] text-[#64748B] uppercase font-semibold mb-1">
                    Requested Change / Description
                  </div>
                  <div className="text-[#243247] leading-relaxed">{record.description}</div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E2E8F0]">
                  <div>
                    <div className="text-[10px] text-[#64748B] uppercase font-semibold mb-1">
                      Reason / Justification
                    </div>
                    <div className="text-[#243247]">{record.reason || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#64748B] uppercase font-semibold mb-1">
                      Expected Benefits
                    </div>
                    <div className="text-[#243247]">{record.expectedBenefits || '—'}</div>
                  </div>
                </div>
                {record.impactIfRejected && (
                  <div className="pt-2 border-t border-[#E2E8F0]">
                    <div className="text-[10px] text-[#64748B] uppercase font-semibold mb-1">
                      Impact if Rejected
                    </div>
                    <div className="text-[#243247]">{record.impactIfRejected}</div>
                  </div>
                )}
              </div>

              {/* Traceability & Cross-Module Navigation */}
              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#102653] uppercase tracking-wider">
                  <Link2 className="w-3.5 h-3.5 text-[#D99A24]" />
                  <span>Linked Project Artifacts & Dashboard Modules</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] text-[#64748B] uppercase font-semibold block">Deliverable</span>
                    <span className="text-[#243247]">{record.relatedDeliverable || '—'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#64748B] uppercase font-semibold block">WBS Work Package</span>
                    <span className="text-[#243247]">{record.relatedWbsPackage || '—'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#64748B] uppercase font-semibold block">Requirement</span>
                    <span className="text-[#243247]">{record.relatedRequirement || '—'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#64748B] uppercase font-semibold block">Risk Reference</span>
                    <span className="text-[#243247]">{record.relatedRisk || '—'}</span>
                  </div>
                </div>

                {/* Clickable Linked Module Chips */}
                <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E8F0]">
                  {record.moduleLinks.scopeItemIds.length > 0 && onNavigateModule && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateModule('scope');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Scope ({record.moduleLinks.scopeItemIds.join(', ')})</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                  {record.moduleLinks.requirementIds.length > 0 && onNavigateModule && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateModule('requirements');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Requirements ({record.moduleLinks.requirementIds.join(', ')})</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                  {record.moduleLinks.wbsPackageCodes.length > 0 && onNavigateModule && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateModule('wbs');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1 cursor-pointer"
                    >
                      <span>WBS ({record.moduleLinks.wbsPackageCodes.join(', ')})</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                  {record.moduleLinks.taskIds.length > 0 && onNavigateModule && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateModule('tasks');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Tasks ({record.moduleLinks.taskIds.join(', ')})</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                  {record.moduleLinks.milestoneIds.length > 0 && onNavigateModule && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateModule('milestones');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Milestones ({record.moduleLinks.milestoneIds.join(', ')})</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                  {record.moduleLinks.budgetCategories.length > 0 && onNavigateModule && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateModule('budget');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Budget ({record.moduleLinks.budgetCategories.join(', ')})</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                  {record.moduleLinks.riskIds.length > 0 && onNavigateModule && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateModule('risks');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-1 cursor-pointer"
                    >
                      <span>Risks ({record.moduleLinks.riskIds.join(', ')})</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                  {record.moduleLinks.meetingReferences.length > 0 && onNavigateModule && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateModule('communication');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#EAF0F7] text-[#243247] border border-[#CBD5E1] flex items-center gap-1 cursor-pointer"
                    >
                      <span>Comms ({record.moduleLinks.meetingReferences.join(', ')})</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: IMPACT ASSESSMENT */}
          {activeTab === 'impact' && (
            <div className="space-y-3">
              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
                {(
                  [
                    { key: 'scope', label: 'Scope Impact' },
                    { key: 'cost', label: 'Cost Impact' },
                    { key: 'schedule', label: 'Schedule Impact' },
                    { key: 'quality', label: 'Quality Impact' },
                    { key: 'security', label: 'Security Impact' },
                  ] as const
                ).map(({ key, label }) => {
                  const item = record.impactAssessment?.[key] || {
                    level: 'None' as ImpactLevel,
                    description: key === 'security' ? 'N/A' : '—',
                  };
                  const displayValue =
                    key === 'security'
                      ? item.description?.trim() || 'N/A'
                      : item.description?.trim() || '—';
                  return (
                    <div key={key} className="p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#102653]">{label}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${IMPACT_BADGE_STYLES[item.level]}`}
                        >
                          {item.level}
                        </span>
                      </div>
                      <div
                        className={`leading-relaxed ${
                          displayValue === 'N/A' ? 'text-[#64748B] font-mono' : 'text-[#243247]'
                        }`}
                      >
                        {displayValue}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: WORKFLOW, BASELINE GUARD & TIMELINE */}
          {activeTab === 'workflow' && (
            <div className="space-y-4">
              {/* Workflow Stepper */}
              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#102653] uppercase tracking-wider">
                    Change Request Workflow
                  </span>
                  <span className="text-[11px] font-mono text-[#64748B]">
                    Current Stage: <strong className="text-[#102653]">{record.workflowStatus}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-7 gap-1.5">
                  {WORKFLOW_STAGES.map((stage, idx) => {
                    const isCurrent = record.workflowStatus === stage;
                    const isPassed = !isTerminalBranch && currentStageIndex > idx;
                    return (
                      <button
                        key={stage}
                        type="button"
                        onClick={() => onAdvanceStage(record.id, stage)}
                        className={`p-2 rounded-lg text-[10px] font-semibold border text-center transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-[#D99A24] text-white border-[#C2861B] font-bold'
                            : isPassed
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-white hover:bg-[#EAF0F7] text-[#64748B] border-[#E2E8F0]'
                        }`}
                        title={`Set workflow stage to ${stage}`}
                      >
                        {stage}
                      </button>
                    );
                  })}
                </div>

                {isTerminalBranch && (
                  <div className="text-[11px] px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] text-[#243247]">
                    Terminal / Deferred Branch Status:{' '}
                    <strong className="text-[#B07A14]">{record.workflowStatus}</strong> — Original
                    record preserved without modifying project baselines.
                  </div>
                )}
              </div>

              {/* Decision & Implementation Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4 space-y-2">
                  <div className="text-[11px] font-bold text-[#102653] uppercase tracking-wider">
                    Decision & Approval
                  </div>
                  <div className="text-[#243247]">
                    <span className="text-[#64748B]">Decision:</span>{' '}
                    <strong className="text-[#102653]">
                      {record.decision === 'Pending' ? 'Pending Approval' : record.decision}
                    </strong>
                  </div>
                  <div className="text-[#243247]">
                    <span className="text-[#64748B]">Approver:</span> {record.approver || '—'}
                  </div>
                  <div className="text-[#243247]">
                    <span className="text-[#64748B]">Approval Date:</span>{' '}
                    <span className="font-mono">{record.approvalDate || '—'}</span>
                  </div>
                  <div className="text-[#243247]">
                    <span className="text-[#64748B]">Comments:</span>{' '}
                    {record.decisionComments || '—'}
                  </div>
                  {record.conditionsOfApproval && (
                    <div className="text-[#243247]">
                      <span className="text-[#64748B]">Conditions:</span>{' '}
                      {record.conditionsOfApproval}
                    </div>
                  )}
                </div>

                <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4 space-y-2">
                  <div className="text-[11px] font-bold text-[#102653] uppercase tracking-wider">
                    Implementation Tracking
                  </div>
                  <div className="text-[#243247]">
                    <span className="text-[#64748B]">Status:</span>{' '}
                    <strong className="text-emerald-700">{record.implementationStatus}</strong>
                  </div>
                  <div className="text-[#243247]">
                    <span className="text-[#64748B]">Owner:</span> {record.assignedOwner || '—'}
                  </div>
                  <div className="text-[#243247]">
                    <span className="text-[#64748B]">Planned / Actual:</span>{' '}
                    <span className="font-mono">
                      {record.plannedImplementationDate || '—'} /{' '}
                      {record.actualImplementationDate || '—'}
                    </span>
                  </div>
                  <div className="text-[#243247]">
                    <span className="text-[#64748B]">Date / Plan Updated:</span>{' '}
                    <span className="text-[#B07A14] font-medium">{record.datePlanUpdatedDisplay || '—'}</span>
                  </div>
                  {record.verificationEvidence && (
                    <div className="text-[#243247]">
                      <span className="text-[#64748B]">Verification:</span>{' '}
                      {record.verificationEvidence}
                    </div>
                  )}
                </div>
              </div>

              {/* Baseline Update Confirmation Guard */}
              {record.decision === 'Approved' && (
                <div className="bg-[#F4F6F9] border border-[#CBD5E1] rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#D99A24]" />
                      <span className="font-bold text-[#102653]">
                        Baseline Update Confirmation Log ({record.baselineUpdates.length})
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        record.baselineUpdateConfirmed
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {record.baselineUpdateConfirmed
                        ? 'Baseline Confirmed'
                        : 'Pending PM Confirmation'}
                    </span>
                  </div>

                  {record.baselineUpdates.length > 0 && (
                    <div className="space-y-2">
                      {record.baselineUpdates.map((bu: BaselineUpdateRecord) => (
                        <div
                          key={bu.id}
                          className="bg-white border border-[#E2E8F0] rounded-lg p-2.5 text-[11px]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[#64748B]">
                            <span className="font-mono font-semibold text-emerald-700">
                              {bu.updatedAt.slice(0, 10)} • Confirmed by {bu.updatedBy}
                            </span>
                            <span>{bu.affectedModules.join(', ')}</span>
                          </div>
                          <div className="text-[#243247] mt-1">{bu.summary}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleBaselineSubmit} className="space-y-2.5 pt-2 border-t border-[#E2E8F0]">
                    <div className="text-[11px] font-semibold text-[#102653]">
                      Record Explicit Project Manager Baseline Update:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {BASELINE_MODULES_OPTIONS.map((mod) => {
                        const active = selectedModules.includes(mod);
                        return (
                          <button
                            key={mod}
                            type="button"
                            onClick={() => handleToggleModule(mod)}
                            className={`px-2 py-1 rounded-lg text-[10px] border cursor-pointer ${
                              active
                                ? 'bg-amber-50 text-amber-800 border-amber-300 font-bold'
                                : 'bg-white text-[#64748B] border-[#E2E8F0]'
                            }`}
                          >
                            {mod}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      value={baselineSummary}
                      onChange={(e) => setBaselineSummary(e.target.value)}
                      placeholder="Describe exact baseline / plan update made..."
                      className="w-full bg-white border border-[#CBD5E1] rounded-xl px-3 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="flex items-center gap-2 text-[11px] text-[#243247] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={alsoSyncScopeLog}
                          onChange={(e) => setAlsoSyncScopeLog(e.target.checked)}
                          className="rounded border-[#CBD5E1] bg-white text-[#D99A24]"
                        />
                        <span>Also record approved change note in Scope Documents change log</span>
                      </label>
                      <button
                        type="submit"
                        disabled={selectedModules.length === 0 || !baselineSummary.trim()}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold cursor-pointer"
                      >
                        Confirm & Record Baseline Update
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* 8-Stage Change Request Timeline */}
              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#102653] uppercase tracking-wider">
                  <Clock className="w-3.5 h-3.5 text-[#D99A24]" />
                  <span>Change Request Lifecycle Timeline (Recorded Dates Only)</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  {timelineStages.map((st) => (
                    <div
                      key={st.step}
                      className={`p-3 rounded-xl border ${
                        st.date
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-white border-[#E2E8F0] opacity-80'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono">
                        <span className="text-[#64748B]">Stage {st.step}</span>
                        {st.date ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <span className="text-[#94A3B8]">Pending</span>
                        )}
                      </div>
                      <div className="font-semibold text-[#102653] mt-1">{st.label}</div>
                      <div className="text-[11px] font-mono font-semibold text-[#B07A14] mt-1">
                        {st.date || 'Not yet recorded'}
                      </div>
                      {st.person && (
                        <div className="text-[10px] text-[#64748B] mt-0.5 truncate">
                          By: {st.person}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: HISTORY & AUDIT TRAIL */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <form
                onSubmit={handleCommentSubmit}
                className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl p-4 flex flex-col sm:flex-row gap-2.5"
              >
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={`Add review comment or update note as ${currentUserName}...`}
                  className="flex-1 bg-white border border-[#CBD5E1] rounded-xl px-3.5 py-2 text-[#243247] placeholder-[#94A3B8] focus:outline-none focus:border-[#D99A24]"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] disabled:opacity-40 text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>Add Comment</span>
                </button>
              </form>

              <div className="bg-[#F4F6F9] border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
                {[...record.history].reverse().map((h) => (
                  <div key={h.id} className="p-3.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <History className="w-3.5 h-3.5 text-[#D99A24]" />
                        <span className="font-bold text-[#102653]">{h.action}</span>
                        {h.field && (
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-[#E2E8F0] text-[#243247]">
                            {h.field}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-[#64748B]">
                        {h.timestamp.replace('T', ' ').slice(0, 16)} • {h.updatedBy}
                      </span>
                    </div>
                    {(h.previousValue || h.newValue) && (
                      <div className="text-[11px] font-mono text-[#243247] pl-5">
                        {h.previousValue && (
                          <span className="text-[#64748B] line-through mr-2">{h.previousValue}</span>
                        )}
                        {h.newValue && <span className="text-emerald-700 font-semibold">→ {h.newValue}</span>}
                      </div>
                    )}
                    {h.notes && <div className="text-[#243247] pl-5">{h.notes}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 3. CONFIRMATION MODAL
// ==========================================
interface ChangeConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  variant?: 'danger' | 'warning';
  onConfirm: () => void;
  onCancel: () => void;
}

export const ChangeConfirmModal: React.FC<ChangeConfirmModalProps> = ({
  isOpen,
  title,
  message,
  confirmLabel,
  variant = 'danger',
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              variant === 'danger'
                ? 'bg-rose-50 text-rose-600 border border-rose-200'
                : 'bg-amber-50 text-[#D99A24] border border-amber-200'
            }`}
          >
            {variant === 'danger' ? (
              <AlertTriangle className="w-5 h-5" />
            ) : (
              <RotateCcw className="w-5 h-5" />
            )}
          </div>
          <div>
            <h4 className="text-sm font-bold text-[#102653]">{title}</h4>
            <p className="text-xs text-[#64748B] mt-1.5 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] text-[#243247] border border-[#E2E8F0] text-xs font-medium cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              variant === 'danger'
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-[#D99A24] hover:bg-[#C2861B] text-white'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
