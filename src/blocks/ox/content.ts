/** Template 2 content blocks (prose, quotes, stats, media, table, feature boxes, search band, map). */
import type { Block, SelectField } from 'payload'
import { searchBandFields } from './heroes'
import { oxEditor } from './richtext'
import {
  iconField,
  oxBlockFields,
  oxButtonsArray,
  oxImage,
  oxLinkGroup,
  oxMetaArray,
  oxTagsArray,
} from './shared'

const G = 'Template 2 · Content'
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

export const OxRichText: Block = {
  slug: 'oxRichText',
  interfaceName: 'OxRichTextBlock',
  labels: { singular: 'T2 · Rich text (prose)', plural: 'T2 · Rich text' },
  admin: { group: G },
  fields: oxBlockFields([
    { name: 'body', type: 'richText', editor: oxEditor, label: 'Content (.c-prose)' },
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

export const OxHeading: Block = {
  slug: 'oxHeading',
  interfaceName: 'OxHeadingBlock',
  labels: { singular: 'T2 · Heading', plural: 'T2 · Headings' },
  admin: { group: G },
  fields: oxBlockFields(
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

export const OxFigure: Block = {
  slug: 'oxFigure',
  interfaceName: 'OxFigureBlock',
  labels: { singular: 'T2 · Image / figure', plural: 'T2 · Images' },
  admin: { group: G },
  fields: oxBlockFields(
    [
      oxImage('image', 'Image', { required: true }),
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

export const OxQuote: Block = {
  slug: 'oxQuote',
  interfaceName: 'OxQuoteBlock',
  labels: { singular: 'T2 · Quote', plural: 'T2 · Quotes' },
  admin: { group: G },
  fields: oxBlockFields(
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

export const OxStats: Block = {
  slug: 'oxStats',
  interfaceName: 'OxStatsBlock',
  labels: { singular: 'T2 · Statistics', plural: 'T2 · Statistics' },
  admin: { group: G },
  fields: oxBlockFields([
    {
      name: 'items',
      type: 'array',
      label: 'Statistics (.c-stat)',
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'value', type: 'text', required: true, label: 'Value (.c-stat__value, e.g. 26,000)', admin: { width: '35%' } },
            { name: 'label', type: 'text', required: true, label: 'Label (.c-stat__label)', admin: { width: '65%' } },
          ],
        },
      ],
    },
  ]),
}

export const OxKeyFacts: Block = {
  slug: 'oxKeyFacts',
  interfaceName: 'OxKeyFactsBlock',
  labels: { singular: 'T2 · Key facts strip (course)', plural: 'T2 · Key facts strips' },
  admin: { group: G },
  fields: oxBlockFields([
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

export const OxNotice: Block = {
  slug: 'oxNotice',
  interfaceName: 'OxNoticeBlock',
  labels: { singular: 'T2 · Notice', plural: 'T2 · Notices' },
  admin: { group: G },
  fields: oxBlockFields(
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

export const OxVideo: Block = {
  slug: 'oxVideo',
  interfaceName: 'OxVideoBlock',
  labels: { singular: 'T2 · Video', plural: 'T2 · Videos' },
  admin: { group: G },
  fields: oxBlockFields([
    oxImage('poster', 'Poster image (16:9)'),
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
            { label: 'Uploaded file (MP4/WebM in Template 2 Media)', value: 'file' },
          ],
        },
        { name: 'embedUrl', type: 'text', label: 'Embed / watch URL', admin: { width: '67%', condition: (_: any, s: any) => s?.sourceType !== 'file' } },
      ],
    },
    oxImage('file', 'Video file', { admin: { condition: (_: any, s: any) => s?.sourceType === 'file' } }),
    { name: 'playLabel', type: 'text', label: 'Play button aria-label', defaultValue: 'Play video' },
    { name: 'caption', type: 'text', label: 'Caption (.c-figure-caption with info icon)' },
    oxLinkGroup('transcript', 'Transcript link (inside caption)'),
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
        { name: 'sideBody', type: 'richText', editor: oxEditor, label: 'Side text (.c-prose--small)' },
        oxTagsArray('sideTags', 'Side tags'),
      ],
    },
  ]),
}

export const OxTable: Block = {
  slug: 'oxTable',
  interfaceName: 'OxTableBlock',
  labels: { singular: 'T2 · Table', plural: 'T2 · Tables' },
  admin: { group: G },
  fields: oxBlockFields(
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

export const OxTextSplit: Block = {
  slug: 'oxTextSplit',
  interfaceName: 'OxTextSplitBlock',
  labels: { singular: 'T2 · Text split (title + prose)', plural: 'T2 · Text splits' },
  admin: { group: G },
  fields: oxBlockFields(
    [
      { name: 'title', type: 'text', required: true, label: 'Title (h2.c-text-split__title, 4 cols)' },
      { name: 'body', type: 'richText', editor: oxEditor, label: 'Prose (.c-prose, 8 cols)' },
      oxButtonsArray('buttons', 'Buttons under the prose (.c-btn-group)'),
    ],
    { head: false },
  ),
}

export const OxFeature: Block = {
  slug: 'oxFeature',
  interfaceName: 'OxFeatureBlock',
  labels: { singular: 'T2 · Feature split (image + text box)', plural: 'T2 · Feature splits' },
  admin: { group: G },
  fields: oxBlockFields(
    [
      {
        type: 'row',
        fields: [
          { ...themeBox('dark'), admin: { width: '50%' } },
          { name: 'reverse', type: 'checkbox', label: 'Image on the right (.c-feature--reverse)', defaultValue: false, admin: { width: '50%' } },
        ],
      },
      oxImage('image', 'Image (16:9 cover, .c-feature__media)'),
      { name: 'title', type: 'text', required: true, label: 'Title (h2.c-feature__title)' },
      { name: 'body', type: 'richText', editor: oxEditor, label: 'Text (.c-prose)' },
      oxMetaArray('contact', 'Contact rows (ul.c-profile__contact: map-pin / mail / phone)'),
      oxLinkGroup('cta', 'Call-to-action button (.c-feature__cta)'),
    ],
    { head: false },
  ),
}

export const OxCtaBand: Block = {
  slug: 'oxCtaBand',
  interfaceName: 'OxCtaBandBlock',
  labels: { singular: 'T2 · CTA band', plural: 'T2 · CTA bands' },
  admin: { group: G },
  fields: oxBlockFields(
    [
      themeBox('dark'),
      { name: 'title', type: 'text', required: true, label: 'Title (h2.c-cta-band__title)' },
      { name: 'text', type: 'textarea', label: 'Text (p)' },
      oxLinkGroup('button', 'Button (primary)'),
    ],
    { head: false },
  ),
}

export const OxSearchBand: Block = {
  slug: 'oxSearchBand',
  interfaceName: 'OxSearchBandBlock',
  labels: { singular: 'T2 · Search band (course / job search)', plural: 'T2 · Search bands' },
  admin: { group: G },
  fields: oxBlockFields(searchBandFields(), { head: false }),
}

export const OxMap: Block = {
  slug: 'oxMap',
  interfaceName: 'OxMapBlock',
  labels: { singular: 'T2 · Map (image + pin)', plural: 'T2 · Maps' },
  admin: { group: G },
  fields: oxBlockFields(
    [
      oxImage('image', 'Map image (16:9 or 4:3)', { required: true }),
      {
        type: 'row',
        fields: [
          {
            name: 'style',
            type: 'select',
            label: 'Style',
            defaultValue: 'event',
            admin: { width: '34%' },
            options: [
              { label: 'Event venue (.c-map)', value: 'event' },
              { label: 'Contact (.p-map)', value: 'contact' },
            ],
          },
          { name: 'pinX', type: 'number', label: 'Pin X (% from left)', defaultValue: 50, min: 0, max: 100, admin: { width: '33%' } },
          { name: 'pinY', type: 'number', label: 'Pin Y (% from top)', defaultValue: 50, min: 0, max: 100, admin: { width: '33%' } },
        ],
      },
      { name: 'showPin', type: 'checkbox', label: 'Show map pin', defaultValue: true },
      { name: 'caption', type: 'text', label: 'Caption (.c-figure-caption)' },
      oxLinkGroup('link', 'Caption link (.c-text-link, e.g. Get directions)', 'external'),
    ],
    { head: true },
  ),
}

export const oxContentBlocks: Block[] = [
  OxRichText,
  OxHeading,
  OxFigure,
  OxQuote,
  OxStats,
  OxKeyFacts,
  OxNotice,
  OxVideo,
  OxTable,
  OxTextSplit,
  OxFeature,
  OxCtaBand,
  OxSearchBand,
  OxMap,
]
