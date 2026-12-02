/**
 * Template 2 layout / container blocks: tabs with nested blocks (.c-tabs), two-column layouts
 * (.l-sidebar / .l-grid main + aside), info panels (.c-info-panel / .p-panel) and share buttons (.c-share).
 *
 * Nesting levels (Payload configs must not be recursive):
 *   page layout      → every block incl. heroes and oxColumns
 *   oxColumns.main / .aside, News/Events ox.layout → OX_L1 = OX_L2 + oxTabs
 *   oxTabs.items.blocks → OX_L2 = content + list + interactive blocks + oxPanel + oxShare (no tabs / columns)
 * Postgres: nested blocks reuse the root-level block tables (`<root>_blocks_<slug>` + `_path`), so no new long names.
 */
import type { Block, Field } from 'payload'
import { oxContentBlocks } from './content'
import { oxInteractiveBlocks } from './interactive'
import { oxListBlocks } from './lists'
import { oxEditor } from './richtext'
import {
  iconField,
  oxBlockFields,
  oxFiltersGroup,
  oxLinkGroup,
  oxMetaArray,
  oxShareArray,
  oxTagsArray,
  subTable,
} from './shared'

const G = 'Template 2 · Layout'

const hideOnField = (name = 'hideOn'): Field => ({
  name,
  type: 'select',
  label: 'Hide on',
  defaultValue: 'none',
  options: [
    { label: 'Always visible', value: 'none' },
    { label: 'Hide on mobile (.u-hide-sm-down)', value: 'mobile' },
    { label: 'Hide on tablet & mobile (.u-hide-md-down)', value: 'tablet' },
    { label: 'Hide on desktop (.u-hide-lg-up)', value: 'desktop' },
  ],
})

/** `.c-share` — "Share this story" + round social buttons. */
export const OxShare: Block = {
  slug: 'oxShare',
  interfaceName: 'OxShareBlock',
  labels: { singular: 'T2 · Share buttons', plural: 'T2 · Share buttons' },
  admin: { group: G },
  fields: oxBlockFields(
    [
      {
        type: 'row',
        fields: [
          { name: 'title', type: 'text', label: 'Title (h2.c-share__title)', defaultValue: 'Share this story', admin: { width: '60%' } },
          { name: 'rule', type: 'checkbox', label: 'Top rule (.c-share--rule)', defaultValue: true, admin: { width: '40%' } },
        ],
      },
      oxShareArray('items', 'Buttons'),
    ],
    { head: false },
  ),
}

/** `.c-info-panel` (sticky article / event aside) or `.p-panel` (white panel in asides). */
export const OxPanel: Block = {
  slug: 'oxPanel',
  interfaceName: 'OxPanelBlock',
  labels: { singular: 'T2 · Info panel (aside box)', plural: 'T2 · Info panels' },
  admin: { group: G },
  fields: oxBlockFields(
    [
      {
        type: 'row',
        fields: [
          {
            name: 'style',
            type: 'select',
            label: 'Panel style',
            defaultValue: 'panel',
            admin: { width: '50%' },
            options: [
              { label: 'Info panel (.c-info-panel — article / event aside)', value: 'info' },
              { label: 'White panel (.p-panel)', value: 'panel' },
              { label: 'White panel with top rule (.p-panel.p-panel--rule)', value: 'panelRule' },
            ],
          },
          { name: 'sticky', type: 'checkbox', label: 'Sticky on desktop (.c-info-panel--sticky / .p-sticky)', defaultValue: false, admin: { width: '50%' } },
        ],
      },
      { name: 'title', type: 'text', label: 'Title (h2.c-info-panel__title / h2.p-panel__title; optional)' },
      {
        name: 'facts',
        type: 'array',
        label: 'Facts (info: dl.c-info-panel__facts with icons; panels: dl.p-dl)',
        admin: { initCollapsed: true },
        fields: [
          {
            type: 'row',
            fields: [
              iconField('icon', 'Icon (info panel only)', undefined, undefined, '20%'),
              { name: 'label', type: 'text', required: true, label: 'Label (dt)', admin: { width: '25%' } },
              { name: 'value', type: 'text', required: true, label: 'Value (dd)', admin: { width: '35%' } },
              { name: 'datetime', type: 'text', label: 'datetime (→ <time>)', admin: { width: '20%' } },
            ],
          },
        ],
      },
      {
        type: 'row',
        fields: [
          {
            name: 'buttonStyle',
            type: 'select',
            label: 'Button style',
            defaultValue: 'block',
            admin: { width: '50%' },
            options: [
              { label: 'Primary full-width split (.c-btn--primary.c-btn--block.c-btn--split)', value: 'block' },
              { label: 'Secondary (.c-btn--secondary)', value: 'secondary' },
            ],
          },
          {
            name: 'buttonPosition',
            type: 'select',
            label: 'Button position',
            defaultValue: 'afterFacts',
            admin: { width: '50%' },
            options: [
              { label: 'After title / facts', value: 'afterFacts' },
              { label: 'At the end of the panel', value: 'end' },
            ],
          },
        ],
      },
      oxLinkGroup('button', 'Button (chevron-right)'),
      {
        name: 'sections',
        type: 'array',
        label: 'Sections (div > heading + list)',
        dbName: subTable('secs'),
        admin: { initCollapsed: true },
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'heading', type: 'text', label: 'Heading (.c-info-panel__heading; optional)', admin: { width: '50%' } },
              { name: 'level', type: 'select', label: 'Heading level', defaultValue: 'h2', admin: { width: '20%' }, options: ['h2', 'h3'].map((v) => ({ label: v, value: v })) },
              { ...hideOnField('hideOn'), admin: { width: '30%' } } as Field,
            ],
          },
          oxMetaArray('meta', 'Meta rows (ul.c-meta: user / mail / phone / map-pin)'),
          {
            name: 'linksStyle',
            type: 'select',
            label: 'Links style',
            defaultValue: 'rules',
            options: [
              { label: 'Ruled rows with trailing icon (.c-link-list--rules)', value: 'rules' },
              { label: 'Text links with icon (.c-link-list > a.c-text-link)', value: 'textLinks' },
            ],
          },
          {
            name: 'links',
            type: 'array',
            label: 'Links',
            admin: { initCollapsed: true },
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'label', type: 'text', required: true, admin: { width: '35%' } },
                  { name: 'url', type: 'text', required: true, admin: { width: '30%' } },
                  iconField('icon', 'Icon', 'chevron-right', undefined, '15%'),
                  { name: 'newTab', type: 'checkbox', label: 'New tab', defaultValue: false, admin: { width: '10%' } },
                  { name: 'download', type: 'checkbox', label: 'Download', defaultValue: false, admin: { width: '10%' } },
                ],
              },
            ],
          },
          oxTagsArray('tags', 'Tags (ul.c-tags)'),
          oxShareArray('share', 'Share buttons (ul.c-share__list)'),
        ],
      },
    ],
    { head: false },
  ),
}

/** Blocks allowed inside a tab panel (no tabs / columns → no recursion). */
export const OX_L2: Block[] = [...oxContentBlocks, ...oxListBlocks, ...oxInteractiveBlocks, OxPanel, OxShare]

/** Tabbed panels (`.c-tabs`). Each panel = optional prose + any nested blocks. */
export const OxTabs: Block = {
  slug: 'oxTabs',
  interfaceName: 'OxTabsBlock',
  labels: { singular: 'T2 · Tabs', plural: 'T2 · Tabs' },
  admin: { group: G },
  fields: oxBlockFields([
    {
      type: 'row',
      fields: [
        {
          name: 'ariaLabel',
          type: 'text',
          label: 'Tabs aria-label',
          defaultValue: 'Tab navigation',
          admin: { width: '70%', description: 'Read by screen readers when navigating the tablist.' },
        },
        {
          name: 'panel',
          type: 'checkbox',
          label: 'Frame in white card panel (.p-panel)',
          defaultValue: false,
          admin: { width: '30%' },
        },
      ],
    },
    { ...oxFiltersGroup(), label: 'Filters bar above the tabs (.c-filters)' },
    {
      name: 'items',
      type: 'array',
      label: 'Tabs',
      required: true,
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, label: 'Tab button label', admin: { width: '50%' } },
            iconField('icon', 'Tab icon (optional)', undefined, undefined, '50%') as Field,
          ],
        },
        {
          name: 'content',
          type: 'richText',
          editor: oxEditor,
          label: 'Panel prose (.c-tabs__panel > .c-prose; optional)',
        },
        {
          name: 'blocks',
          type: 'blocks',
          label: 'Panel blocks (rendered after the prose, unwrapped — no section bands)',
          blocks: OX_L2,
        },
      ],
    },
  ]),
}

/** Blocks allowed in a column / News & Events body (one nesting level). */
export const OX_L1: Block[] = [...OX_L2, OxTabs]

/** Two-column layouts: `.l-sidebar` (nav + content) and `.l-grid` main + aside variants. */
export const OxColumns: Block = {
  slug: 'oxColumns',
  interfaceName: 'OxColumnsBlock',
  labels: { singular: 'T2 · Columns (main + aside)', plural: 'T2 · Columns' },
  admin: { group: G },
  fields: oxBlockFields([
    {
      type: 'row',
      fields: [
        {
          name: 'layout',
          type: 'select',
          label: 'Layout',
          defaultValue: 'sidebar',
          admin: { width: '50%' },
          options: [
            { label: 'Sidebar left — aside 3fr + main 8fr (.l-sidebar)', value: 'sidebar' },
            { label: 'Sidebar right (.l-sidebar.l-sidebar--right)', value: 'sidebarRight' },
            { label: 'Article — main .lg-col-7 + aside .lg-col-4.lg-col-start-9 (.l-grid--gap-lg)', value: 'article' },
            { label: 'Wide — main .lg-col-8 + aside .lg-col-4.l-stack--lg (.l-grid--gap-lg.l-grid--row-gap-xl)', value: 'wide' },
            { label: 'Split — main .lg-col-7 + aside .lg-col-5.l-stack--lg', value: 'split' },
          ],
        },
        {
          name: 'mainTag',
          type: 'select',
          label: 'Main column element',
          defaultValue: 'div',
          admin: { width: '25%' },
          options: [
            { label: '<div>', value: 'div' },
            { label: '<article>', value: 'article' },
          ],
        },
        { name: 'asideFirst', type: 'checkbox', label: 'Aside first on mobile (.c-info-aside--first)', defaultValue: false, admin: { width: '25%' } },
      ],
    },
    { name: 'asideLabel', type: 'text', label: 'Aside aria-label (e.g. "Section navigation")' },
    { name: 'main', type: 'blocks', label: 'Main column blocks', blocks: OX_L1 },
    { name: 'aside', type: 'blocks', label: 'Aside blocks', blocks: OX_L1 },
  ]),
}

export const oxLayoutBlocks: Block[] = [OxColumns, OxTabs, OxPanel, OxShare]
