export type ChangeCategory = 'Scope' | 'Cost' | 'Schedule';

export type ChangePriority = 'Critical' | 'High' | 'Medium' | 'Low';

export type ImpactLevel = 'None' | 'Low' | 'Medium' | 'High' | 'Critical';

export type ChangeWorkflowStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Impact Assessment'
  | 'Decision'
  | 'Implementation'
  | 'Verification'
  | 'Closed'
  | 'Rejected'
  | 'Deferred'
  | 'Cancelled';

export type ChangeDecision =
  | 'Pending'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Deferred';

export type ImplementationStatus =
  | 'Not Started'
  | 'Planned'
  | 'In Progress'
  | 'Implemented'
  | 'Verified'
  | 'Cancelled';

export interface ImpactDimension {
  level: ImpactLevel;
  description: string;
}

export interface ChangeImpactAssessment {
  scope: ImpactDimension;
  cost: ImpactDimension;
  schedule: ImpactDimension;
  quality: ImpactDimension;
  security: ImpactDimension;
  resource?: ImpactDimension;
  risk?: ImpactDimension;
  technical?: ImpactDimension;
  stakeholder?: ImpactDimension;
}

export interface ChangeModuleLinks {
  scopeItemIds: string[];
  requirementIds: string[];
  wbsPackageCodes: string[];
  taskIds: string[];
  milestoneIds: string[];
  deliverableNames: string[];
  budgetCategories: string[];
  riskIds: string[];
  teamMemberNames: string[];
  meetingReferences: string[];
}

export interface BaselineUpdateRecord {
  id: string;
  updatedAt: string;
  updatedBy: string;
  affectedModules: string[];
  summary: string;
}

export interface ChangeRequestHistoryEntry {
  id: string;
  timestamp: string;
  action: string;
  field?: string;
  previousValue?: string;
  newValue?: string;
  updatedBy: string;
  notes?: string;
}

export interface ChangeRequestTimelineDates {
  submittedDate?: string;
  submittedBy?: string;
  impactAssessmentDate?: string;
  impactAssessedBy?: string;
  reviewDate?: string;
  reviewedBy?: string;
  decisionDate?: string;
  decidedBy?: string;
  baselineUpdateDate?: string;
  baselineUpdatedBy?: string;
  implementationDate?: string;
  implementedBy?: string;
  verificationDate?: string;
  verifiedBy?: string;
  closureDate?: string;
  closedBy?: string;
}

export interface ChangeRequestRecord {
  id: string; // CR-01 .. CR-14, CR-15+
  isOriginalBaseline: boolean;
  isArchived?: boolean;
  archivedAt?: string;
  archivedBy?: string;

  // Basic Information
  title: string;
  requestedBy: string;
  requestDate: string; // YYYY-MM-DD
  category: ChangeCategory;
  priority: ChangePriority;
  workflowStatus: ChangeWorkflowStatus;

  // Request Details
  description: string;
  reason: string;
  expectedBenefits: string;
  impactIfRejected: string;
  relatedDeliverable: string;
  relatedWbsPackage: string;
  relatedRequirement: string;
  relatedRisk: string;
  moduleLinks: ChangeModuleLinks;

  // Structured 5-Dimension Impact Assessment (Scope, Cost, Schedule, Quality, Security)
  impactAssessment: ChangeImpactAssessment;
  impactAssessmentVersion?: number;
  originalImpactSummary?: string[]; // Preserves exact bullet lines from official register

  // Decision & Approval
  decision: ChangeDecision;
  approver: string;
  approvalDate: string; // YYYY-MM-DD or ''
  decisionComments: string;
  conditionsOfApproval: string;
  reviewNotes: string;

  // Implementation Tracking
  implementationStatus: ImplementationStatus;
  assignedOwner: string;
  plannedImplementationDate: string; // YYYY-MM-DD or ''
  actualImplementationDate: string; // YYYY-MM-DD or ''
  relatedPlanUpdated: string;
  datePlanUpdatedDisplay: string; // Exact "Date / Plan Updated" string from baseline or generated
  verificationEvidence: string;
  closureDate: string; // YYYY-MM-DD or ''

  // Baseline Update Governance (must require explicit PM confirmation)
  baselineUpdateConfirmed: boolean;
  baselineUpdates: BaselineUpdateRecord[];

  // Timeline & Audit History
  timeline: ChangeRequestTimelineDates;
  history: ChangeRequestHistoryEntry[];

  createdAt: string;
  updatedAt: string;
}
