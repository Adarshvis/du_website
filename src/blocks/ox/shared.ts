/**
 * Template 2 (proto-ox, "Oxford-style") — shared field factories.
 *
 * Every Template-2 block, global and collection field is built from these helpers so the data
 * shapes stay identical everywhere (docs/ox-template/CONTRACT.md §2 documents each one).
 * Images always upload to the dedicated `ox-media` collection.
 *
 * Postgres note: Payload names tables/enums after the field path (max 63 chars), so names here
 * are deliberately short (`sec`, `head`, `pager`, …).
 */
import type { ArrayField, Field, GroupField, SelectField } from 'payload'
import { COLOR_PICKER, colorField } from '../../globals/fields'
import { ICON_PICKER, withLucideOptions, type LucideOptionValue } from '../../lib/lucideIcons'

export const OX_MEDIA = 'ox-media' as const

/**
 * Postgres table name for a nested array: `<parent table>_<suffix>`. A plain string `dbName` is used by
 * Payload as the WHOLE table name, which collides when a block is used in several collections
 * (ox-pages, news, events) or when two arrays share a short name — always use this helper instead.
 */
export const subTable = (suffix: string) => ({ tableName }: { tableName?: string }) => `${tableName}_${suffix}`

/** Every symbol in proto-ox/components/shared/icons.html (`<use href="#i-NAME">`). */
export const OX_ICONS = [
  'chevron-right',
  'chevron-left',
  'chevron-down',
  'chevron-up',
  'chevron-circle-right',
  'chevron-circle-down',
  'arrow-right',
  'arrow-up',
  'search',
  'menu',
  'close',
  'plus',
  'minus',
  'check',
  'external',
  'calendar',
  'clock',
  'map-pin',
  'user',
  'mail',
  'phone',
  'download',
  'document',
  'filter',
  'play',
  'pause',
  'quote',
  'info',
  'alert',
  'globe',
  'youtube',
  'x',
  'facebook',
  'linkedin',
  'instagram',
  'tiktok',
  'rss',
  'podcast',
] as const
export type OxIcon = (typeof OX_ICONS)[number] | LucideOptionValue

/** Upload to the Template-2 media library. */
export const oxImage = (name: string, label: string, extra: Record<string, unknown> = {}): Field =>
  ({ name, type: 'upload', relationTo: OX_MEDIA, label, ...extra } as unknown as Field)

/** Hex color field with validation. */
export const oxColorField = (name: string, label: string, width?: string): Field =>
  ({
    name,
    type: 'text',
    label,
    admin: {
      description: 'Pick a colour or paste a hex value. Leave empty for default.',
      ...(width ? { width } : {}),
      ...COLOR_PICKER,
    },
    validate: (v: unknown) =>
      !v || (typeof v === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(v))
        ? true
        : 'Must be a hex color like #002147 or #0af',
  } as Field)

/** Icon picker (proto-ox + Lucide icons). Empty = no icon / component default. */
export const iconField = (
  name = 'icon',
  label = 'Icon',
  defaultValue?: OxIcon,
  description?: string,
  width?: string,
): SelectField => ({
  name,
  type: 'select',
  label,
  defaultValue,
  options: withLucideOptions(OX_ICONS.map((v) => ({ label: v, value: v }))),
  admin: {
    description: description ?? 'Icon from the Template 2 or Lucide icon set (leave empty for none / the component default).',
    ...(width ? { width } : {}),
    ...ICON_PICKER,
  },
})

/** label + url + newTab (+ optional icon). All optional: the renderer skips links without url. */
export const linkSubFields = (opts: { icon?: OxIcon | false; required?: boolean } = {}): Field[] => {
  const f: Field[] = [
    { name: 'label', type: 'text', label: 'Label', required: opts.required },
    { name: 'url', type: 'text', label: 'URL', required: opts.required, admin: { description: 'Internal path (/news) or full URL.' } },
    { name: 'newTab', type: 'checkbox', label: 'Open in new tab', defaultValue: false },
  ]
  if (opts.icon !== false && opts.icon !== undefined) f.push(iconField('icon', 'Icon', opts.icon))
  return f
}

/** A single optional link stored as a group (`<name>.label/url/newTab[/icon]`). */
export const oxLinkGroup = (name: string, label: string, icon?: OxIcon, description?: string): GroupField => ({
  name,
  type: 'group',
  label,
  interfaceName: icon ? 'OxIconLink' : 'OxLink',
  admin: { description },
  fields: linkSubFields({ icon: icon ?? false }),
})

/** Array of links: label/url/newTab (+icon). */
export const oxLinksArray = (
  name: string,
  label: string,
  opts: { icon?: OxIcon; dbName?: string; description?: string; maxRows?: number } = {},
): ArrayField => ({
  name,
  type: 'array',
  label,
  dbName: opts.dbName ? subTable(opts.dbName) : undefined,
  maxRows: opts.maxRows,
  admin: { description: opts.description, initCollapsed: true },
  fields: linkSubFields({ icon: opts.icon ?? false, required: true }),
})

/** `.c-btn-group` — buttons with primary/secondary style + trailing icon. */
export const oxButtonsArray = (name = 'buttons', label = 'Buttons', dbName?: string): ArrayField => ({
  name,
  type: 'array',
  label,
  dbName: dbName ? subTable(dbName) : undefined,
  interfaceName: 'OxButtons',
  admin: { initCollapsed: true },
  fields: [
    ...linkSubFields({ required: true }),
    {
      name: 'style',
      type: 'select',
      label: 'Style',
      defaultValue: 'primary',
      options: [
        { label: 'Primary (filled) — .c-btn--primary', value: 'primary' },
        { label: 'Secondary (outline) — .c-btn--secondary', value: 'secondary' },
      ],
    },
    iconField('icon', 'Icon (after label)', 'chevron-right'),
  ],
})

/** `dl.c-badge` items: visually hidden <dt> label + <dd> value (date → <time datetime>). */
export const oxBadgesArray = (name = 'badges', label = 'Badge items (yellow date/meta badge)'): ArrayField => ({
  name,
  type: 'array',
  label,
  interfaceName: 'OxBadges',
  admin: {
    initCollapsed: true,
    description: 'Each item renders as one "|"-separated part of dl.c-badge, e.g. Published → 04 November 2026, Reading time → 6 minutes.',
  },
  fields: [
    { type: 'row', fields: [
      { name: 'label', type: 'text', label: 'Label (screen-reader <dt>)', admin: { width: '33%' } },
      { name: 'value', type: 'text', label: 'Value (<dd>)', admin: { width: '33%', description: 'Leave empty to format the date below.' } },
      { name: 'date', type: 'date', label: 'Date (→ <time datetime>)', admin: { width: '33%', date: { pickerAppearance: 'dayOnly' } } },
    ] },
  ],
})

/** `ul.c-tags > li > .c-tag` (span when no url, a when url). */
export const oxTagsArray = (name = 'tags', label = 'Tags', dbName?: string): ArrayField => ({
  name,
  type: 'array',
  label,
  dbName: dbName ? subTable(dbName) : undefined,
  interfaceName: 'OxTags',
  admin: { initCollapsed: true },
  fields: [
    { type: 'row', fields: [
      { name: 'label', type: 'text', required: true, admin: { width: '50%' } },
      { name: 'url', type: 'text', label: 'URL (optional → linked tag)', admin: { width: '50%' } },
    ] },
  ],
})

/** `ul.c-meta` / `ul.c-profile__contact` rows: icon + text (+ optional link, + optional datetime). */
export const oxMetaArray = (name = 'meta', label = 'Meta rows (icon + text)', dbName?: string): ArrayField => ({
  name,
  type: 'array',
  label,
  dbName: dbName ? subTable(dbName) : undefined,
  interfaceName: 'OxMetaRows',
  admin: { initCollapsed: true },
  fields: [
    { type: 'row', fields: [
      iconField('icon', 'Icon', 'calendar', undefined, '25%'),
      { name: 'text', type: 'text', required: true, label: 'Text', admin: { width: '45%' } },
      { name: 'url', type: 'text', label: 'Link (mailto:, tel:, URL)', admin: { width: '30%' } },
    ] },
    { type: 'row', fields: [
      { name: 'datetime', type: 'text', label: 'Machine datetime (optional, e.g. 2026-11-12T18:00 → <time>)', admin: { width: '50%' } },
      { name: 'label', type: 'text', label: 'Screen-reader prefix (span.u-sr-only, e.g. "Duration: ")', admin: { width: '50%' } },
    ] },
  ],
})

/** Share / social buttons (`ul.c-share__list > a.c-btn.c-btn--primary.c-btn--social`). */
export const oxShareArray = (name = 'share', label = 'Share buttons (.c-share__list)', dbName?: string): ArrayField => ({
  name,
  type: 'array',
  label,
  dbName: dbName ? subTable(dbName) : undefined,
  interfaceName: 'OxShareLinks',
  admin: { initCollapsed: true, description: 'Round social buttons. Icon = platform; label = aria-label (e.g. "Share on X").' },
  fields: [
    { type: 'row', fields: [
      iconField('icon', 'Icon', 'x', undefined, '25%'),
      { name: 'label', type: 'text', required: true, label: 'aria-label', admin: { width: '35%' } },
      { name: 'url', type: 'text', required: true, label: 'URL (mailto:?subject=… for email)', admin: { width: '40%' } },
    ] },
  ],
})

/* ---------------------------------------------------------------------------------------------
 * Section appearance (`sec`) — shared by EVERY Template-2 block.
 * ------------------------------------------------------------------------------------------- */
export const oxSectionGroup = (): GroupField => ({
  name: 'sec',
  type: 'group',
  label: 'Section appearance',
  interfaceName: 'OxSection',
  admin: {
    description:
      'Band/background, theme and spacing of the <section class="l-section"> wrapper. When this block is nested (inside tabs, a sidebar layout or a panel) only anchor, reveal and visibility apply.',
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'band',
          type: 'select',
          label: 'Band / background',
          defaultValue: 'page',
          admin: { width: '50%' },
          options: [
            { label: 'Page grey (default, #f2f0f0)', value: 'page' },
            { label: 'White (.s-white)', value: 'white' },
            { label: 'Sky surface (.s-surface, light)', value: 'sky' },
            { label: 'Dark navy (.s-surface data-theme=dark)', value: 'navy' },
            { label: 'Custom colours…', value: 'custom' },
          ],
        },
        {
          name: 'theme',
          type: 'select',
          label: 'Text theme',
          defaultValue: 'auto',
          admin: { width: '50%', description: 'Auto = dark on navy, light otherwise.' },
          options: [
            { label: 'Auto (from band)', value: 'auto' },
            { label: 'Light (data-theme="light")', value: 'light' },
            { label: 'Dark (data-theme="dark")', value: 'dark' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { ...colorField('bg', 'Custom background', (_: any, s: any) => s?.band === 'custom'), admin: { width: '33%', condition: (_: any, s: any) => s?.band === 'custom', description: 'Hex, e.g. #002147.' } } as Field,
        { ...colorField('text', 'Custom text colour', (_: any, s: any) => s?.band === 'custom'), admin: { width: '33%', condition: (_: any, s: any) => s?.band === 'custom', description: 'Hex; sets --text and --text-strong.' } } as Field,
        { ...colorField('heading', 'Custom heading colour', (_: any, s: any) => s?.band === 'custom'), admin: { width: '33%', condition: (_: any, s: any) => s?.band === 'custom', description: 'Hex; sets --heading.' } } as Field,
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'padding',
          type: 'select',
          label: 'Vertical padding',
          defaultValue: 'md',
          admin: { width: '33%' },
          options: [
            { label: 'None', value: 'none' },
            { label: 'Small (.l-section--tight)', value: 'sm' },
            { label: 'Medium (default .l-section)', value: 'md' },
            { label: 'Large', value: 'lg' },
          ],
        },
        { name: 'flushTop', type: 'checkbox', label: 'Flush top (.l-section--flush-top)', defaultValue: false, admin: { width: '33%', description: 'Removes top padding so this block continues the previous section.' } },
        {
          name: 'hideOn',
          type: 'select',
          label: 'Hide on',
          defaultValue: 'none',
          admin: { width: '33%' },
          options: [
            { label: 'Always visible', value: 'none' },
            { label: 'Hide on mobile (<768px, .u-hide-sm-down)', value: 'mobile' },
            { label: 'Hide on tablet & mobile (<1024px, .u-hide-md-down)', value: 'tablet' },
            { label: 'Hide on desktop (≥1024px, .u-hide-lg-up)', value: 'desktop' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'anchor', type: 'text', label: 'Anchor id', admin: { width: '50%', description: 'Optional id for in-page links (e.g. "news-all" → #news-all). Letters, digits and dashes.' }, validate: (v: unknown) => !v || (typeof v === 'string' && /^[A-Za-z][\w-]*$/.test(v)) ? true : 'Start with a letter; use letters, digits, - or _' },
        { name: 'reveal', type: 'checkbox', label: 'Scroll-reveal animation (data-reveal)', defaultValue: true, admin: { width: '50%' } },
      ],
    },
  ],
})

/** Section head (`.c-section-head`): h2 title, optional intro, optional secondary button. */
export const oxSectionHeadGroup = (): GroupField => ({
  name: 'head',
  type: 'group',
  label: 'Section heading',
  interfaceName: 'OxSectionHead',
  admin: { description: 'Optional .c-section-head above the block content. Leave the title empty for none.' },
  fields: [
    { name: 'title', type: 'text', label: 'Heading (h2.c-section-head__title)' },
    { name: 'intro', type: 'textarea', label: 'Intro (.c-section-head__intro)' },
    {
      type: 'row',
      fields: [
        { name: 'srOnly', type: 'checkbox', label: 'Visually hidden heading (.u-sr-only)', defaultValue: false, admin: { width: '50%', description: 'Keeps the heading for screen readers only (proto card bands without a visible head).' } },
        { name: 'stretch', type: 'checkbox', label: 'Full-width button on mobile (.c-section-head--stretch)', defaultValue: false, admin: { width: '50%' } },
      ],
    },
    oxLinkGroup('link', 'Button (secondary, chevron-right)'),
  ],
})

/** Standard block field layout: Content tab + Section heading tab (optional) + Appearance tab. */
export const oxBlockFields = (content: Field[], opts: { head?: boolean } = {}): Field[] => [
  {
    type: 'tabs',
    tabs: [
      { label: 'Content', fields: content },
      ...(opts.head === false ? [] : [{ label: 'Section heading', fields: [oxSectionHeadGroup()] }]),
      { label: 'Appearance', fields: [oxSectionGroup()] },
    ],
  },
]

/* ---------------------------------------------------------------------------------------------
 * Listing UI: filters bar (`.c-filters`) and pagination (`.c-pagination`).
 * ------------------------------------------------------------------------------------------- */
export const oxFiltersGroup = (): GroupField => ({
  name: 'filters',
  type: 'group',
  label: 'Filters bar (.c-filters)',
  interfaceName: 'OxFilters',
  admin: { description: 'Keyword search + checkbox drop-downs + sort select + active-filter chips. Submits as GET to the current page.' },
  fields: [
    { name: 'enabled', type: 'checkbox', label: 'Show filters bar', defaultValue: false },
    {
      type: 'collapsible',
      label: 'Filter settings',
      admin: { condition: (_: any, s: any) => Boolean(s?.enabled), initCollapsed: false },
      fields: [
        { name: 'ariaLabel', type: 'text', label: 'Form aria-label', defaultValue: 'Filter results' },
        {
          type: 'row',
          fields: [
            { name: 'keywordParam', type: 'text', label: 'Keyword query param', defaultValue: 'q', admin: { width: '25%' } },
            { name: 'keywordLabel', type: 'text', label: 'Keyword input label (sr-only)', defaultValue: 'Search by keyword', admin: { width: '25%' } },
            { name: 'keywordPlaceholder', type: 'text', label: 'Keyword placeholder', defaultValue: 'Search by keyword', admin: { width: '25%' } },
            { name: 'submitLabel', type: 'text', label: 'Search button label', defaultValue: 'Search', admin: { width: '25%' } },
          ],
        },
        {
          name: 'dropdowns',
          type: 'array',
          label: 'Drop-downs (.c-dropdown)',
          dbName: subTable('dd'),
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', type: 'text', required: true, label: 'Trigger label', admin: { width: '33%' } },
                { name: 'legend', type: 'text', label: 'Fieldset legend (sr-only; empty = trigger label)', admin: { width: '33%' } },
                { name: 'param', type: 'text', required: true, label: 'Query param (checkbox name)', admin: { width: '34%', description: 'News: "tag" or "type"; Events: "type", "date" or "audience"; any name for static lists.' } },
              ],
            },
            {
              name: 'options',
              type: 'array',
              label: 'Options (checkboxes)',
              dbName: subTable('opts'),
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, admin: { width: '45%' } },
                    { name: 'value', type: 'text', required: true, admin: { width: '35%' } },
                    { name: 'checked', type: 'checkbox', label: 'Checked by default', defaultValue: false, admin: { width: '20%' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'sortParam', type: 'text', label: 'Sort query param', defaultValue: 'sort', admin: { width: '50%' } },
            { name: 'sortLabel', type: 'text', label: 'Sort label (sr-only)', defaultValue: 'Sort by', admin: { width: '50%' } },
          ],
        },
        {
          name: 'sortOptions',
          type: 'array',
          label: 'Sort options (empty = no sort select)',
          dbName: subTable('sort_opts'),
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', type: 'text', required: true, admin: { width: '50%' } },
                { name: 'value', type: 'text', required: true, admin: { width: '50%', description: 'Live lists understand: newest, oldest, az, soonest.' } },
              ],
            },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'countText', type: 'text', label: 'Result count text', defaultValue: '{count} results', admin: { width: '50%', description: '{count} is replaced with the number of results (.c-filters__count).' } },
            { name: 'clearLabel', type: 'text', label: '"Clear all" label', defaultValue: 'Clear all', admin: { width: '50%' } },
          ],
        },
      ],
    },
  ],
})

export const oxPagerGroup = (defaultSize = 12): GroupField => ({
  name: 'pager',
  type: 'group',
  label: 'Pagination (.c-pagination)',
  interfaceName: 'OxPager',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'enabled', type: 'checkbox', label: 'Show pagination', defaultValue: false, admin: { width: '33%' } },
        { name: 'pageSize', type: 'number', label: 'Items per page', defaultValue: defaultSize, min: 1, max: 100, admin: { width: '33%' } },
        { name: 'param', type: 'text', label: 'Page query param', defaultValue: 'page', admin: { width: '33%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'ariaLabel', type: 'text', label: 'Nav aria-label', defaultValue: 'Pagination', admin: { width: '25%' } },
        { name: 'prevLabel', type: 'text', label: 'Previous label', defaultValue: 'Previous', admin: { width: '25%' } },
        { name: 'nextLabel', type: 'text', label: 'Next label', defaultValue: 'Next', admin: { width: '25%' } },
        { name: 'summary', type: 'text', label: 'Summary text', defaultValue: 'Showing {from}–{to} of {total} results', admin: { width: '25%', description: 'Tokens: {from} {to} {total}. Empty = no summary.' } },
      ],
    },
  ],
})

/** Card-grid columns / layout options used by several list blocks. */
export const columnsField = (def: '2' | '3' | '4' = '4'): SelectField => ({
  name: 'columns',
  type: 'select',
  label: 'Columns',
  defaultValue: def,
  options: [
    { label: '4 (.c-card-grid / --4)', value: '4' },
    { label: '3 (.c-card-grid--3)', value: '3' },
    { label: '2 (.c-card-grid--2)', value: '2' },
  ],
})
