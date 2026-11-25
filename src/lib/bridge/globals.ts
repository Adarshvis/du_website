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

/* ------------------------------------------------------------------ Template 3 (ub) chrome */

const UB_SOCIAL = new Set(['facebook', 'instagram', 'linkedin', 'tiktok', 'x', 'youtube'])

/**
 * `ub-header` with gaps filled from the (already filled) Template 2 header: name, logo, menu, red
 * buttons, search target. Template 2 sub-items become one link group per menu item.
 */
export function ubHeaderWithFallback(ub: any, ox: any): any {
  const out = { ...(ub || {}), infoFor: { ...(ub?.infoFor || {}) }, search: { ...(ub?.search || {}) } }
  if (!named(out.siteName) && named(ox?.branding?.siteName)) out.siteName = s(ox.branding.siteName)
  if (!m(out.logo) && m(ox?.branding?.logoReverse)) out.logo = m(ox.branding.logoReverse)
  if (!a(out.nav).length && a(ox?.megaMenu?.items).length) {
    out.nav = a(ox.megaMenu.items)
      .filter((n: any) => s(n?.label))
      .map((n: any) => {
        const subs = validRows(n.subItems)
        return {
          id: id(),
          label: s(n.label),
          url: s(n.url) || s(subs[0]?.url),
          headline: subs.length ? s(n.label) : '',
          groups: subs.length ? [{ id: id(), title: '', links: subs.map((l: any) => row(l.label, l.url, l.newTab)) }] : [],
          more: [],
        }
      })
  }
  if (!a(out.ctas).length && validRows(ox?.utilityLinks).length) out.ctas = validRows(ox.utilityLinks).slice(0, 2).map((l: any) => row(l.label, l.url, l.newTab))
  if (!validRows(out.infoFor.links).length && validRows(ox?.searchPanel?.quickLinks).length) {
    out.infoFor.links = validRows(ox.searchPanel.quickLinks).map((l: any) => row(l.label, l.url))
  }
  if (!s(out.search.actionUrl) && s(ox?.searchPanel?.actionUrl)) out.search.actionUrl = s(ox.searchPanel.actionUrl)
  if (!s(out.search.param) && s(ox?.searchPanel?.queryParam)) out.search.param = s(ox.searchPanel.queryParam)
  return out
}

/** `ub-footer` with gaps filled from the (already filled) Template 2 footer. */
export function ubFooterWithFallback(ub: any, ox: any): any {
  const out = { ...(ub || {}), social: { ...(ub?.social || {}) } }
  if (!a(out.columns).length && a(ox?.columns).length) {
    // Template 2 columns → up to 2 Template 3 columns of groups
    const groups = a(ox.columns).map((c: any) => ({ id: id(), heading: s(c.heading), url: '', links: validRows(c.links).map((l: any) => row(l.label, l.url, l.newTab)) }))
    const half = Math.ceil(groups.length / 2)
    out.columns = [groups.slice(0, half), groups.slice(half)].filter((g) => g.length).map((g) => ({ id: id(), groups: g }))
  }
  if (!a(out.social.links).length && a(ox?.social?.links).length) {
    out.social.links = a(ox.social.links)
      .filter((l: any) => s(l?.url) && UB_SOCIAL.has(s(l.platform)))
      .map((l: any) => ({ id: id(), network: s(l.platform), url: s(l.url) }))
  }
  if (!named(out.copyright) && named(ox?.bottomBar?.copyrightText)) out.copyright = s(ox.bottomBar.copyrightText)
  if (!validRows(out.legal).length && validRows(ox?.bottomBar?.legalLinks).length) out.legal = validRows(ox.bottomBar.legalLinks).map((l: any) => row(l.label, l.url, l.newTab))
  return out
}

/* ------------------------------------------------------------------ Template 4 (unique) chrome */

/**
 * `uq-header` (Template 2 header shape + "Info for" audience menu, call-to-action pills and an alert
 * banner) with empty content filled from the (already filled) Template 2 header.
 */
export function uqHeaderWithFallback(uq: any, ox: any, usf?: any): any {
  const out = {
    ...(uq || {}),
    branding: { ...(uq?.branding || {}) },
    searchPanel: { ...(uq?.searchPanel || {}) },
    megaMenu: { ...(uq?.megaMenu || {}) },
    infoFor: { ...(uq?.infoFor || {}) },
  }
  if (!ox) return out
  const ob = ox.branding || {}
  if (!named(out.branding.siteName) && named(ob.siteName)) out.branding.siteName = s(ob.siteName)
  if (!m(out.branding.logoReverse) && !m(out.branding.logoFilled) && (m(ob.logoReverse) || m(ob.logoFilled))) {
    out.branding.logoReverse = m(ob.logoReverse) || m(ob.logoFilled)
    out.branding.logoFilled = m(ob.logoFilled) || m(ob.logoReverse)
  }
  if (!a(out.megaMenu.items).length && a(ox.megaMenu?.items).length) out.megaMenu.items = a(ox.megaMenu.items)
  if (!a(out.utilityLinks).length && validRows(ox.utilityLinks).length) out.utilityLinks = validRows(ox.utilityLinks).map((l: any) => row(l.label, l.url, l.newTab))
  const sp = ox.searchPanel || {}
  if (!a(out.searchPanel.quickLinks).length && validRows(sp.quickLinks).length) out.searchPanel.quickLinks = validRows(sp.quickLinks).map((l: any) => row(l.label, l.url))
  if (!s(out.searchPanel.actionUrl) && s(sp.actionUrl)) out.searchPanel.actionUrl = s(sp.actionUrl)
  if (!s(out.searchPanel.queryParam) && s(sp.queryParam)) out.searchPanel.queryParam = s(sp.queryParam)
  if (!named(s(out.searchPanel.heading).replace(/^Search\s+/, '')) && named(out.branding.siteName)) out.searchPanel.heading = `Search ${out.branding.siteName}`
  // "Info for" audience menu (Template 3 idea): the Template 2 search quick links are audience links too.
  if (!validRows(out.infoFor.links).length && validRows(sp.quickLinks).length) out.infoFor.links = validRows(sp.quickLinks).map((l: any) => row(l.label, l.url))
  // Template 1 extras the Template 2 header has no place for: call-to-action buttons, audience links.
  if (!validRows(out.ctas).length && validRows(usf?.ctaButtons).length) out.ctas = validRows(usf.ctaButtons).slice(0, 2).map((l: any) => row(l.label, l.url, l.newTab))
  if (!validRows(out.infoFor.links).length && validRows(usf?.quickAudienceLinks).length) out.infoFor.links = validRows(usf.quickAudienceLinks).map((l: any) => row(l.label, l.url))
  return out
}

/** `uq-footer` (Template 2 footer shape + address / phone / contact button) filled from the Template 2 footer. */
export function uqFooterWithFallback(uq: any, ox: any, usf?: any): any {
  const out = {
    ...(uq || {}),
    branding: { ...(uq?.branding || {}) },
    social: { ...(uq?.social || {}) },
    bottomBar: { ...(uq?.bottomBar || {}) },
    contact: { ...(uq?.contact || {}) },
  }
  // Template 1 address / phone fill the identity row (the Template 2 footer has neither).
  if (!s(out.contact.address) && s(usf?.address)) out.contact.address = s(usf.address)
  if (!s(out.contact.phone) && s(usf?.phone)) out.contact.phone = s(usf.phone)
  if (!ox) return out
  if (!m(out.branding.logo) && m(ox.branding?.logo)) out.branding.logo = m(ox.branding.logo)
  if (!named(s(out.branding.logoAlt).replace(/\s+—\s+home$/, '')) && s(ox.branding?.logoAlt)) out.branding.logoAlt = s(ox.branding.logoAlt)
  if (!a(out.columns).length && a(ox.columns).length) out.columns = a(ox.columns)
  if (!a(out.social.links).length && a(ox.social?.links).length) {
    out.social.links = a(ox.social.links)
    if (!s(out.social.title) && s(ox.social?.title)) out.social.title = s(ox.social.title)
  }
  if (!named(out.bottomBar.copyrightText) && named(ox.bottomBar?.copyrightText)) out.bottomBar.copyrightText = s(ox.bottomBar.copyrightText)
  if (!validRows(out.bottomBar.legalLinks).length && validRows(ox.bottomBar?.legalLinks).length) out.bottomBar.legalLinks = validRows(ox.bottomBar.legalLinks).map((l: any) => row(l.label, l.url, l.newTab))
  return out
}
