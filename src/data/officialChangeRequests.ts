import {
  ChangeRequestRecord,
  ChangeImpactAssessment,
  ChangeCategory,
  ChangeDecision,
  ChangeWorkflowStatus,
  ImplementationStatus,
} from '../types/changeRequest';

export const IMPACT_ASSESSMENT_VERSION = 2;

function createEmptyImpact(overrides?: Partial<ChangeImpactAssessment>): ChangeImpactAssessment {
  return {
    scope: overrides?.scope ?? { level: 'None', description: 'No scope impact identified.' },
    cost: overrides?.cost ?? { level: 'None', description: 'No cost impact identified.' },
    schedule: overrides?.schedule ?? { level: 'None', description: 'No schedule impact identified.' },
    quality: overrides?.quality ?? { level: 'None', description: 'No quality impact identified.' },
    security: overrides?.security ?? { level: 'None', description: 'N/A' },
    resource: overrides?.resource,
    risk: overrides?.risk,
    technical: overrides?.technical,
    stakeholder: overrides?.stakeholder,
  };
}

export const INITIAL_CHANGE_REQUESTS: ChangeRequestRecord[] = [
  {
    id: 'CR-01',
    isOriginalBaseline: true,
    title: 'Add Student Profile Completion Progress Indicator',
    requestedBy: 'Hagar Saadi (UX & QA Review)',
    requestDate: '2027-03-08',
    category: 'Scope',
    priority: 'Medium',
    workflowStatus: 'Closed',
    description:
      'Add a progress indicator to help students understand which profile sections are incomplete and what steps remain, following usability review.',
    reason:
      'Following usability review, students needed clearer guidance on incomplete profile sections and remaining onboarding steps.',
    expectedBenefits:
      'Improves student onboarding usability and profile completion rates prior to career path matching.',
    impactIfRejected:
      'Students may submit incomplete profiles, reducing career recommendation and skills-gap accuracy.',
    relatedDeliverable: 'DEL-11 – System Design & UI/UX Prototype',
    relatedWbsPackage: '1.2.3 UI/UX Design / 1.4.1 Front-end Development',
    relatedRequirement: 'FR-01 – Student profile, NFR-05 – Usability',
    relatedRisk: 'R3 – Scope creep or late requirements changes',
    moduleLinks: {
      scopeItemIds: ['IS-02'],
      requirementIds: ['FR-01', 'NFR-05'],
      wbsPackageCodes: ['1.2.3', '1.4.1'],
      taskIds: ['T08', 'T12'],
      milestoneIds: ['M2'],
      deliverableNames: ['System Design & UI/UX Prototype (31 Mar 2027)'],
      budgetCategories: ['Requirements Analysis & UX/UI Design'],
      riskIds: ['R3'],
      teamMemberNames: ['Mai Rostom', 'Hagar Saadi'],
      meetingReferences: ['CM-02', 'CM-16'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: Minor enhancement.',
      'Cost Impact: EGP 5,000 (estimated).',
      'Schedule Impact: 2 working days.',
      'Quality Impact: Improves profile completion and usability.',
      'Security Impact: N/A',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Low', description: 'Minor enhancement.' },
      cost: { level: 'Low', description: 'EGP 5,000 (estimated).' },
      schedule: { level: 'Low', description: '2 working days.' },
      quality: { level: 'Medium', description: 'Improves profile completion and usability.' },
      security: { level: 'None', description: 'N/A' },
      technical: { level: 'Low', description: 'UI progress bar component linked to profile completeness state.' },
      stakeholder: { level: 'Low', description: 'Positive impact on student onboarding experience.' },
    }),
    decision: 'Approved',
    approver: 'Project Manager, subject to scope approval',
    approvalDate: '2027-03-15',
    decisionComments: 'Approved – Project Manager, subject to scope approval.',
    conditionsOfApproval: 'Subject to approved scope boundaries without adding new unapproved profile fields.',
    reviewNotes: 'Reviewed during UI/UX & Requirements baseline finalization.',
    implementationStatus: 'Verified',
    assignedOwner: 'Mai Rostom',
    plannedImplementationDate: '2027-04-15',
    actualImplementationDate: '2027-04-12',
    relatedPlanUpdated: 'Requirements & Design updated.',
    datePlanUpdatedDisplay: '15 Mar 2027 – Requirements & Design updated.',
    verificationEvidence: 'Verified in UI/UX Prototype review and Functional Testing.',
    closureDate: '2027-04-20',
    baselineUpdateConfirmed: true,
    baselineUpdates: [
      {
        id: 'BU-CR01-1',
        updatedAt: '2027-03-15T14:00:00.000Z',
        updatedBy: 'Aya Ashraf',
        affectedModules: ['Requirements', 'UI/UX Design'],
        summary: '15 Mar 2027 – Requirements & Design updated.',
      },
    ],
    timeline: {
      submittedDate: '2027-03-08',
      submittedBy: 'Hagar Saadi',
      impactAssessmentDate: '2027-03-11',
      impactAssessedBy: 'Mai Rostom',
      reviewDate: '2027-03-14',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-03-15',
      decidedBy: 'Project Manager (Aya Ashraf)',
      baselineUpdateDate: '2027-03-15',
      baselineUpdatedBy: 'Aya Ashraf',
      implementationDate: '2027-04-12',
      implementedBy: 'Mai Rostom',
      verificationDate: '2027-04-18',
      verifiedBy: 'Hagar Saadi',
      closureDate: '2027-04-20',
      closedBy: 'Aya Ashraf',
    },
    history: [
      {
        id: 'H-CR01-1',
        timestamp: '2027-03-08T10:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Hagar Saadi',
        notes: 'Submitted following student profile usability review.',
      },
      {
        id: 'H-CR01-2',
        timestamp: '2027-03-15T14:00:00.000Z',
        action: 'Decision & Baseline Update',
        field: 'decision',
        previousValue: 'Pending',
        newValue: 'Approved',
        updatedBy: 'Aya Ashraf',
        notes: 'Approved – Project Manager, subject to scope approval. 15 Mar 2027 – Requirements & Design updated.',
      },
      {
        id: 'H-CR01-3',
        timestamp: '2027-04-20T16:00:00.000Z',
        action: 'Implemented & Closed',
        field: 'implementationStatus',
        previousValue: 'In Progress',
        newValue: 'Verified',
        updatedBy: 'Hagar Saadi',
        notes: 'Profile completion indicator implemented and verified.',
      },
    ],
    createdAt: '2027-03-08T10:00:00.000Z',
    updatedAt: '2027-04-20T16:00:00.000Z',
  },
  {
    id: 'CR-02',
    isOriginalBaseline: true,
    title: 'Enhance AI Career Recommendations',
    requestedBy: 'Mai Rostom (Technical Development Lead)',
    requestDate: '2027-07-12',
    category: 'Scope',
    priority: 'High',
    workflowStatus: 'Closed',
    description:
      "Add explanations showing why a career path is recommended and which skills are relevant to the student's profile.",
    reason:
      'Students needed transparent reasoning connecting recommended career paths to their current profile skills.',
    expectedBenefits:
      'Improves explainability, student trust in AI guidance, and clarity of skill-gap next steps.',
    impactIfRejected:
      'Career recommendations appear as opaque outputs without explaining skill alignment.',
    relatedDeliverable: 'DEL-13 – Platform Development Completion Report',
    relatedWbsPackage: '1.4.3 Student Career Readiness Modules',
    relatedRequirement: 'FR-04 – AI career guidance, FR-05 – Skills-gap analysis',
    relatedRisk: 'R4 – Platform development takes longer than planned',
    moduleLinks: {
      scopeItemIds: ['IS-03', 'IS-04', 'IS-05'],
      requirementIds: ['FR-04', 'FR-05'],
      wbsPackageCodes: ['1.4.3'],
      taskIds: ['T16', 'T17'],
      milestoneIds: ['M3'],
      deliverableNames: ['Platform Development Completion Report (28 Jul 2027)'],
      budgetCategories: ['AI Services & External Integrations'],
      riskIds: ['R4'],
      teamMemberNames: ['Mai Rostom', 'Weaam Abdel Moneim'],
      meetingReferences: ['CM-05', 'CM-06'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: AI recommendation explanation enhancement.',
      'Cost Impact: EGP 25,000 (estimated).',
      'Schedule Impact: 4 working days.',
      'Quality Impact: Improves transparency and recommendation relevance.',
      'Security Impact: N/A',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Medium', description: 'AI recommendation explanation enhancement.' },
      cost: { level: 'Medium', description: 'EGP 25,000 (estimated).' },
      schedule: { level: 'Medium', description: '4 working days.' },
      quality: { level: 'High', description: 'Improves transparency and recommendation relevance.' },
      security: { level: 'None', description: 'N/A' },
      technical: { level: 'Medium', description: 'Requires structured explanation fields in AI career guidance output.' },
      resource: { level: 'Low', description: 'Engineering and QA effort allocated in July–August sprint.' },
    }),
    decision: 'Approved',
    approver: 'Project Sponsor / Authorized Approver',
    approvalDate: '2027-07-20',
    decisionComments: 'Approved – Project Sponsor / Authorized Approver.',
    conditionsOfApproval: 'Stay within approved AI guidance scope (IS-03/IS-04) without unapproved AI features (OOS-13).',
    reviewNotes: 'Reviewed with Sponsor before M3 Platform Development milestone.',
    implementationStatus: 'Verified',
    assignedOwner: 'Mai Rostom',
    plannedImplementationDate: '2027-08-20',
    actualImplementationDate: '2027-08-18',
    relatedPlanUpdated: 'AI Requirements and Development Plan updated.',
    datePlanUpdatedDisplay: '20 Jul 2027 – AI Requirements and Development Plan updated.',
    verificationEvidence: 'Verified in Integration & Functional Testing (FR-04 scenario tests).',
    closureDate: '2027-08-25',
    baselineUpdateConfirmed: true,
    baselineUpdates: [
      {
        id: 'BU-CR02-1',
        updatedAt: '2027-07-20T15:00:00.000Z',
        updatedBy: 'Aya Ashraf',
        affectedModules: ['Requirements', 'WBS', 'Tasks'],
        summary: '20 Jul 2027 – AI Requirements and Development Plan updated.',
      },
    ],
    timeline: {
      submittedDate: '2027-07-12',
      submittedBy: 'Mai Rostom',
      impactAssessmentDate: '2027-07-16',
      impactAssessedBy: 'Mai Rostom',
      reviewDate: '2027-07-19',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-07-20',
      decidedBy: 'Project Sponsor / Authorized Approver',
      baselineUpdateDate: '2027-07-20',
      baselineUpdatedBy: 'Aya Ashraf',
      implementationDate: '2027-08-18',
      implementedBy: 'Mai Rostom',
      verificationDate: '2027-08-23',
      verifiedBy: 'Hagar Saadi',
      closureDate: '2027-08-25',
      closedBy: 'Aya Ashraf',
    },
    history: [
      {
        id: 'H-CR02-1',
        timestamp: '2027-07-12T09:30:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Mai Rostom',
        notes: 'Proposed explainable career-skill rationale in AI guidance.',
      },
      {
        id: 'H-CR02-2',
        timestamp: '2027-07-20T15:00:00.000Z',
        action: 'Decision & Plan Updated',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Approved',
        updatedBy: 'Project Sponsor / Authorized Approver',
        notes: '20 Jul 2027 – AI Requirements and Development Plan updated.',
      },
      {
        id: 'H-CR02-3',
        timestamp: '2027-08-25T14:00:00.000Z',
        action: 'Implemented & Closed',
        field: 'implementationStatus',
        previousValue: 'Implemented',
        newValue: 'Verified',
        updatedBy: 'Hagar Saadi',
        notes: 'Career explanation prompts and UI verified.',
      },
    ],
    createdAt: '2027-07-12T09:30:00.000Z',
    updatedAt: '2027-08-25T14:00:00.000Z',
  },
  {
    id: 'CR-03',
    isOriginalBaseline: true,
    title: 'Add Partner Verification Process',
    requestedBy: 'Mohamed Diaa (Partnerships Lead)',
    requestDate: '2027-02-10',
    category: 'Scope',
    priority: 'High',
    workflowStatus: 'Closed',
    description:
      'Require verification and approval of employers and training providers before their accounts or opportunities become active.',
    reason:
      'Prevent unverified organizations from publishing unvetted courses, internships, or jobs to Ain Shams University students.',
    expectedBenefits:
      'Improves platform integrity, student trust, and compliance with university partnership governance.',
    impactIfRejected:
      'Unapproved partners could publish unverified opportunities directly to students.',
    relatedDeliverable: 'DEL-12 – Partnership & Procurement Agreements',
    relatedWbsPackage: '1.3.2 Employer Partnerships / 1.5.2 Authentication & Access Control',
    relatedRequirement: 'FR-14, FR-15, IS-13 – Partner approval control, OOS-05',
    relatedRisk: 'R2 – Delay in partnerships / R6 – Unauthorized access',
    moduleLinks: {
      scopeItemIds: ['IS-11', 'IS-12', 'IS-13', 'OOS-05'],
      requirementIds: ['FR-14', 'FR-15'],
      wbsPackageCodes: ['1.3.2', '1.3.3', '1.5.2'],
      taskIds: ['T09', 'T10'],
      milestoneIds: ['M1', 'M4'],
      deliverableNames: ['Partnership & Procurement Agreements (21 May 2027)'],
      budgetCategories: ['Partnership Coordination'],
      riskIds: ['R2', 'R6'],
      teamMemberNames: ['Mohamed Diaa', 'Merna Gamil'],
      meetingReferences: ['CM-09', 'CM-10'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: Partner verification workflow and controls.',
      'Cost Impact: EGP 20,000 (estimated; aligned with partner contingency reference).',
      'Schedule Impact: 3 working days.',
      'Quality Impact: Improves partner trust and platform integrity.',
      'Security Impact: Improves partner trust and platform integrity.',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Medium', description: 'Partner verification workflow and controls.' },
      cost: { level: 'Medium', description: 'EGP 20,000 (estimated; aligned with partner contingency reference).' },
      schedule: { level: 'Low', description: '3 working days.' },
      quality: { level: 'High', description: 'Improves partner trust and platform integrity.' },
      security: { level: 'Medium', description: 'Improves partner trust and platform integrity.' },
      risk: { level: 'Low', description: 'Reduces partner compliance and content integrity risk.' },
      stakeholder: { level: 'Medium', description: 'Employers and training providers undergo onboarding review before activation.' },
    }),
    decision: 'Approved',
    approver: 'Project Manager / Authorized Approver',
    approvalDate: '2027-02-20',
    decisionComments: 'Approved – Project Manager / Authorized Approver.',
    conditionsOfApproval: 'Aligned with IS-13 and OOS-05 partner approval control rules.',
    reviewNotes: 'Approved during Requirements & Partnership onboarding planning in Feb 2027.',
    implementationStatus: 'Verified',
    assignedOwner: 'Mohamed Diaa',
    plannedImplementationDate: '2027-03-15',
    actualImplementationDate: '2027-03-10',
    relatedPlanUpdated: 'Partnership onboarding process updated.',
    datePlanUpdatedDisplay: 'Feb 2027 – Partnership onboarding process updated.',
    verificationEvidence: 'Verified in Partnership Agreements workflow and Role-Based Access tests.',
    closureDate: '2027-03-20',
    baselineUpdateConfirmed: true,
    baselineUpdates: [
      {
        id: 'BU-CR03-1',
        updatedAt: '2027-02-20T12:00:00.000Z',
        updatedBy: 'Aya Ashraf',
        affectedModules: ['Scope', 'Partnership Process', 'Access Control'],
        summary: 'Feb 2027 – Partnership onboarding process updated.',
      },
    ],
    timeline: {
      submittedDate: '2027-02-10',
      submittedBy: 'Mohamed Diaa',
      impactAssessmentDate: '2027-02-14',
      impactAssessedBy: 'Merna Gamil',
      reviewDate: '2027-02-18',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-02-20',
      decidedBy: 'Project Manager / Authorized Approver',
      baselineUpdateDate: '2027-02-22',
      baselineUpdatedBy: 'Aya Ashraf',
      implementationDate: '2027-03-10',
      implementedBy: 'Mohamed Diaa',
      verificationDate: '2027-03-18',
      verifiedBy: 'Hagar Saadi',
      closureDate: '2027-03-20',
      closedBy: 'Aya Ashraf',
    },
    history: [
      {
        id: 'H-CR03-1',
        timestamp: '2027-02-10T11:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Mohamed Diaa',
        notes: 'Requested mandatory verification step for new partner accounts.',
      },
      {
        id: 'H-CR03-2',
        timestamp: '2027-02-20T12:00:00.000Z',
        action: 'Decision & Process Update',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Approved',
        updatedBy: 'Aya Ashraf',
        notes: 'Feb 2027 – Partnership onboarding process updated.',
      },
    ],
    createdAt: '2027-02-10T11:00:00.000Z',
    updatedAt: '2027-03-20T15:00:00.000Z',
  },
  {
    id: 'CR-04',
    isOriginalBaseline: true,
    title: 'Expand Browser and Device Testing',
    requestedBy: 'Hagar Saadi (QA Lead)',
    requestDate: '2027-10-03',
    category: 'Scope',
    priority: 'High',
    workflowStatus: 'Closed',
    description:
      'Include additional mobile screen sizes and browsers after compatibility concerns were identified during testing preparation.',
    reason:
      'Compatibility concerns surfaced across mobile viewports and browsers during pre-UAT QA test preparation.',
    expectedBenefits:
      'Improves responsive UI compatibility, mobile usability, and student accessibility across devices.',
    impactIfRejected:
      'Layout regressions or broken workflows may occur on student smartphones during the pilot.',
    relatedDeliverable: 'DEL-15 – Integration & Functional Testing Report',
    relatedWbsPackage: '1.7.1 Functional Testing / 1.7.3 Unfunctional & Performance Testing',
    relatedRequirement: 'NFR-06 – Responsive design, NFR-07 – Accessibility',
    relatedRisk: 'R5 – Integration or compatibility issues',
    moduleLinks: {
      scopeItemIds: ['IS-16'],
      requirementIds: ['NFR-06', 'NFR-07'],
      wbsPackageCodes: ['1.7.1', '1.7.3'],
      taskIds: ['T27', 'T29'],
      milestoneIds: ['M5'],
      deliverableNames: ['Integration & Functional Testing Report (17 Oct 2027)'],
      budgetCategories: ['Quality Assurance & Testing'],
      riskIds: ['R5'],
      teamMemberNames: ['Hagar Saadi', 'Mai Rostom'],
      meetingReferences: ['CM-08'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: Expanded mobile/browser QA coverage.',
      'Cost Impact: EGP 20,000 (estimated; aligned with additional integration/testing reference).',
      'Schedule Impact: 5 working days.',
      'Quality Impact: Improves compatibility and reduces release defects.',
      'Security Impact: N/A',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Low', description: 'Expanded mobile/browser QA coverage.' },
      cost: { level: 'Medium', description: 'EGP 20,000 (estimated; aligned with additional integration/testing reference).' },
      schedule: { level: 'Medium', description: '5 working days.' },
      quality: { level: 'High', description: 'Improves compatibility and reduces release defects.' },
      security: { level: 'None', description: 'N/A' },
      resource: { level: 'Low', description: 'QA Lead cross-browser test matrix execution.' },
    }),
    decision: 'Approved',
    approver: 'Project Manager + QA Lead',
    approvalDate: '2027-10-10',
    decisionComments: 'Approved – Project Manager + QA Lead.',
    conditionsOfApproval: 'Execute within October QA window prior to UAT completion.',
    reviewNotes: 'Reviewed during QA & Testing Review.',
    implementationStatus: 'Verified',
    assignedOwner: 'Hagar Saadi',
    plannedImplementationDate: '2027-10-17',
    actualImplementationDate: '2027-10-17',
    relatedPlanUpdated: 'Test Plan updated.',
    datePlanUpdatedDisplay: '10 Oct 2027 – Test Plan updated.',
    verificationEvidence: 'Cross-browser & mobile responsive test results documented in DEL-15.',
    closureDate: '2027-10-19',
    baselineUpdateConfirmed: true,
    baselineUpdates: [
      {
        id: 'BU-CR04-1',
        updatedAt: '2027-10-10T11:30:00.000Z',
        updatedBy: 'Aya Ashraf',
        affectedModules: ['Quality & Test Plan', 'Requirements Verification'],
        summary: '10 Oct 2027 – Test Plan updated.',
      },
    ],
    timeline: {
      submittedDate: '2027-10-03',
      submittedBy: 'Hagar Saadi',
      impactAssessmentDate: '2027-10-06',
      impactAssessedBy: 'Hagar Saadi',
      reviewDate: '2027-10-09',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-10-10',
      decidedBy: 'Project Manager + QA Lead',
      baselineUpdateDate: '2027-10-10',
      baselineUpdatedBy: 'Hagar Saadi',
      implementationDate: '2027-10-17',
      implementedBy: 'Hagar Saadi',
      verificationDate: '2027-10-18',
      verifiedBy: 'Hagar Saadi',
      closureDate: '2027-10-19',
      closedBy: 'Aya Ashraf',
    },
    history: [
      {
        id: 'H-CR04-1',
        timestamp: '2027-10-03T10:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Hagar Saadi',
        notes: 'Requested expanded mobile & browser testing matrix.',
      },
      {
        id: 'H-CR04-2',
        timestamp: '2027-10-10T11:30:00.000Z',
        action: 'Decision & Test Plan Update',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Approved',
        updatedBy: 'Project Manager + QA Lead',
        notes: '10 Oct 2027 – Test Plan updated.',
      },
    ],
    createdAt: '2027-10-03T10:00:00.000Z',
    updatedAt: '2027-10-19T16:00:00.000Z',
  },
  {
    id: 'CR-05',
    isOriginalBaseline: true,
    title: 'Save Career Paths Feature',
    requestedBy: 'Pilot Feedback Synthesis (Weaam Abdel Moneim)',
    requestDate: '2027-11-28',
    category: 'Scope',
    priority: 'Medium',
    workflowStatus: 'Deferred',
    description:
      'Allow students to save career paths they are interested in and revisit them later, based on feedback during the Pilot.',
    reason:
      'Students participating in the November pilot requested bookmarking multiple career paths for later comparison.',
    expectedBenefits:
      'Enhances returning student engagement and personalized career exploration after the pilot.',
    impactIfRejected:
      'Deferred to post-pilot backlog; does not impact current pilot MVP acceptance criteria.',
    relatedDeliverable: 'DEL-19 – Pilot Evaluation Report',
    relatedWbsPackage: '1.8.4 Pilot Evaluation / Future Enhancement',
    relatedRequirement: 'IS-03 – Career exploration, OOS-08',
    relatedRisk: 'R3 – Scope creep or late requirements changes',
    moduleLinks: {
      scopeItemIds: ['IS-03', 'OOS-08'],
      requirementIds: ['FR-03'],
      wbsPackageCodes: ['1.8.4'],
      taskIds: ['T34'],
      milestoneIds: ['M8'],
      deliverableNames: ['Pilot Evaluation Report (18 Dec 2027)'],
      budgetCategories: [],
      riskIds: ['R3'],
      teamMemberNames: ['Aya Ashraf', 'Weaam Abdel Moneim'],
      meetingReferences: ['CM-14', 'CM-16'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: New save-career-path feature.',
      'Cost Impact: EGP 30,000 (estimated).',
      'Schedule Impact: 5 working days.',
      'Quality Impact: Additional regression testing; deferred to backlog.',
      'Security Impact: N/A',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Medium', description: 'New save-career-path feature.' },
      cost: { level: 'Medium', description: 'EGP 30,000 (estimated).' },
      schedule: { level: 'Medium', description: '5 working days.' },
      quality: { level: 'Medium', description: 'Additional regression testing; deferred to backlog.' },
      security: { level: 'None', description: 'N/A' },
      risk: { level: 'High', description: 'Could affect pilot stability if implemented immediately.' },
      technical: { level: 'Medium', description: 'Requires saved-paths persistence and regression testing.' },
    }),
    decision: 'Deferred',
    approver: 'Project Sponsor / Project Manager',
    approvalDate: '2027-12-10',
    decisionComments: 'Deferred – Project Sponsor / Project Manager.',
    conditionsOfApproval: 'Logged in Future Enhancement Backlog for post-pilot Phase 2 release.',
    reviewNotes: 'Deferred to protect live pilot stability during Nov–Dec evaluation.',
    implementationStatus: 'Not Started',
    assignedOwner: 'Mai Rostom',
    plannedImplementationDate: '',
    actualImplementationDate: '',
    relatedPlanUpdated: 'Added to Future Enhancement Backlog.',
    datePlanUpdatedDisplay: '10 Dec 2027 – Added to Future Enhancement Backlog.',
    verificationEvidence: '',
    closureDate: '',
    baselineUpdateConfirmed: false,
    baselineUpdates: [],
    timeline: {
      submittedDate: '2027-11-28',
      submittedBy: 'Weaam Abdel Moneim',
      impactAssessmentDate: '2027-12-03',
      impactAssessedBy: 'Mai Rostom',
      reviewDate: '2027-12-08',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-12-10',
      decidedBy: 'Project Sponsor / Project Manager',
    },
    history: [
      {
        id: 'H-CR05-1',
        timestamp: '2027-11-28T13:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Weaam Abdel Moneim',
        notes: 'Raised from November pilot student feedback.',
      },
      {
        id: 'H-CR05-2',
        timestamp: '2027-12-10T15:00:00.000Z',
        action: 'Deferred to Backlog',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Deferred',
        updatedBy: 'Project Sponsor / Project Manager',
        notes: '10 Dec 2027 – Added to Future Enhancement Backlog.',
      },
    ],
    createdAt: '2027-11-28T13:00:00.000Z',
    updatedAt: '2027-12-10T15:00:00.000Z',
  },
  {
    id: 'CR-06',
    isOriginalBaseline: true,
    title: 'Compare Career Paths Feature',
    requestedBy: 'Pilot Feedback Synthesis (Mohamed Diaa)',
    requestDate: '2027-11-30',
    category: 'Scope',
    priority: 'Medium',
    workflowStatus: 'Deferred',
    description:
      'Allow students to compare two career paths side-by-side, including required skills, courses, and their individual skill gaps.',
    reason:
      'Students deciding between adjacent technology tracks asked for side-by-side comparison of skill gaps and courses.',
    expectedBenefits:
      'Supports informed career selection by visualizing comparative effort and skill requirements.',
    impactIfRejected:
      'Students continue evaluating career paths individually without side-by-side UI.',
    relatedDeliverable: 'DEL-19 – Pilot Evaluation Report',
    relatedWbsPackage: '1.8.4 Pilot Evaluation / Future Enhancement',
    relatedRequirement: 'FR-03, FR-05, OOS-08',
    relatedRisk: 'R3 – Scope creep or late requirements changes',
    moduleLinks: {
      scopeItemIds: ['IS-03', 'IS-04', 'OOS-08'],
      requirementIds: ['FR-03', 'FR-05'],
      wbsPackageCodes: ['1.8.4'],
      taskIds: ['T34'],
      milestoneIds: ['M8'],
      deliverableNames: ['Pilot Evaluation Report (18 Dec 2027)'],
      budgetCategories: [],
      riskIds: ['R3'],
      teamMemberNames: ['Mohamed Diaa', 'Mai Rostom'],
      meetingReferences: ['CM-14', 'CM-16'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: New career-path comparison feature.',
      'Cost Impact: EGP 45,000 (estimated).',
      'Schedule Impact: 7 working days.',
      'Quality Impact: Supports career selection; deferred to backlog.',
      'Security Impact: N/A',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Medium', description: 'New career-path comparison feature.' },
      cost: { level: 'High', description: 'EGP 45,000 (estimated).' },
      schedule: { level: 'Medium', description: '7 working days.' },
      quality: { level: 'High', description: 'Supports career selection; deferred to backlog.' },
      security: { level: 'None', description: 'N/A' },
      technical: { level: 'Medium', description: 'Side-by-side comparison engine and UI.' },
    }),
    decision: 'Deferred',
    approver: 'Project Sponsor / Authorized Approver',
    approvalDate: '2027-12-10',
    decisionComments: 'Deferred – Project Sponsor / Authorized Approver.',
    conditionsOfApproval: 'Scheduled into post-pilot Phase 2 enhancement backlog.',
    reviewNotes: 'Evaluated alongside CR-05 during December Change Control checkpoint.',
    implementationStatus: 'Not Started',
    assignedOwner: 'Mai Rostom',
    plannedImplementationDate: '',
    actualImplementationDate: '',
    relatedPlanUpdated: 'Added to Future Enhancement Backlog.',
    datePlanUpdatedDisplay: '10 Dec 2027 – Added to Future Enhancement Backlog.',
    verificationEvidence: '',
    closureDate: '',
    baselineUpdateConfirmed: false,
    baselineUpdates: [],
    timeline: {
      submittedDate: '2027-11-30',
      submittedBy: 'Mohamed Diaa',
      impactAssessmentDate: '2027-12-04',
      impactAssessedBy: 'Mai Rostom',
      reviewDate: '2027-12-08',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-12-10',
      decidedBy: 'Project Sponsor / Authorized Approver',
    },
    history: [
      {
        id: 'H-CR06-1',
        timestamp: '2027-11-30T11:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Mohamed Diaa',
        notes: 'Submitted for post-pilot comparison capability.',
      },
      {
        id: 'H-CR06-2',
        timestamp: '2027-12-10T15:10:00.000Z',
        action: 'Deferred to Backlog',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Deferred',
        updatedBy: 'Project Sponsor / Authorized Approver',
        notes: '10 Dec 2027 – Added to Future Enhancement Backlog.',
      },
    ],
    createdAt: '2027-11-30T11:00:00.000Z',
    updatedAt: '2027-12-10T15:10:00.000Z',
  },
  {
    id: 'CR-07',
    isOriginalBaseline: true,
    title: 'Upgrade Hosting Service',
    requestedBy: 'Mai Rostom (Technical Development Lead)',
    requestDate: '2027-07-05',
    category: 'Cost',
    priority: 'High',
    workflowStatus: 'Closed',
    description:
      'Replace the initially selected hosting option with a higher-capacity service after performance requirements indicated that the original option might not be sufficient.',
    reason:
      'Load and performance sizing analysis showed the initial hosting tier risked latency bottlenecks under concurrent pilot traffic.',
    expectedBenefits:
      'Improves platform response times, reliability, and availability under concurrent student usage.',
    impactIfRejected:
      'Risk of degraded performance and timeouts during Ain Shams University pilot rollout.',
    relatedDeliverable: 'DEL-13 – Platform Development Completion Report',
    relatedWbsPackage: '1.3.4 Procure Cloud & Software Services / 1.6.4 Cloud Deployment Environment',
    relatedRequirement: 'NFR-01 – Response time, NFR-02 – Availability, NFR-18 – Procurement',
    relatedRisk: 'R5 – Integration / Infrastructure reliability',
    moduleLinks: {
      scopeItemIds: ['IS-01'],
      requirementIds: ['NFR-01', 'NFR-02', 'NFR-18'],
      wbsPackageCodes: ['1.3.4', '1.6.4'],
      taskIds: ['T11', 'T24'],
      milestoneIds: ['M3', 'M4'],
      deliverableNames: ['Platform Development Completion Report (28 Jul 2027)'],
      budgetCategories: ['Hosting & Infrastructure'],
      riskIds: ['R5'],
      teamMemberNames: ['Mai Rostom', 'Aya Ashraf'],
      meetingReferences: ['CM-05', 'CM-16'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: Hosting capacity upgrade and migration/configuration.',
      'Cost Impact: EGP 15,000 one-time setup/migration + estimated EGP 3,000/month incremental operating cost (subject to provider quotation). Contingency review required.',
      'Schedule Impact: 3 working days.',
      'Quality Impact: Improves platform performance and reliability.',
      'Security Impact: N/A',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Medium', description: 'Hosting capacity upgrade and migration/configuration.' },
      cost: {
        level: 'High',
        description:
          'EGP 15,000 one-time setup/migration + estimated EGP 3,000/month incremental operating cost (subject to provider quotation). Contingency review required.',
      },
      schedule: { level: 'Low', description: '3 working days.' },
      quality: { level: 'High', description: 'Improves platform performance and reliability.' },
      security: { level: 'None', description: 'N/A' },
      technical: { level: 'Medium', description: 'Migration of cloud deployment configuration to higher-capacity tier.' },
    }),
    decision: 'Approved',
    approver: 'Authorized Budget Approver / Sponsor',
    approvalDate: '2027-07-18',
    decisionComments: 'Approved – Authorized Budget Approver / Sponsor.',
    conditionsOfApproval: 'Track variance under Hosting & Infrastructure budget line and contingency reserve if needed.',
    reviewNotes: 'Reviewed with Sponsor and Budget Owner in July 2027.',
    implementationStatus: 'Implemented',
    assignedOwner: 'Mai Rostom',
    plannedImplementationDate: '2027-08-15',
    actualImplementationDate: '2027-08-10',
    relatedPlanUpdated: 'Hosting and Infrastructure Plan updated.',
    datePlanUpdatedDisplay: 'July 2027 – Hosting and Infrastructure Plan updated.',
    verificationEvidence: 'Higher-capacity cloud environment provisioned for M4 integration.',
    closureDate: '2027-08-15',
    baselineUpdateConfirmed: true,
    baselineUpdates: [
      {
        id: 'BU-CR07-1',
        updatedAt: '2027-07-18T14:00:00.000Z',
        updatedBy: 'Aya Ashraf',
        affectedModules: ['Budget', 'Hosting & Infrastructure Plan'],
        summary: 'July 2027 – Hosting and Infrastructure Plan updated.',
      },
    ],
    timeline: {
      submittedDate: '2027-07-05',
      submittedBy: 'Mai Rostom',
      impactAssessmentDate: '2027-07-10',
      impactAssessedBy: 'Aya Ashraf',
      reviewDate: '2027-07-15',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-07-18',
      decidedBy: 'Authorized Budget Approver / Sponsor',
      baselineUpdateDate: '2027-07-20',
      baselineUpdatedBy: 'Aya Ashraf',
      implementationDate: '2027-08-10',
      implementedBy: 'Mai Rostom',
      closureDate: '2027-08-15',
      closedBy: 'Aya Ashraf',
    },
    history: [
      {
        id: 'H-CR07-1',
        timestamp: '2027-07-05T10:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Mai Rostom',
        notes: 'Requested hosting upgrade after performance sizing check.',
      },
      {
        id: 'H-CR07-2',
        timestamp: '2027-07-18T14:00:00.000Z',
        action: 'Decision & Plan Updated',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Approved',
        updatedBy: 'Authorized Budget Approver / Sponsor',
        notes: 'July 2027 – Hosting and Infrastructure Plan updated.',
      },
    ],
    createdAt: '2027-07-05T10:00:00.000Z',
    updatedAt: '2027-08-15T16:00:00.000Z',
  },
  {
    id: 'CR-08',
    isOriginalBaseline: true,
    title: 'Higher AI/API Usage Cost',
    requestedBy: 'Aya Ashraf (Project Manager)',
    requestDate: '2027-09-20',
    category: 'Cost',
    priority: 'High',
    workflowStatus: 'Closed',
    description:
      'Adjust the AI service usage plan after estimated usage costs were higher than initially expected.',
    reason:
      'Integration testing and CR-02 career explanation enhancements increased projected token/API consumption.',
    expectedBenefits:
      'Maintains uninterrupted AI guidance services while enforcing predictable token limits and cost controls.',
    impactIfRejected:
      'AI/API quota exhaustion or unmonitored budget overrun during the pilot.',
    relatedDeliverable: 'DEL-10 – Project Budget / Cost Baseline (Forecast Review)',
    relatedWbsPackage: '1.1.3 Project Schedule & Budget / 1.4.3 Student Career Readiness Modules',
    relatedRequirement: 'FR-04 – AI career guidance, NFR-15 – Financial Management',
    relatedRisk: 'R3 / Cost overrun on AI services',
    moduleLinks: {
      scopeItemIds: ['IS-04', 'IS-05'],
      requirementIds: ['FR-04', 'NFR-15'],
      wbsPackageCodes: ['1.1.3', '1.4.3'],
      taskIds: ['T07', 'T16'],
      milestoneIds: ['M4'],
      deliverableNames: ['Project Budget / Cost Baseline (24 Mar 2027)'],
      budgetCategories: ['AI Services & External Integrations'],
      riskIds: ['R4'],
      teamMemberNames: ['Aya Ashraf', 'Mai Rostom'],
      meetingReferences: ['CM-16'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: AI/API usage-plan adjustment and optimization.',
      'Cost Impact: Estimated +EGP 5,000/month if usage remains at revised level (subject to actual usage); one-time optimization effort EGP 5,000. Manage through limits/optimization and contingency if approved.',
      'Schedule Impact: 5 working days.',
      'Quality Impact: Maintains AI guidance reliability through usage limits and optimization.',
      'Security Impact: N/A',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Low', description: 'AI/API usage-plan adjustment and optimization.' },
      cost: {
        level: 'High',
        description:
          'Estimated +EGP 5,000/month if usage remains at revised level (subject to actual usage); one-time optimization effort EGP 5,000. Manage through limits/optimization and contingency if approved.',
      },
      schedule: { level: 'Medium', description: '5 working days.' },
      quality: {
        level: 'Low',
        description: 'Maintains AI guidance reliability through usage limits and optimization.',
      },
      security: { level: 'None', description: 'N/A' },
      technical: { level: 'Low', description: 'Prompt caching and per-session rate optimization.' },
    }),
    decision: 'Approved',
    approver: 'Project Sponsor / Authorized Budget Approver',
    approvalDate: '2027-09-30',
    decisionComments: 'Approved – Project Sponsor / Authorized Budget Approver.',
    conditionsOfApproval: 'Implement usage optimization/quotas and monitor AI Services & External Integrations actuals.',
    reviewNotes: 'Reviewed at Sep 30 Change Control checkpoint.',
    implementationStatus: 'Implemented',
    assignedOwner: 'Mai Rostom',
    plannedImplementationDate: '2027-10-08',
    actualImplementationDate: '2027-10-05',
    relatedPlanUpdated: 'AI Usage Plan and Cost Forecast updated.',
    datePlanUpdatedDisplay: '30 Sep 2027 – AI Usage Plan and Cost Forecast updated.',
    verificationEvidence: 'Updated AI cost forecast (123,000 EGP) and API rate guardrails applied.',
    closureDate: '2027-10-08',
    baselineUpdateConfirmed: true,
    baselineUpdates: [
      {
        id: 'BU-CR08-1',
        updatedAt: '2027-09-30T16:00:00.000Z',
        updatedBy: 'Aya Ashraf',
        affectedModules: ['Budget', 'AI Usage Plan'],
        summary: '30 Sep 2027 – AI Usage Plan and Cost Forecast updated.',
      },
    ],
    timeline: {
      submittedDate: '2027-09-20',
      submittedBy: 'Aya Ashraf',
      impactAssessmentDate: '2027-09-24',
      impactAssessedBy: 'Mai Rostom',
      reviewDate: '2027-09-28',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-09-30',
      decidedBy: 'Project Sponsor / Authorized Budget Approver',
      baselineUpdateDate: '2027-09-30',
      baselineUpdatedBy: 'Aya Ashraf',
      implementationDate: '2027-10-05',
      implementedBy: 'Mai Rostom',
      closureDate: '2027-10-08',
      closedBy: 'Aya Ashraf',
    },
    history: [
      {
        id: 'H-CR08-1',
        timestamp: '2027-09-20T09:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Aya Ashraf',
        notes: 'AI API usage forecast exceeded baseline allocation.',
      },
      {
        id: 'H-CR08-2',
        timestamp: '2027-09-30T16:00:00.000Z',
        action: 'Decision & Forecast Updated',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Approved',
        updatedBy: 'Project Sponsor / Authorized Budget Approver',
        notes: '30 Sep 2027 – AI Usage Plan and Cost Forecast updated.',
      },
    ],
    createdAt: '2027-09-20T09:00:00.000Z',
    updatedAt: '2027-10-08T16:00:00.000Z',
  },
  {
    id: 'CR-09',
    isOriginalBaseline: true,
    title: 'Add Additional Security Controls',
    requestedBy: 'Merna Gamil (Cybersecurity Lead)',
    requestDate: '2027-09-08',
    category: 'Scope',
    priority: 'Critical',
    workflowStatus: 'Closed',
    description:
      'Strengthen authentication, access control, or data protection controls following cybersecurity review.',
    reason:
      'Pre-deployment cybersecurity review identified stronger role-based access hardening and data protection requirements.',
    expectedBenefits:
      'Significantly reduces unauthorized access and student personal data exposure risks.',
    impactIfRejected:
      'Unacceptable security and privacy compliance exposure prior to pilot launch.',
    relatedDeliverable: 'DEL-14 – Cybersecurity Testing & Validation Report',
    relatedWbsPackage: '1.5.2 Authentication & Access Control / 1.5.3 Data Protection & Privacy',
    relatedRequirement: 'FR-19, FR-20, NFR-04, NFR-13, IS-17',
    relatedRisk: 'R6 – Cybersecurity incident or unauthorized access, R7 – Personal data privacy',
    moduleLinks: {
      scopeItemIds: ['IS-17'],
      requirementIds: ['FR-19', 'FR-20', 'NFR-04', 'NFR-13'],
      wbsPackageCodes: ['1.5.1', '1.5.2', '1.5.3', '1.7.2'],
      taskIds: ['T20', 'T21', 'T28'],
      milestoneIds: ['M5'],
      deliverableNames: ['Cybersecurity Testing & Validation Report (12 Oct 2027)'],
      budgetCategories: ['Cybersecurity & Data Protection'],
      riskIds: ['R6', 'R7'],
      teamMemberNames: ['Merna Gamil', 'Mai Rostom'],
      meetingReferences: ['CM-07'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: Additional authentication, access-control and security testing.',
      'Cost Impact: EGP 30,000 (estimated; aligned with reference Change Log).',
      'Schedule Impact: 5 working days.',
      'Quality Impact: Strengthens platform security verification and data protection reliability.',
      'Security Impact: Reduces cybersecurity and privacy exposure.',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Medium', description: 'Additional authentication, access-control and security testing.' },
      cost: { level: 'Medium', description: 'EGP 30,000 (estimated; aligned with reference Change Log).' },
      schedule: { level: 'Medium', description: '5 working days.' },
      quality: {
        level: 'High',
        description: 'Strengthens platform security verification and data protection reliability.',
      },
      security: { level: 'High', description: 'Reduces cybersecurity and privacy exposure.' },
      risk: { level: 'High', description: 'Mitigates R6 and R7 critical cybersecurity and privacy risks.' },
    }),
    decision: 'Approved',
    approver: 'Project Sponsor / Authorized Approver',
    approvalDate: '2027-09-15',
    decisionComments: 'Approved – Project Sponsor / Authorized Approver.',
    conditionsOfApproval: 'Must complete security testing and validation prior to 1 Nov pilot launch.',
    reviewNotes: 'Endorsed by Cybersecurity Lead and Project Sponsor.',
    implementationStatus: 'Verified',
    assignedOwner: 'Merna Gamil',
    plannedImplementationDate: '2027-10-12',
    actualImplementationDate: '2027-10-12',
    relatedPlanUpdated: 'Security Requirements and Testing Plan updated.',
    datePlanUpdatedDisplay: '15 Sep 2027 – Security Requirements and Testing Plan updated.',
    verificationEvidence: 'Validated in DEL-14 Cybersecurity Testing & Validation Report (12 Oct 2027).',
    closureDate: '2027-10-14',
    baselineUpdateConfirmed: true,
    baselineUpdates: [
      {
        id: 'BU-CR09-1',
        updatedAt: '2027-09-15T14:30:00.000Z',
        updatedBy: 'Merna Gamil',
        affectedModules: ['Requirements', 'Security & Testing Plan', 'Risk Register'],
        summary: '15 Sep 2027 – Security Requirements and Testing Plan updated.',
      },
    ],
    timeline: {
      submittedDate: '2027-09-08',
      submittedBy: 'Merna Gamil',
      impactAssessmentDate: '2027-09-11',
      impactAssessedBy: 'Merna Gamil',
      reviewDate: '2027-09-14',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-09-15',
      decidedBy: 'Project Sponsor / Authorized Approver',
      baselineUpdateDate: '2027-09-15',
      baselineUpdatedBy: 'Merna Gamil',
      implementationDate: '2027-10-12',
      implementedBy: 'Merna Gamil',
      verificationDate: '2027-10-13',
      verifiedBy: 'Hagar Saadi',
      closureDate: '2027-10-14',
      closedBy: 'Aya Ashraf',
    },
    history: [
      {
        id: 'H-CR09-1',
        timestamp: '2027-09-08T10:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Merna Gamil',
        notes: 'Security review recommended stronger access and data protection controls.',
      },
      {
        id: 'H-CR09-2',
        timestamp: '2027-09-15T14:30:00.000Z',
        action: 'Decision & Security Plan Updated',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Approved',
        updatedBy: 'Project Sponsor / Authorized Approver',
        notes: '15 Sep 2027 – Security Requirements and Testing Plan updated.',
      },
    ],
    createdAt: '2027-09-08T10:00:00.000Z',
    updatedAt: '2027-10-14T16:00:00.000Z',
  },
  {
    id: 'CR-10',
    isOriginalBaseline: true,
    title: 'Extend UAT Period',
    requestedBy: 'Hagar Saadi (QA Lead)',
    requestDate: '2027-10-18',
    category: 'Schedule',
    priority: 'High',
    workflowStatus: 'Closed',
    description:
      'Allow additional time for representative students and stakeholders to test the platform and provide feedback before final deployment readiness.',
    reason:
      'Representative student testers needed additional window to complete end-to-end UAT scenarios prior to Pilot Readiness.',
    expectedBenefits:
      'Improves validation confidence and reduces launch risk ahead of 1 November 2027 pilot launch.',
    impactIfRejected:
      'Compressed UAT window could leave usability or edge-case defects undiscovered prior to launch.',
    relatedDeliverable: 'DEL-17 – User Acceptance Testing Report',
    relatedWbsPackage: '1.7.4 User Acceptance Testing',
    relatedRequirement: 'FR-22 – Requirements and deliverable acceptance',
    relatedRisk: 'R5 / Launch readiness defect risk',
    moduleLinks: {
      scopeItemIds: ['IS-16'],
      requirementIds: ['FR-22'],
      wbsPackageCodes: ['1.7.4'],
      taskIds: ['T30', 'T31'],
      milestoneIds: ['M5', 'M6'],
      deliverableNames: ['User Acceptance Testing Report (26 Oct 2027)'],
      budgetCategories: ['Quality Assurance & Testing'],
      riskIds: ['R5'],
      teamMemberNames: ['Hagar Saadi', 'Aya Ashraf'],
      meetingReferences: ['CM-08', 'CM-13'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: Extended UAT and feedback cycle.',
      'Cost Impact: EGP 5,000 (estimated for additional testing/support effort).',
      'Schedule Impact: 7 working days. Readiness activities may be resequenced.',
      'Quality Impact: Improves validation and reduces launch risk.',
      'Security Impact: N/A',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Low', description: 'Extended UAT and feedback cycle.' },
      cost: { level: 'Low', description: 'EGP 5,000 (estimated for additional testing/support effort).' },
      schedule: { level: 'Medium', description: '7 working days. Readiness activities may be resequenced.' },
      quality: { level: 'High', description: 'Improves validation and reduces launch risk.' },
      security: { level: 'None', description: 'N/A' },
      stakeholder: { level: 'Low', description: 'Representative students and university reviewers given extra validation window.' },
    }),
    decision: 'Approved',
    approver: 'Project Manager / Supervisor',
    approvalDate: '2027-10-23',
    decisionComments: 'Approved – Project Manager / Supervisor.',
    conditionsOfApproval: 'Maintain 1 Nov 2027 Pilot Launch date by running Pilot Readiness final review on 27 Oct.',
    reviewNotes: 'Approved by PM and Project Supervisor during October UAT checkpoint.',
    implementationStatus: 'Implemented',
    assignedOwner: 'Hagar Saadi',
    plannedImplementationDate: '2027-10-26',
    actualImplementationDate: '2027-10-26',
    relatedPlanUpdated: 'Testing Schedule updated.',
    datePlanUpdatedDisplay: '23 Oct 2027 – Testing Schedule updated.',
    verificationEvidence: 'UAT sign-off completed in DEL-17 on 26 Oct 2027; Pilot Readiness held 27 Oct.',
    closureDate: '2027-10-27',
    baselineUpdateConfirmed: true,
    baselineUpdates: [
      {
        id: 'BU-CR10-1',
        updatedAt: '2027-10-23T13:00:00.000Z',
        updatedBy: 'Aya Ashraf',
        affectedModules: ['Schedule', 'Testing Schedule'],
        summary: '23 Oct 2027 – Testing Schedule updated.',
      },
    ],
    timeline: {
      submittedDate: '2027-10-18',
      submittedBy: 'Hagar Saadi',
      impactAssessmentDate: '2027-10-20',
      impactAssessedBy: 'Aya Ashraf',
      reviewDate: '2027-10-22',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-10-23',
      decidedBy: 'Project Manager / Supervisor',
      baselineUpdateDate: '2027-10-23',
      baselineUpdatedBy: 'Aya Ashraf',
      implementationDate: '2027-10-26',
      implementedBy: 'Hagar Saadi',
      closureDate: '2027-10-27',
      closedBy: 'Aya Ashraf',
    },
    history: [
      {
        id: 'H-CR10-1',
        timestamp: '2027-10-18T10:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Hagar Saadi',
        notes: 'Requested UAT window extension while preserving Nov 1 pilot launch.',
      },
      {
        id: 'H-CR10-2',
        timestamp: '2027-10-23T13:00:00.000Z',
        action: 'Decision & Testing Schedule Update',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Approved',
        updatedBy: 'Project Manager / Supervisor',
        notes: '23 Oct 2027 – Testing Schedule updated.',
      },
    ],
    createdAt: '2027-10-18T10:00:00.000Z',
    updatedAt: '2027-10-27T17:00:00.000Z',
  },
  {
    id: 'CR-11',
    isOriginalBaseline: true,
    title: 'Add Student Feedback Form',
    requestedBy: 'Hagar Saadi (QA Lead)',
    requestDate: '2027-09-18',
    category: 'Scope',
    priority: 'Medium',
    workflowStatus: 'Closed',
    description:
      'Add a short feedback form after the Core Journey to measure usefulness and collect suggestions for improvement.',
    reason:
      'Needed structured quantitative and qualitative student feedback immediately after completing the MVP Core Journey.',
    expectedBenefits:
      'Improves pilot evaluation accuracy and KPI measurement for DEL-19.',
    impactIfRejected:
      'Pilot evaluation would rely only on external surveys with lower response rates.',
    relatedDeliverable: 'DEL-19 – Pilot Evaluation Report',
    relatedWbsPackage: '1.8.4 Pilot Evaluation',
    relatedRequirement: 'FR-18 – Pilot feedback, FR-21 – User feedback analysis',
    relatedRisk: 'R10 / Pilot feedback measurement gap',
    moduleLinks: {
      scopeItemIds: ['IS-15'],
      requirementIds: ['FR-18', 'FR-21'],
      wbsPackageCodes: ['1.8.4'],
      taskIds: ['T33', 'T34'],
      milestoneIds: ['M6', 'M8'],
      deliverableNames: ['Pilot Evaluation Report (18 Dec 2027)'],
      budgetCategories: ['Quality Assurance & Testing', 'Training & Pilot Operation'],
      riskIds: [],
      teamMemberNames: ['Hagar Saadi', 'Weaam Abdel Moneim'],
      meetingReferences: ['CM-08', 'CM-15'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: Feedback form after core journey.',
      'Cost Impact: EGP 5,000 (estimated).',
      'Schedule Impact: 2 working days.',
      'Quality Impact: Supports pilot evaluation and KPI measurement.',
      'Security Impact: N/A',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Low', description: 'Feedback form after core journey.' },
      cost: { level: 'Low', description: 'EGP 5,000 (estimated).' },
      schedule: { level: 'Low', description: '2 working days.' },
      quality: { level: 'High', description: 'Supports pilot evaluation and KPI measurement.' },
      security: { level: 'None', description: 'N/A' },
    }),
    decision: 'Approved',
    approver: 'Project Manager + QA Lead',
    approvalDate: '2027-09-25',
    decisionComments: 'Approved – Project Manager + QA Lead.',
    conditionsOfApproval: 'Keep form concise (post-MVP Core Journey rating + optional suggestion box).',
    reviewNotes: 'Aligned with FR-18 and Pilot Evaluation KPI framework.',
    implementationStatus: 'Verified',
    assignedOwner: 'Mai Rostom',
    plannedImplementationDate: '2027-10-20',
    actualImplementationDate: '2027-10-18',
    relatedPlanUpdated: 'Requirements and Pilot Evaluation Plan updated.',
    datePlanUpdatedDisplay: '25 Sep 2027 – Requirements and Pilot Evaluation Plan updated.',
    verificationEvidence: 'Verified in functional testing (FR-18 feedback submission verification).',
    closureDate: '2027-10-22',
    baselineUpdateConfirmed: true,
    baselineUpdates: [
      {
        id: 'BU-CR11-1',
        updatedAt: '2027-09-25T12:00:00.000Z',
        updatedBy: 'Aya Ashraf',
        affectedModules: ['Requirements', 'Pilot Evaluation Plan'],
        summary: '25 Sep 2027 – Requirements and Pilot Evaluation Plan updated.',
      },
    ],
    timeline: {
      submittedDate: '2027-09-18',
      submittedBy: 'Hagar Saadi',
      impactAssessmentDate: '2027-09-21',
      impactAssessedBy: 'Mai Rostom',
      reviewDate: '2027-09-24',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-09-25',
      decidedBy: 'Project Manager + QA Lead',
      baselineUpdateDate: '2027-09-25',
      baselineUpdatedBy: 'Aya Ashraf',
      implementationDate: '2027-10-18',
      implementedBy: 'Mai Rostom',
      verificationDate: '2027-10-20',
      verifiedBy: 'Hagar Saadi',
      closureDate: '2027-10-22',
      closedBy: 'Aya Ashraf',
    },
    history: [
      {
        id: 'H-CR11-1',
        timestamp: '2027-09-18T11:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Hagar Saadi',
        notes: 'Requested embedded Core Journey feedback form.',
      },
      {
        id: 'H-CR11-2',
        timestamp: '2027-09-25T12:00:00.000Z',
        action: 'Decision & Plan Updated',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Approved',
        updatedBy: 'Project Manager + QA Lead',
        notes: '25 Sep 2027 – Requirements and Pilot Evaluation Plan updated.',
      },
    ],
    createdAt: '2027-09-18T11:00:00.000Z',
    updatedAt: '2027-10-22T14:00:00.000Z',
  },
  {
    id: 'CR-12',
    isOriginalBaseline: true,
    title: 'Expand Pilot to Additional Faculties',
    requestedBy: 'University Stakeholder Inquiry',
    requestDate: '2027-09-28',
    category: 'Scope',
    priority: 'High',
    workflowStatus: 'Rejected',
    description:
      'Include students from faculties beyond Computer Science and Computer Engineering during the initial pilot.',
    reason:
      'Stakeholder inquiry explored broadening the November pilot beyond Computer Science and Computer Engineering.',
    expectedBenefits:
      'Wider university audience coverage (outside approved Computer Science & Engineering pilot scope).',
    impactIfRejected:
      'Retains approved focused pilot baseline at Ain Shams University Computer Science and Computer Engineering.',
    relatedDeliverable: 'DEL-05 – Project Scope & Requirements Document',
    relatedWbsPackage: '1.8.3 Ain Shams Pilot Implementation',
    relatedRequirement: 'IS-15 – Pilot execution, OOS-06 – National/wider rollout excluded',
    relatedRisk: 'R3 – Scope creep or late requirements changes',
    moduleLinks: {
      scopeItemIds: ['IS-15', 'OOS-06'],
      requirementIds: [],
      wbsPackageCodes: ['1.8.3'],
      taskIds: ['T33'],
      milestoneIds: ['M6'],
      deliverableNames: ['Project Scope & Requirements Document (28 Feb 2027)'],
      budgetCategories: [],
      riskIds: ['R3'],
      teamMemberNames: ['Aya Ashraf'],
      meetingReferences: ['CM-04', 'CM-16'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: Pilot expansion beyond CS/Computer Engineering faculties.',
      'Cost Impact: EGP 180,000 (estimated incremental research, career mapping, outreach and testing).',
      'Schedule Impact: 30 working days.',
      'Quality Impact: Major scope/schedule impact; rejected, baseline unchanged.',
      'Security Impact: N/A',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Critical', description: 'Pilot expansion beyond CS/Computer Engineering faculties.' },
      cost: {
        level: 'Critical',
        description: 'EGP 180,000 (estimated incremental research, career mapping, outreach and testing).',
      },
      schedule: { level: 'Critical', description: '30 working days.' },
      quality: { level: 'High', description: 'Major scope/schedule impact; rejected, baseline unchanged.' },
      security: { level: 'None', description: 'N/A' },
      risk: { level: 'Critical', description: 'May affect pilot objectives and schedule.' },
      stakeholder: { level: 'Medium', description: 'Requires university alignment on phased rollout post-pilot.' },
    }),
    decision: 'Rejected',
    approver: 'Project Sponsor / Authorized Approver',
    approvalDate: '2027-10-05',
    decisionComments: 'Rejected – Project Sponsor / Authorized Approver.',
    conditionsOfApproval: 'Rejected for initial pilot; Scope Baseline retained.',
    reviewNotes: 'Major scope expansion would jeopardize 1 Nov 2027 pilot readiness and budget.',
    implementationStatus: 'Cancelled',
    assignedOwner: 'Aya Ashraf',
    plannedImplementationDate: '',
    actualImplementationDate: '',
    relatedPlanUpdated: 'Scope Baseline retained.',
    datePlanUpdatedDisplay: '5 Oct 2027 – Scope Baseline retained.',
    verificationEvidence: '',
    closureDate: '2027-10-05',
    baselineUpdateConfirmed: false,
    baselineUpdates: [],
    timeline: {
      submittedDate: '2027-09-28',
      submittedBy: 'University Stakeholder Inquiry',
      impactAssessmentDate: '2027-10-01',
      impactAssessedBy: 'Aya Ashraf',
      reviewDate: '2027-10-03',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-10-05',
      decidedBy: 'Project Sponsor / Authorized Approver',
      closureDate: '2027-10-05',
      closedBy: 'Aya Ashraf',
    },
    history: [
      {
        id: 'H-CR12-1',
        timestamp: '2027-09-28T10:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'University Stakeholder Inquiry',
        notes: 'Request to expand initial pilot to non-CS/CE faculties.',
      },
      {
        id: 'H-CR12-2',
        timestamp: '2027-10-05T15:00:00.000Z',
        action: 'Change Request Rejected',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Rejected',
        updatedBy: 'Project Sponsor / Authorized Approver',
        notes: '5 Oct 2027 – Scope Baseline retained.',
      },
    ],
    createdAt: '2027-09-28T10:00:00.000Z',
    updatedAt: '2027-10-05T15:00:00.000Z',
  },
  {
    id: 'CR-13',
    isOriginalBaseline: true,
    title: 'Add Job/Internship Application Tracking Module',
    requestedBy: 'Pilot Feedback / Employer Coordination',
    requestDate: '2027-12-05',
    category: 'Scope',
    priority: 'Low',
    workflowStatus: 'Deferred',
    description:
      'Allow students to track applications, status updates, and application stages instead of only discovering opportunities.',
    reason:
      'Students and partners expressed interest in end-to-end application tracking beyond opportunity discovery.',
    expectedBenefits:
      'Future product value by closing the loop between discovery and employer hiring workflows.',
    impactIfRejected:
      'Retains approved pilot boundary (OOS-09: MASAR does not manage recruitment end-to-end).',
    relatedDeliverable: 'DEL-20 – Final Change Request Register',
    relatedWbsPackage: '1.4.4 Jobs, Internships & Career Support',
    relatedRequirement: 'IS-09, IS-10, OOS-09 – Recruitment responsibilities excluded',
    relatedRisk: 'R3 – Scope creep beyond approved pilot scope',
    moduleLinks: {
      scopeItemIds: ['IS-09', 'IS-10', 'OOS-09'],
      requirementIds: ['FR-10', 'FR-11', 'FR-12', 'FR-13'],
      wbsPackageCodes: ['1.4.4'],
      taskIds: [],
      milestoneIds: ['M8', 'M9'],
      deliverableNames: ['Final Change Request Register (23 Dec 2027)'],
      budgetCategories: [],
      riskIds: ['R3'],
      teamMemberNames: ['Mohamed Diaa', 'Mai Rostom'],
      meetingReferences: ['CM-16'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: Job/internship application-tracking module.',
      'Cost Impact: EGP 40,000 (estimated development, integration and testing).',
      'Schedule Impact: 20 working days.',
      'Quality Impact: Major scope expansion requiring full workflow testing; deferred to future roadmap.',
      'Security Impact: N/A',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Critical', description: 'Job/internship application-tracking module.' },
      cost: { level: 'High', description: 'EGP 40,000 (estimated development, integration and testing).' },
      schedule: { level: 'High', description: '20 working days.' },
      quality: {
        level: 'Medium',
        description: 'Major scope expansion requiring full workflow testing; deferred to future roadmap.',
      },
      security: { level: 'None', description: 'N/A' },
      risk: { level: 'High', description: 'Expands MASAR beyond its approved pilot scope.' },
      technical: { level: 'High', description: 'Requires full employer ATS workflow and state machine.' },
    }),
    decision: 'Deferred',
    approver: 'Project Sponsor / Authorized Approver',
    approvalDate: '2027-12-15',
    decisionComments: 'Deferred – Project Sponsor / Authorized Approver.',
    conditionsOfApproval: 'Added to Future Product Roadmap for post-pilot governance evaluation.',
    reviewNotes: 'Reviewed at Final Change Control Board meeting (15 Dec 2027).',
    implementationStatus: 'Not Started',
    assignedOwner: 'Aya Ashraf',
    plannedImplementationDate: '',
    actualImplementationDate: '',
    relatedPlanUpdated: 'Added to Future Product Roadmap.',
    datePlanUpdatedDisplay: '15 Dec 2027 – Added to Future Product Roadmap.',
    verificationEvidence: '',
    closureDate: '',
    baselineUpdateConfirmed: false,
    baselineUpdates: [],
    timeline: {
      submittedDate: '2027-12-05',
      submittedBy: 'Pilot Feedback / Employer Coordination',
      impactAssessmentDate: '2027-12-10',
      impactAssessedBy: 'Mai Rostom',
      reviewDate: '2027-12-14',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-12-15',
      decidedBy: 'Project Sponsor / Authorized Approver',
    },
    history: [
      {
        id: 'H-CR13-1',
        timestamp: '2027-12-05T10:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Pilot Feedback / Employer Coordination',
        notes: 'Submitted during late-pilot evaluation.',
      },
      {
        id: 'H-CR13-2',
        timestamp: '2027-12-15T14:00:00.000Z',
        action: 'Deferred to Product Roadmap',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Deferred',
        updatedBy: 'Project Sponsor / Authorized Approver',
        notes: '15 Dec 2027 – Added to Future Product Roadmap.',
      },
    ],
    createdAt: '2027-12-05T10:00:00.000Z',
    updatedAt: '2027-12-15T14:00:00.000Z',
  },
  {
    id: 'CR-14',
    isOriginalBaseline: true,
    title: 'Add Notifications for Relevant Opportunities',
    requestedBy: 'Pilot Student Feedback',
    requestDate: '2027-12-08',
    category: 'Scope',
    priority: 'Medium',
    workflowStatus: 'Deferred',
    description:
      'Notify students when new courses, internships, or job opportunities match their selected career paths and profiles.',
    reason:
      'Students requested automated alerts when newly listed opportunities match their career interests.',
    expectedBenefits:
      'Improves student engagement and repeat visits in future releases.',
    impactIfRejected:
      'Deferred to post-pilot backlog; students browse matching opportunities directly inside platform.',
    relatedDeliverable: 'DEL-20 – Final Change Request Register',
    relatedWbsPackage: '1.4.4 Jobs, Internships & Career Support / 1.6.3 Platform Modules Integration',
    relatedRequirement: 'IS-08, IS-09, IS-10, OOS-08',
    relatedRisk: 'R5 – Integration complexity',
    moduleLinks: {
      scopeItemIds: ['IS-08', 'IS-09', 'IS-10', 'OOS-08'],
      requirementIds: ['FR-09', 'FR-10', 'FR-12'],
      wbsPackageCodes: ['1.4.4', '1.6.3'],
      taskIds: [],
      milestoneIds: ['M8', 'M9'],
      deliverableNames: ['Final Change Request Register (23 Dec 2027)'],
      budgetCategories: ['Hosting & Infrastructure'],
      riskIds: ['R5'],
      teamMemberNames: ['Mai Rostom'],
      meetingReferences: ['CM-16'],
    },
    impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    originalImpactSummary: [
      'Scope Impact: Opportunity/course/job notifications.',
      'Cost Impact: EGP 20,000 (estimated development/integration + setup); potential ongoing infrastructure/API costs.',
      'Schedule Impact: 10 working days.',
      'Quality Impact: Improves student engagement; deferred to future backlog.',
      'Security Impact: N/A',
    ],
    impactAssessment: createEmptyImpact({
      scope: { level: 'Medium', description: 'Opportunity/course/job notifications.' },
      cost: {
        level: 'Medium',
        description:
          'EGP 20,000 (estimated development/integration + setup); potential ongoing infrastructure/API costs.',
      },
      schedule: { level: 'Medium', description: '10 working days.' },
      quality: { level: 'Medium', description: 'Improves student engagement; deferred to future backlog.' },
      security: { level: 'None', description: 'N/A' },
      technical: { level: 'Medium', description: 'Notification trigger pipeline and user preference controls.' },
    }),
    decision: 'Deferred',
    approver: 'Project Sponsor / Authorized Approver',
    approvalDate: '2027-12-15',
    decisionComments: 'Deferred – Project Sponsor / Authorized Approver.',
    conditionsOfApproval: 'Added to Future Enhancement Backlog.',
    reviewNotes: 'Reviewed at 15 Dec 2027 Change Control checkpoint.',
    implementationStatus: 'Not Started',
    assignedOwner: 'Mai Rostom',
    plannedImplementationDate: '',
    actualImplementationDate: '',
    relatedPlanUpdated: 'Added to Future Enhancement Backlog.',
    datePlanUpdatedDisplay: '15 Dec 2027 – Added to Future Enhancement Backlog.',
    verificationEvidence: '',
    closureDate: '',
    baselineUpdateConfirmed: false,
    baselineUpdates: [],
    timeline: {
      submittedDate: '2027-12-08',
      submittedBy: 'Pilot Student Feedback',
      impactAssessmentDate: '2027-12-11',
      impactAssessedBy: 'Mai Rostom',
      reviewDate: '2027-12-14',
      reviewedBy: 'Aya Ashraf',
      decisionDate: '2027-12-15',
      decidedBy: 'Project Sponsor / Authorized Approver',
    },
    history: [
      {
        id: 'H-CR14-1',
        timestamp: '2027-12-08T10:00:00.000Z',
        action: 'Change Request Submitted',
        newValue: 'Submitted',
        updatedBy: 'Pilot Student Feedback',
        notes: 'Requested automated alerts for matching opportunities.',
      },
      {
        id: 'H-CR14-2',
        timestamp: '2027-12-15T14:15:00.000Z',
        action: 'Deferred to Backlog',
        field: 'decision',
        previousValue: 'Under Review',
        newValue: 'Deferred',
        updatedBy: 'Project Sponsor / Authorized Approver',
        notes: '15 Dec 2027 – Added to Future Enhancement Backlog.',
      },
    ],
    createdAt: '2027-12-08T10:00:00.000Z',
    updatedAt: '2027-12-15T14:15:00.000Z',
  },
];

export const WORKFLOW_STAGES: ChangeWorkflowStatus[] = [
  'Submitted',
  'Under Review',
  'Impact Assessment',
  'Decision',
  'Implementation',
  'Verification',
  'Closed',
];

/**
 * Ensures cached localStorage records (including CR-01..CR-14 from pre-revision sessions
 * and any user-added CR-15+ records) carry the 5-dimension Impact Assessment structure
 * while preserving all existing user edits, workflow statuses, and added records.
 */
export function migrateChangeRequestRecord(raw: ChangeRequestRecord): ChangeRequestRecord {
  const baselineMatch = INITIAL_CHANGE_REQUESTS.find((b) => b.id === raw.id);
  const needsBaselineImpactUpgrade =
    Boolean(baselineMatch) &&
    (raw.impactAssessmentVersion !== IMPACT_ASSESSMENT_VERSION ||
      !raw.impactAssessment?.security);

  if (needsBaselineImpactUpgrade && baselineMatch) {
    return {
      ...raw,
      impactAssessment: baselineMatch.impactAssessment,
      originalImpactSummary: baselineMatch.originalImpactSummary,
      impactAssessmentVersion: IMPACT_ASSESSMENT_VERSION,
    };
  }

  const rawImpact = raw.impactAssessment || ({} as Partial<ChangeImpactAssessment>);
  return {
    ...raw,
    impactAssessmentVersion: raw.impactAssessmentVersion ?? IMPACT_ASSESSMENT_VERSION,
    impactAssessment: {
      ...rawImpact,
      scope: rawImpact.scope || { level: 'None', description: '' },
      cost: rawImpact.cost || { level: 'None', description: '' },
      schedule: rawImpact.schedule || { level: 'None', description: '' },
      quality: rawImpact.quality || { level: 'None', description: '' },
      security: {
        level: rawImpact.security?.level || 'None',
        description:
          rawImpact.security?.description && rawImpact.security.description.trim()
            ? rawImpact.security.description
            : 'N/A',
      },
    },
  };
}

/**
 * Projects a ChangeRequestRecord as a deterministic historical snapshot as of `reportingDate` (YYYY-MM-DD).
 * Hides decisions, approvers, plan updates, implementations, verifications, closures, and timeline/history
 * events that occurred after `reportingDate`.
 */
export function projectChangeRequestAsOfDate(
  cr: ChangeRequestRecord,
  reportingDate: string
): ChangeRequestRecord {
  const tl = cr.timeline || {};
  const decDate = cr.approvalDate || tl.decisionDate || '';
  const reviewDate = tl.reviewDate || '';
  const impactDate = tl.impactAssessmentDate || '';
  const baseDate = tl.baselineUpdateDate || '';
  const implDate = cr.actualImplementationDate || tl.implementationDate || '';
  const verDate = tl.verificationDate || '';
  const clsDate = cr.closureDate || tl.closureDate || '';

  // 1. Decision as of reportingDate
  const hasDecisionOccurred =
    cr.decision !== 'Pending' &&
    cr.decision !== 'Under Review' &&
    (!decDate || decDate <= reportingDate);

  let historicalDecision: ChangeDecision;
  if (hasDecisionOccurred) {
    historicalDecision = cr.decision;
  } else if (cr.decision === 'Under Review' && (!decDate || decDate > reportingDate)) {
    historicalDecision = !reviewDate || reviewDate <= reportingDate ? 'Under Review' : 'Pending';
  } else if (decDate && decDate > reportingDate) {
    historicalDecision = reviewDate && reviewDate <= reportingDate ? 'Under Review' : 'Pending';
  } else {
    historicalDecision = cr.decision;
  }

  // 2. Approver, Approval Date, Comments & Conditions as of reportingDate
  const decisionVisible =
    historicalDecision !== 'Pending' && historicalDecision !== 'Under Review';

  const historicalApprover = decisionVisible ? cr.approver : '';
  const historicalApprovalDate =
    decisionVisible && decDate && decDate <= reportingDate ? decDate : '';
  const historicalDecisionComments = decisionVisible ? cr.decisionComments : '';
  const historicalConditions = decisionVisible ? cr.conditionsOfApproval : '';

  // 3. Baseline / Plan Updated as of reportingDate
  const baselineVisible =
    decisionVisible &&
    (!baseDate || baseDate <= reportingDate) &&
    (!decDate || decDate <= reportingDate);

  const historicalBaselineUpdates = (cr.baselineUpdates || []).filter(
    (bu) => !bu.updatedAt || bu.updatedAt.slice(0, 10) <= reportingDate
  );
  const historicalBaselineConfirmed = baselineVisible ? cr.baselineUpdateConfirmed : false;
  const historicalRelatedPlanUpdated = baselineVisible ? cr.relatedPlanUpdated : '';
  const historicalDatePlanUpdatedDisplay = baselineVisible
    ? cr.datePlanUpdatedDisplay
    : historicalDecision === 'Under Review'
      ? 'Under review'
      : decisionVisible
        ? 'Decision recorded — plan update pending'
        : 'Pending approval';

  // 4. Implementation Status & Dates as of reportingDate
  let historicalImplStatus: ImplementationStatus;
  let historicalActualImplDate = '';
  let historicalClosureDate = '';

  if (historicalDecision === 'Pending' || historicalDecision === 'Under Review') {
    historicalImplStatus = 'Not Started';
  } else if (historicalDecision === 'Rejected') {
    historicalImplStatus = 'Cancelled';
    if (clsDate && clsDate <= reportingDate) {
      historicalClosureDate = clsDate;
    }
  } else if (historicalDecision === 'Deferred') {
    historicalImplStatus = 'Not Started';
    if (clsDate && clsDate <= reportingDate) {
      historicalClosureDate = clsDate;
    }
  } else {
    const implOccurred =
      (cr.implementationStatus === 'Implemented' || cr.implementationStatus === 'Verified') &&
      (!implDate || implDate <= reportingDate);
    const verOccurred =
      cr.implementationStatus === 'Verified' &&
      implOccurred &&
      (!verDate || verDate <= reportingDate);

    if (verOccurred) {
      historicalImplStatus = 'Verified';
      historicalActualImplDate = implDate;
    } else if (implOccurred) {
      historicalImplStatus = 'Implemented';
      historicalActualImplDate = implDate;
    } else if (implDate && implDate > reportingDate) {
      historicalImplStatus = decDate && reportingDate > decDate ? 'In Progress' : 'Planned';
    } else if (cr.implementationStatus === 'Cancelled') {
      historicalImplStatus = 'Cancelled';
    } else {
      historicalImplStatus = cr.implementationStatus;
    }

    if (clsDate && clsDate <= reportingDate) {
      historicalClosureDate = clsDate;
    }
  }

  // 5. Workflow Status as of reportingDate
  let historicalWorkflowStatus: ChangeWorkflowStatus;
  if (historicalClosureDate && cr.workflowStatus === 'Closed') {
    historicalWorkflowStatus = 'Closed';
  } else if (historicalDecision === 'Rejected') {
    historicalWorkflowStatus = 'Rejected';
  } else if (historicalDecision === 'Deferred') {
    historicalWorkflowStatus = 'Deferred';
  } else if (cr.workflowStatus === 'Cancelled' && (!decDate || decDate <= reportingDate)) {
    historicalWorkflowStatus = 'Cancelled';
  } else if (historicalDecision === 'Approved') {
    if (historicalImplStatus === 'Verified') {
      historicalWorkflowStatus =
        cr.workflowStatus === 'Closed' && !clsDate ? 'Closed' : 'Verification';
    } else if (historicalImplStatus === 'Implemented') {
      historicalWorkflowStatus =
        cr.workflowStatus === 'Closed' && !clsDate ? 'Closed' : 'Implementation';
    } else if (historicalImplStatus === 'In Progress') {
      historicalWorkflowStatus = 'Implementation';
    } else {
      historicalWorkflowStatus = 'Decision';
    }
  } else if (reviewDate && reviewDate <= reportingDate) {
    historicalWorkflowStatus = 'Under Review';
  } else if (impactDate && impactDate <= reportingDate) {
    historicalWorkflowStatus = 'Impact Assessment';
  } else {
    historicalWorkflowStatus = 'Submitted';
  }

  // 6. Filter Timeline & History up to reportingDate
  const pickDate = (d?: string) => (d && d <= reportingDate ? d : undefined);
  const reqVisible = !cr.requestDate || cr.requestDate <= reportingDate;
  const historicalTimeline = {
    submittedDate: pickDate(tl.submittedDate || cr.requestDate),
    submittedBy: reqVisible ? tl.submittedBy || cr.requestedBy : undefined,
    impactAssessmentDate: pickDate(tl.impactAssessmentDate),
    impactAssessedBy: pickDate(tl.impactAssessmentDate) ? tl.impactAssessedBy : undefined,
    reviewDate: pickDate(tl.reviewDate),
    reviewedBy: pickDate(tl.reviewDate) ? tl.reviewedBy : undefined,
    decisionDate: decisionVisible ? pickDate(tl.decisionDate || historicalApprovalDate) : undefined,
    decidedBy:
      decisionVisible && pickDate(tl.decisionDate || historicalApprovalDate)
        ? tl.decidedBy
        : undefined,
    baselineUpdateDate: baselineVisible ? pickDate(tl.baselineUpdateDate) : undefined,
    baselineUpdatedBy:
      baselineVisible && pickDate(tl.baselineUpdateDate) ? tl.baselineUpdatedBy : undefined,
    implementationDate: pickDate(historicalActualImplDate),
    implementedBy: pickDate(historicalActualImplDate) ? tl.implementedBy : undefined,
    verificationDate:
      historicalImplStatus === 'Verified' ? pickDate(tl.verificationDate) : undefined,
    verifiedBy:
      historicalImplStatus === 'Verified' && pickDate(tl.verificationDate)
        ? tl.verifiedBy
        : undefined,
    closureDate: pickDate(historicalClosureDate),
    closedBy: pickDate(historicalClosureDate) ? tl.closedBy : undefined,
  };

  const historicalHistory = (cr.history || []).filter(
    (h) => !h.timestamp || h.timestamp.slice(0, 10) <= reportingDate
  );

  return {
    ...cr,
    workflowStatus: historicalWorkflowStatus,
    decision: historicalDecision,
    approver: historicalApprover,
    approvalDate: historicalApprovalDate,
    decisionComments: historicalDecisionComments,
    conditionsOfApproval: historicalConditions,
    implementationStatus: historicalImplStatus,
    actualImplementationDate: historicalActualImplDate,
    relatedPlanUpdated: historicalRelatedPlanUpdated,
    datePlanUpdatedDisplay: historicalDatePlanUpdatedDisplay,
    verificationEvidence:
      historicalImplStatus === 'Verified' || historicalImplStatus === 'Implemented'
        ? cr.verificationEvidence
        : '',
    closureDate: historicalClosureDate,
    baselineUpdateConfirmed: historicalBaselineConfirmed,
    baselineUpdates: historicalBaselineUpdates,
    timeline: historicalTimeline,
    history: historicalHistory.length > 0 ? historicalHistory : cr.history.slice(0, 1),
  };
}

export function getNextChangeRequestId(
  records: ChangeRequestRecord[],
  highestSequence = 14
): { id: string; nextSequence: number } {
  const maxExisting = records.reduce((max, item) => {
    const match = item.id.match(/^CR-(\d+)$/i);
    if (!match) return max;
    const num = parseInt(match[1], 10);
    return !isNaN(num) && num > max ? num : max;
  }, 14);
  const nextSeq = Math.max(maxExisting, highestSequence, 14) + 1;
  return {
    id: `CR-${String(nextSeq).padStart(2, '0')}`,
    nextSequence: nextSeq,
  };
}

export interface ChangeRequestSummaryMetrics {
  total: number;
  pending: number;
  underReview: number;
  approved: number;
  rejected: number;
  deferred: number;
  implemented: number;
  awaitingImplementation: number;
}

export function computeChangeRequestSummary(
  records: ChangeRequestRecord[]
): ChangeRequestSummaryMetrics {
  const active = records.filter((r) => !r.isArchived);
  return {
    total: active.length,
    pending: active.filter((r) => r.decision === 'Pending').length,
    underReview: active.filter(
      (r) =>
        r.decision === 'Under Review' ||
        r.workflowStatus === 'Under Review' ||
        r.workflowStatus === 'Impact Assessment'
    ).length,
    approved: active.filter((r) => r.decision === 'Approved').length,
    rejected: active.filter((r) => r.decision === 'Rejected').length,
    deferred: active.filter((r) => r.decision === 'Deferred').length,
    implemented: active.filter(
      (r) => r.implementationStatus === 'Implemented' || r.implementationStatus === 'Verified'
    ).length,
    awaitingImplementation: active.filter(
      (r) =>
        r.decision === 'Approved' &&
        r.implementationStatus !== 'Implemented' &&
        r.implementationStatus !== 'Verified' &&
        r.implementationStatus !== 'Cancelled'
    ).length,
  };
}

export interface ChangeRequestDateInsights {
  submittedByDate: ChangeRequestRecord[];
  futureRequests: ChangeRequestRecord[];
  upcomingImplementations: ChangeRequestRecord[];
  overdueImplementations: ChangeRequestRecord[];
  awaitingReview: ChangeRequestRecord[];
  awaitingApproval: ChangeRequestRecord[];
  approvedNotImplemented: ChangeRequestRecord[];
  implementedNotVerified: ChangeRequestRecord[];
}

export function computeChangeRequestDateInsights(
  records: ChangeRequestRecord[],
  reportingDate: string
): ChangeRequestDateInsights {
  const active = records.filter((r) => !r.isArchived);
  const submittedByDate = active.filter((r) => !r.requestDate || r.requestDate <= reportingDate);
  const futureRequests = active.filter((r) => Boolean(r.requestDate && r.requestDate > reportingDate));

  const isDoneImplementation = (r: ChangeRequestRecord) =>
    r.implementationStatus === 'Implemented' ||
    r.implementationStatus === 'Verified' ||
    r.implementationStatus === 'Cancelled';

  const upcomingImplementations = submittedByDate.filter(
    (r) =>
      r.decision === 'Approved' &&
      !isDoneImplementation(r) &&
      Boolean(r.plannedImplementationDate && r.plannedImplementationDate >= reportingDate)
  );

  const overdueImplementations = submittedByDate.filter(
    (r) =>
      r.decision === 'Approved' &&
      !isDoneImplementation(r) &&
      Boolean(r.plannedImplementationDate && r.plannedImplementationDate < reportingDate)
  );

  const awaitingReview = submittedByDate.filter(
    (r) =>
      r.workflowStatus === 'Submitted' ||
      r.workflowStatus === 'Under Review' ||
      r.workflowStatus === 'Impact Assessment'
  );

  const awaitingApproval = submittedByDate.filter(
    (r) => r.decision === 'Pending' || r.decision === 'Under Review'
  );

  const approvedNotImplemented = submittedByDate.filter(
    (r) => r.decision === 'Approved' && !isDoneImplementation(r)
  );

  const implementedNotVerified = submittedByDate.filter(
    (r) => r.implementationStatus === 'Implemented'
  );

  return {
    submittedByDate,
    futureRequests,
    upcomingImplementations,
    overdueImplementations,
    awaitingReview,
    awaitingApproval,
    approvedNotImplemented,
    implementedNotVerified,
  };
}

export interface ChangeRequestAnalyticsData {
  byStatus: Array<{ label: ChangeWorkflowStatus; count: number }>;
  byCategory: Array<{ label: ChangeCategory; count: number }>;
  byDecision: Array<{ label: ChangeDecision; count: number }>;
  byMonth2027: Array<{ month: string; shortLabel: string; count: number }>;
  implementedCount: number;
  notImplementedCount: number;
  affectingScope: number;
  affectingSchedule: number;
  affectingBudget: number;
  affectingQuality: number;
  averageReviewDays: number | null;
  eligibleReviewCount: number;
}

export function computeChangeRequestAnalytics(
  records: ChangeRequestRecord[]
): ChangeRequestAnalyticsData {
  const active = records.filter((r) => !r.isArchived);

  const statusMap = new Map<ChangeWorkflowStatus, number>();
  const categoryMap = new Map<ChangeCategory, number>();
  const decisionMap = new Map<ChangeDecision, number>();

  const months = [
    { month: '2027-01', shortLabel: 'Jan' },
    { month: '2027-02', shortLabel: 'Feb' },
    { month: '2027-03', shortLabel: 'Mar' },
    { month: '2027-04', shortLabel: 'Apr' },
    { month: '2027-05', shortLabel: 'May' },
    { month: '2027-06', shortLabel: 'Jun' },
    { month: '2027-07', shortLabel: 'Jul' },
    { month: '2027-08', shortLabel: 'Aug' },
    { month: '2027-09', shortLabel: 'Sep' },
    { month: '2027-10', shortLabel: 'Oct' },
    { month: '2027-11', shortLabel: 'Nov' },
    { month: '2027-12', shortLabel: 'Dec' },
  ];
  const monthMap = new Map<string, number>(months.map((m) => [m.month, 0]));

  let implementedCount = 0;
  let notImplementedCount = 0;
  let affectingScope = 0;
  let affectingSchedule = 0;
  let affectingBudget = 0;
  let affectingQuality = 0;

  const reviewDurations: number[] = [];

  active.forEach((cr) => {
    statusMap.set(cr.workflowStatus, (statusMap.get(cr.workflowStatus) || 0) + 1);
    categoryMap.set(cr.category, (categoryMap.get(cr.category) || 0) + 1);
    decisionMap.set(cr.decision, (decisionMap.get(cr.decision) || 0) + 1);

    if (cr.requestDate && cr.requestDate.length >= 7) {
      const mKey = cr.requestDate.slice(0, 7);
      if (monthMap.has(mKey)) {
        monthMap.set(mKey, (monthMap.get(mKey) || 0) + 1);
      }
    }

    if (cr.implementationStatus === 'Implemented' || cr.implementationStatus === 'Verified') {
      implementedCount++;
    } else {
      notImplementedCount++;
    }

    if (cr.impactAssessment.scope.level !== 'None') affectingScope++;
    if (cr.impactAssessment.schedule.level !== 'None') affectingSchedule++;
    if (cr.impactAssessment.cost.level !== 'None') affectingBudget++;
    if (cr.impactAssessment.quality.level !== 'None') affectingQuality++;

    if (cr.requestDate && cr.approvalDate) {
      const [sy, sm, sd] = cr.requestDate.split('-').map(Number);
      const [ay, am, ad] = cr.approvalDate.split('-').map(Number);
      if (sy && sm && sd && ay && am && ad) {
        const startMs = Date.UTC(sy, sm - 1, sd);
        const endMs = Date.UTC(ay, am - 1, ad);
        const diffDays = Math.round((endMs - startMs) / 86400000);
        if (diffDays >= 0) {
          reviewDurations.push(diffDays);
        }
      }
    }
  });

  const averageReviewDays =
    reviewDurations.length > 0
      ? Number(
          (reviewDurations.reduce((s, d) => s + d, 0) / reviewDurations.length).toFixed(1)
        )
      : null;

  return {
    byStatus: Array.from(statusMap.entries()).map(([label, count]) => ({ label, count })),
    byCategory: Array.from(categoryMap.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count),
    byDecision: (['Approved', 'Deferred', 'Rejected', 'Under Review', 'Pending'] as ChangeDecision[])
      .map((label) => ({ label, count: decisionMap.get(label) || 0 }))
      .filter((x) => x.count > 0),
    byMonth2027: months.map((m) => ({
      ...m,
      count: monthMap.get(m.month) || 0,
    })),
    implementedCount,
    notImplementedCount,
    affectingScope,
    affectingSchedule,
    affectingBudget,
    affectingQuality,
    averageReviewDays,
    eligibleReviewCount: reviewDurations.length,
  };
}
