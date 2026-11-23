/** Template 2 hero blocks: oxHero (.c-hero), oxPageHero (.c-page-hero), oxSplitHero (.p-split-hero). */
import type { ArrayField, Block, Field } from 'payload'
import { oxInlineEditor } from './richtext'
import {
  oxBadgesArray,
  oxBlockFields,
  oxButtonsArray,
  oxImage,
  oxLinkGroup,
  oxMetaArray,
  oxTagsArray,
  subTable,
} from './shared'

/** `.c-search-band` form fields (course search / job search). Used by oxHero.search and oxSearchBand. */
export const searchBandFields = (): Field[] => [
  { name: 'title', type: 'text', label: 'Title (h2.h4.c-search-band__title)', defaultValue: 'Start your journey here: search our courses now.' },
  {
    type: 'row',
    fields: [
      { name: 'action', type: 'text', label: 'Form action (GET)', defaultValue: '/courses', admin: { width: '33%' } },
      { name: 'formLabel', type: 'text', label: 'Form aria-label', defaultValue: 'Course search', admin: { width: '33%' } },
      { name: 'idPrefix', type: 'text', label: 'Element id prefix', defaultValue: 'course', admin: { width: '33%', description: 'Unique per page (proto: course / job).' } },
    ],
  },
  {
    type: 'row',
    fields: [
      { name: 'radioLegend', type: 'text', label: 'Radio group legend (sr-only)', defaultValue: 'Course type', admin: { width: '50%' } },
      { name: 'radioName', type: 'text', label: 'Radio name (query param)', defaultValue: 'type', admin: { width: '50%' } },
    ],
  },
  {
    name: 'radios',
    type: 'array',
    label: 'Radio options (.c-radio) — empty = no radios',
    admin: { initCollapsed: true },
    fields: [
      {
        type: 'row',
        fields: [
          { name: 'label', type: 'text', required: true, admin: { width: '45%' } },
          { name: 'value', type: 'text', required: true, admin: { width: '35%' } },
          { name: 'checked', type: 'checkbox', label: 'Selected', defaultValue: false, admin: { width: '20%' } },
        ],
      },
    ],
  },
  {
    type: 'row',
    fields: [
      { name: 'inputName', type: 'text', label: 'Input name', defaultValue: 'q', admin: { width: '25%' } },
      { name: 'inputLabel', type: 'text', label: 'Input label (sr-only)', defaultValue: 'Search for a course', admin: { width: '25%' } },
      { name: 'placeholder', type: 'text', label: 'Placeholder', defaultValue: 'Search', admin: { width: '25%' } },
      { name: 'buttonLabel', type: 'text', label: 'Button label', defaultValue: 'Search', admin: { width: '25%' } },
    ],
  },
]

/** `.c-tiles > .c-tile` items (4:5 image link tiles). Used by oxHero.tiles and oxTiles. */
export const tileItemsArray = (name = 'tiles', label = 'Image tiles (.c-tile)'): ArrayField => ({
  name,
  type: 'array',
  label,
  interfaceName: 'OxTileItems',
  admin: { initCollapsed: true },
  fields: [
    oxImage('image', 'Image (4:5 at ≥1024px, 16:9 below)'),
    { name: 'title', type: 'text', required: true, label: 'Title (h3.c-tile__title)' },
    {
      type: 'row',
      fields: [
        { name: 'url', type: 'text', required: true, label: 'Link URL', admin: { width: '70%' } },
        { name: 'newTab', type: 'checkbox', label: 'New tab', defaultValue: false, admin: { width: '30%' } },
      ],
    },
  ],
})

const isManual = (_: any, s: any) => s?.source !== 'news'

export const OxHero: Block = {
  slug: 'oxHero',
  interfaceName: 'OxHeroBlock',
  labels: { singular: 'T2 · Feature hero (home / news)', plural: 'T2 · Feature heroes' },
  admin: { group: 'Template 2 · Heroes' },
  fields: oxBlockFields(
    [
      {
        name: 'source',
        type: 'select',
        label: 'Content source',
        defaultValue: 'manual',
        options: [
          { label: 'Manual (fields below)', value: 'manual' },
          { label: 'A News article (title, standfirst, image, badges from the article)', value: 'news' },
        ],
      },
      { name: 'newsItem', type: 'relationship', relationTo: 'news', label: 'News article', admin: { condition: (_: any, s: any) => s?.source === 'news' } },
      {
        type: 'collapsible',
        label: 'Background Media (Image, Video, Carousel)',
        admin: { initCollapsed: false },
        fields: [
          {
            name: 'mediaType',
            type: 'select',
            label: 'Media Type',
            defaultValue: 'image',
            options: [
              { label: 'Image (Standard 16:9 cover)', value: 'image' },
              { label: 'Video (Uploaded MP4/WebM or file URL)', value: 'video' },
              { label: 'External Video (YouTube / Vimeo embed)', value: 'external_video' },
              { label: 'Image Carousel / Slideshow', value: 'carousel' },
            ],
          },
          oxImage('image', 'Background image / Video poster (16:9 cover, .c-hero__media)', {
            admin: {
              condition: (_: any, s: any) => !s?.mediaType || s?.mediaType === 'image' || s?.mediaType === 'video' || s?.mediaType === 'external_video',
              description: 'Primary image, or video / poster image. Videos uploaded here will play automatically in the hero.',
            },
          }),
          oxImage('mobileImage', 'Mobile image override (optional portrait/compact crop)', {
            admin: {
              condition: (_: any, s: any) => !s?.mediaType || s?.mediaType === 'image',
              description: 'Optional alternative image for mobile screens (< 768px).',
            },
          }),
          oxImage('videoFile', 'Video file upload (MP4/WebM from Template 2 Media)', {
            admin: {
              condition: (_: any, s: any) => s?.mediaType === 'video',
              description: 'Upload an MP4 (H.264) or WebM video file. Recommended 1920×1080.',
            },
          }),
          {
            name: 'videoUrl',
            type: 'text',
            label: 'Or direct video file URL (.mp4 / .webm)',
            admin: {
              condition: (_: any, s: any) => s?.mediaType === 'video',
              description: 'Direct link to an external MP4/WebM file (e.g. from CDN or streaming server).',
            },
          },
          {
            type: 'row',
            admin: { condition: (_: any, s: any) => s?.mediaType === 'video' },
            fields: [
              { name: 'videoAutoplay', type: 'checkbox', label: 'Autoplay (muted)', defaultValue: true, admin: { width: '25%' } },
              { name: 'videoLoop', type: 'checkbox', label: 'Loop continuously', defaultValue: true, admin: { width: '25%' } },
              { name: 'videoMuted', type: 'checkbox', label: 'Muted (required for autoplay)', defaultValue: true, admin: { width: '25%' } },
              { name: 'videoControls', type: 'checkbox', label: 'Show player controls', defaultValue: false, admin: { width: '25%' } },
            ],
          },
          {
            name: 'embedUrl',
            type: 'text',
            label: 'YouTube or Vimeo URL',
            admin: {
              condition: (_: any, s: any) => s?.mediaType === 'external_video',
              description: 'e.g. https://www.youtube.com/watch?v=... or https://vimeo.com/... Plays as ambient background video.',
            },
          },
          {
            name: 'carouselSlides',
            type: 'array',
            label: 'Carousel Background Slides',
            dbName: subTable('slides'),
            admin: {
              condition: (_: any, s: any) => s?.mediaType === 'carousel',
              initCollapsed: false,
            },
            fields: [
              oxImage('slideImage', 'Slide Image (16:9)', { required: true }),
              { name: 'slideTitle', type: 'text', label: 'Slide Title (optional caption)' },
              { name: 'slideCaption', type: 'text', label: 'Slide Subtitle / Caption (optional)' },
            ],
          },
          {
            type: 'row',
            admin: { condition: (_: any, s: any) => s?.mediaType === 'carousel' },
            fields: [
              {
                name: 'slideInterval',
                type: 'number',
                label: 'Slide duration (seconds)',
                defaultValue: 6,
                admin: { width: '50%' },
              },
              {
                name: 'carouselTransition',
                type: 'select',
                label: 'Transition Effect',
                defaultValue: 'fade',
                admin: { width: '50%' },
                options: [
                  { label: 'Smooth Crossfade', value: 'fade' },
                  { label: 'Slide Horizontal', value: 'slide' },
                ],
              },
            ],
          },
          {
            type: 'collapsible',
            label: 'Hero Blur & Overlay Effects (Adjust video/image clarity & text readability)',
            admin: { initCollapsed: false },
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'blurEffect',
                    type: 'select',
                    label: 'Background Blur Effect',
                    defaultValue: 'default',
                    admin: { width: '50%' },
                    options: [
                      { label: 'None (Crystal clear — 0px blur)', value: 'none' },
                      { label: 'Subtle Blur (4px)', value: 'subtle' },
                      { label: 'Medium Blur (8px)', value: 'medium' },
                      { label: 'Standard Oxford Blur (12px)', value: 'default' },
                      { label: 'Heavy Blur (20px)', value: 'heavy' },
                      { label: 'Custom Blur Amount', value: 'custom' },
                    ],
                  },
                  {
                    name: 'customBlur',
                    type: 'number',
                    label: 'Custom Blur Radius (px)',
                    min: 0,
                    max: 50,
                    defaultValue: 12,
                    admin: {
                      width: '50%',
                      condition: (_: any, s: any) => s?.blurEffect === 'custom',
                    },
                  },
                ],
              },
              {
                type: 'row',
                fields: [
                  {
                    name: 'overlayGradient',
                    type: 'select',
                    label: 'Dark Gradient Overlay',
                    defaultValue: 'default',
                    admin: { width: '50%' },
                    options: [
                      { label: 'None (100% video/image clarity, no dark overlay)', value: 'none' },
                      { label: 'Subtle (Gentle bottom shade, high video visibility)', value: 'subtle' },
                      { label: 'Standard Oxford (Default dark melt)', value: 'default' },
                      { label: 'Dark (Deep contrast for white text)', value: 'dark' },
                    ],
                  },
                  {
                    name: 'blurPosition',
                    type: 'select',
                    label: 'Blur / Fade Start Position',
                    defaultValue: 'default',
                    admin: { width: '50%' },
                    options: [
                      { label: 'Bottom Area Only (Keeps upper 60-70% sharp)', value: 'bottom' },
                      { label: 'Standard Oxford (Starts around middle)', value: 'default' },
                      { label: 'Full Height (Subtle vignette across entire hero)', value: 'full' },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
      { name: 'srTitle', type: 'text', label: 'Page <h1> (visually hidden)', defaultValue: 'University Name', admin: { description: 'proto: <h1 class="u-sr-only">University Name</h1>. Empty = page title.' } },
      { ...oxBadgesArray('badges', 'Badge (Published / Reading time…)'), admin: { condition: isManual, initCollapsed: true } } as ArrayField,
      { name: 'title', type: 'text', label: 'Headline (h2.c-hero__title)', admin: { condition: isManual } },
      { name: 'text', type: 'textarea', label: 'Standfirst (p.c-hero__text)', admin: { condition: isManual } },
      oxLinkGroup('button', 'Primary button (chevron-right)', undefined, 'With source = News the URL defaults to the article.'),
      {
        type: 'collapsible',
        label: 'Below the hero (.c-hero__after): course search + tiles',
        admin: { initCollapsed: true },
        fields: [
          { name: 'showSearch', type: 'checkbox', label: 'Show course search band (dark)', defaultValue: false },
          {
            name: 'search',
            type: 'group',
            label: 'Course search band',
            interfaceName: 'OxSearchBandFields',
            admin: { condition: (_: any, s: any) => Boolean(s?.showSearch) },
            fields: searchBandFields(),
          },
          tileItemsArray('tiles', 'Image tiles under the hero (3-up)'),
        ],
      },
    ],
    { head: false },
  ),
}

export const OxPageHero: Block = {
  slug: 'oxPageHero',
  interfaceName: 'OxPageHeroBlock',
  labels: { singular: 'T2 · Page hero (interior)', plural: 'T2 · Page heroes' },
  admin: { group: 'Template 2 · Heroes' },
  fields: oxBlockFields(
    [
      {
        name: 'variant',
        type: 'select',
        label: 'Variant',
        defaultValue: 'default',
        options: [
          { label: 'Default — title 8 cols / intro 4 cols', value: 'default' },
          { label: 'Stacked — intro (+ meta) below the title (.c-page-hero--stacked)', value: 'stacked' },
        ],
      },
      { name: 'title', type: 'text', label: 'Page title (h1.c-page-hero__title)', admin: { description: 'Empty = the page title.' } },
      { name: 'intro', type: 'richText', editor: oxInlineEditor, label: 'Intro (p.c-page-hero__intro; links allowed)' },
      oxImage('image', 'Hero image (ph-wide ratio ~1788×660, .c-page-hero__figure)', { admin: { description: 'Leave empty for the no-image variant (.c-page-hero--no-image).' } }),
      { name: 'caption', type: 'text', label: 'Image caption (figcaption.c-hero-caption with info icon)', admin: { condition: (_: any, s: any) => Boolean(s?.image) } },
      {
        type: 'collapsible',
        label: 'Meta row (.c-page-hero__meta — stacked variant)',
        admin: { initCollapsed: true, condition: (_: any, s: any) => s?.variant === 'stacked' },
        fields: [
          oxBadgesArray('badges', 'Badge items (Published / Last updated / Reading time)'),
          oxMetaArray('meta', 'Inline meta rows (ul.c-meta.c-meta--inline: date / time / place)'),
          {
            name: 'byline',
            type: 'group',
            label: 'Byline (.c-byline)',
            interfaceName: 'OxByline',
            fields: [
              oxImage('image', 'Author photo (1:1)'),
              { type: 'row', fields: [
                { name: 'name', type: 'text', label: 'Name line (e.g. "By Dr B. Example")', admin: { width: '50%' } },
                { name: 'role', type: 'text', label: 'Role', admin: { width: '50%' } },
              ] },
            ],
          },
          oxTagsArray('tags', 'Tags (ul.c-tags)'),
          { name: 'tagsLabel', type: 'text', label: 'Tags aria-label', defaultValue: 'Topics' },
        ],
      },
      {
        name: 'searchForm',
        type: 'group',
        label: 'Search form in hero (.c-search-panel__form.p-search-form — search page / 404)',
        interfaceName: 'OxHeroSearch',
        fields: [
          { name: 'enabled', type: 'checkbox', label: 'Show search form', defaultValue: false },
          {
            type: 'row',
            admin: { condition: (_: any, s: any) => Boolean(s?.enabled) },
            fields: [
              { name: 'action', type: 'text', label: 'Action', defaultValue: '/search', admin: { width: '20%' } },
              { name: 'param', type: 'text', label: 'Query param', defaultValue: 'q', admin: { width: '15%' } },
              { name: 'label', type: 'text', label: 'Input label (sr-only)', defaultValue: 'Search the website', admin: { width: '25%' } },
              { name: 'placeholder', type: 'text', label: 'Placeholder', defaultValue: 'Search', admin: { width: '20%' } },
              { name: 'buttonLabel', type: 'text', label: 'Button', defaultValue: 'Search', admin: { width: '20%' } },
            ],
          },
        ],
      },
      {
        type: 'row',
        fields: [
          { name: 'errorCode', type: 'text', label: 'Error code (p.c-error-page__code, e.g. 404)', admin: { width: '50%', description: 'Set only on the 404 page; adds .c-error-page.' } },
          { name: 'errorLabel', type: 'text', label: 'Error code sr-only label', defaultValue: 'Error', admin: { width: '50%' } },
        ],
      },
    ],
    { head: false },
  ),
}

export const OxSplitHero: Block = {
  slug: 'oxSplitHero',
  interfaceName: 'OxSplitHeroBlock',
  labels: { singular: 'T2 · Split hero (careers)', plural: 'T2 · Split heroes' },
  admin: { group: 'Template 2 · Heroes' },
  fields: oxBlockFields(
    [
      { name: 'title', type: 'text', required: true, label: 'Title (h1.p-split-hero__title)' },
      { name: 'intro', type: 'richText', editor: oxInlineEditor, label: 'Intro (p.p-split-hero__intro)' },
      oxButtonsArray('buttons', 'Buttons (.c-btn-group)'),
      oxImage('image', 'Portrait image (9:16, figure.p-split-hero__figure)'),
    ],
    { head: false },
  ),
}

export const oxHeroBlocks: Block[] = [OxHero, OxPageHero, OxSplitHero]

