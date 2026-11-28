# Content bridge — one set of content, every template

Write a page once, in **any** of the four templates, and every template renders it with its own blocks.
Template 4 (`unique`, collection `uq-pages`) is the **hub**: every other template reads it first, and it
reads every other template. Code: `src/lib/bridge/`.

## How a page is chosen

For the active template (`site-settings.siteTemplate`) and a slug, `resolvePage()` in `src/lib/payload.ts`:

1. returns the active template's own page if it exists (`pages` for Template 1, `ox-pages` for
   Template 2, `ub-pages` for Template 3, `uq-pages` for Template 4);
2. otherwise takes the first page with the same slug in the template's `FALLBACK_ORDER`
   (`src/lib/bridge/index.ts`) and translates its layout into the active template's blocks:

| Active template | Resolve order (own page first) |
|---|---|
| Template 1 `usf` | `pages` → `uq-pages` → `ox-pages` → `ub-pages` |
| Template 2 `ox` | `ox-pages` → `uq-pages` → `pages` → `ub-pages` |
| Template 3 `ub` | `ub-pages` → `uq-pages` → `ox-pages` → `pages` |
| Template 4 `unique` | `uq-pages` → `pages` → `ox-pages` → `ub-pages` |

So the native page is always an override: every page of every template is reachable from every
template, and a page is created in a template only where that template should look different (it then
stays individually editable there). Translation happens on every request; nothing is saved or copied, so
editing the source page in any template updates every template that does not own the slug immediately.
Template 4 pages are read through `withoutMissingMedia` (`src/lib/unique-media.ts`) wherever they render.

Every route resolves pages this way: home (`home`), the catch-all, `/news` (Templates 2–4; Template 1
keeps its built-in Site Settings news listing there), and `/news/<slug>` / `/events/<slug>` when no News /
Events document has that slug (they hand over to the catch-all).

Exceptions:

* `not-found` is never borrowed (`OWN_ONLY_SLUGS`): each template keeps its own 404 design, and the
  Template 4 editable 404 page (`uq-pages` `not-found`) never shows in Templates 1–3.
* `/search` in Templates 2–4 uses a built-in search page (results block) unless the template owns a
  `search` page — a translated page has no results block.
* Template 4 demo pages (`/demo`, `/demo/...`) are ordinary pages, so they show in every template.

Site search lists the same pages a template shows: its own pages, then the other templates' pages in
its resolve order, one result per slug, a borrowed page only when no template earlier in the order owns
that slug (`searchPages()`; used by `oxSearch` for Templates 2 / 3 and `uqSearch` for Template 4).
Template 1's search box points at an external search URL, so it has no page search.

Header / footer work the same way per field (`getChrome()`): menu items, utility / quick links, logo,
site name, footer links, social links and legal links are filled from the other templates' globals
**only when empty** in the active template's globals — Template 4's `uq-header` / `uq-footer` first
(Templates 1–3), then the template's previous fallback (Template 2 ↔ Template 1; Template 3 ← Template 2).
Colours and layout settings are never copied.

Media is shared as-is: every renderer accepts any upload document (`media`, `ox-media`, `uq-media`, …).

## How blocks are translated

```
Template 1 blocks ──usfToSections──►              ──sectionsToOx──► Template 2 blocks
                                      sections
Template 2 blocks ──oxToSections───►  (types.ts)   ──sectionsToUsf─► Template 1 blocks
```

Each template has a reader and a writer for the template-neutral `Section` types
(`hero, heading, prose, image, gallery, video, quote, notice, feature, cards, stats, links, buttons,
cta, accordion, tabs, table, news, events, embed, columns, profile, contacts, select, divider`).
A new template needs only its own two adapters.

| Section | Template 1 block | Template 2 block |
|---|---|---|
| hero (feature / page / split) | heroBanner / mediaHero, interiorHero | oxHero, oxPageHero, oxSplitHero |
| prose (+ title, buttons) | richText (+ buttonRow) | oxTextSplit / oxRichText |
| feature (image + text) | snippetCallout, secondaryContent, highlightedContent, builtForFuture, oneUsf, momentStartsNow | oxFeature |
| cards | trendingHighlights, ctaGrid, profileCards, liveLife, ebookCatalog | oxCardGrid, oxTiles, oxCarousel |
| stats | statsCounter | oxStats, oxKeyFacts |
| links | infoSection, directoryGrid | oxLinkList, oxLinkGrid, oxAzIndex |
| accordion / tabs | accordion (tabs become panels) | oxAccordion / oxTabs |
| columns (nav + main + aside) | sidebarPageLayout | oxColumns + oxSidenav |
| news / events feeds | featuredNews, newsUpdates / eventsFeed, dateList | oxCardGrid (news) / oxEventList |
| table, quote, notice, image, gallery, video, embed | dataTable, blockquote, calloutText, mediaImage, imageGrid / rotator, embed | oxTable, oxQuote, oxNotice, oxFigure, oxGallery, oxVideo |

Not carried over (no content to move): `oxSearchBand`, `oxSearchResults`, `oxContactForm`, `oxShare`
(and the Template 3 / 4 search blocks). Template 2, 3 and 4 pages without a hero get a page hero from the
page title; Template 1 pages do not.

Template 3 and Template 4 have their own adapters (`ub.ts`, `unique.ts`) on the same section types.
