export type LogRecordType = 'Issue' | 'Assumption' | 'Dependency' | 'Decision';

export interface LogRecord {
  id: string;
  type: LogRecordType;
  descriptionAndImpact: string;
  owner: string;
  actionTakenAndDueDate: string;
  status: string;
}

export const OFFICIAL_LOG_PDF_URL =
  '/assets/aistudio/9-MASAR_Issue_Assumption_Dependency_Decision_Log_cbd9a368.pdf';

export const OFFICIAL_LOG_PDF_FILENAME =
  '9-MASAR_Issue_Assumption_Dependency_Decision_Log.pdf';

/**
 * Source of Truth: 9-MASAR_Issue_Assumption_Dependency_Decision_Log_cbd9a368.pdf (Pages 1–7)
 * Issues: 10 records (ISS-01 to ISS-10)
 */
export const OFFICIAL_ISSUES: LogRecord[] = [
  {
    id: 'ISS-01',
    type: 'Issue',
    descriptionAndImpact:
      'Student adoption, recruitment and KPI alignment. Conflicting registration targets and unclear KPI definitions could weaken pilot evidence.',
    owner: 'Aya Ashraf (Project Manager); Mohamed Diaa (Partnerships Lead)',
    actionTakenAndDueDate:
      'Reconciled the target to 200 registrations and 60–70 core-journey completions; defined the measurement funnel and reporting approach. Due: 31 Oct 2027.',
    status: 'Closed',
  },
  {
    id: 'ISS-02',
    type: 'Issue',
    descriptionAndImpact:
      'Ain Shams University access and institutional participation were required for student research, recruitment and pilot activity.',
    owner: 'Mohamed Diaa (Partnerships Lead); Weaam Abdel Moneim (Research Lead)',
    actionTakenAndDueDate:
      'Coordinated university access, student groups, communication channels and pilot arrangements before recruitment. Due: 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'ISS-03',
    type: 'Issue',
    descriptionAndImpact:
      'Career, skills, course and labour-market information needed validation and an update process to avoid inaccurate recommendations.',
    owner:
      'Weaam Abdel Moneim (Research Lead); Merna Gamil (Cybersecurity & Data Protection Lead)',
    actionTakenAndDueDate:
      'Reviewed reference sources, career-to-skills mappings and course information; documented review and update responsibilities. Due: 31 Jul 2027.',
    status: 'Closed',
  },
  {
    id: 'ISS-04',
    type: 'Issue',
    descriptionAndImpact:
      'AI-supported guidance and recommendations required quality, safety, privacy and feasibility controls.',
    owner:
      'Mai Rostom (Technical Development & Integration Lead); Merna Gamil (Cybersecurity & Data Protection Lead)',
    actionTakenAndDueDate:
      'Validated the approved AI use cases, representative outputs, limitations, fallback approach and integration/security requirements. Due: 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'ISS-05',
    type: 'Issue',
    descriptionAndImpact:
      'Training providers, employers and mentors needed onboarding, verification and reliable opportunity information.',
    owner: 'Mohamed Diaa (Business Development & Partnerships Lead)',
    actionTakenAndDueDate:
      'Confirmed partner requirements, verification steps, account permissions, listing approval and update/expiry arrangements. Due: 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'ISS-06',
    type: 'Issue',
    descriptionAndImpact:
      'Student and partner information created privacy, access-control and cybersecurity exposure.',
    owner:
      'Merna Gamil (Cybersecurity & Data Protection Lead); Mai Rostom (Technical Development & Integration Lead)',
    actionTakenAndDueDate:
      'Implemented and validated data-protection, authentication, access-control and security measures; completed security checks before pilot launch. Due: 31 Oct 2027.',
    status: 'Closed',
  },
  {
    id: 'ISS-07',
    type: 'Issue',
    descriptionAndImpact:
      'Interdependent workstreams, team capacity and technical integration created schedule risk against the 1 Nov 2027 pilot launch.',
    owner:
      'Aya Ashraf (Project Manager); Mai Rostom (Technical Development & Integration Lead)',
    actionTakenAndDueDate:
      'Tracked dependencies, team assignments, integration and deployment readiness; completed testing and release preparation ahead of launch. Due: 31 Oct 2027.',
    status: 'Closed',
  },
  {
    id: 'ISS-08',
    type: 'Issue',
    descriptionAndImpact:
      'Performance, reliability, accessibility and usability criteria needed measurable acceptance checks.',
    owner:
      'Mai Rostom (Technical Development & Integration Lead); Hagar Saadi (Quality Assurance & Testing Lead)',
    actionTakenAndDueDate:
      'Confirmed test criteria and completed functional, usability, accessibility and performance checks; addressed findings before release. Due: 31 Oct 2027.',
    status: 'Closed',
  },
  {
    id: 'ISS-09',
    type: 'Issue',
    descriptionAndImpact:
      'Stakeholder expectations could extend beyond the approved digital pilot scope, causing uncontrolled scope growth.',
    owner:
      'Aya Ashraf (Project Manager); Mai Rostom (Technical Development & Integration Lead)',
    actionTakenAndDueDate:
      'Confirmed pilot boundaries and exclusions; assessed proposed changes through scope, schedule, cost and risk review. Due: 31 Mar 2027.',
    status: 'Closed',
  },
  {
    id: 'ISS-10',
    type: 'Issue',
    descriptionAndImpact:
      'Pilot support, feedback handling, content updates and partner-listing maintenance required clear ownership.',
    owner:
      'Aya Ashraf (Project Manager); Hagar Saadi (Quality Assurance & Testing Lead); Mohamed Diaa (Partnerships Lead)',
    actionTakenAndDueDate:
      'Established support/escalation, feedback collection, issue triage and partner/content update arrangements for pilot operation. Due: 31 Oct 2027.',
    status: 'Closed',
  },
];

/**
 * Assumptions: 10 records (A-01 to A-10)
 */
export const OFFICIAL_ASSUMPTIONS: LogRecord[] = [
  {
    id: 'A-01',
    type: 'Assumption',
    descriptionAndImpact:
      'Ain Shams University would enable access to the intended pilot student population and communication channels.',
    owner: 'Mohamed Diaa (Partnerships Lead); Weaam Abdel Moneim (Research Lead)',
    actionTakenAndDueDate:
      'Validated university coordination, participating student groups and communication arrangements for the pilot. Due: 28 Feb 2027.',
    status: 'Closed',
  },
  {
    id: 'A-02',
    type: 'Assumption',
    descriptionAndImpact:
      'Third- and fourth-year students would value structured career exploration, skills-gap insight and development planning.',
    owner: 'Weaam Abdel Moneim (Research Lead)',
    actionTakenAndDueDate:
      'Conducted user and market research and used findings to shape the student journeys and pilot recruitment approach. Due: 28 Feb 2027.',
    status: 'Closed',
  },
  {
    id: 'A-03',
    type: 'Assumption',
    descriptionAndImpact:
      'The initial audience could be focused on Ain Shams University Computer Science and Computer Engineering students, with 200 registrations and 60–70 core-journey completions targeted.',
    owner: 'Aya Ashraf (Project Manager); Weaam Abdel Moneim (Research Lead)',
    actionTakenAndDueDate:
      'Confirmed the pilot audience and aligned registration and completion measures with the Project Charter. Due: 31 Mar 2027.',
    status: 'Closed',
  },
  {
    id: 'A-04',
    type: 'Assumption',
    descriptionAndImpact:
      'External training providers would supply course information and discounts, while students would pay providers directly.',
    owner: 'Mohamed Diaa (Partnerships Lead)',
    actionTakenAndDueDate:
      'Confirmed the provider-facing course information and direct student-to-provider payment model; MASAR payment processing remained out of scope. Due: 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'A-05',
    type: 'Assumption',
    descriptionAndImpact:
      'Employers and mentors would contribute relevant opportunities and mentorship support for the pilot.',
    owner: 'Mohamed Diaa (Partnerships Lead)',
    actionTakenAndDueDate:
      'Confirmed partner participation arrangements and the information required for approved listings and mentorship activities. Due: 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'A-06',
    type: 'Assumption',
    descriptionAndImpact:
      'Suitable AI/API and third-party services would be available within technical, security, schedule and cost constraints.',
    owner:
      'Mai Rostom (Technical Development & Integration Lead); Merna Gamil (Cybersecurity & Data Protection Lead)',
    actionTakenAndDueDate:
      'Evaluated selected services for use-case fit, integration, cost and data handling; confirmed the technical approach. Due: 31 Jul 2027.',
    status: 'Closed',
  },
  {
    id: 'A-07',
    type: 'Assumption',
    descriptionAndImpact:
      'The six-person project team would have sufficient skills, availability and backup coverage to deliver the 2027 work plan.',
    owner: 'Aya Ashraf (Project Manager)',
    actionTakenAndDueDate:
      'Confirmed workstream ownership, team assignments, backup coverage and schedule coordination. Due: 31 Mar 2027.',
    status: 'Closed',
  },
  {
    id: 'A-08',
    type: 'Assumption',
    descriptionAndImpact:
      'The approved EGP 3,000,000 budget would cover the agreed pilot scope and planned delivery activities.',
    owner:
      'Aya Ashraf (Project Manager); Mohamed Diaa (Business Development & Partnerships Lead)',
    actionTakenAndDueDate:
      'Aligned planned costs and contingency with the approved EGP 3,000,000 budget baseline and monitored expenditure. Due: 31 Mar 2027.',
    status: 'Closed',
  },
  {
    id: 'A-09',
    type: 'Assumption',
    descriptionAndImpact:
      'Student and partner data could be collected and processed with appropriate permissions and safeguards.',
    owner:
      'Merna Gamil (Cybersecurity & Data Protection Lead); Mai Rostom (Technical Development & Integration Lead)',
    actionTakenAndDueDate:
      'Reviewed data categories, access permissions, privacy notices, retention and security controls before pilot data use. Due: 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'A-10',
    type: 'Assumption',
    descriptionAndImpact:
      'Pilot students would have access to supported devices and sufficient connectivity to use the web platform.',
    owner:
      'Mai Rostom (Technical Development & Integration Lead); Hagar Saadi (Quality Assurance & Testing Lead)',
    actionTakenAndDueDate:
      'Checked responsive behavior and tested key journeys across the agreed device/browser scenarios. Due: 31 Oct 2027.',
    status: 'Closed',
  },
];

/**
 * Dependencies: 10 records (D-01 to D-10)
 */
export const OFFICIAL_DEPENDENCIES: LogRecord[] = [
  {
    id: 'D-01',
    type: 'Dependency',
    descriptionAndImpact:
      'University authorization, student access and communication channels.',
    owner: 'Mohamed Diaa (Partnerships Lead); Weaam Abdel Moneim (Research Lead)',
    actionTakenAndDueDate:
      'Obtained/confirmed the required university coordination and student communication arrangements before recruitment. Due: 28 Feb 2027.',
    status: 'Closed',
  },
  {
    id: 'D-02',
    type: 'Dependency',
    descriptionAndImpact:
      'Verified career, competency, course and labour-market reference information for career guidance and skills-gap analysis.',
    owner:
      'Weaam Abdel Moneim (Research Lead); Merna Gamil (Cybersecurity & Data Protection Lead)',
    actionTakenAndDueDate:
      'Selected and reviewed reference information, career-skill mappings and course data before module validation. Due: 31 Jul 2027.',
    status: 'Closed',
  },
  {
    id: 'D-03',
    type: 'Dependency',
    descriptionAndImpact:
      'Training-provider course details, availability, pricing/discount information and update terms.',
    owner: 'Mohamed Diaa (Partnerships Lead)',
    actionTakenAndDueDate:
      'Coordinated provider information, discount details and student referral arrangements before course listings were activated. Due: 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'D-04',
    type: 'Dependency',
    descriptionAndImpact:
      'Verified employer opportunity data for internship and job listings.',
    owner: 'Mohamed Diaa (Partnerships Lead)',
    actionTakenAndDueDate:
      'Collected and checked opportunity details and applied partner approval and publishing controls. Due: 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'D-05',
    type: 'Dependency',
    descriptionAndImpact:
      'Mentor participation and an agreed mentorship discovery/request/coordination process.',
    owner: 'Mohamed Diaa (Partnerships Lead); Weaam Abdel Moneim (Research Lead)',
    actionTakenAndDueDate:
      'Confirmed mentor participation and the operating arrangements used for the pilot. Due: 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'D-06',
    type: 'Dependency',
    descriptionAndImpact:
      'Availability of hosting, software, cloud infrastructure and AI/API services.',
    owner:
      'Mai Rostom (Technical Development & Integration Lead); Mohamed Diaa (Partnerships Lead)',
    actionTakenAndDueDate:
      'Selected and configured the required services and subscriptions to support development, integration and deployment. Due: 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'D-07',
    type: 'Dependency',
    descriptionAndImpact:
      'Approved scope, requirements, design and change-control decisions.',
    owner:
      'Aya Ashraf (Project Manager); Mai Rostom (Technical Development & Integration Lead)',
    actionTakenAndDueDate:
      'Baselined scope and requirements, reviewed design decisions and applied change control to proposed changes. Due: 31 Mar 2027.',
    status: 'Closed',
  },
  {
    id: 'D-08',
    type: 'Dependency',
    descriptionAndImpact:
      'Privacy, legal and security guidance for student data, AI/API processing and partner access.',
    owner:
      'Merna Gamil (Cybersecurity & Data Protection Lead); Mai Rostom (Technical Development & Integration Lead)',
    actionTakenAndDueDate:
      'Confirmed data-protection and security controls and completed validation before the pilot launch. Due: 31 Oct 2027.',
    status: 'Closed',
  },
  {
    id: 'D-09',
    type: 'Dependency',
    descriptionAndImpact:
      'Integrated platform build, test environments, deployment configuration and release readiness.',
    owner:
      'Mai Rostom (Technical Development & Integration Lead); Hagar Saadi (Quality Assurance & Testing Lead)',
    actionTakenAndDueDate:
      'Completed integration and deployment preparation, followed by functional/security/performance testing and UAT before launch. Due: 31 Oct 2027.',
    status: 'Closed',
  },
  {
    id: 'D-10',
    type: 'Dependency',
    descriptionAndImpact:
      'Representative users, stakeholder input and analytics for UAT and pilot evaluation.',
    owner: 'Hagar Saadi (Quality Assurance & Testing Lead); Aya Ashraf (Project Manager)',
    actionTakenAndDueDate:
      'Completed UAT and collected pilot feedback and KPI evidence for the evaluation and closure records. Due: 23 Dec 2027.',
    status: 'Closed',
  },
];

/**
 * Decisions: 11 records (DEC-01 to DEC-11)
 */
export const OFFICIAL_DECISIONS: LogRecord[] = [
  {
    id: 'DEC-01',
    type: 'Decision',
    descriptionAndImpact:
      'Deliver MASAR as a digital University Career & Employability Hub connecting education, skills, career guidance and employment opportunities.',
    owner: 'Aya Ashraf (Project Manager); Project Sponsor / authorized approver',
    actionTakenAndDueDate:
      'Delivered the agreed digital platform concept and core student career-readiness journey. Recorded in project baseline; closure confirmed 31 Dec 2027.',
    status: 'Closed',
  },
  {
    id: 'DEC-02',
    type: 'Decision',
    descriptionAndImpact:
      'Run the initial pilot at Ain Shams University, focusing on third- and fourth-year Computer Science and Computer Engineering students.',
    owner: 'Aya Ashraf (Project Manager); Project Sponsor / authorized approver',
    actionTakenAndDueDate:
      'Used Ain Shams University and the defined student audience as the pilot basis for research, recruitment and implementation. Confirmed by pilot preparation, 31 Oct 2027.',
    status: 'Closed',
  },
  {
    id: 'DEC-03',
    type: 'Decision',
    descriptionAndImpact:
      'Set the project period as 1 January–31 December 2027, with pilot launch on 1 November 2027.',
    owner: 'Aya Ashraf (Project Manager); Project Sponsor / authorized approver',
    actionTakenAndDueDate:
      'Managed delivery against the 2027 schedule and completed project closure by 31 Dec 2027.',
    status: 'Closed',
  },
  {
    id: 'DEC-04',
    type: 'Decision',
    descriptionAndImpact:
      'Keep the pilot digital-only; do not establish or operate a physical career centre.',
    owner: 'Aya Ashraf (Project Manager); Project Sponsor / authorized approver',
    actionTakenAndDueDate:
      'Maintained the digital-only scope throughout delivery and closure. Confirmed by final scope review, 31 Dec 2027.',
    status: 'Closed',
  },
  {
    id: 'DEC-05',
    type: 'Decision',
    descriptionAndImpact:
      'External providers supply courses; students pay providers directly. MASAR does not process payments or fund course seats in the pilot.',
    owner: 'Mohamed Diaa (Partnerships Lead); Aya Ashraf (Project Manager)',
    actionTakenAndDueDate:
      'Applied the direct student-to-provider model and kept payment gateways, payment processing and course-seat financing outside the pilot. Confirmed by partner onboarding, 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'DEC-06',
    type: 'Decision',
    descriptionAndImpact:
      'Only approved employers and training providers may activate accounts or publish opportunities.',
    owner: 'Mohamed Diaa (Partnerships Lead); Aya Ashraf (Project Manager)',
    actionTakenAndDueDate:
      'Applied partner verification and approval before activating accounts and publishing listings. Due: 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'DEC-07',
    type: 'Decision',
    descriptionAndImpact:
      'Limit AI capabilities to approved career guidance, skills-gap analysis, development recommendations, CV assistance and interview practice.',
    owner:
      'Mai Rostom (Technical Development & Integration Lead); Merna Gamil (Cybersecurity & Data Protection Lead)',
    actionTakenAndDueDate:
      'Implemented and validated only the approved AI-related use cases and controls. Due: 30 Sep 2027.',
    status: 'Closed',
  },
  {
    id: 'DEC-08',
    type: 'Decision',
    descriptionAndImpact:
      'MASAR supports discovery and matching but does not guarantee employment, internships or course admission and does not make hiring decisions.',
    owner: 'Aya Ashraf (Project Manager); Mohamed Diaa (Partnerships Lead)',
    actionTakenAndDueDate:
      'Maintained the stated service boundaries in platform content and partner/student communications. Due: 31 Oct 2027.',
    status: 'Closed',
  },
  {
    id: 'DEC-09',
    type: 'Decision',
    descriptionAndImpact:
      'The approved project budget for the 12-month MASAR pilot is EGP 3,000,000.',
    owner: 'Aya Ashraf (Project Manager); authorized budget approver',
    actionTakenAndDueDate:
      'Managed the project against the EGP 3,000,000 budget envelope, including the approved cost baseline and contingency reserve. Due: 31 Dec 2027.',
    status: 'Closed',
  },
  {
    id: 'DEC-10',
    type: 'Decision',
    descriptionAndImpact:
      'Use 200 student registrations and 60–70 core-journey completions as the pilot success targets.',
    owner: 'Aya Ashraf (Project Manager); Hagar Saadi (Quality Assurance & Testing Lead)',
    actionTakenAndDueDate:
      'Tracked registrations and core-journey completion and included the KPI evidence in the pilot evaluation. Due: 23 Dec 2027.',
    status: 'Closed',
  },
  {
    id: 'DEC-11',
    type: 'Decision',
    descriptionAndImpact:
      'Exclude national rollout, full LMS functionality, MASAR-produced course curricula, recruitment/HR operations, unapproved integrations and features outside the approved requirements baseline.',
    owner:
      'Aya Ashraf (Project Manager); Mai Rostom (Technical Development & Integration Lead)',
    actionTakenAndDueDate:
      'Maintained the pilot exclusions and assessed scope changes against the approved baseline. Confirmed at project closure, 31 Dec 2027.',
    status: 'Closed',
  },
];

export const ALL_OFFICIAL_LOG_RECORDS: LogRecord[] = [
  ...OFFICIAL_ISSUES,
  ...OFFICIAL_ASSUMPTIONS,
  ...OFFICIAL_DEPENDENCIES,
  ...OFFICIAL_DECISIONS,
];
