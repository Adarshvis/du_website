/**
 * Built-in University of Delhi Foundation page (/university-of-delhi-foundation):
 * clean Section-8 Endowment Fund overview, objectives grid, official contact & curated sidebar.
 */
import React from 'react'
import { A } from './lib'
import { Icon } from './DuIcons'
import { ExtIcon } from './ExtIcon'

const SIDE_LINKS = [
  { label: 'University of Delhi Foundation', url: '/university-of-delhi-foundation' },
  { label: 'Udhmodya Foundation', url: '/udhmodya-foundation' },
  { label: 'Jobs & Opportunities', url: '/careers' },
  { label: 'Opportunities / Scholarships', url: '/opportunities-scholarships' },
  { label: 'Fellowships', url: '/fellowship' },
  { label: 'Alumni', url: 'https://alumni.du.ac.in/' },
  { label: 'Internal Quality Assurance Cell', url: '/internal-quality-assurance-cell-iqac' },
  { label: 'DU - NAAC', url: '/about-du/du-naac' },
]

const PILLARS = [
  {
    title: 'Delhi University Endowment Fund',
    text: 'Mobilising donations, funds, subscriptions, and contributions from individuals, alumni, philanthropists, institutions, business fraternity, industries, and corporates.',
  },
  {
    title: 'Infrastructure & Academic Capacity',
    text: 'Utilising Endowment Fund resources to enhance University infrastructure, establish chair professorships, grant scholarships, provide student support services, and strengthen academic programmes.',
  },
  {
    title: 'Alumni & Well-Wisher Engagement',
    text: 'Promoting active engagement among alumni, students, and well-wishers through alumni reunions, seminars, conferences, lectures, discussions, and study tours that advance the University’s values.',
  },
  {
    title: 'Leadership & Independent Oversight',
    text: 'Headed by Prof. Yogesh Singh, Hon’ble Vice Chancellor of the University of Delhi, with a Board of Directors of eminent professors and practitioners and an independent Board managing the Endowment Fund.',
  },
]

export function DuFoundationBlock() {
  return (
    <div className="du-article-page">
      <section className="du-art-hero">
        <div className="wrap">
          <p className="du-art-hero__kicker">Important Links · Section-8 Company</p>
          <h1>University of Delhi Foundation</h1>
          <p className="du-art-hero__lead">
            A not-for-profit Section-8 company established by the University of Delhi to build and support the Delhi University Endowment Fund.
          </p>
        </div>
      </section>

      <div className="wrap du-art-grid">
        <div className="du-art-main duf">
          <section className="duf-intro" aria-label="Foundation overview">
            <div className="duf-emblem">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/api/du-media/file/University-of-Delhi_Foundation-1.jpg"
                alt="University of Delhi Foundation emblem"
                loading="eager"
              />
            </div>
            <div className="duf-intro__body">
              <span className="duf-badge">Incorporated under Section 8 · Companies Act, 2013</span>
              <h2>Strengthening DU’s Vision through Endowment</h2>
              <p>
                The University of Delhi Foundation is a not-for-profit company established by the University of Delhi with the primary objective of building and supporting the Delhi University Endowment Fund.
              </p>
              <p>
                Funds raised through the Foundation accrue directly to the University’s Endowment Fund, governed by an independent Board of the Fund, to advance long-term academic excellence, infrastructure, and student support.
              </p>
              <div className="duf-actions">
                <a className="btn" href="http://www.duf.du.ac.in/" target="_blank" rel="noopener noreferrer">
                  Visit Official Portal <ExtIcon />
                </a>
                <a className="btn btn--outline" href="mailto:office@duf.du.ac.in">
                  <Icon name="mail" size={16} /> office@duf.du.ac.in
                </a>
              </div>
            </div>
          </section>

          <section className="duf-sec" aria-labelledby="duf-mandate-h">
            <h2 id="duf-mandate-h">Mandate &amp; Key Objectives</h2>
            <div className="duf-cards">
              {PILLARS.map((p, i) => (
                <article key={p.title} className="duf-card">
                  <span className="duf-card__num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="duf-sec" aria-labelledby="duf-contact-h">
            <h2 id="duf-contact-h">Office &amp; Contact Details</h2>
            <div className="duf-contact">
              <div className="duf-contact__row">
                <Icon name="map-pin" size={20} />
                <div>
                  <strong>Address</strong>
                  <p>
                    Room No-104, Dream Building, Science Block, Gate No-4, Chhatra Marg, University of Delhi, North Campus, Delhi-110007
                  </p>
                </div>
              </div>
              <div className="duf-contact__row">
                <Icon name="globe" size={20} />
                <div>
                  <strong>Website</strong>
                  <p>
                    <a href="http://www.duf.du.ac.in/" target="_blank" rel="noopener noreferrer">
                      www.duf.du.ac.in <ExtIcon />
                    </a>
                  </p>
                </div>
              </div>
              <div className="duf-contact__row">
                <Icon name="mail" size={20} />
                <div>
                  <strong>Email</strong>
                  <p>
                    <a href="mailto:office@duf.du.ac.in">office@duf.du.ac.in</a>
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <aside className="du-art-side" aria-label="Important Links">
          <div className="du-sidecard">
            <h2>Important Links</h2>
            <ul>
              {SIDE_LINKS.map((l) => {
                const active = l.url === '/university-of-delhi-foundation'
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
