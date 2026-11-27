import type { Block } from 'payload'
import { duHomeBlocks } from './home'

export * from './shared'
export * from './home'

/** Every block available to Template 5 (du) pages (`du-pages.layout`). */
export const duBlocks: Block[] = [...duHomeBlocks]
