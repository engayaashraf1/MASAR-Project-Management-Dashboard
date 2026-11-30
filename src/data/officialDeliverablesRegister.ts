export type DeliverableStatus = 'Finished' | 'Not Finished';

export interface DeliverableRecord {
  id: string;
  name: string;
  owner: string;
  dueDate: string; // ISO YYYY-MM-DD for accurate date comparison & sorting
  acceptanceCriteria: string;
  approver: string;
  status: DeliverableStatus;
}

export const DELIVERABLE_STATUS_OPTIONS: DeliverableStatus[] = [
  'Finished',
  'Not Finished',
];

export const OFFICIAL_DELIVERABLES_PDF_URL =
  '/assets/aistudio/3-MASAR_Deliverables_Register_dd56ff31.pdf';

export const OFFICIAL_DELIVERABLES_PDF_FILENAME =
  '3-MASAR_Deliverables_Register.pdf';

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * Formats ISO YYYY-MM-DD as "14 Jan 2027" matching the official PDF register.
 */
export function formatDeliverableDate(isoDate: string): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  const year = match[1];
  const monthIdx = parseInt(match[2], 10) - 1;
  const day = match[3];
  const monthName = MONTHS_SHORT[monthIdx] || match[2];
  return `${day} ${monthName} ${year}`;
}

/**
 * Source of Truth: 3-MASAR_Deliverables_Register_dd56ff31.pdf (Pages 1–2)
 * Initial Deliverables: 21 records (D1–D21), all defaulting to 'Finished'
 */
export const INITIAL_DELIVERABLES_REGISTER: DeliverableRecord[] = [
  {
    id: 'D1',
    name: 'Project Charter',
    owner: 'Mai Rostom',
    dueDate: '2027-01-14',
    acceptanceCriteria:
      'Approved charter documenting project purpose, objectives, scope summary, key stakeholders, pilot location, duration, budget and success criteria.',
    approver: 'Aya Ashraf',
    status: 'Finished',
  },
  {
    id: 'D2',
    name: 'Stakeholder Register',
    owner: 'Mohamed Diaa',
    dueDate: '2027-01-21',
    acceptanceCriteria:
      'Stakeholder register identifying relevant internal and external stakeholders, their roles, interests, influence, expectations and engagement considerations.',
    approver: 'Aya Ashraf',
    status: 'Finished',
  },
  {
    id: 'D3',
    name: 'Project Communication Plan',
    owner: 'Merna Gamil',
    dueDate: '2027-01-31',
    acceptanceCriteria:
      'Documented communication plan identifying stakeholders, information requirements, communication channels, frequency, responsible owners, meeting records and escalation procedures.',
    approver: 'Mohamed Diaa',
    status: 'Finished',
  },
  {
    id: 'D4',
    name: 'User & Market Research Report',
    owner: 'Weaam Abdel Moneim',
    dueDate: '2027-02-15',
    acceptanceCriteria:
      'Research report documenting target users, user characteristics, needs, pain points, research approach, findings and conclusions relevant to MASAR.',
    approver: 'Hagar Saadi',
    status: 'Finished',
  },
  {
    id: 'D5',
    name: 'Project Scope & Requirements Document',
    owner: 'Mai Rostom',
    dueDate: '2027-02-28',
    acceptanceCriteria:
      'Documented project scope, in-scope and out-of-scope boundaries, target users, functional requirements, non-functional requirements and approved requirements baseline.',
    approver: 'Aya Ashraf',
    status: 'Finished',
  },
  {
    id: 'D6',
    name: 'Project Risk Register',
    owner: 'Hagar Saadi',
    dueDate: '2027-03-07',
    acceptanceCriteria:
      'Risk register identifying project risks, probability, impact, risk score/rating, potential effects, response strategy, mitigation actions and responsible owner.',
    approver: 'Aya Ashraf',
    status: 'Finished',
  },
  {
    id: 'D7',
    name: 'Work Breakdown Structure (WBS)',
    owner: 'Mai Rostom',
    dueDate: '2027-03-14',
    acceptanceCriteria:
      'Approved hierarchical WBS showing project deliverables, work packages, coding structure and scope decomposition.',
    approver: 'Weaam Abdel Moneim',
    status: 'Finished',
  },
  {
    id: 'D8',
    name: 'Activity List',
    owner: 'Mohamed Diaa',
    dueDate: '2027-03-12',
    acceptanceCriteria:
      'Approved activity list identifying activities, descriptions, assigned owners, dependencies and duration/effort estimates.',
    approver: 'Merna Gamil',
    status: 'Finished',
  },
  {
    id: 'D9',
    name: 'Project Schedule Baseline',
    owner: 'Weaam Abdel Moneim',
    dueDate: '2027-03-19',
    acceptanceCriteria:
      'Reviewed schedule baseline showing activity durations, dependencies, milestones, planned start and finish dates, and the approved project timeline.',
    approver: 'Mohamed Diaa',
    status: 'Finished',
  },
  {
    id: 'D10',
    name: 'Project Budget / Cost Baseline',
    owner: 'Merna Gamil',
    dueDate: '2027-03-24',
    acceptanceCriteria:
      'Reviewed cost baseline showing cost estimates, budget allocation, assumptions, contingency/cash buffer where approved, and total approved project budget.',
    approver: 'Weaam Abdel Moneim',
    status: 'Finished',
  },
  {
    id: 'D11',
    name: 'System Design & UI/UX Prototype',
    owner: 'Aya Ashraf',
    dueDate: '2027-03-31',
    acceptanceCriteria:
      'Reviewed UI/UX designs and prototype covering the agreed user journeys and key platform screens, with requirements traceability and documented review/approval.',
    approver: 'Mai Rostom',
    status: 'Finished',
  },
  {
    id: 'D12',
    name: 'Partnership & Procurement Agreements',
    owner: 'Mai Rostom',
    dueDate: '2027-05-21',
    acceptanceCriteria:
      'Documented partnership/procurement status and available agreements or approved records covering mentors, employers, training providers, technical service providers and cloud/software services.',
    approver: 'Mohamed Diaa',
    status: 'Finished',
  },
  {
    id: 'D13',
    name: 'Platform Development Completion Report',
    owner: 'Mohamed Diaa',
    dueDate: '2027-07-28',
    acceptanceCriteria:
      'Completed platform development against the approved requirements, with core modules implemented and development completion evidence recorded.',
    approver: 'Hagar Saadi',
    status: 'Finished',
  },
  {
    id: 'D14',
    name: 'Cybersecurity Testing & Validation Report',
    owner: 'Aya Ashraf',
    dueDate: '2027-10-12',
    acceptanceCriteria:
      'Documented cybersecurity validation and test results, identified vulnerabilities or findings, corrective actions, and residual-risk/validation status.',
    approver: 'Merna Gamil',
    status: 'Finished',
  },
  {
    id: 'D15',
    name: 'Integration & Functional Testing Report',
    owner: 'Mai Rostom',
    dueDate: '2027-10-17',
    acceptanceCriteria:
      'Testing evidence covering integration and functional test cases, results, identified defects, corrective actions, retesting and completion status.',
    approver: 'Hagar Saadi',
    status: 'Finished',
  },
  {
    id: 'D16',
    name: 'User Acceptance Testing (UAT) Report',
    owner: 'Hagar Saadi',
    dueDate: '2027-10-26',
    acceptanceCriteria:
      'UAT scenarios and results from representative users/stakeholders, documented feedback, unresolved issues and formal acceptance or rejection recommendation.',
    approver: 'Merna Gamil',
    status: 'Finished',
  },
  {
    id: 'D17',
    name: 'MASAR Platform Launch',
    owner: 'Mai Rostom',
    dueDate: '2027-11-01',
    acceptanceCriteria:
      'MASAR platform deployed and accessible to the intended pilot users, with launch confirmation and deployment evidence.',
    approver: 'Aya Ashraf',
    status: 'Finished',
  },
  {
    id: 'D18',
    name: 'Training Materials & User Onboarding',
    owner: 'Weaam Abdel Moneim',
    dueDate: '2027-10-20',
    acceptanceCriteria:
      'Completed user guides/training materials and documented onboarding activities, including users reached, attendance or completion records and support guidance.',
    approver: 'Weaam Abdel Moneim',
    status: 'Finished',
  },
  {
    id: 'D19',
    name: 'Pilot Evaluation Report',
    owner: 'Hagar Saadi',
    dueDate: '2027-12-18',
    acceptanceCriteria:
      'Evaluation of pilot performance against objectives and success measures, including analysis of results, user feedback, lessons, issues and recommendations.',
    approver: 'Mohamed Diaa',
    status: 'Finished',
  },
  {
    id: 'D20',
    name: 'Change Request Register / Change Log – Final Version',
    owner: 'Aya Ashraf',
    dueDate: '2027-12-23',
    acceptanceCriteria:
      'Consolidated change log recording submitted change requests, descriptions, impact assessments, decisions, approvals/rejections, implementation status and closure.',
    approver: 'Weaam Abdel Moneim',
    status: 'Finished',
  },
  {
    id: 'D21',
    name: 'Project Closure Package & Lessons Learned',
    owner: 'Merna Gamil',
    dueDate: '2027-12-29',
    acceptanceCriteria:
      'Final acceptance and closure records, handover/archive documentation, final project report and lessons-learned register.',
    approver: 'Aya Ashraf',
    status: 'Finished',
  },
];
