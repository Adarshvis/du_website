import type { Block } from 'payload'
import { oxHeroBlocks } from './heroes'
import { oxContentBlocks } from './content'
import { oxListBlocks } from './lists'
import { oxInteractiveBlocks } from './interactive'
import { OX_L1, OxColumns, oxLayoutBlocks } from './layout'

export * from './shared'
export * from './richtext'
export * from './heroes'
export * from './content'
export * from './lists'
export * from './interactive'
export * from './layout'

/**
 * Every block available to Template 2 (Oxford-style / proto-ox) pages (`ox-pages.layout`).
 */
export const oxBlocks: Block[] = [
  ...oxHeroBlocks,
  ...oxContentBlocks,
  ...oxListBlocks,
  ...oxInteractiveBlocks,
  ...oxLayoutBlocks,
]

/** Body sections of a News article / Event detail page (below the generated hero): no heroes. */
export const oxBodyBlocks: Block[] = [...OX_L1, OxColumns]
