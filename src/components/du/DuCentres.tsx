'use client'
/**
 * Centres & institutes directory: DU's centres and institutes (du.ac.in Centers/Institutes page), with
 * the programmes the teaching ones run (2026-27 Bulletins) and links to their pages. Same layout and
 * `.dp*` styles as the Departments directory. Data: src/data/du/centres.json
 * (node docs/du-redesign/departments/build-centres.mjs).
 */
import React, { useEffect, useMemo, useState } from 'react'
import DATA from '../../data/du/centres.json'
import { ExtIcon } from '@/components/du/ExtIcon'

type Centre = { id: string; name: string; web: string; page: string; programmes: [string, string, string, string][] }
const C: Centre[] = (DATA as any).centres
const norm = (s: string) => s.toLowerCase().replace(/[.()]/g, '').replace(/\s+/g, ' ')

export function DuCentres({ title }: { title?: string }) {
  const [q, setQ] = useState('')
  const [adm, setAdm] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const P = new URLSearchParams(location.search)
    setQ(P.get('q') || '')
    setAdm(P.get('admissions') === '1')
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    const u = new URLSearchParams()
    if (q) u.set('q', q)
    if (adm) u.set('admissions', '1')
    history.replaceState(history.state, '', u.toString() ? '?' + u : location.pathname)
  }, [q, adm, ready])

  const t = q.trim()
  const passQ = (c: Centre) => !t || norm(c.name).includes(norm(t)) || c.programmes.some((p) => norm(p[3]).includes(norm(t)))
  const list = useMemo(() => C.filter((c) => passQ(c) && (!adm || c.programmes.length)), [t, adm]) // eslint-disable-line react-hooks/exhaustive-deps
  const admCount = C.filter((c) => passQ(c) && c.programmes.length).length

  return (
    <div className="dp">
      <section className="dp-hero">
        <div className="wrap">
          <h1>{title || 'Centres & Institutes'}</h1>
          <form className="dp-search" role="search" onSubmit={(e) => e.preventDefault()}>
            <label className="sr" htmlFor="ct-q">Search centres or programmes</label>
            <input id="ct-q" type="search" placeholder="Centre or programme, e.g. Biomedical, Informatics" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
            <button type="submit" aria-label="Search">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg>
            </button>
          </form>
        </div>
      </section>
      <div className="wrap">
        <div className="dp-grid">
          <div className="dp-sidecol dp-sidecol--always">
            <p className="dp-refine">Refine {list.length} result{list.length === 1 ? '' : 's'}:</p>
            <aside className="dp-side" aria-label="Filters">
              <div className="dp-f">
                <h2>Admissions</h2>
                <label className={'dp-opt' + (admCount ? '' : ' is-zero')}>
                  <input type="checkbox" checked={adm} onChange={(e) => setAdm(e.target.checked)} />
                  <span>Admits students (runs a PG or Ph.D. programme)</span>
                  <small>{admCount}</small>
                </label>
              </div>
            </aside>
            <p className="dp-src">
              Centres and institutes: <a href={(DATA as any).source} target="_blank" rel="noopener noreferrer">du.ac.in</a>. Programmes: the 2026-27 Bulletins of Information (&ldquo;Offered by&rdquo;). Departments are on <a href="/departments">Departments</a>.
            </p>
          </div>
          <div className="dp-main">
            <div className="dp-head">
              <h2 className="dp-cap">Centres &amp; Institutes ({list.length})</h2>
              <div className="dp-meta"><span>{list.filter((c) => c.programmes.length).length} admit students</span></div>
            </div>
            {list.length ? (
              <ul className="dp-list dp-list--flat" aria-live="polite">
                {list.map((c) => (
                  <li className="dp-row" id={'c-' + c.id} key={c.id}>
                    <div>
                      <span className="dp-name">{c.name}</span>
                      {c.programmes.length ? (
                        <div className="dp-progs">
                          {c.programmes.map((p) => (
                            <a key={p[2]} className={'dp-p' + (p[1] === 'Ph.D.' ? ' phd' : '')} href={'/programmes/' + p[2]} title={p[3]}>{p[0]}</a>
                          ))}
                        </div>
                      ) : (
                        <p className="dp-none">Research centre. No programme admission listed in the 2026-27 bulletins</p>
                      )}
                    </div>
                    <div className="dp-contact">
                      {c.page ? <a href={c.page}>Centre page →</a> : null}
                      {c.web ? <a href={c.web} target="_blank" rel="noopener noreferrer">Website <ExtIcon /><span className="sr"> (opens external site)</span></a> : null}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="dp-empty">No centre matches. Try another word or clear the filter.</p>
            )}
            <p className="dp-key"><span><i className="dp-p">M.Sc.</i> Postgraduate</span><span><i className="dp-p phd">Ph.D.</i> Doctoral</span></p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function DuCentresBlock({ block }: { block: any; uid: string }) {
  return <DuCentres title={block?.title} />
}
