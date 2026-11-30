import { Task } from '../types';

/**
 * MASAR - University Career & Employability Hub
 * Official Project Activities Schedule (M1 - M9)
 * Source of Truth: 5-MASAR_Schedule_and_Milestones(1).docx / .pdf
 * Total Official Activities: 39 Tasks
 * Progress starts unrecorded ("Not Updated") until explicitly entered by PM or authorized team member.
 */
export const OFFICIAL_TASKS: Task[] = [
  {
    "id": "T01",
    "wbsId": "1.1",
    "name": "Prepare Project Charter and identify initial stakeholders",
    "description": "Draft the formal Project Charter defining pilot scope, objectives, governance bylaws, and identify initial Ain Shams and MCIT stakeholders.",
    "milestoneId": "M1",
    "milestone": "M1 – Project Initiation, Stakeholders & Partnerships",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Mohamed Diaa"
    ],
    "startDate": "2027-01-01",
    "dueDate": "2027-01-07",
    "dependencies": [],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 45,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Aya Ashraf.",
    "history": []
  },
  {
    "id": "T02",
    "wbsId": "1.2",
    "name": "Review and approve Project Charter",
    "description": "Executive review, steering alignment, and formal charter sign-off by Project Sponsor and Aya Ashraf.",
    "milestoneId": "M1",
    "milestone": "M1 – Project Initiation, Stakeholders & Partnerships",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Project Sponsor"
    ],
    "startDate": "2027-01-08",
    "dueDate": "2027-01-12",
    "dependencies": [
      "T01"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Accepted",
    "progress": null,
    "effortHours": 25,
    "actualHours": 0,
    "isMilestone": true,
    "notes": "Official document status: Accepted. Owner: Project Sponsor; Aya. Depends on: Charter draft.",
    "history": []
  },
  {
    "id": "T03",
    "wbsId": "1.3",
    "name": "Conduct user and market research",
    "description": "Comprehensive user and market research with Ain Shams students, academic departments, and employer benchmark analyses.",
    "milestoneId": "M1",
    "milestone": "M1 – Project Initiation, Stakeholders & Partnerships",
    "assignedTo": "Weaam Abdel Moneim",
    "supportingMembers": [
      "Hagar Saadi"
    ],
    "startDate": "2027-01-08",
    "dueDate": "2027-01-31",
    "dependencies": [
      "T01"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 85,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Weaam Abdel Moneim. Depends on: Project Charter.",
    "history": []
  },
  {
    "id": "T04",
    "wbsId": "1.4",
    "name": "Identify and engage mentors, employers, training and technical providers",
    "description": "Outreach and engagement with corporate employers, industry mentors, certification agencies, and technical solutions providers.",
    "milestoneId": "M1",
    "milestone": "M1 – Project Initiation, Stakeholders & Partnerships",
    "assignedTo": "Mohamed Diaa",
    "supportingMembers": [
      "Aya Ashraf"
    ],
    "startDate": "2027-01-10",
    "dueDate": "2027-02-28",
    "dependencies": [
      "T01",
      "T03"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 90,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Mohamed Diaa. Depends on: Stakeholder list; initial research.",
    "history": []
  },
  {
    "id": "T05",
    "wbsId": "1.5",
    "name": "Prepare project scope and functional requirements baseline",
    "description": "Document comprehensive scope baseline, functional architecture specifications, user stories, and system boundary definitions.",
    "milestoneId": "M1",
    "milestone": "M1 – Project Initiation, Stakeholders & Partnerships",
    "assignedTo": "Mai Rostom",
    "supportingMembers": [
      "Weaam Abdel Moneim"
    ],
    "startDate": "2027-01-13",
    "dueDate": "2027-02-15",
    "dependencies": [
      "T01",
      "T03"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 75,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Mai Rostom. Depends on: Charter; research inputs.",
    "history": []
  },
  {
    "id": "T06",
    "wbsId": "1.6",
    "name": "Review and approve scope and requirements baseline",
    "description": "Executive stage gate review and sign-off on scope baseline and functional requirements document.",
    "milestoneId": "M1",
    "milestone": "M1 – Project Initiation, Stakeholders & Partnerships",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Project Sponsor",
      "Mai Rostom"
    ],
    "startDate": "2027-02-16",
    "dueDate": "2027-02-20",
    "dependencies": [
      "T05"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Accepted",
    "progress": null,
    "effortHours": 30,
    "actualHours": 0,
    "isMilestone": true,
    "notes": "Official document status: Accepted. Owner: Project Sponsor ; Aya. Depends on: Scope and requirements draft.",
    "history": []
  },
  {
    "id": "T07",
    "wbsId": "1.7",
    "name": "Identify, assess and plan responses to project risks",
    "description": "Formulate initial project risk register, assess likelihood and impact rankings, and plan mitigation/contingency protocols.",
    "milestoneId": "M1",
    "milestone": "M1 – Project Initiation, Stakeholders & Partnerships",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Merna Gamil",
      "Mai Rostom"
    ],
    "startDate": "2027-02-15",
    "dueDate": "2027-02-28",
    "dependencies": [
      "T05"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 45,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Aya Ashraf. Depends on: Initial scope and stakeholder inputs.",
    "history": []
  },
  {
    "id": "T08",
    "wbsId": "2.1",
    "name": "Prepare detailed project schedule and budget baseline",
    "description": "Construct detailed resource-loaded schedule, WBS dictionary, cost estimates, and approved EGP 3,000,000 budget baseline.",
    "milestoneId": "M2",
    "milestone": "M2 – Planning & Design",
    "assignedTo": "Hagar Saadi",
    "supportingMembers": [
      "Aya Ashraf"
    ],
    "startDate": "2027-03-01",
    "dueDate": "2027-03-14",
    "dependencies": [
      "T06",
      "T07"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 55,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Hagar Saadi. Depends on: Approved scope; WBS and estimates.",
    "history": []
  },
  {
    "id": "T09",
    "wbsId": "2.2",
    "name": "Review and approve project schedule and budget",
    "description": "Formal joint review and administrative approval of baseline schedule and financial budget.",
    "milestoneId": "M2",
    "milestone": "M2 – Planning & Design",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Mai Rostom"
    ],
    "startDate": "2027-03-15",
    "dueDate": "2027-03-19",
    "dependencies": [
      "T08"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Accepted",
    "progress": null,
    "effortHours": 30,
    "actualHours": 0,
    "isMilestone": true,
    "notes": "Official document status: Accepted. Owner: Aya , Mai. Depends on: Schedule and budget draft.",
    "history": []
  },
  {
    "id": "T10",
    "wbsId": "2.3",
    "name": "Prepare UI/UX design and student user journeys",
    "description": "Create high-fidelity Figma component library, wireframes, student experience journeys, and recruiter interface designs.",
    "milestoneId": "M2",
    "milestone": "M2 – Planning & Design",
    "assignedTo": "Mai Rostom",
    "supportingMembers": [
      "Weaam Abdel Moneim"
    ],
    "startDate": "2027-03-01",
    "dueDate": "2027-03-19",
    "dependencies": [
      "T06"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 75,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Mai Rostom. Depends on: Approved requirements.",
    "history": []
  },
  {
    "id": "T11",
    "wbsId": "2.4",
    "name": "Prepare security, privacy and access-control requirements",
    "description": "Define cybersecurity threat models, Egyptian PDPL compliance benchmarks, role-based access control, and data protection schemas.",
    "milestoneId": "M2",
    "milestone": "M2 – Planning & Design",
    "assignedTo": "Merna Gamil",
    "supportingMembers": [
      "Mai Rostom"
    ],
    "startDate": "2027-03-01",
    "dueDate": "2027-03-14",
    "dependencies": [
      "T06"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 60,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Merna Gamil. Depends on: Functional requirements and data needs.",
    "history": []
  },
  {
    "id": "T12",
    "wbsId": "2.5",
    "name": "Review and approve UI/UX and system design",
    "description": "Formal design review and sign-off on system architecture, user interface journeys, and technical specifications.",
    "milestoneId": "M2",
    "milestone": "M2 – Planning & Design",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Mai Rostom"
    ],
    "startDate": "2027-03-22",
    "dueDate": "2027-03-26",
    "dependencies": [
      "T10",
      "T11"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Accepted",
    "progress": null,
    "effortHours": 25,
    "actualHours": 0,
    "isMilestone": true,
    "notes": "Official document status: Accepted. Owner: Aya , Mai. Depends on: UI/UX and architecture draft.",
    "history": []
  },
  {
    "id": "T13",
    "wbsId": "2.6",
    "name": "Negotiate and finalize priority partner agreements",
    "description": "Execute corporate partner agreements, recruiter terms, and training provider memoranda of understanding.",
    "milestoneId": "M2",
    "milestone": "M2 – Planning & Design",
    "assignedTo": "Mohamed Diaa",
    "supportingMembers": [
      "Aya Ashraf"
    ],
    "startDate": "2027-03-01",
    "dueDate": "2027-03-31",
    "dependencies": [
      "T04"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 70,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Mohamed Diaa. Depends on: Partner discussions and requirements.",
    "history": []
  },
  {
    "id": "T14",
    "wbsId": "2.7",
    "name": "Select cloud/software services and prepare procurement",
    "description": "Technical evaluation of cloud vendors, SLA benchmarks, licensing requirements, and procurement package preparation.",
    "milestoneId": "M2",
    "milestone": "M2 – Planning & Design",
    "assignedTo": "Weaam Abdel Moneim",
    "supportingMembers": [
      "Mai Rostom"
    ],
    "startDate": "2027-03-20",
    "dueDate": "2027-03-31",
    "dependencies": [
      "T11",
      "T12"
    ],
    "priority": "Medium",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 50,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Weaam Abdel Moneim. Depends on: Technical requirements and selection.",
    "history": []
  },
  {
    "id": "T15",
    "wbsId": "3.1",
    "name": "Develop front-end components",
    "description": "Engineer responsive React web UI components, portal navigation, dashboard widgets, and user interaction states.",
    "milestoneId": "M3",
    "milestone": "M3 – Platform Development",
    "assignedTo": "Merna Gamil",
    "supportingMembers": [
      "Mai Rostom"
    ],
    "startDate": "2027-04-01",
    "dueDate": "2027-04-30",
    "dependencies": [
      "T12",
      "T14"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 95,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Merna Gamil. Depends on: Approved UI/UX; development environment.",
    "history": []
  },
  {
    "id": "T16",
    "wbsId": "3.2",
    "name": "Develop back-end and database components",
    "description": "Develop PostgreSQL relational schemas, RESTful microservices, business logic controllers, and database indexing.",
    "milestoneId": "M3",
    "milestone": "M3 – Platform Development",
    "assignedTo": "Weaam Abdel Moneim",
    "supportingMembers": [
      "Mai Rostom"
    ],
    "startDate": "2027-04-01",
    "dueDate": "2027-05-31",
    "dependencies": [
      "T12",
      "T14"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 120,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Weaam Abdel Moneim. Depends on: Approved requirements; environment.",
    "history": []
  },
  {
    "id": "T17",
    "wbsId": "3.3",
    "name": "Develop student profiles and career-readiness modules",
    "description": "Build student profile builder, digital CV generator, skill tagging taxonomy, and competency assessment tracks.",
    "milestoneId": "M3",
    "milestone": "M3 – Platform Development",
    "assignedTo": "Mai Rostom",
    "supportingMembers": [
      "Weaam Abdel Moneim"
    ],
    "startDate": "2027-04-15",
    "dueDate": "2027-06-30",
    "dependencies": [
      "T15",
      "T16"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 105,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Mai Rostom. Depends on: Requirements; front-end/back-end components.",
    "history": []
  },
  {
    "id": "T18",
    "wbsId": "3.4",
    "name": "Develop jobs, internships, courses and career-support modules",
    "description": "Implement job/internship portal, employer candidate filtering, course catalog integration, and advisor appointment workflows.",
    "milestoneId": "M3",
    "milestone": "M3 – Platform Development",
    "assignedTo": "Mohamed Diaa",
    "supportingMembers": [
      "Mai Rostom"
    ],
    "startDate": "2027-05-01",
    "dueDate": "2027-07-15",
    "dependencies": [
      "T13",
      "T16"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 95,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Mohamed Diaa. Depends on: Requirements; partner information.",
    "history": []
  },
  {
    "id": "T19",
    "wbsId": "3.5",
    "name": "Implement authentication, access control and data protection",
    "description": "Configure secure token authentication, role-based authorization guards, audit trail logging, and encryption at rest.",
    "milestoneId": "M3",
    "milestone": "M3 – Platform Development",
    "assignedTo": "Hagar Saadi",
    "supportingMembers": [
      "Merna Gamil"
    ],
    "startDate": "2027-05-01",
    "dueDate": "2027-06-30",
    "dependencies": [
      "T11",
      "T16"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 85,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Hagar Saadi. Depends on: Security requirements; back-end/database.",
    "history": []
  },
  {
    "id": "T20",
    "wbsId": "3.6",
    "name": "Review and approve core development deliverables",
    "description": "Comprehensive code review, security static analysis, sprint acceptance, and milestone 3 deliverables sign-off.",
    "milestoneId": "M3",
    "milestone": "M3 – Platform Development",
    "assignedTo": "Hagar Saadi",
    "supportingMembers": [
      "Aya Ashraf"
    ],
    "startDate": "2027-07-16",
    "dueDate": "2027-07-31",
    "dependencies": [
      "T17",
      "T18",
      "T19"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Accepted",
    "progress": null,
    "effortHours": 35,
    "actualHours": 0,
    "isMilestone": true,
    "notes": "Official document status: Accepted. Owner: Hagar , Aya. Depends on: Core modules completed.",
    "history": []
  },
  {
    "id": "T21",
    "wbsId": "4.1",
    "name": "Integrate front-end, back-end, database and platform modules",
    "description": "Unify client and server interfaces, verify end-to-end data pipelines, optimize payload caching, and conduct integration smoke tests.",
    "milestoneId": "M4",
    "milestone": "M4 – Integration & Partner Activation",
    "assignedTo": "Mai Rostom",
    "supportingMembers": [
      "Weaam Abdel Moneim",
      "Merna Gamil"
    ],
    "startDate": "2027-08-01",
    "dueDate": "2027-08-31",
    "dependencies": [
      "T20"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 85,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Mai Rostom. Depends on: Accepted development components.",
    "history": []
  },
  {
    "id": "T22",
    "wbsId": "4.2",
    "name": "Configure cloud deployment and hosting environment",
    "description": "Configure production Kubernetes clusters, Egyptian datacenter VPC, SSL certificates, load balancers, and monitoring agents.",
    "milestoneId": "M4",
    "milestone": "M4 – Integration & Partner Activation",
    "assignedTo": "Merna Gamil",
    "supportingMembers": [
      "Mai Rostom"
    ],
    "startDate": "2027-08-10",
    "dueDate": "2027-08-31",
    "dependencies": [
      "T14",
      "T21"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 70,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Merna Gamil. Depends on: Cloud/software procurement; integrated build.",
    "history": []
  },
  {
    "id": "T23",
    "wbsId": "4.3",
    "name": "Verify partner information and activate employer/provider/mentor accounts",
    "description": "Onboard anchor corporate partners, verify company profiles, activate mentor privileges, and publish initial internship positions.",
    "milestoneId": "M4",
    "milestone": "M4 – Integration & Partner Activation",
    "assignedTo": "Mohamed Diaa",
    "supportingMembers": [
      "Aya Ashraf"
    ],
    "startDate": "2027-08-01",
    "dueDate": "2027-09-30",
    "dependencies": [
      "T13",
      "T21"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 80,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Mohamed Diaa. Depends on: Partner agreements; platform account modules.",
    "history": []
  },
  {
    "id": "T24",
    "wbsId": "4.4",
    "name": "Review and approve integrated platform build",
    "description": "Formal integration sign-off, build stability certification, and executive authorization to enter system testing.",
    "milestoneId": "M4",
    "milestone": "M4 – Integration & Partner Activation",
    "assignedTo": "Mai Rostom",
    "supportingMembers": [
      "Aya Ashraf"
    ],
    "startDate": "2027-09-20",
    "dueDate": "2027-09-30",
    "dependencies": [
      "T21",
      "T22",
      "T23"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Accepted",
    "progress": null,
    "effortHours": 30,
    "actualHours": 0,
    "isMilestone": true,
    "notes": "Official document status: Accepted. Owner: Mai, Aya. Depends on: Integration and deployment completed.",
    "history": []
  },
  {
    "id": "T25",
    "wbsId": "5.1",
    "name": "Perform functional testing and resolve defects",
    "description": "Execute end-to-end regression suites, functional scenario validation, defect logging, and developer triage verification.",
    "milestoneId": "M5",
    "milestone": "M5 – Testing & Pilot Preparation",
    "assignedTo": "Hagar Saadi",
    "supportingMembers": [
      "Mai Rostom"
    ],
    "startDate": "2027-10-01",
    "dueDate": "2027-10-14",
    "dependencies": [
      "T24"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 75,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Hagar Saadi. Depends on: Integrated platform build.",
    "history": []
  },
  {
    "id": "T26",
    "wbsId": "5.2",
    "name": "Perform cybersecurity and privacy validation",
    "description": "Perform vulnerability scans, penetration testing remediations, data privacy audits, and role permission boundary checks.",
    "milestoneId": "M5",
    "milestone": "M5 – Testing & Pilot Preparation",
    "assignedTo": "Weaam Abdel Moneim",
    "supportingMembers": [
      "Merna Gamil"
    ],
    "startDate": "2027-10-01",
    "dueDate": "2027-10-14",
    "dependencies": [
      "T24"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 65,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Weaam Abdel Moneim. Depends on: Security controls; integrated build.",
    "history": []
  },
  {
    "id": "T27",
    "wbsId": "5.3",
    "name": "Perform usability, accessibility and performance testing",
    "description": "Conduct WCAG 2.1 accessibility assessments, campus network latency simulations, and concurrent load stress tests.",
    "milestoneId": "M5",
    "milestone": "M5 – Testing & Pilot Preparation",
    "assignedTo": "Hagar Saadi",
    "supportingMembers": [
      "Mai Rostom"
    ],
    "startDate": "2027-10-08",
    "dueDate": "2027-10-18",
    "dependencies": [
      "T24"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 60,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Hagar Saadi. Depends on: Integrated platform build.",
    "history": []
  },
  {
    "id": "T28",
    "wbsId": "5.4",
    "name": "Conduct User Acceptance Testing (UAT)",
    "description": "Execute student cohort and university faculty pilot trials, gather acceptance scorecards, and document sign-offs.",
    "milestoneId": "M5",
    "milestone": "M5 – Testing & Pilot Preparation",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Hagar Saadi"
    ],
    "startDate": "2027-10-19",
    "dueDate": "2027-10-23",
    "dependencies": [
      "T25",
      "T26",
      "T27"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 50,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Aya Ashraf. Depends on: Functional, security and usability test results.",
    "history": []
  },
  {
    "id": "T29",
    "wbsId": "5.5",
    "name": "Resolve critical defects and approve final deployment readiness",
    "description": "Ensure 100% resolution of priority blockers, conduct deployment dry runs, and secure final pilot readiness approval.",
    "milestoneId": "M5",
    "milestone": "M5 – Testing & Pilot Preparation",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Project Sponsor"
    ],
    "startDate": "2027-10-24",
    "dueDate": "2027-10-27",
    "dependencies": [
      "T28"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 35,
    "actualHours": 0,
    "isMilestone": true,
    "notes": "Official document status: Complete. Owner: Project Sponsor , Aya. Depends on: Completed testing and UAT.",
    "history": []
  },
  {
    "id": "T30",
    "wbsId": "5.6",
    "name": "Prepare training materials and onboard pilot users",
    "description": "Prepare user guides, advisor training manuals, video tutorials, and facilitate early onboarding of Ain Shams student cohort.",
    "milestoneId": "M5",
    "milestone": "M5 – Testing & Pilot Preparation",
    "assignedTo": "Weaam Abdel Moneim",
    "supportingMembers": [
      "Mohamed Diaa"
    ],
    "startDate": "2027-10-15",
    "dueDate": "2027-10-31",
    "dependencies": [
      "T24",
      "T29"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 70,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Weaam Abdel Moneim. Depends on: Stable platform; user journeys and partner accounts.",
    "history": []
  },
  {
    "id": "T31",
    "wbsId": "6.1",
    "name": "Launch MASAR pilot at Ain Shams University",
    "description": "Official platform cutover and pilot go-live launch ceremony with Ain Shams University leadership and MCIT sponsors.",
    "milestoneId": "M6",
    "milestone": "M6 – MASAR Pilot Launch",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Mai Rostom",
      "Merna Gamil",
      "Hagar Saadi",
      "Weaam Abdel Moneim",
      "Mohamed Diaa"
    ],
    "startDate": "2027-11-01",
    "dueDate": "2027-11-01",
    "dependencies": [
      "T29",
      "T30"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Accepted",
    "progress": null,
    "effortHours": 40,
    "actualHours": 0,
    "isMilestone": true,
    "notes": "Official document status: Accepted. Owner: Aya Ashraf / Team. Depends on: Deployment readiness approval; onboarding.",
    "history": []
  },
  {
    "id": "T32",
    "wbsId": "7.1",
    "name": "Operate pilot and monitor student engagement and journey completion",
    "description": "Conduct continuous operational support, performance telemetry tracking, student journey completion analytics, and uptime management.",
    "milestoneId": "M7",
    "milestone": "M7 – Pilot Monitoring & Operation",
    "assignedTo": "Mai Rostom",
    "supportingMembers": [
      "Merna Gamil"
    ],
    "startDate": "2027-11-01",
    "dueDate": "2027-12-15",
    "dependencies": [
      "T31"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 90,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Mai Rostom. Depends on: Pilot launch.",
    "history": []
  },
  {
    "id": "T33",
    "wbsId": "7.2",
    "name": "Coordinate partner services and resolve pilot operational issues",
    "description": "Provide operational coordination with employers, facilitate interview referrals, resolve employer inquiries, and triage tickets.",
    "milestoneId": "M7",
    "milestone": "M7 – Pilot Monitoring & Operation",
    "assignedTo": "Mohamed Diaa",
    "supportingMembers": [
      "Aya Ashraf"
    ],
    "startDate": "2027-11-01",
    "dueDate": "2027-12-15",
    "dependencies": [
      "T23",
      "T31"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 85,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Mohamed Diaa. Depends on: Activated partner accounts; pilot launch.",
    "history": []
  },
  {
    "id": "T34",
    "wbsId": "7.3",
    "name": "Collect student feedback and measure pilot outcomes",
    "description": "Distribute structured surveys to pilot student cohorts, measure employability skill improvement, and compile satisfaction ratings.",
    "milestoneId": "M7",
    "milestone": "M7 – Pilot Monitoring & Operation",
    "assignedTo": "Hagar Saadi",
    "supportingMembers": [
      "Weaam Abdel Moneim"
    ],
    "startDate": "2027-11-16",
    "dueDate": "2027-12-15",
    "dependencies": [
      "T31",
      "T32"
    ],
    "priority": "Medium",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 65,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Hagar Saadi. Depends on: Pilot operation and user participation.",
    "history": []
  },
  {
    "id": "T35",
    "wbsId": "8.1",
    "name": "Prepare and review Pilot Evaluation Report",
    "description": "Compile quantitative pilot outcomes, placement metrics, student engagement rates, and draft comprehensive evaluation report.",
    "milestoneId": "M8",
    "milestone": "M8 – Pilot Evaluation",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Weaam Abdel Moneim"
    ],
    "startDate": "2027-12-16",
    "dueDate": "2027-12-20",
    "dependencies": [
      "T34"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 50,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: Aya Ashraf. Depends on: Pilot metrics and feedback.",
    "history": []
  },
  {
    "id": "T36",
    "wbsId": "8.2",
    "name": "Approve pilot evaluation findings",
    "description": "Present findings to Project Sponsor and university steering committee, secure formal evaluation sign-off and expansion recommendations.",
    "milestoneId": "M8",
    "milestone": "M8 – Pilot Evaluation",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Project Sponsor"
    ],
    "startDate": "2027-12-21",
    "dueDate": "2027-12-23",
    "dependencies": [
      "T35"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Accepted",
    "progress": null,
    "effortHours": 25,
    "actualHours": 0,
    "isMilestone": true,
    "notes": "Official document status: Accepted. Owner: Project Sponsor ; Aya. Depends on: Evaluation report draft.",
    "history": []
  },
  {
    "id": "T37",
    "wbsId": "9.1",
    "name": "Prepare and approve final project acceptance",
    "description": "Final acceptance audit of deliverables against project specifications and formal contractual acceptance sign-off.",
    "milestoneId": "M9",
    "milestone": "M9 – Project Closure",
    "assignedTo": "Merna Gamil",
    "supportingMembers": [
      "Aya Ashraf"
    ],
    "startDate": "2027-12-24",
    "dueDate": "2027-12-27",
    "dependencies": [
      "T36"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 35,
    "actualHours": 0,
    "isMilestone": true,
    "notes": "Official document status: Complete. Owner: Merna Gamil. Depends on: Pilot evaluation and completed deliverables.",
    "history": []
  },
  {
    "id": "T38",
    "wbsId": "9.2",
    "name": "Document lessons learned",
    "description": "Conduct all-hands project retrospective, document lessons learned across governance, development, and campus pilot operations.",
    "milestoneId": "M9",
    "milestone": "M9 – Project Closure",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Mai Rostom",
      "Merna Gamil",
      "Hagar Saadi",
      "Weaam Abdel Moneim",
      "Mohamed Diaa"
    ],
    "startDate": "2027-12-24",
    "dueDate": "2027-12-28",
    "dependencies": [
      "T36"
    ],
    "priority": "High",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 40,
    "actualHours": 0,
    "isMilestone": false,
    "notes": "Official document status: Complete. Owner: All team. Depends on: Pilot findings and project records.",
    "history": []
  },
  {
    "id": "T39",
    "wbsId": "9.3",
    "name": "Prepare project closure report and archive documentation",
    "description": "Prepare executive project closure report, reconcile all budgets and vendor contracts, and archive documentation repository.",
    "milestoneId": "M9",
    "milestone": "M9 – Project Closure",
    "assignedTo": "Aya Ashraf",
    "supportingMembers": [
      "Mai Rostom",
      "Mohamed Diaa"
    ],
    "startDate": "2027-12-29",
    "dueDate": "2027-12-31",
    "dependencies": [
      "T37",
      "T38"
    ],
    "priority": "Critical",
    "status": "Not Updated",
    "documentStatus": "Complete",
    "progress": null,
    "effortHours": 45,
    "actualHours": 0,
    "isMilestone": true,
    "notes": "Official document status: Complete. Owner: Aya Ashraf. Depends on: Final acceptance; lessons learned.",
    "history": []
  }
];
