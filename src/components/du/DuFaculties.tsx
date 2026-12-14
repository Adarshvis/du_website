'use client'
/**
 * Faculties directory: DU's faculties (Faculty of Open Learning left out), each with its Dean's office
 * contacts, its departments and how many postgraduate / Ph.D. programmes they run. Departments link to
 * the Departments directory and to their own pages. Data: src/data/du/faculties.json (contacts, from
 * DU's Faculties page) + src/data/du/departments.json (departments and programmes).
 */
import React, { useMemo, useState } from 'react'
import FAC from '../../data/du/faculties.json'
import DEPTS from '../../data/du/departments.json'
import { matchesSearch } from '@/lib/du-match'

type Faculty = { id: string; name: string; key: string; phone: string; email: string; page: string }
type Prog = [string, string, string?]
type Row = [string, string, string, string, string, string, string, Prog[]]

const FACULTIES = (FAC as any).faculties as Faculty[]
const D = ((DEPTS as any).departments as Row[]).map(([id, name, fac, , , , page, progs]) => ({ id, name, fac, page, progs }))

const Layers = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m12 2 9 4.5-9 4.5-9-4.5Z" /><path d="m3 12 9 4.5 9-4.5" /><path d="m3 17.5 9 4.5 9-4.5" /></svg>
)
const Cap = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></svg>
)
const Phone = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg>
)
const Mail = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
)

export function DuFacultiesBlock({ block }: { block: any }) {
  const [q, setQ] = useState('')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const t = q.trim()
  const list = useMemo(
    () =>
      FACULTIES.map((f) => {
        const ds = D.filter((d) => d.fac === f.key)
        const hit = !t || matchesSearch(f.name, t) || ds.some((d) => matchesSearch(d.name, t))
        return { f, ds, hit }
      }).filter((x) => x.hit),
    [t],
  )
  const total = D.length
  return (
    <div className="fa">
      <section className="st-hero">
        <div className="wrap">
          <h1>{block?.title || 'Faculties'}</h1>
          <p className="st-lead">
            The University’s {FACULTIES.length} faculties group its {total} teaching departments by discipline. Each faculty is led by a Dean.
            To browse every department with its programmes and contacts, see <a href="/departments">Departments</a>.
          </p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <div className="fa-toolbar">
            <label className="fa-search">
              <span className="sr">Search faculties and departments</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search faculty or department, e.g. Physics" />
            </label>
            <span className="st-count" aria-live="polite">{list.length} of {FACULTIES.length} faculties</span>
          </div>
          <ul className="fa-grid">
            {list.map(({ f, ds }) => {
              const pg = ds.reduce((n, d) => n + d.progs.filter((p) => p[1] !== 'Ph.D.').length, 0)
              const phd = ds.reduce((n, d) => n + d.progs.filter((p) => p[1] === 'Ph.D.').length, 0)
              const emails = f.email.split(/[;,]\s*/).filter(Boolean)
              const isOpen = Boolean(expanded[f.id]) || Boolean(t)
              const progSummary = [
                pg ? `${pg} PG` : '',
                phd ? `${phd} Ph.D.` : '',
              ].filter(Boolean).join(' · ') || 'See departments for programmes'
              return (
                <li className="fa-card" id={f.id} key={f.id}>
                  <h2>{f.name}</h2>
                  <ul className="fa-meta">
                    <li>
                      <Layers />
                      <span>
                        {ds.length} department{ds.length === 1 ? '' : 's'}
                        {ds.length && !t ? (
                          <button
                            type="button"
                            className="fa-more"
                            aria-expanded={isOpen}
                            onClick={() => setExpanded((prev) => ({ ...prev, [f.id]: !prev[f.id] }))}
                          >
                            {isOpen ? 'Hide list' : 'View list'}
                          </button>
                        ) : null}
                      </span>
                    </li>
                    <li>
                      <Cap />
                      <span>{progSummary}</span>
                    </li>
                    <li>
                      <Phone />
                      <span className={!f.phone ? 'fa-none' : undefined}>{f.phone || 'Phone not published'}</span>
                    </li>
                    <li>
                      <Mail />
                      {emails.length ? (
                        <span className="fa-emails">
                          {emails.map((m) => (
                            <a key={m} href={'mailto:' + m}>{m}</a>
                          ))}
                        </span>
                      ) : (
                        <span className="fa-none">Email not published</span>
                      )}
                    </li>
                  </ul>
                  {isOpen && ds.length ? (
                    <ul className="fa-depts">
                      {ds.map((d) => (
                        <li key={d.id}>
                          <a href={'/departments#d-' + d.id}>{d.name}</a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <div className="fa-actions">
                    {f.page ? <a className="fa-btn fa-btn--out" href={f.page}>About faculty</a> : null}
                    {ds.length ? <a className="fa-btn fa-btn--fill" href={'/departments?faculty=' + encodeURIComponent(f.key)}>Departments</a> : null}
                  </div>
                </li>
              )
            })}
          </ul>
          {!list.length ? <p className="fa-empty">No faculty or department matches “{q}”.</p> : null}
        </div>
      </section>
    </div>
  )
}
