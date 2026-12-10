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
    { name: 'title', type: 'text', label: 'Page heading', defaultValue: 'Courses & Syllabi' },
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

export const duDirectoryBlocks: Block[] = [DuDepartments, DuColleges, DuProgrammes, DuProgramme, DuSyllabi, DuCentres]
