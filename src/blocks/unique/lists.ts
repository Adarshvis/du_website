/** Template 4 listing / collection blocks: tiles, cards, carousel, link grids & lists, news, events,
 *  search results, A–Z, gallery, contact cards, profile. */
import type { Block, Field } from 'payload'
import { tileItemsArray } from './heroes'
import { uqEditor } from './richtext'
import {
  columnsField,
  iconField,
  uqBadgesArray,
  uqBlockFields,
  uqButtonsArray,
  uqFiltersGroup,
  uqImage,
  uqLinkGroup,
  uqLinksArray,
  uqMetaArray,
  uqPagerGroup,
  uqTagsArray,
} from './shared'

const G = 'Template 4 · Lists & listings'
const manualOnly = (_: any, s: any) => !s?.source || s?.source === 'manual'
const autoOnly = (_: any, s: any) => Boolean(s?.source) && s?.source !== 'manual'

const emptyText = (def: string): Field => ({ name: 'emptyText', type: 'text', label: 'Text when there are no items', defaultValue: def })

export const UqTiles: Block = {
  slug: 'uqTiles',
  interfaceName: 'UqTilesBlock',
  labels: { singular: 'T4 · Image tiles', plural: 'T4 · Image tiles' },
  admin: { group: G },
  fields: uqBlockFields([tileItemsArray('items', 'Tiles (.c-tile, 3 per row ≥1024px)')]),
}

export const UqCardGrid: Block = {
  slug: 'uqCardGrid',
  interfaceName: 'UqCardGridBlock',
  labels: { singular: 'T4 · Card grid (teasers / news / people / courses)', plural: 'T4 · Card grids' },
  admin: { group: G },
  fields: uqBlockFields([
    {
      type: 'row',
      fields: [
        {
          name: 'source',
          type: 'select',
          label: 'Cards from',
          defaultValue: 'manual',
          admin: { width: '34%' },
          options: [
            { label: 'Manual cards (below)', value: 'manual' },
            { label: 'Latest News (date + reading-time badge, tags)', value: 'news' },
            { label: 'Upcoming Events (date + time badge, text, tags)', value: 'events' },
          ],
        },
        { name: 'limit', type: 'number', label: 'Number of cards', defaultValue: 4, min: 1, max: 48, admin: { width: '33%', condition: autoOnly } },
        { name: 'category', type: 'text', label: 'Only items with this category / tag', admin: { width: '33%', condition: autoOnly, description: 'Matches News category / uqTags or Events category / uqTags (case-insensitive). Empty = all.' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { ...columnsField('4'), admin: { width: '20%' } },
        {
          name: 'variant',
          type: 'select',
          label: 'Card style',
          defaultValue: 'default',
          admin: { width: '20%' },
          options: [
            { label: 'Teaser (3:2 image)', value: 'default' },
            { label: 'Person (1:1 image + role, .c-card--person)', value: 'person' },
          ],
        },
        {
          name: 'mediaFit',
          type: 'select',
          label: 'Image fit',
          defaultValue: 'cover',
          admin: { width: '20%' },
          options: [
            { label: 'Fill & crop (cover)', value: 'cover' },
            { label: 'Show full image / poster (framed contain)', value: 'framed' },
          ],
        },
        { name: 'tight', type: 'checkbox', label: 'Tight gap (.c-card-grid--tight)', defaultValue: false, admin: { width: '20%' } },
        { name: 'rules', type: 'checkbox', label: 'Rules between cards on mobile (hr.c-card-grid__rule)', defaultValue: false, admin: { width: '20%' } },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Cards (.c-card)',
      admin: { condition: manualOnly, initCollapsed: true },
      fields: [
        uqImage('image', 'Image (3:2; 1:1 for person cards). Optional — text-only card without.'),
        { name: 'title', type: 'text', required: true, label: 'Title (h3.c-card__title, stretched link)' },
        {
          type: 'row',
          fields: [
            { name: 'url', type: 'text', label: 'Link URL', admin: { width: '70%' } },
            { name: 'newTab', type: 'checkbox', label: 'New tab', defaultValue: false, admin: { width: '30%' } },
          ],
        },
        { name: 'kicker', type: 'text', label: 'Kicker above the title (p.c-card__meta, e.g. "BA (Hons) · Undergraduate")' },
        { name: 'text', type: 'textarea', label: 'Summary (p.c-card__text)' },
        { name: 'role', type: 'text', label: 'Role (p.c-card__role — person cards)' },
        uqBadgesArray('badges', 'Badge over the image (.c-card__badge)'),
        uqTagsArray('tags', 'Tags'),
        uqMetaArray('meta', 'Meta rows (ul.c-meta, e.g. clock "3 years")'),
        { name: 'play', type: 'checkbox', label: 'Show play button over the image (video card, .c-card__play)', defaultValue: false },
      ],
    },
    {
      type: 'collapsible',
      label: 'Finder UI: filters, A–Z letter filter, pagination',
      admin: { initCollapsed: true },
      fields: [
        uqFiltersGroup(),
        {
          name: 'azFilter',
          type: 'group',
          label: 'A–Z letter filter (.p-az-filter)',
          interfaceName: 'UqAzFilter',
          fields: [
            { name: 'enabled', type: 'checkbox', label: 'Show A–Z letter filter', defaultValue: false },
            {
              type: 'row',
              admin: { condition: (_: any, s: any) => Boolean(s?.enabled) },
              fields: [
                { name: 'label', type: 'text', label: 'Label', defaultValue: 'Browse A–Z', admin: { width: '34%' } },
                { name: 'param', type: 'text', label: 'Query param', defaultValue: 'letter', admin: { width: '33%' } },
                { name: 'letters', type: 'text', label: 'Letters with entries', defaultValue: 'ABCDEFGHJLMOPRSTWY', admin: { width: '33%', description: 'Other letters render as .is-empty. Empty = derive from card titles.' } },
              ],
            },
          ],
        },
        uqPagerGroup(12),
        emptyText('No items found.'),
      ],
    },
  ]),
}

export const UqCarousel: Block = {
  slug: 'uqCarousel',
  interfaceName: 'UqCarouselBlock',
  labels: { singular: 'T4 · Carousel', plural: 'T4 · Carousels' },
  admin: { group: G },
  fields: uqBlockFields([
    {
      type: 'row',
      fields: [
        {
          name: 'source',
          type: 'select',
          label: 'Slides from',
          defaultValue: 'manual',
          admin: { width: '34%' },
          options: [
            { label: 'Manual slides (below)', value: 'manual' },
            { label: 'Latest News', value: 'news' },
          ],
        },
        { name: 'limit', type: 'number', label: 'Number of slides', defaultValue: 8, min: 1, max: 24, admin: { width: '33%', condition: autoOnly } },
        { name: 'autoplay', type: 'number', label: 'Autoplay (ms, 0 = off)', defaultValue: 0, min: 0, admin: { width: '33%', description: 'data-carousel-autoplay' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'prevLabel', type: 'text', label: 'Previous button aria-label', defaultValue: 'Previous slides', admin: { width: '50%' } },
        { name: 'nextLabel', type: 'text', label: 'Next button aria-label', defaultValue: 'Next slides', admin: { width: '50%' } },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Slides (.c-carousel__slide)',
      admin: { condition: manualOnly, initCollapsed: true },
      fields: [
        uqImage('image', 'Image (3:2)'),
        { name: 'kicker', type: 'text', label: 'Kicker (span.c-carousel__date, e.g. Podcast)' },
        { name: 'title', type: 'text', required: true, label: 'Title (h3.h5)' },
        {
          type: 'row',
          fields: [
            { name: 'url', type: 'text', label: 'Link URL', admin: { width: '70%' } },
            { name: 'newTab', type: 'checkbox', label: 'New tab', defaultValue: false, admin: { width: '30%' } },
          ],
        },
      ],
    },
  ]),
}

export const UqLinkGrid: Block = {
  slug: 'uqLinkGrid',
  interfaceName: 'UqLinkGridBlock',
  labels: { singular: 'T4 · Link grid ("Pages in this section")', plural: 'T4 · Link grids' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      { name: 'title', type: 'text', label: 'Title (h2.c-link-grid__title)', defaultValue: 'Pages in this section' },
      uqLinksArray('links', 'Links (.c-link-grid__link, 1/2/3 columns)', { icon: 'chevron-circle-right' }),
    ],
    { head: false },
  ),
}

export const UqLinkList: Block = {
  slug: 'uqLinkList',
  interfaceName: 'UqLinkListBlock',
  labels: { singular: 'T4 · Link list (downloads / related / publications)', plural: 'T4 · Link lists' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      {
        type: 'row',
        fields: [
          { name: 'title', type: 'text', label: 'Heading (optional)', admin: { width: '50%' } },
          {
            name: 'titleStyle',
            type: 'select',
            label: 'Heading style',
            defaultValue: 'h2',
            admin: { width: '50%' },
            options: [
              { label: 'h2 (prose heading)', value: 'h2' },
              { label: 'h3.h5.u-heading (small)', value: 'h3small' },
              { label: 'h2.c-info-panel__heading / p-panel__title (in panels)', value: 'panel' },
            ],
          },
        ],
      },
      { name: 'intro', type: 'text', label: 'Kicker / subtitle above list (optional)' },
      {
        type: 'row',
        fields: [
          {
            name: 'style',
            type: 'select',
            label: 'List style',
            defaultValue: 'rules',
            admin: { width: '45%' },
            options: [
              { label: 'Ruled rows with trailing icon (.c-link-list--rules)', value: 'rules' },
              { label: 'Stacked links (.c-link-list)', value: 'plain' },
              { label: 'Text links with icon (.c-link-list > a.c-text-link)', value: 'textLinks' },
              { label: 'Directory cards (.c-link-list--directory)', value: 'directory' },
            ],
          },
          {
            name: 'columns',
            type: 'select',
            label: 'Columns (desktop)',
            defaultValue: '1',
            admin: { width: '30%' },
            options: [
              { label: '1 column', value: '1' },
              { label: '2 columns', value: '2' },
              { label: '3 columns', value: '3' },
            ],
          },
          {
            name: 'panel',
            type: 'checkbox',
            label: 'White card surface (.p-panel)',
            defaultValue: false,
            admin: { width: '25%' },
          },
        ],
      },
      {
        type: 'row',
        fields: [
          {
            name: 'initialCount',
            type: 'number',
            label: 'Items shown initially (0 = all)',
            defaultValue: 0,
            min: 0,
            max: 500,
            admin: { width: '30%' },
          },
          {
            name: 'viewMoreMode',
            type: 'select',
            label: '"View more" behaviour',
            defaultValue: 'link',
            admin: { width: '40%' },
            options: [
              { label: 'Open footer link URL (another page)', value: 'link' },
              { label: 'Expand remaining items in place', value: 'expand' },
            ],
          },
          {
            name: 'viewMoreLabel',
            type: 'text',
            label: '"View more" button label',
            defaultValue: 'View more',
            admin: { width: '30%' },
          },
        ],
      },
      {
        type: 'row',
        fields: [
          { name: 'searchable', type: 'checkbox', label: 'Show live search/filter bar', defaultValue: false, admin: { width: '35%' } },
          {
            name: 'searchPlaceholder',
            type: 'text',
            label: 'Search placeholder',
            defaultValue: 'Type to filter…',
            admin: { width: '65%', condition: (_: any, s: any) => Boolean(s?.searchable) },
          },
        ],
      },
      {
        name: 'items',
        type: 'array',
        label: 'Links',
        admin: { initCollapsed: true },
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'label', type: 'text', required: true, label: 'Label (underlined)', admin: { width: '50%' } },
              { name: 'url', type: 'text', required: true, label: 'URL', admin: { width: '35%' } },
              { name: 'newTab', type: 'checkbox', label: 'New tab', defaultValue: false, admin: { width: '15%' } },
            ],
          },
          {
            type: 'row',
            fields: [
              { name: 'date', type: 'text', label: 'Date badge (optional, e.g. 20 Nov)', admin: { width: '35%' } },
              { name: 'tag', type: 'text', label: 'Category tag (optional)', admin: { width: '40%' } },
              { name: 'isNew', type: 'checkbox', label: 'New badge', defaultValue: false, admin: { width: '25%' } },
            ],
          },
          {
            type: 'row',
            fields: [
              { name: 'em', type: 'text', label: 'Italic part after the label (em — e.g. journal title)', admin: { width: '40%' } },
              { name: 'suffix', type: 'text', label: 'Plain text after (e.g. ", 41(2), pp. 112–134.")', admin: { width: '35%' } },
              iconField('icon', 'Trailing icon', 'chevron-right', undefined, '25%'),
            ],
          },
          {
            type: 'row',
            fields: [
              { name: 'emInside', type: 'checkbox', label: 'Italic part is inside the underlined label (book titles)', defaultValue: false, admin: { width: '50%' } },
              { name: 'download', type: 'checkbox', label: 'Download link (adds the download attribute)', defaultValue: false, admin: { width: '50%' } },
            ],
          },
        ],
      },
      uqLinkGroup('more', 'Footer link (a.c-text-link, chevron-circle-right — e.g. "Full list of publications")'),
    ],
    { head: false },
  ),
}

export const UqNewsList: Block = {
  slug: 'uqNewsList',
  interfaceName: 'UqNewsListBlock',
  labels: { singular: 'T4 · News list (rows)', plural: 'T4 · News lists' },
  admin: { group: G },
  fields: uqBlockFields([
    {
      type: 'row',
      fields: [
        {
          name: 'source',
          type: 'select',
          label: 'Items from',
          defaultValue: 'latest',
          admin: { width: '34%' },
          options: [
            { label: 'News collection (newest first)', value: 'latest' },
            { label: 'Manual items (below)', value: 'manual' },
          ],
        },
        { name: 'limit', type: 'number', label: 'Max items (without pagination)', defaultValue: 5, min: 1, max: 100, admin: { width: '33%', condition: autoOnly } },
        { name: 'category', type: 'text', label: 'Only this category / tag', admin: { width: '33%', condition: autoOnly } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'showImages', type: 'checkbox', label: 'Show images (img.c-news-item__img)', defaultValue: true, admin: { width: '50%' } },
        { name: 'titleLevel', type: 'select', label: 'Item heading level', defaultValue: 'h3', admin: { width: '50%' }, options: ['h2', 'h3'].map((v) => ({ label: v, value: v })) },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Items (article.c-news-item)',
      admin: { condition: manualOnly, initCollapsed: true },
      fields: [
        uqImage('image', 'Image (3:2)'),
        uqBadgesArray('badges', 'Badge (Published / Reading time)'),
        { name: 'title', type: 'text', required: true, label: 'Headline (h3.c-news-item__title)' },
        { name: 'url', type: 'text', label: 'Link URL' },
        { name: 'text', type: 'textarea', label: 'Standfirst (p.c-news-item__text)' },
        uqTagsArray('tags', 'Tags'),
      ],
    },
    uqFiltersGroup(),
    uqPagerGroup(5),
    emptyText('No news matches your filters.'),
  ]),
}

export const UqEventList: Block = {
  slug: 'uqEventList',
  interfaceName: 'UqEventListBlock',
  labels: { singular: 'T4 · Event list (also vacancies)', plural: 'T4 · Event lists' },
  admin: { group: G },
  fields: uqBlockFields([
    {
      type: 'row',
      fields: [
        {
          name: 'source',
          type: 'select',
          label: 'Items from',
          defaultValue: 'upcoming',
          admin: { width: '34%' },
          options: [
            { label: 'Events collection — upcoming (soonest first)', value: 'upcoming' },
            { label: 'Events collection — past (newest first)', value: 'past' },
            { label: 'Manual items (below; e.g. vacancies)', value: 'manual' },
          ],
        },
        { name: 'limit', type: 'number', label: 'Max items (without pagination)', defaultValue: 6, min: 1, max: 100, admin: { width: '33%', condition: autoOnly } },
        { name: 'category', type: 'text', label: 'Only this category / tag', admin: { width: '33%', condition: autoOnly } },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'layout',
          type: 'select',
          label: 'Display layout',
          defaultValue: 'list',
          admin: { width: '34%' },
          options: [
            { label: 'Standard list (1 column)', value: 'list' },
            { label: 'Grid cards (2 columns)', value: 'grid' },
            { label: 'Compact column (for sidebars)', value: 'compact' },
          ],
        },
        { name: 'showImages', type: 'checkbox', label: 'Show images when available (.c-event--media)', defaultValue: true, admin: { width: '33%' } },
        { name: 'featureFirst', type: 'checkbox', label: 'Show the first event as a large framed box', defaultValue: false, admin: { width: '33%' } },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Items (article.c-event)',
      admin: { condition: manualOnly, initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'day', type: 'text', required: true, label: 'Day (.c-event__day, e.g. 12)', admin: { width: '30%' } },
            { name: 'month', type: 'text', required: true, label: 'Month (.c-event__month, e.g. Nov)', admin: { width: '30%' } },
            { name: 'inlineMeta', type: 'checkbox', label: 'Meta on one row (.c-meta--inline)', defaultValue: false, admin: { width: '40%' } },
          ],
        },
        { name: 'title', type: 'text', required: true, label: 'Title (h3.c-event__title)' },
        {
          type: 'row',
          fields: [
            { name: 'url', type: 'text', label: 'Link URL', admin: { width: '70%' } },
            { name: 'newTab', type: 'checkbox', label: 'New tab', defaultValue: false, admin: { width: '30%' } },
          ],
        },
        uqMetaArray('meta', 'Meta rows (calendar / map-pin / clock / globe)'),
        { name: 'text', type: 'textarea', label: 'Summary (p.c-event__text)' },
        uqTagsArray('tags', 'Tags'),
        uqImage('image', 'Image (3:2, .c-event__media)'),
      ],
    },
    uqFiltersGroup(),
    uqPagerGroup(6),
    emptyText('No events match your filters.'),
  ]),
}

export const UqSearchResults: Block = {
  slug: 'uqSearchResults',
  interfaceName: 'UqSearchResultsBlock',
  labels: { singular: 'T4 · Search results', plural: 'T4 · Search results' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      {
        type: 'row',
        fields: [
          { name: 'param', type: 'text', label: 'Query param', defaultValue: 'q', admin: { width: '25%' } },
          { name: 'summary', type: 'text', label: 'Summary text', defaultValue: 'About {count} results for “{q}”', admin: { width: '50%', description: 'p.c-results-summary; tokens {count} {q} ({q} rendered in <strong>).' } },
          { name: 'tabsLabel', type: 'text', label: 'Tabs aria-label', defaultValue: 'Result type', admin: { width: '25%' } },
        ],
      },
      {
        name: 'tabs',
        type: 'array',
        label: 'Result tabs (.c-tabs) — empty = one list of everything',
        admin: { initCollapsed: true },
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'label', type: 'text', required: true, label: 'Tab label', admin: { width: '25%' } },
              {
                name: 'source',
                type: 'select',
                label: 'Searches',
                defaultValue: 'all',
                admin: { width: '25%' },
                options: [
                  { label: 'Everything', value: 'all' },
                  { label: 'Pages', value: 'pages' },
                  { label: 'News', value: 'news' },
                  { label: 'Events', value: 'events' },
                  { label: 'Manual results only', value: 'manual' },
                ],
              },
              { name: 'slugPrefix', type: 'text', label: 'Pages slug prefix (e.g. people/ or courses/)', admin: { width: '25%' } },
              {
                name: 'display',
                type: 'select',
                label: 'Display as',
                defaultValue: 'results',
                admin: { width: '25%' },
                options: [
                  { label: 'Result rows (.c-search-result)', value: 'results' },
                  { label: 'News rows (.c-news-list)', value: 'news' },
                  { label: 'Person cards (.c-card--person)', value: 'people' },
                ],
              },
            ],
          },
          { name: 'showCount', type: 'checkbox', label: 'Show count in tab label (span.p-tab-count)', defaultValue: true },
          { name: 'summary', type: 'text', label: 'Tab summary override (e.g. "{count} news results for “{q}”")' },
          uqLinkGroup('footerLink', 'Button under the tab results (secondary — e.g. Open the course finder)'),
        ],
      },
      {
        name: 'typeLabels',
        type: 'group',
        label: 'Result type tags (span.c-tag.p-result-type)',
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'page', type: 'text', defaultValue: 'Page', admin: { width: '33%' } },
              { name: 'news', type: 'text', defaultValue: 'News', admin: { width: '33%' } },
              { name: 'event', type: 'text', defaultValue: 'Event', admin: { width: '34%' } },
            ],
          },
        ],
      },
      { name: 'displayHost', type: 'text', label: 'Host shown in result URLs (p.c-search-result__url)', defaultValue: 'university-name.example' },
      {
        name: 'manual',
        type: 'array',
        label: 'Manual / pinned results (shown first; used for demo content)',
        admin: { initCollapsed: true },
        fields: [
          {
            type: 'row',
            fields: [
              { name: 'tab', type: 'text', label: 'Tab label it belongs to (empty = all tabs)', admin: { width: '34%' } },
              { name: 'type', type: 'text', label: 'Type tag (Page, Course, Person…)', admin: { width: '33%' } },
              { name: 'displayUrl', type: 'text', label: 'Displayed URL / meta line', admin: { width: '33%' } },
            ],
          },
          { name: 'title', type: 'text', required: true },
          { name: 'url', type: 'text', required: true },
          { name: 'text', type: 'textarea', label: 'Snippet' },
          uqImage('image', 'Image (person / news display only)'),
          uqBadgesArray('badges', 'Badge (news display: Published / Reading time)'),
        ],
      },
      uqPagerGroup(10),
      {
        name: 'noResults',
        type: 'group',
        label: 'No results panel (.p-panel.p-no-results)',
        interfaceName: 'UqNoResults',
        fields: [
          { name: 'title', type: 'text', defaultValue: 'No results for “{q}”' },
          { name: 'text', type: 'text', defaultValue: 'Your search did not match any pages.' },
          { name: 'notice', type: 'textarea', label: 'Notice (.c-notice info)', defaultValue: 'Check your spelling, try fewer or more general words, or remove filters.' },
          { name: 'tips', type: 'richText', editor: uqEditor, label: 'Suggestions (.c-prose)' },
          { name: 'popularTitle', type: 'text', label: 'Popular searches heading (h3.h5.u-heading)', defaultValue: 'Popular searches' },
          uqTagsArray('popular', 'Popular searches (linked tags)', 'pop'),
          {
            type: 'row',
            fields: [
              { name: 'preview', type: 'checkbox', label: 'Also show this panel as a template preview (sky band below the results)', defaultValue: false, admin: { width: '34%' } },
              { name: 'previewBadge', type: 'text', label: 'Preview badge (dl.c-badge--accent: Template → …)', defaultValue: 'Variant: no results', admin: { width: '33%' } },
              { name: 'previewQuery', type: 'text', label: 'Query shown in the preview title ({q})', admin: { width: '33%' } },
            ],
          },
        ],
      },
      { name: 'promptText', type: 'text', label: 'Text before a search has been made', defaultValue: 'Enter a search term above.' },
    ],
    { head: false },
  ),
}

export const UqAzIndex: Block = {
  slug: 'uqAzIndex',
  interfaceName: 'UqAzIndexBlock',
  labels: { singular: 'T4 · A–Z index', plural: 'T4 · A–Z indexes' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      {
        type: 'row',
        fields: [
          { name: 'sticky', type: 'checkbox', label: 'Sticky letter bar (.c-az--sticky)', defaultValue: true, admin: { width: '34%' } },
          { name: 'navLabel', type: 'text', label: 'Letter nav aria-label', defaultValue: 'Jump to letter', admin: { width: '33%' } },
          { name: 'backLabel', type: 'text', label: '"Back to top" label (empty = none)', defaultValue: 'Back to top', admin: { width: '33%' } },
        ],
      },
      {
        type: 'row',
        fields: [
          { name: 'filter', type: 'checkbox', label: 'Show a filter box above the list', defaultValue: false, admin: { width: '50%' } },
          { name: 'filterLabel', type: 'text', label: 'Filter box label', defaultValue: 'Filter this list', admin: { width: '50%', condition: (_: any, s: any) => Boolean(s?.filter) } },
        ],
      },
      uqLinksArray('links', 'Entries (grouped by first letter automatically; use instead of letter groups)', { dbName: 'flat' }),
      {
        name: 'groups',
        type: 'array',
        label: 'Letter groups (section.c-az__group) — letters without a group show as .is-empty',
        admin: { initCollapsed: true },
        fields: [
          { name: 'letter', type: 'text', required: true, maxLength: 3, label: 'Letter (h2.c-az__heading)' },
          uqLinksArray('links', 'Entries (ul.c-az__list)'),
        ],
      },
    ],
    { head: false },
  ),
}

export const UqGallery: Block = {
  slug: 'uqGallery',
  interfaceName: 'UqGalleryBlock',
  labels: { singular: 'T4 · Gallery (lightbox)', plural: 'T4 · Galleries' },
  admin: { group: G },
  fields: uqBlockFields([
    { name: 'group', type: 'text', label: 'Lightbox group name (data-lightbox)', defaultValue: 'gallery' },
    {
      name: 'items',
      type: 'array',
      label: 'Items (a.c-gallery__item)',
      admin: { initCollapsed: true },
      fields: [
        uqImage('image', 'Thumbnail image (4:3; 2:1 when wide)', { required: true }),
        uqImage('large', 'Large image for the lightbox (16:9; empty = thumbnail original)'),
        { name: 'caption', type: 'text', label: 'Caption (data-caption)' },
        {
          type: 'row',
          fields: [
            { name: 'wide', type: 'checkbox', label: 'Wide — spans 2 columns (.c-gallery__item--wide)', defaultValue: false, admin: { width: '40%' } },
            { name: 'videoUrl', type: 'text', label: 'Video URL (optional — opens the video instead of an image)', admin: { width: '60%' } },
          ],
        },
      ],
    },
    uqPagerGroup(14),
  ]),
}

export const UqContactCards: Block = {
  slug: 'uqContactCards',
  interfaceName: 'UqContactCardsBlock',
  labels: { singular: 'T4 · Icon cards (contact methods / benefits)', plural: 'T4 · Icon cards' },
  admin: { group: G },
  fields: uqBlockFields([
    {
      type: 'row',
      fields: [
        {
          name: 'variant',
          type: 'select',
          label: 'Card type',
          defaultValue: 'contact',
          admin: { width: '50%' },
          options: [
            { label: 'Contact card (.p-contact-card: title, value, text)', value: 'contact' },
            { label: 'Feature item (.p-feature-item: title, text)', value: 'feature' },
          ],
        },
        {
          name: 'columns',
          type: 'select',
          label: 'Columns',
          defaultValue: '3',
          admin: { width: '50%' },
          options: [
            { label: '3 (.p-grid-3)', value: '3' },
            { label: '4 (.p-grid-4)', value: '4' },
          ],
        },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Cards (.p-panel)',
      admin: { initCollapsed: true },
      fields: [
        {
          type: 'row',
          fields: [
            iconField('icon', 'Icon (.p-icon-badge)', 'phone', undefined, '30%'),
            { name: 'title', type: 'text', required: true, label: 'Title (h3)', admin: { width: '70%' } },
          ],
        },
        {
          type: 'row',
          admin: { condition: (data: any, s: any) => true },
          fields: [
            { name: 'value', type: 'textarea', label: 'Value (.p-contact-card__value — line breaks kept; contact cards)', admin: { width: '60%' } },
            { name: 'valueUrl', type: 'text', label: 'Value link (tel:, mailto:, URL)', admin: { width: '40%' } },
          ],
        },
        { name: 'address', type: 'checkbox', label: 'Value is a postal address (<address>)', defaultValue: false },
        { name: 'text', type: 'textarea', label: 'Text (.p-contact-card__text / .p-feature-item__text)' },
      ],
    },
  ]),
}

export const UqProfile: Block = {
  slug: 'uqProfile',
  interfaceName: 'UqProfileBlock',
  labels: { singular: 'T4 · Person profile header', plural: 'T4 · Person profiles' },
  admin: { group: G },
  fields: uqBlockFields(
    [
      uqImage('image', 'Portrait (1:1, img.c-profile__img)'),
      {
        type: 'row',
        fields: [
          { name: 'name', type: 'text', required: true, label: 'Name (c-profile__name)', admin: { width: '70%' } },
          { name: 'nameLevel', type: 'select', label: 'Name heading level', defaultValue: 'h1', admin: { width: '30%' }, options: ['h1', 'h2'].map((v) => ({ label: v, value: v })) },
        ],
      },
      { name: 'role', type: 'text', label: 'Role (p.c-profile__role)' },
      uqTagsArray('tags', 'Expertise tags'),
      uqMetaArray('contact', 'Contact rows (ul.c-profile__contact: mail / phone / map-pin / globe)'),
      { name: 'bio', type: 'richText', editor: uqEditor, label: 'Short biography (.c-prose)' },
      uqButtonsArray('buttons', 'Buttons (.c-btn-group)'),
    ],
    { head: false },
  ),
}

/** Document downloads — Template 3 file list (file icon, label, size). */
export const UqFileList: Block = {
  slug: 'uqFileList',
  interfaceName: 'UqFileListBlock',
  labels: { singular: 'T4 · Document list', plural: 'T4 · Document lists' },
  admin: { group: G },
  fields: uqBlockFields([
    {
      name: 'files',
      type: 'array',
      label: 'Files',
      minRows: 1,
      admin: { initCollapsed: true },
      fields: [
        { name: 'label', type: 'text', required: true, label: 'Label' },
        {
          type: 'row',
          fields: [
            { ...uqImage('file', 'File (upload)'), admin: { width: '40%' } } as Field,
            { name: 'url', type: 'text', label: 'or URL', admin: { width: '40%' } },
            { name: 'size', type: 'text', label: 'Size / type (e.g. PDF, 2.2 MB)', admin: { width: '20%' } },
          ],
        },
      ],
    },
  ]),
}

export const uqListBlocks: Block[] = [
  UqFileList,
  UqTiles,
  UqCardGrid,
  UqCarousel,
  UqLinkGrid,
  UqLinkList,
  UqNewsList,
  UqEventList,
  UqSearchResults,
  UqAzIndex,
  UqGallery,
  UqContactCards,
  UqProfile,
]
