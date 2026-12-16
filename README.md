# Zainverse Edits — Video Editor Portfolio + Admin Dashboard

A premium brutalist portfolio for a short-form video editor. It runs on one Cloudflare Worker with D1 (database) and R2 (file storage), plus static assets. All site content comes from the database. Nothing is hard-coded in the page.

- **Live site:** https://zainverse-edits-261hac.freebuff.site
- **Admin dashboard:** https://zainverse-edits-261hac.freebuff.site/#admin
- **First-run password:** `Editor@123` — change it in **Site Settings → Admin password** before sharing the link.
- **Default contact email:** `hello@zainverseedits.com` · **WhatsApp:** `919876543210` · Social links are sample handles. Replace them in **Site Settings**.

## What is inside

- **Public page:** top bar, hero (name, pitch, showreel, trust numbers, availability), filterable projects with case-study popups and hover video previews, showreel, services, 3 pricing tiers, process, visible-only reviews, FAQ, contact form + email/WhatsApp/social buttons, footer, offer bar, slots banner and timed offer popup.
- **Admin dashboard (`/#admin`):** Site Settings, Projects, Showreel, Services & Pricing, Offers, Reviews, FAQ, Messages, Emails, Mouse Pointer, Scrollbar Icon, Link Preview, Ask AI.
- **Ask AI:** plain-English orders work offline (no paid AI key). Put one order per line or separate with semicolons. Supported examples:
  - `change my name to X`
  - `make the accent color orange`
  - `hide the offer bar`
  - `add a project called Reel Pack with price 499`
  - `put 20% off festival offer on`
  - `hide the review from Rahul`
  - `add FAQ: Do you edit 4K videos? Yes`
  - `list projects` / `list offers`
  Unsupported orders fail clearly, and every run is saved in the order log.
- **Uploads:** thumbnails, reel video, project packs, pointer image, scrollbar icon, logo and link-preview image. Max **50 MB** per file. Files are stored in R2 and served from `/files/...` with Range support and long cache headers.
- **Live updates:** the public page refreshes on focus, on tab visibility change, and every 20 seconds. It also listens for a same-browser update signal from the dashboard. Saves never require a manual refresh.
- **Link preview:** the Worker injects full-URL Open Graph and Twitter tags into the HTML for every share. The dashboard can regenerate a 1200×630 image from the current name/logo or upload a custom one.

## Project layout

```
src/worker.js              Single Worker: API, auth, DB schema + seed, Ask AI, uploads, files, meta tags
public/index.html          App shell with OG placeholder
public/app.js              Public site + hash routing (#admin)
public/admin.js            Dashboard core, events, editor forms, OG canvas generator
public/admin-extra.js      Dashboard tabs: Offers, Reviews, FAQ, Messages, Emails, Pointer, Scrollbar, Preview, Ask AI
public/styles.css          Public design and responsive rules
public/admin.css           Dashboard design and responsive rules
public/assets/             Custom poster art, OG image, favicon
public/media/              Self-hosted project clips, showreel, sample pack PDF
public/fonts/              Self-hosted WOFF2 fonts
public/og-image.png        Default share image (1200×630)
scripts/build-art.mjs      Rebuilds poster art + OG image (SVG → PNG via resvg)
scripts/build-media.mjs    Rebuilds motion clips + synthesized audio (ffmpeg-static)
schema.sql                 D1 schema reference (Worker creates + seeds tables automatically)
wrangler.jsonc             Local Wrangler config
sites.manifest.json        Sites deploy manifest
```

## Run locally

```bash
npm install
npm run dev          # http://127.0.0.1:8787
```

The local Worker creates its D1 tables and starter content on the first request. Local data lives in `.wrangler/state`. To reset local data, stop the server and delete `.wrangler/state`.

Open `http://127.0.0.1:8787/#admin` and log in with `Editor@123`.

## Email (optional)

Contact briefs are always saved in **Messages**. To also send contact notifications and subscriber broadcasts, add a [Resend](https://resend.com) API key as a Worker secret:

- `RESEND_API_KEY` — required for sending email
- `EMAIL_FROM` — optional verified sender (for example `Zainverse Edits <hello@yourdomain.com>`)

On Freebuff Sites, add these in **Sites → Secrets** for the site. Until `RESEND_API_KEY` is set, the dashboard shows a clear setup notice and broadcasts show that message instead of failing silently.

## Storage

- D1 binding `DB` — tables from `src/worker.js` (`SCHEMA`), seeded once with starter content.
- R2 binding `FILES` — uploaded files under `uploads/`.
- `ASSETS` — static files from `public/`.

Both preview and production environments need their own `DB` and `FILES` bindings. The Worker creates the schema and seed automatically when a fresh database is first used.

## Deploy

```bash
npm run deploy       # Cloudflare Workers deploy (needs your own account + wrangler login)
```

For Freebuff Sites, deploy the manifest:

```json
{ "entrypoint": "src/worker.js", "compatibilityDate": "2026-12-15", "modules": [{ "name": "src/worker.js", "type": "esm", "path": "src/worker.js" }], "assetsDirectory": "public", "spa": true }
```

## Admin authentication

- Password is stored as a PBKDF2-SHA256 hash in the `meta` table (100,000 iterations, per-install salt).
- The dashboard receives an HMAC-signed bearer token valid for 30 days. It is kept in `localStorage` under `zv_admin_token`.
- Change the password from **Site Settings → Admin password**. Changing it invalidates old sessions on the next request.
- One password protects the whole dashboard. There is no third-party login and no user account system.

## Notes

- Starter projects, reviews, pricing and contact details are polished sample content for a video editor. Replace names, quotes, handles and WhatsApp number with your real details before sending the link to clients.
- The default accent is orange (`#FF4A1C`) with a lime highlight (`#C8FF3D`). Colours, fonts and effect toggles are editable in Site Settings.
- Low-effects mode and `prefers-reduced-motion` reduce animations, grain and hover previews.
- Ask AI is a deterministic offline command parser. It is intentionally limited to clear, supported orders and never calls an external model.
