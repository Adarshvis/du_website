# DU_CMS - University Website powered by Payload CMS 3.0 & Next.js 15

A modern, high-performance, and fully configurable university website built using **Payload CMS (v3.0)**, **Next.js (App Router)**, **PostgreSQL**, and **React 19**.

100% of the visual fidelity, CSS tokens, typography, layout structures, and interactive animations from the prototype in [`proto/`](./proto) are preserved without compromise.

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js**: `v20+` or `v24+` (Installed: `v24.17.0`)
- **pnpm**: `v10+` (Installed: `v10.34.4`)
- **PostgreSQL**: Local, Docker, Supabase, Neon, or AWS RDS

### 2. Environment Configuration
Check `.env` in the root directory:
```env
# PostgreSQL connection string
DATABASE_URI=postgresql://postgres:postgres@127.0.0.1:5432/du_cms

# Payload session and token encryption key
PAYLOAD_SECRET=du_cms_super_secret_payload_encryption_key_2026_usf_portal!

# Server port (used by `pnpm dev` / `pnpm start`)
PORT=3000

# Site base URL
NEXT_PUBLIC_SERVER_URL=http://localhost:${PORT}
```

### 3. Development Server
Run the unified Next.js + Payload CMS development server:
```powershell
pnpm dev
```
Open `http://localhost:<PORT>` in your browser (the port comes from `PORT` in `.env`).

### 4. Admin Dashboard
Access the Payload CMS Admin interface:
- **URL**: `http://localhost:<PORT>/admin`
- **First-time setup**: You will be prompted to create your initial Superadmin account (or run `npm run import:proto`, which also imports the whole prototype into the CMS).

---

## 🛠️ Project Architecture

```
DU_CMS/
├── proto/                     # Original HTML/CSS prototype (kept for reference)
├── public/
│   ├── assets/                # Preserved static CSS, fonts, images, and videos
│   │   ├── css/               # tokens.css, styles.css, base-utilities.css, etc.
│   │   ├── fonts/             # Custom university typography webfonts
│   │   ├── images/            # Hero images, logos, thumbnails
│   │   └── videos/            # hoco-26-hero.mp4 background video
│   └── media/                 # Payload media upload storage
├── src/
│   ├── app/
│   │   ├── (payload)/         # Payload CMS Admin & REST/GraphQL API routes
│   │   │   ├── admin/         # /admin dashboard
│   │   │   └── api/           # /api endpoints
│   │   └── (frontend)/        # Next.js App Router website frontend
│   │       ├── layout.tsx     # Site Layout (Header, Footer, Alerts, CSS tokens)
│   │       ├── page.tsx       # Homepage (Payload Modular Block Engine)
│   │       ├── [...slug]/     # Dynamic subpage router (About, Academics, etc.)
│   │       └── news/          # News archive & article detail pages
│   ├── blocks/                # Modular Payload Page Builder Blocks
│   │   ├── HeroBannerBlock
│   │   ├── AudienceGatewayBlock
│   │   ├── TrendingHighlightsBlock
│   │   ├── BuiltForFutureBlock
│   │   ├── StatsCounterBlock
│   │   ├── LiveLifeBlock
│   │   ├── OneUsfBlock
│   │   ├── EventsFeedBlock
│   │   ├── FeaturedNewsBlock
│   │   ├── MomentStartsNowBlock
│   │   └── RichTextBlock
│   ├── collections/           # Content Schemas (Pages, News, Events, Locations, Media, Users)
│   ├── components/            # Accessible React UI Components
│   │   ├── HeaderNav.tsx      # Accessible Mega Menu & Mobile Drawer
│   │   ├── HeroVideo.tsx      # Video hero with prefers-reduced-motion support
│   │   ├── AudienceGateway.tsx# Interactive Audience CTA selector
│   │   ├── AlertBanner.tsx    # Emergency & Secondary banners
│   │   ├── Footer.tsx         # Multi-column footer & legal links
│   │   ├── ScrollAnimator.tsx # IntersectionObserver scroll reveal engine
│   │   └── BlockRenderer.tsx  # Dynamic Block Compiler
│   ├── globals/               # Site-wide configurations (Alerts, Header, Footer, Settings)
│   ├── lib/payload.ts         # Zero-latency Payload Local API helpers with graceful fallbacks
│   └── payload.config.ts      # Payload CMS master configuration
├── .env                       # Environment variables
├── package.json
└── tsconfig.json
```

---

## 🎨 Design & Animation Preservation

| Component | Prototype Source | Implementation & Fidelity |
|---|---|---|
| **Header & Mega Menu** | `components/shared/header.html` | Ported to `HeaderNav.tsx` with identical ARIA attributes, mobile slide-in drawer, search drawer, and Escape handler. |
| **Hero Background Video** | `components/home/05-70-years-of-bold.html` | Ported to `HeroVideo.tsx` with video autoplay, poster fallback, play/pause controls, and `prefers-reduced-motion` detection. |
| **Audience Gateway** | `components/home/06-start-your-journey.html` | Ported to `AudienceGateway.tsx` with dynamic dropdown selection updating CTA button target and screen-reader choice. |
| **Scroll Animations** | `home-functions.js` (`animateSlideIn`) | Ported to `ScrollAnimator.tsx` via `IntersectionObserver` targeting `.animate` elements and adding `.animate-trigger` smoothly. |
| **Video Modals & Grid** | `components/home/10-live-the-bulls-life.html` | Modal dialog overlays with accessible focus trapping and responsive embeds. |
| **Typography & Styling** | `assets/css/*.css` | All stylesheets loaded in original order, ensuring tokens and font faces render identically. |

---

## 📋 Content Editing in Payload CMS

1. **Pages (`Pages` Collection)**:
   - Editors can create and reorder sections on any page using the flexible Modular Block builder.
2. **Alerts (`Alerts` Global)**:
   - Master toggle for Emergency Alerts and Secondary Banners. Updating text or turning on/off reflects immediately across all site pages.
3. **Header & Navigation (`Header` Global)**:
   - Configure logo, anniversary text, top audience links, primary mega menu columns, and CTA buttons.
4. **Footer (`Footer` Global)**:
   - Configure contact addresses, hotline numbers, footer navigation columns, social links, and legal/privacy links.
5. **News & Events**:
   - Publish news stories and university events. Latest entries automatically populate homepage feeds and dedicated archive pages.

---

## 📦 Build & Production

```powershell
# Run production build
pnpm build

# Start production server
pnpm start
```

