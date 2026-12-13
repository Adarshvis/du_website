/**
 * Template 5 (du) footer, Dec 2026: a hybrid of Oxford, Stanford and Sydney, in two tones.
 *  1. light lavender: the link columns (Stanford): Study at DU, The University, Notices & Services, Student Welfare.
 *     Each is a <details>: always open on wider screens; on phones du.js closes them so each opens on a tap.
 *     Beside them a small campus map (OpenStreetMap, loaded only when scrolled near); Contact Us shows it too
 *  2. deep DU purple (#291036), edged by a gold line with a small diamond; four parts level at the top:
 *     - the crest with the University's name typeset beside it, the motto (निष्ठा धृति सत्यम्) and its meaning, social icons
 *     - Campuses: the addresses, phone / email (when set) and "Contact us"
 *     - Government of India links, in bold (Stanford's row of key links)
 *     - a line sketch of the Vice-Regal Lodge, the Vice-Chancellor's office, with its caption
 *  3. website policies and help links, Hindi domains, ©, maintainer, and the date the site content
 *     last changed (worked out from the CMS, not typed in)
 * Type follows Sydney: plain sans links, bold headings, serif only for the name and the motto.
 */
import React from 'react'
import { FooterOsmMap } from '../FooterOsmMap'
import { A, arr, isExternalUrl, str, type Any } from './lib'
import { BrandIcon, Icon } from './DuIcons'

/** The crest, with the University's name typeset beside it in white (Sydney's fonts; see du.css). Hindi sits above
 *  English, as in the official logo. The zero-width joiner after श् makes fonts draw half-श + व, as the logo
 *  does, instead of joining them into the श्व ligature. */
const CREST = '/du-assets/images/emblem.png'
const SKETCH_CAPTION = 'Vice-Regal Lodge, the Office of the Vice-Chancellor'
const NAME = { hi: 'दिल्ली विश्‍वविद्यालय', en: 'University of Delhi' }

/** The University motto and its meaning. Kept in code for now; can move into the Footer settings in the CMS later. */
const MOTTO = { sa: 'निष्ठा धृति सत्यम्', en: 'Dedication, Steadfastness, Truth' }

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

/** A link's words with the "opens elsewhere" icon glued to the last word, so the icon never wraps onto a line by itself. */
function LinkText({ label, href }: { label: string; href?: string | null }) {
  const text = String(label)
  if (!isExternalUrl(href)) return <>{text}</>
  const cut = text.lastIndexOf(' ')
  return (
    <>
      {cut > 0 ? text.slice(0, cut + 1) : null}
      <span className="footer__nowrap">
        {cut > 0 ? text.slice(cut + 1) : text}
        <Ext href={href} />
      </span>
    </>
  )
}

/** Keeps "New Delhi – 110021" on one line, so a city or PIN code never sits alone (non-breaking spaces alone
 *  are not enough: Chrome still breaks after the dash). */
const keepPin = (t: string): React.ReactNode => {
  const s = String(t)
  const m = s.match(/((?:New\s+)?\S+)\s+([–-])\s+(\d{6})/)
  if (!m || m.index === undefined) return s
  return (
    <>
      {s.slice(0, m.index)}
      <span className="footer__nowrap">{`${m[1].replace(/\s+/g, '\u00a0')}\u00a0${m[2]}\u00a0${m[3]}`}</span>
      {s.slice(m.index + m[0].length)}
    </>
  )
}

/** Writes श्व as half-श + व, as the official logo does, instead of the joined letter (display only; links unchanged). */
const halfSha = (t: string) => String(t).replace(/श्व/g, 'श्\u200Dव')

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
  const hasMap = data?.osm?.mode === 'openstreetmap'

  return (
    <footer className="footer footer--hybrid" id="footer">
      {/* 1. brand column · link columns · small map */}
      <div className="wrap footer__top">
        {columns.length ? (
          <nav className="footer__cols" aria-label="Footer">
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
                          <LinkText label={l.label} href={l.url} />
                        </A>
                      </li>
                    ))}
                </ul>
              </details>
            ))}
          </nav>
        ) : null}

        {hasMap ? (
          <div className="footer__mapcol">
            <FooterOsmMap osm={data.osm} />
          </div>
        ) : null}
      </div>

      {/* 2. deep purple band, four parts level at the top: logo · campuses · Government of India · the Vice-Regal Lodge */}
      <div className="wrap footer__gov">
        <div className="footer__brandcol">
          <A href="/" className="footer__logo" aria-label={str(b.logoAlt) || 'University of Delhi — home'}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="footer__crest" src={CREST} alt="" width={162} height={160} loading="lazy" decoding="async" />
            <span className="footer__name">
              <span className="footer__name-hi" lang="hi">
                {NAME.hi}
              </span>
              <span className="footer__name-en">{NAME.en}</span>
            </span>
          </A>
          <p className="footer__motto" lang="sa">
            {MOTTO.sa}
          </p>
          <p className="footer__motto-en">{MOTTO.en}</p>
          {socialLinks.length ? (
            <div className="footer__social">
              <h2 className="sr">{str(social.title) || 'Connect with us'}</h2>
              <ul>
                {socialLinks.map((l: Any, i: number) => (
                  <li key={i}>
                    <A href={l.url} newTab aria-label={`${str(l.label) || l.platform} (opens external site)`}>
                      <BrandIcon platform={l.platform} />
                    </A>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <div className="footer__campus">
          <h2>Campuses</h2>
          {addresses.length ? (
            <ul className="footer__addr">
              {addresses.map((c: Any, i: number) => {
                const titleLower = str(c.title).toLowerCase()
                const isNorth = titleLower.includes('north')
                const isSouth = titleLower.includes('south')
                const url = isNorth
                  ? 'https://maps.app.goo.gl/TWCPqrEffwNUj13WA'
                  : isSouth
                    ? 'https://maps.app.goo.gl/1Zo3EKiJwByMhCnJ7'
                    : str(c.url)
                return (
                  <li key={i}>
                    <span className="footer__pin" aria-hidden="true">
                      <Icon name="map-pin" size={16} />
                    </span>
                    <address>
                      {str(c.title) ? <b>{c.title}</b> : null}
                      {url ? <A href={url}>{keepPin(c.text)}</A> : <span>{keepPin(c.text)}</span>}
                    </address>
                  </li>
                )
              })}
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
          {contactLink ? (
            <A href={contactLink.url} className="footer__cta">
              {str(contactLink.label) || 'Contact us'} <Icon name="arrow-right" size={16} />
              <Ext href={contactLink.url} />
            </A>
          ) : null}
        </div>
        {govLinks.length ? (
          <div className="footer__govtext">
            <h2>{str(gov.title) || 'Government of India'}</h2>
            <ul>
              {govLinks.map((l: Any, i: number) => (
                <li key={i}>
                  <A href={l.url}>
                    <LinkText label={l.label} href={l.url} />
                  </A>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="footer__sketchwrap">
          <span className="footer__sketch" aria-hidden="true" />
          <p className="footer__sketchcap">{SKETCH_CAPTION}</p>
        </div>
      </div>

      {/* 3. policies and credits */}
      <div className="footer__bar">
        <div className="wrap footer__bar-in">
          {legal.length ? (
            <nav aria-label="Website policies and help">
              <ul className="footer__legal">
                {legal.map((l: Any, i: number) => (
                  <li key={i}>
                    <A href={l.url}>
                      <LinkText label={l.label} href={l.url} />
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
                    <span lang="hi">{halfSha(l.label)}</span>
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
                  {'Designed & Developed by '}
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
