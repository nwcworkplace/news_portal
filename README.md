# True News (truenews.press)

A bilingual (Bangla + English), Bangladesh-focused news platform. This repository holds the launch plans and a **Next.js template** that shows the full system: the public website in both editions and the newsroom system behind it.

| Plans | |
|---|---|
| [docs/MVP_PLAN.md](docs/MVP_PLAN.md) | All 67 feature modules in Must-have / Should-have / Later phases, with dependencies, risks, business value and a dated build order |
| [docs/AUTOMATION_PLAN.md](docs/AUTOMATION_PLAN.md) | All 72 business-automation areas phased the same way, with automation levels, guardrails and architecture |

## Run the template

Requires Node.js 20 or later.

```bash
npm install
```

```bash
npm run dev
```

Then open:

- **http://localhost:3000**: Bangla edition (lives at the root)
- **http://localhost:3000/en**: English edition
- **http://localhost:3000/admin**: newsroom and business system (87 modules)

`npm run build` regenerates `lib/plan.json` from the two plan documents and builds the production site. `npm run typecheck` runs TypeScript.

## Screens

| Bangla homepage | Article | Phone |
|---|---|---|
| ![Bangla homepage](docs/screenshots/home-bn-desktop.jpg) | ![Article page](docs/screenshots/article-bn-desktop.jpg) | ![Phone](docs/screenshots/home-bn-mobile.jpg) |

| Category | Video | E-paper |
|---|---|---|
| ![Category page](docs/screenshots/category-bn-desktop.jpg) | ![Video page](docs/screenshots/video-bn-desktop.jpg) | ![E-paper](docs/screenshots/epaper-bn.jpg) |

| Admin dashboard | Story editor | Comment moderation |
|---|---|---|
| ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) | ![Editor](docs/screenshots/admin-editor.jpg) | ![Comments](docs/screenshots/admin-comments.jpg) |

## Try it (demo data)

Everything works without a database. Demo data lives in your browser, so the website and the admin panel share it: a comment posted on a story shows up in **Admin → Comments**, a membership bought at `/checkout` shows up in **Admin → Payments, Invoices and Subscriptions**, and so on.

| To try | Do this |
|---|---|
| Reader login | `/account` → any mobile number like `01711000000` → code **123456** |
| Save, follow, history | Tap **সংরক্ষণ** on a story; follow a section or district; see them in `/account` |
| Comment moderation | Post a comment on a story, then approve it in `/admin/comments` |
| Membership and paywall | Premium (⭐) stories allow 3 free reads a month; buy a plan at `/membership` with any gateway (demo PIN: any 4–5 digits) |
| Jobs, classifieds, events | Apply for a job, post an ad (goes to review), register for an event to get a QR ticket |
| Press card check | `/verify` → `TN-PC-0001` |
| Admin roles | Switch role from the user menu (top right of `/admin`) to see permissions change |
| Feature switches | `/admin/settings` → turn off comments, paywall, jobs, e-paper, AI assistant, cookie banner |
| Start over | `/admin/settings` → **Reset demo data** |

## What the template shows

Every admin screen carries its plan phase (**P1** Must-have, **P2** Should-have, **P3** Later) and the backlog IDs it demonstrates.

**Website (both editions).** Bangla is served at the root and English under `/en` by `middleware.ts`. Dates use Asia/Dhaka time, Bangla numerals, the Bangla calendar (বঙ্গাব্দ) and Hijri dates.

| Route | What it shows |
|---|---|
| `/`, `/en` | Homepage: red True News header with date line, menu with every section and service, search, language, dark mode and login; breaking ticker; live banner; lead, top stories and latest; True News TV; section blocks; Fact Check, opinion, divisions, newsletter, poll and markets. Ad positions: top leaderboard, right-rail box, billboard, mid and bottom leaderboards, in-feed bands between sections, sidebar box and a sticky half-page |
| `/{section}/{id}/{slug}` | Article: kicker, byline, share buttons, Google News follow, listen (text-to-speech), text size, save, print, reading progress, “read also” inserts, in-article ads, metered paywall on premium stories, reactions, moderated comments, WhatsApp channel prompt, related and more-in-section, JSON-LD, hreflang |
| `/category/{slug}`, `/latest`, `/author/{slug}` | Category page: sub-section links, follow button, lead grid, row of four, large ad, “more” list with in-list ad and **load more** |
| `/country`, `/country/{district}`, `/map` | All 8 divisions and 64 districts, district pages with follow, and an interactive division map |
| `/tv`, `/tv/v/{id}`, `/tv/{show}` | Video hub (dark hero, section rows, carousels, editor's picks, load more), video page with click-to-load player, chapters and transcript; studio shows |
| `/account` | OTP or email login, profile, saved stories, reading history, follows, newsletters, browser notifications, membership, data download and deletion |
| `/membership`, `/checkout`, `/donate` | Plans from the admin, checkout with bKash, Nagad, Rocket, card (SSLCommerz) and bank transfer (simulated), VAT receipt, donations |
| `/jobs`, `/classifieds`, `/directory`, `/events` | Job search and applications, post a job, classifieds with fraud reports, business directory, events with QR tickets |
| `/epaper`, `/stories`, `/gallery`, `/podcasts` | E-paper viewer (pages, zoom, premium editions), web stories, photo galleries with lightbox, podcast player |
| `/elections`, `/sports`, `/markets`, `/education` | Election results, live scores and table, market rates with converter and gold calculator, exam result checker and calendar |
| `/assistant`, `/support`, `/verify`, `/secure-tip` | AI news assistant that answers only from published stories with sources, help chat and tickets, press card verification, whistleblower guidance |
| `/search` | Bangla-aware search with phonetic matching (type `dhaka`, `nirbachon`), voice search in the header |
| `/fact-check`, `/live/cyclone`, `/send-news`, `/complaints`, `/corrections`, `/archive`, `/info/*` | Fact Check hub, live blog, reader tips and complaints (saved to the admin queues), corrections, archive, policy pages |
| PWA | `manifest.webmanifest`, icons, service worker with offline page (`public/sw.js`) |
| SEO | `/sitemap.xml`, `/news-sitemap.xml`, `/feed.xml`, `/robots.txt`, NewsArticle, VideoObject, ClaimReview and paywall markup |

**Newsroom system (`/admin`).** Light slate sidebar with a page filter and collapsible groups, breadcrumb top bar, notifications and role switcher. 87 modules across Newsroom, Content library, Fact Check & trust, Audience, Revenue, Marketplace, Live data, Automation & AI, People & HR, Operations and Platform. Every module has a list (search, status filters, sorting, bulk actions, CSV export), create and edit forms with validation, record pages with workflow actions, and an activity history from the audit log. Special screens: dashboard (key numbers, stories by desk and stage, review queue, assignments), story editor with publish checklist, approval board, homepage curation, distribution, automation hub with emergency stop, AI gateway, SEO, analytics, roles matrix, developer page, settings and the roadmap of every planned feature.

## Connect a database

The app talks to data through one registry (`lib/store/`), so screens do not change when you connect a database.

1. **Get the schema.** `GET /api/v1/_schema` returns PostgreSQL `CREATE TABLE` statements for all 87 modules (also on `/admin/developer`). Run them on your database (PostgreSQL, Supabase or Neon).
2. **Implement the server store.** Replace the five functions in `lib/store/server.ts` (`list`, `get`, `create`, `update`, `remove`) with queries, for example using Prisma, Drizzle or the Supabase client. The REST API at `/api/v1/{resource}` and `/api/v1/{resource}/{id}` already calls them.
3. **Switch the browser to the API.** Set `NEXT_PUBLIC_DATA_SOURCE=api` so the admin panel and the public widgets use the REST API instead of browser storage.
4. **Add real sign-in and permissions.** Put `/admin` and `/api/v1` behind company SSO with two-step verification, check roles on the server (the same `can()` rules in `lib/store/index.ts`), and replace the demo reader login in `lib/reader.ts` with OTP or Auth.js.
5. **Plug in services.** Payment gateways (bKash, Nagad, Rocket, SSLCommerz), email and SMS, web push, Google Ad Manager, YouTube IDs for videos, data feeds and an LLM for the assistant. Each demo screen notes where the live service plugs in.

## What is sample, and what production needs

- **All stories, names and figures are sample content**, not real news. The site shows a banner saying so.
- **No database or real authentication yet.** Do not treat the template's `/admin` as secure until step 4 above is done.
- **Payments, OTP, push and AI are simulated.** No money moves and no messages are sent.
- Images are placeholders; production uses the media pipeline.

## Project structure

```
app/(site)/[lang]/   Public website, one tree for both editions
app/(admin)/admin/   Newsroom system
app/api/v1/          REST API for every module, plus /_schema
app/*.ts, *.xml/     robots, sitemap, Google News sitemap, RSS, manifest
components/site/     Website UI: portal blocks, widgets, services, media
components/admin/    Admin shell, generic module screens, editor, panels
lib/store/           Module registry, demo data, browser and API adapters, SQL
lib/                 i18n and Bangla dates, sample stories, reader state
public/              Icons, service worker, offline page
scripts/             build-plan-data.mjs (plans → lib/plan.json)
docs/                Plans and screenshots
middleware.ts        Bangla at /, English at /en
```
