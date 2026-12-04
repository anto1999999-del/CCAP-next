# CCAP design system (December 2026 redesign)

The owner asked for a site that looks like none of the competing yards (GJ Auto
Parts, Family Auto Parts, S-Twins: all red on near-black, pills or 6 to 10px
corners, Hanken Grotesk / Archivo / Arial). The home page was redesigned first
and approved; every other page now follows it. Reference implementation:
`src/components/home/*`, `src/components/layout/PageHero.tsx`,
`SectionHeading.tsx`, `Footer.tsx`, `HelpBand.tsx`.

Front end only. Nothing about data, server actions, API routes, prices,
checkout logic, metadata, canonicals, JSON-LD, URLs or the words on the page
changes. Headings and copy stay verbatim (SEO). Changing an ALL-CAPS label or
button to sentence case is fine; rewording is not.

## Tokens (globals.css)

| Use | Class |
|---|---|
| Dark ground | `bg-night` (also `bg-canvas`, `bg-admin`) |
| Panel on dark | `bg-night-raised` (also `bg-card`) |
| Border on dark | `border-night-line` (also `border-line`) |
| Secondary text on dark | `text-haze` |
| Light section ground | `bg-snow`, cards `bg-white`, border `border-snow-line` |
| Secondary text on light | `text-graphite` |
| Action and accent | `bg-brand`, hover `bg-brand-hover`; small red text on dark `text-brand-text`; on light `text-brand` |
| Card corners | `rounded-tile` (24px). `rounded-2xl` is pinned to the same |
| Control corners (buttons, inputs, chips, icon wells) | `rounded-control` (14px). `rounded-xl` is pinned to the same |

No hex literals in components. Greys (`gray-*`) are the neutral zinc ramp.

## Type

- Body: Onest, automatic (`font-sans` / `font-body`).
- Headings: `font-display` (Bricolage Grotesque), `font-semibold`,
  `tracking-[-0.03em]`, sentence case as written.
- Sizes are modest. Page H1: `text-[clamp(2rem,3.3vw,2.8rem)] leading-[1.08]`.
  Section H2: `text-[clamp(1.7rem,2.5vw,2.2rem)] leading-[1.08]`. Card titles:
  `text-lg` display semibold. Body `text-[0.95rem]`, small `text-[0.9rem]`.
- Eyebrows: `text-brand-text text-sm font-semibold` (on light `text-brand`),
  sentence case. Or the dot style in PageHero.
- Never: uppercase + wide letter-spacing labels, giant headings, monospace.

## Components

- Primary button: `bg-brand hover:bg-brand-hover rounded-control inline-flex
  h-11 items-center gap-2 px-5 text-sm font-semibold text-white`, optional
  Phosphor `ArrowRight size={16} weight="bold"` that nudges on hover.
- Secondary button: `rounded-control bg-white/[0.07] hover:bg-white/[0.13]`
  same size. On light: `border border-snow-line bg-white`.
- Card on dark: `rounded-tile border border-night-line bg-night-raised p-6`.
  Card on light: `rounded-tile border border-snow-line bg-white p-6`.
  Hover on a linked card: `hover:-translate-y-1` with a soft shadow, or
  `hover:border-white/20` on dark.
- Icon well: `rounded-control h-10 w-10 bg-brand/10 text-brand` (light) or
  `bg-brand/15 text-brand-text` (dark), icon size 20.
- Inputs: `rounded-control bg-field border border-line`, focus border brand.
- Icons: Phosphor only, server import
  `import { X } from "@phosphor-icons/react/dist/ssr"`, type from
  `@phosphor-icons/react`; `weight="duotone"` for decorative, `"bold"` for
  arrows. No emoji as icons.
- Section rhythm: `py-14 md:py-20`; container is `Container` (1280px,
  `px-6 lg:px-10`) so edges line up with the header and footer. Alternate dark
  and `bg-snow` sections where a page is long enough to need it.
- Motion: grids of cards take `className="home-reveal"` with
  `style={stagger(index % 4)}` (scroll-driven, CSS only). The first screen may use `home-enter` once. Nothing else animates on
  its own.
- Never on parts: no `home-reveal` or `home-enter` on any listing of parts
  (the /products grid, in-stock parts on category and make pages, related
  parts). The owner wants parts to appear at once; people scan them fast.

## Shared pieces (use these, do not copy class strings)

- Headings: `heading-page` (H1) and `heading-section` (H2), defined once in
  globals.css. Add only margins at the call site.
- Buttons: `btn-primary` (the one red action) and `btn-quiet`.
- First screen of any page: `PageHero` (photo, actions, `trust`, `footer`).
  On phones it shows the photo first.
- Photos: `src/lib/content/yard-photos.ts` (`PAGE_PHOTOS`, `CATEGORY_PHOTOS`,
  `MAKE_PHOTOS`). No page reuses the photo of the page before it.
- Icons: `src/components/ui/icons.ts`. Rating line: `ui/TrustLine`.
- Animation delay: `stagger(i)` from `ui/motion`.
- Forms: `FORM_CARD`, `FIELD_LABEL`, `FIELD_INPUT`, `FIELD_ERROR`,
  `FORM_STATUS` from `ui/form`: one white card, pale fields, no second panel.
- Hours wording: `site.hours.shortLine`.

## Banned

Yellow, cut corners, blur effects on scroll or entrance (owner, 5 Dec 2026),
red gradient washes behind headings, full-width photo
banners with a scrim, uppercase tracked labels, pill buttons, emoji icons,
anything over ~3rem except the home H1.
