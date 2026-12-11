/**
 * Template 5 (du) footer, in four parts:
 *  1. contact band: logo, campus addresses, phone / email (when set), "Contact us", social icons
 *  2. link columns (Study at DU, The University, Notices & Services, Student Welfare). Each is a
 *     <details>: always open on wider screens; on phones du.js closes them so each opens on a tap
 *  3. one line of Government of India links
 *  4. dark bar: website policies and help links, Hindi domains, ©, maintainer, and the date the
 *     site content last changed (worked out from the CMS, not typed in)
 * The campus map (OpenStreetMap, loaded only when scrolled near) sits between the columns and the
 * Government of India line; Contact Us shows it too.
 */
import React from 'react'
import { FooterOsmMap } from '../FooterOsmMap'
import { A, arr, Img, isExternalUrl, str, type Any } from './lib'
import { Icon } from './DuIcons'

const SOCIAL_ICON: Record<string, string> = {
  facebook: 'facebook',
  x: 'x',
  instagram: 'instagram',
  youtube: 'youtube',
  linkedin: 'linkedin',
  globe: 'globe',
}

/** "(opens external site)" for screen readers, plus a small "opens elsewhere" icon for everyone. */
function Ext({ href }: { href?: string | null }) {
  if (!isExternalUrl(href)) return null
  return (
    <>
      <svg className="footer__ext" aria-hidden="true" focusable="false" viewBox="0 0 16 16" width="13" height="13">
        <path d="M6 3.5H3.5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M9 2.5h4.5V7M13.5 2.5 7.5 8.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="sr"> (opens external site)</span>
    </>
  )
}

/** Keeps "New Delhi – 110021" together so a city or PIN code never sits alone on a line. */
const keepPin = (t: string) => String(t).replace(/New Delhi/g, 'New\u00a0Delhi').replace(/(\S+)\s+([–-])\s+(\d{6})/g, '$1\u00a0$2\u00a0$3')

const fmtDate = (iso?: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })
}

export function DuFooter({ data, lastUpdated }: { data: Any; lastUpdated?: string | null }) {
  const b = data?.branding || {}
  const contacts = arr(b.contacts).filter((c: Any) => str(c?.text))
  const addresses = contacts.filter((c: Any) => (c.icon || 'map-pin') === 'map-pin')
  const reach = contacts.filter((c: Any) => (c.icon || 'map-pin') !== 'map-pin')
  const contactLink = str(b.mapLink?.url) ? b.mapLink : null
  const columns = arr(data?.columns).filter((c: Any) => str(c?.heading))
  const social = data?.social || {}
  const socialLinks = arr(social.links).filter((l: Any) => str(l?.url))
  const gov = data?.gov || {}
  const govLinks = arr(gov.links).filter((l: Any) => str(l?.label) && str(l?.url))
  const bar = data?.bottomBar || {}
  const legal = arr(bar.legalLinks).filter((l: Any) => str(l?.label) && str(l?.url))
  const hindiDomains = arr(bar.hindiDomains).filter((l: Any) => str(l?.label) && str(l?.url))
  const year = new Date().getFullYear()
  const copyright = `© ${bar.showDynamicYear === false ? '' : `${year} `}${str(bar.copyrightText) || 'University of Delhi'}`.trim()
  const updated = fmtDate(lastUpdated)

  return (
    <footer className="footer footer--v2" id="footer">
      {/* 1. contact band */}
      <div className="footer__contact">
        <div className="wrap footer__contact-in">
          {b.logo ? (
            <A href="/" className="footer__logo" aria-label={str(b.logoAlt) || 'University of Delhi — home'}>
              <Img media={b.logo} alt="" />
            </A>
          ) : null}
          <div className="footer__reach">
            {addresses.length ? (
              <ul className="footer__addr">
                {addresses.map((c: Any, i: number) => (
                  <li key={i}>
                    <span className="footer__pin" aria-hidden="true">
                      <Icon name="map-pin" size={18} />
                    </span>
                    <address>
                      {str(c.title) ? <b>{c.title}</b> : null}
                      {str(c.url) ? <A href={c.url}>{keepPin(c.text)}</A> : <span>{keepPin(c.text)}</span>}
                    </address>
                  </li>
                ))}
              </ul>
            ) : null}
            {reach.length ? (
              <div className="footer__lines">
                {reach.map((c: Any, i: number) => {
                  const href = str(c.url) || (c.icon === 'phone' ? `tel:${String(c.text).replace(/[^\d+]/g, '')}` : c.icon === 'mail' ? `mailto:${c.text}` : '')
                  return (
                    <span key={i} className="footer__line">
                      <Icon name={c.icon} size={16} />
                      {str(c.title) ? <span className="sr">{c.title}: </span> : null}
                      {href ? <a href={href}>{c.text}</a> : c.text}
                    </span>
                  )
                })}
              </div>
            ) : null}
          </div>
          <div className="footer__side">
            {contactLink ? (
              <A href={contactLink.url} className="footer__cta">
                {str(contactLink.label) || 'Contact us'} <Icon name="arrow-right" size={16} />
                <Ext href={contactLink.url} />
              </A>
            ) : null}
            {socialLinks.length ? (
              <div className="footer__social">
                <h2 className="sr">{str(social.title) || 'Connect with us'}</h2>
                <ul>
                  {socialLinks.map((l: Any, i: number) => (
                    <li key={i}>
                      <A href={l.url} newTab aria-label={`${str(l.label) || l.platform} (opens external site)`}>
                        <Icon name={SOCIAL_ICON[l.platform] || 'globe'} size={18} />
                      </A>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* 2. link columns */}
      {columns.length ? (
        <nav className="wrap footer__cols" aria-label="Footer">
          {columns.map((col: Any, i: number) => (
            <details key={i} className="footer__col" open data-footer-col="">
              <summary>
                <h2>{col.heading}</h2>
                <Icon name="chevron-down" size={18} />
              </summary>
              <ul>
                {arr(col.links)
                  .filter((l: Any) => str(l?.label) && str(l?.url))
                  .map((l: Any, j: number) => (
                    <li key={j}>
                      <A href={l.url}>
                        {l.label}
                        <Ext href={l.url} />
                      </A>
                    </li>
                  ))}
              </ul>
            </details>
          ))}
        </nav>
      ) : null}

      {/* campus map */}
      {data?.osm?.mode === 'openstreetmap' ? (
        <div className="wrap footer__osm-wrap">
          <FooterOsmMap osm={data.osm} />
        </div>
      ) : null}

      {/* 3. Government of India */}
      {govLinks.length ? (
        <div className="wrap footer__gov">
          <h2>{str(gov.title) || 'Government of India'}</h2>
          <ul>
            {govLinks.map((l: Any, i: number) => (
              <li key={i}>
                <A href={l.url}>
                  {l.label}
                  <Ext href={l.url} />
                </A>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* 4. bottom bar */}
      <div className="footer__bar">
        <div className="wrap footer__bar-in">
          {legal.length ? (
            <nav aria-label="Website policies and help">
              <ul className="footer__legal">
                {legal.map((l: Any, i: number) => (
                  <li key={i}>
                    <A href={l.url}>
                      {l.label}
                      <Ext href={l.url} />
                    </A>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          {hindiDomains.length ? (
            <p className="footer__hi">
              {hindiDomains.map((l: Any, i: number) => (
                <React.Fragment key={i}>
                  <A href={l.url}>
                    <span lang="hi">{l.label}</span>
                    <span className="sr"> (opens external site)</span>
                  </A>
                  {i < hindiDomains.length - 1 ? ' · ' : null}
                </React.Fragment>
              ))}
            </p>
          ) : null}
          {/* each credit is its own span so phones can put them on separate lines; the " · " separators hide there */}
          <p className="footer__own">
            <span>{copyright}</span>
            {str(bar.maintainedBy?.label) ? (
              <>
                <span className="footer__sep" aria-hidden="true">{' · '}</span>
                <span>
                  {'Maintained by '}
                  {str(bar.maintainedBy?.url) ? <A href={bar.maintainedBy.url}>{bar.maintainedBy.label}</A> : bar.maintainedBy.label}
                </span>
              </>
            ) : null}
            {str(bar.poweredBy?.label) ? (
              <>
                <span className="footer__sep" aria-hidden="true">{' · '}</span>
                <span>
                  {'Powered by '}
                  {str(bar.poweredBy?.url) ? (
                    <A href={bar.poweredBy.url}>
                      {bar.poweredBy.label}
                      <span className="sr"> (opens external site)</span>
                    </A>
                  ) : (
                    bar.poweredBy.label
                  )}
                </span>
              </>
            ) : null}
            {str(bar.securityNote) ? (
              <>
                <span className="footer__sep" aria-hidden="true">{' · '}</span>
                <span>{bar.securityNote}</span>
              </>
            ) : null}
          </p>
          <p className="footer__upd">{updated ? `Last updated: ${updated}` : str(bar.lastUpdated)}</p>
        </div>
      </div>
    </footer>
  )
}
