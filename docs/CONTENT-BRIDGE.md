# Content bridge — one set of content, every template

Write a page once, in **either** template, and every template renders it with its own blocks.
Code: `src/lib/bridge/`.

## How a page is chosen

For the active template (`site-settings.siteTemplate`) and a slug, `resolvePage()` in `src/lib/payload.ts`:

1. returns the active template's own page (`pages` for Template 1, `ox-pages` for Template 2) if it exists;
2. otherwise takes the **other** template's page with the same slug and translates its layout.

So the native page is always an override: create a page in a template only where that template should
look different. Translation happens on every request; nothing is saved or copied, so editing the
source page updates every template immediately.

Header / footer work the same way per field (`getChrome()`): menu items, utility / quick links, logo,
site name, footer links, social links and legal links are filled from the other template's globals
**only when empty** in the active template's globals. Colours and layout settings are never copied.

Media is shared as-is: both renderers accept any upload document (`media` or `ox-media`).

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

Not carried over (no content to move): `oxSearchBand`, `oxSearchResults`, `oxContactForm`, `oxShare`.
Template 2 pages without a hero get a page hero from the page title.

Template 2 site search also lists Template 1 pages whose slug has no `ox-pages` page.
