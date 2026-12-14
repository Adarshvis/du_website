/**
 * Template 5 (du) page shell: optional breadcrumb → <main> (blocks) → runtime enhancements.
 */
import React from 'react'
import { DuBlocks } from './DuBlocks'
import { DuRuntime } from './DuRuntime'
import { A, arr, str, type Any } from './lib'

export function Breadcrumb({ items }: { items: { label: string; url?: string }[] }) {
  if (!items.length) return null
  return (
    <nav className="du-breadcrumb" aria-label="Breadcrumb">
      <div className="wrap">
        <ol>
          {items.map((c, i) => (
            <li key={i}>{c.url && i < items.length - 1 ? <A href={c.url}>{c.label}</A> : <span aria-current="page">{c.label}</span>}</li>
          ))}
        </ol>
      </div>
    </nav>
  )
}

const NON_ARTICLE_BLOCKS = new Set([
  'duHero',
  'duSyllabi',
  'duColleges',
  'duDepartments',
  'duCentres',
  'duFaculties',
  'duProgrammes',
  'duProgramme',
  'duNoticeList',
  'duContact',
  'duCredits',
  'duKulgeet',
  'duFoundation',
  'duUdhmodya',
  'duNaac',
  'duCareers',
  'duDsw',
  'duCpc',
  'duSitemap',
  'duSearchResults',
])

const normPath = (u?: string | null) => {
  const s = str(u).trim()
  if (!s || s === '/') return s
  return s.replace(/\/+$/, '')
}

function findSectionNav(headerNav: Any, path: string): { parent: string; heading: string; links: { label: string; url: string }[] } | null {
  const target = normPath(path)
  if (!target) return null
  for (const item of arr(headerNav?.nav)) {
    const parent = str(item?.label)
    const groups = [...arr(item?.groups), ...(item?.mega?.box ? [item.mega.box] : [])]
    for (const g of groups) {
      const links = arr(g?.links).filter((l: Any) => str(l?.label) && str(l?.url))
      if (links.some((l: Any) => normPath(l.url) === target)) {
        return { parent, heading: str(g?.heading) || parent, links }
      }
    }
  }
  return null
}

export function DuPage({ page, path, headerNav }: { page: Any; path: string; headerNav?: Any }) {
  const crumbs = arr<{ label: string; url?: string }>(page?.breadcrumbs).filter((c) => str(c?.label))
  const isHome = path === '/' || path === '/home'
  const blocks = arr(page?.layout)
  const hasHeroSrTitle = blocks.some((b: Any) => b?.blockType === 'duHero' && str(b?.srTitle))

  const isStaticArticle =
    !isHome &&
    blocks.some((b: Any) => b?.blockType === 'duRich') &&
    !blocks.some((b: Any) => NON_ARTICLE_BLOCKS.has(str(b?.blockType)))

  if (isStaticArticle) {
    const firstHeadIdx = blocks.findIndex((b: Any) => b?.blockType === 'duHeading')
    const h1Title = (firstHeadIdx >= 0 ? str(blocks[firstHeadIdx]?.text) : '') || str(page?.title)
    const sectionNav = findSectionNav(headerNav, path)
    const linkListBlock = blocks.find((b: Any) => b?.blockType === 'duLinkList')
    const extraLinks = arr(linkListBlock?.links).filter((l: Any) => str(l?.label) && str(l?.url))
    const richPlain = (node: Any): string =>
      !node || typeof node !== 'object' ? '' : typeof node.text === 'string' ? node.text : arr(node.children).map(richPlain).join(' ')
    const richLinks = (node: Any, out: { label: string; url: string }[] = []): { label: string; url: string }[] => {
      if (!node || typeof node !== 'object') return out
      if (node.type === 'link' && str(node.fields?.url)) {
        const label = richPlain(node).trim()
        if (label) out.push({ label, url: str(node.fields.url) })
        return out
      }
      for (const ch of arr(node.children)) richLinks(ch, out)
      return out
    }
    const moreBlock = blocks.find((b: Any) => b?.blockType === 'duRich' && /^More in\b/i.test(str(b?.head?.title)))
    const moreLinks = moreBlock ? richLinks(moreBlock?.body?.root) : []
    const sideHeading = sectionNav?.heading || str(linkListBlock?.title) || (moreBlock ? str(moreBlock.head?.title).replace(/^More in\s+/i, '') : '') || 'In this section'
    const sideLinks = sectionNav?.links?.length ? sectionNav.links : extraLinks.length ? extraLinks : moreLinks
    const kicker = sectionNav ? [sectionNav.parent, sectionNav.heading !== sectionNav.parent ? sectionNav.heading : ''].filter(Boolean).join(' · ') : ''
    const rawLead = str(page?.metaDescription).trim()
    const lead = rawLead && /[.!?।]$/.test(rawLead) ? rawLead : ''
    const normTxt = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase()
    const articleBlocks = blocks.filter((b: Any, idx: number) => {
      if (idx === firstHeadIdx || b === linkListBlock) return false
      if (sideLinks.length && b?.blockType === 'duRich' && /^(More in\b|Offices, bodies & committees$)/i.test(str(b?.head?.title))) return false
      if (lead && b?.blockType === 'duRich' && !str(b?.head?.title) && normTxt(richPlain(b?.body?.root)) === normTxt(lead)) return false
      return true
    })

    const hasTable = articleBlocks.some((b: Any) => b?.blockType === 'duTable')
    const tableSideNav = hasTable && sideLinks.length ? { heading: sideHeading, links: sideLinks, currentPath: path } : undefined

    return (
      <>
        <Breadcrumb items={crumbs} />
        <main id="main" tabIndex={-1} className="du-interior du-article-page">
          <section className="du-art-hero">
            <div className="wrap">
              {kicker ? <p className="du-art-hero__kicker">{kicker}</p> : null}
              <h1>{h1Title}</h1>
              {lead ? <p className="du-art-hero__lead">{lead}</p> : null}
            </div>
          </section>
          <div className={sideLinks.length && !hasTable ? 'wrap du-art-grid' : 'wrap du-art-single'}>
            <div className="du-art-main">
              <DuBlocks blocks={articleBlocks} sideNav={tableSideNav} />
            </div>
            {sideLinks.length && !hasTable ? (
              <aside className="du-art-side" aria-label={sideHeading}>
                <div className="du-sidecard">
                  <h2>{sideHeading}</h2>
                  <ul>
                    {sideLinks.map((l: Any, i: number) => {
                      const active = normPath(l.url) === normPath(path)
                      return (
                        <li key={i}>
                          <A href={l.url} className={active ? 'is-active' : undefined} aria-current={active ? 'page' : undefined}>
                            {l.label}
                          </A>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </aside>
            ) : null}
          </div>
        </main>
        <DuRuntime />
      </>
    )
  }

  return (
    <>
      <Breadcrumb items={crumbs} />
      <main id="main" tabIndex={-1} className={isHome ? undefined : 'du-interior'}>
        {isHome && !hasHeroSrTitle ? (
          <h1 className="sr">
            University of Delhi — <span lang="hi">दिल्ली विश्वविद्यालय</span>
          </h1>
        ) : null}
        <DuBlocks blocks={blocks} />
      </main>
      <DuRuntime />
    </>
  )
}
