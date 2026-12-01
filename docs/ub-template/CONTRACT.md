# Template 3 (Buffalo-style) — Schema & Rendering Contract

Selected with **Site Settings → Site template = "Template 3 — Buffalo-style"** (`siteTemplate: 'ub'`).
Design reference: `docs/ub-template/PLAN.md` §1 (captures in `reference-ub/`, local only, gitignored).
Branding, copy and images are placeholders — no third-party logos, photos, copy or fonts.

## 1. Where things live

| Piece | File |
|---|---|
| Blocks (schema) | `src/blocks/ub/index.ts` |
| Pages collection `ub-pages` | `src/collections/UbPages.ts` |
| Media collection `ub-media` → `public/media-ub/` (git-tracked) | `src/collections/UbMedia.ts` |
| Globals `ub-header`, `ub-footer`, `ub-theme-settings` | `src/globals/UbChrome.ts` |
| Block renderers | `src/components/ub/blocks.tsx` |
| Page shell / header & footer / article, event, 404 | `src/components/ub/UbPage.tsx`, `UbChrome.tsx`, `UbDetail.tsx` |
| Shared helpers, icons, theme CSS vars | `src/components/ub/parts.tsx`, `icons.tsx`, `theme.ts` |
| Styles / behaviour | `public/ub-assets/ub.css`, `public/ub-assets/ub.js` |
| Content bridge adapter | `src/lib/bridge/ub.ts` |
| Demo content | `src/scripts/seed-ub.ts` (`pnpm seed:ub`) |

## 2. Content sharing (bridge)

Template 3 is the third template of the content bridge (`src/lib/bridge`):

* A slug renders the active template's own page; otherwise the first match in `FALLBACK_ORDER`
  (`ub → ox → usf`, `ox → usf → ub`, `usf → ox → ub`), translated block-by-block through sections.
  So every Template 1 / Template 2 page shows on the Template 3 site, and a `ub-pages` page with a
  slug the other templates lack shows on theirs.
* `ubToSections` / `sectionsToUb` (bridge/ub.ts) are the only translation code for Template 3.
* Header / footer: empty `ub-header` / `ub-footer` fields are filled from the (already filled)
  Template 2 globals (`ubHeaderWithFallback`, `ubFooterWithFallback` in bridge/globals.ts). The
  placeholder site name "University Name" is replaced by the real one.
* Built-ins when no template has the page: `/news` (news grid) and `/search` (search results).

## 3. Blocks

Nesting: page layout = sliders + `UB_L1` + `ubColumns`; inside `ubColumns.main/.aside` = `UB_L1`.

| Block | Purpose | Key fields |
|---|---|---|
| `ubHeroSlider` | full-screen slides (image/MP4), dots + prev/pause/next, sr-only H1 | `height`, `srTitle`, `slides[image, video, heading, link]` |
| `ubCaptionHero` | carousel with grey caption box | `slides[image, heading, text, link]` |
| `ubPageHeader` | serif H1 + lead; with `image` a blue title band banner | `heading` (empty = page title), `lead`, `image`, `highlight`, `share` |
| `ubRichText` | prose | `heading`, `body`, `width`, `buttons` |
| `ubIntro` | centred heading, highlighted prompts, text + buttons | `prompts[text]`, `text`, `emphasis`, `buttons` |
| `ubButtonRow` | 1–3 full-width buttons | `buttons[label,url,style]` |
| `ubSectionBar` | blue heading / navy bar / centred line with link / dotted rule | `heading`, `text`, `style`, `link` |
| `ubStats` | big numbers on network / navy / photo / white | `bg`, `image`, `items[prefix,value,suffix,label,source]`, `cta` |
| `ubIconGrid` | icon + number grid or carousel with "+" reveal | `bg`, `carousel`, `items[icon,value,label,text]`, `cta` |
| `ubQuotes` | "Faces & Voices" portrait quote carousel | `items[image,quote,name,role]` |
| `ubCtaBand` | photo / video band with buttons + pause | `heading`, `text`, `image`, `video`, `buttons` |
| `ubFeatureStack` | big image + heading + text + 3-col links, repeated | `rows[image,heading,url,text,links]` |
| `ubFigure`, `ubVideo`, `ubNotice`, `ubFileList`, `ubTable` | media / notices / documents / table | see schema |
| `ubNewsCards` | 3-up story cards with colour stripe | `source` (latest/manual), `limit`, `category`, `items`, `more` |
| `ubNewsGrid` | feature carousel + 4-col cards + `?page=` pager | `feature`, `pageSize`, `category` |
| `ubEvents` | framed featured event + date tiles | `limit`, `featureFirst`, `more`, `items` (manual) |
| `ubCardRow` | 3–6 image cards / blue-bar program cards / text cards | `columns`, `style`, `items[image,title,text,url,kicker,buttons]` |
| `ubPeople` | grouped portrait rows | `groups[heading, people[image,name,role,text,links]]` |
| `ubAzList` | tabs + letter jump + 2-col links (auto-grouped) | `tabs[label, links]` |
| `ubLinkColumns` | chevron link list, 1–3 columns | `links`, `columns` |
| `ubAccordion` | red "+" `<details>` items | `items[title, body, open]` |
| `ubTabs` | blue strip or white panel tabs, image + text | `style`, `items[label, image, body]` |
| `ubContactForm` | boxed form (topic / name / email / message) | `action` or `email` (mailto), `topics` |
| `ubSearchResults` | searches pages / news / events (`oxSearch`) | `param` |
| `ubColumns` | grey section nav + main + right rail | `nav{title,url,links,related}`, `main`, `aside` |

## 4. Rendering rules

* Breadcrumbs ("Homepage › …", from `breadcrumbs` or the title) show unless the first block is a
  slider / caption carousel / banner header — those sit flush under the bar with the logo flag over them.
* `ub.js` uses event delegation only (survives client-side navigation): menus (`data-ub-menu` /
  `data-ub-toggle`), overlays (`data-ub-open`), sliders (`data-ub-slider`, `data-ub-go/prev/next/pause`),
  tabs (`data-ub-tab`, arrow keys), scrollers, video pause, print. Escape closes menus and overlays.
* Without JS: menus open on hover/focus (CSS), all tab panels and quote slides stack, accordions and
  the mobile drawer sections are native `<details>`.
* Theme: `ub-theme-settings` sets the font pair (Google Fonts) and overrides `--ub-blue/navy/sky/gold/red/green`.
