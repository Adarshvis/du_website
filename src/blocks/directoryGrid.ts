import type { Block, Field } from 'payload'
import { appearance } from './shared'
import { COLOR_PICKER } from '../globals/fields'

const HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
const validateHex = (v: unknown) =>
  !v || (typeof v === 'string' && HEX.test(v)) ? true : 'Use a hex color such as #5B1425 or #fff'

const hexField = (
  name: string,
  label: string,
  cond?: (data: any, siblingData: any) => boolean,
  placeholder = '#5B1425',
  adminExtra: Record<string, any> = {},
): Field => ({
  name,
  type: 'text',
  label,
  validate: validateHex,
  admin: {
    placeholder,
    description: 'Custom colour (pick or paste a hex, e.g. #5B1425).',
    ...(cond ? { condition: cond } : {}),
    ...adminExtra,
    ...COLOR_PICKER,
  },
})

/**
 * Directory Grid Block (A-Z / Categorized Cards)
 * Displays a searchable, filterable grid of cards grouped by letter or category
 * with badges, "View All" links, and customizable external/internal item links.
 */
export const DirectoryGridBlock: Block = {
  slug: 'directoryGrid',
  labels: {
    singular: 'Directory Grid (A-Z / Categorized Cards)',
    plural: 'Directory Grids (A-Z / Categorized Cards)',
  },
  fields: [
    // Section Header (Optional)
    {
      type: 'row',
      fields: [
        {
          name: 'heading',
          type: 'text',
          label: 'Section Heading (e.g. Colleges & Centres, Departments, Faculty)',
          admin: { width: '60%' },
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
          admin: { width: '40%' },
        },
      ],
    },
    {
      name: 'subheading',
      type: 'textarea',
      label: 'Section Subtitle / Description (optional)',
    },

    // Search and Category Filter Bar Controls
    {
      type: 'collapsible',
      label: 'Search & Category Filter Bar Controls',
      admin: { initCollapsed: false },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'enableSearch',
              type: 'checkbox',
              label: 'Show Search Bar',
              defaultValue: true,
              admin: { width: '50%' },
            },
            {
              name: 'searchPlaceholder',
              type: 'text',
              label: 'Search Input Placeholder',
              defaultValue: 'Search for a college...',
              admin: {
                width: '50%',
                condition: (_, s) => Boolean(s?.enableSearch),
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'enableFilter',
              type: 'checkbox',
              label: 'Show Category Filter Dropdown',
              defaultValue: true,
              admin: { width: '50%' },
            },
            {
              name: 'filterAllLabel',
              type: 'text',
              label: 'Default / "All" Option Label',
              defaultValue: 'All Colleges',
              admin: {
                width: '50%',
                condition: (_, s) => Boolean(s?.enableFilter),
              },
            },
          ],
        },
        {
          name: 'filterCategories',
          type: 'array',
          label: 'Custom Filter Categories (Optional - leave empty to auto-extract from items)',
          admin: {
            condition: (_, s) => Boolean(s?.enableFilter),
            initCollapsed: true,
          },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', type: 'text', required: true, label: 'Category Label (e.g. North Campus, Medical)', admin: { width: '50%' } },
                { name: 'value', type: 'text', label: 'Filter Value / Tag (matches item category)', admin: { width: '50%' } },
              ],
            },
          ],
        },
      ],
    },

    // Layout & Card Shape Settings
    {
      type: 'row',
      fields: [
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
          admin: { width: '33%' },
        },
        {
          name: 'cardRadius',
          type: 'select',
          label: 'Card Corner Rounding',
          defaultValue: '16px',
          options: [
            { label: 'Slightly rounded (8px)', value: '8px' },
            { label: 'Medium rounded (12px)', value: '12px' },
            { label: 'Large rounded (16px - Default)', value: '16px' },
            { label: 'Extra rounded (20px)', value: '20px' },
            { label: 'Pill rounded (28px)', value: '28px' },
          ],
          admin: { width: '33%' },
        },
        {
          name: 'cardShadow',
          type: 'select',
          label: 'Card Shadow',
          defaultValue: 'subtle',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Subtle (Default)', value: 'subtle' },
            { label: 'Medium', value: 'medium' },
          ],
          admin: { width: '34%' },
        },
      ],
    },

    // Directory Cards / Groups Array
    {
      name: 'groups',
      type: 'array',
      label: 'Directory Cards / Groups (e.g. A, B, C...)',
      minRows: 1,
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'badge',
              type: 'text',
              required: true,
              label: 'Letter / Badge (e.g. A, B, C, Med)',
              admin: { width: '30%' },
            },
            {
              name: 'badgeShape',
              type: 'select',
              label: 'Badge Shape',
              defaultValue: 'rounded-square',
              options: [
                { label: 'Rounded Square (Matches design)', value: 'rounded-square' },
                { label: 'Circle', value: 'circle' },
                { label: 'Square', value: 'square' },
              ],
              admin: { width: '35%' },
            },
            {
              name: 'showViewAll',
              type: 'checkbox',
              label: 'Show "View All" link',
              defaultValue: true,
              admin: { width: '35%' },
            },
          ],
        },
        {
          type: 'row',
          admin: { condition: (_, s) => Boolean(s?.showViewAll) },
          fields: [
            {
              name: 'viewAllText',
              type: 'text',
              label: 'View All Text',
              defaultValue: 'View All →',
              admin: { width: '40%' },
            },
            {
              name: 'viewAllUrl',
              type: 'text',
              label: 'View All URL',
              admin: { width: '40%' },
            },
            {
              name: 'viewAllNewTab',
              type: 'checkbox',
              label: 'Open in new tab',
              defaultValue: false,
              admin: { width: '20%' },
            },
          ],
        },
        {
          type: 'collapsible',
          label: 'Card Specific Color Overrides (Optional)',
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                hexField('customBadgeBg', 'Badge Background Color', undefined, '#5B1425', { width: '33%' }),
                hexField('customBadgeText', 'Badge Text Color', undefined, '#ffffff', { width: '33%' }),
                hexField('customCardBg', 'Card Background Color', undefined, '#FAF3F3', { width: '34%' }),
              ],
            },
          ],
        },
        // Items in this card
        {
          name: 'items',
          type: 'array',
          label: 'Card Items / Links',
          minRows: 1,
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'label',
                  type: 'text',
                  required: true,
                  label: 'Item Name (e.g. Acharya Narendra Dev College)',
                  admin: { width: '55%' },
                },
                {
                  name: 'url',
                  type: 'text',
                  required: true,
                  label: 'URL / Website',
                  admin: { width: '45%' },
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'isExternal',
                  type: 'checkbox',
                  label: 'Opens in new tab & show external icon ↗',
                  defaultValue: true,
                  admin: { width: '35%' },
                },
                {
                  name: 'category',
                  type: 'text',
                  label: 'Category / Tag (e.g. South Campus, Medical)',
                  admin: { width: '35%' },
                },
                {
                  name: 'description',
                  type: 'text',
                  label: 'Subtitle / Note (optional)',
                  admin: { width: '30%' },
                },
              ],
            },
          ],
        },
      ],
    },

    // Visual Customization & Color Palette (Collapsible)
    {
      type: 'collapsible',
      label: '🎨 All Colors & Styling (Text, Links, Badges, Cards, Search Bar, etc.)',
      admin: { initCollapsed: true },
      fields: [
        // Text & Link Colors
        {
          type: 'row',
          fields: [
            hexField('itemTextColor', 'Item / Link Text Color (default: #2D3748)', undefined, '#2D3748', { width: '33%' }),
            hexField('itemHoverColor', 'Item Hover Color (default: #5B1425)', undefined, '#5B1425', { width: '33%' }),
            {
              name: 'itemFontSize',
              type: 'select',
              label: 'Item Font Size',
              defaultValue: 'base',
              options: [
                { label: 'Small (14px)', value: 'small' },
                { label: 'Regular (15px)', value: 'base' },
                { label: 'Medium-Large (16px)', value: 'large' },
              ],
              admin: { width: '34%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'showExternalIcon',
              type: 'checkbox',
              label: 'Show External Link Icon (↗)',
              defaultValue: true,
              admin: { width: '50%' },
            },
            hexField('iconColor', 'External Icon Color (e.g. #8B1E3F)', undefined, '#8B1E3F', { width: '50%' }),
          ],
        },

        // Badge Colors
        {
          type: 'row',
          fields: [
            hexField('defaultBadgeBg', 'Default Badge Background Color (default: #5B1425)', undefined, '#5B1425', { width: '33%' }),
            hexField('defaultBadgeText', 'Default Badge Text Color (default: #FFFFFF)', undefined, '#FFFFFF', { width: '33%' }),
            {
              name: 'defaultBadgeShape',
              type: 'select',
              label: 'Default Badge Shape',
              defaultValue: 'rounded-square',
              options: [
                { label: 'Rounded Square', value: 'rounded-square' },
                { label: 'Circle', value: 'circle' },
                { label: 'Square', value: 'square' },
              ],
              admin: { width: '34%' },
            },
          ],
        },

        // View All Link Styling
        {
          type: 'row',
          fields: [
            hexField('viewAllColor', '"View All" Text Color (default: #5B1425)', undefined, '#5B1425', { width: '50%' }),
            hexField('viewAllHoverColor', '"View All" Hover Color (default: #8B1E3F)', undefined, '#8B1E3F', { width: '50%' }),
          ],
        },

        // Card Styling
        {
          type: 'row',
          fields: [
            hexField('cardBgColor', 'Card Background Color (default: #FAF3F3)', undefined, '#FAF3F3', { width: '33%' }),
            hexField('cardBorderColor', 'Card Border Color (default: #F0D5D8)', undefined, '#F0D5D8', { width: '33%' }),
            hexField('cardHeaderBg', 'Card Header Background (optional)', undefined, '#F5E8E9', { width: '34%' }),
          ],
        },

        // Search & Filter Bar Styling
        {
          type: 'row',
          fields: [
            hexField('searchBarBg', 'Search Bar Background (default: #FFFFFF)', undefined, '#FFFFFF', { width: '33%' }),
            hexField('searchBarBorder', 'Search Bar Border (default: #E2E8F0)', undefined, '#E2E8F0', { width: '33%' }),
            hexField('searchBarTextColor', 'Search Input Text Color (default: #1E293B)', undefined, '#1E293B', { width: '34%' }),
          ],
        },
        {
          type: 'row',
          fields: [
            hexField('filterBtnBg', 'Filter Button Background (default: #FFFFFF)', undefined, '#FFFFFF', { width: '33%' }),
            hexField('filterBtnTextColor', 'Filter Button Text Color (default: #5B1425)', undefined, '#5B1425', { width: '33%' }),
            hexField('filterBorderColor', 'Filter Button Border Color (default: #E2E8F0)', undefined, '#E2E8F0', { width: '34%' }),
          ],
        },

        // Section & Header Colors
        {
          type: 'row',
          fields: [
            hexField('sectionBgColor', 'Section Background Color (optional, e.g. #FFFFFF)', undefined, '#FFFFFF', { width: '33%' }),
            hexField('headingColor', 'Section Heading Color (default: #1E293B)', undefined, '#1E293B', { width: '33%' }),
            hexField('subheadingColor', 'Section Subtitle Color (default: #64748B)', undefined, '#64748B', { width: '34%' }),
          ],
        },
      ],
    },
    ...appearance(),
  ],
}
