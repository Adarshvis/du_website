/**
 * Template 3 (Buffalo-style) blocks — `ub-pages.layout`. Rendered by src/components/ub/blocks.tsx,
 * translated to / from the other templates by src/lib/bridge/ub.ts. docs/ub-template/CONTRACT.md lists them.
 *
 * Nesting (Payload block configs must not be recursive):
 *   page layout          → UB_BLOCKS (sliders + UB_L1 + ubColumns)
 *   ubColumns.main/aside → UB_L1 (page header, content + lists, incl. ubTabs)
 * Postgres: names stay short; nested arrays use `subTable` so tables never collide.
 */
import type { ArrayField, Block, Field } from 'payload'
import { linkSubFields, subTable } from '../ox/shared'
import { ICON_PICKER, withLucideOptions } from '../../lib/lucideIcons'

export const UB_MEDIA = 'ub-media' as const
const G = { heroes: 'Template 3 · Heroes', content: 'Template 3 · Content', lists: 'Template 3 · Lists', layout: 'Template 3 · Layout' }

/* ------------------------------------------------------------------ field helpers */
const img = (name = 'image', label = 'Image', extra: Record<string, unknown> = {}): Field =>
  ({ name, type: 'upload', relationTo: UB_MEDIA, label, ...extra }) as unknown as Field
const txt = (name: string, label: string, extra: Record<string, unknown> = {}): Field => ({ name, type: 'text', label, ...extra }) as Field
const area = (name: string, label: string, extra: Record<string, unknown> = {}): Field => ({ name, type: 'textarea', label, ...extra }) as Field
const body = (name = 'body', label = 'Text'): Field => ({ name, type: 'richText', label })
const heading = (label = 'Heading'): Field => txt('heading', label)
const link = (name = 'link', label = 'Link'): Field => ({ name, type: 'group', label, interfaceName: 'UbLink', fields: linkSubFields() })
const links = (name: string, label: string, db: string, maxRows?: number): ArrayField => ({
  name,
  type: 'array',
  label,
  maxRows,
  dbName: subTable(db),
  admin: { initCollapsed: true },
  fields: linkSubFields({ required: true }),
})
const select = (name: string, label: string, options: [string, string][], def?: string, extra: Record<string, unknown> = {}): Field =>
  ({ name, type: 'select', label, defaultValue: def ?? options[0][0], options: options.map(([value, l]) => ({ value, label: l })), ...extra }) as Field
export const UB_BUTTON_STYLES: [string, string][] = [
  ['blue', 'Blue'],
  ['green', 'Green'],
  ['red', 'Red'],
  ['outline', 'Outline'],
  ['white', 'White (on dark)'],
]
const buttons = (name = 'buttons', label = 'Buttons', db = 'btns'): ArrayField => ({
  name,
  type: 'array',
  label,
  maxRows: 6,
  dbName: subTable(db),
  admin: { initCollapsed: true },
  fields: [...linkSubFields({ required: true }), select('style', 'Style', UB_BUTTON_STYLES)],
})
const arr = (name: string, label: string, db: string, fields: Field[], extra: Record<string, unknown> = {}): ArrayField =>
  ({ name, type: 'array', label, dbName: subTable(db), admin: { initCollapsed: true }, fields, ...extra }) as ArrayField
const block = (slug: string, label: string, group: string, fields: Field[]): Block => ({
  slug,
  labels: { singular: `T3 · ${label}`, plural: `T3 · ${label}` },
  admin: { group },
  fields,
})
const BG: [string, string][] = [
  ['white', 'White'],
  ['grey', 'Light grey'],
  ['blue', 'Blue'],
  ['navy', 'Navy'],
]

/* ------------------------------------------------------------------ heroes */
export const UbHeroSlider = block('ubHeroSlider', 'Hero slider (full screen)', G.heroes, [
  select('height', 'Height', [
    ['full', 'Full screen'],
    ['tall', 'Tall (70% of screen)'],
  ]),
  txt('srTitle', 'Page title for screen readers (visually hidden H1)'),
  arr(
    'slides',
    'Slides',
    'slides',
    [img('image', 'Image (also the video poster)'), img('video', 'Video (MP4/WebM, optional)'), txt('heading', 'Headline'), link()],
    { minRows: 1, maxRows: 8 },
  ),
])

export const UbCaptionHero = block('ubCaptionHero', 'Hero carousel with caption box', G.heroes, [
  arr('slides', 'Slides', 'slides', [img(), txt('heading', 'Title'), area('text', 'Text'), link()], { minRows: 1, maxRows: 12 }),
])

export const UbPageHeader = block('ubPageHeader', 'Page title + lead', G.heroes, [
  txt('heading', 'Title (H1) — empty = page title'),
  area('lead', 'Lead paragraph'),
  img('image', 'Banner image (optional, with a blue title band)'),
  txt('highlight', 'Underline this word of the title (banner only)'),
  { name: 'share', type: 'checkbox', label: 'Show "Share this" link', defaultValue: false },
])

/* ------------------------------------------------------------------ content */
export const UbRichText = block('ubRichText', 'Rich text', G.content, [
  heading('Heading (optional, H2)'),
  body(),
  select('width', 'Width', [
    ['normal', 'Normal'],
    ['narrow', 'Narrow'],
  ]),
  buttons(),
])

export const UbIntro = block('ubIntro', 'Intro with highlighted prompts', G.content, [
  heading('Heading'),
  arr('prompts', 'Highlighted prompts (left column)', 'prompts', [txt('text', 'Text', { required: true })], { maxRows: 8 }),
  area('text', 'Text (right column)'),
  txt('emphasis', 'Bold phrase inside the text (optional)'),
  buttons(),
])

export const UbButtonRow = block('ubButtonRow', 'Button row', G.content, [buttons('buttons', 'Buttons (1–3 per row, full width)')])

export const UbSectionBar = block('ubSectionBar', 'Section heading / bar / rule', G.content, [
  heading('Heading (empty = dotted rule only)'),
  area('text', 'Intro text'),
  select('style', 'Style', [
    ['plain', 'Blue heading'],
    ['bar', 'Navy bar'],
    ['centered', 'Centred heading with link'],
  ]),
  link('link', 'Link (centred style: underlined words inside the heading)'),
])

const statItem: Field[] = [
  {
    type: 'row',
    fields: [
      txt('prefix', 'Prefix (Top, #)', { admin: { width: '20%' } }),
      txt('value', 'Value', { required: true, admin: { width: '30%' } }),
      txt('suffix', 'Suffix (st, %, +)', { admin: { width: '20%' } }),
      txt('source', 'Source', { admin: { width: '30%' } }),
    ],
  },
  txt('label', 'Label'),
]
export const UbStats = block('ubStats', 'Stats band', G.content, [
  heading('Heading'),
  select('bg', 'Background', [
    ['net', 'Blue with network pattern'],
    ['navy', 'Navy'],
    ['photo', 'Photo'],
    ['white', 'White'],
  ]),
  img('image', 'Background photo (photo style)'),
  arr('items', 'Numbers', 'items', statItem, { minRows: 1, maxRows: 8 }),
  link('cta', 'Button'),
])

export const UB_ICONS = ['star', 'book', 'globe', 'people', 'flask', 'trophy', 'building', 'heart', 'chat', 'cap', 'map', 'bulb'] as const
export const UbIconGrid = block('ubIconGrid', 'Icon grid / carousel', G.content, [
  heading('Heading'),
  select('bg', 'Background', [
    ['blue', 'Blue'],
    ['navy', 'Navy'],
    ['white', 'White'],
  ]),
  { name: 'carousel', type: 'checkbox', label: 'Carousel (one row with arrows; text opens on "+")', defaultValue: false },
  arr(
    'items',
    'Items',
    'items',
    [
      {
        name: 'icon',
        type: 'select',
        label: 'Icon',
        options: withLucideOptions(UB_ICONS.map((v) => ({ label: v, value: v }))),
        admin: { ...ICON_PICKER },
      },
      txt('value', 'Number / title', { required: true }),
      txt('label', 'Label'),
      area('text', 'More text (carousel "+")'),
    ],
    { minRows: 1, maxRows: 12 },
  ),
  link('cta', 'Button'),
])

export const UbQuotes = block('ubQuotes', 'Faces & voices (quotes)', G.content, [
  heading('Heading'),
  arr('items', 'Quotes', 'items', [img('image', 'Portrait'), area('quote', 'Quote', { required: true }), txt('name', 'Name'), txt('role', 'Role')], { minRows: 1, maxRows: 8 }),
])

export const UbCtaBand = block('ubCtaBand', 'Call-to-action band (photo / video)', G.content, [
  heading('Headline'),
  area('text', 'Text'),
  img('image', 'Background image'),
  img('video', 'Background video (MP4/WebM, optional)'),
  buttons(),
])

export const UbFeatureStack = block('ubFeatureStack', 'Feature stack (big image + text + links)', G.content, [
  arr('rows', 'Rows', 'rows', [img(), txt('heading', 'Heading', { required: true }), txt('url', 'Heading link'), body('text', 'Text'), links('links', 'Links', 'lnks', 9)], { minRows: 1 }),
])

export const UbFigure = block('ubFigure', 'Image with caption', G.content, [img('image', 'Image', { required: true }), txt('caption', 'Caption'), txt('url', 'Link')])

export const UbVideo = block('ubVideo', 'Video / embed', G.content, [
  heading('Heading'),
  txt('embedUrl', 'Embed URL (YouTube / Vimeo / map …)'),
  img('file', 'Video file (instead of an embed)'),
  img('poster', 'Poster image'),
  txt('caption', 'Caption'),
  { name: 'height', type: 'number', label: 'Embed height (px, empty = 16:9)' },
])

export const UbNotice = block('ubNotice', 'Notice box', G.content, [
  heading('Heading'),
  body(),
  select('tone', 'Colour', [
    ['gold', 'Gold'],
    ['blue', 'Light blue'],
    ['red', 'Red'],
  ]),
])

export const UbFileList = block('ubFileList', 'Document list', G.content, [
  heading('Heading'),
  arr('files', 'Files', 'files', [txt('label', 'Label', { required: true }), img('file', 'File (upload)'), txt('url', 'or URL'), txt('size', 'Size label (e.g. 2.2 MB)')], { minRows: 1 }),
])

export const UbTable = block('ubTable', 'Table', G.content, [
  txt('caption', 'Caption'),
  txt('columns', 'Column headings (separate with |)', { required: true }),
  arr('rows', 'Rows', 'rows', [txt('cells', 'Cells (separate with |)', { required: true })], { minRows: 1 }),
])

/* ------------------------------------------------------------------ lists */
export const UbNewsCards = block('ubNewsCards', 'Story cards (3-up, colour stripe)', G.lists, [
  select('source', 'Source', [
    ['latest', 'Latest news'],
    ['manual', 'Manual cards'],
  ]),
  { name: 'limit', type: 'number', label: 'Number of stories (latest)', defaultValue: 3 },
  txt('category', 'Only this news category (latest)'),
  arr('items', 'Cards (manual)', 'items', [img(), txt('title', 'Title', { required: true }), txt('url', 'URL')], { maxRows: 6 }),
  link('more', 'Line below the cards (e.g. "See how our research improves lives")'),
])

export const UbNewsGrid = block('ubNewsGrid', 'News grid (feature + cards + pager)', G.lists, [
  heading('Heading (optional)'),
  { name: 'feature', type: 'number', label: 'Stories in the feature carousel (0 = none)', defaultValue: 3 },
  { name: 'pageSize', type: 'number', label: 'Cards per page', defaultValue: 8 },
  txt('category', 'Only this category'),
])

export const UbEvents = block('ubEvents', 'Events (featured + date list)', G.lists, [
  heading('Heading (optional)'),
  {
    type: 'row',
    fields: [
      { name: 'limit', type: 'number', label: 'Number of events', defaultValue: 4, admin: { width: '35%' } },
      select(
        'layout',
        'Layout',
        [
          ['auto', 'Featured + list (compact inside columns)'],
          ['compact', 'Compact sidebar / card list'],
        ],
        'auto',
        { admin: { width: '40%' } },
      ),
      { name: 'featureFirst', type: 'checkbox', label: 'Feature first event', defaultValue: true, admin: { width: '25%' } },
    ],
  },
  link('more', 'Button (e.g. "See more events")'),
  arr(
    'items',
    'Manual events (replace the live list)',
    'items',
    [txt('title', 'Title', { required: true }), txt('url', 'URL'), { name: 'date', type: 'date', label: 'Date' }, txt('time', 'Time'), txt('place', 'Place')],
    { maxRows: 8 },
  ),
])

export const UbCardRow = block('ubCardRow', 'Card row (image + title + text)', G.lists, [
  heading('Heading (optional)'),
  area('intro', 'Intro'),
  {
    type: 'row',
    fields: [
      select(
        'columns',
        'Cards per row',
        [
          ['3', '3'],
          ['4', '4'],
          ['5', '5'],
          ['6', '6'],
        ],
        '4',
        { admin: { width: '33%' } },
      ),
      select(
        'style',
        'Style',
        [
          ['cards', 'Image cards'],
          ['banner', 'Blue title bar + image + buttons'],
          ['text', 'Text only'],
        ],
        'cards',
        { admin: { width: '34%' } },
      ),
      select(
        'mediaFit',
        'Image framing',
        [
          ['cover', 'Crop to card tile'],
          ['framed', 'Framed poster / flyer (no crop)'],
        ],
        'cover',
        { admin: { width: '33%' } },
      ),
    ],
  },
  arr(
    'items',
    'Cards',
    'items',
    [img(), txt('title', 'Title', { required: true }), area('text', 'Text'), txt('url', 'URL'), txt('kicker', 'Small label above'), buttons('buttons', 'Buttons (banner style)', 'cbtns')],
    { minRows: 1 },
  ),
  link('more', 'Link below'),
])

export const UbPeople = block('ubPeople', 'People list (portrait rows)', G.lists, [
  arr(
    'groups',
    'Groups',
    'groups',
    [
      heading('Group heading'),
      arr('people', 'People', 'ppl', [img('image', 'Portrait'), txt('name', 'Name', { required: true }), txt('role', 'Title / role'), area('text', 'Short bio'), links('links', 'Links', 'plnks', 4)]),
    ],
    { minRows: 1 },
  ),
])

export const UbAzList = block('ubAzList', 'A–Z link list (with tabs)', G.lists, [
  arr('tabs', 'Tabs (one tab = no tab strip)', 'tabs', [txt('label', 'Tab label', { required: true }), links('links', 'Links (grouped by first letter automatically)', 'azl')], { minRows: 1, maxRows: 4 }),
])

export const UbLinkColumns = block('ubLinkColumns', 'Link list / directory', G.lists, [
  heading('Heading'),
  area('intro', 'Intro / kicker'),
  {
    type: 'row',
    fields: [
      select(
        'style',
        'Style',
        [
          ['chevrons', 'Chevron links'],
          ['rules', 'Ruled notice/document rows'],
          ['cards', 'Directory cards'],
        ],
        'chevrons',
        { admin: { width: '38%' } },
      ),
      select(
        'columns',
        'Columns',
        [
          ['1', '1'],
          ['2', '2'],
          ['3', '3'],
        ],
        '2',
        { admin: { width: '32%' } },
      ),
      { name: 'panel', type: 'checkbox', label: 'White panel card', defaultValue: false, admin: { width: '30%' } },
    ],
  },
  {
    type: 'row',
    fields: [
      { name: 'initialCount', type: 'number', label: 'Items shown on this page (0 = all)', defaultValue: 0, min: 0, max: 500, admin: { width: '34%' } },
      select(
        'viewMoreMode',
        '"View more" action',
        [
          ['link', 'Open footer link URL (another page)'],
          ['expand', 'Expand remaining items in place'],
        ],
        'link',
        { admin: { width: '36%' } },
      ),
      txt('viewMoreLabel', '"View more" button label', { defaultValue: 'View more', admin: { width: '30%' } }),
    ],
  },
  {
    type: 'row',
    fields: [
      { name: 'searchable', type: 'checkbox', label: 'Show live search/filter bar', defaultValue: false, admin: { width: '35%' } },
      txt('searchPlaceholder', 'Search placeholder', { defaultValue: 'Type to filter…', admin: { width: '65%', condition: (_: unknown, s: Record<string, unknown>) => Boolean(s?.searchable) } }),
    ],
  },
  arr('links', 'Links', 'lnks', [
    ...linkSubFields({ required: true }),
    {
      type: 'row',
      fields: [
        txt('date', 'Date badge (optional)', { admin: { width: '35%' } }),
        txt('tag', 'Category tag (optional)', { admin: { width: '40%' } }),
        { name: 'isNew', type: 'checkbox', label: 'New badge', defaultValue: false, admin: { width: '25%' } },
      ],
    },
  ]),
  link('more', 'Footer / "View more" link (optional)'),
])

/* ------------------------------------------------------------------ layout / interactive */
export const UbAccordion = block('ubAccordion', 'Accordion (red +)', G.layout, [
  heading('Heading'),
  arr('items', 'Items', 'items', [txt('title', 'Title', { required: true }), body(), { name: 'open', type: 'checkbox', label: 'Open by default' }], { minRows: 1 }),
])

export const UbContactForm = block('ubContactForm', 'Contact form', G.layout, [
  heading('Heading'),
  area('intro', 'Intro'),
  txt('selectLabel', 'Topic dropdown label', { defaultValue: 'Please select which best fits you' }),
  arr('topics', 'Topics', 'topics', [txt('label', 'Topic', { required: true })]),
  txt('action', 'Form action URL (empty = mailto)'),
  txt('email', 'Send to (mailto, when no action URL)'),
  txt('submitLabel', 'Button label', { defaultValue: 'Submit Form' }),
])

export const UbSearchResults = block('ubSearchResults', 'Search results', G.layout, [heading('Heading'), txt('param', 'Query parameter', { defaultValue: 'q' })])

/** Blocks allowed inside tabs (no nested tabs or columns). */
export const UB_L2: Block[] = [
  UbPageHeader,
  UbRichText,
  UbIntro,
  UbButtonRow,
  UbSectionBar,
  UbStats,
  UbIconGrid,
  UbQuotes,
  UbCtaBand,
  UbFeatureStack,
  UbFigure,
  UbVideo,
  UbNotice,
  UbFileList,
  UbTable,
  UbNewsCards,
  UbNewsGrid,
  UbEvents,
  UbCardRow,
  UbPeople,
  UbAzList,
  UbLinkColumns,
  UbAccordion,
  UbContactForm,
  UbSearchResults,
]

export const UbTabs = block('ubTabs', 'Tabs', G.layout, [
  heading('Heading'),
  {
    type: 'row',
    fields: [
      select(
        'style',
        'Style',
        [
          ['strip', 'Blue tab strip'],
          ['panel', 'White panel (dotted-arrow heading, tabs on the right)'],
        ],
        'strip',
        { admin: { width: '70%' } },
      ),
      { name: 'panel', type: 'checkbox', label: 'Card container around strip tabs', defaultValue: false, admin: { width: '30%' } },
    ],
  },
  arr(
    'items',
    'Tabs',
    'items',
    [
      txt('label', 'Tab label', { required: true }),
      img('image', 'Image (left of the text)'),
      body(),
      { name: 'blocks', type: 'blocks', label: 'Tab content blocks (cards, link lists, notices, etc.)', blocks: UB_L2 },
    ],
    { minRows: 1, maxRows: 8 },
  ),
])

/** Blocks allowed inside columns (no sliders, no nested columns; the page title header is fine). */
export const UB_L1: Block[] = [...UB_L2, UbTabs]

export const UbColumns = block('ubColumns', 'Sidebar layout (section nav + content + rail)', G.layout, [
  select(
    'layout',
    'Column proportions',
    [
      ['sidebar', 'Standard (main + 240px right rail)'],
      ['split', 'Balanced split (~58% main + ~42% aside panel)'],
    ],
    'sidebar',
  ),
  {
    name: 'nav',
    type: 'group',
    label: 'Left section navigation (grey box; empty = none)',
    fields: [txt('title', 'Section title'), txt('url', 'Section URL'), links('links', 'Pages', 'nav'), links('related', 'Related links', 'rel')],
  },
  { name: 'main', type: 'blocks', label: 'Main content', blocks: UB_L1 },
  { name: 'aside', type: 'blocks', label: 'Right rail (optional)', blocks: UB_L1 },
])

export const UB_BLOCKS: Block[] = [UbHeroSlider, UbCaptionHero, ...UB_L1, UbColumns]
