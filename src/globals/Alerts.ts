import type { GlobalConfig } from 'payload'

export const Alerts: GlobalConfig = {
  slug: 'alerts',
  label: 'Site Alerts & Announcements',
  access: {
    read: () => true,
  },
  fields: [
    {
      type: 'collapsible',
      label: 'Emergency Alert Banner',
      fields: [
        {
          name: 'emergencyActive',
          type: 'checkbox',
          label: 'Show Emergency Alert Banner',
          defaultValue: false,
        },
        {
          name: 'emergencyType',
          type: 'text',
          label: 'Emergency Type (e.g., Campus Advisory, Weather Update)',
          defaultValue: 'Advisory',
          admin: {
            condition: (data, siblingData) => Boolean(siblingData?.emergencyActive),
          },
        },
        {
          name: 'emergencyDate',
          type: 'text',
          label: 'Date / Time String (e.g., November 3, 2026 - 10:00 PM)',
          admin: {
            condition: (data, siblingData) => Boolean(siblingData?.emergencyActive),
          },
        },
        {
          name: 'emergencyText',
          type: 'textarea',
          label: 'Emergency Message Text',
          admin: {
            condition: (data, siblingData) => Boolean(siblingData?.emergencyActive),
          },
        },
        {
          name: 'emergencyLink',
          type: 'text',
          label: 'Emergency Info URL (e.g., https://www.usf.edu/usfalerts)',
          defaultValue: 'https://www.usf.edu/usfalerts',
          admin: {
            condition: (data, siblingData) => Boolean(siblingData?.emergencyActive),
          },
        },
        {
          name: 'emergencyLinkLabel',
          type: 'text',
          label: 'Emergency Link Text',
          defaultValue: 'usf.edu/usfalerts',
          admin: {
            condition: (data, siblingData) => Boolean(siblingData?.emergencyActive),
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Secondary Notification Banner',
      fields: [
        {
          name: 'secondaryActive',
          type: 'checkbox',
          label: 'Show Secondary Alert Banner',
          defaultValue: false,
        },
        {
          name: 'secondaryContent',
          type: 'richText',
          label: 'Secondary Banner Content',
          admin: {
            condition: (data, siblingData) => Boolean(siblingData?.secondaryActive),
          },
        },
      ],
    },
  ],
}

