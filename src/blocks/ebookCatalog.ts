import type { Block, Field } from 'payload'
import { appearance, media } from './shared'
import { COLOR_PICKER } from '../globals/fields'
import { ICON_PICKER, withLucideOptions } from '../lib/lucideIcons'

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
 * E-Books / Digital Library Catalog Block
 * Displays an interactive catalog of digital books/resources with live search,
 * Grid/List view toggle, book covers, category badges, Read Now & Download actions, and pagination.
 */
export const EbookCatalogBlock: Block = {
  slug: 'ebookCatalog',
  labels: {
    singular: 'E-Books / Digital Library Catalog',
    plural: 'E-Books / Digital Library Catalogs',
  },
  fields: [
    // Section Header (Optional)
    {
      type: 'row',
      fields: [
        {
          name: 'heading',
          type: 'text',
          label: 'Section Heading (e.g. Digital Library, Featured E-Books)',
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

    // Search & View Controls Bar
    {
      type: 'collapsible',
      label: 'Search, View Toggle & Pagination Controls',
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
              admin: { width: '33%' },
            },
            {
              name: 'searchPlaceholder',
              type: 'text',
              label: 'Search Placeholder Text',
              defaultValue: 'Search for e-books...',
              admin: {
                width: '33%',
                condition: (_, s) => Boolean(s?.enableSearch),
              },
            },
            {
              name: 'searchButtonText',
              type: 'text',
              label: 'Search Button Text',
              defaultValue: 'Search',
              admin: {
                width: '34%',
                condition: (_, s) => Boolean(s?.enableSearch),
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'enableViewToggle',
              type: 'checkbox',
              label: 'Show Grid / List View Toggle',
              defaultValue: true,
              admin: { width: '33%' },
            },
            {
              name: 'defaultView',
              type: 'select',
              label: 'Default View Mode',
              defaultValue: 'grid',
              options: [
                { label: 'Grid View (Cards)', value: 'grid' },
                { label: 'List View (Rows)', value: 'list' },
              ],
              admin: { width: '33%' },
            },
            {
              name: 'itemsPerPage',
              type: 'number',
              label: 'Items Per Page (Pagination)',
              defaultValue: 8,
              admin: { width: '34%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'enablePagination',
              type: 'checkbox',
              label: 'Enable Pagination',
              defaultValue: true,
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },

    // Layout & Card Styling
    {
      type: 'row',
      fields: [
        {
          name: 'columns',
          type: 'select',
          label: 'Grid Columns (Desktop)',
          defaultValue: '4',
          options: [
            { label: '2 Columns', value: '2' },
            { label: '3 Columns', value: '3' },
            { label: '4 Columns (Matches design)', value: '4' },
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

    // E-Books Array
    {
      name: 'items',
      type: 'array',
      label: 'E-Books & Digital Resources',
      minRows: 1,
      admin: {
        initCollapsed: true,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'title',
              type: 'text',
              required: true,
              label: 'Book Title (e.g. Data Science Essentials)',
              admin: { width: '55%' },
            },
            {
              name: 'category',
              type: 'text',
              label: 'Category Tag (e.g. Computer Science, Science, Social Sciences)',
              admin: { width: '45%' },
            },
          ],
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Short Description / Summary',
        },
        media('coverImage', 'Book Cover Image (Optional - generates realistic 3D book cover if empty)'),
        {
          type: 'collapsible',
          label: 'Generated Cover Options (Used if no image is uploaded)',
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'coverTheme',
                  type: 'select',
                  label: 'Cover Color Theme',
                  defaultValue: 'auto',
                  options: [
                    { label: 'Auto (Based on book title / category)', value: 'auto' },
                    { label: 'Navy Blue (Computer Science)', value: 'navy' },
                    { label: 'Cream / Pale Gold (Physics)', value: 'cream' },
                    { label: 'Wine / Burgundy (History / Research)', value: 'wine' },
                    { label: 'Emerald Green (Environmental Science)', value: 'green' },
                    { label: 'Slate Blue (Database)', value: 'slate' },
                    { label: 'Warm Beige (Exam Guide)', value: 'beige' },
                    { label: 'Custom Hex', value: 'custom' },
                  ],
                  admin: { width: '33%' },
                },
                hexField('customCoverBg', 'Custom Cover Background Color', (_, s) => s?.coverTheme === 'custom', '#102A43', { width: '33%' }),
                hexField('customCoverText', 'Custom Cover Text Color', (_, s) => s?.coverTheme === 'custom', '#FFFFFF', { width: '34%' }),
              ],
            },
            {
              name: 'coverIcon',
              type: 'select',
              label: 'Cover Icon / Graphic',
              defaultValue: 'auto',
              admin: { ...ICON_PICKER },
              options: withLucideOptions([
                { label: 'Auto (Matches category)', value: 'auto' },
                { label: 'Network Mesh (Data Science / AI)', value: 'network' },
                { label: 'Atom Orbit (Physics / Science)', value: 'atom' },
                { label: 'Monument / Heritage (History)', value: 'monument' },
                { label: 'Circuit / Chip (Machine Learning)', value: 'circuit' },
                { label: 'Earth & Leaves (Environmental)', value: 'earth' },
                { label: 'Database Storage (Database Systems)', value: 'database' },
                { label: 'Trophy & Books (Exam Guide)', value: 'trophy' },
                { label: 'Bar Chart & Magnifier (Research)', value: 'chart' },
                { label: 'Open Book', value: 'book' },
              ]),
            },
          ],
        },
        // Action Buttons
        {
          type: 'row',
          fields: [
            {
              name: 'readUrl',
              type: 'text',
              label: '"Read Now" Link / Reader URL',
              defaultValue: '#',
              admin: { width: '40%' },
            },
            {
              name: 'readButtonText',
              type: 'text',
              label: 'Read Button Text',
              defaultValue: 'Read Now',
              admin: { width: '35%' },
            },
            {
              name: 'readNewTab',
              type: 'checkbox',
              label: 'Open in new tab',
              defaultValue: true,
              admin: { width: '25%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'showDownload',
              type: 'checkbox',
              label: 'Show Download Button',
              defaultValue: true,
              admin: { width: '35%' },
            },
            {
              name: 'downloadUrl',
              type: 'text',
              label: 'Download File / PDF URL',
              admin: {
                width: '65%',
                condition: (_, s) => Boolean(s?.showDownload),
              },
            },
          ],
        },
      ],
    },

    // Visual Customization & Color Palette (Collapsible)
    {
      type: 'collapsible',
      label: '🎨 All Colors & Styling (Buttons, Badges, Text, Cards, Search Bar, etc.)',
      admin: { initCollapsed: true },
      fields: [
        // Buttons & Accent Colors
        {
          type: 'row',
          fields: [
            hexField('buttonBgColor', '"Read Now" & Search Button Color (default: #5B1425)', undefined, '#5B1425', { width: '33%' }),
            hexField('buttonTextColor', 'Button Text Color (default: #FFFFFF)', undefined, '#FFFFFF', { width: '33%' }),
            hexField('buttonHoverBg', 'Button Hover Color (default: #7B1D34)', undefined, '#7B1D34', { width: '34%' }),
          ],
        },

        // Category Tag Colors
        {
          type: 'row',
          fields: [
            hexField('tagBgColor', 'Category Badge Background (default: #FDE8E8)', undefined, '#FDE8E8', { width: '50%' }),
            hexField('tagTextColor', 'Category Badge Text Color (default: #5B1425)', undefined, '#5B1425', { width: '50%' }),
          ],
        },

        // Typography Colors
        {
          type: 'row',
          fields: [
            hexField('titleColor', 'Book Title Color (default: #1E293B)', undefined, '#1E293B', { width: '50%' }),
            hexField('descriptionColor', 'Description Color (default: #64748B)', undefined, '#64748B', { width: '50%' }),
          ],
        },

        // Card Styling
        {
          type: 'row',
          fields: [
            hexField('cardBgColor', 'Card Background Color (default: #FFFFFF)', undefined, '#FFFFFF', { width: '50%' }),
            hexField('cardBorderColor', 'Card Border Color (default: #EBE4E5)', undefined, '#EBE4E5', { width: '50%' }),
          ],
        },

        // Search Bar Styling
        {
          type: 'row',
          fields: [
            hexField('searchBarBg', 'Search Input Background (default: #FFFFFF)', undefined, '#FFFFFF', { width: '33%' }),
            hexField('searchBarBorder', 'Search Input Border (default: #E2E8F0)', undefined, '#E2E8F0', { width: '33%' }),
            hexField('searchBarTextColor', 'Search Input Text Color (default: #1E293B)', undefined, '#1E293B', { width: '34%' }),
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
