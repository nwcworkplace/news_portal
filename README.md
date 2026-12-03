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
- **http://localhost:3000/admin**: AI-powered newsroom and business system

`npm run build` builds the production site and `npm run typecheck` runs TypeScript. Copy `.env.example` to `.env.local` to connect AI (see **Connect AI** below); without it everything runs in demo mode.

## Screens

| Bangla homepage | Article | Phone |
|---|---|---|
| ![Bangla homepage](docs/screenshots/home-bn-desktop.jpg) | ![Article page](docs/screenshots/article-bn-desktop.jpg) | ![Phone](docs/screenshots/home-bn-mobile.jpg) |

| Category | Video | English edition |
|---|---|---|
| ![Category page](docs/screenshots/category-bn-desktop.jpg) | ![Video page](docs/screenshots/video-bn-desktop.jpg) | ![English edition](docs/screenshots/home-en-desktop.jpg) |

| Admin dashboard | AI Writer | Story editor with AI assistant |
|---|---|---|
| ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) | ![AI Writer](docs/screenshots/admin-ai-writer.jpg) | ![Editor](docs/screenshots/admin-editor.jpg) |

| Autopilot | Video Studio | Ads dashboard |
|---|---|---|
| ![Autopilot](docs/screenshots/admin-autopilot.jpg) | ![Video Studio](docs/screenshots/admin-video.jpg) | ![Ads](docs/screenshots/admin-ads.jpg) |

| Social auto-share & accounts | Photocards & AI captions (story editor) | Social post queue |
|---|---|---|
| ![Social accounts](docs/screenshots/admin-social.jpg) | ![Photocards and captions](docs/screenshots/admin-share-preview.jpg) | ![Post queue](docs/screenshots/admin-social-queue.jpg) |

| Post list | Sort news (lead and top stories) | Daily website report |
|---|---|---|
| ![Post list](docs/screenshots/admin-posts.jpg) | ![Sort news](docs/screenshots/admin-sort-news.jpg) | ![Daily report](docs/screenshots/admin-daily-report.jpg) |

| Comment cards & quotes | | |
|---|---|---|
| ![Comment cards](docs/screenshots/admin-comment-cards.jpg) | | |

| Photocard designer | AI settings & keys | Article on a phone |
|---|---|---|
| ![Photocard designer](docs/screenshots/admin-cards.jpg) | ![AI settings](docs/screenshots/admin-ai-settings.jpg) | ![Article on a phone](docs/screenshots/article-bn-mobile.jpg) |

## Try it (demo data)

Everything works without a database. Demo data lives in your browser, so the website and the admin panel share it: a comment posted on a story shows up in **Admin → Comments**, a job application in **Admin → Job applications**, a self-serve ad booking in **Admin → Campaigns**, and so on.

| To try | Do this |
|---|---|
| Reader login | `/account` → any mobile number like `01711000000` → code **123456** |
| Save, follow, history | Tap **সংরক্ষণ** on a story; follow a section or district; see them in `/account` |
| Comment moderation | Post a comment on a story, then approve it in `/admin/comments` |
| Jobs, classifieds, events | Apply for a job, post an ad (goes to review), register for an event to get a QR ticket |
| Press card check | `/verify` → `TN-PC-0001` |
| One place for all news | `/admin/stories/new` → the start panel has four tabs: **Write it yourself**, **AI Writer**, **Reporter messages** and **Autopilot drafts**. Every route ends in the same editor, so one person can check and publish everything |
| Fix a picture, voice or video | In a post press **Correct in Image Studio** (or Voice / Video Studio), change it there, press **Use in the post** and you land back in the post with the new file |
| Reporter message → story | `/admin/desk/inbox` → **Test message** → **Generate…** (add your own instructions, section, length) → open the story; its sidebar shows the **Source message**. Send a second message from the same number and it joins the same thread |
| AI story | `/admin/ai/writer` → **Fill with an example** → **Write the story** → **Send for approval**; then approve and publish it in the editor and see it on the homepage under “নিউজরুম থেকে সর্বশেষ” |
| Autopilot | `/admin/ai/autopilot` → **Run now** on “Market rates” (publishes automatically) or “Agency wire” (drafts wait for an editor) |
| AI image, voice, video | `/admin/ai/images`, `/admin/ai/voice`, `/admin/ai/video` (script → scene illustrations → narration → preview → **Render video file**) |
| Social auto-share | `/admin/social` shows the connected accounts (demo: 5 Facebook Pages including a Barishal division Page and a Chattogram district Page, 2 YouTube channels, and more). Publish a story and, within seconds, `/admin/social/queue` shows a photocard and AI caption for every matching account; design cards at `/admin/social/cards` |
| Free photos | Every story shows a topic-matched real photo; in the story editor use **Free photos** or **Auto-pick photo** |
| Automatic ads | Ads on the website are served by the engine; `/admin/ads` shows pacing, the automation log and what each slot will show; book an ad yourself at `/advertise` |
| Admin roles | Switch role from the user menu (top right of `/admin`) to see permissions change |
| Feature switches | `/admin/settings` → turn off comments, jobs, classifieds, AI assistant, cookie banner |
| Start over | `/admin/settings` → **Reset demo data** |

## What the template shows

**Website (both editions).** Bangla is served at the root and English under `/en` by `middleware.ts`. Dates use Asia/Dhaka time, Bangla numerals, the Bangla calendar (বঙ্গাব্দ) and Hijri dates.

| Route | What it shows |
|---|---|
| `/`, `/en` | Homepage: red True News header with date line, menu with every section and service, search, language, dark mode and login; breaking ticker; live banner; lead, top stories and latest; True News TV; section blocks; Fact Check, opinion, divisions, newsletter, poll and markets. Ad positions: top leaderboard, right-rail box, billboard, mid and bottom leaderboards, in-feed bands between sections, sidebar box and a sticky half-page |
| `/{section}/{id}/{slug}` | Article: kicker, byline, share buttons, Google News follow, listen (text-to-speech), text size, save, print, reading progress, “read also” inserts, in-article ads, reactions, moderated comments, WhatsApp channel prompt, related and more-in-section, JSON-LD, hreflang |
| `/category/{slug}`, `/latest`, `/author/{slug}` | Category page: sub-section links, follow button, lead grid, row of four, large ad, “more” list with in-list ad and **load more** |
| `/country`, `/country/{district}`, `/map` | All 8 divisions and 64 districts, district pages with follow, and an interactive division map |
| `/tv`, `/tv/v/{id}`, `/tv/{show}` | Video hub (dark hero, section rows, carousels, editor's picks, load more), video page with click-to-load player, chapters and transcript; studio shows |
| `/account` | OTP or email login, profile, saved stories, reading history, follows, newsletters, browser notifications, data download and deletion |
| `/jobs`, `/classifieds`, `/directory`, `/events` | Job search and applications, post a job, classifieds with fraud reports, business directory, events with QR tickets |
| `/stories`, `/gallery`, `/podcasts` | Web stories, photo galleries with lightbox, podcast player |
| `/elections`, `/sports`, `/markets`, `/education` | Election results, live scores and table, market rates with converter and gold calculator, exam result checker and calendar |
| `/assistant`, `/support`, `/verify`, `/secure-tip` | AI news assistant that answers only from published stories with sources, help chat and tickets, press card verification, whistleblower guidance |
| `/search` | Bangla-aware search with phonetic matching (type `dhaka`, `nirbachon`), voice search in the header |
| `/fact-check`, `/live/cyclone`, `/send-news`, `/complaints`, `/corrections`, `/archive`, `/info/*` | Fact Check hub, live blog, reader tips and complaints (saved to the admin queues), corrections, archive, policy pages |
| PWA | `manifest.webmanifest`, icons, service worker with offline page (`public/sw.js`) |
| SEO | `/sitemap.xml`, `/news-sitemap.xml`, `/feed.xml`, `/robots.txt`, NewsArticle, VideoObject and ClaimReview markup |

**AI-powered admin (`/admin`).** Built from scratch on the approved light slate, blue and green colours.

| Area | What it does |
|---|---|
| **New post (the one place)** | Staff write in the editor, or start from **AI Writer** (a brief), **Reporter messages** (WhatsApp / Messenger) or **Autopilot drafts**; all become the same kind of post with the same checks, approval and publishing. The post list can be filtered by where a post **came from** (Staff, AI Writer, Autopilot, Reporter inbox, Pull news, Translation) and links back to the reporter message |
| **Generate with AI** | Every text field the AI can write has a **Generate with AI** button: in the story editor (headline, shoulder, hanger, standfirst, body, featured image, alt text, photocard headline, tags, SEO title, meta description, URL slug, audio), in add/edit forms for editorial modules (titles, descriptions, captions, meta title, meta description, meta keywords, questions), on **post meta tags** (per row and **Generate all missing with AI**), in settings (tagline, site meta title/description/keywords, about, contact, terms, privacy, ad tariff, comment policy, footer), in the Image and Voice Studios, the AI Writer, breaking banners and social posts. It writes from the post idea and whatever the post already has; on an empty post it first asks for the idea in a pop-up. It keeps the post's language, respects length limits, never invents facts (policy pages get [brackets] for details to add) and has **Undo** |
| **AI Writer** | Brief, wire copy or press release → complete story package: 3 headline options, kicker, standfirst, body, tags, section, district, SEO title/description/slug, illustration prompt, social post, push alert, the claims an editor must verify, sensitivity flags and a confidence rating. Optional featured illustration, audio version and translation for the other edition |
| **Story editor** | AI assistant beside the story: headline ideas, rewrite (tighten, expand, simplify, fix grammar, neutral tone), standfirst, SEO, tags, translation, fact-check assistant, social posts, push alert, image and audio. Workflow with automatic routing (court matters → legal review, unverified or health claims → fact checking), publish checklist, scheduling and revisions |
| **Autopilot** | Pipelines that run on their own: agency wire → drafts, market data → story, weather and prayer times, match results, translation of every Bangla story, audio for every story, illustrations, a daily video, social posts, the morning newsletter and comment moderation. Each has a trigger, steps, daily cap, budget and a review policy; every run is logged |
| **Image / Voice / Video Studio** | The place to correct pictures, voice and video before publishing; work done from a post (`?post=`) returns to that post with **Use in the post**. AI featured images and illustrations (labelled, never real people); text-to-speech for the “Listen” button (OpenAI or ElevenLabs, browser voice in demo); news videos from a story: script, scene illustrations, narration, captions, preview and an in-browser render to a video file, plus Sora B-roll clips |
| **Social media auto-share** | Connect any number of Facebook Pages, YouTube channels, Instagram, X, LinkedIn Pages, Threads, Telegram channels and Pinterest boards (several of the same network too, such as national and district Pages). Each account has rules: edition, sections, area (whole country, divisions or districts), breaking only, photocard template, caption style, hashtags, delay, link placement and a daily cap. On publish, AI writes a caption per network, a photocard is drawn from the template, and posts go out or are scheduled; failures are logged with the reason and can be retried. The story editor shows which accounts will post, lets you change the template, card headline and captions, and **Share now** |
| **Photocard designer** | The **True News house photocard** is the default (photo on top, red panel with faint globe lines, white rounded frame, underlined section, large headline and the standfirst, then the True News wordmark, website and date in the footer); six more layouts (Classic, Breaking, Bold band, Quote, Minimal, Split) in square, portrait, landscape and story sizes; colours, headline size, photo darkening, logo position, badge and footer; live preview with any story; duplicate, set default, download JPEG. Text colours are corrected automatically when they would be hard to read |
| **Free photos** | 55 self-hosted photos (Unsplash License) matched to every story by topic in Bangla and English. Editors can search Unsplash and Pexels (with free API keys) or the built-in library; AI Writer and Autopilot pick a matching photo automatically, with the credit in the caption |
| **AI settings & keys** | Connection status, Claude/ChatGPT model choice, house image style, voices, daily and monthly budgets with spend by task, publishing policy (what may auto-publish), test button and setup steps |
| **Ads (automatic)** | Ad engine with priority (sponsorship → standard → backfill → house), even pacing, targeting, frequency caps and brand safety; rules that stop campaigns at budget or end date, pause weak creatives and auto-approve creatives that pass checks; slot simulator; AI ad copy; self-serve booking at `/advertise` |
| **Reporter inbox** | WhatsApp and Messenger messages from reporters become full stories with the reporter's photo, a branded edited video and AI captions; Manual (approve) or Auto mode (safe stories from trusted reporters publish themselves); videos go to YouTube and social media; reporters get the published link |
| **Daily desk** | **Post list** (filters, place badge, photo, created/updated by, photocard download, send push / send again), **draft, photo and video lists**, **Sort news** (drag the lead and Top 1–10 for the homepage or any category; stories being edited show who is editing), **news archive** search (ID, headline, reporter, author, category, incident, live, dates), **scrolls** (ticker), **live updates** (can replace the story's headline or picture), **trending topics**, **special tags** with hand-picked stories, **popular news** (pulled from story views or added by hand), **event hubs**, **incidents**, **polls** (yes / no / no opinion), **quotes and comment cards** (person's photo + quote card), **pull news** from RSS feeds into AI-written drafts, **push notifications** with send counts |
| **Story editor (desk fields)** | Shoulder and hanger, rich-text body (headings, lists, quotes, links, images, YouTube, tables, HTML view, full screen), authors/reporters and source line, home and category placement, extra categories, division/district/upazila, featured, editor's pick, pin, ticker, latest, live story, incident, photocard caption and sponsor strip, headline limit switch, edit lock |
| **SEO & settings** | Bulk **post meta tags** (description, keywords, news tags, AI fill), **topic pages** with their own meta title/description/keywords/share image at `/topic?slug=…`; **settings** tabs for general details and pages (about, contact, terms, privacy, ad tariff, comment policy, logos), meta & SEO (verification codes, GA4 ID, header/body code), social links (shown in the site footer) and features; **my profile**; **purge cache / clear cache** and quick links in the top bar |
| **Reports** | Task report (stories per person and department), hit report (with Google Analytics CSV import), daily and monthly website performance reports and a month-versus-month comparison, each with **Download PDF** |
| **Newsroom** | Dashboard (users, active breaking, today's news and hits, stories by category), analytics, approval queue board, homepage and breaking banners with expiry, emergency mode, live blogs, corrections, translations, fact checks, assignments, calendar |
| **Everything else** | Modules for media, audience, marketplace, data, SEO, team and settings with search, filters, sorting, bulk actions, CSV export, forms with validation, workflow actions and history; roles and permissions; system health; developer API and SQL schema |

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
   | `UNSPLASH_ACCESS_KEY`, `PEXELS_API_KEY` | Optional: search millions of free photos from the editor (the built-in library works without them) |

3. Redeploy, sign in at `/admin/login`, open **AI settings & keys** and press **Test connection**.

**Safety built in:** keys stay on the server; live AI runs only for signed-in staff (a public deployment without `ADMIN_PASSWORD` stays in free demo mode); per-IP rate limits and daily budgets; every request is logged with its cost; AI stories are drafts until an editor approves them, and only low-risk data topics (weather, prayer times, market rates, sports results) may auto-publish, never politics, crime, health, opinion or anything flagged sensitive; stories, images and videos carry “AI-assisted / AI-generated” labels; images never show real people. Claude requests use structured output and an automatic fallback model if a request is declined.

## Connect social media

Demo accounts work straight away (posts are simulated). To post for real:

1. Set `ADMIN_PASSWORD` (connections are encrypted with `SOCIAL_TOKEN_SECRET`, or `ADMIN_SESSION_SECRET` if that is not set) and `SITE_URL` / `NEXT_PUBLIC_SITE_URL` to your domain.
2. Create an app with each network and register the redirect URL `https://YOUR-DOMAIN/api/social/callback/<network>`:

   | Network | Variables | Notes |
   |---|---|---|
   | Facebook Pages + Instagram | `META_APP_ID`, `META_APP_SECRET` | Facebook Login for Business with `pages_manage_posts`, `instagram_content_publish`. One sign-in lists every Page you manage (and its Instagram account); you tick the ones to add |
   | YouTube channels | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | YouTube Data API with `youtube.upload`. Google asks which channel to use; sign in once per channel |
   | X | `X_CLIENT_ID`, `X_CLIENT_SECRET` | OAuth 2.0 with `tweet.write`, `media.write`, `offline.access` (posting volume depends on your X API plan) |
   | LinkedIn Pages | `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | Community Management API access |
   | Threads | `THREADS_APP_ID`, `THREADS_APP_SECRET` | |
   | Telegram | none | Paste a bot token (from @BotFather) and the channel name |
   | Pinterest | none | Paste an access token with `pins:write` |

3. Instagram and Threads download the photocard from a public link, so connect **Vercel Blob** (`BLOB_READ_WRITE_TOKEN`).
4. In **Admin → Social media** press **Connect** on each network, tick the Pages or channels to add, and set what each covers, then adjust each account's rules.

### Many Pages and channels

Connect as many accounts per network as you run, for example **5 Facebook Pages** (the national Bangla Page, the English Page, sports, and district Pages) and **2 YouTube channels** (Bangla and English):

- **Facebook:** one sign-in shows all your Pages in a pop-up. Tick the ones to add; each gets a language and an **area**. Sign in again any time to add Pages you create later (Pages you already have are refreshed, not duplicated).
- **YouTube:** sign in and pick the channel; press **Add another channel** and sign in again to pick the next one.
- **Area:** a national Page covers the whole country; a district or division Page (for example *ট্রু নিউজ বরিশাল*) only posts stories whose division or district matches, so set the division and district on the story. The area is guessed from the Page name and can be changed under **Rules**.
- The accounts list is grouped by network with a count and an **Add another** button; every account has its own photocard template, caption style, hashtags, timing and daily limit, and the story editor shows exactly which Pages a story will go to.

Auto-share runs while an admin page is open (it checks every 15 seconds). For round-the-clock posting with a database, call the same steps from a scheduled job (Vercel Cron).

## Reporter inbox (WhatsApp and Messenger)

Reporters send text, photos, videos or voice notes to the newsroom's WhatsApp number or Facebook Page. Each message lands in **Admin → Desk → Reporter inbox**, and the AI:

1. transcribes any video or voice note (OpenAI speech to text) and looks at the photos,
2. writes the full story package (Claude; if Claude fails, ChatGPT takes over automatically, and the other way round),
3. uses the reporter's photo (or a matching free photo),
4. edits the reporter's video into a branded news video (logo, title card, headline band, subtitles, end card) or makes a short photo video,
5. **Manual mode**: sends the story to the approval queue; an editor checks and presses **Approve & publish**. **Auto mode**: publishes straight away for reporters marked “Auto-publish allowed”, unless the story has sensitive flags, low AI confidence or is in a held section (politics, crime, health… by default), which always wait for an editor,
6. once published, posts to social media (photocards, or the video on YouTube, Facebook, Instagram Reels, Threads and Telegram, with the story link in the first comment on Facebook and Instagram) and messages the reporter with the link.

### Seeing the full messages and choosing what to generate

- **Threads.** A reporter often sends text, then photos, then a video. Messages from the same number on the same channel that arrive within the **join window** (default 10 minutes, set in the inbox settings; 0 switches it off) become one thread, shown as a chat with every photo, video and voice note, and one story is written from the whole thread. Select several messages and press **Combine** to join them by hand.
- **Wait for the reporter.** With **Process new messages automatically** on, the AI starts only after the reporter has been quiet for the **wait** time (default 2 minutes), so it does not write from the first line alone.
- **Generate on request.** **Generate…** on any message (even one already processed) opens a pop-up: choose Claude or ChatGPT, add your own instructions (“lead with the two missing people”), section, language, length and whether to make a video. A story made on request always waits for an editor.
- **Generate again** keeps every earlier version, each linked to its message, so you can compare and publish the best one.
- **Where did this story come from?** The post list shows a “reporter message” link, and the post's sidebar shows a **Source message** card with the original text and media and a button to generate another version.
- Filter by reporter, channel or mode (Manual / Auto), or search the message text.

Try it without WhatsApp with **Test message**. To connect:

1. In Meta for Developers add **WhatsApp** (Cloud API) and **Messenger** to your app. Webhook URLs: `https://YOUR-DOMAIN/api/inbound/whatsapp` and `https://YOUR-DOMAIN/api/inbound/messenger`; verify token = `INBOUND_VERIFY_TOKEN`; subscribe to `messages`.
2. Set `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `MESSENGER_PAGE_TOKEN`, `INBOUND_VERIFY_TOKEN`, `META_APP_SECRET` (webhooks are rejected without a valid signature in production) and `BLOB_READ_WRITE_TOKEN` (Vercel Blob stores the media and finished videos).
3. For YouTube, create a Google OAuth client with the YouTube Data API, set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, and connect the channel in **Social media**.
4. Save each reporter's WhatsApp number (and whether they may auto-publish) in **Authors**.

Processing and video editing run in the browser while an admin page is open; with a database, move them to a server worker for round-the-clock processing. Messages are listed from Vercel Blob about once a minute.

## Connect a database

The app talks to data through one registry (`lib/store/`), so screens do not change when you connect a database.

1. **Get the schema.** `GET /api/v1/_schema` returns PostgreSQL `CREATE TABLE` statements for every module (also on `/admin/developer`). Run them on your database (PostgreSQL, Supabase or Neon).
2. **Implement the server store.** Replace the five functions in `lib/store/server.ts` (`list`, `get`, `create`, `update`, `remove`) with queries, for example using Prisma, Drizzle or the Supabase client. The REST API at `/api/v1/{resource}` and `/api/v1/{resource}/{id}` already calls them.
3. **Switch the browser to the API.** Set `NEXT_PUBLIC_DATA_SOURCE=api` so the admin panel and the public widgets use the REST API instead of browser storage.
4. **Sign-in and permissions.** `ADMIN_PASSWORD` already locks `/admin`, `/api/ai` and admin writes to `/api/v1`. For a larger team, switch to SSO with two-step verification, check roles on the server (the same `can()` rules in `lib/store/index.ts`), and replace the demo reader login in `lib/reader.ts` with OTP or Auth.js. Move AI media from browser storage (`lib/blobstore.ts`) to S3, R2 or Vercel Blob.
5. **Plug in services.** Email and SMS, web push, Google Ad Manager backfill, YouTube IDs for videos, data feeds and agency wires for Autopilot, and a scheduler (Vercel Cron or a queue worker) to run Autopilot pipelines server-side. Each demo screen notes where the live service plugs in.

## What is sample, and what production needs

- **All stories, names and figures are sample content**, not real news. The site shows a banner saying so.
- **No database yet.** Demo data, AI images, audio and videos live in your browser until a database and object storage are connected.
- **Set `ADMIN_PASSWORD` before going live.** Without it `/admin` is open (demo mode).
- **AI is real once keys are added**, and social posting once accounts are connected; OTP and push are still simulated. Autopilot runs from the browser in the demo; schedule it on the server for production.
- Story photos are free, symbolic Unsplash photos captioned as such; replace them with your own photographs as you publish.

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
