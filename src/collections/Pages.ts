import type { CollectionConfig } from 'payload'
import {
  HeroBannerBlock,
  InteriorHeroBlock,
  SidebarPageLayoutBlock,
  InfoSectionGridBlock,
  FeatureCalloutBlock,
  AudienceGatewayBlock,
  TrendingHighlightsBlock,
  BuiltForFutureBlock,
  StatsCounterBlock,
  LiveLifeBlock,
  OneUsfBlock,
  EventsFeedBlock,
  FeaturedNewsBlock,
  MomentStartsNowBlock,
  RichTextBlock,
  AccordionBlock,
} from '../blocks'

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'updatedAt'],
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      label: 'Page Title',
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      label: 'Page Slug (use "home" for homepage)',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'metaDescription',
      type: 'textarea',
      label: 'SEO Meta Description',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'breadcrumbs',
      type: 'array',
      label: 'Breadcrumb Navigation',
      admin: {
        position: 'sidebar',
      },
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'url', type: 'text', required: false },
      ],
    },
    {
      name: 'layout',
      type: 'blocks',
      label: 'Page Content & Layout Blocks',
      required: true,
      blocks: [
        HeroBannerBlock,
        InteriorHeroBlock,
        SidebarPageLayoutBlock,
        InfoSectionGridBlock,
        FeatureCalloutBlock,
        AudienceGatewayBlock,
        TrendingHighlightsBlock,
        BuiltForFutureBlock,
        StatsCounterBlock,
        LiveLifeBlock,
        OneUsfBlock,
        EventsFeedBlock,
        FeaturedNewsBlock,
        MomentStartsNowBlock,
        RichTextBlock,
        AccordionBlock,
      ],
    },
  ],
}
