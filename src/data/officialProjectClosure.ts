export type ClosureItemStatus = 'Completed' | 'Pending';

export interface ProjectClosureItem {
  id: string;
  title: string;
  evidence: string;
  owner: string;
  ownerRole?: string;
  date: string; // ISO YYYY-MM-DD
  status: ClosureItemStatus;
}

export interface LessonEntry {
  id: string;
  label: string;
  description: string;
}

export interface LessonCategory {
  id: string;
  title: string;
  lessons: LessonEntry[];
}

export const OFFICIAL_CLOSURE_PDF_URL =
  '/assets/aistudio/18-MASAR_Project_Closure_and_Lessons_Learned_4753fb8b.pdf';

export const OFFICIAL_CLOSURE_PDF_FILENAME =
  '18-MASAR_Project_Closure_and_Lessons_Learned.pdf';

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

export function formatClosureDate(isoDate: string): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  const year = match[1];
  const monthIdx = parseInt(match[2], 10) - 1;
  const day = match[3];
  const monthName = MONTHS_SHORT[monthIdx] || match[2];
  return `${day} ${monthName} ${year}`;
}

/**
 * Source of Truth: 18-MASAR_Project_Closure_and_Lessons_Learned_4753fb8b.pdf (Pages 1–2)
 * Initial Closure Record: 6 items, all defaulting to 'Completed'
 */
export const INITIAL_PROJECT_CLOSURE_ITEMS: ProjectClosureItem[] = [
  {
    id: 'CR-01',
    title: 'Final Deliverables Accepted',
    evidence:
      'MASAR platform and project deliverables were reviewed against the approved scope and requirements. The completed pilot platform includes student profile management, career guidance and exploration, skill-gap assessment, personalized development plans, and access to relevant learning and employment opportunities. Testing results and pilot feedback were reviewed, and the agreed deliverables were accepted.',
    owner: 'Aya Ashraf',
    ownerRole: 'Project Manager',
    date: '2027-12-15',
    status: 'Completed',
  },
  {
    id: 'CR-02',
    title: 'Outstanding Items & Limitations',
    evidence:
      'Deferred features and remaining limitations were documented for follow-up. Deferred change requests include: (1) Job/Internship Application Tracking Module, (2) Career Path Comparison, (3) Save Career Paths, and (4) Notifications for relevant opportunities, courses, and jobs. Limitations related to partner availability and the quality/availability of career, skill, course, and opportunity data were also recorded.',
    owner: 'Mai Rostom',
    ownerRole: 'Technical Development & Integration Lead',
    date: '2027-12-17',
    status: 'Completed',
  },
  {
    id: 'CR-03',
    title: 'Handover / Next Steps',
    evidence:
      'The completed MASAR platform, project documentation, pilot evaluation findings, student feedback, lessons learned, and recommendations for future development were handed over to the designated stakeholders. Deferred change requests were transferred to the Future Product Roadmap for consideration in the next development phase. Future prioritization should be based on pilot feedback, stakeholder needs, available resources, technical feasibility, and budget. Further development and potential expansion beyond the initial Ain Shams University pilot should be considered after evaluating project outcomes.',
    owner: 'Aya Ashraf',
    ownerRole: 'Project Manager',
    date: '2027-12-20',
    status: 'Completed',
  },
  {
    id: 'CR-04',
    title: 'Files & Access Handed Over',
    evidence:
      'Final project files and records were organized and handed over, including the Project Charter, Project Management Plan, WBS, Schedule, Budget Plan and records, Risk Register, Issue/Assumption/Dependency/Decision Logs, Change Control Register, stakeholder and communication documents, technical documentation, testing records, and final reports. Relevant platform files, access details, permissions, and ownership arrangements were included in the handover.',
    owner: 'Weaam Abdel Moneim',
    ownerRole: 'Research & Training Lead',
    date: '2027-12-27',
    status: 'Completed',
  },
  {
    id: 'CR-05',
    title: 'Budget & Resources Reconciled',
    evidence:
      'The approved project budget was EGP 3,000,000, including a contingency reserve of EGP 273,000, with a planned cost baseline of EGP 2,727,000. Final actual expenditure amounted to EGP 2,720,000, resulting in a favorable variance of EGP 7,000 (0.26%) below the cost baseline. Budget utilization and resource allocation were reviewed, and the remaining budget and contingency were reconciled and documented.',
    owner: 'Aya Ashraf',
    ownerRole: 'Project Manager',
    date: '2027-12-28',
    status: 'Completed',
  },
  {
    id: 'CR-06',
    title: 'Lessons Learned Captured',
    evidence:
      'A lessons-learned review was completed covering project planning, scope and requirements, stakeholder engagement, partner coordination, development and integration, testing, risk and dependency management, team coordination, documentation, and feedback collection. Key lessons and recommendations for future phases were documented below.',
    owner: 'Aya Ashraf',
    ownerRole: 'Project Manager',
    date: '2027-12-31',
    status: 'Completed',
  },
];

/**
 * Source of Truth: 18-MASAR_Project_Closure_and_Lessons_Learned_4753fb8b.pdf (Page 2)
 * Initial Lessons Learned: 5 categories, 15 verbatim lessons
 */
export const INITIAL_LESSONS_LEARNED_CATEGORIES: LessonCategory[] = [
  {
    id: 'LL-CAT-1',
    title: 'Start, Stop, Continue',
    lessons: [
      {
        id: 'LL-1-1',
        label: 'START',
        description:
          'Validate the core student journey with Ain Shams students earlier and confirm partner commitments before implementation.',
      },
      {
        id: 'LL-1-2',
        label: 'STOP',
        description:
          'Expanding the pilot scope with additional features before confirming their priority and feasibility.',
      },
      {
        id: 'LL-1-3',
        label: 'CONTINUE',
        description:
          'Using the project dashboard, WBS, schedule, and regular team coordination to monitor progress and track responsibilities.',
      },
    ],
  },
  {
    id: 'LL-CAT-2',
    title: 'Assumptions That Required Validation',
    lessons: [
      {
        id: 'LL-2-1',
        label: 'Student engagement',
        description:
          'Actual registration, participation, and completion rates needed validation through the pilot.',
      },
      {
        id: 'LL-2-2',
        label: 'Partners and data',
        description:
          'Training-provider/employer commitment and the availability and accuracy of career, skills, and course information needed earlier confirmation.',
      },
      {
        id: 'LL-2-3',
        label: 'Technology and resources',
        description:
          'Technical feasibility, cybersecurity/data protection requirements, and budget/resource sufficiency needed validation before relying on them in planning.',
      },
    ],
  },
  {
    id: 'LL-CAT-3',
    title: 'Main Sources of Delay or Rework',
    lessons: [
      {
        id: 'LL-3-1',
        label: 'Scope changes',
        description:
          'New feature ideas required prioritization and change control to avoid expanding the pilot beyond its core objectives.',
      },
      {
        id: 'LL-3-2',
        label: 'Stakeholder arrangements',
        description:
          'Pending decisions and unconfirmed partner responsibilities affected the planned activities and dependencies.',
      },
      {
        id: 'LL-3-3',
        label: 'Technical work',
        description:
          'Integration, data availability, cybersecurity considerations, and testing required sufficient time and early validation.',
      },
    ],
  },
  {
    id: 'LL-CAT-4',
    title: 'Tools and Processes That Were Most Useful',
    lessons: [
      {
        id: 'LL-4-1',
        label: 'Project Dashboard',
        description:
          'Provided a centralized view of task status and progress, making monitoring and follow-up more efficient.',
      },
      {
        id: 'LL-4-2',
        label: 'WBS and Schedule',
        description:
          'Helped organize deliverables, activities, timelines, and dependencies across project phases.',
      },
      {
        id: 'LL-4-3',
        label: 'Risk Register, Change Control Register, and project logs',
        description:
          'Supported risk tracking, scope decisions, and visibility of issues, assumptions, dependencies, and decisions.',
      },
    ],
  },
  {
    id: 'LL-CAT-5',
    title: 'What Should Be Done Differently Next Time',
    lessons: [
      {
        id: 'LL-5-1',
        label: 'Scope and planning',
        description:
          'Spend more time validating requirements, prioritizing MVP features, and allocating realistic time for development, integration, and testing.',
      },
      {
        id: 'LL-5-2',
        label: 'Stakeholders and communication',
        description:
          'Confirm partner commitments, roles, and decision timelines earlier and establish a clearer follow-up/escalation process.',
      },
      {
        id: 'LL-5-3',
        label: 'Validation and security',
        description:
          'Test with students earlier, validate technology and data dependencies sooner, and include cybersecurity and privacy considerations from the beginning.',
      },
    ],
  },
];
