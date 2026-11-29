'use client'

import React from 'react'
import Link from 'next/link'
import type { Footer as FooterType } from '@/payload-types'
import { HEX_RE } from '@/globals/fields'
import { cleanHref, isExternalHref } from '@/lib/url'

export type FooterProps = {
  footerData?: FooterType | Partial<FooterType> | null
  logo?: { url?: string | null; alt?: string | null } | null
}

const SOCIAL: Record<string, { label: string; icon: string; d: string }> = {
  facebook: { label: 'Facebook', icon: 'facebook', d: 'M576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 440 146.7 540.8 258.2 568.5L258.2 398.2L205.4 398.2L205.4 320L258.2 320L258.2 286.3C258.2 199.2 297.6 158.8 383.2 158.8C399.4 158.8 427.4 162 438.9 165.2L438.9 236C432.9 235.4 422.4 235 409.3 235C367.3 235 351.1 250.9 351.1 292.2L351.1 320L434.7 320L420.3 398.2L351 398.2L351 574.1C477.8 558.8 576 450.9 576 320z' },
  x: { label: 'X', icon: 'x', d: 'M453.2 112L523.8 112L369.6 288.2L551 528L409 528L297.7 382.6L170.5 528L99.8 528L264.7 339.5L90.8 112L236.4 112L336.9 244.9L453.2 112zM428.4 485.8L467.5 485.8L215.1 152L173.1 152L428.4 485.8z' },
  youtube: { label: 'YouTube', icon: 'youtube', d: 'M581.7 188.1C575.5 164.4 556.9 145.8 533.4 139.5C490.9 128 320.1 128 320.1 128C320.1 128 149.3 128 106.7 139.5C83.2 145.8 64.7 164.4 58.4 188.1C47 231 47 320.4 47 320.4C47 320.4 47 409.8 58.4 452.7C64.7 476.3 83.2 494.2 106.7 500.5C149.3 512 320.1 512 320.1 512C320.1 512 490.9 512 533.5 500.5C557 494.2 575.5 476.3 581.8 452.7C593.2 409.8 593.2 320.4 593.2 320.4C593.2 320.4 593.2 231 581.8 188.1zM264.2 401.6L264.2 239.2L406.9 320.4L264.2 401.6z' },
  linkedin: { label: 'LinkedIn', icon: 'linkedin', d: 'M512 96L127.9 96C110.3 96 96 110.5 96 128.3L96 511.7C96 529.5 110.3 544 127.9 544L512 544C529.6 544 544 529.5 544 511.7L544 128.3C544 110.5 529.6 96 512 96zM231.4 480L165 480L165 266.2L231.5 266.2L231.5 480L231.4 480zM198.2 160C219.5 160 236.7 177.2 236.7 198.5C236.7 219.8 219.5 237 198.2 237C176.9 237 159.7 219.8 159.7 198.5C159.7 177.2 176.9 160 198.2 160zM480.3 480L413.9 480L413.9 376C413.9 351.2 413.4 319.3 379.4 319.3C344.8 319.3 339.5 346.3 339.5 374.2L339.5 480L273.1 480L273.1 266.2L336.8 266.2L336.8 295.4L337.7 295.4C346.6 278.6 368.3 260.9 400.6 260.9C467.8 260.9 480.3 305.2 480.3 362.8L480.3 480z' },
  instagram: { label: 'Instagram', icon: 'instagram', d: 'M320.3 205C256.8 204.8 205.2 256.2 205 319.7C204.8 383.2 256.2 434.8 319.7 435C383.2 435.2 434.8 383.8 435 320.3C435.2 256.8 383.8 205.2 320.3 205zM319.7 245.4C360.9 245.2 394.4 278.5 394.6 319.7C394.8 360.9 361.5 394.4 320.3 394.6C279.1 394.8 245.6 361.5 245.4 320.3C245.2 279.1 278.5 245.6 319.7 245.4zM413.1 200.3C413.1 185.5 425.1 173.5 439.9 173.5C454.7 173.5 466.7 185.5 466.7 200.3C466.7 215.1 454.7 227.1 439.9 227.1C425.1 227.1 413.1 215.1 413.1 200.3zM542.8 227.5C541.1 191.6 532.9 159.8 506.6 133.6C480.4 107.4 448.6 99.2 412.7 97.4C375.7 95.3 264.8 95.3 227.8 97.4C192 99.1 160.2 107.3 133.9 133.5C107.6 159.7 99.5 191.5 97.7 227.4C95.6 264.4 95.6 375.3 97.7 412.3C99.4 448.2 107.6 480 133.9 506.2C160.2 532.4 191.9 540.6 227.8 542.4C264.8 544.5 375.7 544.5 412.7 542.4C448.6 540.7 480.4 532.5 506.6 506.2C532.8 480 541 448.2 542.8 412.3C544.9 375.3 544.9 264.5 542.8 227.5zM495 452C487.2 471.6 472.1 486.7 452.4 494.6C422.9 506.3 352.9 503.6 320.3 503.6C287.7 503.6 217.6 506.2 188.2 494.6C168.6 486.8 153.5 471.7 145.6 452C133.9 422.5 136.6 352.5 136.6 319.9C136.6 287.3 134 217.2 145.6 187.8C153.4 168.2 168.5 153.1 188.2 145.2C217.7 133.5 287.7 136.2 320.3 136.2C352.9 136.2 423 133.6 452.4 145.2C472 153 487.1 168.1 495 187.8C506.7 217.3 504 287.3 504 319.9C504 352.5 506.7 422.6 495 452z' },
}

const FooterLink: React.FC<{ link: { label: string; url: string; newTab?: boolean | null } }> = ({ link }) => {
  const href = cleanHref(link.url) || '#'
  const external = link.newTab || isExternalHref(href)
  return external ? (
    <a href={href} {...(link.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {link.label}
    </a>
  ) : (
    <Link href={href}>{link.label}</Link>
  )
}

const hex = (v: unknown): string | undefined => (typeof v === 'string' && HEX_RE.test(v) ? v : undefined)
const GRADIENT_DIR: Record<string, string> = { down: '180deg', right: '90deg', left: '270deg', diagonal: '135deg' }
const MAP_POS: Record<string, string> = { left: 'left center', center: 'center center' } // right = stylesheet default
const MAP_SIZE: Record<string, string> = { contain: 'contain', cover: 'cover' } // default = stylesheet (contain)
const mediaUrl = (m: unknown): string | null =>
  m && typeof m === 'object' && typeof (m as any).url === 'string' && (m as any).url ? (m as any).url : null
/**
 * Make an uploaded file URL safe to drop into url("...") inside a CSS custom property.
 * Relative paths are made root-relative so they can't resolve against the stylesheet's folder.
 */
const cssUrl = (u: string) => {
  const clean = u.replace(/["'\\<>\r\n\t]/g, '')
  return `url("${/^(https?:)?\/\//i.test(clean) || clean.startsWith('/') ? clean : `/${clean}`}")`
}

/**
 * Appearance settings from the Footer global -> CSS custom properties (+ a few toggle classes)
 * consumed by /assets/css/footer-theme.css. Only validated, non-default values are emitted, so
 * an empty "Footer Appearance" group renders exactly the stylesheet's USF look.
 */
function footerTheme(a: any) {
  const vars: Record<string, string> = {}
  const classes = ['footer--map']
  const set = (k: string, v: string | undefined) => {
    if (v) vars[k] = v
  }
  if (!a) return { className: classes.join(' '), style: undefined }

  const bg = hex(a.backgroundColor)
  const text = hex(a.textColor)
  const link = hex(a.linkColor) || text // text color used to color links too, keep that for saved data
  const hover = hex(a.linkHoverColor) || link
  const bottomText = hex(a.bottomBarTextColor)
  const bottomBg = hex(a.bottomBarBackgroundColor)
  const divider = hex(a.dividerColor)

  set('--footer-bg', bg)
  if (a.backgroundStyle === 'gradient') {
    classes.push('footer--gradient')
    set('--footer-bg-end', hex(a.backgroundColorEnd))
    set('--footer-gradient-dir', GRADIENT_DIR[a.gradientDirection] || GRADIENT_DIR.down)
  }
  set('--footer-text', text)
  set('--footer-link', link)
  set('--footer-link-hover', hover)
  set('--footer-heading', hex(a.headingColor))
  set('--footer-icon', hex(a.iconColor))
  set('--footer-divider', divider)
  set('--footer-legal-divider', divider || bottomText)
  set('--footer-bottom-text', bottomText)
  set('--footer-bottom-link', bottomText || link)
  set('--footer-bottom-link-hover', hex(a.linkHoverColor) || bottomText || link)
  if (bottomBg) {
    classes.push('footer--bottom-bg')
    set('--footer-bottom-bg', bottomBg)
  }

  const mode = a.mapMode || 'default'
  if (mode === 'none') {
    classes.push('footer--map-none')
  } else if (mode === 'openstreetmap') {
    // Interactive OSM iframe — hide the CSS ::before decorative image
    classes.push('footer--map-none', 'footer--map-osm')
    const h = typeof a.osmHeight === 'number' ? Math.min(600, Math.max(150, Math.round(a.osmHeight))) : 300
    set('--osm-height', `${h}px`)
  } else {
    const img = mode === 'custom' ? mediaUrl(a.mapImage) : null
    if (img) {
      classes.push('footer--map-custom')
      set('--footer-map-image', cssUrl(img))
    }
    if (typeof a.mapOpacity === 'number' && a.mapOpacity >= 0 && a.mapOpacity < 100) {
      set('--footer-map-opacity', String(Math.round(a.mapOpacity) / 100))
    }
    set('--footer-map-position', MAP_POS[a.mapPosition])
    set('--footer-map-size', MAP_SIZE[a.mapSize])
  }

  return {
    className: classes.join(' '),
    style: Object.keys(vars).length ? (vars as React.CSSProperties) : undefined,
  }
}

export const Footer: React.FC<FooterProps> = ({ footerData, logo }) => {
  const d = footerData
  const socials = (d?.socialLinks || []).filter((s) => s.url && SOCIAL[s.platform])
  const navLinks = d?.navLinks || []
  const legalLinks = d?.legalLinks || []
  const addressLines = (d?.address || '').split('\n').filter(Boolean)
  // New appearance fields aren't in the generated types yet -> loose access.
  const a = footerData as any
  const theme = footerTheme(a)

  /* ── OpenStreetMap iframe ─────────────────────────────────────────────── */
  const osmBlock = (() => {
    if (a?.mapMode !== 'openstreetmap') return null
    const lat = typeof a.osmLat === 'number' ? a.osmLat : 28.6889
    const lng = typeof a.osmLng === 'number' ? a.osmLng : 77.209
    const zoom = typeof a.osmZoom === 'number' ? Math.min(19, Math.max(1, Math.round(a.osmZoom))) : 15
    // OSM export embed: bbox = [west,south,east,north] centred on (lat,lng)
    const delta = Math.max(0.004, 0.18 / Math.pow(2, zoom - 12))
    const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`
    const src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat}%2C${lng}`
    return (
      <div className="footer__osm" aria-label="Campus location map">
        <iframe
          src={src}
          title="University location on OpenStreetMap"
          loading="lazy"
          referrerPolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-popups allow-top-navigation"
          style={{ border: 0, width: '100%', height: 'var(--osm-height, 300px)', display: 'block' }}
        />
        <a
          className="footer__osm-link"
          href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          View larger map ↗
        </a>
      </div>
    )
  })()

  return (
    <footer className={theme.className} style={theme.style}>
      <div className="footer__inner container">
        {osmBlock}
        <div className="footer__content">
          <Link className="footer__logo-link" href="/" aria-label={d?.universityName || undefined}>
            <span className="u-hidden">{d?.universityName}</span>
            {logo?.url && (
              <span className="footer__logo u-icon">
                <img src={logo.url} alt={d?.universityName || ''} style={{ display: 'block', maxWidth: '100%', height: 'auto' }} />
              </span>
            )}
          </Link>
          <div className="footer__contact">
            {(addressLines.length > 0 || d?.phone) && (
              <div className="footer__address">
                <p>
                  {addressLines.map((line, i) => (
                    <React.Fragment key={i}>
                      {line}
                      <br />
                    </React.Fragment>
                  ))}
                  {d?.phone}
                </p>
              </div>
            )}
            {socials.length > 0 && (
              <div className="footer__social">
                {d?.connectLabel && <p>{d.connectLabel}</p>}
                <ul className="footer__social-list" role="list">
                  {socials.map((s, i) => {
                    const p = SOCIAL[s.platform]
                    return (
                      <li key={i}>
                        <a target="_blank" rel="noopener noreferrer" href={s.url}>
                          <span className={`footer__social-icon footer__social-icon--${p.icon} u-icon`}>
                            <span className="u-hidden">{p.label}</span>
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" aria-hidden="true">
                              <path fill="currentColor" d={p.d} />
                            </svg>
                          </span>
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>
          {navLinks.length > 0 && (
            <nav className="footer__nav">
              <ul className="footer__nav-list" role="list">
                {navLinks.map((link, i) => (
                  <li key={i}>
                    <FooterLink link={link} />
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className="footer__details">
            {d?.copyrightNotice && <p>{d.copyrightNotice}</p>}
            {d?.maintainedByLabel && (
              <p>
                {d.maintainedByPrefix}{' '}
                <a className="footer__details-email" href={`mailto:${d.maintainedByEmail || ''}`}>
                  {d.maintainedByLabel}
                </a>
              </p>
            )}
            {legalLinks.length > 0 && (
              <ul className="footer__details-list" role="list">
                {legalLinks.map((link, i) => (
                  <li key={i}>
                    <FooterLink link={link} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </footer>
  )
}
