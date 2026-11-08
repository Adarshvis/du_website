/**
 * Template 2 (proto-ox) fields added to the shared News and Events collections, as one `ox` group each.
 * Template 1 (USF) ignores the group; Template 2 detail routes (/news/<slug>, /events/<slug>) render
 * breadcrumb → stacked page hero built from these fields → watermark → `ox.layout` blocks.
 * See docs/ox-template/CONTRACT.md "Changelog".
 */
import type { Field, GroupField } from 'payload'
import { oxBodyBlocks } from '../blocks/ox'
import { oxImage, oxMetaArray, oxTagsArray } from '../blocks/ox/shared'

const shared = (tagsLabel: string): Field[] => [
  {
    name: 't2Only',
    type: 'checkbox',
    label: 'Template 2 demo content only (Template 1 listings should skip this item)',
    defaultValue: false,
  },
  oxImage('image', 'Hero image (ph-wide ratio, .c-page-hero__figure; also the card / listing image)'),
  { name: 'caption', type: 'text', label: 'Hero image caption (figcaption.c-hero-caption with info icon)' },
  oxTagsArray('tags', 'Tags (ul.c-tags in the hero meta; also card tags)'),
  { name: 'tagsLabel', type: 'text', label: 'Tags aria-label', defaultValue: tagsLabel },
]

const layout = (label: string): Field => ({
  name: 'layout',
  type: 'blocks',
  label,
  blocks: oxBodyBlocks,
  admin: { description: 'Sections below the hero (prose, aside panels, related cards …). Empty = the standard Content field in a .c-prose section.' },
})

export const oxNewsFields: GroupField = {
  name: 'ox',
  type: 'group',
  label: 'Template 2 (Oxford-style) article',
  admin: { description: 'Used only when Site Settings → Site template = Template 2. Title, Summary/Excerpt (standfirst) and Published date come from the fields above.' },
  fields: [
    ...shared('Topics'),
    { name: 'readingTime', type: 'text', label: 'Reading time (badge, e.g. "6 minutes")' },
    {
      name: 'byline',
      type: 'group',
      label: 'Byline (.c-byline)',
      fields: [
        oxImage('image', 'Author photo (1:1)'),
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', label: 'Name line (e.g. "By Dr B. Example")', admin: { width: '50%' } },
            { name: 'role', type: 'text', label: 'Role', admin: { width: '50%' } },
          ],
        },
      ],
    },
    layout('Article body sections'),
  ],
}

export const oxEventFields: GroupField = {
  name: 'ox',
  type: 'group',
  label: 'Template 2 (Oxford-style) event page',
  admin: { description: 'Used only when Site Settings → Site template = Template 2. Title and Short Description (hero intro) come from the fields above.' },
  fields: [
    ...shared('Event categories'),
    oxMetaArray('meta', 'Hero meta rows (ul.c-meta--inline; empty = date / time / location fields)'),
    layout('Event page sections'),
  ],
}
