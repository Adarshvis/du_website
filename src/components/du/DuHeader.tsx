/**
 * Template 5 (du) header: utility bar, logo row, sticky purple nav with dropdowns, a mobile mega
 * menu overlay and the highlights ticker. Emits the DOM hooks /public/du-assets/js/du.js binds to
 * (.utility__toggle + #quicklinks, .dd > button + .dd__panel, #navrow, #menu + .menu-btn, .contrast,
 * .tsize, .highlights/.marquee).
 */
import React from 'react'
import { A, arr, cx, Img, str, type Any } from './lib'
import { Icon, PausePlay } from './DuIcons'

export function DuHeader({ data }: { data: Any }) {
  const b = data?.branding || {}
  const u = data?.utility || {}
  const quick = arr(u.quickLinks).filter((l: Any) => str(l?.label))
  const nav = arr(data?.nav).filter((n: Any) => str(n?.label))
  const cta = data?.cta || {}
  const search = data?.search || {}
  const hl = data?.highlights || {}
  const hlItems = arr(hl.items).filter((i: Any) => str(i?.label))
  const siteName = str(b.siteName) || 'University of Delhi'

  const Logo = () =>
    b.logo ? <Img media={b.logo} alt={siteName} /> : <span style={{ fontWeight: 600, color: 'var(--c-purple-800)', fontSize: '1.25rem' }}>{siteName}</span>

  const navItem = (n: Any, i: number) => {
    const groups = arr(n.groups).filter((g: Any) => arr(g.links).length)
    if (!groups.length) {
      return (
        <li key={i}>
          <A href={n.url || '#'}>{n.label}</A>
        </li>
      )
    }
    const id = `dd-${i}`
    return (
      <li key={i} className={cx('dd', n.alignRight && 'dd--right')}>
        <button type="button" aria-expanded="false" aria-controls={id}>
          {n.label}
          <Icon name="chevron-down" />
        </button>
        <div className={cx('dd__panel', groups.length > 1 && 'dd__panel--2')} id={id} hidden>
          <ul>
            {groups.flatMap((g: Any, gi: number) =>
              arr(g.links)
                .filter((l: Any) => str(l?.label))
                .map((l: Any, li: number) => (
                  <li key={`${gi}-${li}`}>
                    <A href={l.url}>{l.label}</A>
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
      <header className="site-header">
        {/* utility bar */}
        <div className="ubar">
          <div className="wrap">
            <div className="ubar__in">
              {str(u.recruit?.label) && str(u.recruit?.url) ? (
                <span className="ubar__rec">
                  <A href={u.recruit.url}>{u.recruit.label}</A>
                  <span className="ubar__dot" />
                </span>
              ) : null}
              <div className="quick">
                <button type="button" className="utility__toggle" aria-expanded="false" aria-controls="quicklinks">
                  Quick links
                  <Icon name="chevron-down" />
                </button>
                <div className="quick__menu" id="quicklinks">
                  {quick.map((l: Any, i: number) => (
                    <A key={i} href={l.url}>
                      {l.label}
                    </A>
                  ))}
                </div>
                {quick.slice(0, 5).map((l: Any, i: number) => (
                  <A key={i} href={l.url} className="quick__rec" style={{ display: 'none' }}>
                    {l.label}
                  </A>
                ))}
              </div>
              <div className="tools">
                <span className="tools__home tools__sr">
                  <A href="/">
                    <Icon name="globe" />
                    <span>{siteName}</span>
                  </A>
                </span>
                {str(u.hindiUrl) ? (
                  <span className="lang">
                    <a aria-current="true">EN</a>
                    <A href={u.hindiUrl} newTab>
                      हिं
                    </A>
                  </span>
                ) : null}
                <span className="tsize" aria-label="Text size">
                  <button type="button" data-size="0.9" aria-pressed="false" aria-label="Smaller text">
                    A−
                  </button>
                  <button type="button" data-size="1" aria-pressed="true" aria-label="Default text size">
                    A
                  </button>
                  <button type="button" data-size="up" aria-pressed="false" aria-label="Larger text">
                    A+
                  </button>
                </span>
                <button type="button" className="contrast" aria-pressed="false" aria-label="High contrast">
                  ◐
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* logo row */}
        <div className="logorow">
          <div className="wrap">
            <div className="logorow__in">
              <A href="/" className="logo" aria-label={`${siteName} — home`}>
                <Logo />
              </A>
              <div className="logorow__right">
                <form className="hsearch" action={str(search.action) || '/search'} role="search">
                  <input type="search" name="q" aria-label="Search the website" placeholder={str(search.placeholder) || 'Search'} />
                  <button type="submit" aria-label="Search">
                    <Icon name="search" />
                  </button>
                </form>
                {str(cta.label) && str(cta.url) ? (
                  <A href={cta.url} newTab className="hcta">
                    {cta.label}
                  </A>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* purple nav row (sticky) */}
        <div className="navrow" id="navrow">
          <div className="wrap">
            <div className="navrow__in">
              <A href="/" className="navrow__emblem" aria-label={`${siteName} — home`}>
                <Logo />
              </A>
              <ul className="navrow__menus">{nav.map(navItem)}</ul>
              <div className="navrow__bar">
                <button type="button" className="menu-btn" aria-expanded="false" aria-controls="menu">
                  <Icon name="menu" />
                  Menu
                </button>
              </div>
              <div className="navrow__compact">
                {str(cta.label) && str(cta.url) ? (
                  <A href={cta.url} newTab className="hcta hcta--sm">
                    {cta.label}
                  </A>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* highlights ticker */}
      {hl.enabled !== false && hlItems.length ? (
        <div className="highlights">
          <div className="wrap">
            <div className="highlights__in">
              <span className="highlights__label">{str(hl.label) || 'Highlights'}</span>
              <div className="marquee">
                <ul className="marquee__track">
                  {[0, 1].map((copy) => (
                    <ul key={copy} className="marquee__list" {...(copy === 1 ? { 'aria-hidden': 'true' } : {})}>
                      {hlItems.map((it: Any, i: number) => (
                        <li key={i} className={cx(it.urgent && 'urgent')}>
                          {it.urgent ? <span className="tag">Urgent</span> : null}
                          {str(it.url) ? <A href={it.url}>{it.label}</A> : <span>{it.label}</span>}
                        </li>
                      ))}
                    </ul>
                  ))}
                </ul>
              </div>
              <button type="button" className="marquee__btn" aria-pressed="false" aria-label="Pause highlights">
                <PausePlay />
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* mobile mega-menu overlay */}
      <div className="menu" id="menu" hidden>
        <div className="wrap">
          <div className="menu__top">
            <A href="/" className="logo" aria-label={`${siteName} — home`}>
              <Logo />
            </A>
            <button type="button" className="iconbtn iconbtn--light" data-close="menu" aria-label="Close menu">
              <Icon name="close" />
            </button>
          </div>
          <div className="menu__body">
            <div className="menu__list" role="list">
              {nav.map((n: Any, i: number) => (
                <button key={i} type="button" aria-selected={i === 0}>
                  {n.label}
                  <Icon name="chevron-right" />
                </button>
              ))}
            </div>
            <div className="menu__panels">
              {nav.map((n: Any, i: number) => {
                const groups = arr(n.groups).filter((g: Any) => arr(g.links).length)
                return (
                  <section key={i} id={`menu-${i}`} aria-label={n.label}>
                    <h2>{n.label}</h2>
                    {groups.map((g: Any, gi: number) => (
                      <div key={gi}>
                        {str(g.heading) ? <p className="menu__group">{g.heading}</p> : null}
                        <ul>
                          {arr(g.links)
                            .filter((l: Any) => str(l?.label))
                            .map((l: Any, li: number) => (
                              <li key={li}>
                                <A href={l.url}>{l.label}</A>
                              </li>
                            ))}
                        </ul>
                      </div>
                    ))}
                    {n.url && !groups.length ? (
                      <ul>
                        <li>
                          <A href={n.url}>{n.label}</A>
                        </li>
                      </ul>
                    ) : null}
                  </section>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
