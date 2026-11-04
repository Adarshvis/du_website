import type { GlobalConfig } from 'payload'
import { colorField } from './fields'

const whenEmergency = { condition: (_: unknown, s: any) => Boolean(s?.emergencyActive) }

export const Alerts: GlobalConfig = {
  slug: 'alerts',
  label: 'Site Alerts & Announcements',
  access: { read: () => true },
  fields: [
    {
      type: 'collapsible',
      label: 'Emergency Alert Banner',
      fields: [
        { name: 'emergencyActive', type: 'checkbox', label: 'Show Emergency Alert Banner', defaultValue: false },
        { name: 'emergencyLabel', type: 'text', label: 'Heading Label (e.g. Emergency)', admin: whenEmergency },
        { name: 'emergencyType', type: 'text', label: 'Type (e.g. Campus Advisory)', admin: whenEmergency },
        { name: 'emergencyDate', type: 'text', label: 'Date / Time String', admin: whenEmergency },
        { name: 'emergencyText', type: 'textarea', label: 'Message', admin: whenEmergency },
        { name: 'emergencyLink', type: 'text', label: 'Info URL', admin: whenEmergency },
        { name: 'emergencyLinkLabel', type: 'text', label: 'Link Text', admin: whenEmergency },
        colorField('emergencyBackground', 'Background Color', whenEmergency.condition),
        colorField('emergencyTextColor', 'Text Color', whenEmergency.condition),
      ],
    },
    {
      type: 'collapsible',
      label: 'Secondary Notification Banner',
      fields: [
        { name: 'secondaryActive', type: 'checkbox', label: 'Show Secondary Alert Banner', defaultValue: false },
        {
          name: 'secondaryContent',
          type: 'richText',
          label: 'Secondary Banner Content',
          admin: { condition: (_: unknown, s: any) => Boolean(s?.secondaryActive) },
        },
        colorField('secondaryBackground', 'Background Color'),
        colorField('secondaryTextColor', 'Text Color'),
      ],
    },
  ],
}
