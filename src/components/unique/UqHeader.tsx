/**
 * Template 4 header — proto-ox/components/shared/header.html, driven by the `ox-header` global:
 * skip link, icon sprite, .c-header (logo, utility pill, Search + Menu toggles), search panel and
 * the multi-level slide-in mega menu with promo. Falls back to the proto content while the
 * global is unconfigured.
 */
import React from 'react'
import { A, Icon, arr, mediaUrl, str, type Any } from './lib'
import { UqIcons } from './UqIcons'
import { DEFAULT_MENU, DEFAULT_PROMO, DEFAULT_QUICK, DEFAULT_UTILITY } from './defaults'

const LOGO_REVERSE = '/unique-assets/images/logo-reverse.svg'
const LOGO = '/unique-assets/images/logo.svg'

function Panel({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="c-panel" id={id} role="region" aria-label={label}>
      <div className="c-panel__shade" aria-hidden="true"></div>
      <div className="c-panel__scroll">{children}</div>
    </div>
  )
}

function Toggle({ controls, label, icon }: { controls: string; label: string; icon: string }) {
  return (
    <button className="c-header__toggle" type="button" data-panel-toggle="" aria-controls={controls} aria-expanded="false">
      <span className="u-ul">{label}</span>
      <Icon name={icon} className="c-header__icon-open" />
      <Icon name="close" className="c-header__icon-close" />
    </button>
  )
}

const MmLink = ({ cls, href, newTab, label, opens }: { cls: string; href?: string; newTab?: boolean; label: string; opens?: string }) =>
  opens ? (
    <button className={cls} type="button" data-mm-open={opens}>
      <span className="u-ul">{label}</span>
      <Icon name="chevron-right" />
    </button>
  ) : (
    <A className={cls} href={href || '#'} newTab={newTab}>
      <span className="u-ul">{label}</span>
    </A>
  )

function Back() {
  return (
    <button className="c-megamenu__back" type="button" data-mm-back="">
      <Icon name="chevron-left" />
      <span className="u-ul">Go back</span>
    </button>
  )
}

function Parent({ label, url }: { label: string; url?: string }) {
  return url ? (
    <A className="c-megamenu__parent" href={url}>
      <span className="u-ul">{label}</span>
    </A>
  ) : (
    <p className="c-megamenu__parent">
      <span>{label}</span>
    </p>
  )
}

/** Site-wide alert (Template 1 emergency / advisory banner) above the header. */
function AlertBar({ alert }: { alert: Any }) {
  if (!alert?.enabled || !(alert.label || alert.text)) return null
  const level = ['info', 'warning', 'error'].includes(alert.level) ? alert.level : 'warning'
  return (
    <div className={`uq-alert uq-alert--${level}`} role={level === 'error' ? 'alert' : 'status'}>
      <div className="l-container uq-alert__inner">
        <Icon name={level === 'info' ? 'info' : 'alert'} className="uq-alert__icon" />
        <p className="uq-alert__text">
          {alert.label && <strong>{alert.label}</strong>}
          {alert.date && <span className="uq-alert__date">{alert.date}</span>}
          {alert.text && <span>{alert.text}</span>}
        </p>
        {alert.linkUrl && (
          <A className="uq-alert__link u-ul" href={alert.linkUrl}>
            {alert.linkLabel || 'More information'}
          </A>
        )}
      </div>
    </div>
  )
}

/** "Info for" audience menu (Template 3) — a native disclosure: works without JS, Escape / outside click close it via the runtime. */
function InfoFor({ info }: { info: Any }) {
  const links = arr(info?.links).filter((l: Any) => l?.url && l?.label)
  if (!links.length) return null
  return (
    <details className="uq-infofor" data-uq-infofor="">
      <summary className="c-header__toggle">
        <span className="u-ul">{str(info?.label) || 'Info for'}</span>
        <Icon name="chevron-down" />
      </summary>
      <ul className="uq-infofor__menu">
        {links.map((l: Any, i) => (
          <li key={l.id || i}>
            <A className="u-ul" href={l.url}>
              {l.label}
            </A>
          </li>
        ))}
      </ul>
    </details>
  )
}

export function UqHeader({ data }: { data?: Any }) {
  const ctas = arr(data?.ctas).filter((l: Any) => l?.url && l?.label).slice(0, 2)
  const branding = data?.branding || {}
  const styling = data?.styling || {}
  const search = data?.searchPanel || {}
  const mm = data?.megaMenu || {}
  // Unconfigured global (fresh install): use the proto-ox navigation so the chrome never looks empty.
  const unconfigured = !arr(data?.utilityLinks).length && !arr(mm.items).length
  const utility = unconfigured ? DEFAULT_UTILITY : arr(data?.utilityLinks)
  const items = unconfigured ? DEFAULT_MENU : arr(mm.items)
  const quick = arr(search.quickLinks).length ? arr(search.quickLinks) : unconfigured ? DEFAULT_QUICK : []
  const promo = { ...(unconfigured ? DEFAULT_PROMO : {}), ...Object.fromEntries(Object.entries(mm.promo || {}).filter(([, v]) => v != null && v !== '')) } as Any

  const siteName = str(branding.siteName) || 'University Name'
  const theme = styling.theme === 'light' ? 'light' : 'dark'
  const uploaded = theme === 'light' ? mediaUrl(branding.logoFilled) || mediaUrl(branding.logoReverse) : mediaUrl(branding.logoReverse) || mediaUrl(branding.logoFilled)
  const logo = uploaded || (theme === 'light' ? LOGO : LOGO_REVERSE)
  // No usable logo upload but a real name: a text wordmark beats the placeholder crest (Template 3 idea).
  const wordmark = !uploaded && siteName !== 'University Name'
  const searchOn = search.enabled !== false
  const menuOn = mm.enabled !== false
  const promoImg = mediaUrl(promo.image) || '/unique-assets/images/ph-1x1-5.svg'

  return (
    <>
      <a className="c-skip-link" href="#main-content">
        Skip to main content
      </a>
      <UqIcons />
      <AlertBar alert={data?.alert} />
      <header className="c-header" data-theme={theme} data-sticky={styling.sticky ? '' : undefined}>
        <div className="c-header__dim" aria-hidden="true"></div>
        {utility.length > 0 && (
          // Template 1 "global" utility bar: quick links get their own slim row (desktop), so long labels
          // never crowd the main bar. On smaller screens they are in the menu panel.
          <nav className="uq-topbar" aria-label="Quick links">
            <div className="l-container">
              <ul className="uq-topbar__list">
                {utility.map((u: Any, i) => (
                  <li key={u.id || i}>
                    <A className="u-ul" href={u.url} newTab={u.newTab}>
                      {u.label}
                    </A>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        )}
        <div className="c-header__bar">
          <div className="l-container c-header__inner" style={branding.logoPosition === 'center' ? { justifyContent: 'space-between' } : undefined}>
            <A
              className="c-header__logo"
              href="/"
              style={
                branding.logoPosition === 'center'
                  ? { order: 2, margin: '0 auto' }
                  : branding.logoPosition === 'right'
                  ? { order: 10, marginLeft: 'auto' }
                  : undefined
              }
            >
              {wordmark ? (
                <span className="uq-wordmark">
                  <span className="u-sr-only">Home — </span>
                  {siteName}
                </span>
              ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={logo}
                alt={`${siteName} — home`}
                width={Number(branding.logoWidth) > 0 && Number(branding.logoWidth) !== 88 ? Number(branding.logoWidth) : undefined}
                height={Number(branding.logoHeight) > 0 && Number(branding.logoHeight) !== 88 ? Number(branding.logoHeight) : undefined}
              />
              )}
            </A>
            {(arr(data?.infoFor?.links).length > 0 || ctas.length > 0) && (
              <div className="uq-header__extra">
                <InfoFor info={data?.infoFor} />
                {ctas.map((l: Any, i) => (
                  <A key={l.id || i} className="c-btn c-btn--primary uq-header__cta" href={l.url} newTab={l.newTab}>
                    {l.label}
                  </A>
                ))}
              </div>
            )}
            {(searchOn || menuOn) && (
              <div className="c-header__pill c-header__actions">
                {searchOn && <Toggle controls="site-search" label={search.toggleLabel || 'Search'} icon="search" />}
                {menuOn && <Toggle controls="site-menu" label={mm.toggleLabel || 'Menu'} icon="menu" />}
              </div>
            )}
          </div>
        </div>

        {searchOn && (
          <Panel id="site-search" label="Site search">
            <div className="l-container">
              <div className="c-search-panel__body">
                <h2 className="h1">{search.heading || `Search ${siteName}`}</h2>
                <p>{search.intro || 'Search the whole website, or go straight to our undergraduate and graduate course listings.'}</p>
                <form className="c-search-panel__form" action={search.actionUrl || '/search'} role="search">
                  <label className="u-sr-only" htmlFor="site-search-q">
                    Search the website
                  </label>
                  <input
                    className="c-input"
                    data-theme="light"
                    type="search"
                    id="site-search-q"
                    name={search.queryParam || 'q'}
                    placeholder={search.placeholder || 'Search'}
                    data-autofocus=""
                  />
                  <button className="c-btn c-btn--primary" type="submit">
                    Search <Icon name="search" />
                  </button>
                </form>
                {quick.length > 0 && (
                  <div className="c-search-panel__quick">
                    {quick.map((q: Any, i) => (
                      <A className="c-btn c-btn--secondary" href={q.url} key={q.id || i}>
                        {q.label}
                      </A>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Panel>
        )}

        {menuOn && (
          <Panel id="site-menu" label="Site menu">
            <div className="l-container c-megamenu">
              <div className="l-grid">
                <nav className="c-megamenu__nav" data-megamenu="" aria-label="Main">
                  <div className="c-megamenu__level c-megamenu__level--root">
                    <ul>
                      {items.map((it: Any, i) => (
                        <li key={it.id || i}>
                          <MmLink cls="c-megamenu__top" label={it.label} href={it.url} opens={arr(it.subItems).length ? `mm-${i + 1}` : undefined} />
                        </li>
                      ))}
                    </ul>
                    {(utility.length > 0 || ctas.length > 0) && (
                      <ul className="c-megamenu__utility u-mt-md" aria-label="Quick links">
                        {ctas.map((u: Any, i) => (
                          <li key={`cta-${u.id || i}`}>
                            <A className="c-btn c-btn--primary" href={u.url} newTab={u.newTab}>
                              {u.label}
                            </A>
                          </li>
                        ))}
                        {utility.map((u: Any, i) => (
                          <li key={u.id || i}>
                            <A className="c-btn c-btn--secondary" href={u.url} newTab={u.newTab}>
                              {u.label}
                            </A>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  {items.map((it: Any, i) =>
                    arr(it.subItems).length ? (
                      <React.Fragment key={it.id || i}>
                        <div className="c-megamenu__level" id={`mm-${i + 1}`}>
                          <Back />
                          <Parent label={it.label} url={it.url} />
                          <ul className="c-megamenu__links">
                            {arr(it.subItems).map((s: Any, j) => (
                              <li key={s.id || j}>
                                <MmLink cls="c-megamenu__link" label={s.label} href={s.url} opens={arr(s.sublinks).length ? `mm-${i + 1}-${j + 1}` : undefined} />
                              </li>
                            ))}
                          </ul>
                        </div>
                        {arr(it.subItems).map((s: Any, j) =>
                          arr(s.sublinks).length ? (
                            <div className="c-megamenu__level" id={`mm-${i + 1}-${j + 1}`} key={s.id || j}>
                              <Back />
                              <Parent label={s.label} url={s.url} />
                              <ul className="c-megamenu__links">
                                {arr(s.sublinks).map((x: Any, k) => (
                                  <li key={x.id || k}>
                                    <MmLink cls="c-megamenu__link" label={x.label} href={x.url} newTab={x.newTab} />
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ) : null,
                        )}
                      </React.Fragment>
                    ) : null,
                  )}
                </nav>

                {promo.enabled !== false && (promo.heading || promo.text) && (
                  <aside className="c-megamenu__promo" aria-label="Featured">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={promoImg} alt="" />
                    <div className="c-megamenu__promo-body">
                      {promo.heading && <h2 className="h4">{promo.heading}</h2>}
                      {promo.text && <p>{promo.text}</p>}
                      {promo.linkUrl && promo.linkLabel && (
                        <A className="c-btn c-btn--primary c-btn--block c-btn--split" href={promo.linkUrl}>
                          {promo.linkLabel} <Icon name="chevron-right" className="c-icon--xs" />
                        </A>
                      )}
                    </div>
                  </aside>
                )}
              </div>
            </div>
          </Panel>
        )}
      </header>
    </>
  )
}
