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

/** Every block a Page can contain at the top level. */
export const pageBlocks: Block[] = [...heroBlocks, ...layoutBlocks, ...homeBlocks, ...bodyBlocks]
