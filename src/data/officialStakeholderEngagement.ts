export type EngagementStatus =
  | 'Not Started'
  | 'Planned'
  | 'In Progress'
  | 'Engaged'
  | 'Completed';

export const ENGAGEMENT_STATUS_OPTIONS: EngagementStatus[] = [
  'Not Started',
  'Planned',
  'In Progress',
  'Engaged',
  'Completed',
];

export const INTEREST_INFLUENCE_OPTIONS: string[] = [
  'High / High',
  'High / Medium',
  'Medium / High',
  'Medium / Medium',
  'High / Low',
  'Low / High',
  'Low / Low',
];

export interface StakeholderEngagementRecord {
  id: string;
  // Original PDF fields
  stakeholderGroup: string;
  interestInfluence: string;
  whatTheyNeed: string;
  engagementMethodTiming: string;
  owner: string;
  // Optional engagement tracking fields
  engagementStatus: EngagementStatus;
  lastEngagementDate: string;
  nextEngagementDate: string;
  notes: string;
}

export const OFFICIAL_STAKEHOLDER_PDF_URL =
  '/assets/aistudio/15-MASAR_Stakeholder_User_Engagement_96290e2e.pdf';

export const OFFICIAL_STAKEHOLDER_PDF_FILENAME =
  '15-MASAR_Stakeholder_User_Engagement.pdf';

/**
 * Source of Truth: 15-MASAR_Stakeholder_User_Engagement_96290e2e.pdf (Pages 1–2)
 * Exact 11 Stakeholder Groups
 */
export const INITIAL_STAKEHOLDER_ENGAGEMENT: StakeholderEngagementRecord[] = [
  {
    id: 'STK-01',
    stakeholderGroup: 'Students – Target Users',
    interestInfluence: 'High / High',
    whatTheyNeed:
      'Easy-to-use platform; relevant career guidance; accurate skill-gap analysis; useful development plans.',
    engagementMethodTiming:
      'Research interviews/surveys; design feedback; usability testing; pilot feedback throughout the project.',
    owner: 'Weaam Abdel Moneim – Research & Training Lead',
    engagementStatus: 'Not Started',
    lastEngagementDate: '',
    nextEngagementDate: '',
    notes: '',
  },
  {
    id: 'STK-02',
    stakeholderGroup: 'Project Supervisor (MCIT Representative)',
    interestInfluence: 'High / High',
    whatTheyNeed:
      'Progress visibility; project quality; alignment with graduation-project requirements; guidance and review.',
    engagementMethodTiming:
      'Regular progress updates; review meetings at key milestones; feedback during planning, execution, and closure.',
    owner: 'Aya Ashraf – Project Manager',
    engagementStatus: 'Not Started',
    lastEngagementDate: '',
    nextEngagementDate: '',
    notes: '',
  },
  {
    id: 'STK-03',
    stakeholderGroup: 'Project Sponsor – National Bank of Egypt (NBE)',
    interestInfluence: 'High / High',
    whatTheyNeed:
      'Project purpose and outcomes; budget oversight; key milestones; risks; evidence of value and impact.',
    engagementMethodTiming:
      'Sponsor updates at agreed milestones; status summaries; formal review/approval of major decisions where required.',
    owner: 'Aya Ashraf – Project Manager',
    engagementStatus: 'Not Started',
    lastEngagementDate: '',
    nextEngagementDate: '',
    notes: '',
  },
  {
    id: 'STK-04',
    stakeholderGroup: 'Project Team',
    interestInfluence: 'High / High',
    whatTheyNeed:
      'Clear roles, responsibilities, priorities, decisions, dependencies, and coordination.',
    engagementMethodTiming:
      'Weekly team meetings; task tracking; shared documentation; issue and decision reviews throughout the project.',
    owner: 'Aya Ashraf – Project Manager',
    engagementStatus: 'Not Started',
    lastEngagementDate: '',
    nextEngagementDate: '',
    notes: '',
  },
  {
    id: 'STK-05',
    stakeholderGroup: 'Quality Assurance / Quality Stakeholder',
    interestInfluence: 'High / Medium',
    whatTheyNeed:
      'Quality standards; acceptance criteria; traceable requirements; test results; defect resolution.',
    engagementMethodTiming:
      'Quality reviews during design and development; test planning; testing and UAT before pilot; review of evaluation results.',
    owner: 'Hagar Saadi – QA & Testing Lead',
    engagementStatus: 'Not Started',
    lastEngagementDate: '',
    nextEngagementDate: '',
    notes: '',
  },
  {
    id: 'STK-06',
    stakeholderGroup: 'Training & Learning Stakeholders',
    interestInfluence: 'High / Medium',
    whatTheyNeed:
      'Relevant learning pathways; course quality and alignment with skills; clear training opportunities and student needs.',
    engagementMethodTiming:
      'Consultation during research and career mapping; review of course/pathway recommendations; feedback during pilot.',
    owner: 'Weaam Abdel Moneim – Research & Training Lead',
    engagementStatus: 'Not Started',
    lastEngagementDate: '',
    nextEngagementDate: '',
    notes: '',
  },
  {
    id: 'STK-07',
    stakeholderGroup: 'Cybersecurity Stakeholder',
    interestInfluence: 'High / High',
    whatTheyNeed:
      'Security and privacy requirements; safe data handling; access controls; risk mitigation; security assurance.',
    engagementMethodTiming:
      'Consultation during requirements/design; security reviews during development and integration; security testing before pilot.',
    owner: 'Merna Gamil – Cybersecurity & Data Protection Lead',
    engagementStatus: 'Not Started',
    lastEngagementDate: '',
    nextEngagementDate: '',
    notes: '',
  },
  {
    id: 'STK-08',
    stakeholderGroup: 'Employers / Job Partners (e.g., Vodafone)',
    interestInfluence: 'High / Medium',
    whatTheyNeed:
      'Accurate and professional presentation of job and internship opportunities; clear and up-to-date requirements; access to relevant students whose skills and career interests align with vacancies; suitable candidate visibility; and a reliable platform process.',
    engagementMethodTiming:
      'Partner consultation and onboarding during initiation; verification of employer accounts and opportunity details before activation; periodic coordination and feedback during the pilot.',
    owner: 'Mohamed Diaa – Business Development & Partnerships Lead',
    engagementStatus: 'Not Started',
    lastEngagementDate: '',
    nextEngagementDate: '',
    notes: '',
  },
  {
    id: 'STK-09',
    stakeholderGroup: 'Training Providers (e.g., DEPI, New Horizons)',
    interestInfluence: 'High / Medium',
    whatTheyNeed:
      'Clear partnership requirements; course visibility; student referrals; coordination and agreed information.',
    engagementMethodTiming:
      'Partner meetings and onboarding during initiation; course/opportunity information review before integration and pilot.',
    owner: 'Mohamed Diaa – Business Development & Partnerships Lead',
    engagementStatus: 'Not Started',
    lastEngagementDate: '',
    nextEngagementDate: '',
    notes: '',
  },
  {
    id: 'STK-10',
    stakeholderGroup: 'University / Faculty Representatives – Ain Shams University',
    interestInfluence: 'High / High',
    whatTheyNeed:
      'Student access and coordination; faculty requirements; pilot readiness; appropriate communication with students.',
    engagementMethodTiming:
      'Consultation during initiation and planning; pilot coordination and student awareness before launch.',
    owner: 'Mohamed Diaa – Business Development & Partnerships Lead',
    engagementStatus: 'Not Started',
    lastEngagementDate: '',
    nextEngagementDate: '',
    notes: '',
  },
  {
    id: 'STK-11',
    stakeholderGroup: 'Technical / Development Stakeholders',
    interestInfluence: 'High / High',
    whatTheyNeed:
      'Approved requirements; technical priorities; integration details; access to tools/APIs; timely decisions.',
    engagementMethodTiming:
      'Requirements reviews; technical coordination during design and development; integration reviews and handover.',
    owner: 'Mai Rostom – Technical Development & Integration Lead',
    engagementStatus: 'Not Started',
    lastEngagementDate: '',
    nextEngagementDate: '',
    notes: '',
  },
];
