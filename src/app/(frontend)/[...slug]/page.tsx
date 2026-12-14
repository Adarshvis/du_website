import React from 'react'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { BlockRenderer } from '@/components/BlockRenderer'
import { OxPage } from '@/components/ox/OxPage'
import { UbPage } from '@/components/ub/UbPage'
import { UqPage } from '@/components/unique/UqPage'
import { DuPage } from '@/components/du/DuPage'
import { withDuNoticeFeeds } from '@/lib/du-notices-data'
import { duSearch } from '@/lib/du-search'
import { DuHelpView, DuSearchView } from '@/components/du/DuBuiltIn'
import { UsfSearchResults } from '@/components/UsfSearchResults'
import {
  getLatestNews,
  getSiteSettingsData,
  getUpcomingEvents,
  mediaOf,
  oxSearch,
  resolvePage,
  getDuHeaderData,
  getDuFooterData,
  getDuGrievanceSettingsData,
} from '@/lib/payload'
import { needsFeeds, templateOf, type TemplateKey } from '@/lib/bridge'
import { resolveSupportPortalConfig } from '@/lib/supportConfig'
import { SupportPortalCta } from '@/components/SupportPortalCta'
import PROGRAMMES from '@/data/du/programmes.json'

type PageProps = {
  params: Promise<{
    slug: string[]
  }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * Built-in /search pages (Templates 2–4), used unless the active template owns a "search" page: a page
 * translated from another template has no results block (search results are not carried over).
 */
const SEARCH_PAGE: Partial<Record<TemplateKey, { title: string; layout: any[] }>> = {
  usf: {
    title: 'Search',
    layout: [{ id: 'r', blockType: 'usfSearchResults', param: 'q' }],
  },
  unique: {
    title: 'Search',
    layout: [
      { id: 'h', blockType: 'uqPageHero', variant: 'compact', title: 'Search' },
      { id: 'r', blockType: 'uqSearchResults', param: 'q' },
    ],
  },
  ub: { title: 'Search', layout: [{ id: 'h', blockType: 'ubPageHeader' }, { id: 'r', blockType: 'ubSearchResults' }] },
  ox: {
    title: 'Search',
    layout: [
      { id: 'h', blockType: 'oxPageHero', title: 'Search' },
      { id: 'r', blockType: 'oxSearchResults', param: 'q' },
    ],
  },
  du: {
    title: 'Search',
    layout: [{ id: 'r', blockType: 'duSearchResults', param: 'q' }],
  },
}

/**
 * Built-in /help page (Template 5), used when no "help" page exists: DuHelpView shows the page header and
 * the Accessibility card (/help#accessibility, linked from the header) with or without CMS content.
 */
const HELP_PAGE: Partial<Record<TemplateKey, { title: string; breadcrumbs: { label: string; url?: string }[]; layout: any[] }>> = {
  du: { title: 'Help', breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Help' }], layout: [] },
}

/** Built-in /website-credits page (Template 5): the duCredits block, unless a du page with that slug exists. */
const CREDITS_PAGE = {
  title: 'Website Credits',
  breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Website Policies', url: '/website-policies' }, { label: 'Website Credits' }],
  layout: [{ id: 'credits', blockType: 'duCredits' }],
}

/** Built-in /du-kulgeet page (Template 5): official DU Kulgeet audio, bilingual lyrics, and poster. */
const KULGEET_PAGE = {
  title: 'डीयू कुलगीत · University of Delhi Anthem',
  metaDescription: 'Official University of Delhi Kulgeet — listen to the MP3 audio and read the lyrics in Hindi and English.',
  breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'About DU', url: '/about-du' }, { label: 'DU Kulgeet' }],
  layout: [{ id: 'kulgeet', blockType: 'duKulgeet' }],
}

const BUILTIN_DU_PAGES: Record<
  string,
  { title: string; metaDescription: string; breadcrumbs: { label: string; url?: string }[]; layout: any[] }
> = {
  'university-of-delhi-foundation': {
    title: 'University of Delhi Foundation',
    metaDescription:
      'A not-for-profit Section-8 company established by the University of Delhi to build and support the Delhi University Endowment Fund.',
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Important Links', url: '/important-links' },
      { label: 'University of Delhi Foundation' },
    ],
    layout: [{ id: 'du-foundation', blockType: 'duFoundation' }],
  },
  'udhmodya-foundation': {
    title: 'Udhmodya Foundation',
    metaDescription:
      'A Section-8 entrepreneurial incubator of the University of Delhi supporting students, faculty, and budding founders from ideation to acceleration.',
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Important Links', url: '/important-links' },
      { label: 'Udhmodya Foundation' },
    ],
    layout: [{ id: 'du-udhmodya', blockType: 'duUdhmodya' }],
  },
  'about-du/du-naac': {
    title: 'DU - NAAC',
    metaDescription:
      'The University of Delhi has been awarded the highest NAAC A++ Grade with a CGPA of 3.55 in Cycle 2 Accreditation.',
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'About DU', url: '/about-du' }, { label: 'DU - NAAC' }],
    layout: [{ id: 'du-naac', blockType: 'duNaac' }],
  },
  careers: {
    title: 'Jobs & Opportunities',
    metaDescription:
      'Centralised recruitment advertisements, result notifications, departmental and college posts, and ad-hoc panels at the University of Delhi.',
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Important Links', url: '/important-links' },
      { label: 'Jobs & Opportunities' },
    ],
    layout: [{ id: 'du-careers', blockType: 'duCareers' }],
  },
  'dean-students-welfare': {
    title: "Dean Students' Welfare",
    metaDescription:
      "For the holistic development of our students, the Office of Dean Students' Welfare strives to create opportunities that promote excellence in academics and beyond.",
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Students', url: '/students' },
      { label: "Dean Students' Welfare" },
    ],
    layout: [{ id: 'du-dsw', blockType: 'duDsw' }],
  },
  'central-placement-cell': {
    title: 'Central Placement Cell (CPC)',
    metaDescription:
      "The University of Delhi's official placement and internship office under the Dean Students' Welfare.",
    breadcrumbs: [
      { label: 'Home', url: '/' },
      { label: 'Amenities', url: '/amenities' },
      { label: 'Central Placement Cell' },
    ],
    layout: [{ id: 'du-cpc', blockType: 'duCpc' }],
  },
}

const GRIEVANCE_FALLBACK_PAGE = {
  title: 'Student Grievance Redressal',
  metaDescription: 'Submit and track grievances online with University of Delhi.',
  breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Student Grievance Redressal' }],
  layout: [{ id: 'grv', blockType: 'duGrievance', showHelpLinks: true }],
}

/**
 * The page for a slug: the active template's own page, else the same slug in another template
 * translated (content bridge, Template 4 first — see resolvePage), else a built-in search / help page.
 */
/**
 * Built-in /programmes/<id> pages (Template 5): one per programme in src/data/du/programmes.json,
 * rendered by the duProgramme block, unless a du page with that slug exists.
 */
function programmePage(clean: string, template: TemplateKey): any | null {
  const m = /^programmes\/([a-z0-9-]+)$/.exec(clean)
  if (template !== 'du' || !m) return null
  const e = (PROGRAMMES as any).entries.find((x: any) => x.id === m[1])
  if (!e) return null
  return {
    title: e.name,
    breadcrumbs: [{ label: 'Home', url: '/' }, { label: 'Academics', url: '/courses-syllabi' }, { label: 'Programmes', url: '/programmes' }, { label: e.subject }],
    layout: [{ id: 'p', blockType: 'duProgramme', programme: e.id }],
  }
}

async function pageFor(clean: string, template: TemplateKey): Promise<any | null> {
  if (clean === 'du-kulgeet' && template === 'du') return KULGEET_PAGE
  const resolved = await resolvePage(clean, template)
  if (template === 'du' && BUILTIN_DU_PAGES[clean]) {
    return { ...(resolved || {}), ...BUILTIN_DU_PAGES[clean] }
  }
  if (!resolved || resolved.bridgedFrom) {
    const prog = programmePage(clean, template)
    if (prog) return prog
    if (clean === 'website-credits' && template === 'du') return CREDITS_PAGE
  }
  const search = clean === 'search' ? SEARCH_PAGE[template] : undefined
  if (search && (!resolved || resolved.bridgedFrom)) return search
  if (template === 'du' && clean === 'students-grievance-redressal' && (!resolved || resolved.bridgedFrom)) {
    return GRIEVANCE_FALLBACK_PAGE
  }
  return resolved || (clean === 'help' ? HELP_PAGE[template] || null : null)
}

/** decodeURIComponent that keeps the raw segment instead of throwing on malformed escapes (e.g. %E0%A4%A). */
const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

function cleanSlug(segments: string[]) {
  // A decoded segment may contain "/" or "\" (from %2F / %5C). Re-split on them and drop empty parts,
  // so the result can never start with "/" or "\": otherwise redirect(`/${clean}`) would become a
  // protocol-relative "//evil.example" and send visitors off-site (open redirect).
  let parts = segments
    .flatMap((s) => safeDecode(s).split(/[\\/]+/))
    .map((s) => s.trim())
    .filter(Boolean)
  if (parts.length === 0) return ''
  const last = parts.length - 1
  parts[last] = parts[last].replace(/\.html?$/i, '')
  if (parts[last] === 'index') parts = parts.slice(0, last)
  if (parts[0] === 'news' && parts.length === 3) parts = ['news', parts[2]]
  return parts.join('/')
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const clean = cleanSlug(slug)
  const template = templateOf(await getSiteSettingsData())

  // The active template's own page, or another template's page with this slug (content bridge).
  const pageDoc = await pageFor(clean, template)
  if (!pageDoc) return template === 'usf' ? {} : { title: 'Page not found' }
  if (template !== 'usf') {
    return {
      title: pageDoc.title,
      description: pageDoc.metaDescription || undefined,
    }
  }
  const og = mediaOf(pageDoc.ogImage)
  return {
    title: pageDoc.title,
    description: pageDoc.metaDescription || undefined,
    openGraph: og?.url ? { images: [og.url] } : undefined,
  }
}

export default async function DynamicPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const clean = cleanSlug(slug)
  const decodedRaw = slug.map((s) => decodeURIComponent(s)).join('/')

  if (clean !== decodedRaw) redirect(clean ? `/${clean}` : '/')

  const settings = await getSiteSettingsData()
  const template = templateOf(settings)
  if (template === 'du' && (clean === 'student-grievance-redressal' || clean === 'grievance' || clean === 'grievance-redressal')) {
    redirect('/students-grievance-redressal')
  }
  const supportPortal = resolveSupportPortalConfig(settings)
  const pageDoc = await pageFor(clean, template)
  // No page anywhere (or `not-found`, which is never borrowed): the active template's own 404.
  if (!pageDoc) notFound()

  if (template === 'usf' && clean === 'search' && pageDoc === SEARCH_PAGE.usf) {
    const sp = await searchParams
    const rawQ = sp.q
    const q = Array.isArray(rawQ) ? rawQ[0] || '' : rawQ || ''
    const found = await oxSearch(q)
    return (
      <UsfSearchResults
        query={q}
        pages={found.pages.map((p: any) => ({
          title: p.title || p.slug,
          url: p.slug === 'home' ? '/' : `/${p.slug}`,
          summary: p.metaDescription || undefined,
        }))}
        news={found.news.map((n: any) => ({
          title: n.title,
          url: n.externalUrl || `/news/${n.slug}`,
          meta: n.category || 'News',
          summary: n.excerpt || undefined,
        }))}
        events={found.events.map((ev: any) => ({
          title: ev.title,
          url: ev.externalUrl || `/events/${ev.slug}`,
          meta: ev.location || 'Event',
          summary: ev.description || undefined,
        }))}
      />
    )
  }

  const showHelpCta = clean === 'help' || clean === 'contact' || clean === 'contact-us'

  if (template === 'unique') {
    return (
      <>
        <UqPage page={pageDoc} searchParams={await searchParams} path={`/${clean}`} feedback={clean !== 'not-found'} />
        {showHelpCta ? <SupportPortalCta config={supportPortal} contained /> : null}
      </>
    )
  }
  if (template === 'ub') {
    return (
      <>
        <UbPage page={pageDoc} path={`/${clean}`} searchParams={await searchParams} />
        {showHelpCta ? <SupportPortalCta config={supportPortal} contained /> : null}
      </>
    )
  }
  if (template === 'ox') {
    return (
      <>
        <OxPage page={pageDoc} searchParams={await searchParams} path={`/${clean}`} feedback={clean !== 'not-found'} />
        {showHelpCta ? <SupportPortalCta config={supportPortal} contained /> : null}
      </>
    )
  }
  if (template === 'du') {
    const sp = await searchParams
    const hasSearchBlock = Array.isArray(pageDoc.layout) && pageDoc.layout.some((b: any) => b?.blockType === 'duSearchResults')
    if (clean === 'search' && (!pageDoc || pageDoc === SEARCH_PAGE.du || hasSearchBlock)) {
      const rawQ = sp.q
      const q = Array.isArray(rawQ) ? rawQ[0] || '' : rawQ || ''
      const rawScope = sp.scope
      const scope = Array.isArray(rawScope) ? rawScope[0] : rawScope
      const found = await duSearch(q, scope)
      return <DuSearchView query={q} scope={scope} {...found} />
    }
    if (clean === 'help') return <DuHelpView page={pageDoc} supportPortal={supportPortal} />
    // Site Map blocks list the header / footer menus: hand them the two globals
    // Contact Us lists the addresses / phone / email and the campus map kept in the footer settings
    if (Array.isArray(pageDoc?.layout) && pageDoc.layout.some((b: any) => b?.blockType === 'duContact')) {
      const footer = await getDuFooterData()
      pageDoc.layout = pageDoc.layout.map((b: any) => (b?.blockType === 'duContact' ? { ...b, footer, supportPortal } : b))
    }
    if (Array.isArray(pageDoc?.layout) && pageDoc.layout.some((b: any) => b?.blockType === 'duSitemap')) {
      const [header, footer] = await Promise.all([getDuHeaderData(), getDuFooterData()])
      pageDoc.layout = pageDoc.layout.map((b: any) => (b?.blockType === 'duSitemap' ? { ...b, menus: { header, footer } } : b))
    }
    const headerNav = clean && clean !== 'home' ? await getDuHeaderData() : undefined
    if (Array.isArray(pageDoc?.layout) && pageDoc.layout.some((b: any) => b?.blockType === 'duGrievance')) {
      const grievanceSettings = await getDuGrievanceSettingsData()
      pageDoc.layout = pageDoc.layout.map((b: any) =>
        b?.blockType === 'duGrievance' ? { ...b, grievanceSettings } : b,
      )
    }
    return <DuPage page={await withDuNoticeFeeds(pageDoc)} path={`/${clean}`} headerNav={headerNav} />
  }

  // Pages translated from another template (any of 2–4) may carry live news / events sections.
  const feeds = pageDoc.bridgedFrom && needsFeeds(pageDoc.layout)
  const [latestNews, upcomingEvents] = feeds ? await Promise.all([getLatestNews(4), getUpcomingEvents(3)]) : [[], []]

  return (
    <>
      <BlockRenderer
        blocks={pageDoc.layout || []}
        breadcrumbs={pageDoc.breadcrumbs || []}
        latestNews={latestNews}
        upcomingEvents={upcomingEvents}
        wrap
        pageSlug={clean}
      />
      {showHelpCta ? <SupportPortalCta config={supportPortal} contained /> : null}
    </>
  )
}
