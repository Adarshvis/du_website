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

export const duDirectoryBlocks: Block[] = [DuDepartments, DuColleges, DuProgrammes, DuProgramme]
