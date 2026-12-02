/**
 * Template 3 header (navy bar, hanging logo flag, mega panels, "Info for", search overlay, mobile
 * drawer) and footer. Panels open on hover / focus via CSS; ub.js adds click toggles, Escape and
 * outside-click closing. Everything is plain links without JS.
 */
import React from 'react'
import { FooterOsmMap } from '../FooterOsmMap'
import { UbIcon, UbMark } from './icons'
import { A, ChevList, Img, arr, cx, mediaDoc, str, type Any } from './parts'

function Brand({ h }: { h: Any }) {
  const name = str(h?.siteName) || 'University Name'
  const logo = mediaDoc(h?.logo)
  const isRound = Boolean(logo?.width && logo?.height && Number(logo.width) / Number(logo.height) < 1.25)
  return (
    <A href="/" className="ub-flag" aria-label={`${name} home`}>
      {logo ? (
        <Img media={logo} className={cx('ub-flag__logo', h?._bridgedHeaderLogo && 'ub-flag__logo--badge', h?._bridgedHeaderLogo && isRound && 'ub-flag__logo--round')} alt="" />
      ) : (
        <UbMark className="ub-flag__mark" />
      )}
      <span className="ub-flag__name">{name}</span>
      {h?.tagline && <span className="ub-flag__tag">{h.tagline}</span>}
    </A>
  )
}

function SearchForm({ h, id }: { h: Any; id: string }) {
  return (
    <form className="ub-searchform" action={str(h?.search?.actionUrl) || '/search'} role="search">
      <label className="ub-sr" htmlFor={id}>
        Search
      </label>
      <input id={id} name={str(h?.search?.param) || 'q'} placeholder="Search" />
      <button type="submit" aria-label="Search">
        <UbIcon name="search" />
      </button>
    </form>
  )
}

function Mega({ n }: { n: Any }) {
  const groups = arr(n.groups).filter((g: Any) => arr(g.links).length)
  const more = arr(n.more).filter((l: Any) => l.url)
  return (
    <div className="ub-mega">
      {n.headline && <p className="ub-mega__head">{n.url ? <A href={n.url}>{n.headline}</A> : n.headline}</p>}
      <div className="ub-mega__body">
        {(mediaDoc(n.image) || n.intro) && (
          <div className="ub-mega__intro">
            {mediaDoc(n.image) && <Img media={n.image} className="ub-mega__img" alt={str(n.imageAlt)} decorative={!str(n.imageAlt)} size="thumbnail" />}
            {n.intro && <p>{n.intro}</p>}
          </div>
        )}
        {groups.map((g: Any, i) => (
          <div key={g.id || i} className="ub-mega__group">
            {g.title && <p className="ub-mega__title">{g.title}</p>}
            <ChevList items={g.links} />
            {str(g.button?.label) && str(g.button?.url) && (
              <A href={g.button.url} className="ub-mega__btn">
                {g.button.label}
              </A>
            )}
          </div>
        ))}
      </div>
      {more.length > 0 && (
        <div className="ub-mega__more">
          <span>You may also be interested in:</span>
          <ChevList items={more} />
        </div>
      )}
    </div>
  )
}

/** Items shown in the bar; the rest live behind the Menu button (all are in the drawer). */
const BAR_MAX = 5

export function UbHeader({ h }: { h: Any }) {
  const nav = arr(h?.nav).filter((n: Any) => n.label)
  const info = arr(h?.infoFor?.links).filter((l: Any) => l.url)
  const ctas = arr(h?.ctas).filter((l: Any) => l.url)
  const hasPanel = (n: Any) => Boolean(n.headline || arr(n.groups).length || mediaDoc(n.image) || str(n.intro))
  return (
    <header className="ub-hd" data-many="true">
      <a className="ub-skip" href="#main">
        Skip to content
      </a>
      <div className="ub-hd__bar">
        <div className="ub-wrap ub-hd__inner">
          <Brand h={h} />
          <nav className="ub-nav" aria-label="Main">
            <ul className="ub-nav__list">
              {nav.slice(0, BAR_MAX).map((n: Any, i) => (
                <li key={n.id || i} className="ub-nav__item" data-ub-menu>
                  {hasPanel(n) ? (
                    <>
                      <button type="button" className="ub-nav__link" aria-expanded="false" data-ub-toggle>
                        {n.label}
                      </button>
                      <Mega n={n} />
                    </>
                  ) : (
                    <A href={n.url} className="ub-nav__link">
                      {n.label}
                    </A>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="ub-hd__tools">
            <button type="button" className="ub-roundbtn" data-ub-open="ub-search" aria-controls="ub-search" aria-expanded="false" aria-label="Search">
              <UbIcon name="search" />
            </button>
            {info.length > 0 && (
              <div className="ub-info" data-ub-menu>
                <button type="button" className="ub-info__btn" aria-expanded="false" data-ub-toggle>
                  {str(h?.infoFor?.label) || 'Info for'}
                  <span className="ub-info__chev">
                    <UbIcon name="chev-d" />
                  </span>
                </button>
                <div className="ub-info__menu">
                  <ChevList items={info} />
                </div>
              </div>
            )}
            {ctas.length > 0 && (
              <div className="ub-ctas">
                {ctas.map((l: Any, i) => (
                  <A key={l.id || i} href={l.url} newTab={l.newTab} className="ub-pill">
                    {l.label}
                  </A>
                ))}
              </div>
            )}
            <button type="button" className="ub-burger" data-ub-open="ub-drawer" aria-controls="ub-drawer" aria-expanded="false" aria-label="Menu">
              <UbIcon name="menu" className="ub-i--menu" />
              <UbIcon name="close" className="ub-i--close" />
              <span className="ub-burger__label">Menu</span>
            </button>
          </div>
        </div>
      </div>
      <div className="ub-searchbox" id="ub-search" hidden>
        <div className="ub-wrap">
          <SearchForm h={h} id="ub-search-q" />
        </div>
      </div>
      <div className="ub-drawer" id="ub-drawer" hidden>
        <SearchForm h={h} id="ub-drawer-q" />
        {nav.map((n: Any, i) =>
          hasPanel(n) ? (
            <details key={n.id || i} className="ub-drawer__sec">
              <summary>
                {n.label}
                <UbIcon name="plus" className="ub-i--plus" />
                <UbIcon name="minus" className="ub-i--minus" />
              </summary>
              <Mega n={n} />
            </details>
          ) : (
            <A key={n.id || i} href={n.url} className="ub-drawer__link">
              {n.label}
            </A>
          ),
        )}
        {info.length > 0 && (
          <details className="ub-drawer__sec">
            <summary>
              {str(h?.infoFor?.label) || 'Info for'}
              <UbIcon name="plus" className="ub-i--plus" />
              <UbIcon name="minus" className="ub-i--minus" />
            </summary>
            <ChevList items={info} />
          </details>
        )}
        {ctas.length > 0 && (
          <div className="ub-drawer__ctas">
            {ctas.map((l: Any, i) => (
              <A key={l.id || i} href={l.url} className="ub-pill">
                {l.label}
              </A>
            ))}
          </div>
        )}
      </div>
    </header>
  )
}

export function UbFooter({ f, h }: { f: Any; h: Any }) {
  const cols = arr(f?.columns)
  const social = arr(f?.social?.links).filter((l: Any) => l.url)
  const extra = arr(f?.extra?.links).filter((l: Any) => l.url)
  const legal = arr(f?.legal).filter((l: Any) => l.url)
  const name = str(h?.siteName) || 'University Name'
  const logoDoc = mediaDoc(f?.logo) || mediaDoc(h?.logo)
  const surfaceMode = str(f?.logoSurface) || 'auto'
  const lightPlate = Boolean(logoDoc) && (surfaceMode === 'light' || (surfaceMode === 'auto' && Boolean(f?._bridgedLightLogo || !mediaDoc(f?.logo))))
  const hasMapCol = Boolean(mediaDoc(f?.map?.image) || f?.map?.url)
  const hasExtraCol = extra.length > 0
  const totalCols = cols.length + (hasMapCol ? 1 : 0) + (hasExtraCol ? 1 : 0)

  return (
    <footer className="ub-ft">
      <div className="ub-stripe" aria-hidden="true" />
      <div className="ub-wrap">
        <div className="ub-ft__layout">
          <div className="ub-ft__brandcol">
            <A href="/" className={cx('ub-ft__logo', lightPlate && 'ub-ft__logo--plate')}>
              {logoDoc ? (
                <Img media={logoDoc} className="ub-ft__logoimg" alt={`${name} — home`} />
              ) : (
                <span className="ub-ft__brand">
                  <UbMark className="ub-ft__mark" />
                  <span>
                    <strong>{name}</strong>
                    {h?.tagline && <small>{h.tagline}</small>}
                  </span>
                </span>
              )}
            </A>
          </div>
          {totalCols > 0 && (
            <div className="ub-ft__cols" style={{ '--ub-ft-cols': Math.min(Math.max(totalCols, 1), 6) } as React.CSSProperties}>
              {cols.map((c: Any, i) => (
                <div key={c.id || i} className="ub-ft__col">
                  {arr(c.groups).map((g: Any, k) => (
                    <div key={g.id || k} className="ub-ft__group">
                      {g.heading && <h2 className="ub-ft__h">{g.url ? <A href={g.url}>{g.heading}</A> : g.heading}</h2>}
                      <ChevList items={g.links} />
                    </div>
                  ))}
                </div>
              ))}
              {hasMapCol && (
                <div className="ub-ft__col">
                  {f.map.heading && <h2 className="ub-ft__h">{f.map.heading}</h2>}
                  <A href={f.map.url || '#'} className="ub-ft__map">
                    {mediaDoc(f.map.image) ? <Img media={f.map.image} alt={str(f.map.heading) || 'Map'} /> : f.map.heading}
                  </A>
                </div>
              )}
              {hasExtraCol && (
                <div className="ub-ft__col">
                  {f.extra.heading && <h2 className="ub-ft__h">{f.extra.heading}</h2>}
                  <div className="ub-ft__extra">
                    {extra.map((l: Any, k) => (
                      <A key={l.id || k} href={l.url} newTab={l.newTab} className="ub-btn ub-btn--ghost">
                        {l.label}
                      </A>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
        <FooterOsmMap osm={f?.osm} />
        {(social.length > 0 || f?.address || f?.phone || f?.contact?.url) && (
          <div className="ub-ft__id">
            {social.length > 0 && (
              <div className="ub-ft__socialbar">
                <h2 className="ub-ft__h">{str(f?.social?.heading) || 'Social Media'}</h2>
                <ul className="ub-social">
                  {social.map((l: Any, k) => (
                    <li key={l.id || k}>
                      <a href={l.url} target="_blank" rel="noopener noreferrer">
                        <UbIcon name={l.network} title={l.network} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(f?.address || f?.phone || f?.contact?.url) && (
              <div className="ub-ft__contact">
                {f?.address && (
                  <p>
                    <strong>Address</strong> {f.address}
                  </p>
                )}
                {f?.phone && (
                  <p>
                    <strong>Phone</strong> <a href={`tel:${str(f.phone).replace(/[^\d+]/g, '')}`}>{f.phone}</a>
                  </p>
                )}
                {f?.contact?.url && (
                  <A href={f.contact.url} className="ub-btn ub-btn--red ub-btn--sm">
                    {f.contact.label || 'Contact Us'}
                  </A>
                )}
              </div>
            )}
          </div>
        )}
        <div className="ub-ft__legal">
          <span>
            © {new Date().getFullYear()} {str(f?.copyright) || name}. All rights reserved.
          </span>
          <div className="ub-ft__legallinks">
            {legal.map((l: Any, i) => (
              <A key={l.id || i} href={l.url} newTab={l.newTab}>
                {l.label}
              </A>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
