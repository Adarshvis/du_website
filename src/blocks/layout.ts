import type { Block } from 'payload'
import { bodyBlocks, leafBlocks } from './content'
import { appearance } from './shared'
import { colorField } from '../globals/fields'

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
    {
      type: 'collapsible',
      label: 'Side Navbar Settings (Sticky & Card Styling)',
      admin: { initCollapsed: false },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'stickySidebar',
              type: 'checkbox',
              label: 'Make Side Navbar Sticky',
              defaultValue: false,
              admin: {
                width: '50%',
                description: 'Keeps the side navigation fixed in view as user scrolls through the content column.',
              },
            },
            {
              name: 'stickyTopOffset',
              type: 'number',
              label: 'Sticky Top Offset (px)',
              defaultValue: 100,
              admin: {
                width: '50%',
                condition: (_, siblingData) => Boolean(siblingData?.stickySidebar),
                description: 'Distance from top of screen when sticky (default: 100px).',
              },
            },
          ],
        },
        {
          name: 'sidebarCardStyle',
          type: 'checkbox',
          label: 'Style Side Navbar as Card',
          defaultValue: false,
          admin: {
            description: 'Wraps the navigation in a card container with background, rounded corners, subtle shadow, and polished link styling.',
          },
        },
        {
          type: 'row',
          admin: { condition: (_, siblingData) => Boolean(siblingData?.sidebarCardStyle) },
          fields: [
            colorField('sidebarCardBg', 'Card Background Color'),
            colorField('sidebarCardBorderColor', 'Card Border Color'),
          ],
        },
        {
          type: 'row',
          admin: { condition: (_, siblingData) => Boolean(siblingData?.sidebarCardStyle) },
          fields: [
            colorField('sidebarCardActiveColor', 'Active Link Accent Color'),
            colorField('sidebarCardLinkColor', 'Link Text Color'),
          ],
        },
        {
          type: 'row',
          admin: { condition: (_, siblingData) => Boolean(siblingData?.sidebarCardStyle) },
          fields: [
            colorField('sidebarCardHoverBg', 'Link Hover Background'),
            {
              name: 'sidebarCardShadow',
              type: 'select',
              label: 'Card Shadow Elevation',
              defaultValue: 'medium',
              options: [
                { label: 'None', value: 'none' },
                { label: 'Subtle / Light', value: 'light' },
                { label: 'Medium (Default)', value: 'medium' },
                { label: 'Elevated / Strong', value: 'strong' },
              ],
              admin: { width: '50%' },
            },
          ],
        },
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
