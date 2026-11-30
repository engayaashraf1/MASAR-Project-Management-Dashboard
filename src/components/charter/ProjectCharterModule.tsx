import React from 'react';
import { FileText, Download, Printer } from 'lucide-react';

interface CharterControlRow {
  label: string;
  value: string;
}

interface CharterDefinitionRow {
  element: string;
  description?: string;
  bullets?: Array<{
    lead?: string;
    text: string;
  }>;
}

interface SmartCheckRow {
  criterion: string;
  application: string;
}

const DOCUMENT_CONTROL_ROWS: CharterControlRow[] = [
  { label: 'Document owner', value: 'Project Manager / Team Lead' },
  { label: 'Project', value: 'MASAR – University Career & Employability Hub' },
  { label: 'Pilot location', value: 'Ain Shams University (proposed initial pilot)' },
  {
    label: 'Planning period',
    value: '01 January 2027 – 31 December 2027 (12-month charter baseline)',
  },
  {
    label: 'Version / status',
    value: 'Version 1.0 – Draft for stakeholder review; not yet approved',
  },
  { label: 'Prepared on', value: '05 November 2026' },
];

const PROJECT_SUMMARY_TEXT =
  'MASAR is a proposed digital University Career & Employability Hub that supports university students in moving from academic study toward employment. The platform brings together career exploration, skills-gap identification, personalized development planning, and access to relevant training and employment opportunities.';

const PROJECT_DEFINITION_PAGE_1: CharterDefinitionRow[] = [
  {
    element: 'Project Title',
    description: 'MASAR – University Career & Employability Hub',
  },
  {
    element: 'Problem / Opportunity',
    description:
      'University students often struggle to keep up with the changing job market and identify where to start, what skills to develop, and which courses to take to prepare for their future careers.',
  },
  {
    element: 'Target Users / Beneficiaries',
    description:
      'Primary users are third- and fourth-year university students across Egypt, initially piloting at Ain Shams University with a focus on Computer Science and Computer Engineering students, while universities, employers, and external training providers are secondary beneficiaries.',
  },
  {
    element: 'Project Purpose',
    description:
      'To provide students with a structured digital pathway from their current academic and skills profile to a target career, helping them understand required competencies, plan their development, and discover relevant career opportunities.',
  },
  {
    element: 'SMART Objective',
    description:
      'Design, develop, test, and pilot MASAR at Ain Shams University between 01 January and 31 December 2027. The proposed pilot targets 200 student registrations, with 60–70 students completing the core journey: profile creation, career selection, skills-gap assessment, and personalized development planning.',
  },
  {
    element: 'Proposed Solution',
    description:
      'A digital platform with student profiles; career guidance; skills-gap analysis; personalized development plans; recommendations for courses from external providers; internship and job listings; CV assistance; interview preparation; mentorship support; and separate student, employer, and training-provider accounts.',
  },
];

const PROJECT_DEFINITION_PAGE_2: CharterDefinitionRow[] = [
  {
    element: 'Expected Benefits',
    bullets: [
      {
        lead: 'For students:',
        text: 'clearer career direction, awareness of skill gaps, structured development recommendations, and improved access to career services and opportunities.',
      },
      {
        lead: 'For universities:',
        text: 'additional employability support and potential insight into student development needs.',
      },
      {
        lead: 'For employers and training providers:',
        text: 'a potential channel to reach relevant students and communicate opportunities.',
      },
    ],
  },
  {
    element: 'Success Criteria',
    bullets: [
      { text: 'Deliver all approved project deliverables within the planned project duration.' },
      { text: 'Achieve the proposed target of 200 student registrations during the pilot.' },
      { text: 'Aim for 60–70 students to complete the core career-readiness journey.' },
      { text: 'Obtain formal acceptance of all completed project deliverables.' },
      { text: "Collect and analyze pilot-user feedback to evaluate the project's usefulness." },
    ],
  },
  {
    element: 'Constraints / Assumptions',
    bullets: [
      {
        text: 'The project is planned for 12 months. The preliminary budget estimate is EGP 3,000,000 and requires detailed validation.',
      },
      { text: 'Access to students and university resources may require permission.' },
      {
        text: 'External courses, internships, jobs, mentorship, and institutional participation depend on partner availability and formal arrangements.',
      },
      {
        text: 'Technical feasibility, AI-service availability, data protection, and team capacity must be assessed during planning.',
      },
    ],
  },
];

const SMART_OBJECTIVE_CHECK_ROWS: SmartCheckRow[] = [
  {
    criterion: 'Specific',
    application:
      'Develop and pilot an integrated digital career-readiness platform at Ain Shams University.',
  },
  {
    criterion: 'Measurable',
    application:
      '200 registrations; 60–70 completed core journeys; approved requirements tested and documented.',
  },
  {
    criterion: 'Achievable',
    application:
      'The proposed targets are considered achievable through a phased implementation approach, a dedicated project team, and the availability of the required technical resources and pilot users.',
  },
  {
    criterion: 'Relevant',
    application:
      'Addresses the transition from university education to labor-market expectations and employability.',
  },
  {
    criterion: 'Time-bound',
    application: '01 January 2027 to 31 December 2027 (12 months).',
  },
];

const CharterHeaderLogos: React.FC = () => (
  <div className="flex flex-wrap items-center justify-between gap-4 pb-5">
    <img
      src="/assets/charter/masar-logo.jpg"
      alt="MASAR – From Education to Employment"
      className="h-12 sm:h-14 w-auto object-contain"
    />
    <img
      src="/assets/charter/mcit-logo.png"
      alt="Ministry of Communications and Information Technology (MCIT)"
      className="h-14 sm:h-16 w-auto object-contain"
    />
  </div>
);

const CharterDefinitionRows: React.FC<{ rows: CharterDefinitionRow[] }> = ({ rows }) => (
  <>
    {rows.map((row) => (
      <tr key={row.element} className="border-b border-[#AEB9C4] last:border-b-0">
        <td className="w-[28%] bg-[#EEF2F5] border-r border-[#AEB9C4] px-3.5 py-3 font-bold text-[#1E293B] align-middle text-[13.5px] sm:text-[14.5px] leading-snug">
          {row.element}
        </td>
        <td className="w-[72%] bg-white px-4 py-3 text-[#1E293B] align-top text-[13.5px] sm:text-[14.5px] leading-relaxed">
          {row.description && <p>{row.description}</p>}
          {row.bullets && (
            <ul className="list-disc pl-5 space-y-1.5">
              {row.bullets.map((bullet, idx) => (
                <li key={idx}>
                  {bullet.lead ? (
                    <>
                      <span className="font-semibold">{bullet.lead}</span> {bullet.text}
                    </>
                  ) : (
                    bullet.text
                  )}
                </li>
              ))}
            </ul>
          )}
        </td>
      </tr>
    ))}
  </>
);

export const ProjectCharterModule: React.FC = () => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Dashboard Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E2E8F0] p-4 lg:p-5 rounded-2xl shadow-sm print:hidden">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold text-[#102653] tracking-tight flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#D99A24]" />
              Project Charter
            </h2>
            <span className="text-xs bg-[#EAF0F7] text-[#102653] font-mono font-semibold px-2.5 py-0.5 rounded-full border border-[#CBD5E1]">
              Official Baseline • EGP 3,000,000
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F4F6F9] hover:bg-[#EAF0F7] border border-[#CBD5E1] text-xs font-semibold text-[#243247] transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#64748B]" />
            <span>Print View</span>
          </button>

          <a
            href="/assets/aistudio/1-MASAR_Project_Charter_3afbefad.pdf"
            download="MASAR_Project_Charter.pdf"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D99A24] hover:bg-[#C2861B] text-white text-xs font-bold shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download Project Charter</span>
          </a>
        </div>
      </div>

      {/* Formal Multi-Page Document Container */}
      <div className="space-y-8 print:space-y-0">
        {/* PAGE 1 */}
        <article className="max-w-[900px] mx-auto bg-white text-[#1E293B] font-serif rounded-xl shadow-2xl border border-slate-300/90 px-5 sm:px-12 py-8 sm:py-11 print:shadow-none print:border-0 print:rounded-none print:break-after-page">
          <CharterHeaderLogos />

          {/* Main Charter Title */}
          <h1 className="text-center text-2xl sm:text-[26px] font-bold tracking-[0.06em] text-[#5D6D7E] uppercase mt-1 mb-6">
            PROJECT CHARTER
          </h1>

          {/* Document Control Table */}
          <div className="overflow-x-auto mb-7">
            <table className="w-full border-collapse border border-[#AEB9C4] text-left">
              <thead>
                <tr className="bg-[#12364C] text-white">
                  <th className="w-[38%] px-3.5 py-2.5 text-[14px] font-bold border-r border-[#2C536A]">
                    Document control
                  </th>
                  <th className="w-[62%] px-3.5 py-2.5 text-[14px] font-bold">
                    Details
                  </th>
                </tr>
              </thead>
              <tbody>
                {DOCUMENT_CONTROL_ROWS.map((row) => (
                  <tr
                    key={row.label}
                    className="border-t border-[#AEB9C4] odd:bg-white even:bg-[#F8FAFC]"
                  >
                    <td className="px-3.5 py-2 font-semibold text-[13.5px] sm:text-[14.5px] border-r border-[#AEB9C4] text-[#1E293B]">
                      {row.label}
                    </td>
                    <td className="px-3.5 py-2 text-[13.5px] sm:text-[14.5px] text-[#1E293B]">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 1. PROJECT SUMMARY */}
          <section className="mb-6">
            <h2 className="text-[16px] sm:text-[17px] font-bold text-[#163A52] uppercase tracking-wide mb-2.5">
              1. PROJECT SUMMARY
            </h2>
            <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#1E293B]">
              {PROJECT_SUMMARY_TEXT}
            </p>
          </section>

          {/* 2. PROJECT DEFINITION (Part 1) */}
          <section>
            <h2 className="text-[16px] sm:text-[17px] font-bold text-[#163A52] uppercase tracking-wide mb-2.5">
              2. PROJECT DEFINITION
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-[#AEB9C4] text-left">
                <thead>
                  <tr className="bg-[#12364C] text-white">
                    <th className="w-[28%] px-3.5 py-2.5 text-[14px] font-bold border-r border-[#2C536A]">
                      Charter Element
                    </th>
                    <th className="w-[72%] px-4 py-2.5 text-[14px] font-bold">
                      Project Description
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <CharterDefinitionRows rows={PROJECT_DEFINITION_PAGE_1} />
                </tbody>
              </table>
            </div>
          </section>

          {/* Page 1 Footer */}
          <footer className="mt-8 pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs text-[#64748B]">
            <span className="invisible sm:visible">Page 1 of 2</span>
            <span className="font-medium">MASAR Project Charter</span>
            <span className="invisible sm:visible font-mono">v1.0</span>
          </footer>
        </article>

        {/* PAGE 2 */}
        <article className="max-w-[900px] mx-auto bg-white text-[#1E293B] font-serif rounded-xl shadow-2xl border border-slate-300/90 px-5 sm:px-12 py-8 sm:py-11 print:shadow-none print:border-0 print:rounded-none">
          <CharterHeaderLogos />

          {/* 2. PROJECT DEFINITION (Continuation) */}
          <section className="mb-7 mt-2">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-[#AEB9C4] text-left">
                <tbody>
                  <CharterDefinitionRows rows={PROJECT_DEFINITION_PAGE_2} />
                </tbody>
              </table>
            </div>
          </section>

          {/* 3. SMART OBJECTIVE CHECK */}
          <section>
            <h2 className="text-[16px] sm:text-[17px] font-bold text-[#163A52] uppercase tracking-wide mb-2.5">
              3. SMART OBJECTIVE CHECK
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-[#AEB9C4] text-left">
                <thead>
                  <tr className="bg-[#12364C] text-white">
                    <th className="w-[36%] px-3.5 py-2.5 text-[14px] font-bold border-r border-[#2C536A]">
                      SMART Criterion
                    </th>
                    <th className="w-[64%] px-4 py-2.5 text-[14px] font-bold">
                      Application to MASAR
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {SMART_OBJECTIVE_CHECK_ROWS.map((row) => (
                    <tr
                      key={row.criterion}
                      className="border-t border-[#AEB9C4]"
                    >
                      <td className="w-[36%] bg-[#EEF2F5] border-r border-[#AEB9C4] px-3.5 py-3 font-bold text-[#1E293B] align-middle text-[13.5px] sm:text-[14.5px]">
                        {row.criterion}
                      </td>
                      <td className="w-[64%] bg-white px-4 py-3 text-[#1E293B] align-top text-[13.5px] sm:text-[14.5px] leading-relaxed">
                        {row.application}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Page 2 Footer */}
          <footer className="mt-10 pt-4 border-t border-slate-200/80 flex items-center justify-between text-xs text-[#64748B]">
            <span className="invisible sm:visible">Page 2 of 2</span>
            <span className="font-medium">MASAR Project Charter</span>
            <span className="invisible sm:visible font-mono">v1.0</span>
          </footer>
        </article>
      </div>
    </div>
  );
};
