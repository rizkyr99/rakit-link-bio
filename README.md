# Rakit Bio — Link-in-Bio & Mini Storefront Template

A standalone, config-driven Next.js template for Rakit Works' Linktree replacements & digital menu storefronts. Completely separate from `profile-web`.

## Features

- **Profile header** — logo or monogram avatar, category pill, tagline, per-business color preset (`espresso`, `emerald`, `terracotta`, `ink`, `cobalt`, `rose`) and surface (`light`, `warm`, `dark`).
- **Live open/closed status** — automatically computed in WIB/WITA/WIT with an expandable Monday–Sunday schedule.
- **Primary WhatsApp CTA** — pre-filled message (`wa.me/62...`).
- **Links tab** — icons & badges for Instagram, TikTok, GoFood, GrabFood, ShopeeFood, Tokopedia, Shopee, YouTube, Website, Promo, and custom links.
- **Embedded Menu / Catalog tab** — category filters, formatted Rupiah prices, badges (`Favorit`, `Baru`), sold-out state, and multi-item selection with quantity steppers + WhatsApp order summary.
- **Location & Google Maps card** — address, landmark note, 1-tap copy address, and direct Google Maps link.
- **Printable QR card** (`/<slug>/qr`) — downloadable high-res PNG table card (`1200×1600`) and print-ready layout.
- **Rakit Works credit** — subtle `"Dirakit oleh Rakit Works"` footer (set `hideBranding: true` for paid upgrades).

## Add a New Business (~5 Minutes)

1. Copy `src/data/businesses/kopi-senja.ts` to `src/data/businesses/<your-slug>.ts`.
2. Update the name, tagline, theme, WhatsApp number, links, location, and optional menu/catalog.
3. *(Optional)* Drop a logo in `public/logos/<your-slug>.png` and set `logoUrl: '/logos/<your-slug>.png'`.
4. Register it in `src/data/index.ts`.
5. Preview at `http://localhost:3001/<your-slug>` and `http://localhost:3001/<your-slug>/qr`.

## Run Locally

```bash
npm install
npm run dev
```

Runs on port `3001` so it doesn't collide with `profile-web` (`3000`).

## Deployment Modes

- **Hub mode (default, e.g. `bio.rakit.works`)**: Leave `NEXT_PUBLIC_SITE_SLUG` unset. Every business is statically generated at `/<slug>` and `/<slug>/qr`.
- **Standalone client mode (custom domain, e.g. `kopisenja.com`)**: Set `NEXT_PUBLIC_SITE_SLUG=<slug>` in `.env.local` (and optionally `hideBranding: true` in the business config) so `/` renders that single business directly.
