/**
 * Template 5 (du) — block definitions for the DU redesign home page and interior pages.
 *
 * Each block below maps 1:1 to a section of the signed-off mock-up (docs/du-redesign/mockup/) and is
 * rendered by a component in src/components/du/blocks/*. Field names are short because Postgres names
 * tables after the field path; nested arrays set a short dbName through `subTable` (see shared.ts).
 */
import type { Block, SelectField } from 'payload'
import { DU_MEDIA, duBlockFields, duColorField, duImage, duLinkGroup, duLinksArray, subTable } from './shared'
import { ICON_PICKER, withLucideOptions, type LucideOptionValue } from '../../lib/lucideIcons'

/** Inline-SVG + Lucide icon names available to du blocks (rendered by src/components/du/DuIcons.tsx). */
export const DU_ICONS = [
  'arrow-right', 'chevron-right', 'chevron-down', 'search', 'calendar', 'clock', 'map-pin',
  'play', 'pause', 'menu', 'close', 'home', 'layers', 'columns', 'books', 'credit', 'clip',
  'book', 'graduation', 'document', 'user', 'users', 'mail', 'phone', 'external', 'globe',
  'award', 'star', 'check', 'building', 'briefcase', 'flask', 'heart', 'facebook', 'x',
  'instagram', 'youtube', 'linkedin',
] as const
export type DuIconName = (typeof DU_ICONS)[number] | LucideOptionValue

const iconField = (name = 'icon', label = 'Icon', defaultValue?: DuIconName): SelectField => ({
  name,
  type: 'select',
  label,
  defaultValue,
  options: withLucideOptions(DU_ICONS.map((v) => ({ label: v, value: v }))),
  admin: { description: 'Icon from the DU or Lucide icon set (leave empty for none).', ...ICON_PICKER },
})

/* ---- 1. Hero carousel + quick-access tasks -------------------------------------------------- */
export const DuHero: Block = {
  slug: 'duHero',
  labels: { singular: 'Hero carousel', plural: 'Hero carousels' },
  interfaceName: 'DuHeroBlock',
  fields: duBlockFields(
    [
      { name: 'srTitle', type: 'text', label: 'Screen-reader H1 override (optional)' },
      {
        name: 'slides',
        type: 'array',
        label: 'Slides (highlights)',
        dbName: subTable('slides'),
        minRows: 1,
        admin: { initCollapsed: true, description: 'Each slide is one highlight. The first loads eagerly.' },
        fields: [
          duImage('image', 'Slide image or video', { admin: { description: 'An image, or an MP4/WebM video (plays muted; the slide moves on when the video ends).' } }),
          {
            type: 'row',
            fields: [
              { name: 'chip', type: 'text', label: 'Chip / date badge (e.g. "Admissions 2026")', admin: { width: '65%' } },
              {
                name: 'chipTone',
                type: 'select',
                label: 'Chip style',
                defaultValue: 'gold',
                admin: { width: '35%' },
                options: [
                  { label: 'Gold badge (.chip)', value: 'gold' },
                  { label: 'Ghost badge (.chip--ghost)', value: 'ghost' },
                ],
              },
            ],
          },
          { name: 'title', type: 'text', label: 'Headline', required: true },
          { name: 'summary', type: 'textarea', label: 'Summary' },
          duLinkGroup('button', 'Button'),
        ],
      },
      {
        name: 'tasks',
        type: 'array',
        label: 'Quick-access tasks (overlapping card)',
        dbName: subTable('tasks'),
        maxRows: 6,
        admin: { initCollapsed: true, description: 'Up to 6 top tasks shown in the white card over the foot of the hero.' },
        fields: [
          iconField('icon', 'Icon', 'arrow-right'),
          { name: 'title', type: 'text', label: 'Title', required: true },
          { name: 'sub', type: 'text', label: 'Subtitle' },
          { name: 'url', type: 'text', label: 'URL', required: true },
        ],
      },
    ],
    { head: false },
  ),
}

/* ---- 2. "Find" card: course / site search + top tasks ------------------------------------- */
export const DuFind: Block = {
  slug: 'duFind',
  labels: { singular: 'Find / search card', plural: 'Find / search cards' },
  interfaceName: 'DuFindBlock',
  fields: duBlockFields(
    [
      { name: 'kicker', type: 'text', label: 'Kicker', defaultValue: 'Start your DU journey' },
      { name: 'heading', type: 'text', label: 'Heading', required: true, defaultValue: 'What can we help you find?' },
      {
        type: 'row',
        fields: [
          { name: 'placeholder', type: 'text', label: 'Search placeholder', defaultValue: 'Search courses, colleges, notices…', admin: { width: '40%' } },
          { name: 'buttonLabel', type: 'text', label: 'Submit button label', defaultValue: 'Search', admin: { width: '25%' } },
          { name: 'action', type: 'text', label: 'Search form action (URL)', defaultValue: '/search', admin: { width: '35%' } },
        ],
      },
      {
        type: 'row',
        fields: [
          { name: 'coursesLabel', type: 'text', label: '"Courses" option label', defaultValue: 'Courses', admin: { width: '50%' } },
          { name: 'websiteLabel', type: 'text', label: '"Whole website" option label', defaultValue: 'Whole website', admin: { width: '50%' } },
        ],
      },
      { name: 'popularLabel', type: 'text', label: 'Popular links label', defaultValue: 'Popular' },
      duLinksArray('chips', 'Popular links (chips)', { dbName: 'chips', description: 'Shown as a "Popular" row under the search.' }),
      {
        name: 'sideLinks',
        type: 'array',
        label: 'Side task list (right column)',
        dbName: subTable('sl'),
        admin: { initCollapsed: true },
        fields: [
          iconField('icon', 'Icon', 'arrow-right'),
          { name: 'title', type: 'text', label: 'Title', required: true },
          { name: 'sub', type: 'text', label: 'Subtitle' },
          { name: 'url', type: 'text', label: 'URL', required: true },
        ],
      },
    ],
    { head: false },
  ),
}

/* ---- 3. Notices (tabs) + Latest events (side column) -------------------------------------- */
export const DuNotices: Block = {
  slug: 'duNotices',
  labels: { singular: 'Notices + events', plural: 'Notices + events' },
  interfaceName: 'DuNoticesBlock',
  fields: duBlockFields([
    {
      name: 'tabs',
      type: 'array',
      label: 'Notice tabs',
      dbName: subTable('tabs'),
      minRows: 1,
      admin: { initCollapsed: true, description: 'Used only while Template 5 → Notices is empty. Once notices are published there, the tabs (Latest first, then each category) and the events box fill themselves from that list.' },
      fields: [
        { name: 'label', type: 'text', label: 'Tab label', required: true },
        {
          name: 'notices',
          type: 'array',
          label: 'Notices',
          dbName: subTable('ntc'),
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'day', type: 'text', label: 'Day', admin: { width: '20%' } },
                { name: 'month', type: 'text', label: 'Month', admin: { width: '20%' } },
                { name: 'title', type: 'text', label: 'Title', required: true, admin: { width: '45%' } },
                { name: 'isNew', type: 'checkbox', label: 'New', admin: { width: '15%' } },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'url', type: 'text', label: 'URL', admin: { width: '70%' } },
                { name: 'tag', type: 'text', label: 'Tag (optional)', admin: { width: '30%' } },
              ],
            },
          ],
        },
        duLinkGroup('viewAll', 'Footer "View all" link (optional)'),
      ],
    },
    { name: 'eventsTitle', type: 'text', label: 'Events column title', defaultValue: 'Latest events' },
    {
      name: 'events',
      type: 'array',
      label: 'Events (side column)',
      dbName: subTable('ev'),
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'day', type: 'text', label: 'Day', admin: { width: '20%' } },
            { name: 'month', type: 'text', label: 'Month', admin: { width: '20%' } },
            { name: 'title', type: 'text', label: 'Title', required: true, admin: { width: '60%' } },
          ],
        },
        { name: 'url', type: 'text', label: 'URL' },
      ],
    },
    duLinkGroup('eventsMore', 'Events "see all" link'),
  ]),
}

/* ---- 4. DU in Focus: feature + compact list per tab --------------------------------------- */
export const DuFocus: Block = {
  slug: 'duFocus',
  labels: { singular: 'DU in Focus', plural: 'DU in Focus' },
  interfaceName: 'DuFocusBlock',
  fields: duBlockFields([
    {
      name: 'tabs',
      type: 'array',
      label: 'Tabs',
      dbName: subTable('tabs'),
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        { name: 'label', type: 'text', label: 'Tab label', required: true },
        {
          name: 'feature',
          type: 'group',
          label: 'Feature card',
          fields: [
            duImage('image', 'Image'),
            { name: 'tag', type: 'text', label: 'Tag' },
            { name: 'date', type: 'text', label: 'Date line' },
            { name: 'title', type: 'text', label: 'Title', required: true },
            { name: 'url', type: 'text', label: 'URL', required: true },
          ],
        },
        {
          name: 'items',
          type: 'array',
          label: 'Compact list',
          dbName: subTable('it'),
          admin: { initCollapsed: true },
          fields: [
            duImage('image', 'Thumbnail'),
            { name: 'meta', type: 'text', label: 'Meta (category)' },
            { name: 'title', type: 'text', label: 'Title', required: true },
            { name: 'url', type: 'text', label: 'URL', required: true },
          ],
        },
      ],
    },
  ]),
}

/* ---- 5. DU at a glance: stats ------------------------------------------------------------- */
export const DuStats: Block = {
  slug: 'duStats',
  labels: { singular: 'Stats band', plural: 'Stats bands' },
  interfaceName: 'DuStatsBlock',
  fields: duBlockFields(
    [
      {
        type: 'row',
        fields: [
          { name: 'eyebrow', type: 'text', label: 'Eyebrow (small uppercase line)', defaultValue: 'University of Delhi', admin: { width: '50%' } },
          { name: 'kicker', type: 'text', label: 'Heading', defaultValue: 'DU at a glance', admin: { width: '50%' } },
        ],
      },
      { name: 'tagline', type: 'text', label: 'Tagline (italic subtitle)', defaultValue: 'A legacy of excellence, a commitment to the future' },
      { name: 'showBackgroundImage', type: 'checkbox', label: 'Show background image', defaultValue: true },
      duImage('backgroundImage', 'Background image', {
        admin: {
          description: 'Faded right-side background photo for this section. Leave empty to use the default campus image.',
          condition: (_: unknown, siblingData: Record<string, unknown>) => siblingData?.showBackgroundImage !== false,
        },
      }),
      duColorField('backgroundColor', 'Section background colour (optional)', '50%'),
      {
        name: 'items',
        type: 'array',
        label: 'Figures',
        dbName: subTable('items'),
        minRows: 1,
        admin: { initCollapsed: true },
        fields: [
          {
            type: 'row',
            fields: [
              iconField('icon', 'Icon', 'star'),
              { name: 'value', type: 'text', label: 'Value (e.g. "90+")', required: true, admin: { width: '25%' } },
              { name: 'suffix', type: 'text', label: 'Small suffix (e.g. " lakh+")', admin: { width: '20%' } },
              { name: 'label', type: 'text', label: 'Label', required: true, admin: { width: '35%' } },
            ],
          },
          { name: 'url', type: 'text', label: 'URL (optional)' },
        ],
      },
    ],
    { head: false },
  ),
}

/* ---- 6. Spotlight ------------------------------------------------------------------------- */
export const DuSpotlight: Block = {
  slug: 'duSpot',
  labels: { singular: 'Spotlight', plural: 'Spotlights' },
  interfaceName: 'DuSpotlightBlock',
  fields: duBlockFields([
    {
      name: 'items',
      type: 'array',
      label: 'Spotlight items',
      dbName: subTable('items'),
      minRows: 1,
      admin: { initCollapsed: true, description: 'Alternating photo + overlapping panel.' },
      fields: [
        duImage('image', 'Image'),
        {
          name: 'tone',
          type: 'select',
          label: 'Panel colour',
          defaultValue: 'purple',
          options: [
            { label: 'Purple', value: 'purple' },
            { label: 'Gold', value: 'gold' },
          ],
        },
        { name: 'heading', type: 'text', label: 'Heading', required: true },
        { name: 'url', type: 'text', label: 'URL', required: true },
        { name: 'text', type: 'textarea', label: 'Text' },
      ],
    },
  ]),
}

/* ---- 7. Find a college (search over colleges) --------------------------------------------- */
export const DuFindCollege: Block = {
  slug: 'duCollege',
  labels: { singular: 'Find a college', plural: 'Find a college' },
  interfaceName: 'DuFindCollegeBlock',
  fields: duBlockFields(
    [
      duImage('image', 'Background photo'),
      { name: 'caption', type: 'text', label: 'Photo caption' },
      { name: 'kicker', type: 'text', label: 'Kicker', defaultValue: 'Find a college' },
      { name: 'heading', type: 'text', label: 'Card heading', required: true, defaultValue: 'Find a college or institution' },
      {
        type: 'row',
        fields: [
          { name: 'placeholder', type: 'text', label: 'Search placeholder', defaultValue: 'Type a college name…', admin: { width: '65%' } },
          { name: 'buttonLabel', type: 'text', label: 'Submit button label', defaultValue: 'Find', admin: { width: '35%' } },
        ],
      },
      duLinkGroup('browseAll', 'Browse all / target page link'),
      {
        type: 'row',
        fields: [
          {
            name: 'initialCount',
            type: 'number',
            label: 'Colleges to show on this page (0 = all)',
            defaultValue: 12,
            min: 0,
            max: 200,
            admin: { width: '34%', description: 'Controls how many items show initially on bridged directory pages (e.g. Template 2).' },
          },
          {
            name: 'viewMoreMode',
            type: 'select',
            label: 'When clicking "View more"',
            defaultValue: 'expand',
            admin: { width: '36%' },
            options: [
              { label: 'Expand remaining items on this page', value: 'expand' },
              { label: 'Open another page (uses Browse all link)', value: 'link' },
            ],
          },
          {
            name: 'viewMoreLabel',
            type: 'text',
            label: '"View more" button label',
            defaultValue: 'View more',
            admin: { width: '30%' },
          },
        ],
      },
      {
        name: 'colleges',
        type: 'array',
        label: 'Colleges & institutions',
        dbName: subTable('col'),
        admin: { initCollapsed: true, description: 'Filtered live as the visitor types.' },
        fields: [
          { type: 'row', fields: [
            { name: 'name', type: 'text', label: 'Name', required: true, admin: { width: '60%' } },
            { name: 'url', type: 'text', label: 'URL', required: true, admin: { width: '40%' } },
          ] },
        ],
      },
    ],
    { head: false },
  ),
}

/* ---- 8. Explore: story/photo cards + word of the day -------------------------------------- */
export const DuExplore: Block = {
  slug: 'duExplore',
  labels: { singular: 'Explore cards', plural: 'Explore cards' },
  interfaceName: 'DuExploreBlock',
  fields: duBlockFields([
    {
      name: 'items',
      type: 'array',
      label: 'Cards',
      dbName: subTable('items'),
      admin: { initCollapsed: true },
      fields: [
        duImage('image', 'Image'),
        { name: 'meta', type: 'text', label: 'Eyebrow / category' },
        { name: 'title', type: 'text', label: 'Title', required: true },
        { name: 'text', type: 'text', label: 'Text (optional)' },
        { name: 'url', type: 'text', label: 'URL', required: true },
      ],
    },
    {
      name: 'word',
      type: 'group',
      label: 'Word of the day (optional)',
      fields: [
        { name: 'enabled', type: 'checkbox', label: 'Show word of the day', defaultValue: false },
        duLinkGroup('label', 'Label link (e.g. "Word of the day")'),
        { name: 'hindi', type: 'text', label: 'Hindi word' },
        { name: 'english', type: 'text', label: 'English meaning' },
        { name: 'kicker', type: 'text', label: 'Footnote' },
      ],
    },
  ]),
}

/* ---- 9. Admissions CTA banner ------------------------------------------------------------- */
export const DuCta: Block = {
  slug: 'duCta',
  labels: { singular: 'CTA banner', plural: 'CTA banners' },
  interfaceName: 'DuCtaBlock',
  fields: duBlockFields(
    [
      { name: 'kicker', type: 'text', label: 'Kicker' },
      { name: 'heading', type: 'text', label: 'Heading', required: true },
      { name: 'text', type: 'textarea', label: 'Text' },
      duLinkGroup('button', 'Button'),
      duImage('image', 'Photo (right side)'),
    ],
    { head: false },
  ),
}

/* ---- 10. Information for (audience cards) ------------------------------------------------- */
export const DuAudience: Block = {
  slug: 'duAud',
  labels: { singular: 'Information-for cards', plural: 'Information-for cards' },
  interfaceName: 'DuAudienceBlock',
  fields: duBlockFields([
    { name: 'showMotif', type: 'checkbox', label: 'Show Jaali divider above section', defaultValue: true },
    {
      name: 'items',
      type: 'array',
      label: 'Audience cards',
      dbName: subTable('items'),
      admin: { initCollapsed: true },
      fields: [
        duImage('image', 'Image'),
        { name: 'title', type: 'text', label: 'Title', required: true },
        { name: 'sub', type: 'text', label: 'Subtitle' },
        { name: 'url', type: 'text', label: 'URL', required: true },
        {
          name: 'tone',
          type: 'select',
          label: 'Bar colour',
          defaultValue: 't1',
          options: [
            { label: 'Lavender', value: 't1' },
            { label: 'Gold', value: 't2' },
            { label: 'Purple', value: 't3' },
          ],
        },
      ],
    },
  ]),
}

/* ---- 11. DU in pictures & film (mosaic) --------------------------------------------------- */
export const DuMosaic: Block = {
  slug: 'duMosaic',
  labels: { singular: 'Pictures & film mosaic', plural: 'Pictures & film mosaics' },
  interfaceName: 'DuMosaicBlock',
  fields: duBlockFields([
    {
      name: 'feature',
      type: 'group',
      label: 'Big tile',
      fields: [
        duImage('image', 'Image'),
        { name: 'title', type: 'text', label: 'Title', required: true },
        { name: 'sub', type: 'text', label: 'Subtitle' },
        { name: 'url', type: 'text', label: 'URL', required: true },
        { name: 'isVideo', type: 'checkbox', label: 'Show play button (video)', defaultValue: true },
      ],
    },
    {
      name: 'tiles',
      type: 'array',
      label: 'Small tiles',
      dbName: subTable('tiles'),
      admin: { initCollapsed: true },
      fields: [
        duImage('image', 'Image'),
        { name: 'title', type: 'text', label: 'Title', required: true },
        { name: 'sub', type: 'text', label: 'Subtitle' },
        { name: 'url', type: 'text', label: 'URL', required: true },
      ],
    },
    duLinkGroup('more', 'More link'),
  ]),
}

/* ---- 12. Points of pride ----------------------------------------------------------------- */
export const DuPride: Block = {
  slug: 'duPride',
  labels: { singular: 'Points of pride', plural: 'Points of pride' },
  interfaceName: 'DuPrideBlock',
  fields: duBlockFields(
    [
      {
        name: 'photos',
        type: 'array',
        label: 'Photo strip (3)',
        dbName: subTable('ph'),
        maxRows: 3,
        admin: { initCollapsed: true },
        fields: [duImage('image', 'Image')],
      },
      { name: 'heading', type: 'text', label: 'Card heading', required: true, defaultValue: 'Points of pride' },
      {
        name: 'tiles',
        type: 'array',
        label: 'Pride tiles',
        dbName: subTable('tiles'),
        maxRows: 4,
        admin: { initCollapsed: true },
        fields: [
          iconField('icon', 'Icon', 'award'),
          { name: 'text', type: 'text', label: 'Text', required: true },
          duLinkGroup('button', 'Button'),
          {
            name: 'tone',
            type: 'select',
            label: 'Tile colour',
            defaultValue: 'p1',
            options: [
              { label: 'Purple (filled)', value: 'p1' },
              { label: 'Gold', value: 'p2' },
              { label: 'Lavender', value: 'p3' },
              { label: 'Deep purple', value: 'p4' },
            ],
          },
        ],
      },
    ],
    { head: false },
  ),
}

/* ---- 13. Services & quick links ---------------------------------------------------------- */
export const DuServices: Block = {
  slug: 'duSvc',
  labels: { singular: 'Service cards', plural: 'Service cards' },
  interfaceName: 'DuServicesBlock',
  fields: duBlockFields([
    {
      name: 'items',
      type: 'array',
      label: 'Service cards',
      dbName: subTable('items'),
      admin: { initCollapsed: true },
      fields: [
        duImage('image', 'Image'),
        { name: 'title', type: 'text', label: 'Title', required: true },
        { name: 'url', type: 'text', label: 'URL', required: true },
      ],
    },
  ]),
}

/* ---- 14. Social channels ----------------------------------------------------------------- */
export const DuSocial: Block = {
  slug: 'duSocial',
  labels: { singular: 'Social channels', plural: 'Social channels' },
  interfaceName: 'DuSocialBlock',
  fields: duBlockFields([
    {
      name: 'cols',
      type: 'array',
      label: 'Channel columns',
      dbName: subTable('cols'),
      admin: { initCollapsed: true },
      fields: [
        iconField('icon', 'Icon', 'globe'),
        { name: 'title', type: 'text', label: 'Channel name', required: true },
        { name: 'desc', type: 'text', label: 'Description' },
        {
          name: 'links',
          type: 'array',
          label: 'Links',
          dbName: subTable('lnk'),
          admin: { initCollapsed: true },
          fields: [
            { type: 'row', fields: [
              { name: 'label', type: 'text', label: 'Label', required: true, admin: { width: '60%' } },
              { name: 'url', type: 'text', label: 'URL', required: true, admin: { width: '40%' } },
            ] },
          ],
        },
        duLinkGroup('foot', 'Footer link (e.g. "Follow")'),
      ],
    },
  ]),
}

/* ---- Generic content blocks (interior pages / content bridge) ----------------------------- */
export const DuRich: Block = {
  slug: 'duRich',
  labels: { singular: 'Rich text', plural: 'Rich text' },
  interfaceName: 'DuRichBlock',
  fields: duBlockFields([{ name: 'body', type: 'richText', label: 'Body' }]),
}

export const DuHeading: Block = {
  slug: 'duHeading',
  labels: { singular: 'Heading', plural: 'Headings' },
  interfaceName: 'DuHeadingBlock',
  fields: [
    { name: 'text', type: 'text', label: 'Heading', required: true },
    {
      name: 'level',
      type: 'select',
      label: 'Level',
      defaultValue: 'h2',
      options: [
        { label: 'H2', value: 'h2' },
        { label: 'H3', value: 'h3' },
      ],
    },
    { name: 'anchor', type: 'text', label: 'Anchor id (optional)' },
  ],
}

export const DuTable: Block = {
  slug: 'duTable',
  labels: { singular: 'Data table', plural: 'Data tables' },
  interfaceName: 'DuTableBlock',
  fields: duBlockFields([
    {
      name: 'columns',
      type: 'array',
      label: 'Columns',
      dbName: subTable('cols'),
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', label: 'Column heading', required: true, admin: { width: '40%' } },
            { name: 'filter', type: 'checkbox', label: 'Show as filter in the sidebar', defaultValue: false, admin: { width: '30%' } },
            { name: 'urlParam', type: 'text', label: 'URL query filter (optional)', admin: { width: '30%', placeholder: 'e.g. category' } },
          ],
        },
      ],
    },
    {
      name: 'rows',
      type: 'json',
      label: 'Rows',
      admin: {
        description: 'Manage table rows, links, badges, and images visually for each column configured above.',
        components: { Field: '/components/admin/TableRowsEditor#TableRowsEditor' },
      },
    },
    {
      type: 'row',
      fields: [
        { name: 'searchable', type: 'checkbox', label: 'Search box', defaultValue: true, admin: { width: '25%' } },
        { name: 'exportable', type: 'checkbox', label: 'CSV export button', defaultValue: true, admin: { width: '25%' } },
        { name: 'pageSize', type: 'number', label: 'Initial rows shown', defaultValue: 25, min: 5, admin: { width: '25%' } },
        { name: 'pageStep', type: 'number', label: 'Rows added on "Show more"', min: 5, admin: { width: '25%', description: 'Optional (defaults to 2x initial rows).' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'noun', type: 'text', label: 'Item name for counter (plural)', defaultValue: 'entries', admin: { width: '30%', description: 'e.g. "Showing 25 of 89 e-resources".' } },
        { name: 'searchPlaceholder', type: 'text', label: 'Search placeholder (optional)', admin: { width: '35%', placeholder: 'Defaults to Search <noun>…' } },
        { name: 'exportLabel', type: 'text', label: 'CSV button label', defaultValue: 'Export CSV', admin: { width: '35%' } },
      ],
    },
    {
      name: 'emptyMessage',
      type: 'text',
      label: 'Empty filter message (optional)',
      admin: { placeholder: 'Defaults to "No <noun> match your search."' },
    },
    {
      name: 'introNote',
      type: 'textarea',
      label: 'Directory intro note (optional)',
      admin: { description: 'Displayed cleanly in an editorial banner directly above the directory search & table.' },
    },
    duLinksArray('quickLinks', 'Quick links / PDFs above table', {
      dbName: 'qlinks',
      description: 'Optional action links/PDFs displayed with the intro banner above the directory.',
    }),
  ]),
}

export const DuSearchResults: Block = {
  slug: 'duSearchResults',
  labels: { singular: 'Search results', plural: 'Search results' },
  interfaceName: 'DuSearchResultsBlock',
  fields: duBlockFields([
    { name: 'param', type: 'text', label: 'Query parameter name', defaultValue: 'q' },
    { name: 'emptyMessage', type: 'text', label: 'Empty query message', defaultValue: 'Enter a keyword above to search courses, pages, news, and events.' },
  ]),
}

/** Every block a du page can contain (home sections first, then generic content). */
export const duHomeBlocks: Block[] = [
  DuHero,
  DuFind,
  DuNotices,
  DuFocus,
  DuStats,
  DuSpotlight,
  DuFindCollege,
  DuExplore,
  DuCta,
  DuAudience,
  DuMosaic,
  DuPride,
  DuServices,
  DuSocial,
  DuRich,
  DuHeading,
  DuTable,
  DuSearchResults,
]
