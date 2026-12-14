/**
 * Minimal Central Placement Cell page (/central-placement):
 * concise overview and direct link to the official CPC portal.
 */
import React from 'react'
import { A } from './lib'
import { ExtIcon } from './ExtIcon'

const SIDE_LINKS = [
  { label: "Dean Students' Welfare", url: '/dean-students-welfare' },
  { label: 'Central Placement Cell', url: '/central-placement-cell' },
  { label: 'Health Centre', url: '/health-centre' },
  { label: 'Hostels', url: '/hostels' },
  { label: 'Jobs & Opportunities', url: '/careers' },
]

export function DuCpcBlock() {
  return (
    <div className="du-article-page">
      <section className="du-art-hero">
        <div className="wrap">
          <p className="du-art-hero__kicker">Amenities · Student Welfare</p>
          <h1>Central Placement Cell (CPC)</h1>
          <p className="du-art-hero__lead">
            The University of Delhi’s official placement and internship office under the Dean Students’ Welfare.
          </p>
        </div>
      </section>

      <div className="wrap du-art-grid">
        <div className="du-art-main du-prose">
          <p>
            Established in September 2008 under the Office of the Dean Students’ Welfare, the Central Placement Cell (CPC) connects University of Delhi students with recruiters across industry, government, and non-governmental organisations through campus placement drives, internships, and the annual <em>AVASAR</em> Job Fair.
          </p>
          <div className="duf-actions" style={{ margin: '1.15rem 0' }}>
            <a
              className="btn btn--primary"
              style={{ color: '#fff', textDecoration: 'none' }}
              href="https://placement.du.ac.in/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Official CPC Website <ExtIcon />
            </a>
          </div>
          <p>
            Office of the Dean Students’ Welfare, Conference Center (Near Gate No. 4), University of Delhi, Delhi – 110007.
          </p>
        </div>

        <aside className="du-art-side" aria-label="Student Welfare">
          <div className="du-sidecard">
            <h2>Student Welfare</h2>
            <ul>
              {SIDE_LINKS.map((l) => {
                const active = l.url === '/central-placement-cell'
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
