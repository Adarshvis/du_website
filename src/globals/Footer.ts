import type { GlobalConfig } from 'payload'
import { colorField, linkFields } from './fields'
import { gradientDirections } from './Header'

const isGradient = (data: any) => data?.backgroundStyle === 'gradient'
const hasMap = (data: any) => data?.mapMode !== 'none' && data?.mapMode !== 'openstreetmap'
const isOsm = (data: any) => data?.mapMode === 'openstreetmap'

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
    {
      type: 'collapsible',
      label: 'Footer Appearance',
      admin: {
        initCollapsed: true,
        description: 'Everything here is optional. Empty colors and "Default" options keep the original USF look.',
      },
      fields: [
        {
          name: 'backgroundStyle',
          type: 'select',
          label: 'Background Style',
          defaultValue: 'solid',
          options: [
            { label: 'Solid color', value: 'solid' },
            { label: 'Gradient', value: 'gradient' },
          ],
        },
        colorField('backgroundColor', 'Background Color (gradient start)'),
        colorField('backgroundColorEnd', 'Gradient End Color', isGradient),
        {
          name: 'gradientDirection',
          type: 'select',
          label: 'Gradient Direction',
          defaultValue: 'down',
          options: gradientDirections,
          admin: { condition: isGradient },
        },
        colorField('textColor', 'Text Color (also used for links when Link Color is empty)'),
        colorField('linkColor', 'Link Color'),
        colorField('linkHoverColor', 'Link Hover Color'),
        colorField('headingColor', 'Heading Color (e.g. "Connect with us:")'),
        colorField('iconColor', 'Social Icon Color'),
        colorField('dividerColor', 'Divider Color (lines around the footer links and between legal links)'),
        colorField('bottomBarBackgroundColor', 'Legal Area Background (copyright / policy links block)'),
        colorField('bottomBarTextColor', 'Legal Area Text & Link Color'),
        {
          name: 'mapMode',
          type: 'select',
          label: 'Side Image / Map (desktop only)',
          defaultValue: 'default',
          options: [
            { label: 'Default (USF Florida locations map)', value: 'default' },
            { label: 'Custom image', value: 'custom' },
            { label: 'OpenStreetMap (interactive)', value: 'openstreetmap' },
            { label: 'None', value: 'none' },
          ],
        },
        {
          name: 'mapImage',
          type: 'upload',
          relationTo: 'media',
          label: 'Custom Side Image',
          filterOptions: { mimeType: { contains: 'image' } },
          admin: {
            condition: (data) => data?.mapMode === 'custom',
            description: 'Transparent PNG/SVG works best. Leave empty to keep the default map.',
          },
        },
        {
          name: 'mapOpacity',
          type: 'number',
          label: 'Side Image Opacity (%)',
          min: 0,
          max: 100,
          defaultValue: 100,
          admin: { condition: hasMap },
        },
        {
          name: 'mapPosition',
          type: 'select',
          label: 'Side Image Position',
          defaultValue: 'right',
          options: [
            { label: 'Right', value: 'right' },
            { label: 'Left', value: 'left' },
            { label: 'Center', value: 'center' },
          ],
          admin: { condition: hasMap },
        },
        {
          name: 'mapSize',
          type: 'select',
          label: 'Side Image Size',
          defaultValue: 'default',
          options: [
            { label: 'Default (fit)', value: 'default' },
            { label: 'Contain', value: 'contain' },
            { label: 'Cover (fill the footer)', value: 'cover' },
          ],
          admin: { condition: hasMap },
        },
        {
          name: 'osmLat',
          type: 'number',
          label: 'OSM Map Latitude',
          defaultValue: 28.6889,
          admin: {
            condition: isOsm,
            description: 'Centre latitude of the map (decimal degrees). University of Delhi North Campus ≈ 28.6889',
            step: 0.0001,
          },
        },
        {
          name: 'osmLng',
          type: 'number',
          label: 'OSM Map Longitude',
          defaultValue: 77.209,
          admin: {
            condition: isOsm,
            description: 'Centre longitude of the map (decimal degrees). University of Delhi North Campus ≈ 77.2090',
            step: 0.0001,
          },
        },
        {
          name: 'osmZoom',
          type: 'number',
          label: 'OSM Zoom Level (1 – 19)',
          defaultValue: 15,
          min: 1,
          max: 19,
          admin: {
            condition: isOsm,
            description: '15 = neighbourhood, 17 = street, 19 = building level',
          },
        },
        {
          name: 'osmHeight',
          type: 'number',
          label: 'Map Height (px, 150 – 600)',
          defaultValue: 300,
          min: 150,
          max: 600,
          admin: {
            condition: isOsm,
            description: 'Height of the interactive map panel on mobile / small screens. Desktop fills the footer height automatically.',
          },
        },
      ],
    },
  ],
}
