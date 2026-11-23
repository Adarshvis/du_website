/**
 * Header / footer content shared between templates.
 *
 * Rule (same as pages): whatever the active template's own global defines wins; only EMPTY
 * content fields are filled from the other template's global. Styling fields (colours, sticky,
 * logo sizing …) are never copied — they belong to each design.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { a, id, m, s } from './util'

const PLACEHOLDER_NAME = 'University Name'
const named = (v: unknown) => s(v) && s(v) !== PLACEHOLDER_NAME
const row = (label: unknown, url: unknown, newTab?: unknown) => ({ id: id(), label: s(label) || s(url), url: s(url), newTab: Boolean(newTab) })
const validRows = (v: unknown) => a(v).filter((l: any) => s(l?.url) && (s(l?.label) || s(l?.url)))

/* ------------------------------------------------------------------ Template 2 (ox) chrome */

/** `ox-header` with gaps filled from the Template 1 `header` global (+ Site Settings name / logo). */
export function oxHeaderWithFallback(ox: any, usf: any, settings: any): any {
  if (!usf && !settings) return ox
  const out = {
    ...(ox || {}),
    branding: { ...(ox?.branding || {}) },
    searchPanel: { ...(ox?.searchPanel || {}) },
    megaMenu: { ...(ox?.megaMenu || {}) },
  }
  const name = s(usf?.universityName) || s(settings?.siteTitle)
  if (name && !named(out.branding.siteName)) out.branding.siteName = name
  const logo = m(usf?.customLogo) || m(settings?.logo)
  if (logo && !m(out.branding.logoReverse) && !m(out.branding.logoFilled)) {
    out.branding.logoReverse = logo
    out.branding.logoFilled = logo
  }

  if (!a(out.megaMenu.items).length && a(usf?.mainNavItems).length) {
    out.megaMenu.items = a(usf.mainNavItems)
      .filter((n: any) => s(n?.label))
      .map((n: any) => {
        // a section with children opens a submenu whose heading links to the section's own URL
        return { id: id(), label: s(n.label), url: s(n.url), subItems: validRows(n.subItems).map((l: any) => ({ ...row(l.label, l.url, l.newTab), sublinks: [] })) }
      })
  }
  if (!a(out.utilityLinks).length) {
    const quick = validRows(usf?.quickLinks).length ? validRows(usf?.quickLinks) : validRows(usf?.ctaButtons)
    if (quick.length) out.utilityLinks = quick.slice(0, 5).map((l: any) => row(l.label, l.url, l.newTab))
  }
  if (!a(out.searchPanel.quickLinks).length && validRows(usf?.quickAudienceLinks).length) {
    out.searchPanel.quickLinks = validRows(usf.quickAudienceLinks).map((l: any) => row(l.label, l.url))
  }
  if (!s(out.searchPanel.actionUrl) && s(usf?.searchActionUrl)) out.searchPanel.actionUrl = s(usf.searchActionUrl)
  if (!s(out.searchPanel.queryParam) && s(usf?.searchQueryParam)) out.searchPanel.queryParam = s(usf.searchQueryParam)
  // the stored default heading is "Search University Name": follow the real site name
  if (!named(s(out.searchPanel.heading).replace(/^Search\s+/, '')) && named(out.branding.siteName)) out.searchPanel.heading = `Search ${out.branding.siteName}`
  return out
}

/** `ox-footer` with gaps filled from the Template 1 `footer` global. */
export function oxFooterWithFallback(ox: any, usf: any, settings: any): any {
  if (!usf && !settings) return ox
  const out = {
    ...(ox || {}),
    branding: { ...(ox?.branding || {}) },
    social: { ...(ox?.social || {}) },
    bottomBar: { ...(ox?.bottomBar || {}) },
  }
  const name = s(usf?.universityName) || s(settings?.siteTitle)
  const logo = m(usf?.logo) || m(settings?.logo)
  if (logo && !m(out.branding.logo)) out.branding.logo = logo
  if (name && !named(s(out.branding.logoAlt).replace(/\s+—\s+home$/, ''))) out.branding.logoAlt = `${name} — home`
  if (name && !named(out.bottomBar.copyrightText)) out.bottomBar.copyrightText = name

  const nav = validRows(usf?.navLinks)
  if (!a(out.columns).length && nav.length) {
    // up to 3 balanced columns; Template 1 footer links have no headings
    const per = Math.ceil(nav.length / Math.min(3, nav.length))
    out.columns = Array.from({ length: Math.ceil(nav.length / per) }, (_, i) => ({
      id: id(),
      heading: '',
      links: nav.slice(i * per, i * per + per).map((l: any) => row(l.label, l.url, l.newTab)),
    }))
  }
  if (!a(out.social.links).length && a(usf?.socialLinks).length) {
    out.social.links = a(usf.socialLinks)
      .filter((l: any) => s(l?.url))
      .map((l: any) => ({ id: id(), platform: s(l.platform) || 'globe', label: s(l.platform) ? s(l.platform)[0].toUpperCase() + s(l.platform).slice(1) : 'Social', url: s(l.url) }))
    if (s(usf?.connectLabel) && !s(ox?.social?.title)) out.social.title = s(usf.connectLabel).replace(/:\s*$/, '')
  }
  if (!a(out.bottomBar.legalLinks).length && validRows(usf?.legalLinks).length) {
    out.bottomBar.legalLinks = validRows(usf.legalLinks).map((l: any) => row(l.label, l.url, l.newTab))
  }
  return out
}

/* ------------------------------------------------------------------ Template 1 (usf) chrome */

const USF_SOCIAL = new Set(['facebook', 'x', 'youtube', 'linkedin', 'instagram'])

/** `header` with gaps filled from the Template 2 `ox-header` global. */
export function usfHeaderWithFallback(usf: any, ox: any): any {
  if (!ox) return usf
  const out = { ...(usf || {}) }
  if (!s(out.universityName) && named(ox.branding?.siteName)) out.universityName = s(ox.branding.siteName)
  if (!a(out.mainNavItems).length && a(ox.megaMenu?.items).length) {
    out.mainNavItems = a(ox.megaMenu.items)
      .filter((n: any) => s(n?.label))
      .map((n: any) => {
        const l2 = a(n.subItems).filter((x: any) => s(x?.label) && s(x?.url))
        const subs = l2.flatMap((x: any) => [row(x.label, x.url), ...validRows(x.sublinks).map((y: any) => row(y.label, y.url, y.newTab))])
        return { ...row(n.label, s(n.url) || s(l2[0]?.url) || '#'), subItems: subs }
      })
  }
  if (!a(out.quickLinks).length && validRows(ox.utilityLinks).length) {
    out.quickLinks = validRows(ox.utilityLinks).map((l: any) => row(l.label, l.url, l.newTab))
  }
  const sp = ox.searchPanel || {}
  if (!s(out.searchActionUrl) && sp.enabled !== false && s(sp.actionUrl)) {
    out.searchActionUrl = s(sp.actionUrl)
    out.searchQueryParam = s(out.searchQueryParam) || s(sp.queryParam) || 'q'
    out.searchPlaceholder = s(out.searchPlaceholder) || s(sp.placeholder)
  }
  return out
}

/** `footer` with gaps filled from the Template 2 `ox-footer` global. */
export function usfFooterWithFallback(usf: any, ox: any): any {
  if (!ox) return usf
  const out = { ...(usf || {}) }
  const name = named(ox.bottomBar?.copyrightText) ? s(ox.bottomBar.copyrightText) : ''
  if (!s(out.universityName) && name) out.universityName = name
  if (!a(out.navLinks).length) {
    const nav = a(ox.columns).flatMap((c: any) => validRows(c?.links))
    if (nav.length) out.navLinks = nav.map((l: any) => row(l.label, l.url, l.newTab))
  }
  if (!a(out.socialLinks).length) {
    const social = a(ox.social?.links).filter((l: any) => s(l?.url) && USF_SOCIAL.has(s(l?.platform)))
    if (social.length) out.socialLinks = social.map((l: any) => ({ id: id(), platform: s(l.platform), url: s(l.url) }))
    if (social.length && !s(out.connectLabel) && s(ox.social?.title)) out.connectLabel = `${s(ox.social.title)}:`
  }
  if (!a(out.legalLinks).length && validRows(ox.bottomBar?.legalLinks).length) {
    out.legalLinks = validRows(ox.bottomBar.legalLinks).map((l: any) => row(l.label, l.url, l.newTab))
  }
  if (!s(out.copyrightNotice) && name) out.copyrightNotice = `© ${new Date().getFullYear()} ${name}`
  return out
}

/** Logo for a template when its own global has none. */
export const otherLogo = {
  /** Template 1 header/footer logo taken from the Template 2 globals */
  forUsf: (oxHeader: any, oxFooter: any) => m(oxHeader?.branding?.logoFilled) || m(oxFooter?.branding?.logo) || null,
}
