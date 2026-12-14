'use client'
/**
 * Colleges directory (port of docs/du-redesign/mockup/colleges.html): every DU college with the
 * programmes it offers and its seats (UG Seat Matrix 2026-27). Search, course filter, college-type
 * filters, sort, "Show more"; state kept in the URL. Styles: `.cl*` in /du-assets/css/du.css.
 */
import React, { useEffect, useMemo, useState } from 'react'
import DATA from '../../data/du/colleges.json'
import { ExtIcon } from '@/components/du/ExtIcon'
import { Icon } from '@/components/du/DuIcons'
import { handleDirectorySearchSubmit, matchesSearch } from '@/lib/du-match'

type Prog = [string, string, number, string] // seat-matrix name, programme, seats, programme id
type Row = [string, string, string, number, number, string, number, string, Prog[]]
const J = DATA as any
const D = (J.colleges as Row[]).map(([id, name, url, women, evening, minority, csas, kind, progs]) => ({
  id, name, url, women: !!women, evening: !!evening, minority, csas: !!csas, kind, progs,
}))
type College = (typeof D)[number]
const GROUPS: [string, [string, number][]][] = J.courseGroups
const PAGE = 25
const norm = (s: string) => s.toLowerCase().replace(/[.()]/g, '').replace(/\s+/g, ' ')
const shortCourse = (s: string) => s.replace(/:.*$/, '')
const TYPES: [string, string, (d: College) => boolean][] = [
  ['women', "Women's colleges", (d) => d.women],
  ['coed', 'Co-educational', (d) => !d.women && d.kind === 'college' && d.csas], // only where the seat matrix says so
  ['evening', 'Evening colleges', (d) => d.evening],
  ['minority', 'Minority colleges', (d) => !!d.minority],
  ['dept', 'University departments', (d) => d.kind === 'department'],
]

export function DuColleges({ title }: { title?: string }) {
  const [q, setQ] = useState('')
  const [course, setCourse] = useState('')
  const [types, setTypes] = useState<Set<string>>(new Set())
  const [shown, setShown] = useState(PAGE)
  const [open, setOpen] = useState<Set<string>>(new Set())
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [howOpen, setHowOpen] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const P = new URLSearchParams(location.search)
    const c = P.get('course') || ''
    setQ(P.get('q') || '')
    setCourse(c)
    setTypes(new Set(P.getAll('type')))
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    const u = new URLSearchParams()
    if (q) u.set('q', q)
    if (course) u.set('course', course)
    types.forEach((t) => u.append('type', t))
    history.replaceState(history.state, '', u.toString() ? '?' + u : location.pathname)
  }, [q, course, types, ready])

  const t = q.trim()
  const passQ = (d: College) => !t || matchesSearch(d.name, t) || d.progs.some((p) => matchesSearch(p[0], t))
  const passType = (d: College) => !types.size || TYPES.filter(([k]) => types.has(k)).every(([, , f]) => f(d))
  const passCourse = (d: College) => !course || d.progs.some((p) => p[1] === course)

  const list = useMemo(() => {
    const l = D.filter((d) => passQ(d) && passType(d) && passCourse(d))
    return l.sort((a, b) => a.name.localeCompare(b.name))
  }, [t, course, types]) // eslint-disable-line react-hooks/exhaustive-deps
  const base = D.filter((d) => passQ(d) && passCourse(d))
  const collegeCount = list.filter((d) => d.kind === 'college').length
  const deptCount = list.filter((d) => d.kind === 'department').length
  const caption = course
    ? `${collegeCount ? 'Colleges' : 'Departments'}${collegeCount && deptCount ? ' & departments' : ''} offering ${shortCourse(course)} (${list.length})`
    : types.has('dept') && !collegeCount
      ? `University departments (${deptCount})`
      : !t && !types.size && deptCount
        ? `All colleges & institutions (${collegeCount} + ${deptCount} UG departments)`
        : `All colleges & institutions (${list.length})`

  const reset = () => setShown(PAGE)
  const pickCourse = (c: string) => { setCourse(c); reset() }
  const toggleType = (k: string, on: boolean) => { setTypes((s) => { const n = new Set(s); on ? n.add(k) : n.delete(k); return n }); reset() }
  const toggleOpen = (id: string) => setOpen((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  const chips: [string, string, () => void][] = [
    ...(t ? [['q', 'Search: ' + t, () => setQ('')] as [string, string, () => void]] : []),
    ...(course ? [['course', shortCourse(course), () => pickCourse('')] as [string, string, () => void]] : []),
    ...[...types].map((k) => ['type:' + k, TYPES.find((x) => x[0] === k)?.[1] || k, () => toggleType(k, false)] as [string, string, () => void]),
  ]

  return (
    <div className={'cl' + (filtersOpen ? ' is-f' : '')}>
      <section className="cl-hero">
        <div className="wrap">
          <h1>{title || 'Colleges'}</h1>
          <form className="cl-search" role="search" onSubmit={handleDirectorySearchSubmit}>
            <label className="sr" htmlFor="cl-q">Search colleges or programmes</label>
            <input id="cl-q" type="search" placeholder="College or programme, e.g. Hindu College, B.Com." autoComplete="off" value={q} onChange={(e) => { setQ(e.target.value); reset() }} />
            <button type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
            </button>
          </form>
        </div>
      </section>
      <div className="wrap">
        <button type="button" className="cl-how-t" aria-expanded={howOpen} aria-controls="cl-how" onClick={() => setHowOpen((o) => !o)}>
          <b>How DU works:</b> College · Department · Faculty <span aria-hidden="true">{howOpen ? '−' : '+'}</span>
        </button>
        <div className={'cl-how' + (howOpen ? ' is-open' : '')} id="cl-how">
          <div className="cl-how__card">
            <b>College</b>
            <p>Where students study UG, PG, and other programmes. For official seat matrices, visit the Admissions portal.</p>
            <a href="/programmes">Browse all programmes <span className="cl-how__arr" aria-hidden="true"><Icon name="arrow-right" size={15} /></span></a>
          </div>
          <div className="cl-how__card">
            <b>Department</b>
            <p>Teaches PG and Ph.D. programmes, and sets the syllabus colleges follow.</p>
            <a href="/departments">Explore Departments <span className="cl-how__arr" aria-hidden="true"><Icon name="arrow-right" size={15} /></span></a>
          </div>
          <div className="cl-how__card">
            <b>Faculty</b>
            <p>Groups related departments by discipline (such as the Faculty of Science).</p>
            <a href="/faculties">Explore Faculties <span className="cl-how__arr" aria-hidden="true"><Icon name="arrow-right" size={15} /></span></a>
          </div>
        </div>
        <div className="cl-grid">
          <div className="cl-sidecol">
            <p className="cl-refine">Refine {list.length} result{list.length === 1 ? '' : 's'}:</p>
            <aside className="cl-side" aria-label="Filters">
              <div className="cl-f">
                <h2><label htmlFor="cl-course">Programme</label></h2>
                <select className="cl-sel" id="cl-course" value={course} onChange={(e) => pickCourse(e.target.value)}>
                  <option value="">Any programme</option>
                  {GROUPS.map(([g, items]) => (
                    <optgroup key={g} label={g}>
                      {items.map(([n, k]) => (
                        <option key={n} value={n}>{shortCourse(n.replace(/^B\.A\. \(Hons\.\) in /, 'B.A. (Hons.) '))} ({k})</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <p className="cl-hint">Pick a programme to see every college that offers it.</p>
              </div>
              <div className="cl-f">
                <h2>Type of college</h2>
                {TYPES.map(([k, label, f]) => {
                  const c = base.filter((d) => passType(d) && f(d)).length
                  return c || types.has(k) ? (
                    <label className="cl-opt" key={k}>
                      <input type="checkbox" checked={types.has(k)} onChange={(e) => toggleType(k, e.target.checked)} />
                      <span>{label}</span>
                      <small>{c}</small>
                    </label>
                  ) : null
                })}
              </div>
            </aside>
            <p className="cl-src">
              Colleges: <a href={J.sources.list} target="_blank" rel="noopener noreferrer">du.ac.in</a> (90 unique active colleges &amp; affiliated institutions listed; DU’s prospectus headline states 91). Official UG seat matrices &amp; admissions (65 colleges + 4 departments = 69 CSAS institutions, {J.seats.toLocaleString('en-IN')} regular seats): <a href="https://admission.uod.ac.in/" target="_blank" rel="noopener noreferrer">admission.uod.ac.in</a>.
            </p>
          </div>
          <div className="cl-main">
            <div className="cl-head">
              <h2 className="cl-cap">{caption}</h2>
              <div className="cl-meta">
                <button type="button" className="cl-fbtn" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((o) => !o)}>Filters</button>
                <span>{list.length ? 'Showing ' + Math.min(shown, list.length) + ' of ' + list.length : ''}</span>
              </div>
            </div>
            <div className="cl-chips">
              {chips.map(([k, label, clear]) => (
                <button key={k} type="button" className="cl-chip" onClick={clear}>{label} ×</button>
              ))}
              {chips.length > 1 ? (
                <button type="button" className="cl-chip" onClick={() => { setQ(''); pickCourse(''); setTypes(new Set()) }}>Clear all</button>
              ) : null}
            </div>
            <ul className="cl-list" aria-live="polite">
              {list.length ? (
                list.slice(0, shown).map((d) => {
                  const isOpen = open.has(d.id)
                  return (
                    <li className={'cl-row' + (isOpen ? ' is-open' : '')} id={'c-' + d.id} key={d.id}>
                      <div className="cl-top">
                        <div>
                          <span className="cl-name">{d.name}</span>
                          {d.women || d.evening || d.minority || d.kind === 'department' ? (
                            <span className="cl-tags">
                              {d.women ? <i className="cl-tag">Women</i> : null}
                              {d.evening ? <i className="cl-tag ev">Evening</i> : null}
                              {d.minority ? <i className="cl-tag mi">{d.minority} minority</i> : null}
                              {d.kind === 'department' ? <i className="cl-tag dp">University department</i> : null}
                            </span>
                          ) : null}
                          <span className="cl-sub">
                            {!d.csas ? (
                              'See the college website for programmes and admission details'
                            ) : course ? (
                              <>Offers {shortCourse(course)} · {new Set(d.progs.map((p) => p[1])).size} programmes listed</>
                            ) : (
                              new Set(d.progs.map((p) => p[1] || p[0])).size + ' programmes listed'
                            )}
                          </span>
                        </div>
                        {d.progs.length ? (
                          <button type="button" className="cl-more" aria-expanded={isOpen} aria-controls={'p-' + d.id} onClick={() => toggleOpen(d.id)}>{isOpen ? '− Programmes' : '+ Programmes'}</button>
                        ) : <span />}
                        {d.url ? <a className="cl-web" href={d.url} target="_blank" rel="noopener noreferrer">Website <ExtIcon /><span className="sr"> (opens external site)</span></a> : <span />}
                      </div>
                      {d.progs.length ? (
                        <ul className="cl-progs" id={'p-' + d.id} aria-label={'Programmes at ' + d.name}>
                          {d.progs.slice().sort((a, b) => a[0].localeCompare(b[0])).map((p, i) => (
                            <li key={i} className={(course && p[1] === course) || (t && norm(p[0]).includes(norm(t))) ? 'is-hit' : undefined}>
                              {p[3] ? <a href={'/programmes/' + p[3]}>{p[0]}</a> : p[0]}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  )
                })
              ) : (
                <li className="cl-none">No college matches. Try another programme or clear a filter.</li>
              )}
            </ul>
            {list.length > shown ? (
              <button type="button" className="cl-showmore" onClick={() => setShown(list.length)}>Show full list ({list.length})</button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}

export function DuCollegesBlock({ block }: { block: any; uid: string }) {
  return <DuColleges title={block?.title} />
}
