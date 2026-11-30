export interface ScopeItem {
  id: string;
  area: string;
  statement: string;
}

export type ScopeChangeStatus = 'Pending' | 'Under Review' | 'Approved' | 'Rejected';

export interface ScopeChangeRequest {
  id: string;
  title: string;
  description: string;
  reason: string;
  requestedBy: string;
  submissionDate: string;
  impactOnScope: string;
  impactOnSchedule: string;
  impactOnBudget: string;
  status: ScopeChangeStatus;
  comments: string;
  appliedToBaseline?: boolean;
  appliedAt?: string;
  appliedTarget?: 'in_scope' | 'out_of_scope';
  appliedItemId?: string;
}

export type RequirementPriority = 'High' | 'Medium' | 'Low';

export interface RequirementItem {
  id: string;
  area: string;
  statement: string;
  priority: RequirementPriority;
  verificationMethod: string;
  owner: string;
}

/**
 * Official MASAR In-Scope Items (17 items: IS-01 to IS-17)
 * Source of Truth: 2-MASAR_Scope_and_Requirements_d55ca975.pdf (Pages 1-2)
 */
export const INITIAL_IN_SCOPE_ITEMS: ScopeItem[] = [
  {
    id: 'IS-01',
    area: 'Digital platform delivery',
    statement: 'Design, develop, test, deploy, and pilot a digital-only MASAR platform. No physical centre is included.',
  },
  {
    id: 'IS-02',
    area: 'Student access and profiles',
    statement: 'Provide student registration, secure login, and profile management for approved information needed for career guidance and opportunity matching.',
  },
  {
    id: 'IS-03',
    area: 'Career exploration',
    statement: 'Enable students to explore and select target career paths based on approved career catalogue information and profile inputs.',
  },
  {
    id: 'IS-04',
    area: 'Skills-gap analysis',
    statement: "Compare a student's current skills with skills associated with a selected target career and present identified gaps.",
  },
  {
    id: 'IS-05',
    area: 'Personalized development plan',
    statement: 'Present recommended next steps and learning options intended to address identified skill gaps.',
  },
  {
    id: 'IS-06',
    area: 'CV assistance',
    statement: 'Provide CV feedback, templates, or improvement suggestions within approved functionality; do not invent qualifications or experience.',
  },
  {
    id: 'IS-07',
    area: 'Interview preparation',
    statement: 'Provide interview preparation resources, practice/mock-interview support, and feedback. Official employer recruitment interviews are excluded.',
  },
  {
    id: 'IS-08',
    area: 'Courses and training discovery',
    statement: 'Display relevant courses and training opportunities supplied by external training providers.',
  },
  {
    id: 'IS-09',
    area: 'Internship opportunities',
    statement: 'Display internship opportunities supplied by approved employers/partners and support discovery or matching using approved criteria.',
  },
  {
    id: 'IS-10',
    area: 'Job opportunities',
    statement: 'Display job opportunities supplied by approved employers/partners and support discovery or matching using approved criteria.',
  },
  {
    id: 'IS-11',
    area: 'Employer/company accounts',
    statement: 'Provide approved employers with accounts to manage company profiles and publish job and internship opportunities.',
  },
  {
    id: 'IS-12',
    area: 'Training provider accounts',
    statement: 'Provide approved training providers with separate accounts to manage provider profiles and publish courses/training opportunities.',
  },
  {
    id: 'IS-13',
    area: 'Partner approval control',
    statement: 'Review and approve employers and training providers before account activation or publication of opportunities.',
  },
  {
    id: 'IS-14',
    area: 'Mentorship support',
    statement: 'Enable students to discover and/or request mentorship support, subject to the approved operating and booking model.',
  },
  {
    id: 'IS-15',
    area: 'Pilot execution and evaluation',
    statement: 'Implement the pilot at Ain Shams University, collect user feedback, and evaluate results against approved pilot measures.',
  },
  {
    id: 'IS-16',
    area: 'Quality and acceptance',
    statement: 'Test approved requirements, record results and defects, and obtain formal acceptance of completed deliverables.',
  },
  {
    id: 'IS-17',
    area: 'Cybersecurity and data protection',
    statement: 'Implement platform-level security and privacy measures, including authentication, role-based access, protection of personal data, and security testing.',
  },
];

/**
 * Official MASAR Out-of-Scope Items (16 items: OOS-01 to OOS-16)
 * Source of Truth: 2-MASAR_Scope_and_Requirements_d55ca975.pdf (Page 2)
 */
export const INITIAL_OUT_OF_SCOPE_ITEMS: ScopeItem[] = [
  {
    id: 'OOS-01',
    area: 'Physical hub / in-person centre',
    statement: 'Establishing or operating a physical career guidance centre or permanent in-person service centre.',
  },
  {
    id: 'OOS-02',
    area: 'Guaranteed outcomes',
    statement: 'Guaranteeing course admission, internship placement, job offers, or employment.',
  },
  {
    id: 'OOS-03',
    area: 'MASAR-produced course content',
    statement: 'Developing, owning, or delivering course curricula and training content. Courses are supplied by external providers.',
  },
  {
    id: 'OOS-04',
    area: 'MASAR-funded course seats',
    statement: 'Purchasing or financing course seats for students. Students pay external providers directly.',
  },
  {
    id: 'OOS-05',
    area: 'Unapproved partner publishing',
    statement: 'Activating unapproved employer/training-provider accounts or allowing unapproved partners to publish opportunities.',
  },
  {
    id: 'OOS-06',
    area: 'National rollout in this pilot',
    statement: 'Expansion beyond the Ain Shams University pilot or nationwide deployment during this project phase.',
  },
  {
    id: 'OOS-07',
    area: 'Payment gateway and subscription implementation',
    statement: 'Online payment gateways, payment processing, and subscription billing in the pilot. Student registration/login remain in scope.',
  },
  {
    id: 'OOS-08',
    area: 'Features not approved for release',
    statement: 'Any feature, integration, report, workflow, or data field not included in the approved requirements baseline.',
  },
  {
    id: 'OOS-09',
    area: 'Recruitment and HR responsibilities',
    statement: 'MASAR will not act as an HR department, conduct official recruitment interviews on behalf of employers, make hiring decisions, or manage recruitment end-to-end.',
  },
  {
    id: 'OOS-10',
    area: 'Job descriptions and role definition',
    statement: "Creating, approving, or defining employers' job descriptions, vacancies, or hiring requirements. Employers remain responsible for their content.",
  },
  {
    id: 'OOS-11',
    area: 'University academic curriculum',
    statement: 'Designing, modifying, managing, or delivering university academic curricula or controlling academic programmes.',
  },
  {
    id: 'OOS-12',
    area: 'Employee management',
    statement: 'Managing employees, payroll, attendance, performance appraisals, employment contracts, or post-hiring HR operations.',
  },
  {
    id: 'OOS-13',
    area: 'Unapproved AI functionalities',
    statement: 'AI capabilities beyond the specifically approved career guidance, skills-gap analysis, development recommendations, CV assistance, and interview-practice features.',
  },
  {
    id: 'OOS-14',
    area: 'Unapproved third-party integrations',
    statement: 'Integrating third-party platforms, APIs, software, or external services not included in the approved technical requirements.',
  },
  {
    id: 'OOS-15',
    area: 'Full learning management system',
    statement: 'Hosting and managing complete online courses, lessons, examinations, grading, or issuing training certificates.',
  },
  {
    id: 'OOS-16',
    area: 'External legal and contractual procedures',
    statement: 'Preparing or approving employment contracts, legal agreements, or statutory hiring/insurance procedures between external parties.',
  },
];

export const INITIAL_SCOPE_CHANGE_REQUESTS: ScopeChangeRequest[] = [];

/**
 * Official MASAR Functional Requirements (22 items: FR-01 to FR-22)
 * Source of Truth: 2-MASAR_Scope_and_Requirements_d55ca975.pdf (Pages 3-5)
 */
export const INITIAL_FUNCTIONAL_REQUIREMENTS: RequirementItem[] = [
  {
    id: 'FR-01',
    area: 'Student profile',
    statement: 'The platform shall allow a student to create, view, and maintain a profile containing approved information needed for career guidance and opportunity matching.',
    priority: 'High',
    verificationMethod: 'Functional test; profile-field review; UAT',
    owner: 'Mai Rostom',
  },
  {
    id: 'FR-02',
    area: 'Student access',
    statement: 'The platform shall allow registered students to securely log in and access their own profile and permitted platform features.',
    priority: 'High',
    verificationMethod: 'Login and access test; UAT',
    owner: 'Hagar Saadi',
  },
  {
    id: 'FR-03',
    area: 'Career exploration',
    statement: 'The platform shall allow a student to explore and select a target career based on the available career catalogue and approved profile inputs.',
    priority: 'High',
    verificationMethod: 'Scenario-based functional test; UAT',
    owner: 'Mohamed Diaa',
  },
  {
    id: 'FR-04',
    area: 'AI career guidance',
    statement: 'The platform shall provide career guidance using only the specifically approved AI capabilities and available reference information.',
    priority: 'High',
    verificationMethod: 'Scenario tests; reference/content review; UAT',
    owner: 'Aya Ashraf',
  },
  {
    id: 'FR-05',
    area: 'Skills-gap analysis',
    statement: "The platform shall compare a student's current skills with skills associated with the selected target career and present identified gaps.",
    priority: 'High',
    verificationMethod: 'Test with agreed sample profiles and career-skill mappings; result review',
    owner: 'Mai Rostom',
  },
  {
    id: 'FR-06',
    area: 'Development plan',
    statement: "The platform shall present recommended next steps and learning options intended to address the student's identified skill gaps.",
    priority: 'High',
    verificationMethod: 'Functional test; content review; UAT',
    owner: 'Weaam Abdel Moneim',
  },
  {
    id: 'FR-07',
    area: 'CV assistance',
    statement: 'The platform shall provide CV feedback and improvement suggestions and shall not invent qualifications, experience, or achievements not provided by the student.',
    priority: 'Medium',
    verificationMethod: 'Test with positive and negative CV samples using controlled test data, followed by a content quality review.',
    owner: 'Merna Gamil',
  },
  {
    id: 'FR-08',
    area: 'Interview coach',
    statement: 'The platform shall support interview preparation/practice and provide feedback to the student within approved functionality.',
    priority: 'Medium',
    verificationMethod: 'Functional test using approved interview scenarios; UAT',
    owner: 'Mohamed Diaa',
  },
  {
    id: 'FR-09',
    area: 'Course discovery',
    statement: "The platform shall display relevant courses offered by external training providers based on the student's needs or identified gaps.",
    priority: 'High',
    verificationMethod: 'Functional test against approved course catalogue and mapping',
    owner: 'Aya Ashraf',
  },
  {
    id: 'FR-10',
    area: 'Internship listings',
    statement: 'The platform shall display available internship opportunities supplied by approved employers/partners.',
    priority: 'High',
    verificationMethod: 'Functional test; listing-data validation',
    owner: 'Mohamed Diaa',
  },
  {
    id: 'FR-11',
    area: 'Internship matching',
    statement: 'The platform shall support discovery/matching of students to internship opportunities using approved criteria; it shall not make hiring decisions.',
    priority: 'Medium',
    verificationMethod: 'Test cases using agreed student/opportunity profiles; UAT',
    owner: 'Hagar Saadi',
  },
  {
    id: 'FR-12',
    area: 'Job listings',
    statement: 'The platform shall display job opportunities supplied by approved employers/partners.',
    priority: 'High',
    verificationMethod: 'Functional test; listing-data validation',
    owner: 'Merna Gamil',
  },
  {
    id: 'FR-13',
    area: 'Job matching',
    statement: 'The platform shall support discovery/matching of students to suitable job roles using approved criteria; employers retain all selection decisions.',
    priority: 'High',
    verificationMethod: 'Test cases using agreed student/job profiles; UAT',
    owner: 'Weaam Abdel Moneim',
  },
  {
    id: 'FR-14',
    area: 'Employer accounts',
    statement: 'The platform shall provide employer/company accounts for approved partner companies to manage company profiles.',
    priority: 'High',
    verificationMethod: 'Role-based access test; account lifecycle test',
    owner: 'Mai Rostom',
  },
  {
    id: 'FR-15',
    area: 'Training provider accounts',
    statement: 'The platform shall provide separate accounts for approved training providers to manage provider profiles.',
    priority: 'High',
    verificationMethod: 'Role-based access test; account lifecycle test',
    owner: 'Mohamed Diaa',
  },
  {
    id: 'FR-16',
    area: 'Mentorship support',
    statement: 'The platform shall enable students to discover and/or request mentorship support, subject to the approved operating model.',
    priority: 'Medium',
    verificationMethod: 'Workflow test; user review',
    owner: 'Aya Ashraf',
  },
  {
    id: 'FR-17',
    area: 'MVP input and result',
    statement: 'For the approved MVP validation flow, the student shall submit agreed input fields and receive a career/skills-gap or course-gap result based on approved data and mappings.',
    priority: 'High',
    verificationMethod: 'End-to-end MVP test using known input/output examples',
    owner: 'Weaam Abdel Moneim',
  },
  {
    id: 'FR-18',
    area: 'Pilot feedback',
    statement: 'After viewing the MVP result, the student shall be able to submit feedback on its usefulness using the approved feedback options.',
    priority: 'High',
    verificationMethod: 'Functional test; feedback submission verification',
    owner: 'Hagar Saadi',
  },
  {
    id: 'FR-19',
    area: 'Personal data protection',
    statement: "The platform shall apply approved controls for collecting, storing, accessing, and protecting users' personal information.",
    priority: 'High',
    verificationMethod: 'Privacy/security review; configuration and evidence inspection',
    owner: 'Merna Gamil',
  },
  {
    id: 'FR-20',
    area: 'Security testing',
    statement: 'The platform shall undergo security testing before pilot deployment, with identified defects recorded and tracked for resolution.',
    priority: 'High',
    verificationMethod: 'Security test report; defect log review',
    owner: 'Hagar Saadi',
  },
  {
    id: 'FR-21',
    area: 'User feedback analysis',
    statement: 'The project shall collect and analyze pilot-user feedback to evaluate usefulness and identify improvement areas.',
    priority: 'High',
    verificationMethod: 'Feedback data review; pilot evaluation report',
    owner: 'Mai Rostom',
  },
  {
    id: 'FR-22',
    area: 'Requirements and deliverable acceptance',
    statement: 'Approved requirements shall be tested, and completed project deliverables shall be submitted for review and formal acceptance by designated approvers.',
    priority: 'High',
    verificationMethod: 'Test evidence; signed approval/acceptance record',
    owner: 'Aya Ashraf',
  },
];

/**
 * Official MASAR Non-Functional Requirements (21 items: NFR-01 to NFR-21)
 * Source of Truth: 2-MASAR_Scope_and_Requirements_d55ca975.pdf (Pages 5-6)
 */
export const INITIAL_NON_FUNCTIONAL_REQUIREMENTS: RequirementItem[] = [
  {
    id: 'NFR-01',
    area: 'Operation',
    statement: 'The platform shall load its main pages within an acceptable response time under normal operating conditions.',
    priority: 'High',
    verificationMethod: 'Performance Testing',
    owner: 'Mai Rostom',
  },
  {
    id: 'NFR-02',
    area: 'Operation',
    statement: 'The platform shall maintain an agreed level of availability during its operating hours.',
    priority: 'High',
    verificationMethod: 'Availability Testing',
    owner: 'Mohamed Diaa',
  },
  {
    id: 'NFR-03',
    area: 'Operation',
    statement: 'The platform shall operate reliably without frequent crashes or unexpected interruptions.',
    priority: 'High',
    verificationMethod: 'Reliability Testing',
    owner: 'Hagar Saadi',
  },
  {
    id: 'NFR-04',
    area: 'Operation',
    statement: 'The platform shall protect user accounts and personal information through appropriate security measures.',
    priority: 'High',
    verificationMethod: 'Security Testing',
    owner: 'Weaam Abdel Moneim',
  },
  {
    id: 'NFR-05',
    area: 'Operation',
    statement: 'The platform shall provide a user-friendly interface that allows students to navigate its services easily.',
    priority: 'Medium',
    verificationMethod: 'Usability Testing',
    owner: 'Aya Ashraf',
  },
  {
    id: 'NFR-06',
    area: 'Responsive design',
    statement: 'The student-facing platform shall be usable on supported mobile, tablet, and desktop screen sizes.',
    priority: 'High',
    verificationMethod: 'Responsive UI test on agreed browser',
    owner: 'Merna Gamil',
  },
  {
    id: 'NFR-07',
    area: 'Operation',
    statement: 'The platform shall provide accessible content and navigation for users with different needs.',
    priority: 'Medium',
    verificationMethod: 'Accessibility Review',
    owner: 'Mai Rostom',
  },
  {
    id: 'NFR-08',
    area: 'Operation',
    statement: 'The platform shall be designed to allow future maintenance, updates, and enhancements.',
    priority: 'Medium',
    verificationMethod: 'Technical Review',
    owner: 'Mohamed Diaa',
  },
  {
    id: 'NFR-09',
    area: 'User Support',
    statement: 'MASAR shall provide a support process to receive and handle student inquiries and complaints.',
    priority: 'High',
    verificationMethod: 'Process Review',
    owner: 'Hagar Saadi',
  },
  {
    id: 'NFR-10',
    area: 'Content Management',
    statement: 'MASAR shall establish a process for reviewing and updating career, course and employment information.',
    priority: 'High',
    verificationMethod: 'Content Review',
    owner: 'Mohamed Diaa',
  },
  {
    id: 'NFR-11',
    area: 'Maintenance',
    statement: 'MASAR shall define responsibilities and procedures for platform maintenance and issue resolution.',
    priority: 'Medium',
    verificationMethod: 'Maintenance Plan Review',
    owner: 'Aya Ashraf',
  },
  {
    id: 'NFR-12',
    area: 'Quality',
    statement: 'MASAR shall monitor the quality of the services provided to students and address reported issues.',
    priority: 'High',
    verificationMethod: 'Service Quality Review',
    owner: 'Merna Gamil',
  },
  {
    id: 'NFR-13',
    area: 'Security',
    statement: "MASAR shall protect users' personal data and define how their information is collected, stored, processed, and used.",
    priority: 'High',
    verificationMethod: 'Privacy Policy Review',
    owner: 'Mai Rostom',
  },
  {
    id: 'NFR-14',
    area: 'Regulatory Compliance',
    statement: 'MASAR shall comply with applicable Egyptian laws and regulations relevant to its operations and digital services.',
    priority: 'High',
    verificationMethod: 'Compliance Review',
    owner: 'Weaam Abdel Moneim',
  },
  {
    id: 'NFR-15',
    area: 'Financial Management',
    statement: 'MASAR shall establish procedures for budgeting, expense tracking, revenue monitoring, and financial reporting.',
    priority: 'High',
    verificationMethod: 'Financial Plan Review',
    owner: 'Hagar Saadi',
  },
  {
    id: 'NFR-16',
    area: 'Research',
    statement: "MASAR shall conduct user research to understand students' career guidance and employability needs.",
    priority: 'High',
    verificationMethod: 'Research Report Review',
    owner: 'Weaam Abdel Moneim',
  },
  {
    id: 'NFR-17',
    area: 'Research',
    statement: 'MASAR shall conduct market research to assess demand for career-readiness services and identify relevant competitors.',
    priority: 'High',
    verificationMethod: 'Market Research Review',
    owner: 'Aya Ashraf',
  },
  {
    id: 'NFR-18',
    area: 'Procurement',
    statement: 'MASAR shall evaluate and select the required hosting, software, and technology services based on project needs.',
    priority: 'High',
    verificationMethod: 'Technical and Procurement Review',
    owner: 'Mai Rostom',
  },
  {
    id: 'NFR-19',
    area: 'Regulatory Compliance',
    statement: 'MASAR shall ensure that ownership and transfer rights for contracted development work are clearly defined.',
    priority: 'High',
    verificationMethod: 'Contract and IP Review',
    owner: 'Mohamed Diaa',
  },
  {
    id: 'NFR-20',
    area: 'Training',
    statement: 'MASAR shall provide training for administrators responsible for managing and operating the platform.',
    priority: 'High',
    verificationMethod: 'Training Completion Review',
    owner: 'Hagar Saadi',
  },
  {
    id: 'NFR-21',
    area: 'Documentation',
    statement: "MASAR shall provide user guides or instructions explaining how to access and use the platform's services.",
    priority: 'Medium',
    verificationMethod: 'Documentation Review',
    owner: 'Weaam Abdel Moneim',
  },
];
