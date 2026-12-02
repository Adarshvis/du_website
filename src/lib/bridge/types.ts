/**
 * Canonical (template-neutral) content model.
 *
 * Every template has two adapters: `<template>ToSections(blocks)` reads its own blocks into these
 * sections, and `sectionsTo<Template>(sections)` writes sections as its own blocks. Adding a third
 * template therefore means writing two adapters, not one per existing template.
 *
 * Media values are the populated upload documents as Payload returns them (any collection): both
 * templates' renderers only read url / alt / width / height / sizes / mimeType.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */

export type TemplateKey = 'usf' | 'ox' | 'ub' | 'unique' | 'du'
export const TEMPLATES: TemplateKey[] = ['usf', 'ox', 'ub', 'unique', 'du']

export type Media = any
/** Lexical editor state ({ root: … }). */
export type Rich = any

export type Link = { label?: string; url?: string; newTab?: boolean }
/** A tag / chip: always has a label, optionally links somewhere. */
export type Tag = { label: string; url?: string }

export type Card = {
  title: string
  text?: string
  image?: Media
  url?: string
  newTab?: boolean
  /** small line above the title (category, badge, course type …) */
  kicker?: string
  /** person cards */
  role?: string
  /** video cards: watch / embed URL */
  video?: string
  /** call-to-action text of the card link (e.g. "View course") */
  linkLabel?: string
  /** small print lines (badges such as "Published 4 Nov 2026", meta rows such as "3 years") */
  meta?: string[]
  tags?: Tag[]
}

export type EventItem = {
  title: string
  url?: string
  /** day of month, e.g. "12" */
  day?: string
  /** abbreviated month, e.g. "Nov" */
  month?: string
  monthFull?: string
  /** free-form date label, e.g. "Nov 12" */
  date?: string
  time?: string
  place?: string
  text?: string
  image?: Media
  newTab?: boolean
  tags?: Tag[]
  /** other meta lines (online / audience / price …) besides date, time and place */
  meta?: string[]
}

export type HeroSlide = {
  image: Media
  /** background video of this slide (image = poster) */
  video?: Media
  /** small label above the heading */
  kicker?: string
  heading?: string
  text?: string
  link?: Link
  /** second button of the slide */
  secondary?: Link
}

export type NavLink = { label: string; url: string; current?: boolean; children?: NavLink[] }

export type Section =
  | {
      kind: 'hero'
      /** feature = full-bleed home hero, page = interior banner, split = portrait split hero */
      style: 'feature' | 'page' | 'split'
      title?: string
      text?: string
      image?: Media
      /** portrait / compact crop for small screens */
      mobileImage?: Media
      video?: Media
      embedUrl?: string
      slides?: HeroSlide[]
      buttons?: Link[]
      /** visually hidden page title (screen readers / SEO) */
      srTitle?: string
      /** small label above the title */
      kicker?: string
      /** rich intro (links / emphasis); `text` is its plain-text version */
      body?: Rich
      /** image caption */
      caption?: string
      /** badge / meta lines (Published …, reading time, date, place) */
      meta?: string[]
      byline?: { name?: string; role?: string; image?: Media }
      tags?: Tag[]
    }
  | { kind: 'heading'; text: string; level?: 'h2' | 'h3'; anchor?: string }
  | { kind: 'prose'; title?: string; body?: Rich; buttons?: Link[] }
  | { kind: 'image'; image: Media; caption?: string; url?: string }
  | {
      kind: 'gallery'
      title?: string
      intro?: string
      /** image = thumbnail; large = optional bigger lightbox image */
      items: { image: Media; large?: Media; caption?: string; url?: string; label?: string }[]
    }
  | {
      kind: 'video'
      title?: string
      text?: string
      /** rich side text (text is its plain version) */
      body?: Rich
      poster?: Media
      embedUrl?: string
      file?: Media
      caption?: string
      transcript?: Link
      tags?: Tag[]
    }
  | { kind: 'quote'; text: string; cite?: string; feature?: boolean }
  /** testimonials: several quotes with name, role and portrait */
  | { kind: 'quotes'; title?: string; intro?: string; link?: Link; items: { text: string; name?: string; role?: string; image?: Media }[] }
  | { kind: 'notice'; title?: string; body?: Rich; tone?: 'info' | 'warning' | 'error' | 'success' }
  | {
      kind: 'feature'
      title: string
      /** the heading itself links here */
      titleUrl?: string
      kicker?: string
      body?: Rich
      image?: Media
      /** which side the image sits on (desktop) */
      imageSide?: 'left' | 'right'
      link?: Link
      links?: Link[]
      dark?: boolean
      /** contact rows (address / email / phone), url optional */
      contact?: Link[]
    }
  | {
      kind: 'cards'
      title?: string
      intro?: string
      link?: Link
      items: Card[]
      /** teaser = image cards, person = portrait cards, tiles = big image tiles, text = no images */
      style?: 'teaser' | 'person' | 'tiles' | 'text'
      columns?: '2' | '3' | '4'
      mediaFit?: 'cover' | 'framed'
    }
  | {
      kind: 'stats'
      title?: string
      intro?: string
      /** value is the number itself; prefix / suffix (e.g. "No." / "%") are shown around it */
      items: { value: string; label: string; note?: string; prefix?: string; suffix?: string }[]
      /** section-head link */
      link?: Link
      /** button under the numbers */
      button?: Link
      /** band photo */
      image?: Media
      /** big-number band (vs. a grid inside the page) */
      band?: boolean
    }
  | {
      kind: 'links'
      title?: string
      intro?: string
      /** badge = small note after the label (file size / type, count …); file = the uploaded document */
      items: (Link & { badge?: string; file?: Media; date?: string; tag?: string; isNew?: boolean })[]
      /** az = A–Z index (grouped by letter), files = document downloads, directory = multi-column directory cards */
      style?: 'list' | 'grid' | 'az' | 'files' | 'directory'
      columns?: '1' | '2' | '3'
      panel?: boolean
      searchable?: boolean
      searchPlaceholder?: string
      initialCount?: number
      viewMoreMode?: 'expand' | 'link'
      viewMoreLabel?: string
      more?: Link
      /** A–Z letter groups (items holds every link too) */
      groups?: { title: string; items: Link[] }[]
    }
  | { kind: 'buttons'; items: Link[]; centered?: boolean }
  | { kind: 'cta'; title: string; text?: string; button?: Link; secondary?: Link; image?: Media; video?: Media; dark?: boolean }
  | {
      kind: 'accordion'
      title?: string
      intro?: Rich
      items: { title: string; open?: boolean; body?: Rich; children?: Section[] }[]
    }
  | { kind: 'tabs'; title?: string; panel?: boolean; items: { label: string; body?: Rich; children: Section[] }[] }
  | { kind: 'table'; caption?: string; columns: string[]; rows: { text: string; url?: string }[][]; rowHeaders?: boolean }
  /** live news feed (items = manual cards that replace the feed) */
  | { kind: 'news'; title?: string; intro?: string; limit?: number; category?: string; link?: Link; items?: Card[] }
  /** live events feed (items = manual entries that replace the feed) */
  | {
      kind: 'events'
      title?: string
      intro?: string
      limit?: number
      past?: boolean
      category?: string
      /** first event shown as a large framed box */
      feature?: boolean
      layout?: 'list' | 'grid' | 'compact'
      link?: Link
      links?: Link[]
      items?: EventItem[]
    }
  | { kind: 'embed'; title?: string; src: string; height?: number }
  | {
      kind: 'columns'
      heading?: string
      layout?: 'sidebar' | 'wide' | 'split'
      nav?: { title?: string; url?: string; links: NavLink[]; toc?: { title?: string; links: Link[] } }
      main: Section[]
      aside: Section[]
      asideSide?: 'left' | 'right'
    }
  | { kind: 'profile'; name: string; role?: string; image?: Media; bio?: Rich; tags?: Tag[]; contact?: Link[]; buttons?: Link[] }
  | { kind: 'contacts'; title?: string; intro?: string; items: { title: string; value?: string; url?: string; text?: string; icon?: string }[] }
  | { kind: 'select'; title?: string; buttonLabel?: string; options: Link[] }
  | { kind: 'divider' }

export type SectionKind = Section['kind']
export type SectionOf<K extends SectionKind> = Extract<Section, { kind: K }>
