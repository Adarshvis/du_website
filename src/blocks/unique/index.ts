import type { Block } from 'payload'
import { uqHeroBlocks } from './heroes'
import { uqContentBlocks } from './content'
import { uqListBlocks } from './lists'
import { uqInteractiveBlocks } from './interactive'
import { UQ_L1, UqColumns, uqLayoutBlocks } from './layout'

export * from './shared'
export * from './richtext'
export * from './heroes'
export * from './content'
export * from './lists'
export * from './interactive'
export * from './layout'

/**
 * Every block available to Template 4 (Unique) pages (`uq-pages.layout`).
 */
export const uqBlocks: Block[] = [
  ...uqHeroBlocks,
  ...uqContentBlocks,
  ...uqListBlocks,
  ...uqInteractiveBlocks,
  ...uqLayoutBlocks,
]

/** Body sections of a News article / Event detail page (below the generated hero): no heroes. */
export const uqBodyBlocks: Block[] = [...UQ_L1, UqColumns]
