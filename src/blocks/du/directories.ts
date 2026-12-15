import type { Block } from 'payload'
import { duColorField } from './shared'
import { NOTICE_CATEGORIES } from '../../lib/du-notices'

/**
 * Directory blocks: interactive listings whose rows come from data files built from DU's own sources
 * (docs/du-redesign/*), not typed into the admin. Only the heading and lead text are editable here.
 */
export const DuDepartments: Block = {
  slug: 'duDepartments',
  labels: { singular: 'Departments directory', plural: 'Departments directories' },
  interfaceName: 'DuDepartmentsBlock',
  fields: [
    { name: 'title', type: 'text', label: 'Page heading', defaultValue: 'Departments' },
    {
      name: 'note',
      type: 'text',
      label: 'Data note',
      admin: { description: 'Rows come from src/data/du/departments.json (node docs/du-redesign/mockup/build-departments-page.mjs).' },
    },
  ],
}

export const DuColleges: Block = {
  slug: 'duColleges',
  labels: { singular: 'Colleges directory', plural: 'Colleges directories' },
  interfaceName: 'DuCollegesBlock',
  fields: [
    { name: 'title', type: 'text', label: 'Page heading', defaultValue: 'Colleges' },
    {
      name: 'note',
      type: 'text',
      label: 'Data note',
      admin: { description: 'Rows come from src/data/du/colleges.json (node docs/du-redesign/mockup/build-colleges-page.mjs).' },
    },
  ],
}

export const DuProgrammes: Block = {
  slug: 'duProgrammes',
  labels: { singular: 'Programmes directory', plural: 'Programmes directories' },
  interfaceName: 'DuProgrammesBlock',
  fields: [
    { name: 'title', type: 'text', label: 'Page heading', defaultValue: 'Programmes' },
    {
      name: 'note',
      type: 'text',
      label: 'Data note',
      admin: { description: 'Rows come from src/data/du/programmes.json (node docs/du-redesign/mockup/build-programmes-page.mjs). Each programme has its own page at /programmes/<id>.' },
    },
  ],
}

/** One programme's page; normally generated for /programmes/<id>, but can be placed on any page. */
export const DuProgramme: Block = {
  slug: 'duProgramme',
  labels: { singular: 'Programme', plural: 'Programmes' },
  interfaceName: 'DuProgrammeBlock',
  fields: [{ name: 'programme', type: 'text', label: 'Programme id', required: true, admin: { description: 'e.g. b-a-hons-history (the last part of /programmes/<id>).' } }],
}

export const DuSyllabi: Block = {
  slug: 'duSyllabi',
  labels: { singular: 'Syllabi explorer', plural: 'Syllabi explorers' },
  interfaceName: 'DuSyllabiBlock',
  fields: [
    { name: 'title', type: 'text', label: 'Page heading', defaultValue: 'Programmes & Syllabi' },
    {
      name: 'level',
      type: 'select',
      label: 'Section shown first',
      defaultValue: 'NEP: UGCF 2022',
      options: [
        { label: 'NEP: UGCF 2022', value: 'NEP: UGCF 2022' },
        { label: 'NEP: PGCF 2024', value: 'NEP: PGCF 2024' },
        { label: 'Revised 2019-20', value: 'Revised 2019-20' },
        { label: 'Revised CBCS', value: 'Revised CBCS' },
        { label: 'Under-Graduate', value: 'Under-Graduate' },
        { label: 'Post-Graduate', value: 'Post-Graduate' },
        { label: 'Ph.D.', value: 'Ph.D.' },
        { label: 'M.Phil.', value: 'M.Phil.' },
        { label: 'Other Courses', value: 'Other Courses' },
      ],
      admin: { description: 'Rows come from src/data/du/syllabi.json (node docs/du-redesign/mockup/syllabi-extract.mjs, then build-syllabi.mjs).' },
    },
  ],
}

export const DuFaculties: Block = {
  slug: 'duFaculties',
  labels: { singular: 'Faculties directory', plural: 'Faculties directories' },
  interfaceName: 'DuFacultiesBlock',
  fields: [
    { name: 'title', type: 'text', label: 'Page heading', defaultValue: 'Faculties' },
    {
      name: 'note',
      type: 'text',
      label: 'Data note',
      admin: { description: 'Rows come from src/data/du/faculties.json (Dean contacts) and src/data/du/departments.json.' },
    },
  ],
}

export const DuCentres: Block = {
  slug: 'duCentres',
  labels: { singular: 'Centres directory', plural: 'Centres directories' },
  interfaceName: 'DuCentresBlock',
  fields: [
    { name: 'title', type: 'text', label: 'Page heading', defaultValue: 'Centres & Institutes' },
    {
      name: 'note',
      type: 'text',
      label: 'Data note',
      admin: { description: 'Rows come from src/data/du/centres.json (node docs/du-redesign/departments/build-centres.mjs).' },
    },
  ],
}

/** Site Map: built from the header and footer menus at render time, so it always lists every menu page. */
export const DuSitemap: Block = {
  slug: 'duSitemap',
  labels: { singular: 'Site map', plural: 'Site maps' },
  interfaceName: 'DuSitemapBlock',
  fields: [{ name: 'title', type: 'text', label: 'Page heading', defaultValue: 'Site Map', admin: { description: 'The links come from the Template 5 header and footer menus; edit those to change the site map.' } }],
}

export const DuContact: Block = {
  slug: 'duContact',
  labels: { singular: 'Contact us', plural: 'Contact us' },
  interfaceName: 'DuContactBlock',
  fields: [
    { name: 'title', type: 'text', label: 'Page heading', defaultValue: 'Contact Us' },
    { name: 'intro', type: 'textarea', label: 'Intro' },
    {
      name: 'links',
      type: 'array',
      label: 'Who to contact (links)',
      dbName: 'du_ct_lk',
      admin: { description: 'Campus addresses, phone, email and the campus map come from the Template 5 footer settings.' },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        { name: 'note', type: 'text', label: 'One-line description' },
      ],
    },
  ],
}

export const DuLinkList: Block = {
  slug: 'duLinkList',
  labels: { singular: 'Link list', plural: 'Link lists' },
  interfaceName: 'DuLinkListBlock',
  fields: [
    { name: 'title', type: 'text', label: 'Page heading', required: true },
    { name: 'intro', type: 'textarea', label: 'Intro' },
    {
      name: 'links',
      type: 'array',
      label: 'Links',
      dbName: 'du_ll_lk',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        { name: 'note', type: 'text', label: 'One-line description' },
      ],
    },
  ],
}

/** /news and /events: every published notice from Template 5 → Notices, with fully configurable design, side filters & table options. */
export const DuNoticeList: Block = {
  slug: 'duNoticeList',
  labels: { singular: 'Notice list', plural: 'Notice lists' },
  interfaceName: 'DuNoticeListBlock',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content & Hero',
          fields: [
            { name: 'title', type: 'text', label: 'Page heading', defaultValue: 'Notices & Updates' },
            {
              name: 'scope',
              type: 'select',
              label: 'Source scope',
              defaultValue: 'notices',
              options: [
                { label: 'All notices (every category except Events)', value: 'notices' },
                { label: 'Events', value: 'events' },
              ],
              admin: { description: 'Notices are managed in Template 5 → Notices.' },
            },
            {
              name: 'incCats',
              type: 'select',
              label: 'Restrict to categories (optional)',
              hasMany: true,
              dbName: 'du_nl_cats',
              enumName: 'enum_du_nl_cats',
              options: NOTICE_CATEGORIES.map((c) => ({ label: c.label, value: c.value })),
              admin: {
                description: 'Leave empty to use the page scope default (all non-event notices, or all events).',
              },
            },
            {
              name: 'hero',
              type: 'group',
              label: 'Hero Header, Session Tabs & Search',
              fields: [
                { name: 'subtitle', type: 'textarea', label: 'Hero subtitle / intro (optional)' },
                {
                  type: 'row',
                  fields: [
                    { name: 'showTabs', type: 'checkbox', label: 'Show session filter tabs', defaultValue: true, admin: { width: '33%' } },
                    { name: 'showTabCounts', type: 'checkbox', label: 'Show counts inside tabs', defaultValue: true, admin: { width: '33%' } },
                    {
                      name: 'defaultTab',
                      type: 'select',
                      label: 'Default active tab',
                      defaultValue: 'all',
                      admin: { width: '34%' },
                      options: [
                        { label: 'All', value: 'all' },
                        { label: 'Current session', value: 'Current session' },
                        { label: 'Archive', value: 'Archive' },
                      ],
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'tabAllLabel', type: 'text', label: '"All" tab label', defaultValue: 'All', admin: { width: '33%' } },
                    { name: 'tabCurrentLabel', type: 'text', label: '"Current session" tab label', defaultValue: 'Current session', admin: { width: '34%' } },
                    { name: 'tabArchiveLabel', type: 'text', label: '"Archive" tab label', defaultValue: 'Archive', admin: { width: '33%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'showSearch', type: 'checkbox', label: 'Show search bar', defaultValue: true, admin: { width: '35%' } },
                    {
                      name: 'searchPlaceholder',
                      type: 'text',
                      label: 'Search input placeholder (optional)',
                      admin: { width: '65%', placeholder: 'Leave empty for automatic placeholder' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Side Filters',
          fields: [
            {
              name: 'filters',
              type: 'group',
              label: 'Sidebar Panel & Layout',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'showSidebar', type: 'checkbox', label: 'Show side filter panel', defaultValue: true, admin: { width: '25%' } },
                    {
                      name: 'sidebarPos',
                      type: 'select',
                      label: 'Sidebar position',
                      defaultValue: 'left',
                      admin: { width: '25%' },
                      options: [
                        { label: 'Left of list', value: 'left' },
                        { label: 'Right of list', value: 'right' },
                      ],
                    },
                    { name: 'sidebarWidth', type: 'number', label: 'Sidebar width (px)', defaultValue: 230, min: 180, max: 380, admin: { width: '25%' } },
                    { name: 'sidebarSticky', type: 'checkbox', label: 'Sticky sidebar on scroll', defaultValue: false, admin: { width: '25%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'refineLabel',
                      type: 'text',
                      label: 'Refine heading template',
                      defaultValue: 'Refine {{count}} results:',
                      admin: { width: '40%', description: 'Use {{count}} for the live result count.' },
                    },
                    { name: 'clearAllLabel', type: 'text', label: '"Clear all" chip label', defaultValue: 'Clear all', admin: { width: '30%' } },
                    { name: 'mobileBtnLabel', type: 'text', label: 'Mobile filter button', defaultValue: 'Filters', admin: { width: '30%' } },
                  ],
                },
              ],
            },
            {
              name: 'catFilter',
              type: 'group',
              label: 'Category Filter Group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'enabled', type: 'checkbox', label: 'Enable Category filter', defaultValue: true, admin: { width: '25%' } },
                    { name: 'heading', type: 'text', label: 'Heading', defaultValue: 'Category', admin: { width: '25%' } },
                    { name: 'previewCount', type: 'number', label: 'Visible before "Show all"', defaultValue: 6, min: 1, max: 50, admin: { width: '25%' } },
                    {
                      name: 'sortBy',
                      type: 'select',
                      label: 'Option order',
                      defaultValue: 'alpha',
                      admin: { width: '25%' },
                      options: [
                        { label: 'A → Z (Alphabetical)', value: 'alpha' },
                        { label: 'Most results first', value: 'count' },
                        { label: 'Default category order', value: 'config' },
                      ],
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'defaultExpanded', type: 'checkbox', label: 'Expand all initially', defaultValue: false, admin: { width: '25%' } },
                    { name: 'searchable', type: 'checkbox', label: 'Search box inside filter', defaultValue: false, admin: { width: '25%' } },
                    { name: 'showCounts', type: 'checkbox', label: 'Show option counts', defaultValue: true, admin: { width: '25%' } },
                    { name: 'hideZero', type: 'checkbox', label: 'Hide options with 0 results', defaultValue: false, admin: { width: '25%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'showAllLabel', type: 'text', label: '"Show all" label', defaultValue: 'Show all ({{count}})', admin: { width: '50%' } },
                    { name: 'showLessLabel', type: 'text', label: '"Show less" label', defaultValue: 'Show less', admin: { width: '50%' } },
                  ],
                },
              ],
            },
            {
              name: 'yrFilter',
              type: 'group',
              label: 'Year Filter Group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'enabled', type: 'checkbox', label: 'Enable Year filter', defaultValue: true, admin: { width: '25%' } },
                    { name: 'heading', type: 'text', label: 'Heading', defaultValue: 'Year', admin: { width: '25%' } },
                    { name: 'previewCount', type: 'number', label: 'Visible before "Show all"', defaultValue: 6, min: 1, max: 50, admin: { width: '25%' } },
                    {
                      name: 'sortBy',
                      type: 'select',
                      label: 'Option order',
                      defaultValue: 'desc',
                      admin: { width: '25%' },
                      options: [
                        { label: 'Newest year first', value: 'desc' },
                        { label: 'Oldest year first', value: 'asc' },
                        { label: 'Most results first', value: 'count' },
                      ],
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'defaultExpanded', type: 'checkbox', label: 'Expand all initially', defaultValue: false, admin: { width: '25%' } },
                    { name: 'searchable', type: 'checkbox', label: 'Search box inside filter', defaultValue: false, admin: { width: '25%' } },
                    { name: 'showCounts', type: 'checkbox', label: 'Show option counts', defaultValue: true, admin: { width: '25%' } },
                    { name: 'hideZero', type: 'checkbox', label: 'Hide options with 0 results', defaultValue: false, admin: { width: '25%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'showAllLabel', type: 'text', label: '"Show all" label', defaultValue: 'Show all ({{count}})', admin: { width: '50%' } },
                    { name: 'showLessLabel', type: 'text', label: '"Show less" label', defaultValue: 'Show less', admin: { width: '50%' } },
                  ],
                },
              ],
            },
            {
              name: 'hlFilter',
              type: 'group',
              label: 'Highlights / Attachment Filter Group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'enabled', type: 'checkbox', label: 'Enable Highlights filter group', defaultValue: false, admin: { width: '34%' } },
                    { name: 'heading', type: 'text', label: 'Heading', defaultValue: 'Highlights', admin: { width: '33%' } },
                    { name: 'showCounts', type: 'checkbox', label: 'Show counts', defaultValue: true, admin: { width: '33%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'newOnlyLabel', type: 'text', label: '"New items" option label', defaultValue: 'New items only', admin: { width: '50%' } },
                    { name: 'pdfOnlyLabel', type: 'text', label: '"PDF attachments" option label', defaultValue: 'PDF attachments only', admin: { width: '50%' } },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Table & Paging',
          fields: [
            {
              name: 'tableCfg',
              type: 'group',
              label: 'Table Toolbar, Columns & Pagination',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'noun', type: 'text', label: 'Item name (plural)', admin: { width: '33%', placeholder: 'notices / events' } },
                    { name: 'captionText', type: 'text', label: 'Caption prefix (blank = active tab)', admin: { width: '34%', placeholder: 'Use {{count}} if needed' } },
                    { name: 'counterText', type: 'text', label: 'Counter template', defaultValue: 'Showing {{shown}} of {{total}} {{noun}}', admin: { width: '33%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'pageSize', type: 'number', label: 'Initial rows shown', defaultValue: 25, min: 5, max: 200, admin: { width: '25%' } },
                    { name: 'pageStep', type: 'number', label: 'Rows added per "Show more"', min: 5, max: 200, admin: { width: '25%', placeholder: 'Same as initial rows' } },
                    { name: 'loadMoreText', type: 'text', label: 'Load more button text', defaultValue: 'Show {{next}} more', admin: { width: '25%' } },
                    { name: 'emptyText', type: 'text', label: 'Empty message', defaultValue: 'No {{noun}} match these filters.', admin: { width: '25%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'colTitle', type: 'text', label: 'Title column header', defaultValue: 'Title', admin: { width: '33%' } },
                    { name: 'colCat', type: 'text', label: 'Category column header', defaultValue: 'Category', admin: { width: '34%' } },
                    { name: 'colDate', type: 'text', label: 'Date column header', defaultValue: 'Posted on', admin: { width: '33%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'showCatCol', type: 'checkbox', label: 'Show Category column', defaultValue: true, admin: { width: '25%' } },
                    { name: 'showDateCol', type: 'checkbox', label: 'Show Posted on column', defaultValue: true, admin: { width: '25%' } },
                    {
                      name: 'defSort',
                      type: 'select',
                      label: 'Default sort order',
                      defaultValue: 'date_desc',
                      admin: { width: '25%' },
                      options: [
                        { label: 'Newest first', value: 'date_desc' },
                        { label: 'Oldest first', value: 'date_asc' },
                        { label: 'Title A → Z', value: 'title_asc' },
                        { label: 'Title Z → A', value: 'title_desc' },
                      ],
                    },
                    {
                      name: 'dateFmt',
                      type: 'select',
                      label: 'Date display format',
                      defaultValue: 'en-GB',
                      admin: { width: '25%' },
                      options: [
                        { label: '11 Dec 2026', value: 'en-GB' },
                        { label: 'Dec 11, 2026', value: 'en-US' },
                        { label: '2026-12-11 (ISO)', value: 'iso' },
                      ],
                    },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'showNewTag', type: 'checkbox', label: 'Show NEW badge', defaultValue: true, admin: { width: '20%' } },
                    { name: 'newTagText', type: 'text', label: 'NEW text', defaultValue: 'NEW', admin: { width: '20%' } },
                    { name: 'showPdfTag', type: 'checkbox', label: 'Show PDF badge', defaultValue: true, admin: { width: '20%' } },
                    { name: 'pdfTagText', type: 'text', label: 'PDF text', defaultValue: 'PDF', admin: { width: '20%' } },
                    { name: 'exportable', type: 'checkbox', label: 'Enable CSV export button', defaultValue: false, admin: { width: '20%' } },
                  ],
                },
                {
                  name: 'exportLabel',
                  type: 'text',
                  label: 'CSV export button label',
                  defaultValue: 'Export CSV',
                  admin: { condition: (_d, s) => Boolean(s?.exportable) },
                },
              ],
            },
          ],
        },
        {
          label: 'Design & Colours',
          fields: [
            {
              name: 'design',
              type: 'group',
              label: 'Visual Styling Overrides (Leave empty for DU default)',
              fields: [
                {
                  type: 'row',
                  fields: [
                    duColorField('heroBg', 'Hero background #f6f2f8', '25%'),
                    duColorField('heroBorder', 'Hero bottom border #e3d8ec', '25%'),
                    duColorField('heroTitleCol', 'Hero heading colour', '25%'),
                    duColorField('tabActiveCol', 'Active tab colour #51216a', '25%'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    duColorField('searchBorder', 'Search border #cbbbdc', '33%'),
                    duColorField('searchBtnBg', 'Search button background #51216a', '33%'),
                    duColorField('searchBtnCol', 'Search button icon #ffffff', '34%'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    duColorField('sideBg', 'Sidebar panel background #f7f2fa', '25%'),
                    duColorField('sideBorder', 'Sidebar border colour', '25%'),
                    { name: 'sideRadius', type: 'number', label: 'Sidebar border radius (px)', defaultValue: 10, min: 0, max: 32, admin: { width: '25%' } },
                    duColorField('sideAccent', 'Sidebar heading accent bar #f5c84c', '25%'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    duColorField('sideHeadCol', 'Sidebar group heading #652b7c', '25%'),
                    duColorField('sideTextCol', 'Filter label colour #1d1622', '25%'),
                    duColorField('sideHoverBg', 'Filter item hover #ffffff', '25%'),
                    duColorField('checkColor', 'Checked checkbox colour #51216a', '25%'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    duColorField('pillBg', 'Count pill background #ffffff', '25%'),
                    duColorField('pillCol', 'Count pill text #652b7c', '25%'),
                    duColorField('activePillBg', 'Checked count pill bg #51216a', '25%'),
                    duColorField('activePillCol', 'Checked count pill text #ffffff', '25%'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    duColorField('pageBg', 'Listing section background', '25%'),
                    duColorField('rowHoverBg', 'Table row hover #faf8fc', '25%'),
                    duColorField('rowBorderCol', 'Table row border #d8d1df', '25%'),
                    duColorField('linkCol', 'Notice link colour #652b7c', '25%'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'stripedRows', type: 'checkbox', label: 'Alternate row shading', defaultValue: false, admin: { width: '25%' } },
                    {
                      name: 'density',
                      type: 'select',
                      label: 'Row spacing',
                      defaultValue: 'comfortable',
                      admin: { width: '25%' },
                      options: [
                        { label: 'Compact', value: 'compact' },
                        { label: 'Comfortable (default)', value: 'comfortable' },
                        { label: 'Relaxed', value: 'relaxed' },
                      ],
                    },
                    duColorField('loadMoreCol', 'Load more button colour #1d1622', '25%'),
                    duColorField('newTagBg', 'NEW tag background #b3261e', '25%'),
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    duColorField('newTagCol', 'NEW tag text #ffffff', '33%'),
                    duColorField('pdfTagBg', 'PDF tag background #fff4d6', '33%'),
                    duColorField('pdfTagCol', 'PDF tag text #7a5a00', '34%'),
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

/** Student Grievance Redressal portal block: form fields, dropdowns, OTP and alerts come from Template 5: Grievance Portal. */
export const DuGrievance: Block = {
  slug: 'duGrievance',
  labels: { singular: 'Student grievance portal', plural: 'Student grievance portals' },
  interfaceName: 'DuGrievanceBlock',
  fields: [
    {
      name: 'title',
      type: 'text',
      label: 'Page heading override',
      admin: {
        description:
          'Leave blank to use Globals -> Template 5: Grievance Portal settings (/du-admin/globals/du-grievance-settings), where all fields, dropdown options, OTP, uploads and notifications are configured.',
      },
    },
    { name: 'kicker', type: 'text', label: 'Eyebrow / kicker override' },
    { name: 'intro', type: 'textarea', label: 'Introduction override' },
    { name: 'sectionHeading', type: 'text', label: 'Form card heading override' },
    { name: 'showHelpLinks', type: 'checkbox', label: 'Show SGRC & policy links panel', defaultValue: true },
  ],
}

export const duDirectoryBlocks: Block[] = [DuDepartments, DuColleges, DuProgrammes, DuProgramme, DuSyllabi, DuCentres, DuFaculties, DuSitemap, DuContact, DuLinkList, DuNoticeList, DuGrievance]
