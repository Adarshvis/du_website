'use client'
/** Client half of the Site Map: header with a filter box, sections in columns. See DuSitemap.tsx. */
import React, { useState } from 'react'
import { ExtIcon } from '@/components/du/ExtIcon'

export type SmSection = { title: string; groups: { heading: string; links: { label?: string; url?: string }[] }[] }
const norm = (s: string) => s.toLowerCase().replace(/[.()&,]/g, ' ').replace(/\s+/g, ' ').trim()
const external = (u: string) => /^https?:\/\//i.test(u) && !/^https?:\/\/(www\.)?du\.ac\.in\/?$/i.test(u)

export function DuSitemapView({ title, sections }: { title: string; sections: SmSection[] }) {
  const [q, setQ] = useState('')
  const t = norm(q)
  const shown = sections
    .map((s) => ({
      ...s,
      groups: s.groups
        .map((g) => ({ ...g, links: g.links.filter((l) => !t || norm(l.label || '').includes(t) || norm(g.heading).includes(t) || norm(s.title).includes(t)) }))
        .filter((g) => g.links.length),
    }))
    .filter((s) => s.groups.length)
  const total = sections.reduce((a, s) => a + s.groups.reduce((b, g) => b + g.links.length, 0), 0)
  const count = shown.reduce((a, s) => a + s.groups.reduce((b, g) => b + g.links.length, 0), 0)

  return (
    <div className="sm">
      <section className="dp-hero sm-hero">
        <div className="wrap">
          <h1>{title}</h1>
          <form className="dp-search" role="search" onSubmit={(e) => e.preventDefault()}>
            <label className="sr" htmlFor="sm-q">Find a page</label>
            <input id="sm-q" type="search" placeholder="Find a page, e.g. Hostels, Tenders, RTI" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="submit" aria-label="Find">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
            </button>
          </form>
        </div>
      </section>
      <div className="wrap">
        <p className="sm-meta" aria-live="polite">{t ? `${count} of ${total} pages match “${q.trim()}”` : `${total} pages, grouped as in the site menus`}</p>
        {shown.length ? (
          <nav className="sm-grid" aria-label="Site map">
            {shown.map((s) => (
              <section className="sm-sec" key={s.title}>
                <h2>{s.title}</h2>
                {s.groups.map((g, i) => (
                  <div className="sm-grp" key={i}>
                    {g.heading && g.heading !== s.title ? <h3>{g.heading}</h3> : null}
                    <ul>
                      {g.links.map((l) => (
                        <li key={l.url}>
                          {external(l.url!) ? (
                            <a href={l.url} target="_blank" rel="noopener noreferrer">{l.label} <ExtIcon /><span className="sr"> (opens external site)</span></a>
                          ) : (
                            <a href={l.url}>{l.label}</a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>
            ))}
          </nav>
        ) : (
          <p className="sm-empty">No page matches. Try another word, or use the site search at the top.</p>
        )}
      </div>
    </div>
  )
}
