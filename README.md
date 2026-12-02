# True News (truenews.press)

A bilingual (Bangla + English), Bangladesh-focused news platform with an **AI-powered newsroom**. This repository holds the launch plans and a Next.js app: the public website in both editions and an admin panel where Claude or ChatGPT write the stories, OpenAI creates images, voice and video, and the ad system runs itself.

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
- **http://localhost:3000/admin**: AI-powered newsroom and business system (80 modules)

`npm run build` builds the production site and `npm run typecheck` runs TypeScript. Copy `.env.example` to `.env.local` to connect AI (see **Connect AI** below); without it everything runs in demo mode.

## Screens

| Bangla homepage | Article | Phone |
|---|---|---|
| ![Bangla homepage](docs/screenshots/home-bn-desktop.jpg) | ![Article page](docs/screenshots/article-bn-desktop.jpg) | ![Phone](docs/screenshots/home-bn-mobile.jpg) |

| Category | Video | E-paper |
|---|---|---|
| ![Category page](docs/screenshots/category-bn-desktop.jpg) | ![Video page](docs/screenshots/video-bn-desktop.jpg) | ![E-paper](docs/screenshots/epaper-bn.jpg) |

| Admin dashboard | AI Writer | Story editor with AI assistant |
|---|---|---|
| ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) | ![AI Writer](docs/screenshots/admin-ai-writer.jpg) | ![Editor](docs/screenshots/admin-editor.jpg) |

| Autopilot | Video Studio | Ads dashboard |
|---|---|---|
| ![Autopilot](docs/screenshots/admin-autopilot.jpg) | ![Video Studio](docs/screenshots/admin-video.jpg) | ![Ads](docs/screenshots/admin-ads.jpg) |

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
| AI story | `/admin/ai/writer` → **Fill with an example** → **Write the story** → **Send for approval**; then approve and publish it in the editor and see it on the homepage under “নিউজরুম থেকে সর্বশেষ” |
| Autopilot | `/admin/ai/autopilot` → **Run now** on “Market rates” (publishes automatically) or “Agency wire” (drafts wait for an editor) |
| AI image, voice, video | `/admin/ai/images`, `/admin/ai/voice`, `/admin/ai/video` (script → scene illustrations → narration → preview → **Render video file**) |
| Automatic ads | Ads on the website are served by the engine; `/admin/ads` shows pacing, the automation log and what each slot will show; book an ad yourself at `/advertise` |
| Admin roles | Switch role from the user menu (top right of `/admin`) to see permissions change |
| Feature switches | `/admin/settings` → turn off comments, paywall, jobs, e-paper, AI assistant, cookie banner |
| Start over | `/admin/settings` → **Reset demo data** |

## What the template shows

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

**AI-powered admin (`/admin`).** Built from scratch on the approved light slate, blue and green colours.

| Area | What it does |
|---|---|
| **AI Writer** | Brief, wire copy or press release → complete story package: 3 headline options, kicker, standfirst, body, tags, section, district, SEO title/description/slug, illustration prompt, social post, push alert, the claims an editor must verify, sensitivity flags and a confidence rating. Optional featured illustration, audio version and translation for the other edition |
| **Story editor** | AI assistant beside the story: headline ideas, rewrite (tighten, expand, simplify, fix grammar, neutral tone), standfirst, SEO, tags, translation, fact-check assistant, social posts, push alert, image and audio. Workflow with automatic routing (court matters → legal review, unverified or health claims → fact checking), publish checklist, scheduling and revisions |
| **Autopilot** | Pipelines that run on their own: agency wire → drafts, market data → story, weather and prayer times, match results, translation of every Bangla story, audio for every story, illustrations, a daily video, social posts, the morning newsletter and comment moderation. Each has a trigger, steps, daily cap, budget and a review policy; every run is logged |
| **Image / Voice / Video Studio** | AI featured images and illustrations (labelled, never real people); text-to-speech for the “Listen” button (OpenAI or ElevenLabs, browser voice in demo); news videos from a story: script, scene illustrations, narration, captions, preview and an in-browser render to a video file, plus Sora B-roll clips |
| **AI settings & keys** | Connection status, Claude/ChatGPT model choice, house image style, voices, daily and monthly budgets with spend by task, publishing policy (what may auto-publish), test button and setup steps |
| **Ads (automatic)** | Ad engine with priority (sponsorship → standard → backfill → house), even pacing, targeting, frequency caps and brand safety; rules that stop campaigns at budget or end date, pause weak creatives, auto-approve creatives that pass checks and raise invoices with 15% VAT; slot simulator; AI ad copy; self-serve booking at `/advertise` |
| **Newsroom** | Dashboard, analytics, approval queue board, homepage and breaking banners with expiry, emergency mode, live blogs, corrections, translations, fact checks, assignments, calendar |
| **Everything else** | 80 modules (media, audience, revenue, marketplace, data, SEO, team, settings) with search, filters, sorting, bulk actions, CSV export, forms with validation, workflow actions and history; roles and permissions; system health; developer API and SQL schema |

## Connect AI (Claude or ChatGPT)

1. Get keys: **Claude** at console.anthropic.com, **ChatGPT / OpenAI** (also images, voice and Sora video) at platform.openai.com, optionally **ElevenLabs** for voices.
2. Add them as environment variables (Vercel → Project → Settings → Environment Variables), with an admin password:

   | Variable | Purpose |
   |---|---|
   | `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET` | Required for live AI. Locks `/admin` and admin API writes behind sign-in |
   | `ANTHROPIC_API_KEY` | Claude for stories, translation, SEO, fact-check help and moderation (default model `claude-opus-5-5`; Sonnet 5.5 and Haiku 5.5 selectable in AI settings) |
   | `OPENAI_API_KEY` | ChatGPT text (optional), `gpt-image-1` images, `gpt-4o-mini-tts` voice, `sora-2` video |
   | `ELEVENLABS_API_KEY`, `ELEVENLABS_VOICE_ID` | Optional multilingual voices |
   | `AI_DAILY_BUDGET_USD` | Server-side spending cap per day (default 20) |

3. Redeploy, sign in at `/admin/login`, open **AI settings & keys** and press **Test connection**.

**Safety built in:** keys stay on the server; live AI runs only for signed-in staff (a public deployment without `ADMIN_PASSWORD` stays in free demo mode); per-IP rate limits and daily budgets; every request is logged with its cost; AI stories are drafts until an editor approves them, and only low-risk data topics (weather, prayer times, market rates, sports results) may auto-publish, never politics, crime, health, opinion or anything flagged sensitive; stories, images and videos carry “AI-assisted / AI-generated” labels; images never show real people. Claude requests use structured output and an automatic fallback model if a request is declined.

## Connect a database

The app talks to data through one registry (`lib/store/`), so screens do not change when you connect a database.

1. **Get the schema.** `GET /api/v1/_schema` returns PostgreSQL `CREATE TABLE` statements for all 80 modules (also on `/admin/developer`). Run them on your database (PostgreSQL, Supabase or Neon).
2. **Implement the server store.** Replace the five functions in `lib/store/server.ts` (`list`, `get`, `create`, `update`, `remove`) with queries, for example using Prisma, Drizzle or the Supabase client. The REST API at `/api/v1/{resource}` and `/api/v1/{resource}/{id}` already calls them.
3. **Switch the browser to the API.** Set `NEXT_PUBLIC_DATA_SOURCE=api` so the admin panel and the public widgets use the REST API instead of browser storage.
4. **Sign-in and permissions.** `ADMIN_PASSWORD` already locks `/admin`, `/api/ai` and admin writes to `/api/v1`. For a larger team, switch to SSO with two-step verification, check roles on the server (the same `can()` rules in `lib/store/index.ts`), and replace the demo reader login in `lib/reader.ts` with OTP or Auth.js. Move AI media from browser storage (`lib/blobstore.ts`) to S3, R2 or Vercel Blob.
5. **Plug in services.** Payment gateways (bKash, Nagad, Rocket, SSLCommerz), email and SMS, web push, Google Ad Manager backfill, YouTube IDs for videos, data feeds and agency wires for Autopilot, and a scheduler (Vercel Cron or a queue worker) to run Autopilot pipelines server-side. Each demo screen notes where the live service plugs in.

## What is sample, and what production needs

- **All stories, names and figures are sample content**, not real news. The site shows a banner saying so.
- **No database yet.** Demo data, AI images, audio and videos live in your browser until a database and object storage are connected.
- **Set `ADMIN_PASSWORD` before going live.** Without it `/admin` is open (demo mode).
- **AI is real once keys are added**; payments, OTP and push are still simulated. Autopilot runs from the browser in the demo; schedule it on the server for production.
- Images are placeholders; production uses the media pipeline.

## Project structure

```
app/(site)/[lang]/   Public website, one tree for both editions
app/(admin)/admin/   Newsroom system
app/api/v1/          REST API for every module, plus /_schema
app/*.ts, *.xml/     robots, sitemap, Google News sitemap, RSS, manifest
components/site/     Website UI: portal blocks, widgets, services, media
components/cms/      Admin: shell, generic module screens, AI Writer, studios, Autopilot, editor, ads
app/api/ai/          AI gateway (text, image, voice, video, status) · app/api/auth: sign-in
lib/ai/              AI tasks and schemas, demo generators, Claude / OpenAI / ElevenLabs providers
lib/ads/             Ad decision engine and automation rules
lib/store/           Module registry (incl. AI and ads modules), demo data, adapters, SQL
lib/                 i18n and Bangla dates, sample stories, reader state
public/              Icons, service worker, offline page
docs/                Plans and screenshots
middleware.ts        Bangla at /, English at /en; admin and API protection
```
