import type { Block, Field } from 'payload'
import { appearance, media } from './shared'
import { COLOR_PICKER } from '../globals/fields'

const HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
const validateHex = (v: unknown) =>
  !v || (typeof v === 'string' && HEX.test(v)) ? true : 'Use a hex color such as #006747 or #fff'

const hexField = (name: string, label: string, cond?: (data: any, siblingData: any) => boolean): Field => ({
  name,
  type: 'text',
  label,
  validate: validateHex,
  admin: {
    description: 'Custom colour (pick or paste a hex, e.g. #29AFCE).',
    ...(cond ? { condition: cond } : {}),
    ...COLOR_PICKER,
  },
})

export const ProfileCardsBlock: Block = {
  slug: 'profileCards',
  labels: {
    singular: 'Profile / Placement Cards',
    plural: 'Profile / Placement Cards',
  },
  fields: [
    {
      name: 'eyebrow',
      type: 'text',
      label: 'Section Eyebrow / Tagline (e.g. STUDENT SUCCESS, PLACEMENTS)',
    },
    {
      name: 'heading',
      type: 'text',
      label: 'Section Heading (e.g. Student Placements, Notable Alumni, Our Team)',
    },
    {
      name: 'subtitle',
      type: 'textarea',
      label: 'Section Description / Subtitle',
    },
    {
      name: 'headingAlignment',
      type: 'select',
      label: 'Heading Alignment',
      defaultValue: 'left',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Center', value: 'center' },
        { label: 'Right', value: 'right' },
      ],
    },
    {
      name: 'columns',
      type: 'select',
      label: 'Grid Columns (Desktop)',
      defaultValue: '3',
      options: [
        { label: '2 Columns', value: '2' },
        { label: '3 Columns (Matches design)', value: '3' },
        { label: '4 Columns', value: '4' },
      ],
    },
    {
      name: 'showViewAll',
      type: 'checkbox',
      label: 'Show "View All" link / button in header',
      defaultValue: false,
    },
    {
      name: 'viewAllText',
      type: 'text',
      label: 'View-All Link Label (e.g. View All Placements)',
      admin: {
        condition: (_, s) => Boolean(s?.showViewAll),
      },
    },
    {
      name: 'viewAllUrl',
      type: 'text',
      label: 'View-All Link URL',
      admin: {
        condition: (_, s) => Boolean(s?.showViewAll),
      },
    },
    {
      type: 'collapsible',
      label: 'Card Visual Styling (Accent bar, avatar background, initials color)',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'accentLineColor',
          type: 'select',
          label: 'Name Underline Accent Color',
          defaultValue: 'sky',
          options: [
            { label: 'Sky / Cyan (#29AFCE) - Matches design', value: 'sky' },
            { label: 'Theme Primary (#652B7C / USF Green)', value: 'primary' },
            { label: 'Theme Secondary', value: 'secondary' },
            { label: 'Theme Accent / Gold', value: 'gold' },
            { label: 'Theme Alternate Accent / Apple Green', value: 'apple' },
            { label: 'Dark Slate (#102A43)', value: 'slate' },
            { label: 'Custom hex…', value: 'custom' },
          ],
        },
        hexField('accentLineColorCustom', 'Name Underline Accent Color (custom hex)', (_, s) => s?.accentLineColor === 'custom'),
        {
          name: 'avatarBgColor',
          type: 'select',
          label: 'Avatar Placeholder Background',
          defaultValue: 'gradient',
          options: [
            { label: 'Soft Slate Gradient - Matches design', value: 'gradient' },
            { label: 'Light Slate (#EEF2F6)', value: 'light-slate' },
            { label: 'Soft Sand (#F5EFF8 / #EDEBD1)', value: 'sand' },
            { label: 'Theme Primary', value: 'primary' },
            { label: 'White (#FFFFFF)', value: 'white' },
            { label: 'Custom hex…', value: 'custom' },
          ],
        },
        hexField('avatarBgColorCustom', 'Avatar Placeholder Background (custom hex)', (_, s) => s?.avatarBgColor === 'custom'),
        {
          name: 'avatarTextColor',
          type: 'select',
          label: 'Initials Text Color',
          defaultValue: 'dark-blue',
          options: [
            { label: 'Deep Blue / Slate (#102A43) - Matches design', value: 'dark-blue' },
            { label: 'Theme Primary (#652B7C / USF Green)', value: 'primary' },
            { label: 'Theme Secondary', value: 'secondary' },
            { label: 'White (#FFFFFF)', value: 'white' },
            { label: 'Custom hex…', value: 'custom' },
          ],
        },
        hexField('avatarTextColorCustom', 'Initials Text Color (custom hex)', (_, s) => s?.avatarTextColor === 'custom'),
      ],
    },
    {
      name: 'cards',
      type: 'array',
      label: 'Profile / Placement Cards',
      labels: {
        singular: 'Profile Card',
        plural: 'Profile Cards',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          label: 'Full Name (e.g. Priyal Gupta)',
        },
        {
          name: 'initials',
          type: 'text',
          label: 'Initials override (optional — auto-generated from Name if omitted, e.g. "PG")',
        },
        media('image', 'Profile Photo (optional — if omitted, shows styled initials avatar)'),
        {
          name: 'imageAlt',
          type: 'text',
          label: 'Photo Alt Text',
        },
        {
          name: 'role',
          type: 'text',
          label: 'Role / Designation / Company (e.g. SOFTWARE DEVELOPER @SAMARTH EGOV)',
        },
        {
          name: 'subtitle',
          type: 'text',
          label: 'Degree / University / Subtitle (e.g. M.Sc., University of Delhi)',
        },
        {
          name: 'badge',
          type: 'text',
          label: 'Optional Badge / Package / Year (e.g. "Placed", "32 LPA", "Batch 2024")',
        },
        {
          name: 'bio',
          type: 'textarea',
          label: 'Short Bio / Note (optional)',
        },
        {
          name: 'showLink',
          type: 'checkbox',
          label: 'Show "View Profile" link',
          defaultValue: true,
        },
        {
          name: 'linkLabel',
          type: 'text',
          label: 'Link Label',
          defaultValue: 'View Profile',
          admin: {
            condition: (_, s) => s?.showLink !== false,
          },
        },
        {
          name: 'linkUrl',
          type: 'text',
          label: 'Link URL (e.g. /profiles/priyal-gupta or LinkedIn profile)',
          admin: {
            condition: (_, s) => s?.showLink !== false,
          },
        },
        {
          name: 'isExternal',
          type: 'checkbox',
          label: 'Open in new tab',
          defaultValue: false,
          admin: {
            condition: (_, s) => s?.showLink !== false,
          },
        },
      ],
    },
    ...appearance(),
  ],
}
