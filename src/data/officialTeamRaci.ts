export type RaciCode = 'R' | 'A' | 'C' | 'I' | '';

export interface RaciTeamMember {
  id: string;
  name: string;
  role: string;
  shortRole: string;
  backup: string;
  avatarColor: string;
  responsibilities: string[];
}

export interface RaciStakeholderColumn {
  id: string;
  name: string;
  role: string;
  isTeamMemberCard: false;
}

export interface RaciTaskRow {
  id: string;
  name: string;
  assignments: Record<string, RaciCode>;
}

/**
 * Official MASAR Team Structure & Responsibilities
 * Source of Truth: 6-MASAR_Team_Structure_and_RACI_3fe12ec8.pdf (Pages 1-2)
 */
export const INITIAL_RACI_TEAM_MEMBERS: RaciTeamMember[] = [
  {
    id: 'aya',
    name: 'Aya Ashraf',
    role: 'Project Manager / Team Lead',
    shortRole: 'Project Manager',
    backup: 'Hagar Saadi',
    avatarColor: 'bg-indigo-700',
    responsibilities: [
      'Lead overall project planning and coordination.',
      'Monitor project schedule, milestones and budget.',
      'Organize team meetings and coordinate activities.',
      'Track project progress and prepare status reports.',
      'Manage project risks and coordinate mitigation actions.',
      'Handle escalations and ensure project objectives are achieved.',
      'Maintain overall project documentation and communication.',
    ],
  },
  {
    id: 'weaam',
    name: 'Weaam Abdel Moneim',
    role: 'Research & Training and Documentation Lead',
    shortRole: 'Research & Training Lead',
    backup: 'Mohamed Diaa',
    avatarColor: 'bg-teal-700',
    responsibilities: [
      'Conduct market and user research.',
      'Identify student needs and expectations.',
      'Collect, document and validate project requirements.',
      'Support the development of student career-readiness requirements.',
      'Prepare training and user onboarding materials.',
      'Guide users through platform processes.',
      'Maintain project documentation, reports and presentations.',
    ],
  },
  {
    id: 'mohamed',
    name: 'Mohamed Diaa',
    role: 'Business Development & Partnerships and Financial Lead',
    shortRole: 'Business Development & Financial Lead',
    backup: 'Weaam Abdel Moneim',
    avatarColor: 'bg-amber-600',
    responsibilities: [
      'Identify and communicate with employers, training providers and mentors.',
      'Negotiate and coordinate partnerships.',
      'Follow up on partnership agreements and partner requirements.',
      'Coordinate employer, training provider and mentor participation.',
      'Track project expenses and budget performance.',
      'Maintain financial records and monitor expenditures.',
      'Identify and report budget variances.',
    ],
  },
  {
    id: 'mai',
    name: 'Mai Rostom',
    role: 'Technical Development & Integration Lead',
    shortRole: 'Technical Development Lead',
    backup: 'Aya Ashraf',
    avatarColor: 'bg-blue-700',
    responsibilities: [
      "Define the platform's technical architecture.",
      'Lead front-end and back-end development.',
      'Manage database design and implementation.',
      'Coordinate development of platform modules.',
      'Manage system integration and technical implementation.',
      'Coordinate cloud deployment and hosting setup.',
      'Provide technical support and resolve platform issues.',
    ],
  },
  {
    id: 'merna',
    name: 'Merna Gamil',
    role: 'Cybersecurity & Data Protection Lead',
    shortRole: 'Cybersecurity & Data Protection Lead',
    backup: 'Mai Rostom',
    avatarColor: 'bg-rose-700',
    responsibilities: [
      'Define cybersecurity and data protection requirements.',
      'Establish security and privacy controls.',
      'Manage authentication and access-control requirements.',
      'Ensure protection of student and platform data.',
      'Conduct cybersecurity and privacy validation.',
      'Identify security risks and coordinate incident response.',
    ],
  },
  {
    id: 'hagar',
    name: 'Hagar Saadi',
    role: 'Quality Assurance & Testing Lead',
    shortRole: 'Quality Assurance & Testing Lead',
    backup: 'Mai Rostom',
    avatarColor: 'bg-purple-700',
    responsibilities: [
      'Prepare the project testing and quality assurance plans.',
      'Conduct functional testing.',
      'Perform usability, accessibility and performance testing.',
      'Track defects and coordinate corrective actions.',
      'Verify platform functionality and deliverables.',
      'Support User Acceptance Testing (UAT).',
      'Collect student feedback and evaluate pilot outcomes.',
    ],
  },
];

/**
 * Additional non-lead governance columns from the RACI Matrix (Pages 3-6)
 */
export const INITIAL_RACI_EXTRA_COLUMNS: RaciStakeholderColumn[] = [
  {
    id: 'mcit',
    name: 'MCIT Representative',
    role: 'Supervisor',
    isTeamMemberCard: false,
  },
  {
    id: 'team_member',
    name: 'Team Member',
    role: 'Supporting Team',
    isTeamMemberCard: false,
  },
];

function buildAssignments(
  aya: RaciCode,
  mai: RaciCode,
  merna: RaciCode,
  hagar: RaciCode,
  weaam: RaciCode,
  mohamed: RaciCode,
  mcit: RaciCode,
  team_member: RaciCode
): Record<string, RaciCode> {
  return { aya, mai, merna, hagar, weaam, mohamed, mcit, team_member };
}

/**
 * Official MASAR RACI Matrix Activities & Assignments (38 rows)
 * Source of Truth: 6-MASAR_Team_Structure_and_RACI_3fe12ec8.pdf (Pages 3-6)
 */
export const INITIAL_RACI_TASKS: RaciTaskRow[] = [
  // Page 3
  {
    id: 'raci-1',
    name: 'Prepare Project Charter and identify initial stakeholders',
    assignments: buildAssignments('A', 'I', 'I', 'I', 'I', 'C', 'I', 'R'),
  },
  {
    id: 'raci-2',
    name: 'Review and approve Project Charter',
    assignments: buildAssignments('R', 'I', 'I', 'I', 'I', 'I', 'A', 'I'),
  },
  {
    id: 'raci-3',
    name: 'Conduct user and market research',
    assignments: buildAssignments('I', 'I', 'I', 'I', 'A', 'I', 'I', 'R'),
  },
  {
    id: 'raci-4',
    name: 'Identify and engage mentors, employers, training and technical providers',
    assignments: buildAssignments('I', 'C', 'I', 'I', 'C', 'A', 'I', 'R'),
  },
  {
    id: 'raci-5',
    name: 'Prepare project scope and functional requirements baseline',
    assignments: buildAssignments('A', 'C', 'I', 'I', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-6',
    name: 'Review and approve scope and requirements baseline',
    assignments: buildAssignments('R', 'I', 'I', 'I', 'I', 'I', 'A', 'I'),
  },
  {
    id: 'raci-7',
    name: 'Identify, assess and plan responses to project risks',
    assignments: buildAssignments('A', 'C', 'C', 'C', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-8',
    name: 'Prepare detailed project schedule and budget baseline',
    assignments: buildAssignments('A', 'C', 'C', 'I', 'C', 'C', 'I', 'R'),
  },
  {
    id: 'raci-9',
    name: 'Review and approve project schedule and budget',
    assignments: buildAssignments('R', 'I', 'I', 'I', 'I', 'I', 'A', 'I'),
  },
  {
    id: 'raci-10',
    name: 'Prepare UI/UX design and student user journeys',
    assignments: buildAssignments('I', 'A', 'C', 'I', 'I', 'I', 'I', 'R'),
  },
  // Page 4
  {
    id: 'raci-11',
    name: 'Prepare security, privacy and access-control requirements',
    assignments: buildAssignments('I', 'C', 'A', 'C', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-12',
    name: 'Review and approve UI/UX and system design',
    assignments: buildAssignments('R', 'I', 'I', 'I', 'I', 'I', 'A', 'I'),
  },
  {
    id: 'raci-13',
    name: 'Negotiate and finalize priority partner agreements',
    assignments: buildAssignments('A', 'I', 'I', 'I', 'I', 'R', 'I', 'I'),
  },
  {
    id: 'raci-14',
    name: 'Select cloud/software services and prepare procurement',
    assignments: buildAssignments('I', 'C', 'C', 'I', 'I', 'A', 'I', 'R'),
  },
  {
    id: 'raci-15',
    name: 'Develop front-end components',
    assignments: buildAssignments('I', 'A', 'C', 'I', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-16',
    name: 'Develop back-end and database components',
    assignments: buildAssignments('I', 'A', 'C', 'I', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-17',
    name: 'Develop student profiles and career-readiness modules',
    assignments: buildAssignments('I', 'A', 'I', 'I', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-18',
    name: 'Develop jobs, internships, courses and career-support modules',
    assignments: buildAssignments('I', 'A', 'I', 'I', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-19',
    name: 'Implement authentication, access control and data protection',
    assignments: buildAssignments('I', 'I', 'A', 'I', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-20',
    name: 'Review and approve core development deliverables',
    assignments: buildAssignments('R', 'C', 'I', 'I', 'I', 'I', 'A', 'I'),
  },
  {
    id: 'raci-21',
    name: 'Integrate front-end, back-end, database and platform modules',
    assignments: buildAssignments('I', 'A', 'C', 'I', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-22',
    name: 'Configure cloud deployment and hosting environment',
    assignments: buildAssignments('I', 'C', 'A', 'I', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-23',
    name: 'Verify partner information and activate the accounts',
    assignments: buildAssignments('I', 'A', 'I', 'I', 'I', 'C', 'I', 'R'),
  },
  // Page 5
  {
    id: 'raci-24',
    name: 'Review and approve integrated platform build',
    assignments: buildAssignments('A', 'R', 'I', 'I', 'I', 'I', 'I', 'I'),
  },
  {
    id: 'raci-25',
    name: 'Perform functional testing and resolve defects',
    assignments: buildAssignments('I', 'I', 'I', 'A', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-26',
    name: 'Perform cybersecurity and privacy validation',
    assignments: buildAssignments('I', 'I', 'A', 'I', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-27',
    name: 'Perform usability, accessibility and performance testing',
    assignments: buildAssignments('I', 'I', 'I', 'A', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-28',
    name: 'Conduct User Acceptance Testing (UAT)',
    assignments: buildAssignments('A', 'R', 'I', 'C', 'I', 'I', 'I', 'I'),
  },
  {
    id: 'raci-29',
    name: 'Resolve critical defects and approve final deployment readiness',
    assignments: buildAssignments('A', 'C', 'C', 'R', 'I', 'I', 'C', 'I'),
  },
  {
    id: 'raci-30',
    name: 'Prepare training materials and onboard pilot users',
    assignments: buildAssignments('I', 'C', 'C', 'C', 'A', 'I', 'I', 'R'),
  },
  {
    id: 'raci-31',
    name: 'Launch MASAR pilot at Ain Shams University',
    assignments: buildAssignments('A', 'R', 'C', 'C', 'I', 'I', 'C', 'I'),
  },
  {
    id: 'raci-32',
    name: 'Operate pilot and monitor student engagement and journey completion',
    assignments: buildAssignments('C', 'A', 'C', 'C', 'I', 'I', 'I', 'R'),
  },
  {
    id: 'raci-33',
    name: 'Coordinate partner services and resolve pilot operational issues',
    assignments: buildAssignments('A', 'R', 'C', 'C', 'I', 'C', 'I', 'C'),
  },
  {
    id: 'raci-34',
    name: 'Collect student feedback and measure pilot outcomes',
    assignments: buildAssignments('I', 'C', 'I', 'A', 'C', 'I', 'I', 'R'),
  },
  {
    id: 'raci-35',
    name: 'Prepare and review Pilot Evaluation Report',
    assignments: buildAssignments('A', 'C', 'C', 'R', 'I', 'I', 'I', 'I'),
  },
  // Page 6
  {
    id: 'raci-36',
    name: 'Prepare and approve final project acceptance',
    assignments: buildAssignments('R', 'I', 'I', 'C', 'I', 'I', 'A', 'I'),
  },
  {
    id: 'raci-37',
    name: 'Document lessons learned',
    assignments: buildAssignments('A', 'C', 'C', 'C', 'C', 'R', 'I', 'C'),
  },
  {
    id: 'raci-38',
    name: 'Prepare project closure report and archive documentation',
    assignments: buildAssignments('A', 'I', 'I', 'I', 'R', 'I', 'C', 'I'),
  },
];
