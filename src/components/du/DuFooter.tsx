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
import { Icon } from './DuIcons'

/** Current brand marks (Font Awesome 7 brands, 640×640), filled, so each platform is recognised at a glance. */
const BRAND_PATH: Record<string, string> = {
  facebook: 'M576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 440 146.7 540.8 258.2 568.5L258.2 398.2L205.4 398.2L205.4 320L258.2 320L258.2 286.3C258.2 199.2 297.6 158.8 383.2 158.8C399.4 158.8 427.4 162 438.9 165.2L438.9 236C432.9 235.4 422.4 235 409.3 235C367.3 235 351.1 250.9 351.1 292.2L351.1 320L434.7 320L420.3 398.2L351 398.2L351 574.1C477.8 558.8 576 450.9 576 320z',
  x: 'M453.2 112L523.8 112L369.6 288.2L551 528L409 528L297.7 382.6L170.5 528L99.8 528L264.7 339.5L90.8 112L236.4 112L336.9 244.9L453.2 112zM428.4 485.8L467.5 485.8L215.1 152L173.1 152L428.4 485.8z',
  instagram: 'M320.3 205C256.8 204.8 205.2 256.2 205 319.7C204.8 383.2 256.2 434.8 319.7 435C383.2 435.2 434.8 383.8 435 320.3C435.2 256.8 383.8 205.2 320.3 205zM319.7 245.4C360.9 245.2 394.4 278.5 394.6 319.7C394.8 360.9 361.5 394.4 320.3 394.6C279.1 394.8 245.6 361.5 245.4 320.3C245.2 279.1 278.5 245.6 319.7 245.4zM413.1 200.3C413.1 185.5 425.1 173.5 439.9 173.5C454.7 173.5 466.7 185.5 466.7 200.3C466.7 215.1 454.7 227.1 439.9 227.1C425.1 227.1 413.1 215.1 413.1 200.3zM542.8 227.5C541.1 191.6 532.9 159.8 506.6 133.6C480.4 107.4 448.6 99.2 412.7 97.4C375.7 95.3 264.8 95.3 227.8 97.4C192 99.1 160.2 107.3 133.9 133.5C107.6 159.7 99.5 191.5 97.7 227.4C95.6 264.4 95.6 375.3 97.7 412.3C99.4 448.2 107.6 480 133.9 506.2C160.2 532.4 191.9 540.6 227.8 542.4C264.8 544.5 375.7 544.5 412.7 542.4C448.6 540.7 480.4 532.5 506.6 506.2C532.8 480 541 448.2 542.8 412.3C544.9 375.3 544.9 264.5 542.8 227.5zM495 452C487.2 471.6 472.1 486.7 452.4 494.6C422.9 506.3 352.9 503.6 320.3 503.6C287.7 503.6 217.6 506.2 188.2 494.6C168.6 486.8 153.5 471.7 145.6 452C133.9 422.5 136.6 352.5 136.6 319.9C136.6 287.3 134 217.2 145.6 187.8C153.4 168.2 168.5 153.1 188.2 145.2C217.7 133.5 287.7 136.2 320.3 136.2C352.9 136.2 423 133.6 452.4 145.2C472 153 487.1 168.1 495 187.8C506.7 217.3 504 287.3 504 319.9C504 352.5 506.7 422.6 495 452z',
  youtube: 'M581.7 188.1C575.5 164.4 556.9 145.8 533.4 139.5C490.9 128 320.1 128 320.1 128C320.1 128 149.3 128 106.7 139.5C83.2 145.8 64.7 164.4 58.4 188.1C47 231 47 320.4 47 320.4C47 320.4 47 409.8 58.4 452.7C64.7 476.3 83.2 494.2 106.7 500.5C149.3 512 320.1 512 320.1 512C320.1 512 490.9 512 533.5 500.5C557 494.2 575.5 476.3 581.8 452.7C593.2 409.8 593.2 320.4 593.2 320.4C593.2 320.4 593.2 231 581.8 188.1zM264.2 401.6L264.2 239.2L406.9 320.4L264.2 401.6z',
  linkedin: 'M512 96L127.9 96C110.3 96 96 110.5 96 128.3L96 511.7C96 529.5 110.3 544 127.9 544L512 544C529.6 544 544 529.5 544 511.7L544 128.3C544 110.5 529.6 96 512 96zM231.4 480L165 480L165 266.2L231.5 266.2L231.5 480L231.4 480zM198.2 160C219.5 160 236.7 177.2 236.7 198.5C236.7 219.8 219.5 237 198.2 237C176.9 237 159.7 219.8 159.7 198.5C159.7 177.2 176.9 160 198.2 160zM480.3 480L413.9 480L413.9 376C413.9 351.2 413.4 319.3 379.4 319.3C344.8 319.3 339.5 346.3 339.5 374.2L339.5 480L273.1 480L273.1 266.2L336.8 266.2L336.8 295.4L337.7 295.4C346.6 278.6 368.3 260.9 400.6 260.9C467.8 260.9 480.3 305.2 480.3 362.8L480.3 480z',
}

function BrandIcon({ platform }: { platform?: string }) {
  const d = BRAND_PATH[String(platform)]
  if (!d) return <Icon name="globe" size={20} />
  return (
    <svg className="ico ico--brand" width={20} height={20} viewBox="0 0 640 640" fill="currentColor" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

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
