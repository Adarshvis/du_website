import type { GlobalConfig } from 'payload'
import { colorField, linkFields } from './fields'

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Footer & Legal Information',
  access: { read: () => true },
  fields: [
    { name: 'universityName', type: 'text', label: 'University Name (logo alt text)' },
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Footer Logo (falls back to Site Settings logo)' },
    { name: 'address', type: 'textarea', label: 'Address (one line per row)' },
    { name: 'phone', type: 'text', label: 'Phone' },
    { name: 'connectLabel', type: 'text', label: 'Social Heading (e.g. Connect with us:)' },
    {
      name: 'socialLinks',
      type: 'array',
      label: 'Social Media Links',
      fields: [
        {
          name: 'platform',
          type: 'select',
          required: true,
          options: ['facebook', 'x', 'youtube', 'linkedin', 'instagram'],
        },
        { name: 'url', type: 'text', required: true },
      ],
    },
    { name: 'navLinks', type: 'array', label: 'Footer Navigation Links', fields: linkFields },
    { name: 'copyrightNotice', type: 'text', label: 'Copyright Line' },
    { name: 'maintainedByPrefix', type: 'text', label: 'Maintained-by Text (e.g. This website is maintained by)' },
    { name: 'maintainedByLabel', type: 'text', label: 'Maintained-by Link Text' },
    { name: 'maintainedByEmail', type: 'text', label: 'Maintained-by Email' },
    { name: 'legalLinks', type: 'array', label: 'Bottom Legal / Policy Links', fields: linkFields },
    colorField('backgroundColor', 'Background Color'),
    colorField('textColor', 'Text / Link Color'),
  ],
}
