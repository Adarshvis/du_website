import type { Block } from 'payload'
import { bodyBlocks, leafBlocks } from './content'
import { appearance } from './shared'

/** Two-column page body: secondary nav (+ optional sidebar blocks) and the main content well. */
export const SidebarPageLayoutBlock: Block = {
  slug: 'sidebarPageLayout',
  labels: { singular: 'Two-Column Layout (nav + content)', plural: 'Two-Column Layouts' },
  fields: [
    { name: 'sidebarTitle', type: 'text', label: 'Secondary navigation toggle label' },
    {
      name: 'sidebarLinks',
      type: 'array',
      label: 'Secondary navigation links',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        { name: 'isActive', type: 'checkbox', label: 'Current page' },
        { name: 'isExternal', type: 'checkbox', label: 'Opens in new tab' },
      ],
    },
    { name: 'mainHeading', type: 'text', label: 'Main heading (H2 #content-title)' },
    { name: 'main', type: 'blocks', label: 'Main column content', blocks: bodyBlocks },
    { name: 'sidebar', type: 'blocks', label: 'Sidebar content (below the navigation)', blocks: leafBlocks },
    ...appearance(),
  ],
}

/** Full-width page body (.mainContent.fullContent). */
export const FullContentBlock: Block = {
  slug: 'fullContent',
  labels: { singular: 'Full-width Content Area', plural: 'Full-width Content Areas' },
  fields: [
    { name: 'flush', type: 'checkbox', label: 'No top spacing (.mainContent--flush)' },
    { name: 'blocks', type: 'blocks', label: 'Content', blocks: bodyBlocks },
    ...appearance(),
  ],
}

export const layoutBlocks: Block[] = [SidebarPageLayoutBlock, FullContentBlock]
