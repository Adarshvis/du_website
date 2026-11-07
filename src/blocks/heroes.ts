import type { Block, Condition, Field } from 'payload'
import { array } from 'payload/shared'
import { MAX_HERO_VIDEO_MB } from '../collections/Media'
import { appearance, media, newTab } from './shared'

const isCarousel: Condition = (_, siblingData) => siblingData?.mediaType === 'carousel'
const isVideo: Condition = (_, siblingData) => siblingData?.mediaType !== 'carousel'

export const HeroBannerBlock: Block = {
  slug: 'heroBanner',
  labels: { singular: 'Home Hero (Video / Carousel)', plural: 'Home Hero (Video / Carousel)' },
  fields: [
    { name: 'badge', type: 'text', label: 'Heading (H1 text, e.g. "70 Years of Bold")' },
    { name: 'headline', type: 'text', label: 'Alternate Headline (used if Heading is empty)' },
    { name: 'subheadline', type: 'textarea', label: 'Supporting Text' },
    {
      type: 'collapsible',
      label: 'Background media (video or image carousel)',
      admin: { initCollapsed: false },
      fields: [
        {
          name: 'mediaType',
          type: 'select',
          label: 'Background media',
          defaultValue: 'video',
          options: [
            { label: 'Video', value: 'video' },
            { label: 'Image carousel', value: 'carousel' },
          ],
        },
        {
          name: 'heroHeight',
          type: 'select',
          label: 'Hero height (fixed size — media is cropped to fill, never stretched)',
          defaultValue: 'full',
          options: [
            { label: 'Full screen (100vh)', value: 'full' },
            { label: 'Large (80vh)', value: 'large' },
            { label: 'Medium (60vh)', value: 'medium' },
            { label: 'Compact (480px)', value: 'compact' },
          ],
        },
        media('video', 'Background Video', {
          filterOptions: { mimeType: { in: ['video/mp4', 'video/webm'] } },
          admin: {
            condition: isVideo,
            // Static fallback; the component shows the live limit from Site Settings → Uploads.
            description: `MP4 (H.264) or WebM. Max size is set in Site Settings → Uploads (default ${MAX_HERO_VIDEO_MB} MB). Recommended 1920×1080, ~5–8 Mbps, 10–30 s loop, no audio.`,
            components: { Description: '/components/admin/UploadLimitDescription#HeroVideoFieldDescription' },
          },
        } as Partial<Field>),
        {
          name: 'mediaPosition',
          type: 'select',
          label: 'Video focus',
          defaultValue: 'center',
          options: [
            { label: 'Center', value: 'center' },
            { label: 'Top', value: 'top' },
            { label: 'Bottom', value: 'bottom' },
          ],
          admin: { condition: isVideo },
        },
        media('poster', 'Poster / Fallback Image (shown before video loads, or if carousel is empty)'),
        {
          name: 'videoDescription',
          type: 'text',
          label: 'Screen-reader description of the video',
          admin: { condition: isVideo },
        },
        {
          name: 'slides',
          type: 'array',
          label: 'Carousel Slides',
          labels: { singular: 'Slide', plural: 'Slides' },
          maxRows: 10,
          admin: { condition: isCarousel },
          validate: (value, options) => {
            if (options?.siblingData && (options.siblingData as { mediaType?: string }).mediaType === 'carousel') {
              const count = Array.isArray(value) ? value.length : Number(value) || 0
              if (count < 1) return 'Add at least one slide, or switch Background media to Video.'
            }
            return array(value, options)
          },
          fields: [
            media('image', 'Slide Image (recommended 1920×1080 or larger)', {
              required: true,
              filterOptions: { mimeType: { contains: 'image' } },
            } as Partial<Field>),
            { name: 'alt', type: 'text', label: 'Alt text (overrides the media alt)' },
            {
              name: 'position',
              type: 'select',
              label: 'Image focus',
              defaultValue: 'center',
              options: [
                { label: 'Center', value: 'center' },
                { label: 'Top', value: 'top' },
                { label: 'Bottom', value: 'bottom' },
                { label: 'Left', value: 'left' },
                { label: 'Right', value: 'right' },
              ],
            },
            { name: 'heading', type: 'text', label: 'Slide heading (optional — overrides the hero heading)' },
            { name: 'text', type: 'textarea', label: 'Slide text (optional — overrides the supporting text)' },
            {
              type: 'row',
              fields: [
                { name: 'linkLabel', type: 'text', label: 'Slide link label (optional)' },
                { name: 'linkUrl', type: 'text', label: 'Slide link URL (overrides the primary link)' },
              ],
            },
          ],
        },
        {
          name: 'slideInterval',
          type: 'number',
          label: 'Seconds per slide',
          defaultValue: 6,
          min: 3,
          max: 20,
          admin: { condition: isCarousel },
        },
      ],
    },
    { name: 'primaryButtonText', type: 'text', label: 'Link Label' },
    { name: 'primaryButtonUrl', type: 'text', label: 'Link URL' },
    { name: 'secondaryButtonText', type: 'text', label: 'Second Link Label (optional)' },
    { name: 'secondaryButtonUrl', type: 'text', label: 'Second Link URL' },
    { name: 'playLabel', type: 'text', label: 'Play button accessible label', defaultValue: 'Play video' },
    { name: 'pauseLabel', type: 'text', label: 'Pause button accessible label', defaultValue: 'Pause video' },
    ...appearance(['backgroundImage', 'backgroundOverlay', 'backgroundPattern']),
  ],
}

export const InteriorHeroBlock: Block = {
  slug: 'interiorHero',
  labels: { singular: 'Page Banner (Section / Brand Hero)', plural: 'Page Banners' },
  fields: [
    {
      name: 'variant',
      type: 'select',
      label: 'Style',
      defaultValue: 'sectionHero',
      options: [
        { label: 'Section hero (.sectionHero)', value: 'sectionHero' },
        { label: 'Brand hero (.brandHero)', value: 'brandHero' },
      ],
    },
    { name: 'title', type: 'text', required: true, label: 'Title (H1)' },
    { name: 'tagline', type: 'textarea', label: 'Subtitle / Tagline' },
    media('image', 'Banner Image (desktop)'),
    media('mobileImage', 'Banner Image (mobile, under 500px)'),
    { name: 'overlay', type: 'checkbox', label: 'Green jumbotron overlay', defaultValue: true },
    {
      name: 'hideText',
      type: 'checkbox',
      label: 'Visually hide title/subtitle (image-only banner, text kept for screen readers)',
    },
    {
      name: 'alignment',
      type: 'select',
      label: 'Text Alignment',
      defaultValue: 'left',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Center', value: 'center' },
      ],
    },
    ...appearance(['backgroundImage', 'backgroundOverlay', 'backgroundPattern']),
  ],
}

export const MediaHeroBlock: Block = {
  slug: 'mediaHero',
  labels: { singular: 'Landing Hero (YouTube / Video / Image)', plural: 'Landing Heroes' },
  fields: [
    { name: 'hiddenTitle', type: 'text', label: 'Page title (H1, visually hidden, optional)' },
    {
      name: 'mediaKind',
      type: 'select',
      label: 'Background media',
      defaultValue: 'image',
      options: [
        { label: 'Image (.hero--image)', value: 'image' },
        { label: 'YouTube / iframe (.hero--video)', value: 'iframe' },
        { label: 'Uploaded video (.hero--video)', value: 'video' },
      ],
    },
    media('image', 'Image (or poster for video)'),
    media('video', 'Video file (mp4)', { admin: { condition: (_, s) => s?.mediaKind === 'video' } }),
    {
      name: 'embedUrl',
      type: 'text',
      label: 'YouTube embed URL (autoplay/loop params included)',
      admin: { condition: (_, s) => s?.mediaKind === 'iframe' },
    },
    { name: 'heading', type: 'text', label: 'Heading' },
    { name: 'headingUrl', type: 'text', label: 'Heading link (optional)' },
    { name: 'text', type: 'textarea', label: 'Supporting text (optional)' },
    { name: 'imageLinkUrl', type: 'text', label: 'Whole-image link (optional)' },
    {
      name: 'links',
      type: 'array',
      label: 'Call-to-action links (.hero_cta)',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: true },
        newTab,
      ],
    },
    { name: 'pauseLabel', type: 'text', label: 'Pause control label', defaultValue: 'Pause' },
    { name: 'overlay', type: 'checkbox', label: 'Green jumbotron overlay', defaultValue: true },
    ...appearance(['backgroundImage', 'backgroundOverlay', 'backgroundPattern']),
  ],
}

export const heroBlocks: Block[] = [HeroBannerBlock, InteriorHeroBlock, MediaHeroBlock]
