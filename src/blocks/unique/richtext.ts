/**
 * Template 4 rich-text editors (Payload Lexical). No HTML strings anywhere: prose is stored as
 * Lexical JSON and rendered by the frontend into `.c-prose` markup.
 *
 *  - uqEditor:       full prose (h2–h4, lists, links, quote, hr, inline images from uq-media with
 *                    alignment + caption, and two Lexical blocks: uqLead (p.lead) and
 *                    uqBreakout (p.breakout)).
 *  - uqInlineEditor: one-paragraph intros (bold / italic / links only), e.g. page-hero intro.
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
import { UQ_MEDIA } from './shared'

/** Lexical block → `<p class="lead">text</p>` */
export const UqLeadBlock: Block = {
  slug: 'uqLead',
  interfaceName: 'UqLeadNode',
  labels: { singular: 'Lead paragraph', plural: 'Lead paragraphs' },
  fields: [{ name: 'text', type: 'textarea', required: true, label: 'Lead text (larger intro paragraph, p.lead)' }],
}

/** Lexical block → `<p class="breakout">text</p>` (surface-coloured panel). */
export const UqBreakoutBlock: Block = {
  slug: 'uqBreakout',
  interfaceName: 'UqBreakoutNode',
  labels: { singular: 'Breakout paragraph', plural: 'Breakout paragraphs' },
  fields: [{ name: 'text', type: 'textarea', required: true, label: 'Breakout text (highlighted panel, p.breakout)' }],
}

const linkFeature = LinkFeature({ enabledCollections: ['pages', 'news', 'events'] })

export const uqEditor = lexicalEditor({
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
      enabledCollections: [UQ_MEDIA],
      collections: {
        [UQ_MEDIA]: {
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
    BlocksFeature({ blocks: [UqLeadBlock, UqBreakoutBlock] }),
    FixedToolbarFeature(),
    InlineToolbarFeature(),
  ],
})

export const uqInlineEditor = lexicalEditor({
  features: () => [ParagraphFeature(), BoldFeature(), ItalicFeature(), linkFeature, InlineToolbarFeature()],
})
