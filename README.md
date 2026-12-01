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
- **http://localhost:3000/admin**: newsroom system (CMS, workflow, automation, roadmap)

`npm run build` regenerates `lib/plan.json` from the two plan documents and builds the production site. `npm run typecheck` runs TypeScript.

## Screens

| Bangla homepage | Article | Phone |
|---|---|---|
| ![Bangla homepage](docs/screenshots/home-bn-desktop.jpg) | ![Article page](docs/screenshots/article-bn-desktop.jpg) | ![Phone](docs/screenshots/home-bn-mobile.jpg) |

| Story editor and workflow | Automation hub | Roadmap of every feature |
|---|---|---|
| ![Editor](docs/screenshots/admin-editor.jpg) | ![Automation hub](docs/screenshots/admin-automation.jpg) | ![Roadmap](docs/screenshots/admin-roadmap.jpg) |

## What the template shows

Every screen carries its plan phase (**P1** Must-have, **P2** Should-have, **P3** Later) and the backlog IDs it demonstrates.

**Website (both editions)**

| Route | What it demonstrates | Plan IDs |
|---|---|---|
| `/`, `/en` | Breaking ticker with pause control, live-coverage banner, lead and top stories, latest, section blocks, True News TV strip, Fact Check box, ad slots, 8 divisions | WEB-02, WEB-03, CMS-06, REV-01 |
| `/{section}/{id}/{slug}` | Article: bylines, BST times, reading time, labels, correction notice, share bar (Facebook, WhatsApp, Messenger, Telegram, X), related, JSON-LD, hreflang, canonical redirect for wrong slugs | WEB-04, SEO-02/03/05, LNG-07, EWF-06 |
| `/country`, `/country/{district}` | All 8 divisions and 64 districts with story counts | CMS-03, WEB-05 |
| `/fact-check` | Fact Check hub, 7-level rating scale, ClaimReview markup on fact-check stories | FCK-01, FCK-02 |
| `/tv`, `/tv/{show}` | True News TV: News bulletin, Podcast, Talk Show | MED-01, MED-02 |
| `/live/cyclone` | Live blog with timestamps and LiveBlogPosting markup | CMS-12 |
| `/search` | Bangla-aware search (Unicode normalisation, Bangla and English digits) | LNG-08, WEB-06 |
| `/send-news`, `/complaints` | Reader tips with consent, complaints with reference numbers | SUB-01, LEG-04 |
| `/corrections`, `/archive`, `/info/*` | Corrections register, date archive, trust and policy pages | EWF-06, WEB-07, WEB-12 |
| `/sitemap.xml`, `/news-sitemap.xml`, `/feed.xml`, `/robots.txt` | Sitemaps, Google News sitemap, RSS | SEO-04, SEO-06 |

Bangla is served at the root and English under `/en` by `middleware.ts` (decision D2). Dates use Asia/Dhaka time, Bangla numerals, the Bangla calendar (বঙ্গাব্দ) and Hijri dates.

**Newsroom system (`/admin`)**: dashboard, articles, a working story editor (roles, publish checklist, sensitivity flags that route to fact checking or legal review, breaking fast path, AI suggestions, search and social previews), approval board, assignments and event calendar, homepage curation with emergency mode, media library, Fact Check desk, leads and reader submissions, distribution and push alerts, SEO, analytics, advertising, CRM, automation hub with emergency stop and spending caps, AI gateway, people and roles, complaints and legal requests, compliance calendar, audit log, system and backups, settings, a roadmap of all 67 modules, 72 automation areas and 195 backlog items, and pages describing each Later module.

## What is sample, and what production needs

- **All stories, names and figures are sample content**, not real news. The site shows a banner saying so.
- **No database or real authentication.** Content comes from `lib/data.ts`, `lib/pages.ts` and `lib/admin-data.ts`. In production, `/admin` must sit behind company SSO with two-step verification and zero-trust access (`SEC-01`, `SEC-02`). Do not treat the template's `/admin` as secure.
- **Forms do not send anywhere.** Images are placeholders; production uses the media pipeline (`PLT-03`).
- **Next step** is decision D1 in the MVP plan: connect a CMS (the plan recommends Payload CMS on PostgreSQL) in place of the sample data files, keeping these routes and components.

## Project structure

```
app/(site)/[lang]/   Public website, one tree for both editions
app/(admin)/admin/   Newsroom system
app/*.ts, app/*.xml/ robots, sitemap, Google News sitemap, RSS
components/site/     Website UI (server and client components)
components/admin/    Newsroom UI, story editor, interactive panels
lib/                 i18n and Bangla dates, sample data, plan.json
scripts/             build-plan-data.mjs (plans → lib/plan.json)
docs/                Plans and screenshots
middleware.ts        Bangla at /, English at /en
```
