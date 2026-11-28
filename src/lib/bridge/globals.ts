/**
 * Header / footer content shared between templates.
 *
 * Rule (same as pages): whatever the active template's own global defines wins; only EMPTY
 * content fields are filled from the other templates' globals. Styling fields (colours, sticky,
 * logo sizing …) are never copied — they belong to each design.
 *
 * Template 4 (`uq-header` / `uq-footer`) is the hub: for Templates 1–3 an empty field is filled
 * from Template 4 first, then from the existing Template 1 ⇄ 2 (⇄ 3) fallbacks. Template 4 itself is
 * filled from the (already filled) Template 2 globals, then directly from Template 1.
 * Every function returns a new object and never mutates its inputs.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { a, id, m, s } from './util'

const PLACEHOLDER_NAME = 'University Name'
/** Stored default of the Template 2 / 4 mega-menu promo card heading. */
const DEFAULT_PROMO_HEADING = 'Campaign headline'
const named = (v: unknown) => s(v) && s(v) !== PLACEHOLDER_NAME
/** A real name, or '' for empty / the stored placeholder. */
const realName = (v: unknown) => (named(v) ? s(v) : '')
/** "<name> — home" logo alt text → the name. */
const altName = (v: unknown) => realName(s(v).replace(/\s+—\s+home$/, ''))
/** "Search <name>" heading → the name. */
const headingName = (v: unknown) => realName(s(v).replace(/^Search\s+/, ''))
const row = (label: unknown, url: unknown, newTab?: unknown) => ({ id: id(), label: s(label) || s(url), url: s(url), newTab: Boolean(newTab) })
const validRows = (v: unknown) => a(v).filter((l: any) => s(l?.url) && (s(l?.label) || s(l?.url)))
/** Valid label / url / newTab rows, cloned with fresh ids. */
const rows = (v: unknown) => validRows(v).map((l: any) => row(l.label, l.url, l.newTab))
/** Valid label / url rows (no new-tab option in the target schema). */
const plainRows = (v: unknown) => validRows(v).map((l: any) => ({ id: id(), label: s(l.label) || s(l.url), url: s(l.url) }))
/** First list that has valid rows ([] when none). */
const firstRows = (...lists: unknown[]) => lists.find((l) => validRows(l).length) ?? []
const urlsOf = (v: unknown) => validRows(v).map((l: any) => s(l.url))
/** `short` is a truncated copy of `long` (same leading URLs, fewer rows). */
/** Every link of `x` is already in `y` (by URL): used to avoid showing one list twice in a header. */
const coveredBy = (x: unknown, y: unknown) => {
  const uy = new Set(urlsOf(y))
  const ux = urlsOf(x)
  return ux.length > 0 && ux.every((u) => uy.has(u))
}
const truncatedFrom = (short: unknown, long: unknown) => {
  const us = urlsOf(short)
  const ul = urlsOf(long)
  return us.length > 0 && us.length < ul.length && us.every((u, i) => u === ul[i])
}
const capital = (v: string) => (v ? v[0].toUpperCase() + v.slice(1) : v)

/* ------------------------------------------------------------------ shape converters */

/** Template 2 / 4 mega-menu items (3 levels) → cloned Template 2 / 4 items. */
const cloneMenu = (items: unknown) =>
  a(items)
    .filter((n: any) => s(n?.label))
    .map((n: any) => ({
      id: id(),
      label: s(n.label),
      url: s(n.url),
      subItems: a(n.subItems)
        .filter((x: any) => s(x?.label) && s(x?.url))
        .map((x: any) => ({ id: id(), label: s(x.label), url: s(x.url), sublinks: rows(x.sublinks) })),
    }))

/** Template 1 `mainNavItems` (2 levels) → Template 2 / 4 mega-menu items. */
const usfNavToMenu = (items: unknown) =>
  a(items)
    .filter((n: any) => s(n?.label))
    // a section with children opens a submenu whose heading links to the section's own URL
    .map((n: any) => ({ id: id(), label: s(n.label), url: s(n.url), subItems: validRows(n.subItems).map((l: any) => ({ ...row(l.label, l.url, l.newTab), sublinks: [] })) }))

/** Template 2 / 4 mega-menu items → Template 1 `mainNavItems` (level 3 flattened under level 2). */
const menuToUsfNav = (items: unknown) =>
  a(items)
    .filter((n: any) => s(n?.label))
    .map((n: any) => {
      const l2 = a(n.subItems).filter((x: any) => s(x?.label) && s(x?.url))
      const subs = l2.flatMap((x: any) => [row(x.label, x.url), ...validRows(x.sublinks).map((y: any) => row(y.label, y.url, y.newTab))])
      return { ...row(n.label, s(n.url) || s(l2[0]?.url) || '#'), subItems: subs }
    })

/** Template 2 / 4 mega-menu items → Template 3 `nav` (level 2 + level 3 as one link group). */
const menuToUbNav = (items: unknown) =>
  a(items)
    .filter((n: any) => s(n?.label))
    .map((n: any) => {
      const l2 = validRows(n.subItems)
      const subs = l2.flatMap((x: any) => [row(x.label, x.url, x.newTab), ...rows(x.sublinks)])
      return {
        id: id(),
        label: s(n.label),
        url: s(n.url) || s(l2[0]?.url),
        headline: subs.length ? s(n.label) : '',
        groups: subs.length ? [{ id: id(), title: '', links: subs }] : [],
        more: [],
      }
    })

/** Template 2 / 4 footer columns → cloned columns (columns without links dropped). */
const cloneColumns = (cols: unknown) =>
  a(cols)
    .map((c: any) => ({ id: id(), heading: s(c?.heading), links: rows(c?.links) }))
    .filter((c) => c.links.length)

/** Flat links → up to 3 balanced Template 2 / 4 columns (Template 1 footer links have no headings). */
const linksToColumns = (v: unknown) => {
  const nav = validRows(v)
  if (!nav.length) return []
  const per = Math.ceil(nav.length / Math.min(3, nav.length))
  return Array.from({ length: Math.ceil(nav.length / per) }, (_, i) => ({
    id: id(),
    heading: '',
    links: nav.slice(i * per, i * per + per).map((l: any) => row(l.label, l.url, l.newTab)),
  }))
}

/** Template 2 / 4 columns → Template 3 columns (up to 2 columns of groups). */
const columnsToUb = (cols: unknown) => {
  const groups = cloneColumns(cols).map((c) => ({ id: id(), heading: c.heading, url: '', links: c.links }))
  const half = Math.ceil(groups.length / 2)
  return [groups.slice(0, half), groups.slice(half)].filter((g) => g.length).map((g) => ({ id: id(), groups: g }))
}

/** Template 2 / 4 social rows (platform / label / url) cloned. */
const cloneSocial = (v: unknown) =>
  a(v)
    .filter((l: any) => s(l?.url))
    .map((l: any) => ({ id: id(), platform: s(l.platform) || 'globe', label: s(l.label) || capital(s(l.platform)) || 'Social', url: s(l.url) }))

/** Template 1 social rows (platform / url) → Template 2 / 4 rows. */
const usfSocialToOx = (v: unknown) =>
  a(v)
    .filter((l: any) => s(l?.url))
    .map((l: any) => ({ id: id(), platform: s(l.platform) || 'globe', label: capital(s(l.platform)) || 'Social', url: s(l.url) }))

/** Template 2 / 4 social rows → Template 1 rows (only the platforms Template 1 has icons for). */
const USF_SOCIAL = new Set(['facebook', 'x', 'youtube', 'linkedin', 'instagram'])
const oxSocialToUsf = (v: unknown) =>
  a(v)
    .filter((l: any) => s(l?.url) && USF_SOCIAL.has(s(l?.platform)))
    .map((l: any) => ({ id: id(), platform: s(l.platform), url: s(l.url) }))

/** Template 2 / 4 social rows → Template 3 rows (only the networks Template 3 has icons for). */
const UB_SOCIAL = new Set(['facebook', 'instagram', 'linkedin', 'tiktok', 'x', 'youtube'])
const oxSocialToUb = (v: unknown) =>
  a(v)
    .filter((l: any) => s(l?.url) && UB_SOCIAL.has(s(l?.platform)))
    .map((l: any) => ({ id: id(), network: s(l.platform), url: s(l.url) }))

/** Mega-menu promo card has real content (not just the stored defaults). */
const hasPromo = (p: any) => Boolean(m(p?.image) || (s(p?.heading) && s(p?.heading) !== DEFAULT_PROMO_HEADING))
/** Copy the promo card's content (never its on/off switch) when the target's card is still default. */
const fillPromo = (target: any, src: any) => {
  if (hasPromo(target) || !hasPromo(src)) return target
  const out = { ...(target || {}) }
  if (m(src.image)) out.image = m(src.image)
  for (const k of ['heading', 'text', 'linkLabel', 'linkUrl']) if (s(src[k])) out[k] = s(src[k])
  return out
}

/** Logo pair of a Template 2 / 4 header branding group ([reverse, filled]) or undefined. */
const logoPair = (b: any) => (m(b?.logoReverse) || m(b?.logoFilled) ? [m(b.logoReverse) || m(b.logoFilled), m(b.logoFilled) || m(b.logoReverse)] : undefined)

/* ------------------------------------------------------------------ Template 2 (ox) chrome */

/**
 * `ox-header` with gaps filled from the Template 4 `uq-header` (same shape) first, then from the
 * Template 1 `header` global (+ Site Settings name / logo).
 */
export function oxHeaderWithFallback(ox: any, usf: any, settings: any, uq?: any): any {
  if (!usf && !settings && !uq) return ox
  const out = {
    ...(ox || {}),
    branding: { ...(ox?.branding || {}) },
    searchPanel: { ...(ox?.searchPanel || {}) },
    megaMenu: { ...(ox?.megaMenu || {}) },
  }
  const ub = uq?.branding || {}
  const usp = uq?.searchPanel || {}
  const name = realName(ub.siteName) || realName(usf?.universityName) || s(settings?.siteTitle)
  if (name && !named(out.branding.siteName)) out.branding.siteName = name
  if (!m(out.branding.logoReverse) && !m(out.branding.logoFilled)) {
    const pair = logoPair(ub)
    const logo = m(usf?.customLogo) || m(settings?.logo)
    if (pair) [out.branding.logoReverse, out.branding.logoFilled] = pair
    else if (logo) {
      out.branding.logoReverse = logo
      out.branding.logoFilled = logo
    }
  }

  if (!a(out.megaMenu.items).length) {
    if (cloneMenu(uq?.megaMenu?.items).length) out.megaMenu.items = cloneMenu(uq.megaMenu.items)
    else if (a(usf?.mainNavItems).length) out.megaMenu.items = usfNavToMenu(usf.mainNavItems)
  }
  out.megaMenu.promo = fillPromo(out.megaMenu.promo, uq?.megaMenu?.promo)
  if (!a(out.utilityLinks).length) {
    // same kind first (hub quick links, Template 1 quick links), then call-to-action buttons
    if (validRows(uq?.utilityLinks).length) out.utilityLinks = rows(uq.utilityLinks)
    else if (validRows(usf?.quickLinks).length) out.utilityLinks = rows(usf.quickLinks).slice(0, 5)
    else if (validRows(uq?.ctas).length) out.utilityLinks = rows(uq.ctas)
    else if (validRows(usf?.ctaButtons).length) out.utilityLinks = rows(usf.ctaButtons).slice(0, 5)
  }
  if (!a(out.searchPanel.quickLinks).length) {
    const quick = firstRows(usp.quickLinks, uq?.infoFor?.links, usf?.quickAudienceLinks)
    if (validRows(quick).length) out.searchPanel.quickLinks = plainRows(quick)
  }
  if (!s(out.searchPanel.actionUrl)) out.searchPanel.actionUrl = s(usp.actionUrl) || s(usf?.searchActionUrl) || out.searchPanel.actionUrl
  if (!s(out.searchPanel.queryParam)) out.searchPanel.queryParam = s(usp.queryParam) || s(usf?.searchQueryParam) || out.searchPanel.queryParam
  if (!s(out.searchPanel.placeholder)) out.searchPanel.placeholder = s(usp.placeholder) || s(usf?.searchPlaceholder) || out.searchPanel.placeholder
  if (!s(out.searchPanel.intro) && s(usp.intro)) out.searchPanel.intro = s(usp.intro)
  if (!headingName(out.searchPanel.heading) && headingName(usp.heading)) out.searchPanel.heading = s(usp.heading)
  // the stored default heading is "Search University Name": follow the real site name
  if (!headingName(out.searchPanel.heading) && named(out.branding.siteName)) out.searchPanel.heading = `Search ${out.branding.siteName}`
  return out
}

/** `ox-footer` with gaps filled from the Template 4 `uq-footer` first, then the Template 1 `footer` global. */
export function oxFooterWithFallback(ox: any, usf: any, settings: any, uq?: any): any {
  if (!usf && !settings && !uq) return ox
  const out = {
    ...(ox || {}),
    branding: { ...(ox?.branding || {}) },
    social: { ...(ox?.social || {}) },
    bottomBar: { ...(ox?.bottomBar || {}) },
  }
  const uqName = realName(uq?.bottomBar?.copyrightText) || altName(uq?.branding?.logoAlt)
  const name = uqName || realName(usf?.universityName) || s(settings?.siteTitle)
  const logo = m(uq?.branding?.logo) || m(usf?.logo) || m(settings?.logo)
  if (logo && !m(out.branding.logo)) out.branding.logo = logo
  if (!altName(out.branding.logoAlt)) {
    if (altName(uq?.branding?.logoAlt)) out.branding.logoAlt = s(uq.branding.logoAlt)
    else if (name) out.branding.logoAlt = `${name} — home`
  }
  if (name && !named(out.bottomBar.copyrightText)) out.bottomBar.copyrightText = name

  if (!a(out.columns).length) {
    const cols = cloneColumns(uq?.columns)
    if (cols.length) out.columns = cols
    else if (validRows(usf?.navLinks).length) out.columns = linksToColumns(usf.navLinks)
  }
  if (!a(out.social.links).length) {
    if (cloneSocial(uq?.social?.links).length) {
      out.social.links = cloneSocial(uq.social.links)
      if (!s(out.social.title) && s(uq.social?.title)) out.social.title = s(uq.social.title)
    } else if (usfSocialToOx(usf?.socialLinks).length) {
      out.social.links = usfSocialToOx(usf.socialLinks)
      if (s(usf?.connectLabel) && !s(out.social.title)) out.social.title = s(usf.connectLabel).replace(/:\s*$/, '')
    }
  }
  if (!validRows(out.bottomBar.legalLinks).length) {
    const legal = firstRows(uq?.bottomBar?.legalLinks, usf?.legalLinks)
    if (validRows(legal).length) out.bottomBar.legalLinks = rows(legal)
  }
  return out
}

/* ------------------------------------------------------------------ Template 1 (usf) chrome */

/** `header` with gaps filled from the Template 4 `uq-header` first, then the Template 2 `ox-header`. */
export function usfHeaderWithFallback(usf: any, ox: any, uq?: any): any {
  if (!ox && !uq) return usf
  const out = { ...(usf || {}) }
  const usp = uq?.searchPanel || {}
  const sp = ox?.searchPanel || {}
  if (!s(out.universityName)) {
    const name = realName(uq?.branding?.siteName) || realName(ox?.branding?.siteName)
    if (name) out.universityName = name
  }
  if (!a(out.mainNavItems).length) {
    const nav = menuToUsfNav(uq?.megaMenu?.items).length ? menuToUsfNav(uq.megaMenu.items) : menuToUsfNav(ox?.megaMenu?.items)
    if (nav.length) out.mainNavItems = nav
  }
  if (!a(out.quickLinks).length) {
    const quick = firstRows(uq?.utilityLinks, ox?.utilityLinks)
    if (validRows(quick).length) {
      out.quickLinks = rows(quick)
      if (!s(out.quickLinksLabel)) out.quickLinksLabel = 'Quick Links'
    }
  }
  // the hub's call-to-action pills are Template 1's header action buttons
  if (!a(out.ctaButtons).length && validRows(uq?.ctas).length && !coveredBy(uq.ctas, out.quickLinks)) out.ctaButtons = rows(uq.ctas)
  if (!a(out.quickAudienceLinks).length) {
    const audience = firstRows(uq?.infoFor?.links, usp.quickLinks, sp.quickLinks)
    if (validRows(audience).length) {
      out.quickAudienceLinks = rows(audience)
      if (!s(out.infoForLabel)) out.infoForLabel = s(uq?.infoFor?.label) || 'Info For'
    }
  }
  if (!s(out.searchActionUrl)) {
    const src = usp.enabled !== false && s(usp.actionUrl) ? usp : sp.enabled !== false && s(sp.actionUrl) ? sp : null
    if (src) {
      out.searchActionUrl = s(src.actionUrl)
      out.searchQueryParam = s(out.searchQueryParam) || s(src.queryParam) || 'q'
      out.searchPlaceholder = s(out.searchPlaceholder) || s(src.placeholder)
    }
  }
  if (!s(out.searchPlaceholder) && s(out.searchActionUrl)) out.searchPlaceholder = s(usp.placeholder) || s(sp.placeholder) || out.searchPlaceholder
  return out
}

/** `footer` with gaps filled from the Template 4 `uq-footer` first, then the Template 2 `ox-footer`. */
export function usfFooterWithFallback(usf: any, ox: any, uq?: any): any {
  if (!ox && !uq) return usf
  const out = { ...(usf || {}) }
  const name = realName(uq?.bottomBar?.copyrightText) || altName(uq?.branding?.logoAlt) || realName(ox?.bottomBar?.copyrightText)
  if (!s(out.universityName) && name) out.universityName = name
  if (!s(out.address) && s(uq?.contact?.address)) out.address = s(uq.contact.address)
  if (!s(out.phone) && s(uq?.contact?.phone)) out.phone = s(uq.contact.phone)
  if (!a(out.navLinks).length) {
    const flat = (cols: unknown) => a(cols).flatMap((c: any) => validRows(c?.links))
    const nav = flat(uq?.columns).length ? flat(uq?.columns) : flat(ox?.columns)
    if (nav.length) out.navLinks = rows(nav)
  }
  if (!a(out.socialLinks).length) {
    const src = oxSocialToUsf(uq?.social?.links).length ? uq : oxSocialToUsf(ox?.social?.links).length ? ox : null
    if (src) {
      out.socialLinks = oxSocialToUsf(src.social.links)
      if (!s(out.connectLabel) && s(src.social?.title)) out.connectLabel = `${s(src.social.title)}:`
    }
  }
  if (!a(out.legalLinks).length) {
    const legal = firstRows(uq?.bottomBar?.legalLinks, ox?.bottomBar?.legalLinks)
    if (validRows(legal).length) out.legalLinks = rows(legal)
  }
  if (!s(out.copyrightNotice) && name) out.copyrightNotice = `© ${new Date().getFullYear()} ${name}`
  return out
}

/** Logo for a template when its own global has none. */
export const otherLogo = {
  /** Template 1 header/footer logo taken from the Template 4 globals, then the Template 2 globals */
  forUsf: (oxHeader: any, oxFooter: any, uqHeader?: any, uqFooter?: any) =>
    m(uqHeader?.branding?.logoFilled) ||
    m(uqFooter?.branding?.logo) ||
    m(uqHeader?.branding?.logoReverse) ||
    m(oxHeader?.branding?.logoFilled) ||
    m(oxFooter?.branding?.logo) ||
    m(oxHeader?.branding?.logoReverse) ||
    null,
}

/* ------------------------------------------------------------------ Template 3 (ub) chrome */

/**
 * `ub-header` with gaps filled from the Template 4 header first, then the (already filled) Template 2
 * header: name, logo, menu, red buttons, "Info for" links, search target. Level 2 + 3 menu links
 * become one link group per menu item.
 */
export function ubHeaderWithFallback(ub: any, ox: any, uq?: any): any {
  const out = { ...(ub || {}), infoFor: { ...(ub?.infoFor || {}) }, search: { ...(ub?.search || {}) } }
  const usp = uq?.searchPanel || {}
  if (!named(out.siteName)) {
    const name = realName(uq?.branding?.siteName) || realName(ox?.branding?.siteName)
    if (name) out.siteName = name
  }
  if (!m(out.logo)) {
    const logo = m(uq?.branding?.logoReverse) || m(uq?.branding?.logoFilled) || m(ox?.branding?.logoReverse) || m(ox?.branding?.logoFilled)
    if (logo) out.logo = logo
  }
  if (!a(out.nav).length) {
    const nav = menuToUbNav(uq?.megaMenu?.items).length ? menuToUbNav(uq.megaMenu.items) : menuToUbNav(ox?.megaMenu?.items)
    if (nav.length) out.nav = nav
  }
  if (!a(out.ctas).length) {
    if (validRows(uq?.ctas).length) out.ctas = rows(uq.ctas).slice(0, 3)
    else if (validRows(ox?.utilityLinks).length) out.ctas = rows(ox.utilityLinks).slice(0, 2)
  }
  if (!validRows(out.infoFor.links).length) {
    const info = firstRows(uq?.infoFor?.links, usp.quickLinks, ox?.searchPanel?.quickLinks)
    if (validRows(info).length) out.infoFor.links = plainRows(info).map((l) => ({ ...l, newTab: false }))
  }
  if (!s(out.infoFor.label) && s(uq?.infoFor?.label)) out.infoFor.label = s(uq.infoFor.label)
  if (!s(out.search.actionUrl)) out.search.actionUrl = s(usp.actionUrl) || s(ox?.searchPanel?.actionUrl) || out.search.actionUrl
  if (!s(out.search.param)) out.search.param = s(usp.queryParam) || s(ox?.searchPanel?.queryParam) || out.search.param
  return out
}

/**
 * `ub-footer` with gaps filled from the Template 4 footer first, then the (already filled) Template 2
 * footer. The optional Template 1 `footer` only supplies address / phone (Template 2 has neither).
 */
export function ubFooterWithFallback(ub: any, ox: any, uq?: any, usf?: any): any {
  const out = { ...(ub || {}), social: { ...(ub?.social || {}) }, contact: { ...(ub?.contact || {}) } }
  if (!a(out.columns).length) {
    const cols = columnsToUb(uq?.columns).length ? columnsToUb(uq.columns) : columnsToUb(ox?.columns)
    if (cols.length) out.columns = cols
  }
  if (!a(out.social.links).length) {
    const src = oxSocialToUb(uq?.social?.links).length ? uq : oxSocialToUb(ox?.social?.links).length ? ox : null
    if (src) {
      out.social.links = oxSocialToUb(src.social.links)
      if (!s(out.social.heading) && s(src.social?.title)) out.social.heading = s(src.social.title)
    }
  }
  if (!named(out.copyright)) {
    const name = realName(uq?.bottomBar?.copyrightText) || altName(uq?.branding?.logoAlt) || realName(ox?.bottomBar?.copyrightText)
    if (name) out.copyright = name
  }
  if (!validRows(out.legal).length) {
    const legal = firstRows(uq?.bottomBar?.legalLinks, ox?.bottomBar?.legalLinks)
    if (validRows(legal).length) out.legal = rows(legal)
  }
  // Template 3 shows the address on one line
  const address = s(uq?.contact?.address) || s(usf?.address)
  if (!s(out.address) && address) out.address = address.split(/\s*\n\s*/).filter(Boolean).join(', ')
  if (!s(out.phone)) out.phone = s(uq?.contact?.phone) || s(usf?.phone) || out.phone
  if (!s(out.contact.url) && s(uq?.contact?.linkUrl)) {
    out.contact.url = s(uq.contact.linkUrl)
    out.contact.label = s(out.contact.label) || s(uq.contact.linkLabel) || 'Contact us'
  }
  return out
}

/* ------------------------------------------------------------------ Template 4 (unique) chrome */

/**
 * `uq-header` (Template 2 header shape + "Info for" audience menu, call-to-action pills and an alert
 * banner) with empty content filled from the (already filled) Template 2 header, then directly from
 * the Template 1 header (anything the Template 2 header has no place for, or did not carry over).
 */
export function uqHeaderWithFallback(uq: any, ox: any, usf?: any, ub?: any): any {
  const out = {
    ...(uq || {}),
    branding: { ...(uq?.branding || {}) },
    searchPanel: { ...(uq?.searchPanel || {}) },
    megaMenu: { ...(uq?.megaMenu || {}) },
    infoFor: { ...(uq?.infoFor || {}) },
  }
  const ob = ox?.branding || {}
  const sp = ox?.searchPanel || {}
  // Template 1 call-to-action buttons (the Template 2 header has no place for them) — first, so the
  // quick links below can skip a copy of the same buttons.
  if (!validRows(out.ctas).length) {
    if (validRows(usf?.ctaButtons).length) out.ctas = rows(usf.ctaButtons).slice(0, 2)
    else if (s(usf?.giveUrl)) out.ctas = [row(s(usf.giveLabel) || 'Give', usf.giveUrl, true)]
  }

  if (!named(out.branding.siteName)) {
    const name = realName(ob.siteName) || realName(usf?.universityName)
    if (name) out.branding.siteName = name
  }
  if (!m(out.branding.logoReverse) && !m(out.branding.logoFilled)) {
    const pair = logoPair(ob)
    if (pair) [out.branding.logoReverse, out.branding.logoFilled] = pair
    else if (m(usf?.customLogo)) out.branding.logoReverse = out.branding.logoFilled = m(usf.customLogo)
  }
  if (!a(out.megaMenu.items).length) {
    const menu = cloneMenu(ox?.megaMenu?.items).length ? cloneMenu(ox.megaMenu.items) : usfNavToMenu(usf?.mainNavItems)
    if (menu.length) out.megaMenu.items = menu
  }
  out.megaMenu.promo = fillPromo(out.megaMenu.promo, ox?.megaMenu?.promo)
  if (!a(out.utilityLinks).length) {
    let quick: unknown = ox?.utilityLinks
    // the Template 2 bridge keeps only 5 Template 1 quick links: Template 4 shows them all
    if (truncatedFrom(quick, usf?.quickLinks)) quick = usf.quickLinks
    else if (truncatedFrom(quick, usf?.ctaButtons)) quick = usf.ctaButtons
    if (!validRows(quick).length) quick = usf?.quickLinks
    if (validRows(quick).length && !coveredBy(quick, out.ctas)) out.utilityLinks = rows(quick)
  }
  if (!a(out.searchPanel.quickLinks).length) {
    const quick = firstRows(sp.quickLinks, usf?.quickAudienceLinks)
    if (validRows(quick).length) out.searchPanel.quickLinks = plainRows(quick)
  }
  if (!s(out.searchPanel.actionUrl)) out.searchPanel.actionUrl = s(sp.actionUrl) || s(usf?.searchActionUrl) || out.searchPanel.actionUrl
  if (!s(out.searchPanel.queryParam)) out.searchPanel.queryParam = s(sp.queryParam) || s(usf?.searchQueryParam) || out.searchPanel.queryParam
  if (!s(out.searchPanel.placeholder)) out.searchPanel.placeholder = s(sp.placeholder) || s(usf?.searchPlaceholder) || out.searchPanel.placeholder
  if (!s(out.searchPanel.intro) && s(sp.intro)) out.searchPanel.intro = s(sp.intro)
  if (!headingName(out.searchPanel.heading) && headingName(sp.heading)) out.searchPanel.heading = s(sp.heading)
  if (!headingName(out.searchPanel.heading) && named(out.branding.siteName)) out.searchPanel.heading = `Search ${out.branding.siteName}`
  // "Info for" audience menu (Template 3 idea): the Template 2 search quick links are audience links
  // too; Template 1 has its own audience links.
  if (!validRows(out.infoFor.links).length) {
    const info = firstRows(sp.quickLinks, usf?.quickAudienceLinks)
    if (validRows(info).length) out.infoFor.links = plainRows(info)
  }
  if (!s(out.infoFor.label) && s(usf?.infoForLabel)) out.infoFor.label = s(usf.infoForLabel)
  if (ub) fillUqHeaderFromUb(out, ub)
  return out
}

/**
 * `uq-footer` (Template 2 footer shape + address / phone / contact button) filled from the (already
 * filled) Template 2 footer, then directly from the Template 1 footer.
 */
export function uqFooterWithFallback(uq: any, ox: any, usf?: any, ub?: any): any {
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
  const usfName = realName(usf?.universityName)

  if (!m(out.branding.logo)) {
    const logo = m(ox?.branding?.logo) || m(usf?.logo)
    if (logo) out.branding.logo = logo
  }
  if (!altName(out.branding.logoAlt)) {
    if (altName(ox?.branding?.logoAlt)) out.branding.logoAlt = s(ox.branding.logoAlt)
    else if (usfName) out.branding.logoAlt = `${usfName} — home`
  }
  if (!a(out.columns).length) {
    const cols = cloneColumns(ox?.columns).length ? cloneColumns(ox.columns) : linksToColumns(usf?.navLinks)
    if (cols.length) out.columns = cols
  }
  if (!a(out.social.links).length) {
    if (cloneSocial(ox?.social?.links).length) {
      out.social.links = cloneSocial(ox.social.links)
      if (!s(out.social.title) && s(ox.social?.title)) out.social.title = s(ox.social.title)
    } else if (usfSocialToOx(usf?.socialLinks).length) {
      out.social.links = usfSocialToOx(usf.socialLinks)
      if (!s(out.social.title) && s(usf?.connectLabel)) out.social.title = s(usf.connectLabel).replace(/:\s*$/, '')
    }
  }
  if (!named(out.bottomBar.copyrightText)) {
    const name = realName(ox?.bottomBar?.copyrightText) || usfName
    if (name) out.bottomBar.copyrightText = name
  }
  if (!validRows(out.bottomBar.legalLinks).length) {
    const legal = firstRows(ox?.bottomBar?.legalLinks, usf?.legalLinks)
    if (validRows(legal).length) out.bottomBar.legalLinks = rows(legal)
  }
  if (ub) fillUqFooterFromUb(out, ub)
  return out
}

/* Template 3 → Template 4 (last resort; `out` is the fresh copy made above, never an input). */

/** Template 3 `nav` → Template 2 / 4 mega-menu items (group links + "more" links become level 2). */
const ubNavToMenu = (nav: unknown) =>
  a(nav)
    .filter((n: any) => s(n?.label))
    .map((n: any) => ({
      id: id(),
      label: s(n.label),
      url: s(n.url),
      subItems: [...a(n.groups).flatMap((g: any) => validRows(g?.links)), ...validRows(n.more)].map((l: any) => ({ ...row(l.label, l.url, l.newTab), sublinks: [] })),
    }))

function fillUqHeaderFromUb(out: any, ub: any) {
  if (!named(out.branding.siteName) && named(ub.siteName)) out.branding.siteName = s(ub.siteName)
  if (!m(out.branding.logoReverse) && !m(out.branding.logoFilled) && m(ub.logo)) out.branding.logoReverse = out.branding.logoFilled = m(ub.logo)
  if (!a(out.megaMenu.items).length && ubNavToMenu(ub.nav).length) out.megaMenu.items = ubNavToMenu(ub.nav)
  if (!validRows(out.ctas).length && validRows(ub.ctas).length) out.ctas = rows(ub.ctas).slice(0, 2)
  if (!validRows(out.infoFor.links).length && validRows(ub.infoFor?.links).length) out.infoFor.links = plainRows(ub.infoFor.links)
  if (!s(out.infoFor.label) && s(ub.infoFor?.label)) out.infoFor.label = s(ub.infoFor.label)
  if (!s(out.searchPanel.actionUrl) && s(ub.search?.actionUrl)) out.searchPanel.actionUrl = s(ub.search.actionUrl)
  if (!s(out.searchPanel.queryParam) && s(ub.search?.param)) out.searchPanel.queryParam = s(ub.search.param)
  if (!headingName(out.searchPanel.heading) && named(out.branding.siteName)) out.searchPanel.heading = `Search ${out.branding.siteName}`
}

function fillUqFooterFromUb(out: any, ub: any) {
  if (!a(out.columns).length) {
    const cols = a(ub.columns)
      .flatMap((c: any) => a(c?.groups))
      .map((g: any) => ({ id: id(), heading: s(g?.heading), links: [...(s(g?.url) && s(g?.heading) ? [row(g.heading, g.url)] : []), ...rows(g?.links)] }))
      .filter((c) => c.links.length)
    if (cols.length) out.columns = cols
  }
  if (!a(out.social.links).length) {
    const social = a(ub.social?.links).filter((l: any) => s(l?.url) && s(l?.network))
    if (social.length) {
      out.social.links = social.map((l: any) => ({ id: id(), platform: s(l.network), label: capital(s(l.network)), url: s(l.url) }))
      if (!s(out.social.title) && s(ub.social?.heading)) out.social.title = s(ub.social.heading)
    }
  }
  if (!named(out.bottomBar.copyrightText) && named(ub.copyright)) out.bottomBar.copyrightText = s(ub.copyright)
  if (!validRows(out.bottomBar.legalLinks).length && validRows(ub.legal).length) out.bottomBar.legalLinks = rows(ub.legal)
  if (!s(out.contact.address) && s(ub.address)) out.contact.address = s(ub.address)
  if (!s(out.contact.phone) && s(ub.phone)) out.contact.phone = s(ub.phone)
  if (!s(out.contact.linkUrl) && s(ub.contact?.url)) {
    out.contact.linkUrl = s(ub.contact.url)
    if (s(ub.contact.label)) out.contact.linkLabel = s(ub.contact.label)
  }
}
