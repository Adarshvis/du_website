/**
 * Dean Students' Welfare (/dean-students-welfare):
 * Classy minimal editorial layout sourced from dsw.du.ac.in and cpc-iota-eight.vercel.app.
 * Priority order: VCIS, Financial Support Scheme (FSS), Counselling, CPC, Grievance & Acarasala.
 */
import React from 'react'
import { A } from './lib'
import { ExtIcon } from './ExtIcon'

const SIDE_LINKS = [
  { label: "Dean Students' Welfare", url: '/dean-students-welfare' },
  { label: 'Central Placement Cell', url: '/central-placement-cell' },
  { label: 'Hostels & Campus Stay', url: '/hostels-at-university-of-delhi' },
  { label: 'Scholarships & Opportunities', url: '/opportunities-scholarships' },
  { label: 'Students Grievance Redressal', url: '/students-grievance-redressal' },
  { label: 'Anti-Ragging', url: '/anti-ragging' },
  { label: 'DUSU', url: '/dusu' },
]

const DOMAINS = [
  {
    title: 'Vice Chancellor Internship Scheme (VCIS)',
    desc: 'Part-time and summer internships within University offices and departments with a monthly stipend.',
    url: 'https://dsw.du.ac.in/part-time-internship/',
  },
  {
    title: 'Financial Support Scheme (FSS)',
    desc: 'Need-based financial assistance for students enrolled across University departments, faculties, and centres.',
    url: 'https://dsw.du.ac.in/financial-support-scheme/',
  },
  {
    title: 'Psychological & Career Counselling',
    desc: 'Confidential psychological and vocational counselling supporting academic progression and personal well-being.',
    url: 'https://dsw.du.ac.in/psychological-counselling-services/',
  },
  {
    title: 'Central Placement Cell (CPC)',
    desc: 'Established in September 2008 to connect DU students with recruiters through placement drives, internships, and the AVASAR Job Fair.',
    url: '/central-placement-cell',
    internal: true,
  },
  {
    title: 'Student Grievance Redressal & Ācāraśālā',
    desc: 'Resolution of student concerns relating to admissions and examinations alongside campus wellness programmes.',
    url: 'https://dsw.du.ac.in/student-grievance-redressal-committee/',
  },
]

const CPC_METRICS = [
  { value: '500+', label: 'Companies Visited' },
  { value: '2,500+', label: 'Offers Made' },
  { value: '₹18 LPA', label: 'Highest Package' },
  { value: '₹6.5 LPA', label: 'Average Package' },
]

export function DuDswBlock() {
  return (
    <div className="du-article-page">
      <section className="du-art-hero">
        <div className="wrap">
          <p className="du-art-hero__kicker">Student Support · University of Delhi</p>
          <h1>Dean Students’ Welfare</h1>
          <p className="du-art-hero__lead">
            Ensuring a congenial learning environment for students from across India and abroad through guidance, counselling, financial aid, and career placement.
          </p>
        </div>
      </section>

      <div className="wrap du-art-grid">
        <div className="du-art-main du-prose">
          <p>
            The Office of the Dean Students’ Welfare (DSW), headed by <strong>Prof. Ranjan Kumar Tripathi</strong>, works for the comprehensive wellness and all-round development of students across more than 90 colleges and 140 programmes. Its mission is anchored in facilitating the <strong>4Hs — Hope, Health, Harmony and Happiness</strong> — alongside the University motto <em>निष्ठा धृति सत्यम्</em>.
          </p>
          <p>
            Throughout the academic year, the office organises co-curricular activities, seminars, and skill-building workshops, addresses student grievances relating to admissions and examinations, and coordinates internships and campus placements.
          </p>
          <p>
            <a href="https://dsw.du.ac.in/" target="_blank" rel="noopener noreferrer">
              Visit Official DSW Portal (dsw.du.ac.in) <ExtIcon />
            </a>
          </p>

          <h3>Major Domains &amp; Student Initiatives</h3>
          <ul className="dsw-list">
            {DOMAINS.map((d) => (
              <li key={d.title}>
                {d.internal ? (
                  <A href={d.url}>
                    <strong>{d.title}</strong>
                    <span>{d.desc}</span>
                  </A>
                ) : (
                  <a href={d.url} target="_blank" rel="noopener noreferrer">
                    <strong>
                      {d.title} <ExtIcon />
                    </strong>
                    <span>{d.desc}</span>
                  </a>
                )}
              </li>
            ))}
          </ul>

          <h3>Central Placement Cell (CPC)</h3>
          <p>
            Established in September 2008 under the Office of the Dean Students’ Welfare, the Central Placement Cell serves as the official interface between University of Delhi students and employers across industry, government, and non-governmental organisations through placement drives, workshops, and the annual <em>AVASAR</em> Placement &amp; Internship Fair.
          </p>

          <dl className="dsw-metrics">
            {CPC_METRICS.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>

          <p>
            <A href="/central-placement-cell">Central Placement Cell Page</A> ·{' '}
            <a href="https://placement.du.ac.in/" target="_blank" rel="noopener noreferrer">
              Official CPC Portal <ExtIcon />
            </a>
          </p>

          <h3>Office Address</h3>
          <p>
            Office of the Dean Students’ Welfare
            <br />
            Conference Center (Near Gate No. 4), Opposite Botany Department
            <br />
            University of Delhi, Delhi – 110007
          </p>
        </div>

        <aside className="du-art-side" aria-label="Student Support">
          <div className="du-sidecard">
            <h2>Student Support</h2>
            <ul>
              {SIDE_LINKS.map((l) => {
                const active = l.url === '/dean-students-welfare'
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
