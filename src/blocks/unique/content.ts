/** Template 4 content blocks (prose, quotes, stats, media, table, feature boxes, search band, map). */
import type { Block, Field, SelectField } from 'payload'
import { searchBandFields } from './heroes'
import { uqEditor } from './richtext'
import {
  iconField,
  subTable,
  uqBlockFields,
  uqButtonsArray,
  uqImage,
  uqLinkGroup,
  uqMetaArray,
  uqTagsArray,
} from './shared'

const G = 'Template 4 · Content'
const themeBox = (def: 'dark' | 'light' = 'dark'): SelectField => ({
    name: 'theme',
    type: 'select',
    label: 'Box theme',
    defaultValue: def,
    options: [
      { label: 'Dark navy box (data-theme="dark")', value: 'dark' },
      { label: 'Light sky box (data-theme="light")', value: 'light' },
    ],
  })

export const UqRichText: Block = {
  slug: 'uqRichText',
  interfaceName: 'UqRichTextBlock',
  labels: { singular: 'T4 · Rich text (prose)', plural: 'T4 · Rich text' },
  admin: { group: G },
  fields: uqBlockFields([
    { name: 'body', type: 'richText', editor: uqEditor, label: 'Content (.c-prose)' },
    {
      type: 'row',
      fields: [
        {
          name: 'size',
          type: 'select',
          label: 'Text size',
          defaultValue: 'base',
          admin: { width: '50%' },
          options: [
            { label: 'Normal (.c-prose)', value: 'base' },
            { label: 'Small (.c-prose--small)', value: 'small' },
          ],
        },
        {
          name: 'width',
          type: 'select',
          label: 'Width (top-level only)',
          defaultValue: 'full',
          admin: { width: '50%' },
          options: [
            { label: 'Full container', value: 'full' },
            { label: 'Reading measure (.u-measure, 46rem)', value: 'measure' },
            { label: '8 of 12 columns (.lg-col-8)', value: 'col8' },
          ],
        },
      ],
    },
  ]),
}

export const UqHeading: Block = {
  slug: 'uqHeading',
  interfaceName: 'UqHeadingBlock',
  labels: { singular: 'T4 · Heading', plural: 'T4 · Headings' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      { name: 'text', type: 'text', required: true, label: 'Heading text' },
      {
        type: 'row',
        fields: [
          { name: 'level', type: 'select', label: 'Level', defaultValue: 'h2', admin: { width: '33%' }, options: ['h2', 'h3', 'h4'].map((v) => ({ label: v, value: v })) },
          {
            name: 'size',
            type: 'select',
            label: 'Visual size',
            defaultValue: 'auto',
            admin: { width: '33%' },
            options: [
              { label: 'Same as level', value: 'auto' },
              { label: '.h2', value: 'h2' },
              { label: '.h3', value: 'h3' },
              { label: '.h4', value: 'h4' },
              { label: '.h5', value: 'h5' },
            ],
          },
          { name: 'spaceAbove', type: 'select', label: 'Space above', defaultValue: 'none', admin: { width: '33%' }, options: [
            { label: 'None', value: 'none' },
            { label: '.u-mt-lg', value: 'lg' },
            { label: '.u-mt-xl', value: 'xl' },
          ] },
        ],
      },
    ],
    { head: false },
  ),
}

export const UqFigure: Block = {
  slug: 'uqFigure',
  interfaceName: 'UqFigureBlock',
  labels: { singular: 'T4 · Image / figure', plural: 'T4 · Images' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      uqImage('image', 'Image', { required: true }),
      { name: 'caption', type: 'text', label: 'Caption (figcaption; empty = media caption)' },
      {
        name: 'captionStyle',
        type: 'select',
        label: 'Caption style',
        defaultValue: 'plain',
        options: [
          { label: 'Plain figcaption (prose)', value: 'plain' },
          { label: 'Caption bar with info icon (.c-figure-caption)', value: 'bar' },
        ],
      },
      { name: 'rounded', type: 'checkbox', label: 'Rounded corners', defaultValue: true },
    ],
    { head: false },
  ),
}

export const UqQuote: Block = {
  slug: 'uqQuote',
  interfaceName: 'UqQuoteBlock',
  labels: { singular: 'T4 · Quote', plural: 'T4 · Quotes' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      {
        name: 'variant',
        type: 'select',
        label: 'Variant',
        defaultValue: 'inline',
        options: [
          { label: 'Inline (figure.c-quote — italic serif, surface rule)', value: 'inline' },
          { label: 'Feature (figure.c-quote.c-quote--feature — large, rounded panel, quote mark)', value: 'feature' },
        ],
      },
      { ...themeBox('dark'), admin: { condition: (_: any, s: any) => s?.variant === 'feature' } },
      { name: 'quote', type: 'textarea', required: true, label: 'Quote (blockquote > p; blank lines = paragraphs)' },
      { name: 'cite', type: 'text', label: 'Citation (figcaption.c-quote__cite)' },
    ],
    { head: false },
  ),
}

export const UqStats: Block = {
  slug: 'uqStats',
  interfaceName: 'UqStatsBlock',
  labels: { singular: 'T4 · Statistics', plural: 'T4 · Statistics' },
  admin: { group: G },
  fields: uqBlockFields([
    {
      name: 'items',
      type: 'array',
      label: 'Statistics (.c-stat)',
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'prefix', type: 'text', label: 'Prefix (e.g. $, No.)', admin: { width: '15%' } },
            { name: 'value', type: 'text', required: true, label: 'Value (.c-stat__value, e.g. 26,000)', admin: { width: '25%' } },
            { name: 'suffix', type: 'text', label: 'Suffix (e.g. %, +)', admin: { width: '15%' } },
            { name: 'label', type: 'text', required: true, label: 'Label (.c-stat__label)', admin: { width: '45%' } },
          ],
        },
        { name: 'source', type: 'text', label: 'Source / footnote (small print)' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'style',
          type: 'select',
          label: 'Style',
          defaultValue: 'grid',
          options: [
            { label: 'Grid (in the section band)', value: 'grid' },
            { label: 'Big-number band (dark, optional photo behind)', value: 'band' },
          ],
          admin: { width: '50%' },
        },
        { ...uqImage('image', 'Band photo (optional, darkened)'), admin: { width: '50%', condition: (_: any, s: any) => s?.style === 'band' } } as Field,
      ],
    },
    uqLinkGroup('cta', 'Button under the numbers (optional)'),
  ]),
}

export const UqKeyFacts: Block = {
  slug: 'uqKeyFacts',
  interfaceName: 'UqKeyFactsBlock',
  labels: { singular: 'T4 · Key facts strip (course)', plural: 'T4 · Key facts strips' },
  admin: { group: G },
  fields: uqBlockFields([
    { name: 'srTitle', type: 'text', label: 'Visually hidden heading', defaultValue: 'Key facts' },
    {
      name: 'items',
      type: 'array',
      label: 'Facts (dl.p-keyfacts > div)',
      fields: [
        {
          type: 'row',
          fields: [
            { ...iconField('icon', 'Icon', 'clock'), admin: { width: '20%' } },
            { name: 'label', type: 'text', required: true, label: 'Label (dt)', admin: { width: '25%' } },
            { name: 'value', type: 'text', required: true, label: 'Value (dd)', admin: { width: '30%' } },
            { name: 'note', type: 'text', label: 'Small note (dd small)', admin: { width: '25%' } },
          ],
        },
      ],
    },
  ]),
}

export const UqNotice: Block = {
  slug: 'uqNotice',
  interfaceName: 'UqNoticeBlock',
  labels: { singular: 'T4 · Notice', plural: 'T4 · Notices' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      {
        name: 'variant',
        type: 'select',
        label: 'Variant',
        defaultValue: 'info',
        options: [
          { label: 'Information (.c-notice, info icon, role=note)', value: 'info' },
          { label: 'Warning (.c-notice--warning, alert icon)', value: 'warning' },
          { label: 'Error (.c-notice--error, alert icon, role=alert)', value: 'error' },
          { label: 'Success (.c-notice.p-form-success, check icon, role=status)', value: 'success' },
        ],
      },
      { name: 'title', type: 'text', label: 'Title (optional h3)' },
      { name: 'text', type: 'textarea', required: true, label: 'Text (p)' },
      iconField('icon', 'Icon override', undefined, 'Empty = variant default (info / alert / check).'),
    ],
    { head: false },
  ),
}

export const UqVideo: Block = {
  slug: 'uqVideo',
  interfaceName: 'UqVideoBlock',
  labels: { singular: 'T4 · Video', plural: 'T4 · Videos' },
  admin: { group: G },
  fields: uqBlockFields([
    uqImage('poster', 'Poster image (16:9)'),
    {
      type: 'row',
      fields: [
        {
          name: 'sourceType',
          type: 'select',
          label: 'Video source',
          defaultValue: 'embed',
          admin: { width: '33%' },
          options: [
            { label: 'Embed URL (YouTube / Vimeo)', value: 'embed' },
            { label: 'Uploaded file (MP4/WebM in Template 4 Media)', value: 'file' },
          ],
        },
        { name: 'embedUrl', type: 'text', label: 'Embed / watch URL', admin: { width: '67%', condition: (_: any, s: any) => s?.sourceType !== 'file' } },
      ],
    },
    uqImage('file', 'Video file', { admin: { condition: (_: any, s: any) => s?.sourceType === 'file' } }),
    { name: 'playLabel', type: 'text', label: 'Play button aria-label', defaultValue: 'Play video' },
    { name: 'caption', type: 'text', label: 'Caption (.c-figure-caption with info icon)' },
    uqLinkGroup('transcript', 'Transcript link (inside caption)'),
    {
      name: 'layout',
      type: 'select',
      label: 'Layout',
      defaultValue: 'full',
      options: [
        { label: 'Video only', value: 'full' },
        { label: 'Video 8 cols + text 4 cols (gallery "featured film")', value: 'withText' },
      ],
    },
    {
      type: 'collapsible',
      label: 'Side text',
      admin: { condition: (_: any, s: any) => s?.layout === 'withText' },
      fields: [
        { name: 'sideTitle', type: 'text', label: 'Side title (h3.u-heading)' },
        { name: 'sideBody', type: 'richText', editor: uqEditor, label: 'Side text (.c-prose--small)' },
        uqTagsArray('sideTags', 'Side tags'),
      ],
    },
  ]),
}

export const UqTable: Block = {
  slug: 'uqTable',
  interfaceName: 'UqTableBlock',
  labels: { singular: 'T4 · Table', plural: 'T4 · Tables' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      { name: 'caption', type: 'text', label: 'Caption (table caption)' },
      { name: 'rowHeaders', type: 'checkbox', label: 'First cell of each row is a header (th scope=row)', defaultValue: true },
      {
        type: 'row',
        fields: [
          {
            name: 'verticalAlign',
            type: 'select',
            label: 'Default Row Vertical Alignment',
            defaultValue: 'top',
            admin: { width: '50%' },
            options: [
              { label: 'Top', value: 'top' },
              { label: 'Middle / Center', value: 'middle' },
              { label: 'Bottom', value: 'bottom' },
            ],
          },
          {
            name: 'align',
            type: 'select',
            label: 'Default Text Alignment',
            defaultValue: 'left',
            admin: { width: '50%' },
            options: [
              { label: 'Left', value: 'left' },
              { label: 'Center', value: 'center' },
              { label: 'Right', value: 'right' },
            ],
          },
        ],
      },
      {
        name: 'columns',
        type: 'array',
        label: 'Header row (thead th scope=col)',
        fields: [{ name: 'text', type: 'text', required: true, label: 'Column heading' }],
      },
      {
        name: 'rows',
        type: 'array',
        label: 'Body rows (tbody tr)',
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'verticalAlign',
                type: 'select',
                label: 'Row Vertical Alignment',
                defaultValue: 'default',
                options: [
                  { label: 'Inherit / Default', value: 'default' },
                  { label: 'Top', value: 'top' },
                  { label: 'Middle / Center', value: 'middle' },
                  { label: 'Bottom', value: 'bottom' },
                ],
                admin: { width: '50%' },
              },
              {
                name: 'align',
                type: 'select',
                label: 'Row Text Alignment',
                defaultValue: 'default',
                options: [
                  { label: 'Inherit / Default', value: 'default' },
                  { label: 'Left', value: 'left' },
                  { label: 'Center', value: 'center' },
                  { label: 'Right', value: 'right' },
                ],
                admin: { width: '50%' },
              },
            ],
          },
          {
            name: 'cells',
            type: 'array',
            label: 'Cells (in column order)',
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'text', type: 'text', label: 'Text', admin: { width: '60%' } },
                  { name: 'url', type: 'text', label: 'Link URL (optional)', admin: { width: '40%' } },
                ],
              },
              {
                type: 'row',
                fields: [
                  {
                    name: 'verticalAlign',
                    type: 'select',
                    label: 'Cell Vertical Align (override)',
                    defaultValue: 'default',
                    options: [
                      { label: 'Inherit', value: 'default' },
                      { label: 'Top', value: 'top' },
                      { label: 'Middle', value: 'middle' },
                      { label: 'Bottom', value: 'bottom' },
                    ],
                    admin: { width: '50%' },
                  },
                  {
                    name: 'align',
                    type: 'select',
                    label: 'Cell Text Align (override)',
                    defaultValue: 'default',
                    options: [
                      { label: 'Inherit', value: 'default' },
                      { label: 'Left', value: 'left' },
                      { label: 'Center', value: 'center' },
                      { label: 'Right', value: 'right' },
                    ],
                    admin: { width: '50%' },
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
    { head: true },
  ),
}

export const UqTextSplit: Block = {
  slug: 'uqTextSplit',
  interfaceName: 'UqTextSplitBlock',
  labels: { singular: 'T4 · Text split (title + prose)', plural: 'T4 · Text splits' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      { name: 'title', type: 'text', required: true, label: 'Title (h2.c-text-split__title, 4 cols)' },
      { name: 'body', type: 'richText', editor: uqEditor, label: 'Prose (.c-prose, 8 cols)' },
      uqButtonsArray('buttons', 'Buttons under the prose (.c-btn-group)'),
    ],
    { head: false },
  ),
}

export const UqFeature: Block = {
  slug: 'uqFeature',
  interfaceName: 'UqFeatureBlock',
  labels: { singular: 'T4 · Feature split (image + text box)', plural: 'T4 · Feature splits' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      {
        type: 'row',
        fields: [
          { ...themeBox('dark'), admin: { width: '50%' } },
          { name: 'reverse', type: 'checkbox', label: 'Image on the right (.c-feature--reverse)', defaultValue: false, admin: { width: '50%' } },
        ],
      },
      uqImage('image', 'Image (16:9 cover, .c-feature__media)'),
      { name: 'title', type: 'text', required: true, label: 'Title (h2.c-feature__title)' },
      { name: 'body', type: 'richText', editor: uqEditor, label: 'Text (.c-prose)' },
      uqMetaArray('contact', 'Contact rows (ul.c-profile__contact: map-pin / mail / phone)'),
      {
        name: 'links',
        type: 'array',
        label: 'Chevron links under the text (up to 6; shown in 2 columns)',
        maxRows: 6,
        dbName: subTable('chev'),
        admin: { initCollapsed: true },
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'label', type: 'text', required: true, admin: { width: '45%' } },
              { name: 'url', type: 'text', required: true, admin: { width: '40%' } },
              { name: 'newTab', type: 'checkbox', label: 'New tab', defaultValue: false, admin: { width: '15%' } },
            ],
          },
        ],
      },
      uqLinkGroup('cta', 'Call-to-action button (.c-feature__cta)'),
    ],
    { head: false },
  ),
}

export const UqCtaBand: Block = {
  slug: 'uqCtaBand',
  interfaceName: 'UqCtaBandBlock',
  labels: { singular: 'T4 · CTA band', plural: 'T4 · CTA bands' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      themeBox('dark'),
      { name: 'title', type: 'text', required: true, label: 'Title (h2.c-cta-band__title)' },
      { name: 'text', type: 'textarea', label: 'Text (p)' },
      {
        type: 'row',
        fields: [
          { ...uqLinkGroup('button', 'Button (primary)'), admin: { width: '50%' } } as Field,
          { ...uqLinkGroup('secondary', 'Second button (outline)'), admin: { width: '50%' } } as Field,
        ],
      },
      {
        type: 'row',
        fields: [
          { ...uqImage('image', 'Background photo (optional, darkened)'), admin: { width: '50%' } } as Field,
          { ...uqImage('video', 'Background video (optional, MP4 / WebM, with pause button)'), admin: { width: '50%' } } as Field,
        ],
      },
    ],
    { head: false },
  ),
}

export const UqSearchBand: Block = {
  slug: 'uqSearchBand',
  interfaceName: 'UqSearchBandBlock',
  labels: { singular: 'T4 · Search band (course / job search)', plural: 'T4 · Search bands' },
  admin: { group: G },
  fields: uqBlockFields(searchBandFields(), { head: false }),
}

/** Testimonials carousel — Template 3 "Faces & voices" (portrait, quote, name + role, avatar switcher). */
export const UqQuotes: Block = {
  slug: 'uqQuotes',
  interfaceName: 'UqQuotesBlock',
  labels: { singular: 'T4 · Testimonials (quote carousel)', plural: 'T4 · Testimonials' },
  admin: { group: G },
  fields: uqBlockFields([
    {
      name: 'items',
      type: 'array',
      label: 'Quotes',
      minRows: 1,
      maxRows: 8,
      admin: { initCollapsed: true },
      fields: [
        uqImage('image', 'Portrait (square, optional)'),
        { name: 'quote', type: 'textarea', required: true, label: 'Quote' },
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', label: 'Name', admin: { width: '50%' } },
            { name: 'role', type: 'text', label: 'Role (e.g. Class of 2026, Biology)', admin: { width: '50%' } },
          ],
        },
      ],
    },
  ]),
}

/** "Start your journey" bar (Template 1 audience gateway): a label, a drop-down of destinations and a button. */
export const UqGateway: Block = {
  slug: 'uqGateway',
  interfaceName: 'UqGatewayBlock',
  labels: { singular: 'T4 · Audience gateway (select + button)', plural: 'T4 · Audience gateways' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      {
        type: 'row',
        fields: [
          { name: 'title', type: 'text', label: 'Label', defaultValue: 'Start your journey:', admin: { width: '50%' } },
          { name: 'buttonLabel', type: 'text', label: 'Button label', defaultValue: 'Explore', admin: { width: '50%' } },
        ],
      },
      {
        name: 'options',
        type: 'array',
        label: 'Destinations (the first one is pre-selected)',
        minRows: 1,
        admin: { initCollapsed: true },
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'label', type: 'text', required: true, admin: { width: '45%' } },
              { name: 'url', type: 'text', required: true, admin: { width: '40%' } },
              { name: 'newTab', type: 'checkbox', label: 'New tab', defaultValue: false, admin: { width: '15%' } },
            ],
          },
        ],
      },
    ],
    { head: false },
  ),
}

/** Horizontal rule between sections (Template 1 divider). */
export const UqDivider: Block = {
  slug: 'uqDivider',
  interfaceName: 'UqDividerBlock',
  labels: { singular: 'T4 · Divider', plural: 'T4 · Dividers' },
  admin: { group: G },
  fields: uqBlockFields([], { head: false }),
}

export const uqContentBlocks: Block[] = [
  UqGateway,
  UqQuotes,
  UqDivider,
  UqRichText,
  UqHeading,
  UqFigure,
  UqQuote,
  UqStats,
  UqKeyFacts,
  UqNotice,
  UqVideo,
  UqTable,
  UqTextSplit,
  UqFeature,
  UqCtaBand,
  UqSearchBand,
]
