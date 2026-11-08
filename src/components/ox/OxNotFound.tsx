/**
 * Template 2 404 (proto-ox/layouts/404.html). Content comes from the ox-pages doc with slug
 * "not-found" when it exists; otherwise the proto 404 is rendered from built-in block data
 * through the same block components (no hard-coded HTML).
 */
import React from 'react'
import { getOxPageBySlug } from '@/lib/payload'
import { OxPage } from './OxPage'
import { lexicalParas } from './lib'

const para = (text: string) => lexicalParas(text)

const link = (label: string, url: string) => ({ label, url })

export const DEFAULT_NOT_FOUND = {
  title: 'Page not found',
  slug: 'not-found',
  breadcrumbs: [],
  layout: [
    {
      blockType: 'oxPageHero',
      variant: 'stacked',
      title: "Sorry, we can't find that page",
      intro: para(
        'The page may have moved or no longer exists, or the address may have been typed incorrectly. Try searching for what you need, or use one of the links below.',
      ),
      errorCode: '404',
      errorLabel: 'Error',
      searchForm: { enabled: true, action: '/search', param: 'q', label: 'Search the website', placeholder: 'Search University Name', buttonLabel: 'Search' },
      sec: { reveal: false },
    },
    {
      blockType: 'oxLinkGrid',
      title: 'Popular pages',
      links: [
        link('Home page', '/'),
        link('Course finder', '/courses'),
        link('News', '/news'),
        link('Research', '/research'),
        link('Jobs and careers', '/careers'),
        link('A–Z of departments and services', '/a-z'),
        link('Events', '/events'),
        link('Staff', '/staff'),
        link('Contact us', '/contact'),
      ],
      sec: { reveal: false, anchor: 'popular-pages' },
    },
    {
      blockType: 'oxCtaBand',
      theme: 'dark',
      title: "Still can't find it?",
      text: 'If you followed a link from another page, let us know and we will fix it. Lorem ipsum dolor sit amet.',
      button: { label: 'Report a broken link', url: '/contact' },
      sec: { reveal: false, flushTop: true },
    },
  ],
}

export async function OxNotFound({ path = '/' }: { path?: string }) {
  const doc = await getOxPageBySlug('not-found')
  const page = doc && Array.isArray((doc as any).layout) && (doc as any).layout.length ? doc : DEFAULT_NOT_FOUND
  return <OxPage page={{ ...page, hideFeedback: true }} path={path} />
}
