/**
 * Template 5 (du) header: skip link, utility bar, logo row (with directory buttons), separate sticky
 * purple nav row (with search + directory panels), mobile mega-menu overlay, and highlights ticker.
 * Emits the exact DOM structure expected by /public/du-assets/css/du.css and /public/du-assets/js/du.js.
 */
import React from 'react'
import { A, arr, cx, Img, isExternalUrl, str, type Any } from './lib'
import { Accessibility, Icon, PausePlay } from './DuIcons'
import { DuA11yPanel } from './DuA11yPanel'
import { DuNavActive } from './DuNavActive'

function ExtLabel({ href, label }: { href?: string | null; label: string }) {
  return (
    <>
      {label}
      {isExternalUrl(href) ? <span className="sr"> (opens external site)</span> : null}
    </>
  )
}

export function DuHeader({ data, currentPath }: { data: Any; currentPath?: string }) {
  const b = data?.branding || {}
  const u = data?.utility || {}
  const recognitions = arr(u.recognitions).filter((r: Any) => str(r?.label) && str(r?.url))
  if (!recognitions.length && str(u.recruit?.label) && str(u.recruit?.url)) {
    recognitions.push(u.recruit)
  }
  const quick = arr(u.quickLinks).filter((l: Any) => str(l?.label))
  const directories = arr(data?.directories).filter((d: Any) => str(d?.panelId) && str(d?.buttonLabel))
  const nav = arr(data?.nav).filter((n: Any) => str(n?.label))
  const cta = data?.cta || {}
  const search = data?.search || {}
  const hl = data?.highlights || {}
  const hlItems = arr(hl.items).filter((i: Any) => str(i?.label))
  const siteName = str(b.siteName) || 'University of Delhi'
  const logoAlt = `${siteName} — दिल्ली विश्वविद्यालय`

  const BrandLogo = ({ className }: { className?: string }) =>
    b.logo ? (
      <Img media={b.logo} alt={className ? '' : logoAlt} className={className} />
    ) : (
      <img src="/du-assets/images/logo.png" alt={className ? '' : logoAlt} width={260} height={79} className={className} />
    )

  const CompactEmblem = () =>
    b.emblem ? (
      <Img media={b.emblem} alt="" />
    ) : b.logo ? (
      <img src="/du-assets/images/emblem.png" alt="" width={83} height={79} />
    ) : (
      <img src="/du-assets/images/emblem.png" alt="" width={83} height={79} />
    )

  const navItem = (n: Any, i: number) => {
    const groups = arr(n.groups).filter((g: Any) => arr(g.links).length)
    if (!groups.length) {
      const target = str(n.url) || '#'
      const isCurr = currentPath ? currentPath === target : target === '/' || i === 0
      const isHome = target === '/' || /^home$/i.test(str(n.label))
      return (
        <li key={i} className={cx(isHome && 'navrow__home')}>
          <A href={target} className={cx(isCurr && 'is-current')}>
            {n.label}
          </A>
        </li>
      )
    }
    const id = `dd-${i}`
    const linkLi = (l: Any, k: React.Key) => (
      <li key={k}>
        <A href={l.url}>
          <ExtLabel href={l.url} label={l.label} />
        </A>
      </li>
    )
    const mega = n.mega || {}
    if (mega.enabled) {
      // Buffalo-style mega panel (CSS: .dd--mega / .mega* in du.css; hover + animation in du.js)
      const boxLinks = arr(mega.box?.links).filter((l: Any) => str(l?.label))
      const also = arr(mega.also).filter((l: Any) => str(l?.label))
      return (
        <li key={i} className="dd dd--mega">
          <button type="button" aria-expanded="false" aria-controls={id}>
            {n.label}
            <Icon name="chevron-down" size={14} />
          </button>
          <div className="dd__panel mega" id={id} hidden>
            <div className="wrap mega__in">
              {str(mega.title) ? <p className="mega__title">{mega.title}</p> : null}
              <div
                className={cx('mega__body', boxLinks.length > 0 && 'mega__body--box')}
                style={{ ['--mega-cols' as string]: groups.length } as React.CSSProperties}
              >
                <div className="mega__intro">
                  {mega.image ? <Img media={mega.image} alt={str(mega.imageAlt)} /> : null}
                  {str(mega.intro) ? <p>{mega.intro}</p> : null}
                </div>
                {groups.map((g: Any, gi: number) => (
                  <div className="mega__group" key={gi}>
                    {str(g.heading) ? <p className="mega__h">{g.heading}</p> : null}
                    <ul>{arr(g.links).filter((l: Any) => str(l?.label)).map((l: Any, li: number) => linkLi(l, li))}</ul>
                  </div>
                ))}
                {boxLinks.length ? (
                  <div className="mega__box">
                    {str(mega.box?.heading) ? <p className="mega__boxh">{mega.box.heading}</p> : null}
                    <ul>{boxLinks.map((l: Any, li: number) => linkLi(l, li))}</ul>
                  </div>
                ) : null}
              </div>
            </div>
            {also.length ? (
              <div className="mega__also">
                <div className="wrap">
                  <span>Also in {n.label}:</span>
                  <ul>{also.map((l: Any, li: number) => linkLi(l, li))}</ul>
                </div>
              </div>
            ) : null}
          </div>
        </li>
      )
    }
    const totalLinks = groups.reduce((acc: number, g: Any) => acc + arr(g.links).length, 0)
    const twoCols = groups.length > 1 || totalLinks > 10
    return (
      <li key={i} className={cx('dd', n.alignRight && 'dd--right')}>
        <button type="button" aria-expanded="false" aria-controls={id}>
          {n.label}
          <Icon name="chevron-down" size={14} />
        </button>
        <div className={cx('dd__panel', twoCols && 'dd__panel--2')} id={id} hidden>
          <ul>
            {groups.flatMap((g: Any, gi: number) =>
              arr(g.links)
                .filter((l: Any) => str(l?.label))
                .map((l: Any, li: number) => (
                  <li key={`${gi}-${li}`}>
                    <A href={l.url}>
                      <ExtLabel href={l.url} label={l.label} />
                    </A>
                  </li>
                )),
            )}
          </ul>
        </div>
      </li>
    )
  }

  return (
    <>
      <a className="skip" href="#main">
        Skip to main content
      </a>

      <header className="site-header">
        {/* two columns (mock-up .hdr2): logo on the left across both rows; utility row and directory/search row on the right */}
        <div className="wrap hdr2">
        <A href="/" className="logo hdr2__logo" aria-label={`${siteName} — home`}>
          <BrandLogo />
        </A>
        {/* utility bar */}
        <div className="ubar">
          <div className="ubar__in">
            {recognitions.length ? (
              <span className="ubar__rec">
                {recognitions.map((r: Any, i: number) => (
                  <React.Fragment key={i}>
                    {i > 0 ? (
                      <span className="ubar__dot" aria-hidden="true" />
                    ) : null}
                    <A href={r.url}>
                      <ExtLabel href={r.url} label={r.label} />
                    </A>
                  </React.Fragment>
                ))}
              </span>
            ) : null}

            {quick.length ? (
              <span className="ubar__quick">
                {quick.map((l: Any, i: number) => (
                  <React.Fragment key={i}>
                    {i > 0 || recognitions.length ? <span className="ubar__dot" aria-hidden="true" /> : null}
                    <A href={l.url}>
                      <ExtLabel href={l.url} label={l.label} />
                    </A>
                  </React.Fragment>
                ))}
              </span>
            ) : null}

            <span className="quick">
              <button type="button" className="utility__toggle" aria-expanded="false" aria-controls="quicklinks">
                {str(u.quickLinksLabel) || 'Quick links'}
                <Icon name="chevron-down" size={16} />
              </button>
              <ul id="quicklinks" className="quick__menu">
                {recognitions.map((r: Any, i: number) => (
                  <li key={`rec-${i}`} className="quick__rec">
                    <A href={r.url}>
                      <ExtLabel href={r.url} label={r.label} />
                    </A>
                  </li>
                ))}
                {quick.map((l: Any, i: number) => (
                  <li key={i}>
                    <A href={l.url}>
                      <ExtLabel href={l.url} label={l.label} />
                    </A>
                  </li>
                ))}
              </ul>
            </span>

            <span className="tools" role="group" aria-label="Accessibility and language">
              {/* opens the built-in Accessibility Adjustments panel (DuA11yPanel; behaviour in du.js) */}
              <button
                type="button"
                className="tools__a11y"
                data-a11y-open
                aria-haspopup="dialog"
                aria-expanded="false"
                aria-controls="a11y-panel"
                aria-label="Accessibility options"
                title="Accessibility options"
              >
                <Accessibility size={20} />
              </button>
              <span className="lang" role="group" aria-label="Language switch">
                <button type="button" data-du-lang="hi" lang="hi" aria-label="Hindi" title="हिंदी में देखें" aria-pressed="false">
                  हि
                </button>
                <button type="button" data-du-lang="en" aria-label="English" title="View in English" aria-pressed="true" aria-current="true">
                  EN
                </button>
              </span>
            </span>
          </div>
        </div>

        {/* logo row */}
        <div className="logorow">
          <div className="logorow__in">
            <div className="logorow__right">
              {directories.length ? (
                <div className="dirbtns">
                  {directories.map((d: Any, i: number) => (
                    <button key={i} type="button" aria-expanded="false" aria-controls={d.panelId}>
                      {d.buttonLabel}
                      <Icon name="chevron-down" size={16} />
                    </button>
                  ))}
                </div>
              ) : null}
              <form className="hsearch" action={str(search.action) || '/search'} method="get" role="search">
                <label className="sr" htmlFor="hq">
                  {str(search.placeholder) || 'Search du.ac.in'}
                </label>
                <input id="hq" name="q" type="search" placeholder={str(search.placeholder) || 'Search du.ac.in'} />
                <button type="submit" aria-label="Search">
                  <Icon name="search" size={18} />
                </button>
              </form>
              {str(cta.label) && str(cta.url) ? (
                <A href={cta.url} className="hcta">
                  <ExtLabel href={cta.url} label={cta.label} />
                </A>
              ) : null}
            </div>
          </div>
        </div>
        </div>
      </header>

      {/* purple nav row (sticky direct sibling so header scrolls away cleanly) */}
      <nav className="navrow" id="navrow" aria-label="Main">
        <div className="wrap navrow__in">
          <A href="/" className="navrow__emblem" aria-label={`${siteName} — home`}>
            <CompactEmblem />
          </A>
          <ul className="navrow__menus">{nav.map(navItem)}</ul>
          <div className="navrow__bar">
            <button type="button" className="menu-btn" aria-expanded="false" aria-controls="menu">
              <Icon name="menu" size={20} />
              Menu
            </button>
          </div>
          <div className="navrow__compact">
            <button type="button" className="iconbtn iconbtn--light" aria-expanded="false" aria-controls="p-search">
              <Icon name="search" size={20} />
              <span className="sr">Search</span>
            </button>
            {str(cta.label) && str(cta.url) ? (
              <A href={cta.url} className="hcta hcta--sm">
                <ExtLabel href={cta.url} label={cta.label} />
              </A>
            ) : null}
          </div>
        </div>

        <div className="panel" id="p-search" hidden>
          <div className="wrap">
            <form className="search" action={str(search.action) || '/search'} method="get" role="search">
              <label htmlFor="q">{str(search.placeholder) || `Search ${siteName}`}</label>
              <div className="search__row">
                <input id="q" name="q" type="search" placeholder="Admissions, syllabus, a college name…" />
                <button type="submit" className="btn btn--primary">
                  <Icon name="search" size={18} /> Search
                </button>
              </div>
            </form>
          </div>
        </div>

        {directories.map((d: Any, di: number) => {
          const groups = arr(d.groups).filter((g: Any) => str(g?.heading))
          const cols = str(d.columns) || '4'
          return (
            <div key={di} className="panel" id={d.panelId} hidden>
              <div className="wrap">
                <div className="panel__head">
                  <h2>{d.panelTitle}</h2>
                  <button type="button" className="iconbtn" data-close={d.panelId}>
                    <Icon name="close" size={20} />
                    <span className="sr">Close {d.panelTitle}</span>
                  </button>
                </div>
                <div className="panel__grid" style={{ ['--cols' as string]: cols }}>
                  {groups.map((g: Any, gi: number) => (
                    <div key={gi} className="panel__group">
                      <h3>{g.heading}</h3>
                      <ul>
                        {arr(g.links)
                          .filter((l: Any) => str(l?.label))
                          .map((l: Any, li: number) => (
                            <li key={li}>
                              <A href={l.url}>
                                <ExtLabel href={l.url} label={l.label} />
                              </A>
                            </li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}
      </nav>

      {/* mobile mega-menu overlay */}
      <DuNavActive />
      <div className="menu" id="menu" hidden role="dialog" aria-modal="true" aria-label="Main menu">
        <div className="wrap">
          <div className="menu__top">
            <A href="/" className="menu__brand" aria-label={`${siteName} — home`}>
              <CompactEmblem />
              <span className="menu__brand-text">
                <span className="menu__brand-hi" lang="hi">
                  दिल्ली विश्&#x200D;वविद्यालय
                </span>
                <span className="menu__brand-en">{siteName}</span>
              </span>
            </A>
            <button type="button" className="iconbtn iconbtn--light menu__close" data-close="menu" aria-label="Close navigation menu">
              <Icon name="close" size={20} />
              <span className="menu__close-lbl">Close</span>
            </button>
          </div>
          <div className="menu__body">
            <div className="menu__home">
              <form className="menu__search" action={str(search.action) || '/search'} method="get" role="search">
                <label className="sr" htmlFor="menu-q">
                  Search {siteName}
                </label>
                <input id="menu-q" name="q" type="search" placeholder="Search programmes, colleges, notices…" />
                <button type="submit" aria-label="Search">
                  <Icon name="search" size={18} />
                </button>
              </form>
              <ul className="menu__list" role="tablist" aria-orientation="vertical">
              {directories.map((d: Any, di: number) => (
                <li key={`dir-${di}`} role="presentation" className={cx(di === directories.length - 1 && 'menu__dir-end')}>
                  <button type="button" role="tab" id={`mt-d${di}`} aria-controls={`mp-d${di}`} aria-selected={di === 0}>
                    {d.buttonLabel}
                    <Icon name="arrow-right" size={22} />
                  </button>
                </li>
              ))}
              {nav.map((n: Any, ni: number) => {
                const groups = arr(n.groups).filter((g: Any) => arr(g.links).length)
                const mega = n.mega || {}
                const hasMegaExtra =
                  mega.enabled &&
                  (arr(mega.box?.links).some((l: Any) => str(l?.label)) ||
                    arr(mega.also).some((l: Any) => str(l?.label)))
                if (!groups.length && !hasMegaExtra && str(n.url)) {
                  const target = str(n.url)
                  const isCurr = currentPath ? currentPath === target : target === '/'
                  return (
                    <li key={`nav-${ni}`} role="presentation">
                      <A href={target} className="menu__direct" aria-current={isCurr ? 'page' : undefined}>
                        {n.label}
                        <Icon name="arrow-right" size={22} />
                      </A>
                    </li>
                  )
                }
                return (
                  <li key={`nav-${ni}`} role="presentation">
                    <button
                      type="button"
                      role="tab"
                      id={`mt-${ni}`}
                      aria-controls={`mp-${ni}`}
                      aria-selected={directories.length === 0 && ni === 0}
                    >
                      {n.label}
                      <Icon name="arrow-right" size={22} />
                    </button>
                  </li>
                )
              })}
              </ul>
              {/* phones: the shortcuts from the header rows above, so the menu works on its own */}
              <div className="menu__extra">
                {str(cta.label) && str(cta.url) ? (
                  <A href={cta.url} className="hcta">
                    <ExtLabel href={cta.url} label={cta.label} />
                  </A>
                ) : null}
                <ul>
                  {recognitions.map((r: Any, i: number) => (
                    <li key={i}>
                      <A href={r.url}>
                        <ExtLabel href={r.url} label={r.label} />
                      </A>
                    </li>
                  ))}
                  <li>
                    <A href={str(u.srAccess?.url) || '/screen-reader-access'}>
                      {str(u.srAccess?.label) || 'Screen reader access'}
                    </A>
                  </li>
                </ul>
              </div>
            </div>
            <div className="menu__panels">
              <button type="button" className="menu__back" data-menu-back="">
                <Icon name="chevron-right" size={20} />
                Main menu
              </button>
              {directories.map((d: Any, di: number) => (
                <div key={`dirp-${di}`} role="tabpanel" id={`mp-d${di}`} aria-labelledby={`mt-d${di}`} hidden={di !== 0}>
                  <h2>{d.panelTitle}</h2>
                  {arr(d.groups)
                    .filter((g: Any) => str(g?.heading) && arr(g.links).some((l: Any) => str(l?.label)))
                    .map((g: Any, gi: number) => (
                      <React.Fragment key={gi}>
                        <h3 className="menu__group">{g.heading}</h3>
                        <ul>
                          {arr(g.links)
                            .filter((l: Any) => str(l?.label))
                            .map((l: Any, li: number) => (
                              <li key={li}>
                                <A href={l.url}>
                                  <ExtLabel href={l.url} label={l.label} />
                                </A>
                              </li>
                            ))}
                        </ul>
                      </React.Fragment>
                    ))}
                </div>
              ))}
              {nav.map((n: Any, ni: number) => {
                const groups = arr(n.groups).filter((g: Any) => arr(g.links).some((l: Any) => str(l?.label)))
                const mega = n.mega || {}
                const boxLinks = mega.enabled ? arr(mega.box?.links).filter((l: Any) => str(l?.label)) : []
                const alsoLinks = mega.enabled ? arr(mega.also).filter((l: Any) => str(l?.label)) : []
                if (!groups.length && !boxLinks.length && !alsoLinks.length && str(n.url)) return null
                const isFirst = directories.length === 0 && ni === 0
                return (
                  <div key={`navp-${ni}`} role="tabpanel" id={`mp-${ni}`} aria-labelledby={`mt-${ni}`} hidden={!isFirst}>
                    <h2>{n.label}</h2>
                    {mega.enabled && str(mega.intro) ? <p className="menu__intro">{mega.intro}</p> : null}
                    {groups.map((g: Any, gi: number) => (
                      <React.Fragment key={gi}>
                        {str(g.heading) ? <h3 className="menu__group">{g.heading}</h3> : null}
                        <ul>
                          {arr(g.links)
                            .filter((l: Any) => str(l?.label))
                            .map((l: Any, li: number) => (
                              <li key={li}>
                                <A href={l.url}>
                                  <ExtLabel href={l.url} label={l.label} />
                                </A>
                              </li>
                            ))}
                        </ul>
                      </React.Fragment>
                    ))}
                    {boxLinks.length ? (
                      <>
                        {str(mega.box?.heading) ? <h3 className="menu__group">{mega.box.heading}</h3> : null}
                        <ul>
                          {boxLinks.map((l: Any, li: number) => (
                            <li key={`box-${li}`}>
                              <A href={l.url}>
                                <ExtLabel href={l.url} label={l.label} />
                              </A>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : null}
                    {alsoLinks.length ? (
                      <>
                        <h3 className="menu__group">Also in {n.label}</h3>
                        <ul>
                          {alsoLinks.map((l: Any, li: number) => (
                            <li key={`also-${li}`}>
                              <A href={l.url}>
                                <ExtLabel href={l.url} label={l.label} />
                              </A>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : null}
                    {n.url && !groups.length && !boxLinks.length && !alsoLinks.length ? (
                      <p>
                        <A href={n.url}>Go to {n.label}</A>
                      </p>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      <DuA11yPanel srAccessUrl={str(u.srAccess?.url) || undefined} />

      {/* highlights ticker */}
      {hl.enabled !== false && hlItems.length ? (
        <div className="highlights" role="region" aria-label={str(hl.label) || 'Highlights'}>
          <div className="wrap highlights__in">
            <span className="highlights__label">{str(hl.label) || 'Highlights'}</span>
            <div className="marquee">
              <div className="marquee__track">
                {[0, 1].map((copy) => (
                  <ul
                    key={copy}
                    className="marquee__list"
                    aria-hidden={copy === 1 ? true : undefined}
                    inert={copy === 1 ? true : undefined}
                  >
                    {hlItems.map((it: Any, i: number) => (
                      <li key={i} className={cx(it.urgent && 'urgent')}>
                        {it.urgent ? <b className="tag">Urgent</b> : null}
                        {it.urgent ? ' ' : null}
                        {str(it.url) ? (
                          <A href={it.url}>
                            <ExtLabel href={it.url} label={it.label} />
                          </A>
                        ) : (
                          <span>{it.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
            <button type="button" className="marquee__btn" aria-pressed="false" aria-label="Pause highlights">
              <PausePlay />
            </button>
          </div>
        </div>
      ) : null}
    </>
  )
}
