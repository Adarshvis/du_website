/**
 * Template 5 (du) block renderers. Output matches /public/du-assets/css/du.css and
 * docs/du-redesign/mockup/index.html 1:1, with /public/du-assets/js/du.js handling
 * tabs, show-more, carousel, college filter, and marquee controls.
 */
import { DuDataTable, type SideNav } from './DuDataTable'
import { DuAdmissionsCta } from './DuAdmissionsCta'
import React from 'react'
import { A, arr, cx, hasLink, Head, img, Img, isExternalUrl, Section, str, type Any } from './lib'
import { Icon, BrandIcon, PausePlay } from './DuIcons'
import { DuRichText } from './DuRichText'
import { extractXHandle, extractXStatusUrl, fetchLatestYouTubeVideos, fetchOfficialDuXPosts, isAllowedFacebookUrl, type XPostEmbed } from '@/lib/du-social'

type P = { block: Any; uid: string }

function ExtSR({ href }: { href?: string | null }) {
  return isExternalUrl(href) ? <span className="sr"> (opens external site)</span> : null
}

/* ---- 1. Hero carousel + quick access ------------------------------------------------------ */
export function DuHeroBlock({ block }: P) {
  const slides = arr(block?.slides).filter((s: Any) => str(s?.title))
  const tasks = arr(block?.tasks).filter((t: Any) => str(t?.title))
  return (
    <>
      {str(block?.srTitle) ? <h1 className="sr">{block.srTitle}</h1> : null}
      <section className="hero" aria-roledescription="carousel" aria-label="Highlights from the University">
        <div className="hero__slides" aria-live="off">
          {slides.map((s: Any, i: number) => (
            <div
              key={i}
              className={cx('slide', i === 0 && 'is-active')}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              aria-hidden={i !== 0 ? true : undefined}
            >
              <div className="wrap slide__grid">
                <div className="slide__body">
                  {str(s.chip) ? (
                    <span className={cx('chip', s.chipTone === 'ghost' && 'chip--ghost')}>{s.chip}</span>
                  ) : null}
                  <h2 className={cx('hero__title', str(s.title).length > 52 && 'hero__title--long')}>{s.title}</h2>
                  {str(s.summary) ? <p className="hero__sum">{s.summary}</p> : null}
                  {str(s.button?.label) && str(s.button?.url) ? (
                    <A
                      href={s.button.url}
                      newTab={s.button.newTab}
                      className="btn btn--accent"
                      tabIndex={i === 0 ? undefined : -1}
                    >
                      {s.button.label} <Icon name="chevron-right" size={18} />
                      <ExtSR href={s.button.url} />
                    </A>
                  ) : null}
                </div>
                <div className="slide__media">
                  {str(s.image?.mimeType).startsWith('video/') && str(s.image?.url) ? (
                    // du.js plays the active slide's video and pauses the rest (and honours the pause button)
                    <video
                      className="slide__img"
                      src={s.image.url}
                      muted
                      playsInline
                      autoPlay={i === 0}
                      preload={i === 0 ? 'auto' : 'metadata'}
                      aria-label={str(s.image.alt) || undefined}
                    />
                  ) : (
                    <Img media={s.image} className="slide__img" loading={i === 0 ? 'eager' : 'lazy'} />
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="wrap hero__controls">
          <button type="button" className="hero__pause" aria-pressed="false" aria-label="Pause automatic slide show">
            <PausePlay />
          </button>
          <div className="hero__dots" role="group" aria-label="Choose slide">
            {slides.map((s: Any, i: number) => (
              <button
                key={i}
                type="button"
                aria-label={`Slide ${i + 1}: ${s.title}`}
                {...(i === 0 ? { 'aria-current': 'true' } : {})}
              >
                <span />
              </button>
            ))}
          </div>
          <span className="hero__count" aria-hidden="true">
            <b>1</b> / {slides.length}
          </span>
          <button type="button" className="hero__arrow" data-dir="-1" aria-label="Previous slide">
            <Icon name="chevron-right" size={20} />
          </button>
          <button type="button" className="hero__arrow" data-dir="1" aria-label="Next slide">
            <Icon name="chevron-right" size={20} />
          </button>
        </div>
      </section>

      {tasks.length ? (
        <nav className="qa" aria-label="Quick access">
          <div className="wrap">
            <ul className="qa__list">
              {tasks.map((t: Any, i: number) => (
                <li key={i}>
                  <A href={t.url} className="qa__link">
                    <span className="qa__ico">
                      <Icon name={t.icon || 'arrow-right'} size={26} />
                    </span>
                    <b>{t.title}</b>
                    {str(t.sub) ? <span className="qa__sub">{t.sub}</span> : null}
                    <ExtSR href={t.url} />
                  </A>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      ) : null}
    </>
  )
}

/* ---- 2. Find bar (one search box for the whole site + popular links) ----------------------- */
export function DuFindBlock({ block, uid }: P) {
  const chips = arr(block?.chips).filter((c: Any) => str(c?.label) && !/^departments$/i.test(str(c?.label).trim()))
  const headingId = `${uid}-course-h`
  const inputId = `${uid}-cq`
  return (
    <section className="find" aria-labelledby={headingId}>
      <div className="wrap">
        <form className="findbar" action={str(block?.action) || '/search'} method="get" role="search">
          <div className="findbar__top">
            <h2 id={headingId} className="findbar__title">
              {str(block?.heading) || 'What can we help you find?'}
            </h2>
            <div className="findbar__box">
              <div className="find__field">
                <Icon name="search" size={18} />
                <label className="sr" htmlFor={inputId}>
                  Search
                </label>
                <input
                  id={inputId}
                  name="q"
                  type="search"
                  placeholder={str(block?.placeholder) || 'e.g. B.Com (Hons), Hindu College, admissions'}
                />
              </div>
              <button type="submit" className="btn btn--dark">
                {str(block?.buttonLabel) || 'Search'}
              </button>
            </div>
          </div>
          {chips.length ? (
            <p className="findbar__pop">
              <span>{str(block?.popularLabel) || 'Popular'}:</span>
              {chips.map((c: Any, i: number) => (
                <A key={i} href={c.url} newTab={c.newTab}>
                  {c.label}
                  <ExtSR href={c.url} />
                </A>
              ))}
            </p>
          ) : null}
        </form>
      </div>
    </section>
  )
}

/* ---- 3. Notices + events ------------------------------------------------------------------ */
/** "9 Dec 2026" → day "09", month "Dec" (Indian time, so a notice posted late evening keeps its date). */
const dayMonth = (iso: string) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return { day: '', month: '' }
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'Asia/Kolkata' }).format(d)
  return { day: part({ day: '2-digit' }), month: part({ month: 'short' }).slice(0, 3) } // "Sept" → "Sep", like the other months
}
const feedNotice = (it: Any) => ({ ...dayMonth(it.postedOn), title: it.title, url: it.url, isNew: it.isNew, tag: it.isPdf ? 'PDF' : undefined })
/** Desktop keeps its earlier look: up to 10 notices per tab (6 + "Show more") and 6 events; phones scroll through up to 20. */
const DESKTOP_NOTICES = 10

function noticeTabIcon(label: string): string {
  const k = label.toLowerCase()
  if (k.includes('notification')) return 'clip'
  if (k.includes('press')) return 'document'
  if (k.includes('spotlight')) return 'star'
  if (k.includes('lecture')) return 'users'
  if (k.includes('media')) return 'play'
  return 'award'
}

export function DuNoticesBlock({ block, uid }: P) {
  // live notices (Template 5 → Notices, attached by the page route) or, while that list is empty, the typed-in tabs
  const feed = block?.feed
  const tabs = feed
    ? arr(feed.tabs).map((t: Any) => ({ label: t.label, notices: arr(t.items).map(feedNotice), viewAll: t.viewAll }))
    : arr(block?.tabs).filter((t: Any) => str(t?.label))
  const events = feed ? arr(feed.events?.items).map(feedNotice) : arr(block?.events).filter((e: Any) => str(e?.title))
  const eventsMore = feed ? feed.events?.viewAll : block?.eventsMore
  const tint = block?.sec?.band !== 'white'
  const anchor = str(block?.sec?.anchor) || 'notices'
  const noticesHeadingId = `${uid}-notices-h`
  const eventsHeadingId = `${uid}-events-h`
  const headTitle = str(block?.head?.title) || 'Notices & Updates'
  const headSub =
    str(block?.head?.sub) || 'Stay informed with the latest announcements, notifications and opportunities from the University.'

  return (
    <section className={cx('section', 'ne-sec', tint && 'section--tint')} id={anchor} aria-labelledby={noticesHeadingId}>
      <div className="wrap">
        <div className="ne-head">
          <span className="ne-head__eyebrow">Campus Bulletins</span>
          <h2 id={noticesHeadingId}>{headTitle}</h2>
          <p className="ne-head__sub">{headSub}</p>
        </div>
        <div className="ne">
          <div className="ne__main">
            <div className="tabs" data-tabs="">
              <div className="tabs__list" role="tablist" aria-label="Notice categories">
                {tabs.map((t: Any, i: number) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    id={`${uid}-nt${i}`}
                    aria-controls={`${uid}-np${i}`}
                    aria-selected={i === 0}
                    tabIndex={i === 0 ? 0 : -1}
                  >
                    <Icon name={noticeTabIcon(str(t.label))} size={14} />
                    {t.label}
                  </button>
                ))}
              </div>
              {tabs.map((t: Any, i: number) => {
                const notices = arr(t.notices).filter((n: Any) => str(n?.title))
                const hiddenCount = Math.max(Math.min(notices.length, DESKTOP_NOTICES) - 6, 0)
                return (
                  <div
                    key={i}
                    role="tabpanel"
                    id={`${uid}-np${i}`}
                    aria-labelledby={`${uid}-nt${i}`}
                    hidden={i !== 0}
                    tabIndex={0}
                  >
                    <div className="ne-card">
                      <ol className="notices">
                        {notices.map((n: Any, j: number) => (
                          <li key={j} className="notice">
                            <span className="date" aria-hidden="true">
                              <b>{str(n.day)}</b>
                              {str(n.month)}
                            </span>
                            <div className="notice__text">
                              <A href={n.url}>
                                {n.title}
                                {str(n.day) || str(n.month) ? (
                                  <span className="sr">
                                    {' '}
                                    (Posted {str(n.day)} {str(n.month)})
                                  </span>
                                ) : null}
                                <ExtSR href={n.url} />
                              </A>
                              {n.isNew || str(n.tag) ? (
                                <span className="notice__meta">
                                  {n.isNew ? <span className="tag tag--new">New</span> : null}
                                  {str(n.tag) ? <span className="tag">{n.tag}</span> : null}
                                </span>
                              ) : null}
                            </div>
                            <A href={n.url} className="notice__go" aria-hidden="true" tabIndex={-1}>
                              <Icon name="arrow-right" size={14} />
                            </A>
                          </li>
                        ))}
                      </ol>
                      {str(t.viewAll?.label) && str(t.viewAll?.url) ? (
                        <div className="notices__foot">
                          <A href={t.viewAll.url} newTab={t.viewAll.newTab} className="textlink">
                            {t.viewAll.label} <Icon name="arrow-right" size={15} />
                            <ExtSR href={t.viewAll.url} />
                          </A>
                        </div>
                      ) : null}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {events.length ? (
            <aside className="ne__side" aria-labelledby={eventsHeadingId}>
              <div className="ne-side__head">
                <div className="ne-side__title">
                  <span className="ne-side__ico" aria-hidden="true">
                    <Icon name="calendar" size={18} />
                  </span>
                  <h2 id={eventsHeadingId}>{str(block?.eventsTitle) || 'Latest Events'}</h2>
                </div>
                {str(eventsMore?.label) && str(eventsMore?.url) ? (
                  <A href={eventsMore.url} newTab={eventsMore.newTab} className="ne-side__more">
                    {eventsMore.label} <Icon name="arrow-right" size={14} />
                  </A>
                ) : null}
              </div>
              <ul className="events">
                {events.map((e: Any, i: number) => (
                  <li key={i}>
                    <A href={e.url} className="ev">
                      <span className="ev__date" aria-hidden="true">
                        <b>{str(e.day)}</b>
                        {str(e.month)}
                      </span>
                      <span className="ev__title">
                        {str(e.day) || str(e.month) ? (
                          <span className="sr">
                            Posted {str(e.day)} {str(e.month)}.{' '}
                          </span>
                        ) : null}
                        {e.title}
                      </span>
                      <span className="ev__arrow" aria-hidden="true">
                        <Icon name="arrow-right" size={14} />
                      </span>
                    </A>
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
        </div>
      </div>
    </section>
  )
}

const FOCUS_FOURTH_ITEM: Record<string, { meta: string; title: string; url: string }> = {
  'Recent Activities': {
    meta: '10 SEPTEMBER 2026',
    title: 'National Conference on Science Meets Social Science',
    url: 'https://glimpses.du.ac.in/index.php?/category/431',
  },
  'New Initiatives': {
    meta: 'DIGITAL CAMPUS',
    title: 'Samarth e-Gov & Digital University Campus Initiative',
    url: '/samarthdu',
  },
  Awards: {
    meta: 'RECOGNITION',
    title: 'Institution of Eminence (IoE) & NAAC A++ Accreditation',
    url: '/institution-of-eminence',
  },
  'Global Linkages': {
    meta: 'GLOBAL',
    title: 'Foreign Students Registry & International Admissions',
    url: 'https://fsr.du.ac.in/',
  },
}

/* ---- 4. DU in Focus ----------------------------------------------------------------------- */
export function DuFocusBlock({ block, uid }: P) {
  const tabs = arr(block?.tabs).filter((t: Any) => str(t?.label))
  const headingId = `${uid}-act-h`
  const head = block?.head
  const headTitle = str(head?.title) || 'DU in Focus'
  const headSub = str(head?.subtitle) || 'Events, achievements and milestones from across the University.'
  const headLink = hasLink(head?.link) ? head.link : null
  return (
    <Section sec={block?.sec} className="focus-sec">
      <div className="focus-head">
        <div className="focus-head__left">
          <span className="focus-head__eyebrow">Highlights &amp; Activities</span>
          <h2 id={headingId}>
            {headTitle}
            {str(head?.highlight) ? <span className="h-hi"> {str(head.highlight)}</span> : null}
          </h2>
          {headSub ? <p className="focus-head__sub">{headSub}</p> : null}
        </div>
        {headLink ? (
          <A href={headLink.url} newTab={headLink.newTab} className="focus-head__more">
            {headLink.label} <Icon name="arrow-right" size={16} />
            <ExtSR href={headLink.url} />
          </A>
        ) : null}
      </div>
      <div className="tabs" data-tabs="">
        <div className="tabs__list" role="tablist" aria-label="Activity categories">
          {tabs.map((t: Any, i: number) => (
            <button
              key={i}
              type="button"
              role="tab"
              id={`${uid}-at${i}`}
              aria-controls={`${uid}-ap${i}`}
              aria-selected={i === 0}
              tabIndex={i === 0 ? 0 : -1}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tabs.map((t: Any, i: number) => {
          const f = t.feature || {}
          const rawItems = arr(t.items).filter((it: Any) => str(it?.title))
          const extra = FOCUS_FOURTH_ITEM[str(t.label)]
          const items = rawItems.length < 4 && extra ? [...rawItems, extra].slice(0, 4) : rawItems.slice(0, 4)
          const isConvocation = str(f.title).toLowerCase().includes('103rd annual convocation')
          const summaryText =
            str(f.summary) ||
            (isConvocation
              ? 'The University of Delhi celebrated its 103rd Annual Convocation, honouring the achievements of its graduating students and scholars.'
              : '')
          return (
            <div
              key={i}
              role="tabpanel"
              id={`${uid}-ap${i}`}
              aria-labelledby={`${uid}-at${i}`}
              hidden={i !== 0}
              tabIndex={0}
            >
              <div className="focus">
                <A href={f.url} className="focus__feature">
                  <span className="focus__img">
                    <Img
                      media={
                        isConvocation
                          ? {
                              url: '/du-assets/images/convocation-103.jpg',
                              alt: '103rd Annual Convocation at the University of Delhi',
                            }
                          : f.image
                      }
                    />
                  </span>
                  <span className="focus__body">
                    {str(f.tag) ? (
                      <span className="focus__tag">
                        <span className="focus__tag-dot" aria-hidden="true" />
                        {f.tag}
                      </span>
                    ) : null}
                    {str(f.date) ? (
                      <span className="focus__date">
                        <Icon name="calendar" size={14} />
                        {f.date}
                      </span>
                    ) : null}
                    <span className="focus__title">{f.title}</span>
                    {summaryText ? <span className="focus__sum">{summaryText}</span> : null}
                    <span className="focus__read">
                      Read More <Icon name="arrow-right" size={15} />
                    </span>
                  </span>
                  <svg className="focus__orn" viewBox="0 0 120 120" fill="none" aria-hidden="true">
                    <path d="M24 120V64a36 36 0 0 1 72 0v56" stroke="currentColor" strokeWidth="1.4" />
                    <path d="M40 120V68a20 20 0 0 1 40 0v52" stroke="currentColor" strokeWidth="1.2" />
                    <path d="M56 120V74a4 4 0 0 1 8 0v46" stroke="currentColor" strokeWidth="1" />
                    <circle cx="60" cy="40" r="3" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                  <ExtSR href={f.url} />
                </A>
                <ul className="focus__list">
                  {items.map((it: Any, j: number) => (
                    <li key={j}>
                      <A href={it.url} className="focus__item">
                        <span className="focus__ico" aria-hidden="true">
                          <Icon name="calendar" size={16} />
                        </span>
                        <span className="focus__text">
                          {str(it.meta) ? <span className="story__meta">{it.meta}</span> : null}
                          <span className="focus__ttl">{it.title}</span>
                        </span>
                        <span className="focus__arrow" aria-hidden="true">
                          <Icon name="arrow-right" size={14} />
                        </span>
                        <ExtSR href={it.url} />
                      </A>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )
        })}
      </div>
    </Section>
  )
}

/* ---- 5. Stats ----------------------------------------------------------------------------- */
function StatCrestIcon({ label, icon }: { label: string; icon?: string }) {
  const k = label.toLowerCase()
  const svg = (paths: React.ReactNode) => (
    <svg className="ico" width={34} height={34} viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths}
    </svg>
  )
  if (/established|founded|1922/.test(k)) {
    return svg(<>
      <path d="M3 12 16 6l13 6-13 6-13-6Z" />
      <path d="M8.5 14.8v6.4c0 1.8 3.4 3.3 7.5 3.3s7.5-1.5 7.5-3.3v-6.4" />
      <path d="M26 13.5v7.5" />
      <circle cx="26" cy="22.5" r="1.2" />
    </>)
  }
  if (/facult/.test(k)) {
    return svg(<>
      <path d="M4 12 16 5l12 7H4Z" />
      <path d="M9.5 10.2h13" strokeWidth="1.1" />
      <path d="M6.5 12v12M11 12v12M16 12v12M21 12v12M25.5 12v12" />
      <path d="M4 24h24M3 27h26" />
    </>)
  }
  if (/department/.test(k)) {
    return svg(<>
      <circle cx="16" cy="10.5" r="3.5" />
      <path d="M9.5 24.5c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
      <circle cx="8" cy="13" r="2.6" />
      <path d="M3.5 24.5c0-2.6 2-4.5 4.5-4.5 1.1 0 2.1.3 2.9.9" />
      <circle cx="24" cy="13" r="2.6" />
      <path d="M28.5 24.5c0-2.6-2-4.5-4.5-4.5-1.1 0-2.1.3-2.9.9" />
    </>)
  }
  if (/college/.test(k)) {
    return svg(<>
      <path d="M8 7.5a2.5 2.5 0 0 1 2.5-2.5h11A2.5 2.5 0 0 1 24 7.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 8 7.5Z" />
      <circle cx="10.2" cy="7.5" r="1" />
      <circle cx="21.8" cy="7.5" r="1" />
      <path d="M11 10v13M14.3 10v13M17.7 10v13M21 10v13" />
      <path d="M8.5 23h15M7 26.5h18" />
    </>)
  }
  if (/student/.test(k)) {
    return svg(<>
      <circle cx="16" cy="10.5" r="4" />
      <path d="M7.5 26c0-4.4 3.8-7.5 8.5-7.5s8.5 3.1 8.5 7.5" />
      <path d="M12.5 19.2 16 23l3.5-3.8" />
      <rect x="19" y="21.5" width="4.5" height="3" rx=".6" />
    </>)
  }
  if (/naac|grade|rank|accredit/.test(k)) {
    return svg(<>
      <path d="M16 4.5 18.2 6l2.6-.3 1.3 2.3 2.5.9-.1 2.6 1.8 1.9-1.3 2.3.5 2.6-2.2 1.4-.9 2.5-2.6-.1-1.9 1.7-2.2-1.2-2.2 1.2-1.9-1.7-2.6.1-.9-2.5-2.2-1.4.5-2.6-1.3-2.3 1.8-1.9-.1-2.6 2.5-.9L11.2 5.7 13.8 6 16 4.5Z" />
      <circle cx="16" cy="14" r="4.5" />
      <path d="M12 20.5 10.5 28l5.5-2.6L21.5 28 20 20.5" />
    </>)
  }
  return <Icon name={icon || 'star'} size={30} />
}

export function DuStatsBlock({ block, uid }: P) {
  const items = arr(block?.items).filter((i: Any) => str(i?.value))
  const anchor = str(block?.sec?.anchor)
  const headingId = `${uid}-stats-h`
  const showBg = block?.showBackgroundImage !== false
  const uploadedBg = img(block?.backgroundImage)
  const bgSrc = showBg ? uploadedBg?.src || '/api/du-media/file/college.webp' : null
  const bgColor = str(block?.backgroundColor)
  return (
    <section
      className="stats royal"
      id={anchor || undefined}
      aria-labelledby={headingId}
      style={bgColor ? { background: bgColor } : undefined}
    >
      {bgSrc ? <img className="royal__bg" src={bgSrc} alt="" aria-hidden="true" loading="lazy" /> : null}
      <div className="wrap">
        <header className="royal__head">
          <p className="royal__eyebrow">{str(block?.eyebrow) || 'By the numbers'}</p>
          <h2 id={headingId} className="stats__title">
            {str(block?.kicker) || 'DU at a glance'}
          </h2>
          <p className="royal__tag">{str(block?.tagline) || 'A legacy of excellence, a commitment to the future'}</p>
        </header>
        <ul className="stats__list">
          {items.map((i: Any, k: number) => {
            const linked = Boolean(str(i.url))
            const inner = (
              <>
                <span className="stats__ico">
                  <StatCrestIcon label={str(i.label)} icon={i.icon} />
                </span>
                <b>
                  {i.value}
                  {str(i.suffix) ? <small>{i.suffix}</small> : null}
                </b>
                <span>
                  {i.label}
                  {linked ? (
                    <>
                      {' '}
                      <Icon name="arrow-right" size={16} />
                    </>
                  ) : null}
                </span>
              </>
            )
            return <li key={k}>{linked ? <A href={i.url}>{inner}</A> : inner}</li>
          })}
        </ul>
        <div className="royal__rule" aria-hidden="true"><span /></div>
      </div>
    </section>
  )
}

/* ---- 6. Spotlight ------------------------------------------------------------------------- */
export function DuSpotlightBlock({ block, uid }: P) {
  const items = arr(block?.items).filter((i: Any) => str(i?.heading))
  const head = block?.head || {}
  const hid = `${uid}-spot-h`
  if (!items.length) return null
  return (
    <section className={cx('section rspot royal', block?.sec?.band === 'tint' && 'section--tint')} id={str(block?.sec?.anchor) || undefined} aria-labelledby={hid}>
      <div className="wrap rspot__grid">
        <div className="rspot__intro">
          <p className="royal__eyebrow royal__eyebrow--left">Centenary &amp; Reports</p>
          <h2 id={hid}>{str(head.title) || 'Spotlight'}</h2>
          <p className="royal__tag">{str(head.subtitle) || 'Key moments, milestones and achievements from the University'}</p>
          {hasLink(head.link) ? (
            <A href={head.link.url} newTab={head.link.newTab} className="rspot__more">
              {head.link.label} <Icon name="arrow-right" size={20} />
            </A>
          ) : null}
        </div>
        <div className="rspot__card" data-rspot>
          <div className="rspot__slides" aria-live="polite">
            {items.map((i: Any, k: number) => (
              <article key={k} className={cx('rspot__slide', k === 0 && 'is-active')} aria-hidden={k !== 0 ? true : undefined} aria-label={`${k + 1} of ${items.length}`}>
                <div className="rspot__media">
                  <Img
                    media={
                      str(i.heading).toLowerCase().includes('centenary')
                        ? {
                            url: '/du-assets/images/du-centenary-spotlight.jpg',
                            alt: 'University of Delhi Centenary Celebrations',
                          }
                        : i.image
                    }
                  />
                </div>
                <div className="rspot__body">
                  <p className="rspot__kicker">{str(i.label) || (k === 0 ? 'Featured' : 'Spotlight')}</p>
                  <h3>
                    <A href={i.url}>
                      {i.heading}
                      <ExtSR href={i.url} />
                    </A>
                  </h3>
                  {str(i.text) ? <p>{i.text}</p> : null}
                  {items.length > 1 ? (
                    <button type="button" className="rspot__go" data-rspot-next="" aria-label="Next spotlight story">
                      <Icon name="arrow-right" size={20} />
                    </button>
                  ) : (
                    <span className="rspot__go" aria-hidden="true">
                      <Icon name="arrow-right" size={20} />
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
          {items.length > 1 ? (
            <div className="rspot__dots" role="group" aria-label="Choose a spotlight story">
              {items.map((i: Any, k: number) => (
                <button key={k} type="button" aria-label={`Show story ${k + 1}: ${str(i.heading)}`} aria-current={k === 0 ? 'true' : undefined} data-rspot-dot={k}>
                  <span />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/* ---- 8. Explore (Sydney-style editorial list + featured campus photo & Word of the Day) -------- */
export function DuExploreBlock({ block, uid }: P) {
  const rawItems = arr(block?.items).filter((i: Any) => str(i?.title))
  const word = block?.word
  const head = block?.head
  const headTitle = str(head?.title) || 'Explore the University'
  const headSub =
    str(head?.subtitle) ||
    'From 90 colleges and 86 departments to libraries, student welfare, hostels and statutory disclosures — discover everything across Delhi University.'
  const headLink = hasLink(head?.link) ? head.link : null

  const exploreLinks: { label: string; url: string }[] = [
    { label: str(rawItems[0]?.title) || 'Colleges A–Z', url: str(rawItems[0]?.url) || '/academics/colleges' },
    { label: str(rawItems[1]?.title) || 'Departments by Faculty', url: str(rawItems[1]?.url) || '/academics/departments' },
    { label: 'Libraries & Information Services', url: '/libraries' },
    { label: "Dean Students' Welfare", url: '/dean-students-welfare' },
    { label: 'Hostels & Campus Stay', url: '/hostels-at-university-of-delhi' },
    { label: 'Scholarships & Opportunities', url: '/opportunities-scholarships' },
    { label: str(rawItems[2]?.title) || 'Public Self Disclosure', url: str(rawItems[2]?.url) || '/public-self-disclosure' },
  ]

  return (
    <Section sec={block?.sec} className="explore-sec">
      <div className="explore-syd">
        <div className="explore-syd__left">
          <div className="explore-syd__copy">
            <span className="explore-head__eyebrow">Directory &amp; Resources</span>
            <h2 id={`${uid}-explore-h`}>{headTitle}</h2>
            <p className="explore-syd__intro">{headSub}</p>
            {headLink ? (
              <A href={headLink.url} newTab={headLink.newTab} className="explore-syd__cta">
                {headLink.label} <Icon name="arrow-right" size={16} />
                <ExtSR href={headLink.url} />
              </A>
            ) : null}
          </div>
          {word?.enabled ? (
            <div className="word-banner word-banner--compact">
              <div className="word-banner__meta">
                {str(word.label?.label) ? (
                  <A href={word.label?.url || '#'} className="word-banner__pill">
                    <span lang="hi">{word.label.label}</span>
                    <ExtSR href={word.label?.url} />
                  </A>
                ) : null}
                {str(word.kicker) ? (
                  <span className="word-banner__kicker" lang="hi">
                    {word.kicker}
                  </span>
                ) : null}
              </div>
              <div className="word-banner__term">
                {str(word.hindi) ? <b lang="hi">{word.hindi}</b> : null}
                {str(word.english) ? <span className="word-banner__en">{word.english}</span> : null}
              </div>
            </div>
          ) : null}
        </div>
        <div className="explore-syd__right">
          <ul className="explore-syd__list">
            {exploreLinks.map((lnk, idx) => (
              <li key={idx}>
                <A href={lnk.url} className="explore-syd__row">
                  <span>{lnk.label}</span>
                  <Icon name="chevron-right" size={16} />
                  <ExtSR href={lnk.url} />
                </A>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  )
}

/* ---- 9. Admissions CTA ------------------------------------------------------------------- */
/** Careers & Placements photo (Sydney's half photo, half panel). Made from the CPC's original (4096×2803) at 2000 and 1200px wide. */
const CPC_PHOTO = {
  src: '/du-assets/images/cpc-job-mela-2000.jpg',
  srcSet: '/du-assets/images/cpc-job-mela-1200.jpg 1200w, /du-assets/images/cpc-job-mela-2000.jpg 2000w',
  alt: 'Students at the University of Delhi Job Mela',
}

export function DuCtaBlock({ block, uid }: P) {
  const headingId = `${uid}-cta-h`
  const isPlacements = str(block?.sec?.anchor) === 'placements' || /placements/i.test(str(block?.heading))
  if (isPlacements) {
    // edge to edge and compact: photo on one half, a DU purple panel on the other; on phones the photo, then the panel
    return (
      <section className="section cpc" id={str(block?.sec?.anchor) || 'placements'} aria-labelledby={headingId}>
        <div className="cpc__img">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={CPC_PHOTO.src} srcSet={CPC_PHOTO.srcSet} sizes="(max-width: 767px) 100vw, 53vw" alt={CPC_PHOTO.alt} width={2000} height={1369} loading="lazy" decoding="async" />
        </div>
        <div className="cpc__panel">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="cpc__wm" src="/du-assets/images/cpc-white.png" alt="" aria-hidden="true" loading="lazy" decoding="async" />
          <div className="cpc__in">
            {str(block?.kicker) ? <p className="cpc__kicker">{block.kicker}</p> : null}
            <h2 id={headingId}>{block?.heading}</h2>
            {str(block?.text) ? <p>{block.text}</p> : null}
            {str(block?.button?.label) && str(block?.button?.url) ? (
              <A href={block.button.url} newTab={block.button.newTab} className="cpc__link">
                {block.button.label} <Icon name="arrow-right" size={18} />
                <ExtSR href={block.button.url} />
              </A>
            ) : null}
          </div>
        </div>
      </section>
    )
  }
  return <DuAdmissionsCta block={block} headingId={headingId} />
}

/* ---- 10. Information for ------------------------------------------------------------------- */
export function DuAudienceBlock({ block, uid }: P) {
  const items = arr(block?.items).filter((i: Any) => str(i?.title))
  return (
    <>
      {block?.showMotif !== false ? (
        <div className="wrap" aria-hidden="true">
          <div className="motif" />
        </div>
      ) : null}
      <Section sec={block?.sec}>
        <Head head={block?.head} id={`${uid}-aud-h`} eyebrow="Tailored Gateways" />
        <ul className="aud">
          {items.map((i: Any, k: number) => (
            <li key={k}>
              <A href={i.url} className="aud__link">
                <span className="aud__img">
                  <Img media={i.image} />
                </span>
                <span className={cx('aud__bar', `aud__bar--${i.tone || 't1'}`)}>
                  <span>
                    <b>{i.title}</b>
                    {str(i.sub) ? <small>{i.sub}</small> : null}
                  </span>
                  <span className="aud__go">
                    <Icon name="arrow-right" size={18} />
                  </span>
                </span>
                <ExtSR href={i.url} />
              </A>
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}

/* ---- 11. Pictures & film mosaic ----------------------------------------------------------- */
export function DuMosaicBlock({ block, uid }: P) {
  const f = block?.feature || {}
  const tiles = arr(block?.tiles).filter((t: Any) => str(t?.title))
  return (
    <Section sec={block?.sec}>
      <Head head={block?.head} id={`${uid}-media-h`} eyebrow="Visual Archive" />
      <div className="mosaic">
        <A href={f.url} className="mosaic__tile mosaic__tile--big">
          <Img media={f.image} />
          {f.isVideo ? (
            <span className="mosaic__play">
              <svg className="ico" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 5l11 7-11 7z" />
              </svg>
            </span>
          ) : null}
          <span className="mosaic__body">
            <b>{f.title}</b>
            {str(f.sub) ? <span>{f.sub}</span> : null}
          </span>
          <ExtSR href={f.url} />
        </A>
        {tiles.map((t: Any, k: number) => (
          <A key={k} href={t.url} className="mosaic__tile">
            <Img media={t.image} />
            <span className="mosaic__body">
              <b>{t.title}</b>
              {str(t.sub) ? <span>{t.sub}</span> : null}
            </span>
            <ExtSR href={t.url} />
          </A>
        ))}
      </div>
      {str(block?.more?.label) && str(block?.more?.url) ? (
        <p className="mosaic__more">
          <A href={block.more.url} newTab={block.more.newTab} className="textlink">
            {block.more.label} <Icon name="arrow-right" size={18} />
            <ExtSR href={block.more.url} />
          </A>
        </p>
      ) : null}
    </Section>
  )
}

/* ---- 12. Points of pride ------------------------------------------------------------------ */
function PrideIcon({ idx }: { idx: number }) {
  const s = (paths: React.ReactNode) => (
    <svg className="ico" width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths}
    </svg>
  )
  if (idx === 0) {
    // Heritage Trophy / Eminence Cup with gold star
    return s(<>
      <path d="M8.5 5.5h11v6.2a5.5 5.5 0 0 1-11 0V5.5Z" />
      <path d="M8.5 7.5H5.8a1.8 1.8 0 0 0-1.8 1.8v.9a3 3 0 0 0 3 3h1.6M19.5 7.5h2.7a1.8 1.8 0 0 1 1.8 1.8v.9a3 3 0 0 1-3 3h-1.6" />
      <path d="M14 17.2V21M10 22.5h8" />
      <path d="m14 8.6.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2Z" stroke="#d4a234" fill="#d4a234" strokeWidth="1" />
    </>)
  }
  if (idx === 1) {
    // Classical Temple / NAAC Accreditation Seal with gold emblem
    return s(<>
      <path d="M14 4.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z" />
      <path d="M10.5 16.5 9 23.5l5-2.3 5 2.3-1.5-7" />
      <path d="m14 8 .8 1.6 1.8.3-1.3 1.2.3 1.8-1.6-.9-1.6.9.3-1.8-1.3-1.2 1.8-.3Z" stroke="#d4a234" fill="#d4a234" strokeWidth="1" />
    </>)
  }
  if (idx === 2) {
    // Mortarboard with gold tassel & ranking bars
    return s(<>
      <path d="M3 10.5 14 5.5l11 5-11 5-11-5Z" />
      <path d="M7.5 12.6v5c0 1.6 2.9 2.9 6.5 2.9s6.5-1.3 6.5-2.9v-5" />
      <path d="M23 11.5v6.5" stroke="#d4a234" />
      <circle cx="23" cy="19.2" r="1.2" fill="#d4a234" stroke="#d4a234" />
    </>)
  }
  // Heritage Building with gold flag (DU / Rankings)
  return s(<>
    <path d="M14 3.5v4" stroke="#d4a234" />
    <path d="M14 3.8h3.8l-.8 1.5.8 1.5H14" fill="#d4a234" stroke="#d4a234" strokeWidth="1" />
    <path d="M4.5 11.5 14 7l9.5 4.5h-19Z" />
    <path d="M7 11.5V21M11.5 11.5V21M16.5 11.5V21M21 11.5V21" />
    <path d="M4 21h20M3 23.5h22" />
  </>)
}

function prideHeading(text: string) {
  const words = text.trim().split(/\s+/)
  if (words.length < 2) return text
  const last = words.pop()
  return (
    <>
      {words.join(' ')} <em>{last}</em>
    </>
  )
}

export function DuPrideBlock({ block, uid }: P) {
  const tiles = arr(block?.tiles).filter((t: Any) => str(t?.text))
  const anchor = str(block?.sec?.anchor)
  const headingId = `${uid}-pride-h`
  return (
    <section className="pride" id={anchor || undefined} aria-labelledby={headingId}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="pride__wm" src="/api/du-media/file/college.webp" alt="" aria-hidden="true" loading="lazy" />
      <div className="wrap pride__wrap">
        <header className="pride__head">
          <p className="pride__eyebrow">National Standing</p>
          <h2 id={headingId}>{prideHeading(str(block?.heading) || 'Points of pride')}</h2>
        </header>
        <ul className="pride__list">
          {tiles.map((t: Any, k: number) => (
            <li key={k} className="pride__tile">
              <div className="pride__top">
                <span className="pride__ico">
                  <PrideIcon idx={k % 4} />
                </span>
                <span className="pride__sep" aria-hidden="true" />
              </div>
              <p>{t.text}</p>
              {str(t.button?.label) && str(t.button?.url) ? (
                <A href={t.button.url} newTab={t.button.newTab} className="pride__link">
                  <span>{t.button.label}</span>
                  <span className="pride__go" aria-hidden="true">
                    <Icon name="arrow-right" size={14} />
                  </span>
                  <ExtSR href={t.button.url} />
                </A>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ---- 13. Services ------------------------------------------------------------------------- */
export function DuServicesBlock({ block, uid }: P) {
  const items = arr(block?.items).filter((i: Any) => str(i?.title))
  return (
    <Section sec={block?.sec} className="section--tint">
      <Head head={block?.head} id={`${uid}-svc-h`} eyebrow="Campus Support" />
      <ul className="grid4">
        {items.map((i: Any, k: number) => (
          <li key={k} className="svc">
            <A href={i.url} className="svc__link">
              <span className="svc__img">
                <Img media={i.image} />
              </span>
              <span className="svc__body">
                <span className="svc__title">{i.title}</span>
                <span className="svc__go" aria-hidden="true">
                  <Icon name="arrow-right" size={18} />
                </span>
              </span>
              <ExtSR href={i.url} />
            </A>
          </li>
        ))}
      </ul>
    </Section>
  )
}

/* ---- 14. Social --------------------------------------------------------------------------- */
export async function DuSocialBlock({ block, uid }: P) {
  const cols = arr(block?.cols).filter((c: Any) => str(c?.title))
  const hasXCol = cols.some((c: Any) => str(c.icon).toLowerCase() === 'x' || /x\.com|twitter\.com/i.test(str(c.foot?.url)))
  const xFeedPromise = hasXCol ? fetchOfficialDuXPosts() : Promise.resolve({} as Record<string, XPostEmbed>)

  const resolvedCols = await Promise.all(
    cols.map(async (c: Any) => {
      const staticLinks = arr(c.links).filter((l: Any) => str(l?.label) && str(l?.url))
      const icon = str(c.icon).toLowerCase()
      const footUrl = str(c.foot?.url)

      const isYouTube = icon === 'youtube' || /youtube\.com|youtu\.be/i.test(footUrl)
      if (isYouTube) {
        const liveVideos = await fetchLatestYouTubeVideos(footUrl || staticLinks[0]?.url, 5)
        return { col: c, kind: 'youtube' as const, links: liveVideos.length ? liveVideos : staticLinks, embedUrl: null, xPost: null as XPostEmbed | null }
      }

      const fbUrl = icon === 'facebook' || /facebook\.com/i.test(footUrl) ? isAllowedFacebookUrl(footUrl) : null
      if (fbUrl) {
        const fbBase = fbUrl.replace(/\/$/, '')
        const fbLinks = staticLinks.length
          ? staticLinks
          : [
              { label: 'Official Announcements & Feed', url: fbBase },
              { label: 'Campus Life & Photo Gallery', url: `${fbBase}/photos` },
              { label: 'Events, Seminars & Broadcasts', url: `${fbBase}/videos` },
            ]
        return { col: c, kind: 'facebook' as const, links: fbLinks, embedUrl: fbUrl, xPost: null as XPostEmbed | null }
      }

      const isX = icon === 'x' || /x\.com|twitter\.com/i.test(footUrl)
      if (isX) {
        const directStatus = extractXStatusUrl([footUrl, ...staticLinks.map((l: Any) => l.url)])
        const xFeed = await xFeedPromise
        const handle = extractXHandle(footUrl, str(c.title))
        const livePost = handle ? xFeed[handle] || null : null
        const embedUrl = directStatus || livePost?.url || null
        const xPost: XPostEmbed | null = embedUrl
          ? livePost && livePost.url === embedUrl
            ? livePost
            : { handle: handle || 'x', url: embedUrl, text: livePost?.text || '', author: livePost?.author || str(c.title), date: livePost?.date || '' }
          : null
        return { col: c, kind: 'x' as const, links: staticLinks, embedUrl, xPost }
      }

      return { col: c, kind: 'default' as const, links: staticLinks, embedUrl: null, xPost: null as XPostEmbed | null }
    }),
  )

  return (
    <Section sec={block?.sec}>
      <Head head={block?.head} id={`${uid}-social-h`} eyebrow="Official Channels" />
      <div className="social">
        {resolvedCols.map(({ col: c, kind, links, embedUrl, xPost }, k: number) => {
          const rawDesc = str(c.desc)
          const cleanDesc = /posts load when this section scrolls into view/i.test(rawDesc) ? '' : rawDesc
          const fallbackCopy =
            kind === 'facebook'
              ? 'Official updates and campus announcements from the University of Delhi on Facebook.'
              : kind === 'x'
                ? 'Follow official updates and announcements on X.'
                : ''
          const descToShow = cleanDesc || (!links.length && !embedUrl ? fallbackCopy : '')

          return (
            <div key={k} className="social__col">
              <div className="social__head">
                <span className="social__ico">
                  <BrandIcon platform={kind !== 'default' ? kind : str(c.icon) || 'globe'} size={18} />
                </span>
                <h3>{c.title}</h3>
              </div>
              {kind === 'facebook' && embedUrl ? (
                <div className="social__embed social__embed--fb" data-social-embed="facebook">
                  <div
                    className="fb-page"
                    data-href={embedUrl}
                    data-tabs=""
                    data-width="500"
                    data-small-header="false"
                    data-adapt-container-width="true"
                    data-hide-cover="false"
                    data-show-facepile="false"
                  >
                    <blockquote cite={embedUrl} className="fb-xfbml-parse-ignore">
                      <p className="social__fallback">{cleanDesc || fallbackCopy}</p>
                    </blockquote>
                  </div>
                </div>
              ) : null}
              {kind === 'x' && embedUrl ? (
                <div className="social__embed social__embed--x" data-social-embed="x">
                  <blockquote className="twitter-tweet" data-dnt="true" data-conversation="none">
                    {xPost?.text ? <p>{xPost.text}</p> : null}
                    <a href={embedUrl} target="_blank" rel="noopener noreferrer">
                      {xPost?.date ? `${xPost.author} · ${xPost.date}` : 'View latest post on X'}
                    </a>
                  </blockquote>
                </div>
              ) : null}
              {descToShow ? <p>{descToShow}</p> : null}
              {links.length && !(kind === 'x' && embedUrl) ? (
                <ul>
                  {links.map((l: Any, j: number) => (
                    <li key={j}>
                      <A href={l.url} newTab>
                        {l.label}
                        <ExtSR href={l.url} />
                      </A>
                    </li>
                  ))}
                </ul>
              ) : null}
              {(() => {
                const fLabel = str(c.foot?.label) || (kind === 'youtube' ? 'Watch on YouTube' : '')
                const fUrl = str(c.foot?.url) || (kind === 'youtube' ? 'https://www.youtube.com/c/UnivofDelhi' : '')
                return fLabel && fUrl ? (
                  <div className="social__foot">
                    <A href={fUrl} newTab className="textlink">
                      {fLabel} <Icon name="arrow-right" size={16} />
                      <ExtSR href={fUrl} />
                    </A>
                  </div>
                ) : null
              })()}
            </div>
          )
        })}
      </div>
    </Section>
  )
}

/* ---- 15 / 16 / 17. Generic content -------------------------------------------------------- */
export function DuRichBlock({ block, uid }: P) {
  return (
    <Section sec={block?.sec}>
      <Head head={block?.head} id={`${uid}-rich-h`} />
      <DuRichText data={block?.body} />
    </Section>
  )
}

export function DuHeadingBlock({ block }: P) {
  const Tag = block?.level === 'h3' ? 'h3' : 'h2'
  const anchor = str(block?.anchor)
  return (
    <section className="section du-headblock">
      <div className="wrap">
        <Tag id={anchor || undefined}>{block?.text}</Tag>
      </div>
    </section>
  )
}

export function DuSearchResultsBlock({ block }: P) {
  return (
    <Section sec={block?.sec}>
      <Head head={block?.head} />
      {str(block?.emptyMessage) ? <p>{block.emptyMessage}</p> : null}
    </Section>
  )
}

export function DuTableBlock({ block, uid, sideNav }: P & { sideNav?: SideNav }) {
  const columns = arr<Any>(block?.columns)
    .filter((c) => str(c?.label))
    .map((c) => ({ label: str(c.label), filter: Boolean(c.filter), urlParam: str(c.urlParam) }))
  const rows = arr<Any[]>(block?.rows).filter(Array.isArray)
  if (!columns.length) return null
  const title = str(block?.head?.title)
  const sub = str(block?.head?.subtitle) || str(block?.head?.sub)
  const urlFilters: Record<string, string> = {}
  for (const col of columns) {
    if (col.filter && col.urlParam) urlFilters[col.urlParam] = col.label
  }
  const quickLinks = arr<Any>(block?.quickLinks)
    .filter((l) => str(l?.label) && str(l?.url))
    .map((l) => ({ label: str(l.label), url: str(l.url), newTab: Boolean(l?.newTab) }))
  const headLink = str(block?.head?.link?.label) && str(block?.head?.link?.url)
    ? { label: str(block.head.link.label), url: str(block.head.link.url), newTab: Boolean(block?.head?.link?.newTab) }
    : undefined
  const showStandaloneHero = Boolean(title && !sideNav)
  const headMeta =
    (title && sideNav) || str(block?.head?.highlight) || sub || headLink
      ? {
          title: sideNav ? title || undefined : undefined,
          highlight: str(block?.head?.highlight) || undefined,
          subtitle: sub || undefined,
          linkStyle: str(block?.head?.linkStyle) || undefined,
          link: headLink,
        }
      : undefined
  const band = str(block?.sec?.band) || undefined

  return (
    <div className="st" id={str(block?.sec?.anchor) || undefined}>
      {showStandaloneHero ? (
        <section className="st-hero" aria-labelledby={`${uid}-table-h`}>
          <div className="wrap">
            <h1 id={`${uid}-table-h`}>{title}</h1>
            {sub ? <p className="st-lead">{sub}</p> : null}
          </div>
        </section>
      ) : null}
      <div className="wrap">
        <DuDataTable
          columns={columns}
          rows={rows}
          searchable={block?.searchable !== false}
          exportable={Boolean(block?.exportable)}
          pageSize={Number(block?.pageSize) || 25}
          pageStep={Number(block?.pageStep) || undefined}
          noun={str(block?.noun) || 'entries'}
          title={title || 'table'}
          searchPlaceholder={str(block?.searchPlaceholder) || undefined}
          exportLabel={str(block?.exportLabel) || undefined}
          emptyMessage={str(block?.emptyMessage) || undefined}
          introNote={str(block?.introNote) || undefined}
          quickLinks={quickLinks}
          headMeta={headMeta}
          urlFilters={Object.keys(urlFilters).length ? urlFilters : undefined}
          sideNav={sideNav}
          band={band}
        />
      </div>
    </div>
  )
}
