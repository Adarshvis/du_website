/**
 * Built-in DU - NAAC page (/about-du/du-naac):
 * Cycle 2 A++ (CGPA 3.55) Accreditation showcase, framed certificate, and organised repository
 * of IQAC, SSR, AQAR, Student Satisfaction Surveys, and Curriculum Feedback reports.
 */
import React from 'react'
import { A } from './lib'
import { Icon } from './DuIcons'
import { ExtIcon } from './ExtIcon'

const SIDE_LINKS = [
  { label: 'About DU: Overview', url: '/about-du' },
  { label: 'Vision and Mission', url: '/about-du/mission-vision' },
  { label: 'DU - NAAC', url: '/about-du/du-naac' },
  { label: 'Internal Quality Assurance Cell (IQAC)', url: '/internal-quality-assurance-cell-iqac' },
  { label: 'DU-NIRF', url: '/du-nirf' },
  { label: 'DU-QS', url: '/du-qs' },
  { label: 'DU-THE', url: '/du-the' },
  { label: 'DU Ranking', url: '/du-ranking' },
  { label: 'Institutional Development Plan', url: '/institutional-development-plan' },
  { label: 'Strategic Plan 2024–2047', url: '/strategic-plan-2024-2047' },
  { label: 'Annual Reports', url: '/annual-reports' },
]

type DocLink = { label: string; url: string }
type DocGroup = { id: string; title: string; badge?: string; open?: boolean; items: DocLink[] }

const DOC_GROUPS: DocGroup[] = [
  {
    id: 'ssr-supporting',
    title: 'NAAC SSR — Supporting Documents',
    badge: '6 links',
    open: true,
    items: [
      {
        label: 'Re-DVV: 4.4.1 — Expenditure on maintenance of physical & academic support facilities (excl. salary)',
        url: 'https://www.du.ac.in/uploads/Combine%20file%20for%204.4.1%20-%20Final.pdf',
      },
      {
        label: 'Re-DVV: 5.1.1 — Percentage of students benefited by scholarships and freeships',
        url: 'https://naac.du.ac.in/ssr/5.1.1-SupportingDocument.pdf',
      },
      {
        label: 'Re-DVV: 5.2.1 — Percentage of placement of outgoing students',
        url: 'https://www.du.ac.in/uploads/5.2.1%20-%20supporting%20Document.pdf',
      },
      {
        label: 'Re-DVV: 5.2.2 — Percentage of graduated students progressing to higher education',
        url: 'https://www.du.ac.in/uploads/5.2.2%20-%20Supporting%20Document.pdf',
      },
      {
        label: 'NAAC SSR — Supporting Documents (2nd Cycle of Accreditation)',
        url: 'http://naac.du.ac.in/ssr',
      },
      {
        label: 'NAAC SSR — Supporting Documents (1st Cycle of Accreditation)',
        url: 'http://naac.du.ac.in/ssr2013-17',
      },
    ],
  },
  {
    id: 'ssr-reports',
    title: 'Self Study Reports (SSR & SSR PLUS)',
    badge: '3 PDFs',
    open: true,
    items: [
      {
        label: 'Self Study Report submitted to NAAC — 2nd Cycle of Accreditation',
        url: 'https://www.du.ac.in/uploads/new-web/28082024_SSR.pdf',
      },
      {
        label: 'Self Study Report submitted to NAAC — 1st Cycle of Accreditation',
        url: 'https://www.du.ac.in/uploads/DLUNGN100918.pdf',
      },
      {
        label: 'Self Study Report (SSR) PLUS',
        url: 'https://www.du.ac.in/uploads/SSR-Plus-1.pdf',
      },
    ],
  },
  {
    id: 'aqar-2024',
    title: 'NAAC AQAR — Supporting Documents (2024)',
    badge: '3 PDFs',
    items: [
      { label: '3.1.2 Seed Money', url: 'https://www.du.ac.in/uploads/new-web/3.1.2-Seed-Money.pdf' },
      { label: '3.2.1, 3.2.2 and 3.2.3 — Project Letters', url: 'https://www.du.ac.in/uploads/new-web/3.2.1-3.2.2-3.2.3-Project-letters.pdf' },
      { label: '3.5.2 Consultancy Letters', url: 'https://www.du.ac.in/uploads/new-web/3.5.2-Consultancy-Letters.pdf' },
    ],
  },
  {
    id: 'sss',
    title: 'Student Satisfaction Survey',
    badge: '3 reports',
    items: [
      { label: 'Student Satisfaction Survey 2023–24', url: 'https://www.du.ac.in/uploads/24012025_Students-Survey-Report-2023-24.pdf' },
      { label: 'Student Satisfaction Survey 2022–23', url: 'https://www.du.ac.in/uploads/new-web/17022024_Students-Survey-2022-23.pdf' },
      { label: 'Student Satisfaction Survey 2020–21', url: 'https://www.du.ac.in/uploads/new-web/17022024_Student-Survey-Report-2021.pdf' },
    ],
  },
  {
    id: 'feedback-2022',
    title: 'Curriculum Feedback & Action Taken Reports (2022–23)',
    badge: '5 reports',
    items: [
      {
        label: 'Action Taken Report on Feedback Received on Curriculum (2022–23)',
        url: 'https://www.du.ac.in/uploads/new-web/02042024_Action-Taken-Report-2022-23.pdf',
      },
      {
        label: 'Alumni Feedback Analysis Report on Curriculum (2022–23)',
        url: 'https://www.du.ac.in/uploads/new-web/02042024_Alumni-Feedback-Analysis-on-Curriculum-2022-23.pdf',
      },
      {
        label: 'Employer Feedback Analysis Report on Curriculum (2022–23)',
        url: 'https://www.du.ac.in/uploads/new-web/02042024_Employer-Feedback-Analysis-on-Curriculum-2022-23.pdf',
      },
      {
        label: 'Student Feedback Analysis Report on Curriculum (2022–23)',
        url: 'https://www.du.ac.in/uploads/new-web/02042024_Student-Feedback-Analysis-on-Curriculum-2022-23.pdf',
      },
      {
        label: 'Teacher Feedback Analysis Report on Curriculum (2022–23)',
        url: 'https://www.du.ac.in/uploads/new-web/02042024_Teacher-Feedback-Analysis-on-Curriculum-2022-23.pdf',
      },
    ],
  },
  {
    id: 'feedback-2021',
    title: 'Curriculum Feedback & Action Taken Reports (2021–22)',
    badge: '5 reports',
    items: [
      {
        label: 'Action Taken Report on Feedback Received on Curriculum (2021–22)',
        url: 'https://www.du.ac.in/uploads/new-web/18022024_Action-Taken-Report-on-Feedback-of-Curriculum.pdf',
      },
      {
        label: 'Alumni Feedback Analysis Report on Curriculum (2021–22)',
        url: 'https://www.du.ac.in/uploads/new-web/17022024_Alumni-Feedback-Analysis-on-Curriculum.pdf',
      },
      {
        label: 'Student Feedback Analysis Report on Curriculum (2021–22)',
        url: 'https://www.du.ac.in/uploads/new-web/17022024_Student-Feedback-Analysis-on-Curriculum.pdf',
      },
      {
        label: 'Teacher Feedback Analysis Report on Curriculum (2021–22)',
        url: 'https://www.du.ac.in/uploads/new-web/17022024_Teacher-Feedback-Analysis-on-Curriculum.pdf',
      },
      {
        label: 'Employer Feedback Analysis Report on Curriculum (2021–22)',
        url: 'https://www.du.ac.in/uploads/new-web/17022024_Employer-Feedback-Analysis-on-Curriculum.pdf',
      },
    ],
  },
]

export function DuNaacBlock() {
  return (
    <div className="du-article-page">
      <section className="du-art-hero">
        <div className="wrap">
          <p className="du-art-hero__kicker">About DU · Accreditation &amp; Quality Assurance</p>
          <h1>DU – NAAC Accreditation</h1>
          <p className="du-art-hero__lead">
            The University of Delhi has been awarded the highest NAAC A++ Grade with a CGPA of 3.55 in Cycle 2 Accreditation.
          </p>
        </div>
      </section>

      <div className="wrap du-art-grid">
        <div className="du-art-main duf">
          <section className="naac-hero-card" aria-label="NAAC A++ Accreditation summary">
            <div className="naac-summary">
              <div className="naac-pills">
                <span className="naac-pill naac-pill--gold">NAAC Grade A++</span>
                <span className="naac-pill">CGPA 3.55</span>
                <span className="naac-pill">Cycle 2 Accreditation</span>
              </div>
              <h2>Cycle 2 Institutional Accreditation</h2>
              <p>
                Recognised by the National Assessment and Accreditation Council (NAAC) with an <strong>A++ Grade (CGPA 3.55)</strong>, reflecting University of Delhi’s sustained academic rigour, research output, and institutional governance.
              </p>
              <div className="duf-actions">
                <a
                  className="btn"
                  href="https://www.du.ac.in/uploads/2026/02022026_naacA++_Certificate.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Official Certificate PDF <ExtIcon />
                </a>
                <A className="btn btn--outline" href="/internal-quality-assurance-cell-iqac">
                  IQAC Cell <Icon name="arrow-right" size={16} />
                </A>
              </div>
              <p className="naac-prev">
                Cycle 1 reference:{' '}
                <a
                  href="https://www.du.ac.in/uploads/30112018-Press-Release---Delhi-University-NAAC-Grading.jpg"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Delhi University NAAC Grading – 2018 <ExtIcon />
                </a>
              </p>
            </div>

            <a
              className="naac-cert"
              href="/api/du-media/file/02022026_naacA-_Certificate2-3.png"
              target="_blank"
              rel="noopener noreferrer"
              title="Open full-resolution NAAC A++ Certificate"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/api/du-media/file/02022026_naacA-_Certificate2-3.png"
                alt="NAAC A++ Grade Certificate awarded to University of Delhi with CGPA 3.55 in Cycle 2"
                loading="eager"
              />
              <span className="naac-cert__cap">
                Official NAAC Certificate <Icon name="external" size={13} />
              </span>
            </a>
          </section>

          <section className="duf-sec" aria-labelledby="naac-docs-h">
            <h2 id="naac-docs-h">NAAC Reports &amp; Supporting Documents</h2>
            <div className="naac-groups">
              {DOC_GROUPS.map((grp) => (
                <details key={grp.id} className="naac-acc" open={grp.open}>
                  <summary className="naac-acc__sum">
                    <span className="naac-acc__title">{grp.title}</span>
                    {grp.badge ? <span className="naac-acc__count">{grp.badge}</span> : null}
                  </summary>
                  <ul className="naac-acc__list">
                    {grp.items.map((item) => (
                      <li key={item.url + item.label}>
                        <a href={item.url} target="_blank" rel="noopener noreferrer">
                          <span>{item.label}</span>
                          <ExtIcon />
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          </section>
        </div>

        <aside className="du-art-side" aria-label="About DU">
          <div className="du-sidecard">
            <h2>About DU</h2>
            <ul>
              {SIDE_LINKS.map((l) => {
                const active = l.url === '/about-du/du-naac'
                return (
                  <li key={l.url}>
                    <A href={l.url} className={active ? 'is-active' : undefined} aria-current={active ? 'page' : undefined}>
                      {l.label}
                    </A>
                  </li>
                )
              })}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  )
}
