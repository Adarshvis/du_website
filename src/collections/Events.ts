import type { CollectionConfig } from 'payload'
import { oxEventFields } from './OxNewsEventsFields'

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'startDate', 'location', 'category'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Event Title',
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'startDate',
      type: 'date',
      required: true,
      label: 'Event Date / Start Date',
    },
    {
      name: 'endDate',
      type: 'date',
      label: 'End Date (Optional)',
    },
    {
      name: 'timeString',
      type: 'text',
      label: 'Time Display (e.g., 2:00 PM - 4:00 PM)',
    },
    {
      name: 'location',
      type: 'text',
      label: 'Campus / Room / Online Location',
    },
    {
      name: 'category',
      type: 'select',
      defaultValue: 'Academic',
      options: [
        { label: 'Academic', value: 'Academic' },
        { label: 'Campus Life', value: 'Campus Life' },
        { label: 'Athletics', value: 'Athletics' },
        { label: 'Arts & Culture', value: 'Arts & Culture' },
        { label: 'Career & Networking', value: 'Career & Networking' },
      ],
    },
    {
      name: 'link',
      type: 'text',
      label: 'Event Link / Ticket URL',
    },
    {
      name: 'description',
      type: 'textarea',
      label: 'Short Description',
    },
    oxEventFields,
  ],
}

