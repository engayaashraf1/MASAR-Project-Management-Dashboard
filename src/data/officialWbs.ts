export interface WbsSubPackage {
  code: string;
  name: string;
}

export interface WbsWorkPackage {
  code: string;
  name: string;
  headerBg: string;
  bodyBg: string;
  borderColor: string;
  accentColor: string;
  subPackages: WbsSubPackage[];
}

export interface WbsRoot {
  code: string;
  name: string;
  workPackages: WbsWorkPackage[];
}

/**
 * Official MASAR Work Breakdown Structure (WBS)
 * Source of Truth: 4-MASAR_WBS.pdf – Page 1
 */
export const OFFICIAL_WBS_DATA: WbsRoot = {
  code: '1.0',
  name: 'MASAR Project – University Career & Employability Hub',
  workPackages: [
    {
      code: '1.1',
      name: 'Project Management',
      headerBg: 'bg-[#d8ecfa]',
      bodyBg: 'bg-[#f4fafe]',
      borderColor: 'border-[#9ec8e6]',
      accentColor: 'text-[#1b365d]',
      subPackages: [
        { code: '1.1.1', name: 'Project Initiation' },
        { code: '1.1.2', name: 'Project Scope & Requirements Baseline' },
        { code: '1.1.3', name: 'Project Schedule & Budget' },
        { code: '1.1.4', name: 'Project Risk Management' },
      ],
    },
    {
      code: '1.2',
      name: 'Research & Requirements',
      headerBg: 'bg-[#d9f3e6]',
      bodyBg: 'bg-[#f4fbf7]',
      borderColor: 'border-[#9ed9bc]',
      accentColor: 'text-[#144734]',
      subPackages: [
        { code: '1.2.1', name: 'User & Market Research' },
        { code: '1.2.2', name: 'Functional Requirements' },
        { code: '1.2.3', name: 'UI/UX Design' },
      ],
    },
    {
      code: '1.3',
      name: 'Procurement & Partnerships',
      headerBg: 'bg-[#f5e7da]',
      bodyBg: 'bg-[#fdf8f4]',
      borderColor: 'border-[#dfc1a7]',
      accentColor: 'text-[#5a391e]',
      subPackages: [
        { code: '1.3.1', name: 'Mentorship Partnerships' },
        { code: '1.3.2', name: 'Employer Partnerships' },
        { code: '1.3.3', name: 'Technical Service Providers Partnerships' },
        { code: '1.3.4', name: 'Procure Cloud & Software Services' },
      ],
    },
    {
      code: '1.4',
      name: 'Platform Development',
      headerBg: 'bg-[#e6e2f8]',
      bodyBg: 'bg-[#f7f6fd]',
      borderColor: 'border-[#beb5e9]',
      accentColor: 'text-[#2e2466]',
      subPackages: [
        { code: '1.4.1', name: 'Front-end Development' },
        { code: '1.4.2', name: 'Back-end & Database Development' },
        { code: '1.4.3', name: 'Student Career Readiness Modules' },
        { code: '1.4.4', name: 'Jobs, Internships & Career Support' },
      ],
    },
    {
      code: '1.5',
      name: 'Cybersecurity Implementation',
      headerBg: 'bg-[#ddeaf7]',
      bodyBg: 'bg-[#f5f9fd]',
      borderColor: 'border-[#aec8e4]',
      accentColor: 'text-[#1e3a5f]',
      subPackages: [
        { code: '1.5.1', name: 'Security Requirements' },
        { code: '1.5.2', name: 'Authentication & Access Control' },
        { code: '1.5.3', name: 'Data Protection & Privacy' },
      ],
    },
    {
      code: '1.6',
      name: 'Platform Integration',
      headerBg: 'bg-[#f8e3ed]',
      bodyBg: 'bg-[#fef6fa]',
      borderColor: 'border-[#e3b4ca]',
      accentColor: 'text-[#612142]',
      subPackages: [
        { code: '1.6.1', name: 'Front-end & Back-end Integration' },
        { code: '1.6.2', name: 'Database Integration' },
        { code: '1.6.3', name: 'Platform Modules Integration' },
        { code: '1.6.4', name: 'Cloud Deployment Environment' },
      ],
    },
    {
      code: '1.7',
      name: 'Testing & Quality Assurance',
      headerBg: 'bg-[#fae9d7]',
      bodyBg: 'bg-[#fef9f3]',
      borderColor: 'border-[#e6c39c]',
      accentColor: 'text-[#633c12]',
      subPackages: [
        { code: '1.7.1', name: 'Functional Testing' },
        { code: '1.7.2', name: 'Security Testing' },
        { code: '1.7.3', name: 'Unfunctional & Performance Testing' },
        { code: '1.7.4', name: 'User Acceptance Testing' },
      ],
    },
    {
      code: '1.8',
      name: 'Training & Pilot Implementation',
      headerBg: 'bg-[#dff2ea]',
      bodyBg: 'bg-[#f4fbf8]',
      borderColor: 'border-[#a7d7c3]',
      accentColor: 'text-[#154937]',
      subPackages: [
        { code: '1.8.1', name: 'Training Materials' },
        { code: '1.8.2', name: 'User Training & Onboarding' },
        { code: '1.8.3', name: 'Ain Shams Pilot Implementation' },
        { code: '1.8.4', name: 'Pilot Evaluation' },
      ],
    },
    {
      code: '1.9',
      name: 'Project Closure',
      headerBg: 'bg-[#e3ecf4]',
      bodyBg: 'bg-[#f6f9fc]',
      borderColor: 'border-[#b5c7d9]',
      accentColor: 'text-[#243b53]',
      subPackages: [
        { code: '1.9.1', name: 'Final Project Acceptance' },
        { code: '1.9.2', name: 'Lessons Learned' },
        { code: '1.9.3', name: 'Project Closure Documentation' },
      ],
    },
  ],
};
