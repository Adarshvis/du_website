import type { Block, Field } from 'payload'
import { uqBlockFields, iconField, subTable } from './shared'
import { uqEditor, uqInlineEditor } from './richtext'

const G = 'Template 4 · Interactive & forms'

/**
 * Accordion block (`.c-accordion-block`, `proto-ox/components/ui/accordion.html`).
 * Two-column desktop layout: intro column with h2 and "Expand all" toggle;
 * right column with collapsible items.
 */
export const UqAccordion: Block = {
  slug: 'uqAccordion',
  interfaceName: 'UqAccordionBlock',
  labels: { singular: 'T4 · Accordion', plural: 'T4 · Accordions' },
  admin: { group: G },
  fields: uqBlockFields([
    {
      type: 'row',
      fields: [
        {
          name: 'variant',
          type: 'select',
          label: 'Layout',
          defaultValue: 'block',
          admin: { width: '50%' },
          options: [
            { label: 'Block — intro column + items (.c-accordion-block)', value: 'block' },
            { label: 'Plain list only (.c-accordion.c-accordion--plain — inside prose / tabs)', value: 'plain' },
          ],
        },
        {
          name: 'itemLevel',
          type: 'select',
          label: 'Item heading level (.c-accordion__heading)',
          defaultValue: 'h3',
          admin: { width: '50%' },
          options: ['h3', 'h4'].map((v) => ({ label: v, value: v })),
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'title', type: 'text', label: 'Intro title (h2.c-accordion-block__intro)', admin: { width: '60%' } },
        { name: 'showExpandAll', type: 'checkbox', label: 'Show "Expand all" toggle (.c-toggle)', defaultValue: true, admin: { width: '40%' } },
      ],
    },
    {
      name: 'intro',
      type: 'richText',
      editor: uqEditor,
      label: 'Intro text (.c-prose)',
      admin: { description: 'Appears in the left intro column below the title.' },
    },
    {
      name: 'items',
      type: 'array',
      label: 'Accordion items (.c-accordion__item)',
      required: true,
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'heading', type: 'text', required: true, label: 'Item trigger / title', admin: { width: '70%' } },
            { name: 'openByDefault', type: 'checkbox', label: 'Open by default', defaultValue: false, admin: { width: '30%' } },
          ],
        },
        {
          name: 'content',
          type: 'richText',
          editor: uqEditor,
          required: true,
          label: 'Item panel content (.c-accordion__content)',
        },
      ],
    },
  ]),
}

/**
 * Contact / enquiry form block (`.c-form`, `proto-ox/components/ui/form.html`).
 * Configurable form fields, client-side validation hints, action URL, and notices.
 */
export const UqContactForm: Block = {
  slug: 'uqContactForm',
  interfaceName: 'UqContactFormBlock',
  labels: { singular: 'T4 · Contact form', plural: 'T4 · Contact forms' },
  admin: { group: G },
  fields: uqBlockFields([
    {
      type: 'row',
      fields: [
        { name: 'panel', type: 'checkbox', label: 'Wrap in a white panel (.p-panel)', defaultValue: true, admin: { width: '25%' } },
        { name: 'panelTitle', type: 'text', label: 'Panel title (h2.p-panel__title)', admin: { width: '45%' } },
        { name: 'idPrefix', type: 'text', label: 'Element id prefix (unique per page)', defaultValue: 'cf', admin: { width: '30%' } },
      ],
    },
    { name: 'requiredNote', type: 'text', label: 'Required-fields note (p.p-form-note; the "*" is rendered as an aria-hidden span)', defaultValue: 'Fields marked * are required.' },
    {
      name: 'intro',
      type: 'richText',
      editor: uqEditor,
      label: 'Intro prose above form (optional)',
    },
    {
      type: 'row',
      fields: [
        { name: 'action', type: 'text', label: 'Form action URL', defaultValue: '#', admin: { width: '50%' } },
        {
          name: 'method',
          type: 'select',
          label: 'Method',
          defaultValue: 'post',
          admin: { width: '50%' },
          options: [
            { label: 'POST', value: 'post' },
            { label: 'GET', value: 'get' },
          ],
        },
      ],
    },
    {
      name: 'fields',
      type: 'array',
      label: 'Form fields',
      dbName: subTable('flds'),
      required: true,
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text', required: true, label: 'Machine name (attribute)', admin: { width: '35%' } },
            { name: 'label', type: 'text', required: true, label: 'Label', admin: { width: '35%' } },
            {
              name: 'fieldType',
              type: 'select',
              label: 'Type',
              defaultValue: 'text',
              admin: { width: '30%' },
              options: [
                { label: 'Text input', value: 'text' },
                { label: 'Email input', value: 'email' },
                { label: 'Phone input', value: 'tel' },
                { label: 'Select dropdown', value: 'select' },
                { label: 'Radio buttons', value: 'radio' },
                { label: 'Textarea (multiline)', value: 'textarea' },
                { label: 'Consent checkbox (single)', value: 'checkbox' },
                { label: 'Checkbox group (fieldset .p-checks)', value: 'checkboxes' },
                { label: 'File upload (.p-file)', value: 'file' },
              ],
            },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'required', type: 'checkbox', label: 'Required field', defaultValue: false, admin: { width: '25%' } },
            { name: 'halfWidth', type: 'checkbox', label: 'Half width (2-column row)', defaultValue: false, admin: { width: '25%' } },
            { name: 'placeholder', type: 'text', label: 'Placeholder', admin: { width: '25%' } },
            { name: 'hint', type: 'text', label: 'Help / hint text', admin: { width: '25%' } },
          ],
        },
        { name: 'error', type: 'text', label: 'Error message (data-error / .c-field__error) for required fields' },
        {
          type: 'row',
          fields: [
            { name: 'autocomplete', type: 'text', label: 'autocomplete attr (e.g. given-name, email)', admin: { width: '25%' } },
            { name: 'rows', type: 'number', label: 'Rows (textarea)', admin: { width: '15%' } },
            { name: 'maxLength', type: 'number', label: 'Max length', admin: { width: '15%' } },
            { name: 'accept', type: 'text', label: 'accept (file, e.g. .pdf,.docx)', admin: { width: '20%' } },
            { name: 'emptyOption', type: 'text', label: 'Empty first option (select, e.g. "Please select")', admin: { width: '25%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'linkLabel', type: 'text', label: 'Link appended to the label (consent, e.g. "privacy notice")', admin: { width: '50%' } },
            { name: 'linkUrl', type: 'text', label: 'Link URL', admin: { width: '50%' } },
          ],
        },
        {
          name: 'options',
          type: 'array',
          label: 'Options (select, radio & checkbox group)',
          dbName: subTable('opts'),
          admin: {
            condition: (_: any, s: any) => ['select', 'radio', 'checkboxes'].includes(s?.fieldType),
            initCollapsed: true,
          },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', type: 'text', required: true, label: 'Display label', admin: { width: '45%' } },
                { name: 'value', type: 'text', required: true, label: 'Value', admin: { width: '35%' } },
                { name: 'checked', type: 'checkbox', label: 'Checked', defaultValue: false, admin: { width: '20%' } },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'submitLabel', type: 'text', label: 'Submit button label', defaultValue: 'Send enquiry', admin: { width: '35%' } },
        { ...iconField('submitIcon', 'Submit icon', 'chevron-right'), admin: { width: '25%' } } as Field,
        { name: 'showReset', type: 'checkbox', label: 'Show "Clear form" button', defaultValue: true, admin: { width: '20%' } },
        { name: 'resetLabel', type: 'text', label: 'Reset button label', defaultValue: 'Clear form', admin: { width: '20%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'successMessage', type: 'text', label: 'Success message', defaultValue: 'Thank you for your enquiry. We will reply shortly.', admin: { width: '50%' } },
        { name: 'errorMessage', type: 'text', label: 'Validation error message', defaultValue: 'Please correct the errors in the form and try again.', admin: { width: '50%' } },
      ],
    },
    { name: 'errorTitle', type: 'text', label: 'Error summary title (.p-error-summary__title)', defaultValue: 'There is a problem' },
    { name: 'successTitle', type: 'text', label: 'Success panel title (.p-form-success__title, check icon)' },
    { name: 'successBody', type: 'richText', editor: uqInlineEditor, label: 'Success panel text (bold allowed; empty = success message above)' },
    { name: 'restartLabel', type: 'text', label: '"Send another" button (.c-text-link, data-form-restart; empty = none)' },
  ]),
}

/**
 * Sidenav & in-page table of contents (`.c-sidenav`, `.c-toc`, `proto-ox/components/ui/sidenav.html`).
 * Multi-level sub-navigation bar with mobile disclosure toggle and optional TOC.
 */
export const UqSidenav: Block = {
  slug: 'uqSidenav',
  interfaceName: 'UqSidenavBlock',
  labels: { singular: 'T4 · Sidenav navigation', plural: 'T4 · Sidenav navigations' },
  admin: { group: G },
  fields: uqBlockFields([
    {
      type: 'row',
      fields: [
        { name: 'sectionTitle', type: 'text', required: true, label: 'Section title (h2.c-sidenav__title)', admin: { width: '40%' } },
        { name: 'sectionUrl', type: 'text', label: 'Section title URL', defaultValue: '#', admin: { width: '30%' } },
        { name: 'mobileToggle', type: 'text', label: 'Mobile toggle button label', defaultValue: 'In this section', admin: { width: '30%' } },
      ],
    },
    { name: 'sticky', type: 'checkbox', label: 'Keep the navigation in view while scrolling (desktop)', defaultValue: false },
    {
      name: 'navItems',
      type: 'array',
      label: 'Navigation links (.c-sidenav__list)',
      dbName: subTable('nav'),
      required: true,
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, label: 'Link label', admin: { width: '45%' } },
            { name: 'url', type: 'text', required: true, label: 'URL', admin: { width: '35%' } },
            { name: 'isCurrent', type: 'checkbox', label: 'Current page', defaultValue: false, admin: { width: '20%' } },
          ],
        },
        {
          name: 'subItems',
          type: 'array',
          label: 'Sub-links (.c-sidenav__sub)',
          dbName: subTable('sub'),
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', type: 'text', required: true, label: 'Sub-link label', admin: { width: '45%' } },
                { name: 'url', type: 'text', required: true, label: 'URL', admin: { width: '35%' } },
                { name: 'isCurrent', type: 'checkbox', label: 'Current page', defaultValue: false, admin: { width: '20%' } },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'On this page Table of Contents (.c-toc)',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'showToc', type: 'checkbox', label: 'Show "On this page" TOC', defaultValue: false, admin: { width: '30%' } },
            { name: 'tocTitle', type: 'text', label: 'TOC heading', defaultValue: 'On this page', admin: { width: '70%' } },
          ],
        },
        {
          name: 'tocItems',
          type: 'array',
          label: 'TOC jump links (e.g. #overview)',
          dbName: subTable('toc'),
          admin: { initCollapsed: true },
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'label', type: 'text', required: true, label: 'Anchor label', admin: { width: '50%' } },
                { name: 'url', type: 'text', required: true, label: 'Anchor link (#id)', admin: { width: '50%' } },
              ],
            },
          ],
        },
      ],
    },
  ]),
}

export const uqInteractiveBlocks: Block[] = [UqAccordion, UqContactForm, UqSidenav]
