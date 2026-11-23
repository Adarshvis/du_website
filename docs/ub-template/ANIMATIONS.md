# Template 3 — motion (recorded from the reference site)

Recorded 2026-11-23 with headless Chrome: stylesheet `@keyframes` / `transition` rules, live
`animationstart` / `transitionstart` events and `document.getAnimations()` while scrolling, class
mutations over time, and frame screenshots. Implemented in `public/ub-assets/ub.css` (section
"Motion") and `public/ub-assets/ub.js`.

| Component (block) | Reference behaviour | Template 3 |
|---|---|---|
| Hero slider (`ubHeroSlider`) | crossfade `opacity 2s ease`; slide every 10 s; Ken Burns `scale(1 → 1.2)` over 15 s `ease-out`, origin varies per slide | same; origins cycle top-right / bottom-left / centre / left |
| Caption carousel (`ubCaptionHero`) | crossfade | 2 s crossfade (manual) |
| Story cards (`ubNewsCards`) | on scroll-in: `translateY(10%)` + fade, 1 s, 0.25 s stagger; hover image `scale(1.1)` 0.2 s ease-in | same |
| Stats (`ubStats`) | on scroll-in: `translateY(50%)` + fade, 0.8 s, 0.15 s stagger | same (button last) |
| Program prompts (`ubIntro`) | on scroll-in: slide + fade, staggered | `translateX(-30px)` + fade, 1 s, 0.15 s stagger |
| Events (`ubEvents`) | list items `translateX(50%)` + fade, 1 s, 0.3 s stagger | same |
| Faces & Voices (`ubQuotes`) | block `translateY(200px)`, text `translateX(100px)` + fade 1 s, orbs drift 0.5 / 1 / 1.5 s; slide change `opacity .4s` | same |
| Points of pride (`ubIconGrid`) | items fade in 0.4 s on load | fade up 20px, 0.4 s, 0.1 s stagger |
| Header | sticky after scrolling; flag collapses into the bar 0.4 s | sticky past 160px, bar slides down, flag → mark only |
| Links / buttons | colour / background 0.5 s linear | same |
| Mega menu, Info for | open instantly | unchanged (instant) |

Rules: scroll reveals run once (`.is-in` added by an IntersectionObserver at 15% from the viewport
bottom). The hidden "before" states exist only with JS **and** `prefers-reduced-motion: no-preference`;
with reduced motion everything is static and visible, and autoplaying videos pause.
