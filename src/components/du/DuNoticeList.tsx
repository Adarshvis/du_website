'use client'
/**
 * /news and /events: Syllabi-style ruled table, top search & session tabs, and fully
 * configurable refine sidebar + visual styling. Reads notices attached by withDuNoticeFeeds.
 */
import React, { useEffect, useMemo, useState } from 'react'
import { str, type Any } from './lib'
import { NOTICE_CATEGORIES, categoryLabel } from '@/lib/du-notices'
import { handleDirectorySearchSubmit, matchesSearch } from '@/lib/du-match'
import { isExternalHref } from '@/lib/url'

type NoticeRow = {
  title: string
  url: string
  categoryKey: string
  category: string
  postedOn: string
  ts: number
  date: string
  year: string
  status: 'Current session' | 'Archive'
  isNew: boolean
  isPdf: boolean
}

type DateFmt = 'en-GB' | 'en-US' | 'iso'

const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
const validHex = (v: unknown): string | undefined => {
  const s = typeof v === 'string' ? v.trim() : ''
  return HEX_RE.test(s) ? s : undefined
}

const tpl = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{\{(\w+)\}\}/g, (_m, k) => String(vars[k] ?? ''))

const formatPosted = (iso: string, fmt: DateFmt) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return { date: '', year: '—' }
  const parts = new Intl.DateTimeFormat('en-GB', { year: 'numeric', timeZone: 'Asia/Kolkata' }).formatToParts(d)
  const year = parts.find((p) => p.type === 'year')?.value || '—'
  if (fmt === 'iso') {
    const p2 = new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: 'Asia/Kolkata',
    }).format(d)
    return { date: p2, year }
  }
  const locale = fmt === 'en-US' ? 'en-US' : 'en-GB'
  const date = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  })
    .format(d)
    .replace('Sept', 'Sep')
  return { date, year }
}

const DENSITY_PY: Record<string, string> = {
  compact: '0.62rem',
  comfortable: '1.05rem',
  relaxed: '1.38rem',
}

export function DuNoticeListBlock({ block, uid = 'nl' }: { block: Any; uid?: string }) {
  const events = block?.scope === 'events'
  const tableCfg = block?.tableCfg || {}
  const heroCfg = block?.hero || {}
  const filterCfg = block?.filters || {}
  const catCfg = block?.catFilter || {}
  const yrCfg = block?.yrFilter || {}
  const hlCfg = block?.hlFilter || {}
  const designCfg = block?.design || {}

  const noun = str(tableCfg.noun) || (events ? 'events' : 'notices')
  const rawList: Any[] = Array.isArray(block?.list) ? block.list : []
  const incCats: string[] = Array.isArray(block?.incCats) ? block.incCats.map((c: Any) => String(c || '').trim()).filter(Boolean) : []
  const title = str(block?.title) || (events ? 'Events' : 'Notices & Updates')
  const subtitle = str(heroCfg.subtitle)

  const pageSize = Math.max(5, Math.min(200, Number(tableCfg.pageSize) || 25))
  const pageStep = Math.max(5, Math.min(200, Number(tableCfg.pageStep) || pageSize))
  const dateFmt: DateFmt = tableCfg.dateFmt === 'en-US' || tableCfg.dateFmt === 'iso' ? tableCfg.dateFmt : 'en-GB'

  const showTabs = heroCfg.showTabs !== false
  const showTabCounts = heroCfg.showTabCounts !== false
  const tabAllLabel = str(heroCfg.tabAllLabel) || 'All'
  const tabCurrentLabel = str(heroCfg.tabCurrentLabel) || 'Current session'
  const tabArchiveLabel = str(heroCfg.tabArchiveLabel) || 'Archive'
  const initialTab =
    heroCfg.defaultTab === 'Current session' || heroCfg.defaultTab === 'Archive' ? heroCfg.defaultTab : 'all'

  const showSearch = heroCfg.showSearch !== false
  const searchPlaceholder =
    str(heroCfg.searchPlaceholder) ||
    (events ? 'E.g. conference, workshop, seminar, training' : 'E.g. admissions, exam, convocation, NEP')

  const defaultSort = String(tableCfg.defSort || 'date_desc')
  const initSortCol: 'new' | 'az' = defaultSort.startsWith('title') ? 'az' : 'new'
  const initSortDir: 1 | -1 = defaultSort === 'date_asc' || defaultSort === 'title_desc' ? -1 : 1

  const rows: NoticeRow[] = useMemo(() => {
    const filteredRaw = incCats.length ? rawList.filter((it) => incCats.includes(String(it?.category || ''))) : rawList
    return filteredRaw
      .filter((it) => str(it?.title))
      .map((it) => {
        const { date, year } = formatPosted(String(it.postedOn || ''), dateFmt)
        const parsed = new Date(it.postedOn)
        const cKey = str(it.category)
        return {
          title: str(it.title),
          url: str(it.url),
          categoryKey: cKey,
          category: categoryLabel(cKey) || '—',
          postedOn: str(it.postedOn),
          ts: Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime(),
          date,
          year,
          status: it.archived ? 'Archive' : 'Current session',
          isNew: Boolean(it.isNew),
          isPdf: Boolean(it.isPdf),
        }
      })
  }, [rawList, incCats, dateFmt])

  const [qLive, setQLive] = useState('')
  const [q, setQ] = useState('')
  const [tab, setTab] = useState<'all' | 'Current session' | 'Archive'>(initialTab)
  const [selCat, setSelCat] = useState<Set<string>>(() => new Set())
  const [selYear, setSelYear] = useState<Set<string>>(() => new Set())
  const [onlyNew, setOnlyNew] = useState(false)
  const [onlyPdf, setOnlyPdf] = useState(false)
  const [openFacets, setOpenFacets] = useState<Record<string, boolean>>({
    cat: Boolean(catCfg.defaultExpanded),
    year: Boolean(yrCfg.defaultExpanded),
  })
  const [catSearch, setCatSearch] = useState('')
  const [yrSearch, setYrSearch] = useState('')
  const [sortCol, setSortCol] = useState<'new' | 'az'>(initSortCol)
  const [sortDir, setSortDir] = useState<1 | -1>(initSortDir)
  const [shown, setShown] = useState(pageSize)
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => {
    setShown(pageSize)
  }, [pageSize])

  useEffect(() => {
    const t = setTimeout(() => {
      setQ(qLive)
      setShown(pageSize)
    }, 120)
    return () => clearTimeout(t)
  }, [qLive, pageSize])

  // Honour initial ?category=notifications (e.g. from home tab "All notifications")
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search)
    const rawCat = sp.get('category')
    if (!rawCat) return
    const label = categoryLabel(rawCat) || rawCat
    const matched = rows.find((r) => r.category.toLowerCase() === label.toLowerCase() || r.categoryKey.toLowerCase() === rawCat.toLowerCase())
    if (matched) {
      setSelCat(new Set([matched.category]))
    }
  }, [rows])

  const catTotals = useMemo(() => {
    const counts = new Map<string, number>()
    for (const r of rows) {
      if (r.category && r.category !== '—') counts.set(r.category, (counts.get(r.category) || 0) + 1)
    }
    return counts
  }, [rows])

  const yrTotals = useMemo(() => {
    const counts = new Map<string, number>()
    for (const r of rows) {
      if (/^\d{4}$/.test(r.year)) counts.set(r.year, (counts.get(r.year) || 0) + 1)
    }
    return counts
  }, [rows])

  const allCats = useMemo(() => {
    const keys = [...catTotals.keys()]
    const mode = String(catCfg.sortBy || 'alpha')
    if (mode === 'count') {
      return keys.sort((a, b) => (catTotals.get(b) || 0) - (catTotals.get(a) || 0) || a.localeCompare(b))
    }
    if (mode === 'config') {
      const order = new Map<string, number>(NOTICE_CATEGORIES.map((c, idx) => [c.label, idx]))
      return keys.sort((a, b) => (order.get(a) ?? 999) - (order.get(b) ?? 999) || a.localeCompare(b))
    }
    return keys.sort((a, b) => a.localeCompare(b))
  }, [catTotals, catCfg.sortBy])

  const allYears = useMemo(() => {
    const keys = [...yrTotals.keys()]
    const mode = String(yrCfg.sortBy || 'desc')
    if (mode === 'asc') return keys.sort((a, b) => a.localeCompare(b))
    if (mode === 'count') return keys.sort((a, b) => (yrTotals.get(b) || 0) - (yrTotals.get(a) || 0) || b.localeCompare(a))
    return keys.sort((a, b) => b.localeCompare(a))
  }, [yrTotals, yrCfg.sortBy])

  const filtered = useMemo(() => {
    const out = rows.filter((r) => {
      if (showTabs && tab !== 'all' && r.status !== tab) return false
      if (selCat.size && !selCat.has(r.category)) return false
      if (selYear.size && !selYear.has(r.year)) return false
      if (onlyNew && !r.isNew) return false
      if (onlyPdf && !r.isPdf) return false
      if (q && !matchesSearch(`${r.title} ${r.category} ${r.date}`, q)) return false
      return true
    })
    out.sort((a, b) => {
      if (sortCol === 'az') return sortDir * a.title.localeCompare(b.title)
      return sortDir * (b.ts - a.ts) || a.title.localeCompare(b.title)
    })
    return out
  }, [rows, showTabs, tab, selCat, selYear, onlyNew, onlyPdf, q, sortCol, sortDir])

  const countFor = (which: 'cat' | 'year', val: string): number => {
    let n = 0
    for (const r of rows) {
      if (showTabs && tab !== 'all' && r.status !== tab) continue
      if (q && !matchesSearch(`${r.title} ${r.category} ${r.date}`, q)) continue
      if (onlyNew && !r.isNew) continue
      if (onlyPdf && !r.isPdf) continue
      if (which !== 'cat' && selCat.size && !selCat.has(r.category)) continue
      if (which !== 'year' && selYear.size && !selYear.has(r.year)) continue
      if (which === 'cat' ? r.category === val : r.year === val) n++
    }
    return n
  }

  const hlCounts = useMemo(() => {
    let nNew = 0
    let nPdf = 0
    for (const r of rows) {
      if (showTabs && tab !== 'all' && r.status !== tab) continue
      if (q && !matchesSearch(`${r.title} ${r.category} ${r.date}`, q)) continue
      if (selCat.size && !selCat.has(r.category)) continue
      if (selYear.size && !selYear.has(r.year)) continue
      if (r.isNew) nNew++
      if (r.isPdf) nPdf++
    }
    return { newCount: nNew, pdfCount: nPdf }
  }, [rows, showTabs, tab, q, selCat, selYear])

  const toggleSort = (col: 'new' | 'az') => {
    if (sortCol === col) setSortDir((d) => (d === 1 ? -1 : 1))
    else {
      setSortCol(col)
      setSortDir(1)
    }
  }

  const ariaSort = (col: 'new' | 'az'): 'ascending' | 'descending' | 'none' => {
    if (sortCol !== col) return 'none'
    return col === 'new' ? (sortDir === 1 ? 'descending' : 'ascending') : sortDir === 1 ? 'ascending' : 'descending'
  }

  const toggleSet = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, v: string) => {
    setter((prev) => {
      const next = new Set(prev)
      if (next.has(v)) next.delete(v)
      else next.add(v)
      return next
    })
    setShown(pageSize)
  }

  const chips: Array<{ kind: 'cat' | 'year' | 'new' | 'pdf'; value: string }> = [
    ...[...selCat].map((value) => ({ kind: 'cat' as const, value })),
    ...[...selYear].map((value) => ({ kind: 'year' as const, value })),
    ...(onlyNew ? [{ kind: 'new' as const, value: str(hlCfg.newOnlyLabel) || 'New items only' }] : []),
    ...(onlyPdf ? [{ kind: 'pdf' as const, value: str(hlCfg.pdfOnlyLabel) || 'PDF attachments only' }] : []),
  ]

  const clearAll = () => {
    setSelCat(new Set())
    setSelYear(new Set())
    setOnlyNew(false)
    setOnlyPdf(false)
    setShown(pageSize)
  }

  const currentCount = useMemo(() => rows.filter((r) => r.status === 'Current session').length, [rows])
  const archiveCount = useMemo(() => rows.filter((r) => r.status === 'Archive').length, [rows])

  const hasMultiOrFilteredCats = !events || allCats.length > 1 || incCats.length > 0
  const catEnabled = hasMultiOrFilteredCats && catCfg.enabled !== false && allCats.length > 0
  const yrEnabled = yrCfg.enabled !== false && allYears.length > 0
  const hlEnabled = Boolean(hlCfg.enabled)
  const hasAnyFilterGroup = catEnabled || yrEnabled || hlEnabled
  const showSidebar = filterCfg.showSidebar !== false && hasAnyFilterGroup
  const sidebarPos = filterCfg.sidebarPos === 'right' ? 'right' : 'left'
  const sidebarWidth = Math.max(180, Math.min(380, Number(filterCfg.sidebarWidth) || 230))
  const sidebarSticky = Boolean(filterCfg.sidebarSticky)

  const catPreview = Math.max(1, Number(catCfg.previewCount) || 6)
  const yrPreview = Math.max(1, Number(yrCfg.previewCount) || 6)
  const catFiltered = useMemo(() => {
    const qLower = catSearch.trim().toLowerCase()
    return allCats.filter((v) => {
      if (qLower && !v.toLowerCase().includes(qLower)) return false
      if (catCfg.hideZero && !selCat.has(v) && countFor('cat', v) === 0) return false
      return true
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allCats, catSearch, catCfg.hideZero, selCat, tab, q, onlyNew, onlyPdf, selYear])

  const yrFiltered = useMemo(() => {
    const qLower = yrSearch.trim().toLowerCase()
    return allYears.filter((v) => {
      if (qLower && !v.toLowerCase().includes(qLower)) return false
      if (yrCfg.hideZero && !selYear.has(v) && countFor('year', v) === 0) return false
      return true
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allYears, yrSearch, yrCfg.hideZero, selYear, tab, q, onlyNew, onlyPdf, selCat])

  const visibleCats = openFacets.cat || catSearch.trim() ? catFiltered : catFiltered.slice(0, catPreview)
  const visibleYears = openFacets.year || yrSearch.trim() ? yrFiltered : yrFiltered.slice(0, yrPreview)

  const showCatCol = hasMultiOrFilteredCats && tableCfg.showCatCol !== false
  const showDateCol = tableCfg.showDateCol !== false
  const showNewTag = tableCfg.showNewTag !== false
  const showPdfTag = tableCfg.showPdfTag !== false
  const newTagText = str(tableCfg.newTagText) || 'NEW'
  const pdfTagText = str(tableCfg.pdfTagText) || 'PDF'
  const colTitle = str(tableCfg.colTitle) || 'Title'
  const colCat = str(tableCfg.colCat) || 'Category'
  const colDate = str(tableCfg.colDate) || 'Posted on'
  const exportable = Boolean(tableCfg.exportable)
  const exportLabel = str(tableCfg.exportLabel) || 'Export CSV'

  const colSpan = 1 + (showCatCol ? 1 : 0) + (showDateCol ? 1 : 0)

  const activeTabDisplay =
    tab === 'all' ? (events ? 'All events' : 'All notices') : tab === 'Current session' ? tabCurrentLabel : tabArchiveLabel
  const captionDisplay = str(tableCfg.captionText)
    ? tpl(str(tableCfg.captionText), { count: filtered.length, tab: activeTabDisplay })
    : `${activeTabDisplay} (${filtered.length})`

  const shownCount = Math.min(shown, filtered.length)
  const counterDisplay = tpl(str(tableCfg.counterText) || 'Showing {{shown}} of {{total}} {{noun}}', {
    shown: shownCount,
    total: filtered.length,
    noun,
  })
  const refineDisplay = tpl(str(filterCfg.refineLabel) || 'Refine {{count}} results:', { count: filtered.length })
  const nextChunk = Math.min(pageStep, filtered.length - shown)
  const loadMoreDisplay = tpl(str(tableCfg.loadMoreText) || 'Show {{next}} more', {
    next: nextChunk,
    remaining: filtered.length - shown,
    noun,
  })
  const emptyDisplay = tpl(str(tableCfg.emptyText) || 'No {{noun}} match these filters.', { noun })

  const exportCsv = () => {
    const headers = [colTitle, ...(showCatCol ? [colCat] : []), ...(showDateCol ? [colDate] : []), 'URL']
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`
    const lines = [
      headers.map(esc),
      ...filtered.map((r) => [
        esc(r.title),
        ...(showCatCol ? [esc(r.category)] : []),
        ...(showDateCol ? [esc(r.date || '')] : []),
        esc(r.url || ''),
      ]),
    ]
    const blob = new Blob(['\ufeff' + lines.map((l) => l.join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || noun}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const cssVars: Record<string, string> = {}
  const setColor = (cssKey: string, val: unknown) => {
    const h = validHex(val)
    if (h) cssVars[cssKey] = h
  }
  cssVars['--nl-side-w'] = `${sidebarWidth}px`
  setColor('--nl-hero-bg', designCfg.heroBg)
  setColor('--nl-hero-border', designCfg.heroBorder)
  setColor('--nl-hero-title', designCfg.heroTitleCol)
  setColor('--nl-tab-active', designCfg.tabActiveCol)
  setColor('--nl-search-border', designCfg.searchBorder)
  setColor('--nl-search-btn-bg', designCfg.searchBtnBg)
  setColor('--nl-search-btn-col', designCfg.searchBtnCol)
  setColor('--nl-side-bg', designCfg.sideBg)
  if (validHex(designCfg.sideBorder)) {
    cssVars['--nl-side-border'] = String(designCfg.sideBorder).trim()
    cssVars['--nl-side-bw'] = '1px'
  }
  if (typeof designCfg.sideRadius === 'number' && Number.isFinite(designCfg.sideRadius)) {
    cssVars['--nl-side-r'] = `${Math.max(0, Math.min(32, designCfg.sideRadius))}px`
  }
  setColor('--nl-side-accent', designCfg.sideAccent)
  setColor('--nl-side-head', designCfg.sideHeadCol)
  setColor('--nl-side-text', designCfg.sideTextCol)
  setColor('--nl-side-hover', designCfg.sideHoverBg)
  setColor('--nl-check-col', designCfg.checkColor)
  setColor('--nl-pill-bg', designCfg.pillBg)
  setColor('--nl-pill-col', designCfg.pillCol)
  setColor('--nl-active-pill-bg', designCfg.activePillBg)
  setColor('--nl-active-pill-col', designCfg.activePillCol)
  setColor('--nl-page-bg', designCfg.pageBg)
  setColor('--nl-row-hover', designCfg.rowHoverBg)
  setColor('--nl-row-border', designCfg.rowBorderCol)
  setColor('--nl-link-col', designCfg.linkCol)
  setColor('--nl-new-bg', designCfg.newTagBg)
  setColor('--nl-new-col', designCfg.newTagCol)
  setColor('--nl-pdf-bg', designCfg.pdfTagBg)
  setColor('--nl-pdf-col', designCfg.pdfTagCol)
  setColor('--nl-load-col', designCfg.loadMoreCol)
  if (designCfg.density && DENSITY_PY[designCfg.density]) {
    cssVars['--nl-row-py'] = DENSITY_PY[designCfg.density]
  }

  const rootClasses = ['st', 'st--nl']
  if (filtersOpen) rootClasses.push('is-f')
  if (designCfg.stripedRows) rootClasses.push('st--striped')

  const gridClasses = ['wrap', 'st-grid']
  if (!showSidebar) gridClasses.push('st-grid--noside')
  else if (sidebarPos === 'right') gridClasses.push('st-grid--right')

  const sideId = `st-nside-${uid}`
  const searchInputId = `st-nq-${uid}`

  return (
    <div
      className={rootClasses.join(' ')}
      id={`st-notices-${uid}`}
      style={cssVars as React.CSSProperties}
    >
      <section className="st-hero">
        <div className="wrap">
          <h1>{title}</h1>
          {subtitle ? <p className="st-sub">{subtitle}</p> : null}
          {showTabs ? (
            <div className="st-ltabs" role="group" aria-label={`Filter ${noun} by session`}>
              {(
                [
                  ['all', tabAllLabel, rows.length],
                  ['Current session', tabCurrentLabel, currentCount],
                  ['Archive', tabArchiveLabel, archiveCount],
                ] as const
              ).map(([val, label, count]) => (
                <button
                  key={val}
                  type="button"
                  className="st-ltab"
                  aria-pressed={tab === val}
                  onClick={() => {
                    setTab(val)
                    setShown(pageSize)
                  }}
                >
                  {label}
                  {showTabCounts ? <i>{count}</i> : null}
                </button>
              ))}
            </div>
          ) : null}
          {showSearch ? (
            <form className="st-search" role="search" onSubmit={handleDirectorySearchSubmit}>
              <label className="sr" htmlFor={searchInputId}>
                Search {noun}
              </label>
              <input
                id={searchInputId}
                type="search"
                placeholder={searchPlaceholder}
                autoComplete="off"
                value={qLive}
                onChange={(e) => setQLive(e.target.value)}
              />
              <button type="submit" aria-label="Search">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <circle cx="10.5" cy="10.5" r="6.5" />
                  <path d="M15.5 15.5L21 21" />
                </svg>
              </button>
            </form>
          ) : null}
        </div>
      </section>

      <div className={gridClasses.join(' ')}>
        {showSidebar ? (
          <div className={`st-sidecol${sidebarSticky ? ' st-sidecol--sticky' : ''}`}>
            {refineDisplay ? <p className="st-refine">{refineDisplay}</p> : null}
            <aside className="st-side" id={sideId} aria-label="Filters">
              {catEnabled ? (
                <div className="st-f">
                  <h2>{str(catCfg.heading) || 'Category'}</h2>
                  {catCfg.searchable ? (
                    <input
                      type="search"
                      placeholder={`Filter ${(str(catCfg.heading) || 'category').toLowerCase()}…`}
                      value={catSearch}
                      onChange={(e) => setCatSearch(e.target.value)}
                      aria-label={`Search ${str(catCfg.heading) || 'Category'}`}
                    />
                  ) : null}
                  <div className="st-opts">
                    {visibleCats.map((v) => {
                      const c = countFor('cat', v)
                      return (
                        <label key={v} className={'st-opt' + (c ? '' : ' is-zero')}>
                          <input type="checkbox" checked={selCat.has(v)} onChange={() => toggleSet(setSelCat, v)} />
                          <span title={v}>{v}</span>
                          {catCfg.showCounts !== false ? <small>{c}</small> : null}
                        </label>
                      )
                    })}
                  </div>
                  {!catSearch.trim() && catFiltered.length > catPreview ? (
                    <button
                      type="button"
                      className="st-more"
                      onClick={() => setOpenFacets((o) => ({ ...o, cat: !o.cat }))}
                    >
                      {openFacets.cat
                        ? str(catCfg.showLessLabel) || 'Show less'
                        : tpl(str(catCfg.showAllLabel) || 'Show all ({{count}})', { count: catFiltered.length })}
                    </button>
                  ) : null}
                </div>
              ) : null}

              {yrEnabled ? (
                <div className="st-f">
                  <h2>{str(yrCfg.heading) || 'Year'}</h2>
                  {yrCfg.searchable ? (
                    <input
                      type="search"
                      placeholder={`Filter ${(str(yrCfg.heading) || 'year').toLowerCase()}…`}
                      value={yrSearch}
                      onChange={(e) => setYrSearch(e.target.value)}
                      aria-label={`Search ${str(yrCfg.heading) || 'Year'}`}
                    />
                  ) : null}
                  <div className="st-opts">
                    {visibleYears.map((v) => {
                      const c = countFor('year', v)
                      return (
                        <label key={v} className={'st-opt' + (c ? '' : ' is-zero')}>
                          <input type="checkbox" checked={selYear.has(v)} onChange={() => toggleSet(setSelYear, v)} />
                          <span>{v}</span>
                          {yrCfg.showCounts !== false ? <small>{c}</small> : null}
                        </label>
                      )
                    })}
                  </div>
                  {!yrSearch.trim() && yrFiltered.length > yrPreview ? (
                    <button
                      type="button"
                      className="st-more"
                      onClick={() => setOpenFacets((o) => ({ ...o, year: !o.year }))}
                    >
                      {openFacets.year
                        ? str(yrCfg.showLessLabel) || 'Show less'
                        : tpl(str(yrCfg.showAllLabel) || 'Show all ({{count}})', { count: yrFiltered.length })}
                    </button>
                  ) : null}
                </div>
              ) : null}

              {hlEnabled ? (
                <div className="st-f">
                  <h2>{str(hlCfg.heading) || 'Highlights'}</h2>
                  <div className="st-opts">
                    <label className={'st-opt' + (hlCounts.newCount ? '' : ' is-zero')}>
                      <input
                        type="checkbox"
                        checked={onlyNew}
                        onChange={() => {
                          setOnlyNew((v) => !v)
                          setShown(pageSize)
                        }}
                      />
                      <span>{str(hlCfg.newOnlyLabel) || 'New items only'}</span>
                      {hlCfg.showCounts !== false ? <small>{hlCounts.newCount}</small> : null}
                    </label>
                    <label className={'st-opt' + (hlCounts.pdfCount ? '' : ' is-zero')}>
                      <input
                        type="checkbox"
                        checked={onlyPdf}
                        onChange={() => {
                          setOnlyPdf((v) => !v)
                          setShown(pageSize)
                        }}
                      />
                      <span>{str(hlCfg.pdfOnlyLabel) || 'PDF attachments only'}</span>
                      {hlCfg.showCounts !== false ? <small>{hlCounts.pdfCount}</small> : null}
                    </label>
                  </div>
                </div>
              ) : null}
            </aside>
          </div>
        ) : null}

        <div className="st-main">
          <div className="st-bar">
            <h2 className="st-cap">{captionDisplay}</h2>
            {showSidebar ? (
              <button
                type="button"
                className="st-ftoggle"
                aria-expanded={filtersOpen}
                aria-controls={sideId}
                onClick={() => setFiltersOpen((o) => !o)}
              >
                {str(filterCfg.mobileBtnLabel) || 'Filters'}
                {chips.length ? ` (${chips.length})` : ''}
              </button>
            ) : null}
            <span className="st-count" aria-live="polite">
              {counterDisplay}
            </span>
            {exportable ? (
              <button type="button" className="st-export" onClick={exportCsv}>
                {exportLabel}
              </button>
            ) : null}
          </div>

          <div className="st-chips">
            {chips.map(({ kind, value }) => (
              <button
                key={kind + value}
                type="button"
                className="st-chip"
                aria-label={`Remove ${value}`}
                onClick={() => {
                  if (kind === 'new') {
                    setOnlyNew(false)
                    setShown(pageSize)
                  } else if (kind === 'pdf') {
                    setOnlyPdf(false)
                    setShown(pageSize)
                  } else {
                    toggleSet(kind === 'cat' ? setSelCat : setSelYear, value)
                  }
                }}
              >
                {value} ×
              </button>
            ))}
            {chips.length > 1 ? (
              <button type="button" className="st-chip clear" onClick={clearAll}>
                {str(filterCfg.clearAllLabel) || 'Clear all'}
              </button>
            ) : null}
          </div>

          <table className="st-table">
            <thead>
              <tr>
                <th aria-sort={ariaSort('az')}>
                  <button type="button" className="st-th" onClick={() => toggleSort('az')}>
                    {colTitle}
                  </button>
                </th>
                {showCatCol ? <th>{colCat}</th> : null}
                {showDateCol ? (
                  <th aria-sort={ariaSort('new')}>
                    <button type="button" className="st-th" onClick={() => toggleSort('new')}>
                      {colDate}
                    </button>
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {filtered.length ? (
                filtered.slice(0, shown).map((r, i) => {
                  const ext = isExternalHref(r.url)
                  return (
                    <tr key={(r.url || r.title) + i}>
                      <td>
                        {r.url ? (
                          <a
                            href={r.url}
                            target={ext ? '_blank' : undefined}
                            rel={ext ? 'noopener noreferrer' : undefined}
                          >
                            {r.title}
                          </a>
                        ) : (
                          r.title
                        )}
                        {showNewTag && r.isNew ? <span className="st-tag new">{newTagText}</span> : null}
                        {showPdfTag && r.isPdf ? <span className="st-tag chg">{pdfTagText}</span> : null}
                      </td>
                      {showCatCol ? <td className="st-sub">{r.category}</td> : null}
                      {showDateCol ? <td className="st-dim">{r.date || '—'}</td> : null}
                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan={colSpan} className="st-none">
                    {emptyDisplay}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {shown < filtered.length ? (
            <button type="button" className="st-load" onClick={() => setShown((s) => s + pageStep)}>
              {loadMoreDisplay}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
