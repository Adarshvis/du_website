import type { Block } from 'payload'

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

/** /news and /events: every published notice from Template 5 → Notices, with search and filters. */
export const DuNoticeList: Block = {
  slug: 'duNoticeList',
  labels: { singular: 'Notice list', plural: 'Notice lists' },
  interfaceName: 'DuNoticeListBlock',
  fields: [
    { name: 'title', type: 'text', label: 'Page heading', defaultValue: 'Notices & Updates' },
    {
      name: 'scope',
      type: 'select',
      label: 'Shows',
      defaultValue: 'notices',
      options: [
        { label: 'All notices (every category except Events)', value: 'notices' },
        { label: 'Events', value: 'events' },
      ],
      admin: { description: 'The list comes from Template 5 → Notices; add or edit notices there.' },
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
