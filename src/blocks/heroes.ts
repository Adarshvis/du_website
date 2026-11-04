import type { Block } from 'payload'
import { appearance, media, newTab } from './shared'

export const HeroBannerBlock: Block = {
  slug: 'heroBanner',
  labels: { singular: 'Home Hero (Video)', plural: 'Home Hero (Video)' },
  fields: [
    { name: 'badge', type: 'text', label: 'Heading (H1 text, e.g. "70 Years of Bold")' },
    { name: 'headline', type: 'text', label: 'Alternate Headline (used if Heading is empty)' },
    { name: 'subheadline', type: 'textarea', label: 'Supporting Text' },
    media('video', 'Background Video (mp4)'),
    media('poster', 'Poster / Fallback Image'),
    { name: 'videoDescription', type: 'text', label: 'Screen-reader description of the video' },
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
