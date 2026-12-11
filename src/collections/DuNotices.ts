import { APIError, type CollectionConfig } from 'payload'
import { NOTICE_CATEGORIES, NEW_DAYS, HOME_LIMIT, TAB_FRESH_MONTHS } from '../lib/du-notices'

/**
 * Template 5 notices: one list for every notice, press release, spotlight item, lecture, media clipping,
 * exam notice and event. The home tabs, /news and /events all read from here (rules in src/lib/du-notices.ts).
 */
export const DuNotices: CollectionConfig = {
  slug: 'du-notices',
  labels: { singular: 'Notice', plural: 'Notices' },
  admin: {
    group: 'Template 5',
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'postedOn', 'showInLatest', 'pinned', '_status'],
    listSearchableFields: ['title'],
    description: `Every notice, press release, Spotlight item, lecture, media clipping, exam notice and event. Choose its one category; tick "Also show in Latest" for what matters right now. Automatic: "New" shows for ${NEW_DAYS} days, the home page shows the newest ${HOME_LIMIT} per tab (pinned first), a tab hides when its category has nothing from the last ${TAB_FRESH_MONTHS} months, and notices move to the archive when a new session starts on 1 October.`,
  },
  defaultSort: '-postedOn',
  versions: { drafts: true },
  access: {
    read: () => true,
  },
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Title', admin: { description: 'As it should appear in the list, e.g. "Notification regarding Headship of the Department of Persian w.e.f. 15.11.2026".' } },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          type: 'select',
          required: true,
          index: true,
          label: 'Category',
          options: NOTICE_CATEGORIES.map((c) => ({ label: c.label, value: c.value })),
          admin: { width: '50%', description: 'Required. Pick the one category this belongs to; there is no "All".' },
        },
        {
          name: 'postedOn',
          type: 'date',
          required: true,
          index: true,
          label: 'Posted on',
          defaultValue: () => new Date().toISOString(),
          admin: { width: '50%', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'url', type: 'text', label: 'Link', admin: { width: '50%', description: 'A page or PDF address. Or attach a file instead.' } },
        { name: 'file', type: 'upload', relationTo: 'du-media', label: 'File (PDF)', admin: { width: '50%', description: 'Used when there is no link.' } },
      ],
    },
    {
      name: 'showInLatest',
      type: 'checkbox',
      label: 'Also show in Latest',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'The short "what matters right now" tab on the home page. No need to post it twice.' },
    },
    {
      name: 'pinned',
      type: 'checkbox',
      label: 'Pin to top',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Keeps it first in its tab (and in Latest if ticked) without changing its date.' },
    },
    {
      name: 'duArticleId',
      type: 'number',
      label: 'du.ac.in article ID',
      index: true,
      admin: { position: 'sidebar', readOnly: true, description: 'Set by the import from the old website; empty for new notices.' },
    },
  ],
  hooks: {
    beforeValidate: [
      ({ data, originalDoc }) => {
        const d = { ...originalDoc, ...data }
        // drafts may be saved half-done; a published notice needs somewhere to go
        if (data && d._status === 'published' && !String(d.url || '').trim() && !d.file) {
          throw new APIError('Add a link or attach a file before publishing this notice.', 400, undefined, true)
        }
        if (data && typeof data.url === 'string') data.url = data.url.trim()
        return data
      },
    ],
  },
}
