import type { Block } from 'payload'
import { appearance, media, newTab } from './shared'
import { colorField } from '../globals/fields'

const linkItems = [
  { name: 'label', type: 'text', required: true },
  { name: 'url', type: 'text', required: true },
  newTab,
] as const

export const AudienceGatewayBlock: Block = {
  slug: 'audienceGateway',
  labels: { singular: 'Audience Gateway (select + button)', plural: 'Audience Gateways' },
  fields: [
    { name: 'title', type: 'text', label: 'Label above the select' },
    { name: 'buttonLabel', type: 'text', label: 'Button label' },
    { name: 'buttonSrPrefix', type: 'text', label: 'Screen-reader connector (e.g. "for")' },
    {
      name: 'options',
      type: 'array',
      label: 'Options',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      type: 'collapsible',
      label: 'Dropdown & button colours',
      admin: {
        initCollapsed: true,
        description:
          'All optional — leave empty to keep the default look. The highlighted-row colours apply in browsers that support customisable selects (Chrome/Edge 135+); other browsers keep their own highlight but still use the list colours.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            colorField('agLabelColor', 'Label text ("Start your journey:")'),
            colorField('agSelectBorder', 'Dropdown border'),
          ],
        },
        {
          type: 'row',
          fields: [
            colorField('agSelectBg', 'Dropdown background (closed)'),
            colorField('agSelectText', 'Dropdown text + arrow (closed)'),
          ],
        },
        {
          type: 'row',
          fields: [
            colorField('agListBg', 'Option list background (open)'),
            colorField('agListText', 'Option list text (open)'),
          ],
        },
        {
          type: 'row',
          fields: [
            colorField('agHoverBg', 'Highlighted option background'),
            colorField('agHoverText', 'Highlighted option text'),
          ],
        },
        {
          type: 'row',
          fields: [
            colorField('agButtonBg', 'Button background'),
            colorField('agButtonText', 'Button text'),
          ],
        },
        {
          type: 'row',
          fields: [
            colorField('agButtonHoverBg', 'Button hover background'),
            colorField('agButtonHoverText', 'Button hover text'),
          ],
        },
      ],
    },
    ...appearance(),
  ],
}

export const TrendingHighlightsBlock: Block = {
  slug: 'trendingHighlights',
  labels: { singular: 'Card Row (image cards)', plural: 'Card Rows' },
  fields: [
    { name: 'heading', type: 'text', label: 'Section heading' },
    {
      name: 'cards',
      type: 'array',
      label: 'Cards',
      fields: [
        { name: 'badge', type: 'text', label: 'Category badge' },
        { name: 'title', type: 'text', required: true },
        { name: 'excerpt', type: 'textarea' },
        media('image', 'Card image'),
        { name: 'linkUrl', type: 'text', required: true, label: 'Link URL' },
        newTab,
      ],
    },
    ...appearance(),
  ],
}

export const BuiltForFutureBlock: Block = {
  slug: 'builtForFuture',
  labels: { singular: 'Image + Text + Chevron Links', plural: 'Image + Text + Chevron Links' },
  fields: [
    { name: 'headline', type: 'text', label: 'Heading' },
    { name: 'body', type: 'textarea', label: 'Text' },
    media('image', 'Image'),
    { name: 'buttonText', type: 'text', label: 'Button label (optional)' },
    { name: 'buttonUrl', type: 'text', label: 'Button URL' },
    { name: 'links', type: 'array', label: 'Chevron links', fields: [...linkItems] },
    ...appearance(),
  ],
}

export const StatsCounterBlock: Block = {
  slug: 'statsCounter',
  labels: { singular: 'Statistics Row', plural: 'Statistics Rows' },
  fields: [
    { name: 'heading', type: 'text', label: 'Section heading (optional)' },
    {
      name: 'stats',
      type: 'array',
      label: 'Statistics',
      fields: [
        { name: 'value', type: 'text', required: true, label: 'Value (e.g. 50,000+)' },
        { name: 'label', type: 'text', required: true },
        { name: 'description', type: 'text' },
      ],
    },
    ...appearance(),
  ],
}

export const LiveLifeBlock: Block = {
  slug: 'liveLife',
  labels: { singular: 'Video Grid (modal videos)', plural: 'Video Grids' },
  fields: [
    { name: 'heading', type: 'text', label: 'Section heading' },
    { name: 'subtitle', type: 'textarea', label: 'Intro text' },
    { name: 'showButton', type: 'checkbox', label: 'Show button', defaultValue: true },
    {
      name: 'buttonText',
      type: 'text',
      label: 'Button label (leave empty to hide button)',
      admin: { condition: (_, s) => s?.showButton !== false },
    },
    {
      name: 'buttonUrl',
      type: 'text',
      label: 'Button URL',
      admin: { condition: (_, s) => s?.showButton !== false },
    },
    {
      name: 'cards',
      type: 'array',
      label: 'Videos',
      fields: [
        { name: 'title', type: 'text', required: true, label: 'Title (button label + alt fallback)' },
        media('image', 'Thumbnail'),
        { name: 'videoUrl', type: 'text', label: 'YouTube embed URL' },
      ],
    },
    { name: 'closeLabel', type: 'text', defaultValue: 'Close', label: 'Close button accessible label' },
    ...appearance(),
  ],
}

export const OneUsfBlock: Block = {
  slug: 'oneUsf',
  labels: { singular: 'Image Collage + Text + Links', plural: 'Image Collage + Text + Links' },
  fields: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'quote', type: 'textarea', label: 'Text' },
    {
      name: 'images',
      type: 'array',
      label: 'Collage images (up to 4)',
      maxRows: 4,
      fields: [media('image', 'Image', { required: true })],
    },
    { name: 'links', type: 'array', label: 'Chevron links', fields: [...linkItems] },
    ...appearance(),
  ],
}

export const EventsFeedBlock: Block = {
  slug: 'eventsFeed',
  labels: { singular: 'Events Feed', plural: 'Events Feeds' },
  fields: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'maxEvents', type: 'number', label: 'Maximum events to show', defaultValue: 3 },
    { name: 'viewAllText', type: 'text', label: 'First link label (e.g. More events)' },
    { name: 'viewAllUrl', type: 'text', label: 'First link URL' },
    { name: 'links', type: 'array', label: 'More links', fields: [...linkItems] },
    {
      name: 'manualEvents',
      type: 'array',
      label: 'Manual events (shown only when no events exist in the Events collection)',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'dateString', type: 'text', label: 'Date label (e.g. Nov 2)' },
        { name: 'timeString', type: 'text' },
        { name: 'url', type: 'text' },
      ],
    },
    ...appearance(),
  ],
}

export const FeaturedNewsBlock: Block = {
  slug: 'featuredNews',
  labels: { singular: 'Featured News', plural: 'Featured News' },
  fields: [
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'showViewAll', type: 'checkbox', label: 'Show "View all" / "Read more" link', defaultValue: true },
    {
      name: 'viewAllText',
      type: 'text',
      label: 'View-all link label (leave empty to hide link)',
      admin: { condition: (_, s) => s?.showViewAll !== false },
    },
    {
      name: 'viewAllUrl',
      type: 'text',
      label: 'View-all link URL',
      admin: { condition: (_, s) => s?.showViewAll !== false },
    },
    {
      name: 'maxArticles',
      type: 'number',
      label: 'Articles to show from the News collection (used when no manual cards)',
      defaultValue: 4,
    },
    {
      name: 'cards',
      type: 'array',
      label: 'Manual cards (override the News collection)',
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'category', type: 'text', label: 'Category badge' },
        media('image', 'Image'),
        { name: 'url', type: 'text', label: 'Link URL' },
        { name: 'isExternal', type: 'checkbox', label: 'Open in new tab' },
      ],
    },
    ...appearance(),
  ],
}

export const MomentStartsNowBlock: Block = {
  slug: 'momentStartsNow',
  labels: { singular: 'Collage Image + Text + Social Links', plural: 'Collage + Social Links' },
  fields: [
    { name: 'headline', type: 'text', label: 'Heading' },
    { name: 'subtitle', type: 'textarea', label: 'Text' },
    media('image', 'Collage image'),
    { name: 'socialLinks', type: 'array', label: 'Chevron links', fields: [...linkItems] },
    ...appearance(),
  ],
}

export const homeBlocks: Block[] = [
  AudienceGatewayBlock,
  TrendingHighlightsBlock,
  BuiltForFutureBlock,
  StatsCounterBlock,
  LiveLifeBlock,
  OneUsfBlock,
  EventsFeedBlock,
  FeaturedNewsBlock,
  MomentStartsNowBlock,
]
