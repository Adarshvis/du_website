'use client'
/**
 * Programmes (port of docs/du-redesign/mockup/programmes.html + programme.html): every programme
 * offered for admission in 2026-27 from the Bulletins of Information, by subject. List: search,
 * level tabs, study-area cards, admission-route chips, A–Z / by-area views; state in the URL.
 * Detail: /programmes/<id>. Styles: `.pg*` / `.pp*` in /du-assets/css/du.css.
 */
import React, { useEffect, useMemo, useState } from 'react'
import DATA from '../../data/du/programmes.json'
import { ExtIcon } from '@/components/du/ExtIcon'
import { handleDirectorySearchSubmit, matchesSearch } from '@/lib/du-match'

type Entry = {
  id: string; name: string; subject: string; area: string; level: string; faculty: string; offeredBy: string; note: string
  deg: string; route: string; bulletin: string; duration: string; alsoNcweb?: boolean; syl?: string; colleges?: [string, number, number][]; oneYearOf?: string
}
const J = DATA as any
const E: Entry[] = J.entries
const AREAS: [string, string][] = J.areas
const ICONS: Record<string, string> = J.icons
const AREA_NAME = Object.fromEntries(AREAS)
const LV: [string, string][] = [['all', 'All'], ['UG', 'Undergraduate'], ['PG', 'Postgraduate'], ['Ph.D.', 'Ph.D.']]
const ROUTES = ['CUET-UG', 'JEE Main', 'CLAT', 'NCET', 'NCWEB', 'CUET-PG', 'One-year PG', 'Ph.D.']
const ORDER: Record<string, number> = { UG: 0, PG: 1, 'Ph.D.': 2 }
const norm = (s: string) => s.toLowerCase().replace(/[.()]/g, '').replace(/\s+/g, ' ')
const cls = (e: Entry) => (e.level === 'Ph.D.' ? 'phd' : e.route === 'One-year PG' ? 'yr' : e.level === 'PG' ? 'pg' : 'ug')
const Icon = ({ k }: { k: string }) => <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: ICONS[k] || '' }} /> // our own SVG strings
export const programmeHref = (id: string) => '/programmes/' + id
export const programmeById = (id: string) => E.find((e) => e.id === id)
/** The syllabi explorer, on DU's UGCF (UG) or PGCF (PG) page, searching this programme's syllabus title words. */
const syllabusHref = (e: Entry) => (e.level === 'UG' ? '/nep-ugcf-2022-syllabi' : '/nep-pgcf-2024-syllabi') + '?q=' + encodeURIComponent(e.syl || e.subject)

type S = { lv: string; area: string; route: string; q: string; view: string }
const EMPTY: S = { lv: 'all', area: '', route: '', q: '', view: 'az' }

export function DuProgrammes({ title }: { title?: string }) {
  const [s, setS] = useState<S>(EMPTY)
  const [ready, setReady] = useState(false)
  const set = (p: Partial<S>) => setS((o) => ({ ...o, ...p }))
  useEffect(() => {
    const P = new URLSearchParams(location.search)
    const n = { ...EMPTY }
    for (const k of Object.keys(n) as (keyof S)[]) if (P.get(k)) n[k] = P.get(k) as string
    setS(n)
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    const u = new URLSearchParams()
    for (const k of Object.keys(s) as (keyof S)[]) if (s[k] && !(k === 'lv' && s[k] === 'all') && !(k === 'view' && s[k] === 'az')) u.set(k, s[k])
    history.replaceState(history.state, '', u.toString() ? '?' + u : location.pathname)
  }, [s, ready])

  const q = s.q.trim()
  const match = (e: Entry, skip?: string) =>
    (skip === 'lv' || s.lv === 'all' || e.level === s.lv) &&
    (skip === 'area' || !s.area || e.area === s.area) &&
    (skip === 'route' || !s.route || e.route === s.route || (s.route === 'NCWEB' && !!e.alsoNcweb)) &&
    (!q || matchesSearch(`${e.subject} ${e.name} ${e.deg}`, q))
  const count = (skip: string, f: (e: Entry) => boolean) => E.filter((e) => match(e, skip) && f(e)).length

  const { hits, bySub, subs, letters } = useMemo(() => {
    const hits = E.filter((e) => match(e))
    const bySub = new Map<string, Entry[]>()
    hits.forEach((e) => { if (!bySub.has(e.subject)) bySub.set(e.subject, []); bySub.get(e.subject)!.push(e) })
    bySub.forEach((l) => l.sort((a, b) => ORDER[a.level] - ORDER[b.level] || Number(a.route === 'One-year PG') - Number(b.route === 'One-year PG')))
    const subs = [...bySub.keys()].sort((a, b) => a.localeCompare(b))
    return { hits, bySub, subs, letters: new Set(subs.map((x) => x[0].toUpperCase())) }
  }, [s]) // eslint-disable-line react-hooks/exhaustive-deps

  const Row = ({ sub }: { sub: string }) => {
    const l = bySub.get(sub)!
    const fac = [...new Set(l.map((e) => e.faculty).filter(Boolean))][0]
    return (
      <li className="pg-row">
        <div className="pg-sub"><b>{sub}</b><small>{fac ? 'Faculty of ' + fac : AREA_NAME[l[0].area]}</small></div>
        <div className="pg-degs">
          {l.map((e) => <a key={e.id} className={'pg-deg ' + cls(e)} href={programmeHref(e.id)} title={e.name + ' (' + e.route + ')'}>{e.deg}</a>)}
        </div>
      </li>
    )
  }
  const filtered = s.area || s.route || q || s.lv !== 'all'

  return (
    <>
      <section className="pg-hero">
        <div className="wrap">
          <h1>{title || 'Programmes'}</h1>
          <form className="pg-search" role="search" onSubmit={handleDirectorySearchSubmit}>
            <label className="sr" htmlFor="pg-q">Search programmes</label>
            <input className="pg-q" id="pg-q" type="search" placeholder="E.g. History, B.Com, M.Sc. Physics, LL.B." autoComplete="off" value={s.q} onChange={(e) => set({ q: e.target.value })} />
            <button type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
            </button>
          </form>
          <div className="pg-tabs" role="group" aria-label="Level">
            {LV.map(([k, t]) => (
              <button key={k} type="button" className="pg-tab" aria-pressed={s.lv === k} onClick={() => set({ lv: k })}>
                {t}<i>{count('lv', (e) => k === 'all' || e.level === k)}</i>
              </button>
            ))}
          </div>
        </div>
      </section>
      <div className="wrap pg">
        <div className="pg-areas" role="group" aria-label="Study area">
          {AREAS.map(([k, t]) => {
            const n = count('area', (e) => e.area === k)
            return (
              <button key={k} type="button" className="pg-area" aria-pressed={s.area === k} hidden={!n && s.area !== k} onClick={() => set({ area: s.area === k ? '' : k })}>
                <Icon k={k} /><b>{t}</b><small>{n} programmes</small>
              </button>
            )
          })}
        </div>
        <div className="pg-tools">
          <div className="pg-routes" role="group" aria-label="Admission route">
            <span>How you get in:</span>
            {ROUTES.map((r) => {
              const n = count('route', (e) => e.route === r || (r === 'NCWEB' && !!e.alsoNcweb))
              return (
                <button key={r} type="button" className="pg-route" aria-pressed={s.route === r} hidden={!n && s.route !== r} onClick={() => set({ route: s.route === r ? '' : r })}>
                  {r}<i>{n}</i>
                </button>
              )
            })}
          </div>
          <div className="pg-bar">
            <div className="pg-view" role="group" aria-label="View">
              <button type="button" aria-pressed={s.view === 'az'} onClick={() => set({ view: 'az' })}>A–Z</button>
              <button type="button" aria-pressed={s.view === 'area'} onClick={() => set({ view: 'area' })}>By study area</button>
            </div>
          </div>
        </div>
        {s.view === 'az' && subs.length ? (
          <nav className="pg-az" aria-label="Jump to letter">
            {[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c) => (letters.has(c) ? <a key={c} href={'#l-' + c}>{c}</a> : <span key={c} aria-hidden="true">{c}</span>))}
          </nav>
        ) : null}
        <div className="pg-meta" aria-live="polite">
          <span>{subs.length}{subs.length === 1 ? ' subject · ' : ' subjects · '}{hits.length}{hits.length === 1 ? ' programme' : ' programmes'}</span>
          {filtered ? <button type="button" onClick={() => set({ lv: 'all', area: '', route: '', q: '' })}>Clear all filters</button> : null}
        </div>
        <div>
          {!subs.length ? (
            <p className="pg-none">No programmes match. Try fewer words or clear the filters.</p>
          ) : s.view === 'area' ? (
            AREAS.filter(([k]) => subs.some((x) => bySub.get(x)![0].area === k)).map(([k, t]) => (
              <section className="pg-group is-area" key={k}>
                <h2><Icon k={k} />{t}</h2>
                <ul className="pg-rows">{subs.filter((x) => bySub.get(x)![0].area === k).map((x) => <Row key={x} sub={x} />)}</ul>
              </section>
            ))
          ) : (
            [...letters].sort().map((c) => (
              <section className="pg-group" id={'l-' + c} key={c}>
                <h2>{c}</h2>
                <ul className="pg-rows">{subs.filter((x) => x[0].toUpperCase() === c).map((x) => <Row key={x} sub={x} />)}</ul>
              </section>
            ))
          )}
        </div>
        <p className="pg-key">
          <span><i className="pg-deg ug">UG</i>Undergraduate</span><span><i className="pg-deg pg">PG</i>Two-year postgraduate</span>
          <span><i className="pg-deg yr">(1 yr)</i>One-year PG (DU four-year graduates)</span><span><i className="pg-deg phd">Ph.D.</i>Doctoral</span>
        </p>
        <p className="pg-src">All programmes offered for admission in 2026-27, as listed in the University&apos;s Bulletins of Information.</p>
      </div>
    </>
  )
}

export function DuProgramme({ id }: { id: string }) {
  const e = programmeById(id)
  if (!e) return null
  const [bName, bUrl] = J.bulletin[e.bulletin] as [string, string]
  const same = E.filter((x) => x.subject === e.subject && x.id !== e.id)
  const facts = ([['Degree', e.deg], ['Level', ({ UG: 'Undergraduate', PG: 'Postgraduate', 'Ph.D.': 'Doctoral' } as Record<string, string>)[e.level]], ['Duration', e.duration], ['Admission', e.route]] as [string, string][])
    .concat(e.faculty ? [['Faculty', 'Faculty of ' + e.faculty]] : [])
    .filter(([, v]) => v)
  const small = { fontSize: '.6em', color: 'var(--c-muted)', fontWeight: 400 }
  return (
    <div className="wrap pp">
      <p className="pp-kicker"><Icon k={e.area} />{AREA_NAME[e.area]}</p>
      <h1>
        {e.name}
        
        {e.route === 'NCWEB' ? <> <small style={small}>(NCWEB)</small></> : null}
      </h1>
      <div className="pp-cta">
        <a className="is-main" href={J.portal[e.route]} target="_blank" rel="noopener noreferrer">Apply on the {e.route} portal <ExtIcon /><span className="sr"> (opens external site)</span></a>
        {e.level !== 'Ph.D.' && e.syl ? <a href={syllabusHref(e)}>Syllabus</a> : null}
        <a href={bUrl} target="_blank" rel="noopener noreferrer">Bulletin (PDF) <ExtIcon /><span className="sr"> (opens external site)</span></a>
      </div>
      <dl className="pp-facts">
        {facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      {e.note ? <p className="pp-note">{e.note}</p> : null}
      <h2>How you get in</h2>
      <p>{J.routeNote[e.route]}.</p>
      {e.route === 'One-year PG' ? (
        <p>Open only to students who completed the four-year UG programme under UGCF 2022 at the University of Delhi (including SOL / NCWEB). Minimum 50% (45% for SC / ST / PwBD).</p>
      ) : null}
      {e.offeredBy ? (
        <>
          <h2>Where it is offered</h2>
          <p>{e.offeredBy.split('; ').map((x, i) => <React.Fragment key={i}>{i ? <br /> : null}{x}</React.Fragment>)}</p>
        </>
      ) : e.colleges ? (
        <>
          <h2>Where it is offered</h2>
          <p>
            {e.colleges.length} college{e.colleges.length === 1 ? '' : 's'} · {e.colleges.reduce((a, c) => a + c[1], 0).toLocaleString('en-IN')} seats in 2026-27.{' '}
            <a href={'/academics/colleges?course=' + encodeURIComponent(e.name)}>Compare colleges&nbsp;→</a>
          </p>
          <ul className="pp-cols">
            {e.colleges.map((c) => <li key={c[0]}><b>{c[0]}{c[2] && !/women/i.test(c[0]) ? <> <i>(women)</i></> : null}</b><span>{c[1]}</span></li>)}
          </ul>
        </>
      ) : e.level === 'UG' && e.route === 'CUET-UG' ? (
        <>
          <h2>Where it is offered</h2>
          <p>Colleges and seats are listed in the CSAS (UG) seat matrix on <a href="https://admission.uod.ac.in/" target="_blank" rel="noopener noreferrer">admission.uod.ac.in</a>.</p>
        </>
      ) : null}
      {e.alsoNcweb ? <p>Also offered through <b>NCWEB</b> for women residing in Delhi.</p> : null}
      {same.length ? (
        <>
          <h2>Other {e.subject} programmes</h2>
          <div className="pg-degs">{same.map((x) => <a key={x.id} className={'pg-deg ' + cls(x)} href={programmeHref(x.id)}>{x.deg}</a>)}</div>
        </>
      ) : null}
      <h2>Source</h2>
      <p className="pp-src">{bName}: <a href={bUrl} target="_blank" rel="noopener noreferrer">download PDF</a>. Eligibility, seats and the full programme description are in the bulletin.</p>
    </div>
  )
}

export function DuProgrammesBlock({ block }: { block: any; uid: string }) {
  return <DuProgrammes title={block?.title} />
}
export function DuProgrammeBlock({ block }: { block: any; uid: string }) {
  return <DuProgramme id={String(block?.programme || '')} />
}
