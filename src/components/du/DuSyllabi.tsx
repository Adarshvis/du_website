'use client'
/**
 * Syllabi explorer (port of docs/du-redesign/mockup/syllabi.html): every syllabus document DU publishes
 * under Courses & Syllabi, in DU's 9 sections (tabs), with search, Section / Subject / Semester /
 * Category filters, sortable columns and "Show more"; state in the URL. Each of DU's 9 syllabus pages
 * carries this block with its own section preselected. Styles: `.st*` in /du-assets/css/du.css.
 */
import React, { useEffect, useMemo, useState } from 'react'
import DATA from '../../data/du/syllabi.json'
import { handleDirectorySearchSubmit } from '@/lib/du-match'

type Raw = [string, string, string, string, number[], string, string, string, string] // title, level, faculty, subject, semesters, category, date, url, section
const J = DATA as any
const D = (J.docs as Raw[]).map(([t, lv, fac, g, sem, ty, date, url, sec]) => ({ t, lv, fac, g, sem, ty, date, url, sec }))
type Doc = (typeof D)[number]
const LEVELS: string[] = J.levels
const CATS: [string, string][] = J.cats
const SHORT = Object.fromEntries(CATS)
const PROGS_WITH = new Set<string>(J.progsWith)
const TODAY: string = J.today
const NEW_FROM: string = J.newFrom
const PAGE = 30
const ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII']
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const norm = (s: string) => s.toLowerCase().replace(/[.]/g, '')
const fmt = (d: string) => (d ? MON[+d.slice(5, 7) - 1] + ' ' + +d.slice(8) + ', ' + d.slice(0, 4) : '—')

// "+ N updates": later changes DU published for the same subject in the same section (amendments, new
// electives), shown under that subject's syllabus. DU does not link them, so they are matched by section + subject;
// common pools and general notices are never grouped.
const UPDATE_TYPES = new Set(['Change to syllabus', 'New course / elective'])
const groupable = (g: string) => !/general|^common courses/i.test(g)
const UPDATES = new Map<string, Doc[]>()
for (const d of D) if (UPDATE_TYPES.has(d.ty) && d.url && d.date && groupable(d.g)) { const k = d.lv + '|' + d.g; UPDATES.set(k, [...(UPDATES.get(k) || []), d]) }
UPDATES.forEach((l) => l.sort((a, b) => b.date.localeCompare(a.date)))
const updatesOf = (d: Doc) => (d.ty === 'Syllabus' && d.url && d.date && groupable(d.g) ? (UPDATES.get(d.lv + '|' + d.g) || []).filter((u) => u.date > d.date) : [])

type K = 'lv' | 'sec' | 'g' | 'sem' | 'ty'
const F: [K, string, (d: Doc) => string[], string[]?][] = [
  ['lv', 'Level', (d) => [d.lv], LEVELS],
  ['sec', 'Section', (d) => (d.sec ? [d.sec] : [])],
  ['g', 'Subject', (d) => [d.g]],
  ['sem', 'Semester', (d) => d.sem.map((s) => 'Sem ' + ROM[s]), ROM.slice(1).map((r) => 'Sem ' + r)],
  ['ty', 'Category', (d) => [d.ty], CATS.map((c) => c[0])],
]
type Sel = Record<K, Set<string>>
const emptySel = (): Sel => ({ lv: new Set(), sec: new Set(), g: new Set(), sem: new Set(), ty: new Set() })

export function DuSyllabi({ title, level }: { title?: string; level?: string }) {
  const def = level && LEVELS.includes(level) ? level : LEVELS[0]
  const [q, setQ] = useState('')
  const [qLive, setQLive] = useState('')
  const [sort, setSort] = useState('new')
  const [sel, setSel] = useState<Sel>(() => { const s = emptySel(); s.lv.add(def); return s })
  const [shown, setShown] = useState(PAGE)
  const [openF, setOpenF] = useState<Record<string, boolean>>({})
  const [fq, setFq] = useState('')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [openUps, setOpenUps] = useState<Set<string>>(new Set())
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const P = new URLSearchParams(location.search)
    if (P.toString()) {
      const s = emptySel()
      F.forEach(([k]) => P.getAll(k).forEach((v) => s[k].add(v)))
      if (P.get('lv') === null && !P.getAll('lv').length && !P.has('all')) s.lv.add(def)
      setSel(s)
      setQ(P.get('q') || '')
      setQLive(P.get('q') || '')
      setSort(P.get('sort') || 'new')
    }
    setReady(true)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setTimeout(() => { setQ(qLive.trim()); setShown(PAGE) }, 150); return () => clearTimeout(t) }, [qLive])
  useEffect(() => {
    if (!ready) return
    const u = new URLSearchParams()
    if (q) u.set('q', q)
    if (sort !== 'new') u.set('sort', sort)
    F.forEach(([k]) => sel[k].forEach((v) => u.append(k, v)))
    if (!sel.lv.size) u.set('all', '1')
    else if (sel.lv.size === 1 && sel.lv.has(def) && [...u.keys()].length === 1) u.delete('lv') // the page's own section needs no parameter
    history.replaceState(history.state, '', u.toString() ? '?' + u : location.pathname)
  }, [q, sort, sel, ready, def])

  const matchQ = (d: Doc) => {
    const ws = norm(q).split(/\s+/).filter((w) => w && !/^(sem|semester)$/.test(w))
    return ws.every((w) => norm(d.t + ' ' + d.g + ' ' + d.lv).includes(w) || d.sem.includes(ROM.map((r) => r.toLowerCase()).indexOf(w)))
  }
  const pass = (d: Doc, skip?: K) => matchQ(d) && F.every(([k, , get]) => k === skip || !sel[k].size || get(d).some((v) => sel[k].has(v)))
  const update = (fn: (s: Sel) => void) => { setSel((o) => { const n: Sel = { lv: new Set(o.lv), sec: new Set(o.sec), g: new Set(o.g), sem: new Set(o.sem), ty: new Set(o.ty) }; fn(n); return n }); setShown(PAGE) }

  const list = useMemo(
    () => D.filter((d) => pass(d)).sort(sort === 'az' ? (a, b) => a.t.localeCompare(b.t) : sort === 'sub' ? (a, b) => a.g.localeCompare(b.g) || (b.date || '0').localeCompare(a.date || '0') : (a, b) => (b.date || '0').localeCompare(a.date || '0')),
    [q, sort, sel], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const cnt = (lv: string) => D.filter((d) => pass(d, 'lv') && (!lv || d.lv === lv)).length
  const ariaSort = (k: string) => (k === sort ? (sort === 'new' ? 'descending' : 'ascending') : 'none') as 'descending' | 'ascending' | 'none'
  const chips = F.filter(([k]) => k !== 'lv').flatMap(([k]) => [...sel[k]].map((v) => [k, v] as [K, string]))

  const facets = F.map(([k, h, get, order]) => {
    if (k === 'lv') return null // level is chosen with the tabs above the table
    const c = new Map<string, number>()
    D.filter((d) => pass(d, k)).forEach((d) => get(d).forEach((v) => c.set(v, (c.get(v) || 0) + 1)))
    let vals = order ? order.filter((v) => c.has(v) || sel[k].has(v)) : [...new Set([...c.keys(), ...sel[k]])].sort((a, b) => (c.get(b) || 0) - (c.get(a) || 0) || a.localeCompare(b))
    if (!vals.length) return null
    if (k === 'sec' && vals.length < 2 && !sel.sec.size) return null // only when this DU page has more than one section
    if (k === 'sem') {
      return (
        <div className="st-f k-sem" key={k}>
          <h2><label htmlFor="st-sem">{h}</label></h2>
          <select id="st-sem" className="st-sel" value={[...sel.sem][0] || ''} onChange={(e) => update((s) => { s.sem.clear(); if (e.target.value) s.sem.add(e.target.value) })}>
            <option value="">All semesters</option>
            {vals.map((v) => <option key={v} value={v}>{v.replace('Sem ', 'Semester ')} ({c.get(v) || 0})</option>)}
          </select>
        </div>
      )
    }
    if (k === 'g' && fq) vals = vals.filter((v) => norm(v).includes(norm(fq)))
    const lim = openF[k] || (k === 'g' && fq) || k !== 'g' ? vals.length : 5
    return (
      <div className={'st-f k-' + k} key={k}>
        <h2>{h}</h2>
        {k === 'g' ? <input type="search" placeholder="Find subject" aria-label="Find subject" value={fq} onChange={(e) => setFq(e.target.value)} /> : null}
        <div className="st-opts">
          {vals.slice(0, lim).map((v) => (
            <label key={v} className={'st-opt' + (c.get(v) ? '' : ' is-zero')}>
              <input type="checkbox" value={v} checked={sel[k].has(v)} onChange={(e) => update((s) => { e.target.checked ? s[k].add(v) : s[k].delete(v) })} />
              <span title={v}>{v}</span>
              <small>{c.get(v) || 0}</small>
            </label>
          ))}
        </div>
        {vals.length > lim ? (
          <button type="button" className="st-more" onClick={() => setOpenF((o) => ({ ...o, [k]: !o[k] }))}>Show all ({vals.length})</button>
        ) : openF[k] && vals.length > 6 && !fq ? (
          <button type="button" className="st-more" onClick={() => setOpenF((o) => ({ ...o, [k]: !o[k] }))}>Show less</button>
        ) : null}
      </div>
    )
  })

  return (
    <div className={'st' + (filtersOpen ? ' is-f' : '')} id="st">
      <section className="st-hero">
        <div className="wrap">
          <h1>{title || 'Programmes & Syllabi'}</h1>
          <div className="st-ltabs" role="group" aria-label="Syllabus section">
            {[['', 'All'], ...LEVELS.map((l) => [l, l])].map(([v, t]) => (
              <button key={v || 'all'} type="button" className="st-ltab" aria-pressed={v ? sel.lv.has(v) && sel.lv.size === 1 : !sel.lv.size}
                onClick={() => update((s) => { s.lv.clear(); s.sec.clear(); if (v) s.lv.add(v) })}>
                {t}<i>{cnt(v)}</i>
              </button>
            ))}
          </div>
          <form className="st-search" role="search" onSubmit={handleDirectorySearchSubmit}>
            <label className="sr" htmlFor="st-q">Search syllabi</label>
            <input id="st-q" type="search" placeholder="E.g. History, B.Com, Sem VII, Generic Elective" autoComplete="off" value={qLive} onChange={(e) => setQLive(e.target.value)} />
            <button type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
            </button>
          </form>
        </div>
      </section>
      <div className="wrap st-grid">
        <div className="st-sidecol">
          <p className="st-refine">Refine {list.length} results:</p>
          <aside className="st-side" id="st-side" aria-label="Filters">{facets}</aside>
          <nav className="st-naac" aria-label="Programme lists submitted to NAAC">
            <h2>Programme lists (NAAC)</h2>
            <a href="https://www.du.ac.in/uploads/13032018_Naac_PHD.pdf">Ph.D. Programme</a>
            <a href="https://www.du.ac.in/uploads/13032018_Naac_MPhil.pdf">M.Phil. Programme</a>
            <a href="https://www.du.ac.in/uploads/13032018_PG%20Diploma.pdf">PG Diploma Programme</a>
          </nav>
        </div>
        <div className="st-main">
          <div className="st-bar">
            <h2 className="st-cap">{(sel.lv.size === 1 ? [...sel.lv][0] : 'All syllabi') + ' (' + list.length + ')'}</h2>
            <button type="button" className="st-ftoggle" aria-expanded={filtersOpen} aria-controls="st-side" onClick={() => setFiltersOpen((o) => !o)}>Filters</button>
            <span className="st-count" aria-live="polite">Showing {Math.min(shown, list.length)} of {list.length} documents</span>
          </div>
          <div className="st-chips">
            {chips.map(([k, v]) => (
              <button key={k + v} type="button" className="st-chip" aria-label={'Remove ' + v} onClick={() => update((s) => { s[k].delete(v) })}>{v} ×</button>
            ))}
            {chips.length > 1 ? (
              <button type="button" className="st-chip clear" onClick={() => update((s) => { s.sec.clear(); s.g.clear(); s.sem.clear(); s.ty.clear() })}>Clear all</button>
            ) : null}
          </div>
          <table className="st-table">
            <thead>
              <tr>
                <th aria-sort={ariaSort('az')}><button type="button" className="st-th" onClick={() => setSort('az')}>Document</button></th>
                <th aria-sort={ariaSort('sub')}><button type="button" className="st-th" onClick={() => setSort('sub')}>Subject</button></th>
                <th>Sem</th>
                <th>Category</th>
                <th aria-sort={ariaSort('new')}><button type="button" className="st-th" onClick={() => setSort('new')}>Updated</button></th>
              </tr>
            </thead>
            <tbody>
              {list.length ? (
                list.slice(0, shown).map((d, i) => { const ups = updatesOf(d); const upOpen = openUps.has(d.url); return (
                  <React.Fragment key={(d.url || d.t) + i}>
                  <tr>
                    <td>
                      {d.url ? <a href={d.url} target="_blank" rel="noopener noreferrer">{d.t}</a> : <>{d.t}<span className="st-nofile">No file on DU</span></>}
                      {d.date >= NEW_FROM && d.date <= TODAY ? <span className="st-tag new">NEW</span> : null}
                      {ups.length ? (
                        <button type="button" className="st-ups" aria-expanded={upOpen} onClick={() => setOpenUps((s) => { const n = new Set(s); n.has(d.url) ? n.delete(d.url) : n.add(d.url); return n })}>
                          {upOpen ? '−' : '+'} {ups.length} update{ups.length === 1 ? '' : 's'}
                        </button>
                      ) : null}
                    </td>
                    <td className="st-sub">{PROGS_WITH.has(d.g) ? <a className="st-prog" href={'/programmes?q=' + encodeURIComponent(d.g)} title={'Programmes in ' + d.g}>{d.g}</a> : d.g}</td>
                    <td className={'st-dim st-sem' + (d.sem.length ? '' : ' st-empty')}>{d.sem.length ? d.sem.map((s) => ROM[s]).join(', ') : '—'}</td>
                    <td className="st-dim st-ty">{SHORT[d.ty] || d.ty}</td>
                    <td className="st-dim">{fmt(d.date)}</td>
                  </tr>
                  {upOpen ? (
                    <tr className="st-uprow">
                      <td colSpan={5}>
                        <p>Changed or added later for {d.g} ({d.lv}):</p>
                        <ul>{ups.map((u) => <li key={u.url}><a href={u.url} target="_blank" rel="noopener noreferrer">{u.t}</a><span>{SHORT[u.ty] || u.ty} · {fmt(u.date)}</span></li>)}</ul>
                      </td>
                    </tr>
                  ) : null}
                  </React.Fragment>
                ) })
              ) : (
                <tr><td colSpan={5} className="st-none">No documents match. Remove a filter or try fewer words.</td></tr>
              )}
            </tbody>
          </table>
          {list.length > shown ? <button type="button" className="st-load" onClick={() => setShown((n) => n + PAGE)}>Show more</button> : null}
        </div>
      </div>
    </div>
  )
}

export function DuSyllabiBlock({ block }: { block: any; uid: string }) {
  return <DuSyllabi title={block?.title} level={block?.level} />
}
