/**
 * Template 4 footer — proto-ox/components/shared/footer.html driven by the `ox-footer` global
 * (logo, link columns, social buttons, © bar + legal links). Proto content is used while the
 * global is unconfigured.
 */
import React from 'react'
import { FooterOsmMap } from '../FooterOsmMap'
import { A, Icon, arr, cx, mediaUrl, slugify, str, type Any } from './lib'
import { DEFAULT_FOOTER_COLUMNS, DEFAULT_LEGAL, DEFAULT_SOCIAL } from './defaults'

export function UqFooter({ data }: { data?: Any }) {
  const branding = data?.branding || {}
  const styling = data?.styling || {}
  const unconfigured = !arr(data?.columns).length && !arr(data?.social?.links).length
  const columns = unconfigured ? DEFAULT_FOOTER_COLUMNS : arr(data?.columns)
  const social = unconfigured ? DEFAULT_SOCIAL : arr(data?.social?.links)
  const legal = arr(data?.bottomBar?.legalLinks).length ? arr(data?.bottomBar?.legalLinks) : unconfigured ? DEFAULT_LEGAL : []
  const bar = data?.bottomBar || {}
  const year = new Date().getFullYear()
  // dark evergreen by default (Template 1 / DU footer); "light" only when chosen
  const theme = styling.theme === 'light' ? 'light' : 'dark'
  const logo = mediaUrl(branding.logo) || (theme === 'dark' ? '/unique-assets/images/logo-reverse.svg' : '/unique-assets/images/logo.svg')
  const name = str(branding.logoAlt).replace(/\s+—\s+home$/, '') || str(bar.copyrightText)
  const wordmark = !mediaUrl(branding.logo) && Boolean(name) && name !== 'University Name'
  const customW = Number(branding.logoWidth) > 0 && Number(branding.logoWidth) !== 132 ? Number(branding.logoWidth) : undefined
  const customH = Number(branding.logoHeight) > 0 && Number(branding.logoHeight) !== 132 ? Number(branding.logoHeight) : undefined
  const surfaceMode = str(branding.logoSurface) || 'auto'
  const lightPlate = theme === 'dark' && (surfaceMode === 'light' || (surfaceMode === 'auto' && Boolean(branding._bridgedLightLogo)))
  const socialTitle = data?.social?.title ?? 'Connect with us'
  const contact = data?.contact || {}

  return (
    <footer className="c-footer" data-theme={theme}>
      {styling.stripe !== false && <div className="uq-stripe" aria-hidden="true" />}
      <div className="c-footer__main">
        <div className="l-container">
          <div className="c-footer__layout">
            <div className="c-footer__brand">
              <A className={cx('c-footer__logo', lightPlate && 'c-footer__logo--plate')} href={branding.logoUrl || '/'}>
                {wordmark ? (
                  <span className="uq-wordmark uq-wordmark--footer">
                    <span className="u-sr-only">Home — </span>
                    {name}
                  </span>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={logo} alt={branding.logoAlt || 'University Name — home'} width={customW} height={customH} />
                )}
              </A>
            </div>
            {columns.length > 0 && (
              <div className="c-footer__nav-grid" style={{ '--footer-cols': Math.min(Math.max(columns.length, 1), 6) } as React.CSSProperties}>
                {columns.map((c: Any, i) => {
                  const id = `footer-${slugify(str(c.heading)) || i + 1}`
                  // Columns built from Template 1 footer links (content bridge) have no heading.
                  const titled = Boolean(str(c.heading))
                  return (
                    <nav className="c-footer__col" aria-labelledby={titled ? id : undefined} aria-label={titled ? undefined : 'Footer links'} key={c.id || i}>
                      {titled && (
                        <h2 className="h4 c-footer__heading" id={id}>
                          {c.heading}
                        </h2>
                      )}
                      <ul className="c-footer__links">
                        {arr(c.links).map((l: Any, j) => (
                          <li key={l.id || j}>
                            <A className="u-ul" href={l.url} newTab={l.newTab}>
                              {l.label}
                            </A>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  )
                })}
              </div>
            )}
          </div>
          <FooterOsmMap osm={data?.osm} />
        </div>
      </div>
      {(contact.address || contact.phone || contact.linkUrl) && (
        <div className="uq-footer__contact">
          <div className="l-container uq-footer__contact-inner">
            {contact.address && (
              <address>
                <Icon name="map-pin" />
                <span>{contact.address}</span>
              </address>
            )}
            {contact.phone && (
              <p>
                <Icon name="phone" />
                <a className="u-ul" href={`tel:${str(contact.phone).replace(/[^\d+]/g, '')}`}>
                  {contact.phone}
                </a>
              </p>
            )}
            {contact.linkUrl && (
              <A className="c-btn c-btn--primary" href={contact.linkUrl}>
                {contact.linkLabel || 'Contact us'} <Icon name="chevron-right" />
              </A>
            )}
          </div>
        </div>
      )}
      {social.length > 0 && (
        <div className="c-footer__social">
          <div className="l-container">
            <div className="l-grid">
              <div className="col-12 lg-col-3">{socialTitle && <h2 className="h4 c-footer__social-title">{socialTitle}</h2>}</div>
              <nav className="col-12 lg-col-9" aria-label="Social media">
                <ul className="c-footer__social-list">
                  {social.map((s: Any, i) => (
                    <li key={s.id || i}>
                      <a className="c-btn c-btn--social" href={s.url || '#'} aria-label={s.label} {...(/^https?:/.test(str(s.url)) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                        <Icon name={s.platform || 'globe'} />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>
        </div>
      )}
      <div className="c-footer__bar">
        <div className="l-container c-footer__bar-inner">
          <p>
            &copy;{' '}
            {bar.showDynamicYear !== false && (
              <>
                <span data-year="">{year}</span>{' '}
              </>
            )}
            {bar.copyrightText || 'University Name'}
          </p>
          {legal.length > 0 && (
            <ul className="c-footer__legal">
              {legal.map((l: Any, i) => (
                <li key={l.id || i}>
                  <A className="u-ul" href={l.url} newTab={l.newTab}>
                    {l.label}
                  </A>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  )
}
