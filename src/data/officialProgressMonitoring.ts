export const OFFICIAL_PROGRESS_MONITORING_PDF_URL =
  '/assets/aistudio/2027-12-15_MASAR_Progress_Monitoring_and_Reporting_v1.0_85c22602.pdf';
export const OFFICIAL_PROGRESS_MONITORING_PDF_FILENAME =
  '2027-12-15_MASAR_Progress_Monitoring_and_Reporting_v1.0.pdf';

export type RagStatus = 'GREEN' | 'AMBER';

export interface ProgressStatusReport {
  id: string;
  reportNumber: number;
  title: string;
  reportingPeriod: string;
  overallStatus: RagStatus;
  overallStatusSummary: string;
  completedThisPeriod: string;
  nextPeriodPriorities: string;
  scheduleBudgetVariance: string;
  topRisksIssues: string;
  decisionsSupportNeeded: string;
}

export interface ExecutiveStatusTrendRow {
  reportingPeriod: string;
  overallStatus: RagStatus;
  schedule: string;
  budget: string;
  risks: string;
  keyAchievement: string;
}

export const PROGRESS_STATUS_REPORTS: ProgressStatusReport[] = [
  {
    id: 'report-1',
    reportNumber: 1,
    title: 'Progress Status Report #1',
    reportingPeriod: 'June 2027 (Initiation & Planning Phase)',
    overallStatus: 'GREEN',
    overallStatusSummary:
      'GREEN — All planning and governance deliverables completed on schedule; baselines approved without significant issues.',
    completedThisPeriod:
      'Project planning completed; scope and requirements approved; Work Breakdown Structure finalized; team structure and responsibilities approved; communication governance and risk register established; budget baseline approved.',
    nextPeriodPriorities:
      'Complete user experience and user interface prototype (Mai Rostom, 15-Jul-2027); finalize technical architecture (Technical Lead, 20-Jul-2027); start platform development (Development Team, 25-Jul-2027); initiate employer and training partner engagement (Mohamed Diaa, 31-Jul-2027).',
    scheduleBudgetVariance:
      'Schedule variance: 0%; Budget variance: 0%; Schedule Performance Index: 1.00; Cost Performance Index: 1.00.',
    topRisksIssues:
      'Partner onboarding delays: begin engagement during development and maintain a backup partner list. Integration complexity: conduct an architecture review and early integration planning.',
    decisionsSupportNeeded:
      'Confirm priority pilot partners — Project Sponsor by 05-Jul-2027; approve hosting and technical environment — Ministry of Communications and Information Technology Technical Team by 10-Jul-2027.',
  },
  {
    id: 'report-2',
    reportNumber: 2,
    title: 'Progress Status Report #2',
    reportingPeriod: 'August 2027 (Development & Integration Phase)',
    overallStatus: 'AMBER',
    overallStatusSummary:
      'AMBER — Development completed; integration/testing identified defects requiring corrective actions, additional integration testing and approved change requests.',
    completedThisPeriod:
      'user experience and user interface design approved (D11); platform development completed (D13); cybersecurity validation completed (D14); initial integration testing completed (D15); AI recommendation improvements implemented; registration and profile fixes implemented; multi-factor authentication enhancement approved.',
    nextPeriodPriorities:
      'Resolve integration defects (Development Team, 10-Sep-2027); complete multi-factor authentication implementation (Merna Gamil, 15-Sep-2027); conduct User Acceptance Testing (Quality Assurance Team, 30-Sep-2027); finalize deployment readiness checklist (Project Management Office Team, 30-Sep-2027).',
    scheduleBudgetVariance:
      'Schedule variance: +5 days; Budget variance: +3%; Schedule Performance Index: 0.95; Cost Performance Index: 0.97.',
    topRisksIssues:
      'Integration defects: an additional testing cycle approved. Security vulnerabilities: multi-factor authentication and strengthened controls. Partner onboarding delays: activate the contingency partner pipeline.',
    decisionsSupportNeeded:
      'Approve the additional testing cycle — Change Control Board by 05-Sep-2027; approve security enhancements — Project Sponsor by 10-Sep-2027; confirm User Acceptance Testing participants — University Stakeholders by 15-Sep-2027.',
  },
  {
    id: 'report-3',
    reportNumber: 3,
    title: 'Progress Status Report #3',
    reportingPeriod: 'October 2027 (Pilot Readiness & Deployment Phase)',
    overallStatus: 'GREEN',
    overallStatusSummary:
      'GREEN — Critical defects resolved, User Acceptance Testing completed successfully, approved changes implemented, and deployment readiness achieved within acceptable tolerances.',
    completedThisPeriod:
      'User Acceptance Testing completed; AI recommendation improvements deployed; multi-factor authentication and security enhancements delivered; Key Performance Indicator dashboard delivered; mandatory quality gate implemented; pilot readiness activities completed.',
    nextPeriodPriorities:
      'Launch MASAR Pilot (Project Team, 01-Nov-2027); execute awareness campaign (Mohamed Diaa, 05-Nov-2027); monitor Key Performance Indicator dashboard (Project Management Office, ongoing); collect user feedback (Product Team, 30-Nov-2027); conduct pilot evaluation (Project Management Office & Sponsor, Dec-2027).',
    scheduleBudgetVariance:
      'Schedule variance: +3 days; Budget variance: +5%; Schedule Performance Index: 0.98; Cost Performance Index: 0.95.',
    topRisksIssues:
      'Student adoption below target: awareness campaign and onboarding improvements. Employer onboarding delays: contingency process. Production defects: mandatory pre-deployment quality gate.',
    decisionsSupportNeeded:
      'Final launch approval — Project Sponsor by 30-Oct-2027; university launch communication approval — Ministry of Communications and Information Technology Representative by 30-Oct-2027; approval to begin pilot evaluation — Steering Committee by 15-Nov-2027.',
  },
];

export const EXECUTIVE_STATUS_TREND: ExecutiveStatusTrendRow[] = [
  {
    reportingPeriod: 'June 2027',
    overallStatus: 'GREEN',
    schedule: 'On Track',
    budget: 'On Budget',
    risks: 'Managed',
    keyAchievement: 'Planning & Governance Completed',
  },
  {
    reportingPeriod: 'August 2027',
    overallStatus: 'AMBER',
    schedule: 'Minor Delay (+5 Days)',
    budget: '+3%',
    risks: 'Under Mitigation',
    keyAchievement: 'Development Completed',
  },
  {
    reportingPeriod: 'October 2027',
    overallStatus: 'GREEN',
    schedule: '+3 Days',
    budget: '+5%',
    risks: 'Controlled',
    keyAchievement: 'Pilot Ready for Launch',
  },
];
