'use client'
/**
 * Template 5 (du) Website Credits (/website-credits): who manages, powers, designed and developed the site.
 * "Designed & Developed by Design Team (SamarthX eGov)" opens after 3 taps to name the people.
 * Built-in page: the text lives here, so it needs no CMS fields.
 */
import React, { useRef, useState } from 'react'
import { A, isExternalUrl } from './lib'

const ORG = [
  { role: 'Managed by', name: 'Delhi University Computer Centre (DUCC)', url: '/ducc' },
  { role: 'Powered by', name: 'Samarth egov', url: 'https://du.samarth.ac.in' },
]

const TEAM = {
  name: 'Design Team (SamarthX eGov)',
  note: 'SamarthX eGov design and development team',
  people: [
    { name: 'Jagdish Kumar', org: 'IIC, University of Delhi', role: 'Website design', url: 'https://www.linkedin.com/in/jagdish-kr/' },
    { name: 'Utkarsh Bajpai', org: 'IIC, University of Delhi', role: 'Development and management' },
  ],
}

export function DuCreditsBlock() {
  const [open, setOpen] = useState(false)
  const [taps, setTaps] = useState(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleSummaryClick = (e: React.MouseEvent) => {
    e.preventDefault()
    if (timerRef.current) clearTimeout(timerRef.current)
    if (open) {
      setOpen(false)
      setTaps(0)
      return
    }
    const next = taps + 1
    if (next >= 3) {
      setOpen(true)
      setTaps(0)
    } else {
      setTaps(next)
      timerRef.current = setTimeout(() => setTaps(0), 900)
    }
  }

  return (
    <div className="wrap ct cred">
      <h1>Website Credits</h1>
      <p className="ct-intro">The people and teams behind the University of Delhi website.</p>
      <div className="cred__list">
        {ORG.map((o) => (
          <p key={o.role} className="cred__row">
            <span className="cred__role">{o.role}</span>
            <A href={o.url} className="cred__name">
              {o.name}
              {isExternalUrl(o.url) ? <span className="sr"> (opens external site)</span> : null}
            </A>
          </p>
        ))}
        <details className="cred__team" open={open}>
          <summary className="cred__row" onClick={handleSummaryClick}>
            <span className="cred__role">Designed &amp; Developed by</span>
            <span className="cred__name">{TEAM.name}</span>
          </summary>
          <div className="cred__body">
            <p className="cred__note">{TEAM.note}</p>
            <ul>
              {TEAM.people.map((p) => (
                <li key={p.name}>
                  {p.url ? (
                    <A href={p.url} newTab className="cred__person">
                      <b>{p.name}</b>
                      {isExternalUrl(p.url) ? <span className="sr"> (opens external site)</span> : null}
                    </A>
                  ) : (
                    <b>{p.name}</b>
                  )}
                  <span>{p.org}</span>
                  <span className="cred__job">{p.role}</span>
                </li>
              ))}
            </ul>
          </div>
        </details>
      </div>
    </div>
  )
}
