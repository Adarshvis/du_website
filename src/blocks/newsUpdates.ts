import type { Block } from 'payload'
import { appearance } from './shared'
import { colorField } from '../globals/fields'

export const NewsUpdatesBlock: Block = {
  slug: 'newsUpdates',
  labels: {
    singular: 'News & Updates Block (Latest @DU)',
    plural: 'News & Updates Blocks',
  },
  fields: [
    {
      type: 'collapsible',
      label: 'Header & Section Title',
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'heading',
          type: 'text',
          label: 'Section Heading',
          defaultValue: 'Latest @DU',
        },
        {
          type: 'row',
          fields: [
            {
              name: 'headingAlignment',
              type: 'select',
              label: 'Heading Alignment',
              defaultValue: 'center',
              options: [
                { label: 'Center (Matches design)', value: 'center' },
                { label: 'Left', value: 'left' },
                { label: 'Right', value: 'right' },
              ],
              admin: { width: '33%' },
            },
            colorField('headingColor', 'Heading Custom Color (default: #4a044e)'),
            {
              name: 'headingSize',
              type: 'select',
              label: 'Heading Size',
              defaultValue: 'h2',
              options: [
                { label: 'Extra Large (H1 size)', value: 'h1' },
                { label: 'Large (H2 size - default)', value: 'h2' },
                { label: 'Medium (H3 size)', value: 'h3' },
              ],
              admin: { width: '33%' },
            },
          ],
        },
        {
          name: 'subheading',
          type: 'text',
          label: 'Subheading / Tagline (Optional)',
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Layout & Container Settings',
      admin: { initCollapsed: false },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'columnRatio',
              type: 'select',
              label: 'Columns Ratio',
              defaultValue: '62-38',
              options: [
                { label: 'Wide Left / Compact Right (62% / 38% - Matches Design)', value: '62-38' },
                { label: 'Equal Split (50% / 50%)', value: '50-50' },
                { label: 'Extra Wide Left (70% / 30%)', value: '70-30' },
              ],
              admin: { width: '33%' },
            },
            {
              name: 'cardHeight',
              type: 'number',
              label: 'Card Scrollable Height (px)',
              defaultValue: 420,
              admin: {
                width: '33%',
                description: 'Height of the scrollable list container (default: 420px).',
              },
            },
            {
              name: 'containerWidth',
              type: 'select',
              label: 'Container Width',
              defaultValue: 'container',
              options: [
                { label: 'Standard Container (1200px)', value: 'container' },
                { label: 'Wide Container (1400px)', value: 'wide' },
                { label: 'Full Width', value: 'full' },
              ],
              admin: { width: '34%' },
            },
          ],
        },
        {
          name: 'enableScrollbar',
          type: 'checkbox',
          label: 'Enable Scrollable Content Area with Custom Scrollbar',
          defaultValue: true,
          admin: {
            description: 'Shows smooth scrollbar when items exceed card height, matching the design.',
          },
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Left Column: Main Updates & Category Pills',
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'leftDefaultTab',
          type: 'text',
          label: 'Default Active Tab Label',
          defaultValue: 'Spotlight',
          admin: { description: 'e.g. Spotlight' },
        },
        {
          name: 'leftMaxItems',
          type: 'number',
          label: 'Maximum Items to Display',
          defaultValue: 8,
          admin: { width: '50%' },
        },
        {
          name: 'leftShowMetaBadge',
          type: 'checkbox',
          label: 'Show "posted on [Date]" badge below title',
          defaultValue: true,
          admin: { width: '50%' },
        },
        {
          name: 'leftTabs',
          type: 'array',
          label: 'Left Filter Pills / Tabs',
          admin: {
            description: 'Define category filter pills above the left card. Auto-fetches news matching the category.',
          },
          fields: [
            { name: 'label', type: 'text', required: true, label: 'Pill Label (e.g. Spotlight, Lecture Series, In Media, View All)' },
            { name: 'category', type: 'text', label: 'Category Filter (matches News collection category; leave empty to show all)' },
            {
              name: 'isLink',
              type: 'checkbox',
              label: 'Act as a direct page link (e.g. "View All" linking to /news)',
              defaultValue: false,
            },
            {
              name: 'linkUrl',
              type: 'text',
              label: 'Destination URL (when Act as direct link is checked)',
              admin: { condition: (_, s) => Boolean(s?.isLink) },
            },
            {
              name: 'newTab',
              type: 'checkbox',
              label: 'Open in new tab',
              admin: { condition: (_, s) => Boolean(s?.isLink) },
            },
          ],
        },
        {
          name: 'leftManualItems',
          type: 'array',
          label: 'Manual Notices / Fallback Items (Optional)',
          admin: {
            description: 'Custom notices to display if the News collection has no matching items for the selected category.',
          },
          fields: [
            { name: 'title', type: 'text', required: true, label: 'Notice / Article Title' },
            { name: 'date', type: 'date', label: 'Date' },
            { name: 'category', type: 'text', label: 'Category (e.g. Spotlight)' },
            { name: 'metaText', type: 'text', label: 'Meta text (e.g. posted on Oct 7, 2026)' },
            { name: 'url', type: 'text', label: 'Link URL (e.g. /news/notice-1)' },
            { name: 'newTab', type: 'checkbox', label: 'Open in new tab' },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Right Column: Tabs & Quick Updates / Events',
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'rightDefaultTab',
          type: 'text',
          label: 'Default Active Tab Label',
          defaultValue: 'Latest',
          admin: { description: 'e.g. Latest' },
        },
        {
          name: 'rightMaxItems',
          type: 'number',
          label: 'Maximum Items to Display',
          defaultValue: 8,
          admin: { width: '50%' },
        },
        {
          name: 'rightTabs',
          type: 'array',
          label: 'Right Card Header Tabs',
          admin: {
            description: 'Header tabs inside the right card. Switching to "Events" fetches from Events collection!',
          },
          fields: [
            { name: 'label', type: 'text', required: true, label: 'Tab Label (e.g. Latest, Press Release, Events, Notifications)' },
            {
              name: 'sourceType',
              type: 'select',
              label: 'Data Source',
              defaultValue: 'latest_news',
              options: [
                { label: 'Latest News (All published news)', value: 'latest_news' },
                { label: 'News by Category (e.g. Press Release, Notifications)', value: 'news_category' },
                { label: 'Upcoming Events (From Events Collection)', value: 'events' },
                { label: 'Direct Link (Opens URL)', value: 'link' },
              ],
            },
            {
              name: 'category',
              type: 'text',
              label: 'Category Name (for "News by Category")',
              admin: { condition: (_, s) => s?.sourceType === 'news_category' },
            },
            {
              name: 'linkUrl',
              type: 'text',
              label: 'Destination URL (for "Direct Link")',
              admin: { condition: (_, s) => s?.sourceType === 'link' },
            },
            {
              name: 'newTab',
              type: 'checkbox',
              label: 'Open in new tab',
              admin: { condition: (_, s) => s?.sourceType === 'link' },
            },
          ],
        },
        {
          name: 'rightManualItems',
          type: 'array',
          label: 'Manual Right Items (Optional)',
          admin: {
            description: 'Custom items to display if collections have no matching entries.',
          },
          fields: [
            { name: 'title', type: 'text', required: true, label: 'Title' },
            { name: 'date', type: 'date', label: 'Date' },
            { name: 'tabLabel', type: 'text', label: 'Associated Tab Label (e.g. Latest, Events)' },
            { name: 'url', type: 'text', label: 'Link URL' },
            { name: 'newTab', type: 'checkbox', label: 'Open in new tab' },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Styling, Colors & Customization',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            colorField('sectionBgColor', 'Section Background Color'),
            colorField('cardBgColor', 'Card Background Color (default: #ffffff)'),
            colorField('cardBorderColor', 'Card Border Color (default: #f1f5f9)'),
          ],
        },
        {
          type: 'row',
          fields: [
            colorField('activePillBg', 'Active Filter Pill Background (default: #f3e8ff)'),
            colorField('activePillTextColor', 'Active Filter Pill Text Color (default: #581c87)'),
            colorField('inactivePillTextColor', 'Inactive Pill Text Color (default: #475569)'),
          ],
        },
        {
          type: 'row',
          fields: [
            colorField('dateDayColor', 'Date Day Number Color (default: #1e293b)'),
            colorField('dateMonthColor', 'Date Month Text Color (default: #64748b)'),
            colorField('itemTitleColor', 'Item Title Color (default: #1e293b)'),
          ],
        },
        {
          type: 'row',
          fields: [
            colorField('itemTitleHoverColor', 'Item Title Hover Color (default: #741f47)'),
            colorField('metaBadgeBg', 'Meta Badge Background (default: #f8fafc)'),
            colorField('metaBadgeBorder', 'Meta Badge Border Color (default: #e2e8f0)'),
          ],
        },
        {
          type: 'row',
          fields: [
            colorField('metaBadgeTextColor', 'Meta Badge Text Color (default: #64748b)'),
            colorField('scrollbarColor', 'Scrollbar Accent Color (default: #d946ef)'),
            {
              name: 'cardShadow',
              type: 'select',
              label: 'Card Shadow Elevation',
              defaultValue: 'medium',
              options: [
                { label: 'None', value: 'none' },
                { label: 'Subtle / Light', value: 'light' },
                { label: 'Medium (Matches Design)', value: 'medium' },
                { label: 'Elevated / Strong', value: 'strong' },
              ],
              admin: { width: '33%' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'cardBorderRadius',
              type: 'number',
              label: 'Card Border Radius (px)',
              defaultValue: 16,
              admin: { width: '50%' },
            },
            {
              name: 'sectionPaddingY',
              type: 'number',
              label: 'Section Vertical Padding (px)',
              defaultValue: 48,
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    ...appearance(),
  ],
}
