/**
 * Template 4 block dispatcher: uq-pages `layout` → proto-ox markup. Every block of
 * src/blocks/ox/* has a component here. Unknown block types render nothing (and warn in dev).
 */
import React from 'react'
import { str, type Any } from './lib'
import type { Ctx, SearchParams } from './parts'
import { UqHero, UqHeroSlider, UqPageHero, UqSplitHero } from './blocks/heroes'
import {
  UqCtaBandBlock,
  UqDividerBlock,
  UqGatewayBlock,
  UqQuotesBlock,
  UqFeatureBlock,
  UqFigureBlock,
  UqHeadingBlock,
  UqKeyFactsBlock,
  UqNoticeBlock,
  UqQuoteBlock,
  UqRichTextBlock,
  UqSearchBandBlock,
  UqStatsBlock,
  UqTableBlock,
  UqTextSplitBlock,
  UqVideoBlock,
} from './blocks/content'
import {
  UqAzIndexBlock,
  UqCardGridBlock,
  UqCarouselBlock,
  UqContactCardsBlock,
  UqEventListBlock,
  UqFileListBlock,
  UqGalleryBlock,
  UqLinkGridBlock,
  UqLinkListBlock,
  UqNewsListBlock,
  UqProfileBlock,
  UqSearchResultsBlock,
  UqTilesBlock,
} from './blocks/lists'
import { UqAccordionBlock, UqContactFormBlock, UqSidenavBlock } from './blocks/interactive'
import { UqColumnsBlock, UqPanelBlock, UqTabsBlock } from './blocks/layout'

type BlockComponent = (p: { block: Any; ctx: Ctx }) => React.ReactNode | Promise<React.ReactNode>

export const UQ_BLOCK_COMPONENTS: Record<string, BlockComponent> = {
  // heroes
  uqHeroSlider: UqHeroSlider,
  uqHero: UqHero,
  uqPageHero: UqPageHero,
  uqSplitHero: UqSplitHero,
  // content
  uqRichText: UqRichTextBlock,
  uqHeading: UqHeadingBlock,
  uqFigure: UqFigureBlock,
  uqQuote: UqQuoteBlock,
  uqStats: UqStatsBlock,
  uqKeyFacts: UqKeyFactsBlock,
  uqNotice: UqNoticeBlock,
  uqVideo: UqVideoBlock,
  uqTable: UqTableBlock,
  uqTextSplit: UqTextSplitBlock,
  uqFeature: UqFeatureBlock,
  uqCtaBand: UqCtaBandBlock,
  uqSearchBand: UqSearchBandBlock,
  uqGateway: UqGatewayBlock,
  uqQuotes: UqQuotesBlock,
  uqDivider: UqDividerBlock,
  // lists
  uqTiles: UqTilesBlock,
  uqCardGrid: UqCardGridBlock,
  uqCarousel: UqCarouselBlock,
  uqLinkGrid: UqLinkGridBlock,
  uqLinkList: UqLinkListBlock,
  uqNewsList: UqNewsListBlock,
  uqEventList: UqEventListBlock,
  uqSearchResults: UqSearchResultsBlock,
  uqAzIndex: UqAzIndexBlock,
  uqGallery: UqGalleryBlock,
  uqContactCards: UqContactCardsBlock,
  uqProfile: UqProfileBlock,
  uqFileList: UqFileListBlock,
  // interactive
  uqAccordion: UqAccordionBlock,
  uqTabs: UqTabsBlock,
  uqContactForm: UqContactFormBlock,
  uqSidenav: UqSidenavBlock,
  // layout / containers
  uqColumns: UqColumnsBlock,
  uqPanel: UqPanelBlock,
}

export const HERO_BLOCKS = new Set(['uqHeroSlider', 'uqHero', 'uqPageHero', 'uqSplitHero'])

export function blockUid(block: Any, index: number, prefix = 'b') {
  return str(block?.sec?.anchor) || `${prefix}${index + 1}`
}

/**
 * Blocks that are children of proto's `.c-prose` when they appear nested (columns / tab panels):
 * consecutive ones are rendered inside ONE `<div class="c-prose">` (CONTRACT "prose split rule").
 */
export function isProseBlock(b: Any) {
  switch (b?.blockType) {
    case 'uqRichText':
    case 'uqTable':
    case 'uqNotice':
      return true
    case 'uqQuote':
      return b.variant !== 'feature'
    case 'uqAccordion':
      return b.variant === 'plain'
    case 'uqVideo':
      return b.layout !== 'withText'
    case 'uqFigure':
      return b.captionStyle !== 'bar'
    default:
      return false
  }
}

type RenderOpts = { searchParams: SearchParams; path: string; pageTitle?: string }

function renderOne(block: Any, ctx: Ctx, key: React.Key) {
  ctx.blockType = block?.blockType
  const Comp = UQ_BLOCK_COMPONENTS[block?.blockType]
  if (!Comp) {
    if (process.env.NODE_ENV !== 'production') console.warn(`[uq] no renderer for block "${block?.blockType}"`)
    return null
  }
  return <Comp key={key} block={block} ctx={ctx} />
}

/** Nested block list (inside uqColumns main/aside or an uqTabs panel): no section bands. */
export function NestedBlocks({ blocks, uidPrefix, opts }: { blocks: Any[]; uidPrefix: string; opts: RenderOpts }) {
  const list = Array.isArray(blocks) ? blocks : []
  const renderNested = (bs: Any[], prefix: string) => <NestedBlocks blocks={bs} uidPrefix={prefix} opts={opts} />
  const out: React.ReactNode[] = []
  let i = 0
  let prevProse = false
  while (i < list.length) {
    if (isProseBlock(list[i])) {
      const start = i
      const group: Any[] = []
      while (i < list.length && isProseBlock(list[i])) group.push(list[i++])
      const items = group.map((b, j) =>
        renderOne(b, { index: start + j, uid: blockUid(b, start + j, uidPrefix), ...opts, nested: true, inProse: true, renderNested }, b.id || `${start + j}`),
      )
      // A lone plain accordion (e.g. after a heading in a course tab) is not wrapped in prose.
      if (group.every((b) => b.blockType === 'uqAccordion')) {
        out.push(<React.Fragment key={`g${start}`}>{group.map((b, j) => renderOne(b, { index: start + j, uid: blockUid(b, start + j, uidPrefix), ...opts, nested: true, renderNested }, b.id || j))}</React.Fragment>)
      } else {
        out.push(
          <div className={start > 0 ? 'c-prose u-mt-md' : 'c-prose'} key={`g${start}`}>
            {items}
          </div>,
        )
      }
      prevProse = true
      continue
    }
    const b = list[i]
    out.push(renderOne(b, { index: i, uid: blockUid(b, i, uidPrefix), ...opts, nested: true, afterProse: prevProse, renderNested }, b.id || i))
    prevProse = false
    i++
  }
  return <>{out}</>
}

export function UqBlocks({
  blocks,
  searchParams,
  path,
  pageTitle,
  afterFirst,
  nested,
  uidPrefix = 'b',
}: {
  blocks: Any[]
  searchParams: SearchParams
  path: string
  pageTitle?: string
  /** rendered right after the first block (the page watermark, proto: "right after the hero") */
  afterFirst?: React.ReactNode
  nested?: boolean
  uidPrefix?: string
}) {
  const list = Array.isArray(blocks) ? blocks : []
  return (
    <>
      {!list.length && afterFirst}
      {list.map((block, i) => {
        const ctx: Ctx = {
          index: i,
          uid: blockUid(block, i, uidPrefix),
          searchParams,
          path,
          pageTitle,
          nested,
          // proto: the next component sits in the same section, so trailing margins collapse into its .u-mt-xl
          nextContinues: Boolean(list[i + 1]?.sec?.flushTop) && list[i + 1]?.blockType !== 'uqColumns',
          renderNested: (bs: Any[], prefix: string) => <NestedBlocks blocks={bs} uidPrefix={prefix} opts={{ searchParams, path, pageTitle }} />,
        }
        return (
          <React.Fragment key={block?.id || i}>
            {renderOne(block, ctx, 'b')}
            {i === 0 && afterFirst}
          </React.Fragment>
        )
      })}
    </>
  )
}
