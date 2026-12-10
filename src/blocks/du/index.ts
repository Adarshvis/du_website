import type { Block } from 'payload'
import { duHomeBlocks } from './home'
import { duDirectoryBlocks } from './directories'

export * from './shared'
export * from './home'
export * from './directories'

/** Every block available to Template 5 (du) pages (`du-pages.layout`). */
export const duBlocks: Block[] = [...duHomeBlocks, ...duDirectoryBlocks]
