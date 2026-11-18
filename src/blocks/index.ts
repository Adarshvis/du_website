import type { Block } from 'payload'
import { heroBlocks } from './heroes'
import { bodyBlocks } from './content'
import { layoutBlocks } from './layout'
import { homeBlocks } from './home'

export * from './shared'
export * from './heroes'
export * from './content'
export * from './layout'
export * from './home'
export * from './profileCards'
export * from './directoryGrid'
export * from './ebookCatalog'
export * from './newsUpdates'

/** Every block a Page can contain at the top level (deduplicated by slug). */
const allBlocks: Block[] = [...heroBlocks, ...layoutBlocks, ...homeBlocks, ...bodyBlocks]
export const pageBlocks: Block[] = Array.from(new Map(allBlocks.map((b) => [b.slug, b])).values())
