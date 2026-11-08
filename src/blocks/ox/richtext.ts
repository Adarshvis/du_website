/**
 * Template 2 rich-text editors (Payload Lexical). No HTML strings anywhere: prose is stored as
 * Lexical JSON and rendered by the frontend into `.c-prose` markup.
 *
 *  - oxEditor:       full prose (h2–h4, lists, links, quote, hr, inline images from ox-media with
 *                    alignment + caption, and two Lexical blocks: oxLead (p.lead) and
 *                    oxBreakout (p.breakout)).
 *  - oxInlineEditor: one-paragraph intros (bold / italic / links only), e.g. page-hero intro.
 */
import type { Block } from 'payload'
import {
  BlockquoteFeature,
  BlocksFeature,
  BoldFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  StrikethroughFeature,
  UnderlineFeature,
  UnorderedListFeature,
  UploadFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { OX_MEDIA } from './shared'

/** Lexical block → `<p class="lead">text</p>` */
export const OxLeadBlock: Block = {
  slug: 'oxLead',
  interfaceName: 'OxLeadNode',
  labels: { singular: 'Lead paragraph', plural: 'Lead paragraphs' },
  fields: [{ name: 'text', type: 'textarea', required: true, label: 'Lead text (larger intro paragraph, p.lead)' }],
}

/** Lexical block → `<p class="breakout">text</p>` (surface-coloured panel). */
export const OxBreakoutBlock: Block = {
  slug: 'oxBreakout',
  interfaceName: 'OxBreakoutNode',
  labels: { singular: 'Breakout paragraph', plural: 'Breakout paragraphs' },
  fields: [{ name: 'text', type: 'textarea', required: true, label: 'Breakout text (highlighted panel, p.breakout)' }],
}

const linkFeature = LinkFeature({ enabledCollections: ['pages', 'news', 'events'] })

export const oxEditor = lexicalEditor({
  features: () => [
    ParagraphFeature(),
    BoldFeature(),
    ItalicFeature(),
    UnderlineFeature(),
    StrikethroughFeature(),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    UnorderedListFeature(),
    OrderedListFeature(),
    linkFeature,
    BlockquoteFeature(),
    HorizontalRuleFeature(),
    UploadFeature({
      enabledCollections: [OX_MEDIA],
      collections: {
        [OX_MEDIA]: {
          fields: [
            {
              name: 'align',
              type: 'select',
              label: 'Alignment',
              defaultValue: 'none',
              options: [
                { label: 'Full width (figure)', value: 'none' },
                { label: 'Float left 40% (img.align-left)', value: 'left' },
                { label: 'Float right 40% (img.align-right)', value: 'right' },
              ],
            },
            { name: 'caption', type: 'text', label: 'Caption (figcaption; empty = media caption, none for floated images)' },
          ],
        },
      },
    }),
    BlocksFeature({ blocks: [OxLeadBlock, OxBreakoutBlock] }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})

export const oxInlineEditor = lexicalEditor({
  features: () => [ParagraphFeature(), BoldFeature(), ItalicFeature(), linkFeature, InlineToolbarFeature()],
})
