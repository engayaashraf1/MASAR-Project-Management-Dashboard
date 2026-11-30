export type QualityTestStatus =
  | 'Not Tested'
  | 'Pass'
  | 'Fail'
  | 'Improvement Required'
  | 'In Progress'
  | 'Retest Required';

export const QUALITY_TEST_STATUS_OPTIONS: QualityTestStatus[] = [
  'Not Tested',
  'Pass',
  'Fail',
  'Improvement Required',
  'In Progress',
  'Retest Required',
];

export interface QualityRequirementRecord {
  id: string;
  title: string;
  description: string;
  plannedCheck: string;
  evidenceThreshold: string;
  owner: string;
}

export interface QualityTestRecord {
  id: string;
  requirementIds: string[];
  title: string; // Test Title / What Was Checked
  issueDescription: string; // Test Description / Issue (verbatim PDF Issue / what was checked)
  method: string;
  expectedResult: string;
  actualResult: string; // Initial + final documented result/evidence from PDF
  status: QualityTestStatus;
  evidenceLink: string;
  testOwner: string;
  testDate: string;
  correctiveAction: string;
  correctiveActionOwner: string;
  retestResult: string;
  retestDate: string;
  notes: string;
  initialFinding?: string; // Preserves documented initial Fail / Pilot finding when retest passed
}

export const OFFICIAL_QUALITY_PDF_URL =
  '/assets/aistudio/10-MASAR_Quality_Requirements_and_Test_274919f7.pdf';

export const OFFICIAL_QUALITY_PDF_FILENAME =
  '10-MASAR_Quality_Requirements_and_Test.pdf';

/**
 * Source of Truth: 10-MASAR_Quality_Requirements_and_Test_274919f7.pdf (Pages 1–2)
 * Exact 8 Quality Requirements (REQ-01 to REQ-08)
 */
export const INITIAL_QUALITY_REQUIREMENTS: QualityRequirementRecord[] = [
  {
    id: 'REQ-01',
    title: 'Data & information accuracy',
    description:
      'Career paths, required skills, course details, and employer opportunities must be accurate, relevant, and checked against approved sources.',
    plannedCheck:
      'Source verification; sampled career-to-skill and course-to-skill mapping review.',
    evidenceThreshold:
      'Key information is source-checked; incorrect or outdated entries are corrected before release.',
    owner: 'Weaam Abdel Moneim; Mohamed Diaa',
  },
  {
    id: 'REQ-02',
    title: 'AI recommendation accuracy',
    description:
      "AI-generated skill-gap analysis and learning recommendations must be relevant to the student's selected career and submitted profile.",
    plannedCheck:
      'Test representative student profiles and compare AI output with the agreed career-skill mapping.',
    evidenceThreshold:
      'At least 8 of 10 reviewed test cases produce relevant core skill-gap results after improvements; unsuitable outputs are logged and corrected.',
    owner: 'Weaam Abdel Moneim; Mai Rostom',
  },
  {
    id: 'REQ-03',
    title: 'Functional completeness',
    description:
      'All approved must-have platform functions must operate as described in the agreed requirements.',
    plannedCheck:
      'Requirements traceability review and functional testing of registration, profiles, career selection, skill-gap analysis, and platform modules.',
    evidenceThreshold:
      '100% of approved must-have requirements are tested; all critical functional defects are closed before pilot launch.',
    owner: 'Hagar Saadi; Mai Rostom',
  },
  {
    id: 'REQ-04',
    title: 'User experience & usability',
    description:
      'Students must be able to register, navigate the platform, understand their results, and identify their next steps without unnecessary difficulty.',
    plannedCheck:
      'Task-based usability checks, observation, and feedback from representative students.',
    evidenceThreshold:
      'At least 7 out of 10 students find the skill-gap analysis useful; key navigation and onboarding issues are addressed.',
    owner: 'Hagar Saadi; Weaam Abdel Moneim',
  },
  {
    id: 'REQ-05',
    title: 'Cybersecurity & data protection',
    description:
      'Authentication, user roles, access permissions, and student information handling must meet the agreed security and privacy requirements.',
    plannedCheck:
      'Security review and role-based access tests using student and administrative test accounts.',
    evidenceThreshold:
      'All defined access-control test cases pass; no unresolved critical security finding remains at pilot approval.',
    owner: 'Merna Gamil; Mai Rostom',
  },
  {
    id: 'REQ-06',
    title: 'Integration & technical performance',
    description:
      'Platform modules, database operations, and external services must exchange and process information reliably under expected pilot usage.',
    plannedCheck:
      'Integration tests, end-to-end workflow tests, and response checks.',
    evidenceThreshold:
      'Critical integration scenarios pass; no data loss in tested workflows; high-priority technical defects are corrected before launch.',
    owner: 'Mai Rostom; Hagar Saadi',
  },
  {
    id: 'REQ-07',
    title: 'Reporting & documentation quality',
    description:
      'Project and pilot reports, platform guidance, and supporting records must be complete, consistent, and understandable.',
    plannedCheck:
      'Review report content against required sections; reconcile reported figures with source records; proofread user guidance.',
    evidenceThreshold:
      'Required reports contain all agreed sections; figures reconcile with source records; final document checklist is completed.',
    owner: 'Aya Ashraf; Hagar Saadi',
  },
  {
    id: 'REQ-08',
    title: 'Pilot acceptance & effectiveness',
    description:
      'The pilot must demonstrate meaningful student participation, completion of the core journey, and useful career-readiness support.',
    plannedCheck:
      'Review registration and completion data, student feedback, and pilot evaluation results.',
    evidenceThreshold:
      'Planning targets: 200 registrations; 60–70 students complete the core journey; at least 7 of 10 surveyed students find the skill-gap analysis useful.',
    owner: 'Aya Ashraf; Hagar Saadi; Weaam Abdel Moneim',
  },
];

/**
 * Source of Truth: 10-MASAR_Quality_Requirements_and_Test_274919f7.pdf (Pages 3–4)
 * Exact 10 Test / Review Records (T-01 to T-10)
 */
export const INITIAL_QUALITY_TESTS: QualityTestRecord[] = [
  {
    id: 'T-01',
    requirementIds: ['REQ-01'],
    title: 'Career-skill mapping accuracy and relevance',
    issueDescription:
      'Career-skill mapping was reviewed to verify that the skills listed for each selected career path were accurate, up to date, and relevant.',
    method:
      'Cross-check sample career profiles and required skills against reviewed source information and approved requirements.',
    expectedResult:
      'Key career-skill mapping entries and source references meet approved accuracy criteria.',
    actualResult:
      'Result: Pass – All reviewed skill entries and source references met the required accuracy criteria',
    status: 'Pass',
    evidenceLink: '',
    testOwner: 'Weaam Abdel Moneim',
    testDate: '',
    correctiveAction:
      'Weaam -Verified the accuracy and relevance of the career-skill mapping and confirmed that the listed skills were aligned with the requirements of each selected career path.',
    correctiveActionOwner: 'Weaam Abdel Moneim',
    retestResult: '',
    retestDate: '',
    notes: '',
    initialFinding: 'Pass',
  },
  {
    id: 'T-02',
    requirementIds: ['REQ-02'],
    title: 'AI career and skill-level recommendation relevance',
    issueDescription:
      "AI generated some recommendations that were not relevant to the student's selected career or current skill level.",
    method:
      'Run representative student profiles through the AI analysis and compare the results with the agreed skill mapping.',
    expectedResult:
      'AI skill-gap analysis and learning recommendations align with the selected career and current skill level.',
    actualResult:
      'Initial test: Fail. Prompts and mapping rules were refined; retest: Pass for the reviewed test cases.',
    status: 'Pass',
    evidenceLink: '',
    testOwner: 'Weaam Abdel Moneim; Mai Rostom',
    testDate: '',
    correctiveAction: 'Weaam + Mai – refine prompts and validate output.',
    correctiveActionOwner: 'Weaam Abdel Moneim; Mai Rostom',
    retestResult: 'Retest: Pass for the reviewed test cases.',
    retestDate: '',
    notes: 'Documented initial failure resolved after prompt and mapping rule refinements.',
    initialFinding: 'Initial test: Fail',
  },
  {
    id: 'T-03',
    requirementIds: ['REQ-02', 'REQ-01'],
    title: 'Recommended courses vs. identified skill gaps',
    issueDescription:
      'Some recommended courses did not address the skill gaps identified for the student.',
    method:
      'Compare recommended courses with identified skill gaps and provider course descriptions.',
    expectedResult:
      'Recommended courses directly address the identified student skill gaps and match verified provider details.',
    actualResult:
      'Initial test: Fail. Course-to-skill mapping was updated; retest: Pass for the reviewed scenarios.',
    status: 'Pass',
    evidenceLink: '',
    testOwner: 'Mohamed Diaa; Weaam Abdel Moneim',
    testDate: '',
    correctiveAction:
      'Mohamed Diaa + Weaam – verify provider details and update mapping.',
    correctiveActionOwner: 'Mohamed Diaa; Weaam Abdel Moneim',
    retestResult: 'Retest: Pass for the reviewed scenarios.',
    retestDate: '',
    notes: 'Documented initial failure resolved after updating course-to-skill mapping.',
    initialFinding: 'Initial test: Fail',
  },
  {
    id: 'T-04',
    requirementIds: ['REQ-03'],
    title: 'Student profile persistence after registration',
    issueDescription:
      'Some student profile fields were not saved or transferred correctly after registration.',
    method:
      'End-to-end registration and database integration testing using test student accounts.',
    expectedResult:
      'All student profile fields save and transfer accurately following registration.',
    actualResult:
      'Initial test: Fail. Form validation and database field mapping were corrected; retest: Pass.',
    status: 'Pass',
    evidenceLink: '',
    testOwner: 'Mai Rostom',
    testDate: '',
    correctiveAction: 'Mai – correct integration and verify saved profile records.',
    correctiveActionOwner: 'Mai Rostom',
    retestResult: 'Retest: Pass.',
    retestDate: '',
    notes: 'Documented initial failure resolved after correcting form validation and field mapping.',
    initialFinding: 'Initial test: Fail',
  },
  {
    id: 'T-05',
    requirementIds: ['REQ-05'],
    title: 'Role-based access permissions across protected pages',
    issueDescription:
      'Access permissions were verified across protected pages to ensure that student and administrative accounts could access only their authorized pages and records.',
    method:
      'Tested student and administrative accounts against the defined access permissions and protected records',
    expectedResult:
      'Student and administrative accounts can access only authorized pages, records, and functions.',
    actualResult:
      'Pass – Access permissions were correctly applied across all tested protected pages, and each account accessed only the records and functions authorized for its role.',
    status: 'Pass',
    evidenceLink: '',
    testOwner: 'Mai Rostom; Merna Gamil',
    testDate: '',
    correctiveAction:
      'Mai + Merna Verified and confirmed the authentication and authorization settings, then completed security testing to ensure consistent access.',
    correctiveActionOwner: 'Mai Rostom; Merna Gamil',
    retestResult: '',
    retestDate: '',
    notes: '',
    initialFinding: 'Pass',
  },
  {
    id: 'T-06',
    requirementIds: ['REQ-06'],
    title: 'Cross-module student data exchange',
    issueDescription:
      'Some platform modules did not exchange updated student information correctly.',
    method:
      'Run end-to-end integration scenarios across registration, student profile, and career-readiness modules.',
    expectedResult:
      'Updated student information synchronizes cleanly across registration, profile, and career-readiness modules.',
    actualResult:
      'Initial test: Fail. API/database mapping was corrected; retest: Pass for the tested workflows.',
    status: 'Pass',
    evidenceLink: '',
    testOwner: 'Mai Rostom',
    testDate: '',
    correctiveAction: 'Mai – fix module integration and repeat end-to-end tests.',
    correctiveActionOwner: 'Mai Rostom',
    retestResult: 'Retest: Pass for the tested workflows.',
    retestDate: '',
    notes: 'Documented initial failure resolved after API/database mapping correction.',
    initialFinding: 'Initial test: Fail',
  },
  {
    id: 'T-07',
    requirementIds: ['REQ-07'],
    title: 'Report completeness and source figure reconciliation',
    issueDescription:
      'Project and pilot reports were reviewed to verify that all required fields were completed and that reported totals were consistent with the underlying source records.',
    method:
      'Reviewed report templates and reconciled sample report figures with the underlying test data.',
    expectedResult:
      'Reports include all required fields and match underlying source totals.',
    actualResult:
      'Pass – All reviewed reports contained the required fields, and their figures and totals were consistent with the source records.',
    status: 'Pass',
    evidenceLink: '',
    testOwner: 'Aya Ashraf; Hagar Saadi',
    testDate: '',
    correctiveAction:
      'Aya + Hagar – Verified the completeness and accuracy of the report templates and confirmed that all reported figures were properly aligned with the source data.',
    correctiveActionOwner: 'Aya Ashraf; Hagar Saadi',
    retestResult: '',
    retestDate: '',
    notes: '',
    initialFinding: 'Pass',
  },
  {
    id: 'T-08',
    requirementIds: ['REQ-04'],
    title: 'Pilot navigation clarity and route to skill-gap results',
    issueDescription:
      'Students found some navigation labels and the route to the skill-gap results unclear during initial pilot sessions.',
    method:
      'Observe students completing key tasks and collect feedback on navigation and instructions.',
    expectedResult:
      'Students navigate to skill-gap results clearly and understand page labels and instructions.',
    actualResult:
      'Pilot finding: Improvement required. Labels and page guidance were simplified; follow-up feedback indicated clearer navigation.',
    status: 'Improvement Required',
    evidenceLink: '',
    testOwner: 'Hagar Saadi; Weaam Abdel Moneim',
    testDate: '',
    correctiveAction: 'Hagar + Weaam – revise user journey and review follow-up feedback.',
    correctiveActionOwner: 'Hagar Saadi; Weaam Abdel Moneim',
    retestResult: 'Follow-up feedback indicated clearer navigation.',
    retestDate: '',
    notes: 'Pilot usability finding documented; labels and guidance simplified.',
    initialFinding: 'Pilot finding: Improvement required',
  },
  {
    id: 'T-09',
    requirementIds: ['REQ-08', 'REQ-04'],
    title: 'Core student journey completion and drop-off points',
    issueDescription:
      'Some pilot students registered but did not complete all steps of the core journey.',
    method:
      'Review the pilot completion funnel and collect feedback from a sample of students who stopped before completion.',
    expectedResult:
      'Students complete the core onboarding and career-readiness journey without excessive drop-off.',
    actualResult:
      'Pilot evaluation: Drop-off was identified. Step-by-step onboarding guidance was improved and completion was monitored again.',
    status: 'Improvement Required',
    evidenceLink: '',
    testOwner: 'Aya Ashraf; Hagar Saadi',
    testDate: '',
    correctiveAction: 'Aya + Hagar – analyze drop-off points and track completion.',
    correctiveActionOwner: 'Aya Ashraf; Hagar Saadi',
    retestResult:
      'Step-by-step onboarding guidance was improved and completion was monitored again.',
    retestDate: '',
    notes: 'Pilot completion funnel improvement action recorded and monitored.',
    initialFinding: 'Pilot evaluation: Drop-off was identified',
  },
  {
    id: 'T-10',
    requirementIds: ['REQ-06'],
    title: 'Combined module page-loading performance',
    issueDescription:
      'Page loading performance was evaluated during combined module testing to ensure smooth and consistent response times.',
    method:
      'Repeated page-response checks and reviewed database queries and loading operations',
    expectedResult:
      'All tested pages achieve acceptable response times under combined module testing.',
    actualResult:
      "Pass – All tested pages achieved acceptable response times within the team's defined test scenarios.",
    status: 'Pass',
    evidenceLink: '',
    testOwner: 'Mai Rostom',
    testDate: '',
    correctiveAction:
      "Mai – Verified page-loading performance and confirmed that database queries and loading operations met the team's performance expectations.",
    correctiveActionOwner: 'Mai Rostom',
    retestResult: '',
    retestDate: '',
    notes: '',
    initialFinding: 'Pass',
  },
];
