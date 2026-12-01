import type { Block, Field } from 'payload'
import { ctaIconNames } from '../components/blocks/icons'
import { ICON_PICKER, withLucideOptions } from '../lib/lucideIcons'
import { appearance, media, newTab } from './shared'

const link = (name = 'links', label = 'Links'): Field => ({
  name,
  type: 'array',
  label,
  fields: [
    { name: 'label', type: 'text', required: true },
    { name: 'url', type: 'text', required: true },
    newTab,
  ],
})

const iconOptions = withLucideOptions(ctaIconNames.map((n) => ({ label: n, value: n })))
const whenType = (t: string) => ({ condition: (_: unknown, s: any) => s?.type === t })

/* ---------- prose ---------- */
export const RichTextBlock: Block = {
  slug: 'richText',
  labels: { singular: 'Rich Text', plural: 'Rich Text' },
  fields: [
    { name: 'content', type: 'richText', label: 'Content (paragraphs, headings, lists, links)' },
    ...appearance(),
  ],
}

export const DividerBlock: Block = {
  slug: 'divider',
  labels: { singular: 'Divider (hr)', plural: 'Dividers' },
  fields: [
    {
      name: 'style',
      type: 'select',
      defaultValue: 'teal-medium',
      options: [
        { label: 'Teal, medium (.hr-teal.hr-medium)', value: 'teal-medium' },
        { label: 'Heavy (.hr-heavy)', value: 'heavy' },
        { label: 'Plain', value: 'plain' },
      ],
    },
  ],
}

export const StylizedHeaderBlock: Block = {
  slug: 'stylizedHeader',
  labels: { singular: 'Stylized Section Header', plural: 'Stylized Section Headers' },
  fields: [
    { name: 'text', type: 'text', required: true, label: 'Heading' },
    {
      name: 'level',
      type: 'select',
      defaultValue: 'h2',
      options: [
        { label: 'H2', value: 'h2' },
        { label: 'H3', value: 'h3' },
      ],
    },
    { name: 'centered', type: 'checkbox', label: 'Centered (.stylized-header-container--centered)' },
    { name: 'anchorId', type: 'text', label: 'Anchor id (target for #links)' },
    ...appearance(),
  ],
}

/* ---------- media ---------- */
export const MediaImageBlock: Block = {
  slug: 'mediaImage',
  labels: { singular: 'Image (snippetMedia)', plural: 'Images' },
  fields: [
    media('image', 'Image', { required: true }),
    {
      name: 'size',
      type: 'select',
      defaultValue: 'medium',
      options: [
        { label: 'Small', value: 'small' },
        { label: 'Medium', value: 'medium' },
        { label: 'Large', value: 'large' },
        { label: 'Plain (no size class)', value: 'plain' },
      ],
    },
    {
      name: 'align',
      type: 'select',
      defaultValue: 'none',
      options: [
        { label: 'No float', value: 'none' },
        { label: 'Float left', value: 'left' },
        { label: 'Float right', value: 'right' },
      ],
    },
    { name: 'caption', type: 'text', label: 'Caption' },
    { name: 'linkUrl', type: 'text', label: 'Link (optional)' },
    { name: 'centered', type: 'checkbox', label: 'Center horizontally' },
  ],
}

export const EmbedBlock: Block = {
  slug: 'embed',
  labels: { singular: 'Embed (map / YouTube / iframe)', plural: 'Embeds' },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Accessible title' },
    { name: 'src', type: 'text', required: true, label: 'Embed URL' },
    { name: 'width', type: 'number', label: 'Width (px, optional)' },
    { name: 'height', type: 'number', label: 'Height (px)', defaultValue: 314 },
    { name: 'wrap', type: 'checkbox', label: 'Wrap in .u-media (responsive)', defaultValue: true },
  ],
}

export const ImageGridBlock: Block = {
  slug: 'imageGrid',
  labels: { singular: 'Image Grid', plural: 'Image Grids' },
  fields: [
    {
      name: 'kind',
      type: 'select',
      defaultValue: 'imageGrid',
      label: 'Style',
      options: [
        { label: 'Image grid with captions (.snippetImageGrid--N)', value: 'imageGrid' },
        { label: 'Simple grid (.snippetGrid)', value: 'snippetGrid' },
      ],
    },
    {
      name: 'columns',
      type: 'select',
      defaultValue: '3',
      options: ['2', '3', '4'].map((v) => ({ label: v, value: v })),
    },
    {
      name: 'items',
      type: 'array',
      label: 'Items',
      fields: [
        media('image', 'Image', { required: true }),
        { name: 'caption', type: 'textarea', label: 'Caption (.media-caption; line breaks allowed)' },
        { name: 'linkLabel', type: 'text', label: 'Link label (.u-more)' },
        { name: 'linkUrl', type: 'text', label: 'Link URL' },
        newTab,
      ],
    },
    ...appearance(),
  ],
}

export const RotatorBlock: Block = {
  slug: 'rotator',
  labels: { singular: 'Image Rotator (snippetRotator)', plural: 'Image Rotators' },
  fields: [
    {
      name: 'slides',
      type: 'array',
      label: 'Slides',
      fields: [
        media('image', 'Slide image', { required: true }),
        { name: 'caption', type: 'textarea', label: 'Caption' },
        { name: 'url', type: 'text', label: 'Link URL (optional)' },
      ],
    },
    { name: 'prevLabel', type: 'text', defaultValue: 'Previous', label: 'Previous button label' },
    { name: 'nextLabel', type: 'text', defaultValue: 'Next', label: 'Next button label' },
    { name: 'slideLabel', type: 'text', defaultValue: 'Slide', label: 'Slide dot label prefix' },
  ],
}

export const ImageBannerBlock: Block = {
  slug: 'imageBanner',
  labels: { singular: 'Full-width Image Banner (.imageSection)', plural: 'Image Banners' },
  fields: [
    media('image', 'Image', { required: true }),
    { name: 'text', type: 'text', label: 'Screen-reader text' },
  ],
}

export const FeatureBannerBlock: Block = {
  slug: 'featureBanner',
  labels: { singular: 'Linked Image Banner (.jumbotron)', plural: 'Linked Image Banners' },
  fields: [
    media('image', 'Image', { required: true }),
    { name: 'text', type: 'text', required: true, label: 'Overlay text' },
    { name: 'url', type: 'text', label: 'Link URL' },
    newTab,
  ],
}

/* ---------- text + image sections ---------- */
export const SnippetCalloutBlock: Block = {
  slug: 'snippetCallout',
  labels: { singular: 'Text + Image Callout (snippetCallout)', plural: 'Text + Image Callouts' },
  fields: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'headingUrl', type: 'text', label: 'Heading link (optional)' },
    {
      name: 'headingLevel',
      type: 'select',
      defaultValue: 'h2',
      options: [
        { label: 'H2 (.snippetHeading)', value: 'h2' },
        { label: 'H3', value: 'h3' },
      ],
    },
    { name: 'body', type: 'richText', label: 'Body' },
    link('links', 'Read-more links (.u-more)'),
    media('image', 'Image'),
    { name: 'imageUrl', type: 'text', label: 'Image link URL (optional)' },
    { name: 'reverse', type: 'checkbox', label: 'Image on the left (.u-flex--reverse)' },
    { name: 'top', type: 'checkbox', label: 'Align to top (.snippetCallout--top)' },
    { name: 'band', type: 'checkbox', label: 'Wrap in full-width band (.fullContent-band)' },
    ...appearance(),
  ],
}

export const SecondaryContentBlock: Block = {
  slug: 'secondaryContent',
  labels: { singular: 'Feature Story Callout (secondaryContent)', plural: 'Feature Story Callouts' },
  fields: [
    { name: 'heading', type: 'text', required: true, label: 'Heading' },
    { name: 'url', type: 'text', label: 'Link URL (heading + image)' },
    newTab,
    media('image', 'Image'),
    { name: 'body', type: 'richText', label: 'Text' },
    ...appearance(),
  ],
}

export const HighlightedContentBlock: Block = {
  slug: 'highlightedContent',
  labels: { singular: 'Highlighted Content Band', plural: 'Highlighted Content Bands' },
  fields: [
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'default',
      options: [
        { label: 'Default (.highlighted-content--default)', value: 'default' },
        { label: 'Light', value: 'light' },
        { label: 'Dark', value: 'dark' },
      ],
    },
    { name: 'reverse', type: 'checkbox', label: 'Image on the left (.u-flex--reverse)' },
    { name: 'headingLine1', type: 'text', label: 'Heading, first line (optional)' },
    { name: 'heading', type: 'text', required: true, label: 'Heading (or second line)' },
    { name: 'headingUrl', type: 'text', label: 'Heading / image link' },
    newTab,
    { name: 'text', type: 'textarea', label: 'Text' },
    { name: 'buttonLabel', type: 'text', label: 'Button label' },
    { name: 'buttonUrl', type: 'text', label: 'Button URL (defaults to heading link)' },
    media('image', 'Image'),
    ...appearance(),
  ],
}

/* ---------- CTA tiles & widgets ---------- */
export const CtaGridBlock: Block = {
  slug: 'ctaGrid',
  labels: { singular: 'CTA Tiles (ctaRegion)', plural: 'CTA Tiles' },
  fields: [
    { name: 'heading', type: 'text', label: 'Region heading' },
    { name: 'hideHeading', type: 'checkbox', label: 'Hide heading visually (screen-reader only)', defaultValue: true },
    {
      name: 'variant',
      type: 'select',
      defaultValue: 'standard',
      options: [
        { label: 'Standard (.ctaRegion)', value: 'standard' },
        { label: 'Large (.ctaRegion--largeExtra)', value: 'largeExtra' },
        { label: 'Highlighted (.ctaRegion--highlighted)', value: 'highlighted' },
      ],
    },
    { name: 'pop', type: 'checkbox', label: 'Stat style (.ctas--pop)' },
    { name: 'constrain', type: 'checkbox', label: 'Constrain width (.u-wrapper)' },
    {
      name: 'items',
      type: 'array',
      label: 'Tiles',
      fields: [
        { name: 'icon', type: 'select', label: 'Built-in / Lucide icon', options: iconOptions, admin: { ...ICON_PICKER } },
        media('iconImage', 'Or upload icon (overrides built-in)'),
        { name: 'headline', type: 'text', required: true },
        { name: 'text', type: 'text' },
        { name: 'url', type: 'text', label: 'Link URL (empty = not a link)' },
        newTab,
      ],
    },
    ...appearance(),
  ],
}

export const WidgetRegionBlock: Block = {
  slug: 'widgetRegion',
  labels: { singular: 'Widget Region (text / buttons / feature / list)', plural: 'Widget Regions' },
  fields: [
    { name: 'heading', type: 'text', label: 'Region heading' },
    { name: 'hideHeading', type: 'checkbox', label: 'Hide heading visually' },
    { name: 'constrain', type: 'checkbox', label: 'Constrain width (.u-wrapper)' },
    {
      name: 'widgets',
      type: 'array',
      label: 'Widgets',
      fields: [
        {
          name: 'type',
          type: 'select',
          required: true,
          defaultValue: 'text',
          options: [
            { label: 'Text', value: 'text' },
            { label: 'Buttons', value: 'buttons' },
            { label: 'Feature image', value: 'feature' },
            { label: 'Link list with thumbnails', value: 'news' },
          ],
        },
        {
          name: 'width',
          type: 'select',
          defaultValue: '1',
          label: 'Widget width class (.widget--N)',
          options: ['1', '2', '3'].map((v) => ({ label: v, value: v })),
        },
        { name: 'name', type: 'text', label: 'Widget title' },
        { name: 'nameUrl', type: 'text', label: 'Widget title link' },
        { name: 'body', type: 'richText', label: 'Text', admin: whenType('text') },
        { name: 'condensed', type: 'checkbox', label: 'Condensed (.widget_text--condensed)', admin: whenType('text') },
        { name: 'buttonLabel', type: 'text', label: 'Button label', admin: whenType('text') },
        { name: 'buttonUrl', type: 'text', label: 'Button URL', admin: whenType('text') },
        { ...link('buttons', 'Buttons (.u-btn)'), admin: whenType('buttons') } as Field,
        { ...media('image', 'Feature image'), admin: whenType('feature') } as Field,
        { name: 'imageUrl', type: 'text', label: 'Image link', admin: whenType('feature') },
        { name: 'featureText', type: 'textarea', label: 'Caption', admin: whenType('feature') },
        {
          name: 'items',
          type: 'array',
          label: 'Items',
          admin: whenType('news'),
          fields: [
            media('image', 'Thumbnail'),
            { name: 'title', type: 'text', required: true },
            { name: 'url', type: 'text' },
            { name: 'summary', type: 'textarea' },
            newTab,
          ],
        },
      ],
    },
    ...appearance(),
  ],
}

export const FeatureRegionBlock: Block = {
  slug: 'featureRegion',
  labels: { singular: 'Feature Rotator + CTA Tiles', plural: 'Feature Rotators' },
  fields: [
    {
      name: 'slides',
      type: 'array',
      label: 'Rotator slides',
      fields: [
        media('image', 'Slide image', { required: true }),
        { name: 'url', type: 'text', label: 'Link URL' },
        newTab,
        { name: 'text', type: 'text', label: 'Caption text under the slide (optional)' },
      ],
    },
    { name: 'widgetName', type: 'text', label: 'Right column title (optional)' },
    { name: 'widgetNameUrl', type: 'text', label: 'Right column title link' },
    {
      name: 'newsItems',
      type: 'array',
      label: 'Right column headline list (optional, shown when there are no CTA tiles)',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'url', type: 'text' },
        newTab,
      ],
    },
    {
      name: 'ctas',
      type: 'array',
      label: 'CTA tiles (right column)',
      fields: [
        { name: 'icon', type: 'select', options: iconOptions, admin: { ...ICON_PICKER } },
        media('iconImage', 'Or upload icon'),
        { name: 'headline', type: 'text', required: true },
        { name: 'text', type: 'text' },
        { name: 'url', type: 'text' },
        newTab,
      ],
    },
    { name: 'prevLabel', type: 'text', defaultValue: 'Previous', label: 'Previous button label' },
    { name: 'nextLabel', type: 'text', defaultValue: 'Next', label: 'Next button label' },
    { name: 'slideLabel', type: 'text', defaultValue: 'Slide', label: 'Slide dot label prefix' },
    ...appearance(),
  ],
}

/* ---------- small snippets ---------- */
export const InfoSectionBlock: Block = {
  slug: 'infoSection',
  labels: { singular: 'Info Section (heading + link list)', plural: 'Info Sections' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'description', type: 'textarea' },
    {
      name: 'items',
      type: 'array',
      label: 'Links',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        newTab,
        { name: 'badge', type: 'text', label: 'Badge (optional)' },
      ],
    },
    ...appearance(),
  ],
}

export const ButtonRowBlock: Block = {
  slug: 'buttonRow',
  labels: { singular: 'Button Row (snippetButton)', plural: 'Button Rows' },
  fields: [
    link('buttons', 'Buttons'),
    { name: 'centered', type: 'checkbox', label: 'Center' },
    ...appearance(),
  ],
}

export const BlockquoteBlock: Block = {
  slug: 'blockquote',
  labels: { singular: 'Quote (c-blockquote)', plural: 'Quotes' },
  fields: [
    { name: 'text', type: 'textarea', required: true, label: 'Quote' },
    { name: 'attribution', type: 'text', label: 'Attribution' },
    ...appearance(),
  ],
}

export const CalloutTextBlock: Block = {
  slug: 'calloutText',
  labels: { singular: 'Callout Box (c-calloutText)', plural: 'Callout Boxes' },
  fields: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'body', type: 'richText', label: 'Text' },
    { name: 'green', type: 'checkbox', label: 'Green style (.c-calloutText--green)', defaultValue: true },
    ...appearance(),
  ],
}

const tableVAlignOptions = [
  { label: 'Inherit / Default', value: 'default' },
  { label: 'Top', value: 'top' },
  { label: 'Middle / Center', value: 'middle' },
  { label: 'Bottom', value: 'bottom' },
]

const tableHAlignOptions = [
  { label: 'Inherit / Default', value: 'default' },
  { label: 'Left', value: 'left' },
  { label: 'Center', value: 'center' },
  { label: 'Right', value: 'right' },
]

export const DataTableBlock: Block = {
  slug: 'dataTable',
  labels: { singular: 'Table', plural: 'Tables' },
  fields: [
    { name: 'striped', type: 'checkbox', label: 'Bordered + striped (.table-bordered-striped)', defaultValue: true },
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
      name: 'headers',
      type: 'array',
      label: 'Header cells',
      fields: [
        { name: 'text', type: 'text', label: 'Header text' },
        {
          type: 'row',
          fields: [
            { name: 'align', type: 'select', label: 'Text Align', options: tableHAlignOptions, defaultValue: 'default', admin: { width: '33%' } },
            { name: 'verticalAlign', type: 'select', label: 'Vertical Align', options: tableVAlignOptions, defaultValue: 'default', admin: { width: '33%' } },
            { name: 'shaded', type: 'checkbox', label: 'Shaded (#dce7e4)', admin: { width: '34%' } },
          ],
        },
      ],
    },
    {
      name: 'rows',
      type: 'array',
      label: 'Rows',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'verticalAlign',
              type: 'select',
              label: 'Row Vertical Alignment',
              defaultValue: 'default',
              options: tableVAlignOptions,
              admin: { width: '50%' },
            },
            {
              name: 'align',
              type: 'select',
              label: 'Row Text Alignment',
              defaultValue: 'default',
              options: tableHAlignOptions,
              admin: { width: '50%' },
            },
          ],
        },
        {
          name: 'cells',
          type: 'array',
          label: 'Cells',
          fields: [
            { name: 'text', type: 'textarea' },
            { name: 'url', type: 'text', label: 'Link URL (optional)' },
            {
              type: 'row',
              fields: [
                { name: 'verticalAlign', type: 'select', label: 'Cell Vertical Align (override)', defaultValue: 'default', options: tableVAlignOptions, admin: { width: '50%' } },
                { name: 'align', type: 'select', label: 'Cell Text Align (override)', defaultValue: 'default', options: tableHAlignOptions, admin: { width: '50%' } },
              ],
            },
            { name: 'bold', type: 'checkbox' },
            { name: 'isHeader', type: 'checkbox', label: 'Row header (th)' },
            { name: 'shaded', type: 'checkbox', label: 'Shaded cell (#dce7e4)' },
          ],
        },
      ],
    },
    ...appearance(),
  ],
}

export const DateListBlock: Block = {
  slug: 'dateList',
  labels: { singular: 'Dated Items (dateItem)', plural: 'Dated Item Lists' },
  fields: [
    {
      name: 'items',
      type: 'array',
      label: 'Items',
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        { name: 'monthAbbr', type: 'text', label: 'Month (abbreviated, e.g. Dec.)' },
        { name: 'monthFull', type: 'text', label: 'Month (full, e.g. December)' },
        { name: 'day', type: 'text' },
        { name: 'summary', type: 'textarea' },
        { name: 'actionLabel', type: 'text', label: 'Action label (e.g. Learn more)' },
      ],
    },
  ],
}

import { ProfileCardsBlock } from './profileCards'
import { DirectoryGridBlock } from './directoryGrid'
import { EbookCatalogBlock } from './ebookCatalog'
import { NewsUpdatesBlock } from './newsUpdates'
export { ProfileCardsBlock, DirectoryGridBlock, EbookCatalogBlock, NewsUpdatesBlock }

/** Blocks that may sit directly inside a content well / full-width area / column. */
export const leafBlocks: Block[] = [
  RichTextBlock,
  StylizedHeaderBlock,
  MediaImageBlock,
  EmbedBlock,
  ImageGridBlock,
  RotatorBlock,
  ImageBannerBlock,
  FeatureBannerBlock,
  SnippetCalloutBlock,
  SecondaryContentBlock,
  HighlightedContentBlock,
  CtaGridBlock,
  WidgetRegionBlock,
  FeatureRegionBlock,
  InfoSectionBlock,
  ButtonRowBlock,
  BlockquoteBlock,
  CalloutTextBlock,
  DataTableBlock,
  DateListBlock,
  DividerBlock,
  ProfileCardsBlock,
  DirectoryGridBlock,
  EbookCatalogBlock,
  NewsUpdatesBlock,
]

export const AccordionBlock: Block = {
  slug: 'accordion',
  labels: { singular: 'Collapsible Section (snippetToggle)', plural: 'Collapsible Sections' },
  fields: [
    {
      name: 'items',
      type: 'array',
      label: 'Panels',
      fields: [
        { name: 'title', type: 'text', required: true, label: 'Toggle label' },
        { name: 'startOpen', type: 'checkbox', label: 'Open by default' },
        { name: 'blocks', type: 'blocks', label: 'Panel content', blocks: leafBlocks },
      ],
    },
    ...appearance(),
  ],
}

export const TwoColumnBlock: Block = {
  slug: 'twoColumn',
  labels: { singular: 'Columns (equal width)', plural: 'Column Groups' },
  fields: [
    {
      name: 'ratio',
      type: 'select',
      defaultValue: 'mid',
      label: 'Column sizing',
      options: [
        { label: 'Mid (.u-flex--mid)', value: 'mid' },
        { label: 'Large (.u-flex--large)', value: 'large' },
      ],
    },
    {
      name: 'columns',
      type: 'array',
      label: 'Columns',
      minRows: 1,
      fields: [
        { name: 'band', type: 'checkbox', label: 'Wrap column in full-width band' },
        { name: 'blocks', type: 'blocks', label: 'Column content', blocks: [...leafBlocks, AccordionBlock] },
      ],
    },
    ...appearance(),
  ],
}

export const ContentBandBlock: Block = {
  slug: 'contentBand',
  labels: { singular: 'Full-width Band (fullContent-band)', plural: 'Full-width Bands' },
  fields: [
    { name: 'blocks', type: 'blocks', label: 'Band content', blocks: [...leafBlocks, AccordionBlock, TwoColumnBlock] },
    ...appearance(),
  ],
}

/** Everything allowed in a main column / full-width area. */
export const bodyBlocks: Block[] = [...leafBlocks, AccordionBlock, TwoColumnBlock, ContentBandBlock]
