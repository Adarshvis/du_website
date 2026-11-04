'use client'

import React from 'react'
import { renderContentBlock } from './blocks/renderContent'
import { renderHomeBlock } from './blocks/renderHome'
import { BLOCK_CSS, Ctx, SmartLink } from './blocks/util'

export type BlockRendererProps = {
  blocks?: any[]
  latestNews?: any[]
  upcomingEvents?: any[]
  /** Page breadcrumbs; rendered right after the first hero block (as in the prototype). */
  breadcrumbs?: { label: string; url?: string | null }[]
  /** Wrap output in <div id="content" class="content" role="main"> (interior pages). The homepage supplies its own wrapper. */
  wrap?: boolean
  /** Page slug, exposed as data-page on #content so per-page CSS (public/assets/css/legacy-secondary.css) can be scoped. */
  pageSlug?: string
}

const HERO_TYPES = new Set(['interiorHero', 'mediaHero', 'heroBanner'])
// Blocks that don't carry their own .u-wrapper; inside a full-width area they get one.
const NEEDS_WRAPPER = new Set([
  'richText',
  'mediaImage',
  'embed',
  'imageGrid',
  'buttonRow',
  'blockquote',
  'calloutText',
  'dataTable',
  'dateList',
  'divider',
  'accordion',
  'infoSection',
])

const Breadcrumbs: React.FC<{ items: NonNullable<BlockRendererProps['breadcrumbs']> }> = ({ items }) => (
  <nav className="breadcrumbs u-wrapper u-clearfix" aria-label="Breadcrumb">
    <ul className="breadcrumb_menu u-list">
      {items.map((b, i) => (
        <li key={i} className="breadcrumb_item">
          {b.url && i < items.length - 1 ? (
            <SmartLink href={b.url} className="breadcrumb_link">
              {b.label}
            </SmartLink>
          ) : (
            b.label
          )}
        </li>
      ))}
    </ul>
  </nav>
)

export const BlockRenderer: React.FC<BlockRendererProps> = ({
  blocks = [],
  latestNews = [],
  upcomingEvents = [],
  breadcrumbs,
  wrap = false,
  pageSlug,
}) => {
  if (!blocks || blocks.length === 0) return null

  const render = (list: any[] | undefined, wrapNeeded: boolean, ctx: Ctx, prefix: string): React.ReactNode =>
    (list || []).map((b, i) => {
      const uid = `${prefix}${b.id || i}`.replace(/[^a-zA-Z0-9_-]/g, '')
      const node = renderContentBlock(b, uid, ctx) ?? renderHomeBlock(b, uid, ctx)
      if (node == null) return null
      return wrapNeeded && NEEDS_WRAPPER.has(b.blockType) ? (
        <div key={uid} className="u-wrapper">
          {node}
        </div>
      ) : (
        <React.Fragment key={uid}>{node}</React.Fragment>
      )
    })

  const ctx: Ctx = {
    latestNews,
    upcomingEvents,
    renderChildren: (list, wrapNeeded = false) => render(list, wrapNeeded, ctx, 'c'),
  }

  const firstHero = blocks.findIndex((b) => HERO_TYPES.has(b.blockType))
  const crumbsAt = firstHero >= 0 ? firstHero : -1
  const out: React.ReactNode[] = []
  blocks.forEach((b, i) => {
    out.push(...(render([b], false, ctx, `t${i}-`) as React.ReactNode[]))
    if (breadcrumbs?.length && i === crumbsAt) out.push(<Breadcrumbs key="crumbs" items={breadcrumbs} />)
  })
  if (breadcrumbs?.length && crumbsAt === -1) out.unshift(<Breadcrumbs key="crumbs" items={breadcrumbs} />)

  const body = (
    <>
      <style dangerouslySetInnerHTML={{ __html: BLOCK_CSS }} />
      {out}
    </>
  )
  return wrap ? (
    <div id="content" className="content" role="main" data-page={pageSlug}>
      {body}
    </div>
  ) : (
    body
  )
}
