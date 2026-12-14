'use client'
/**
 * Departments directory (port of docs/du-redesign/mockup/departments.html): departments grouped by
 * faculty, each with the PG / Ph.D. programmes it runs and its contacts. Search + faculty filter,
 * state kept in the URL. Styles: `.dp*` in /du-assets/css/du.css.
 */
import React, { useEffect, useMemo, useState } from 'react'
import DATA from '../../data/du/departments.json'
import { ExtIcon } from '@/components/du/ExtIcon'
import { handleDirectorySearchSubmit, matchesSearch } from '@/lib/du-match'

type Prog = [string, string, string, string] // label, level, id, full name
type Row = [string, string, string, string, string, string, string, Prog[]] // id, name, faculty, phone, email, web, deptPage, programmes
const FAC: string[] = (DATA as any).faculties
const D = ((DATA as any).departments as Row[]).map(([id, name, fac, phone, email, web, page, progs]) => ({ id, name, fac, phone, email, web, page, progs }))
type Dept = (typeof D)[number]

const norm = (s: string) => s.toLowerCase().replace(/[.()]/g, '').replace(/\s+/g, ' ')
const firstEmail = (e: string) => e.split(/[;,\s]+/)[0]

function Hl({ s, q }: { s: string; q: string }) {
  if (!q) return <>{s}</>
  const i = norm(s).indexOf(norm(q))
  if (i < 0 || norm(s).length !== s.length) return <>{s}</>
  return (
    <>
      {s.slice(0, i)}
      <mark>{s.slice(i, i + q.length)}</mark>
      {s.slice(i + q.length)}
    </>
  )
}

function Opt({ checked, onChange, label, count }: { checked: boolean; onChange: (v: boolean) => void; label: string; count: number }) {
  return (
    <label className={'dp-opt' + (count ? '' : ' is-zero')}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
      <small>{count}</small>
    </label>
  )
}

export function DuDepartments({ title }: { title?: string }) {
  const [q, setQ] = useState('')
  const [fac, setFac] = useState<Set<string>>(new Set())
  const [adm, setAdm] = useState(false)
  const [open, setOpen] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const P = new URLSearchParams(location.search)
    setQ(P.get('q') || '')
    setFac(new Set(P.getAll('faculty')))
    setAdm(P.get('admissions') === '1')
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    const u = new URLSearchParams()
    if (q) u.set('q', q)
    fac.forEach((f) => u.append('faculty', f))
    if (adm) u.set('admissions', '1')
    history.replaceState(history.state, '', u.toString() ? '?' + u : location.pathname)
  }, [q, fac, adm, ready])

  const t = q.trim()
  const passQ = (d: Dept) => !t || matchesSearch(d.name, t) || d.progs.some((p) => matchesSearch(p[3], t))
  const passAdm = (d: Dept) => !adm || d.progs.length > 0
  const passFac = (d: Dept) => !fac.size || fac.has(d.fac)
  const list = useMemo(() => D.filter((d) => passQ(d) && passAdm(d) && passFac(d)), [t, fac, adm]) // eslint-disable-line react-hooks/exhaustive-deps
  const toggleFac = (f: string, on: boolean) => setFac((s) => { const n = new Set(s); on ? n.add(f) : n.delete(f); return n })
  const chips: [string, string, () => void][] = [
    ...(t ? [['q', 'Search: ' + t, () => setQ('')] as [string, string, () => void]] : []),
    ...(adm ? [['adm', 'Offers PG / Ph.D.', () => setAdm(false)] as [string, string, () => void]] : []),
    ...[...fac].map((f) => ['f:' + f, f === 'Affiliated Faculties' ? f : 'Faculty of ' + f, () => toggleFac(f, false)] as [string, string, () => void]),
  ]

  return (
    <div className={'dp' + (open ? ' is-f' : '')}>
      <section className="dp-hero">
        <div className="wrap">
          <h1>{title || 'Departments'}</h1>
          <form className="dp-search" role="search" onSubmit={handleDirectorySearchSubmit}>
            <label className="sr" htmlFor="dp-q">Search departments or programmes</label>
            <input id="dp-q" type="search" placeholder="Department or programme, e.g. History, M.Sc. Physics" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
            </button>
          </form>
        </div>
      </section>
      <div className="wrap">
        <div className="dp-grid">
          <div className="dp-sidecol">
            <p className="dp-refine">Refine {list.length} result{list.length === 1 ? '' : 's'}:</p>
            <aside className="dp-side" aria-label="Filters">
              <div className="dp-f">
                <h2>Admissions</h2>
                <Opt checked={adm} onChange={setAdm} label="Offers PG or Ph.D. programmes" count={D.filter((d) => passQ(d) && passFac(d) && d.progs.length).length} />
              </div>
              <div className="dp-f">
                <h2>Faculty</h2>
                {FAC.map((f) => (
                  <Opt key={f} checked={fac.has(f)} onChange={(on) => toggleFac(f, on)} label={f === 'Affiliated Faculties' ? f : 'Faculty of ' + f} count={D.filter((d) => passQ(d) && passAdm(d) && d.fac === f).length} />
                ))}
              </div>
            </aside>
            <p className="dp-src">
              Departments and contacts: <a href={(DATA as any).source} target="_blank" rel="noopener noreferrer">du.ac.in</a>. Programmes: the 2026-27 Bulletins of Information. Undergraduate courses are taught in colleges: see <a href="/academics/colleges">Colleges</a>.
            </p>
          </div>
          <div className="dp-main">
            <div className="dp-head">
              <span className="dp-col-label">Faculties</span>
              <div className="dp-head__right">
                <h2 className="dp-cap">Departments ({list.length})</h2>
                <div className="dp-meta">
                  <button type="button" className="dp-fbtn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>Filters</button>
                  <span>{list.filter((d) => d.progs.length).length} offer PG / Ph.D. programmes</span>
                </div>
              </div>
            </div>
            <div className="dp-chips">
              {chips.map(([k, label, clear]) => (
                <button key={k} type="button" className="dp-chip" onClick={clear}>{label} ×</button>
              ))}
              {chips.length > 1 ? (
                <button type="button" className="dp-chip" onClick={() => { setQ(''); setAdm(false); setFac(new Set()) }}>Clear all</button>
              ) : null}
            </div>
            <div aria-live="polite">
              {list.length ? (
                FAC.map((f) => {
                  const ds = list.filter((d) => d.fac === f)
                  if (!ds.length) return null
                  return (
                    <section className="dp-fac" key={f} aria-labelledby={'f-' + ds[0].id}>
                      <h2 id={'f-' + ds[0].id}>
                        {f === 'Affiliated Faculties' ? f : 'Faculty of ' + f}
                        <small>{ds.length} department{ds.length === 1 ? '' : 's'}</small>
                      </h2>
                      <ul className="dp-list">
                        {ds.map((d) => (
                          <li className="dp-row" id={'d-' + d.id} key={d.id}>
                            <div>
                              <span className="dp-name"><Hl s={d.name} q={t} /></span>
                              {d.progs.length ? (
                                <div className="dp-progs">
                                  {d.progs.map((p) => (
                                    <a key={p[2]} className={'dp-p' + (p[1] === 'Ph.D.' ? ' phd' : '')} href={'/programmes/' + p[2]} title={p[3]}><Hl s={p[0]} q={t} /></a>
                                  ))}
                                </div>
                              ) : (
                                <p className="dp-none">No PG or Ph.D. admission listed in the 2026-27 bulletins</p>
                              )}
                            </div>
                            <div className="dp-contact">
                              {d.phone ? <span>{d.phone}</span> : null}
                              {d.email ? <a href={'mailto:' + firstEmail(d.email)}>{firstEmail(d.email)}</a> : null}
                              {d.page ? <a href={d.page}>Department page →</a> : null}
                              {d.web ? <a href={d.web} target="_blank" rel="noopener noreferrer">Website <ExtIcon /><span className="sr"> (opens external site)</span></a> : null}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )
                })
              ) : (
                <p className="dp-empty">No department matches. Try another word or clear a filter.</p>
              )}
            </div>
            <p className="dp-key"><span><i className="dp-p">M.A.</i> Postgraduate</span><span><i className="dp-p phd">Ph.D.</i> Doctoral</span></p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function DuDepartmentsBlock({ block }: { block: any; uid: string }) {
  return <DuDepartments title={block?.title} />
}
