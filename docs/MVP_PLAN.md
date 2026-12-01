# True News (truenews.press): MVP Launch Plan

**Status:** Draft v0.2 for review · **Date:** 1 December 2026
**Scope:** A bilingual (Bangla + English), Bangladesh-focused digital news platform with an in-house 3-in-1 studio (News, Podcast and Talk Show sets).
**Source:** The *Modern News Portal: Complete Features & Requirements List* (called **"the master list"** below; its modules are cited as **§1–§67**), the True News brand, and the studio floor plan.
**Companion:** [AUTOMATION_PLAN.md](AUTOMATION_PLAN.md) phases the 72-area *Complete Business Automation Scope* against this plan (backlog IDs `AUT-`).

> **How to read this plan.** [§5](#5-coverage-of-all-67-master-list-modules) gives every one of the 67 modules a phase. [§6–§8](#6-must-have-p1-launch-backlog) turn those decisions into a backlog with IDs, business value, dependencies and effort. [§11](#11-recommended-implementation-order) gives the build order on a calendar. Items the master list includes but this plan advises changing or avoiding are marked ⚠ and explained in [§9](#9-recommended-changes-to-the-master-list).

---

## Contents

1. [What "launched" means](#1-what-launched-means)
2. [How features were prioritised](#2-how-features-were-prioritised)
3. [Assumptions, capacity and decisions](#3-assumptions-capacity-and-decisions)
4. [Phase summary](#4-phase-summary)
5. [Coverage of all 67 master-list modules](#5-coverage-of-all-67-master-list-modules)
6. [Must-have (P1): launch backlog](#6-must-have-p1-launch-backlog)
7. [Should-have (P2): launch + 1–3 months](#7-should-have-p2-launch--13-months)
8. [Later (P3): trigger-based](#8-later-p3-trigger-based)
9. [Recommended changes to the master list](#9-recommended-changes-to-the-master-list)
10. [Dependencies and critical path](#10-dependencies-and-critical-path)
11. [Recommended implementation order](#11-recommended-implementation-order)
12. [Launch gate (go/no-go) checklist](#12-launch-gate-gono-go-checklist)
13. [Risk register](#13-risk-register)
14. [Expected business value and KPIs](#14-expected-business-value-and-kpis)
15. [Open questions for stakeholders](#15-open-questions-for-stakeholders)

**Legend for the backlog tables**

| Column | Meaning |
|---|---|
| **List §** | The master-list module(s) the item delivers |
| **Value** | H / M / L, followed by its drivers: **A** = audience and reach, **R** = revenue, **T** = trust and brand, **E** = newsroom efficiency, **X** = risk reduction (legal, security, continuity) |
| **Effort** | Developer effort: XS ≤ 2 days · S 3–5 days · M 6–10 days · L 11–20 days · XL > 20 days · *ops* = mostly non-engineering work · *ext* = external lead time |
| **Depends on** | Backlog IDs or decisions (`D#`) that must exist first |

---

## 1. What "launched" means

The MVP is live when True News can:

1. **Publish safely and fast in two editions.** Bangla (primary) and English, each with its own editorial team, run through an enforced, role-based approval workflow. Breaking news goes live in under 2 minutes.
2. **Live up to its name.** A dedicated **Fact Check** section uses a published rating scale. Corrections, retractions, labels and ownership are visible to readers.
3. **Be found and shared.** Google Search, Google News and Discover, and Facebook, WhatsApp and Telegram shares all show correct, attractive, structured results.
4. **Show the studio's output.** A *True News TV* hub carries the News bulletin, Podcast and Talk Show formats.
5. **Cover the whole country.** There are pages for all 8 divisions and 64 districts, with correspondents and their permissions organised by location.
6. **Make money from day one** with professionally managed display advertising that has brand-safety controls.
7. **Survive bad days.** It withstands spikes, attacks, account takeovers, bad publishes and data loss, and can show the backups and drills that prove it.
8. **Stand on legal ground** under Bangladeshi law, with **True News owning all of its code, accounts and data** (§67).

**Not in the MVP:** reader accounts, comments, memberships and payments, native apps, AI chatbot and personalisation, the advertiser self-service portal, e-paper, and the jobs, classifieds, events and HR portals. Each has a phase and a start trigger in [§5](#5-coverage-of-all-67-master-list-modules) and [§8](#8-later-p3-trigger-based).

---

## 2. How features were prioritised

| Phase | A feature goes here if… |
|---|---|
| **Must-have (P1)** | Without it True News cannot publish credibly, safely or legally on day one, **or** it is costly to retrofit later. Costly-to-retrofit examples: URL structure, content model, edition model, roles and audit log, backups, accessibility foundations, structured data. |
| **Should-have (P2)** | It grows reach, retention, revenue or newsroom throughput within the first quarter after launch, and the launch does not depend on it. |
| **Later (P3)** | It needs audience scale, reader accounts, external data or payment contracts, app-store presence or moderation staff, or its cost or legal exposure is too high for its value at this stage. P3 items start when their **trigger** is met, not on a date. |

### Where this plan departs from the master list's own roadmap

The master list proposes a four-phase roadmap. This plan keeps its spirit but moves the following:

| Topic | Master-list roadmap | This plan | Why |
|---|---|---|---|
| Studio video and podcasts (§10, §11) | Phase 3 | Video hub and show pages in **Must**; live stream and podcast RSS in **Should** | The 3-set studio already exists. A YouTube-first approach costs little and earns from day one. |
| Fact-checking (§39) | "Basic" in Phase 1 | Full fact-check article type, 7-level rating, ClaimReview markup and section in **Must** | It is the brand promise of a publication called *True News*. |
| Advertising (§28) | Advanced features in Phase 3 | Most campaign features in **Must**, through Google Ad Manager | Ad Manager already provides scheduling, rotation, priority, targeting, frequency caps and reporting, so there is no need to build an ad server. |
| Sponsored content (§28, §32) | Phase 3 | **Should** (Month 2) | The fastest early revenue after display ads; it needs only a labelled content type. |
| Reader accounts and personalised feed (§12) | Phase 2 | **Later**, by trigger | Push, newsletters and district alerts all work without accounts. Accounts add OTP costs, privacy duties and attack surface for little early value. |
| AI newsroom assistant (§24) | Phase 2 | AI **policy** in Must; a narrow, human-approved **pilot** in Should (Month 3); everything else Later | Governance comes before tools, and Bangla AI quality has to be proven on real copy first. |
| Citizen journalism (§14) | Phase 2 | A basic tip and submission form in **Must**; contributor programme and an interim confidential channel in Should; a secure whistleblower platform Later | Readers can report news from day one. Confidential tips need a genuinely secure channel, never a web form. |
| Elections, sports and finance data (§59–§61) | Phase 4 | **Trigger-based** (for example, the election hub starts about 3 months before any election) | News events do not wait for a phase. |
| Homepage builder (§23) | Implied Phase 1 | Slot-based templates in Must; drag-and-drop builder Later | Protects speed, accessibility and brand consistency. |
| Mobile apps (§43) | Phase 3 | Later; PWA in Should | Same as the master list's own advice. |

---

## 3. Assumptions, capacity and decisions

### Assumptions

- **Team:** 1 tech lead (also DevOps and security owner), 3 full-stack developers, 1 UI/UX designer (full-time for the first 10 weeks), 1 QA engineer (full-time from Week 9), and an external penetration tester. Editorial teams for both editions exist or are being hired, and counsel is on retainer.
- **No legacy site to migrate.** If one exists, add a migration workstream (content import, URL mapping, 301s), which is SEO-critical and adds about 2–4 weeks.
- **The studio is running** and publishing News, Podcast and Talk Show episodes to YouTube.
- **If an external development company builds the platform,** the §67 delivery and ownership terms are signed **before** kickoff (see `PRJ-01`).

### Capacity and effort roll-up

| Phase | Estimated effort | Calendar | Notes |
|---|---|---|---|
| **P1 Must-have** | About 55–65 developer-weeks, including about 20% for QA and fixes | 16-week build (Sprints 0–7), 2-week soft launch, 1-week buffer. **Public launch target: Wednesday 14 April 2027, Pohela Boishakh (১ বৈশাখ ১৪৩৪)**, if kickoff is Sunday 6 December 2026 | Fits the team above. With only 2 developers, expect about 6 months. |
| **P2 Should-have** | About 25–30 developer-weeks, or about 40–45 with the P2 automation items (`AUT-10`–`AUT-26`) | Launch + 3 months | Leaves about 40% of capacity for fixes and newsroom requests after launch. To keep the automation items inside 3 months, add one automation engineer from launch; otherwise P2 stretches to about 5 months. |
| **P3 Later** | Sized per item when its trigger fires | Months 4–12+ | Several items (apps, memberships with payments, the election platform) are each 1–3 months of work |

The calendar accounts for Bangladeshi holidays and Ramadan. See [§11](#11-recommended-implementation-order).

### Recommended technical baseline

This is aligned with the master list's §53 suggestions, with one key change: **do not build the CMS from scratch.**

| Layer | Recommendation | Why |
|---|---|---|
| Architecture | **Modular monolith** (the master list's own advice) | Cheaper to build, run and hand over than microservices |
| Frontend | Next.js + TypeScript + Tailwind CSS; server-rendered with incremental and on-demand revalidation | SEO-safe HTML, fast cached pages, re-cache within seconds of publishing |
| CMS / backend | **Payload CMS** (TypeScript, runs inside the Next.js app) on PostgreSQL. If the team is Python-first, **Django + Wagtail** is the equivalent choice. | Drafts, versions, autosave, field-level access control, scheduled publishing, media library with focal points, and admin UI come built in. Building these on bare NestJS, Laravel or Django would add months. |
| Database | Managed PostgreSQL with point-in-time recovery | Backups, PITR, and full-text plus trigram search for the MVP |
| Jobs and cache | Postgres-backed job queue at launch; Redis when load requires it (P2) | One less system to run at launch |
| Search | PostgreSQL full-text + trigram at launch; OpenSearch (Bengali analyser) or Meilisearch later, **tested on real Bangla copy** before choosing | Good enough at launch, with a clear upgrade path |
| Media | S3-compatible object storage + image CDN (AVIF/WebP) | Versioning, object lock, cheap storage |
| Edge | CDN and WAF with Bangladesh points of presence; origin in Singapore or Mumbai | Low latency for Dhaka and the districts, DDoS protection |
| Video | YouTube-first, embedded behind a lightweight facade | No bandwidth bill; YouTube monetisation |
| Ads | Google Ad Manager with AdSense backfill | Campaign management without building an ad server |
| Monitoring | Sentry (or equivalent), uptime checks, log drain, real-user Core Web Vitals | Problems are found before readers report them |
| Code | GitHub repository owned by the True News organisation | §67 ownership |

### Decisions needed in Sprint 0

| ID | Decision | Recommendation |
|---|---|---|
| **D1** | Stack | Baseline above |
| **D2** | URL and edition structure | Bangla at the root (`truenews.press/…`), English at `/en/…`, on one domain. URLs use a **numeric ID + ASCII slug**. **This is locked at launch.** |
| **D3** | English edition scope at launch | A curated set (national, politics, business, opinion, fact check, studio) instead of mirroring every Bangla category |
| **D4** | Hosting region and CDN | Origin in Singapore or Mumbai; CDN with Dhaka points of presence |
| **D5** | Comments | None at launch |
| **D6** | Launching while registration is pending | Requires counsel's written opinion (`LEG-01`) |
| **D7** | Ad stack | Google Ad Manager + AdSense, plus direct-sold campaigns from Bangladeshi advertisers |
| **D8** | Print / e-paper | Not planned unless a print edition exists |
| **D9** | In-house team or development company | If a company: §67 terms in the contract before kickoff (`PRJ-01`) |

---

## 4. Phase summary

| Phase | Timing | What it delivers | Business value |
|---|---|---|---|
| **P1 Must-have** | Weeks 1–19 → public launch 14 Apr 2027 | Secure bilingual newsroom CMS with enforced approvals; Fact Check; True News TV hub; 8 divisions and 64 districts; SEO and Google News readiness; Ad Manager advertising; legal, accessibility and backup foundations | Credible launch, discoverability, first revenue, existential risks (legal, security, data loss) controlled |
| **P2 Should-have** | Launch + 1–3 months | Owned audience (push, newsletters, channels), live blogs, podcasts, sponsored and studio revenue, correspondent mobile filing, assignment desk, translation workflow, PWA, AI pilot, management dashboard | Less dependence on Facebook, readiness for event-driven traffic, a second revenue line, a newsroom that can scale |
| **P3 Later** | Trigger-based, months 4–12+ | Reader accounts, comments, memberships and payments, apps, advertiser portal, data products (elections, sports, markets), wider AI, the expansion portals (§56–§66) | Diversified revenue and a broader digital media business |

---

## 5. Coverage of all 67 master-list modules

Every module is placed below. "—" means nothing from that module in that phase. ⚠ marks a change recommended in [§9](#9-recommended-changes-to-the-master-list).

### Part A: Public-facing news portal

| § | Module | Must-have (launch) | Should-have (launch + 1–3 months) | Later (trigger-based) |
|---|---|---|---|---|
| 1 | Homepage and interface | Responsive brand design; header, footer and logo settings; sticky nav; mega menu; breaking ticker and alert banner; main headline, featured, latest, top stories, editor's choice; category and regional blocks; exclusive, investigative and special-coverage slots; video and opinion sections; manual and automatic placement; "load more" over paginated URLs; date line (Bangla and English); site-wide emergency announcement | Trending, most-read, photo-gallery and sponsored sections; recommended articles; dark mode; font-size control; Bangla calendar and Hijri dates; prayer times; currency rates | Most-shared, most-discussed (needs comments), weather widget, drag-and-drop widgets; ⚠ popups; ⚠ infinite scroll |
| 2 | Categories | Admin-managed unlimited categories and subcategories (the 27 listed, per edition); primary + secondary category; descriptions; category SEO; custom URLs; sorting and visibility; tags and hashtags; topics and special collections; automatic related news; category ad targeting | Category-specific layouts, icons and colours | Follow or subscribe to categories with an account (push topics arrive in P2 under §15) |
| 3 | Article page | Headline, SEO/social alternative headline, subheadline, summary, featured image with caption and credit, bylines with profile and photo, reporter location, published and updated times, reading time, breadcrumbs, rich body with images, video, audio and social embeds, tables, quotes, source links, tags, related news, sharing (Facebook, WhatsApp, Messenger, Telegram, X, copy link), print stylesheet, correction and update notices, editorial, sponsored and AI disclosures, "report inaccurate information" | Key-takeaways box, chart and infographic embeds, downloadable attachments, previous/next, popular sidebar, reading progress | Bookmarks, reactions, comments, text-to-speech with speed, full-screen and distraction-free modes, AI summary; ⚠ reader-facing machine translation; ⚠ public view counter |
| 4 | Search and archive | Site-wide Bangla and English search; filters by keyword, category, journalist, location, date range and media type; sort by relevance or date; highlighted matches; basic typo tolerance; instant index updates | Daily, monthly and yearly archive with calendar navigation, topic archive, search analytics | Autocomplete and suggestions, Bangla phonetic ("Banglish") search, voice search, semantic AI search, trending and recent searches |
| 5 | Multilingual | Bangla and English editions with separate homepages and independent editorial teams; language switcher; localised navigation; language-specific URLs; hreflang; links between translated versions; manual translation through the normal workflow; Unicode, Bangla typography and fonts; Bangla and English number formats; language-specific ad targeting | Translation workflow tooling; language-specific push and newsletters | AI-assisted translation, more languages (the data model allows them from day one), multilingual text-to-speech; ⚠ automatic language detection with redirect |
| 6 | Regional news | Pages for all 8 divisions and 64 districts; location tagging and filtering; regional homepage blocks; correspondent profiles; district-restricted correspondent permissions; diaspora/expatriate (প্রবাস) section | Subscribe to a district through push topics; regional breaking alerts; regional ad packages | Upazila and union level, interactive news map, location-based recommendations, local events calendar, public announcements, local weather, traffic and transport |
| 7 | Breaking and live | Fast-track breaking publish; two priority levels (Breaking, Developing); auto-expiring banners; site-wide alert; "developing story" label | Live blog (timestamped, pinned, multi-author, auto-refresh, archived after the event); browser push; live video through YouTube Live; live coverage of press conferences and disasters via the live blog | Live election and sports data, countdowns, event-based subscriptions, app notifications |
| 8 | Special formats | Content types and labels: standard news, feature, investigative, explainer, opinion, editorial, interview/Q&A, fact check, video story, obituary; topic hubs through tags and collections | Photo stories, timelines, special-coverage hubs (exam results, budget, cyclones), comparison tables, festival and seasonal coverage | Web stories, interactive infographics and maps, data journalism, election dashboards, sports scoreboards, quizzes, polls, calculators, before/after sliders, microsites, document-based reporting tools |

### Part B: Multimedia and broadcasting

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 9 | Photo gallery and media library | Multiple uploads; captions, credits and alt text; categories and tags; automatic thumbnails; cropping, focal point and aspect ratios; compression; WebP/AVIF; original storage; licence and source fields; private (draft) and public assets; search and filters; cloud storage; GPS/device EXIF removed, IPTC credit kept | Galleries with full-screen viewer and slideshow; photojournalist profiles; watermarking own photos; copyright-expiry reminders; duplicate-image detection | Image version history; C2PA / Content Credentials provenance |
| 10 | Video and True News TV | *True News TV* hub; YouTube integration with a facade embed; Facebook video embeds; video categories; show playlists for News, Podcast and Talk Show; thumbnails; video results in site search | Scheduled livestreams through YouTube Live; Bangla and English captions; chapters; video sitemap; sponsored video | Direct uploads with adaptive streaming; own player (picture-in-picture, speed, resume); pre-, mid- and post-roll ads; automatic transcription; vertical short video; 24/7 channel; programme guide; streaming failover |
| 11 | Audio and podcasts | Podcast episodes published as studio video on show pages | Podcast series and episodes with audio player and speed control; RSS; Apple Podcasts and Spotify distribution; transcripts; daily audio news briefing from the studio; podcast sponsorship | Article text-to-speech with natural voices; human-recorded articles; background playback; downloads; listening history; playlists; live internet radio; audio ads; podcast analytics beyond platform statistics |

### Part C: User accounts and audience engagement

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 12 | Reader accounts | — | — | The whole module. Trigger: a membership or personalisation decision |
| 13 | Comments and community | Reader feedback and correction forms only | — | Comments with pre-moderation and AI-assisted moderation; polls, surveys, quizzes; ask-the-journalist; community guidelines |
| 14 | Citizen journalism | "Send us news" form with text, photos, video and optional location; copyright and consent declaration; spam protection; private quarantine storage; routing to the right desk; editorial approval before anything is published; "report misinformation" routed to the fact-check desk | Submission status tracking; citizen-contributor registration and verification; duplicate detection; **interim confidential channel** (Signal + PGP email, with honest guidance) | Secure whistleblower platform (SecureDrop-style); contributor payments and performance tracking |
| 15 | Notifications | On-site breaking banner and emergency announcement | Web push (breaking, category and district topics, preview, scheduling, frequency limits, silent hours, history, click-through, opt-out); daily email digest | Android and iOS push; SMS; WhatsApp Business API alerts; journalist alerts; personalised notifications |
| 16 | Social media | Share buttons; Open Graph and X cards; custom social headline and image; UTM tracking links; social account security | Bangla-safe branded news cards and headline posters; platform-specific captions; scheduled posts through a scheduling tool; correction notices for stories already shared; social performance reports | Automatic posting via APIs with approval workflow and retry; social video publishing automation |
| 17 | Newsletters | — | Daily morning briefing (Bangla and English); breaking email alerts; double opt-in; subscriber management; branded templates; automatic and manual curation; scheduling; open, click, bounce and unsubscribe handling through an email service | Evening, weekly, category and regional editions; A/B testing; sponsored newsletter ads; newsletter archive; drag-and-drop builder |

### Part D: Newsroom and CMS

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 18 | Roles and permissions | Custom roles; category and location restrictions; individual overrides; suspension and emergency revocation; complete activity logs. **Launch roles:** Super Admin, Editor-in-Chief, Executive Editor, News Editor / Shift-in-charge, Desk Editor, Sub-editor, Journalist/Reporter, Correspondent, Contributor, Photojournalist, Video Journalist, Fact Checker, Translator, SEO Manager, Social Media Manager, Advertisement Manager, IT Administrator, Auditor (read-only) | Temporary access, delegated approval, Managing Director (reporting view) | Accounts Manager (comes with payments), Moderator (comes with comments) |
| 19 | Journalist dashboard | "My work": drafts, submitted, returned with editorial feedback, published and rejected history; create, autosave, preview and submit; revision requests; personal profile; private source and reference notes; secure evidence uploads | Assigned stories, deadlines and instructions; assignment calendar; mobile reporting interface with offline drafts; audio upload; editor notifications; personal article statistics | Voice-to-text; interview and research notebooks; internal messaging; expense and freelance invoice submission |
| 20 | Article editor | Block editor; headline, subheadline and summary fields; templates per content type; headings, lists, tables, quotes; images; video, audio and social embeds; internal and external links; multiple authors with contribution credits; categories, tags, topics and location; scheduling, embargo and expiry; featured, homepage and breaking selection; related articles; per-article ad switch; SEO and social fields; mobile, tablet and desktop preview; word count; autosave and recovery; revision history, compare and restore; content locking; editorial notes; protected preview links; duplicate as draft; soft delete and restore | Image galleries; custom blocks (info box, timeline); chart embeds; bulk updates; duplicate-story warning | Bangla spelling and grammar checking; plagiarism detection; real-time collaborative editing |
| 21 | Approval workflow | Configurable stages; statuses Draft, Submitted, Under review, Fact checking\*, Legal review\*, Revision required, Rejected, Approved, Embargoed, Scheduled, Published, Updated, Corrected, Unpublished, Retracted, Deleted (soft); breaking fast track; mandatory checklists; escalation; complete approval history. \*Triggered by flags or story type, not required for every story. | "Assigned" status with the assignment board; deadline alerts; assignment transfers | — ("Archived" is a filter on past content, not a workflow state) |
| 22 | Newsroom operations | Desks and regional bureaus as permission groups | Assignment board (kanban); daily planning and editorial calendar; upcoming events; story pitch submission and approval; deadlines and reminders; newsroom activity feed; story-duplication warning | Availability and shift roster; workload and publication targets; staff performance reports; internal messaging and announcements; meeting notes; freelancer contracts and expenses |
| 23 | Homepage and layout | Slot-based homepage per edition from reusable templates; menu and mega-menu management; header and footer settings; featured pinning; manual and automatic ordering; scheduled changes; live preview; homepage revision history and restore; ad slot placement; **emergency homepage mode** | Category layout templates; sidebar management; seasonal and festival themes (21 February, 26 March, Pohela Boishakh, Eid, 16 December) | Drag-and-drop builder; custom widgets; mobile-specific layouts |

### Part E: Artificial intelligence and automation

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 24 | AI newsroom assistant | — | **Narrow pilot:** headline, summary, SEO metadata, tag and alt-text suggestions; studio video transcription and subtitles. All human-approved and logged. | Translation; Bangla writing assistant; research, interview and fact-check assistants; trend and content-gap detection; sentiment analysis; comment moderation; chatbot; archive assistant; personalised audio briefings; automatic news cards |
| 25 | AI governance | **AI Usage Policy:** human approval, disclosure labels, no autonomous publication, approved providers, no confidential material in prompts, provider data-retention terms | Prompt and activity logging (with sensitive-data limits); per-journalist access; usage limits; cost monitoring; output approval workflow; AI-image labelling | Political-bias monitoring; chatbot answers linked to source articles; refusal to invent missing information |
| 26 | Agency and RSS | Public RSS feeds out | Internal feed reader: licensed agency feeds and government press releases (PID, ministries, ISPR) **into drafts only**, with attribution; import history and failure alerts | Content syndication API; private partner feeds; update synchronisation; syndication rights management |
| 27 | Automated distribution | Publish once, then homepage, category, archive, related articles, sitemaps and cache update automatically; scheduled publication and removal; image optimisation; automatic backups; failure monitoring, retry and rollback | Automatically prepared push, newsletter and social drafts; workflow reminders | Automated report generation; full multi-channel orchestration |

### Part F: Advertising, monetisation and business

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 28 | Advertisement management | Header/leaderboard, homepage, sidebar, in-article, in-feed and mobile anchor slots; Google Ad Manager + AdSense; third-party tags; direct campaigns through Ad Manager (dates, rotation, priority, impression and click goals, device, region, category and edition targeting, frequency capping, reporting); brand-safety categories; per-story ad switch-off; consent; `ads.txt` | Sponsored articles and video; native ads; newsletter and podcast ads; takeovers; event sponsorship banners | Header bidding; pre-roll in an own player; app ads and `app-ads.txt`; classified ads; in-house advertiser billing |
| 29 | Advertiser portal | Advertise page, media kit, rate card and enquiry form | — | Self-service portal: booking, payment, live dashboards, invoices, support tickets |
| 30 | Membership | — | — | The whole module. Trigger: a loyal audience plus a payment-gateway agreement |
| 31 | Payments and finance | Ad invoicing, VAT and tax handled in accounting software outside the platform | Start merchant onboarding with local gateways **if** memberships are planned | bKash, Nagad, Rocket, SSLCommerz, cards, refunds, invoices, reconciliation, accounting integration |
| 32 | Other revenue | Display advertising | Sponsored news; podcast, video and newsletter sponsorship; commercial studio production services | Membership, donations, syndication, jobs, classifieds, directory, events, e-paper, research reports, affiliate, e-commerce, archive licensing, training |

### Part G: SEO and marketing

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 33 | Advanced SEO | Custom title and meta description; ID + ASCII slugs; canonicals; heading checks; alt text; Open Graph and social metadata; category, tag, author and location SEO; pagination; index/noindex; sitemaps (index, Google News, image); robots.txt; 301 and 410; 404 monitoring; HTTPS; server rendering; hreflang; breadcrumbs; Core Web Vitals; schema: NewsArticle, NewsMediaOrganization, Person, BreadcrumbList, VideoObject, ImageObject, ClaimReview, WebSite | Video sitemap; LiveBlogPosting; podcast metadata; internal-link suggestions; broken-link detection; automatic SEO issue detection | Event schema; subscription/paywall markup; ⚠ Bangla-script URLs |
| 34 | Google News and Discover | Every item in the module (they are policies plus P1 technical features) | Discover and News performance-monitoring routine | — |
| 35 | Digital marketing | GA4; Google Tag Manager with restricted publish rights; UTM conventions; pixels only with consent | UTM generator; newsletter acquisition campaigns; landing pages built as CMS pages; conversion tracking | Referral programme; remarketing; headline, layout and offer A/B testing; growth dashboards |

### Part H: Super admin and management

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 36 | Executive dashboard | Counters on the CMS home: published today, scheduled, pending, rejected, breaking status | Management dashboard in Looker Studio (traffic, sources, districts, devices, Ad Manager revenue, subscribers) with scheduled email reports | In-platform executive dashboard with finance, AI cost, storage and exports |
| 37 | Website configuration | Name, description, logo, favicon; header and footer; social links; language, timezone and date formats; default image and SEO; ads and analytics settings; maintenance mode; cache purge; feature toggles; email settings | Integration health monitoring; SMS and push settings (when those features arrive) | Payment and API configuration screens; ⚠ colours and fonts kept as code tokens; ⚠ no custom code injection |
| 38 | Static pages | About, Contact, Our Team, Editor's and Publisher Information, Ownership, Advertise, Media Kit, Editorial Policy, Code of Ethics, Fact-Checking Policy, Correction Policy, AI Usage Policy, Privacy, Cookie Policy, Terms, Copyright Policy, Complaints Procedure, Right of Reply, Accessibility Statement, Become a Correspondent. All with revisions, approval, custom URLs, SEO, forms and scheduling. | Careers, Partner With Us, Press Releases, FAQ, Support Centre | Comment Policy, Community Guidelines, Subscription & Refund Policy (with their modules) |

### Part I: Fact-checking and accountability

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 39 | True News Fact Check | Fact-check section and homepage; fact-check article type (claim, claim source, rating on the 7-level scale, methodology, evidence links); Fact Checker approval stage; ClaimReview markup; archive; sharing cards; reader claim submission; right of reply | Searchable claim database; fact-check assignment tracking; viral-claim monitoring routine; image and video verification checklist and tools; expert consultation records; appeal and review process; fact-check push topic | AI-generated media detection assistance (supporting evidence only); IFCN signatory application once there is a track record |
| 40 | Transparency and trust | Named bylines and journalist profiles; publisher identity; ownership disclosure; editorial independence statement; conflict-of-interest policy; news, opinion, analysis and sponsored labels; source attribution; corrections register; retraction notices; public update notes; right of reply; complaints contact; standards documentation; anonymous-source policy | Funding transparency; complaint statistics; methodology boxes on investigations; alignment with Trust Project indicators | C2PA / Content Credentials; IPTC trust metadata; publisher identity verification; journalist qualification pages |

### Part J: Analytics

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 41 | Audience analytics | GA4: real-time, users, sessions, page views, engagement, geography, device, browser, OS, traffic sources, most-read, bot filtering; Search Console | Scroll depth and completion; Discover and News reports; real-time editorial dashboard; search-term reports | Heatmaps; reader journeys; conversion funnels |
| 42 | Editorial analytics | Workflow events captured in the audit log, so the data exists from day one | Monthly editorial report (submitted, approved, rejection rate, time to publish, corrections) **paired with quality notes** | Full journalist performance analytics and targets |

### Part K: Mobile

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 43 | Android and iOS apps | — | — | Android first, then iOS. Trigger: PWA installs and returning mobile readers justify the cost |
| 44 | Progressive Web App | Offline fallback page | Install prompt; service-worker caching; offline reading of recent articles; low-data mode; web push | Background sync |

### Part L: Security, privacy and compliance

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 45 | Cybersecurity | Staff sign-in through company SSO with enforced 2-step verification (passkeys where supported); password policy; secure hashing; brute-force limits; session timeout and forced logout; RBAC; restricted admin; suspension and emergency revocation; HTTPS, WAF, DDoS protection; input validation and output encoding; CSRF; secure API authentication and rate limits; secure uploads with malware scanning; security headers and CSP; dependency scanning and patching; bot protection and CAPTCHA on public forms; secrets vault; database and storage encryption; encrypted backups; private database; restricted server access; central logs and alerts; DR procedures; pre-launch penetration test; incident response | Suspicious-login and new-device alerts; intrusion detection; monthly access reviews; newsroom security training | Annual penetration-test cycle; bug bounty |
| 46 | Audit logging | Staff logins and failed logins; article creation, edits, publication and deletion; approvals; permission and configuration changes; uploads; API activity; tamper-resistant storage; search and filter; export; retention policy | Alerts on suspicious activity | Financial, AI and reader-account logs (with those modules) |
| 47 | Privacy and legal | Privacy and cookie policies; analytics and marketing consent; data access, export and deletion process; retention policy; data-breach workflow; intake and case log for copyright, content removal, defamation and right of reply; rules protecting children's and victims' identities; redaction guidance; confidential-source protection; embargo; legal hold; correspondent accreditation records; registration documents and renewal reminders; policy version tracking | Consent-history reporting; automated data expiry | Email and SMS consent at scale (with accounts and SMS) |

### Part M: Performance and infrastructure

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 48 | Performance | CDN; server rendering; incremental regeneration; full-page caching with automatic purge; image pipeline; lazy loading; prioritised main image; code splitting; font subsetting; compression; HTTP/2–3; database indexing and query tuning; background jobs; asynchronous integrations; third-party and ad script control; real-user monitoring; Core Web Vitals targets (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1) | Redis cache where measured as needed; low-bandwidth mode | Text-only fallback; distributed caching; horizontal autoscaling beyond the managed platform |
| 49 | Hosting | Managed cloud; separate database; object storage; CDN media delivery; dev, CI test, staging and production environments; automated zero-downtime deploys with rollback; resource, database, bandwidth, storage and error monitoring; DNS and SSL renewal monitoring; failure alerts; high-traffic playbook | Public status page; cloud cost alerts | Database read replicas and automatic failover; container orchestration |
| 50 | Backup and DR | Daily backups + point-in-time recovery; media, configuration and code backups; encrypted, immutable off-site copies; retention; single-article restore (from revisions); full restore; verification; DR drills; failure alerts; RTO and RPO; emergency publication fallback | Backup status visible to admins | Restricted backup download |

### Part N: Accessibility

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 51 | Accessibility | WCAG 2.2 AA: screen readers; keyboard; visible focus; contrast; alt text; accessible forms, menus, errors and staff login; semantic HTML; heading order; skip link; reduced motion; touch targets; zoom; no autoplay audio; pausable ticker; labelled ads; testing with Bangla screen readers; feedback form | Captions and transcripts (with video and podcast features); accessible charts | Accessibility testing dashboard |

### Part O: Integration and development

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 52 | APIs and integrations | GA4, Search Console, Tag Manager, AdSense, Ad Manager, CDN/WAF, YouTube, transactional email, cloud storage; internal content API with keys and rate limits | Push provider; newsletter email service; weather and currency data; webhook signing and retries | WhatsApp Business; SMS gateway; payment gateways; AI providers; sports, financial and map data; accounting; news-agency APIs |
| 53 | Architecture | Modular monolith on the [§3 baseline](#recommended-technical-baseline) | Redis; Server-Sent Events for live blogs | Dedicated search engine; hardened mobile API; separate services only where load demands |
| 54 | Database modules | Articles, translation links, revisions, approvals, sources, authors, staff, roles, departments and bureaus, categories, tags and topics, locations, media, videos and shows, fact-check claims and evidence, submissions, complaints and legal cases, copyright records, audit logs, settings | Live events and updates, galleries, podcasts, push and newsletter subscribers, assignments | Readers, preferences, bookmarks, history, comments, reactions, polls, memberships, transactions, invoices, refunds, donations, support tickets, AI usage |
| 55 | Testing and QA | Unit, integration, API and end-to-end tests of critical journeys; UAT with the newsroom; responsive and cross-browser testing (including the Facebook in-app browser); Bangla font and language testing; search; workflow and **permission** tests; ads; SEO and structured data; accessibility; security and penetration testing; load and stress tests; database recovery; automated regression; rollback; DR simulation; third-party failure tests; bug tracking; release approval | Notification and newsletter testing | Payment and mobile-app testing |

### Part P: Business expansion

| § | Module | Must-have | Should-have | Later (trigger) |
|---|---|---|---|---|
| 56 | E-paper | — | — | Only if a print edition exists (D8) |
| 57 | Jobs portal | — | — | A business case plus listing-moderation staff |
| 58 | Classifieds and directory | — | — | Same trigger; fraud reporting and listing verification are mandatory |
| 59 | Elections | Election fact checks through §39 | Election topic hub; live blog on election days | Full election platform. Start about 3 months before any national or local election. |
| 60 | Sports | Sports category and video | Live blog for big matches | Licensed live scores and data. Start about 6 weeks before a major series or tournament. |
| 61 | Business and finance | Economy and business categories | Bangladesh Bank exchange-rate and gold-price widgets with source and timestamp | Authorised DSE/CSE data; commodity, fuel and inflation data; economic calendar |
| 62 | Education | Education category | Exam-results and admissions hubs (SSC/HSC result days are big traffic spikes) | Education portal, university directory, reminders |
| 63 | Events | — | — | The first True News-owned event |
| 64 | Support and complaints | Complaint form; categories; case log with owner and response deadline (shared inbox or a CMS collection) | Response templates; escalation; routing of reader enquiries | Full ticketing system; live chat; AI chatbot; satisfaction ratings |
| 65 | HR and journalist administration | Staff and correspondent register (identity, district, contract on file); onboarding; offboarding with **immediate access revocation** | Digital press cards with a public validity check (no private data exposed) | Attendance, shifts, leave, payroll, appraisals (through an HR SaaS) |
| 66 | Multi-brand expansion | — (brand settings kept in one place so a second site stays possible) | — | The whole module |

### Part Q: Ownership and handover

| § | Module | Must-have | Should-have | Later |
|---|---|---|---|---|
| 67 | Developer delivery | **Signed before kickoff:** the company owns the repositories, cloud, domain and DNS, Ad Manager/AdSense, Search Console, and YouTube and Facebook assets; IP assignment; delivery of source code, schema, migrations, documentation, design files, manuals, test and security reports; SLA, warranty and exit procedure | Handover checklist carried out at the end of P1 | App-store account ownership (with the apps) |

---

## 6. Must-have (P1): launch backlog

### 6.1 Project governance, legal, compliance and trust

Start these in Week 1. Several items have external lead times.

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| PRJ-01 | **Ownership and delivery terms** signed before any build work: every repository, cloud, domain/DNS, Ad Manager, Search Console and social account belongs to True News; IP assignment; full deliverables list; SLA, warranty and exit procedure | 67 | H · X | D9 | ops |
| LEG-01 | **Online news portal registration** filed with the Ministry of Information and Broadcasting under the National Online Mass Media Policy (as amended). Receipt kept on file; registration number shown in the footer and masthead once issued. | 47 | H · X | LEG-02 | ext (months) |
| LEG-02 | **Business foundations:** company and trade licence, TIN, VAT BIN, bank account; publisher and editor formally named | 47, 31 | H · X | — | ext |
| LEG-03 | **Standards package, published in both languages:** Editorial Policy, Code of Ethics (aligned with the Bangladesh Press Council Code of Conduct), Fact-Checking Policy with the 7-level rating scale, **AI Usage Policy** (human approval, disclosure, no autonomous publication, approved providers), conflict-of-interest, anonymous-source and editorial-independence statements | 25, 38, 40 | H · T | — | ops |
| LEG-04 | **Corrections, right of reply and complaints:** policies, a public complaint form with categories, and an internal **case log** with an owner, a response deadline (for example, acknowledgement within 48 h) and outcome. Covers defamation, copyright and content-removal claims. | 40, 47, 64 | H · T, X | EWF-06 | S |
| LEG-05 | **Pre-publication legal checklist and review triggers** covering: defamation (Penal Code ss. 499–502); contempt and sub judice; the Children Act 2013 (no identification of children in cases); the Nari O Shishu Nirjatan Daman Ain 2000, s. 14 (no identification of victims); the cyber-security law in force (the Cyber Security Act 2023 was replaced by an ordinance in 2025, so counsel must confirm current provisions); the Official Secrets Act 1923; communal and religious sensitivity; Election Commission media guidance | 47 | H · X | — | ops |
| LEG-06 | **Privacy, cookies and consent:** policies, and a Google-certified CMP for EEA, UK and Swiss visitors. The UK/EU Bangladeshi diaspora is large, and Google requires a certified CMP to serve ads to these regions. Consent mode wired into analytics, Tag Manager and ads. | 47, 28, 35 | H · X, R | — | S |
| LEG-07 | **Terms, copyright policy, syndication terms, masthead** (editor, publisher, address, contact, registration status) and **ownership disclosure** | 38, 40 | H · T, X | — | XS |
| LEG-08 | **Rights register:** source, licence and expiry stored on every media asset. Policy: no lifting social-media photos or videos without permission and credit. Takedown procedure under the Copyright Act 2023. | 9, 47 | M · X | CMS-05 | XS |
| LEG-09 | **Data protection baseline:** data inventory, vendor DPAs, retention schedule, data access/export/deletion process, breach workflow. Built to a GDPR-style baseline because Bangladesh's data-protection framework is still changing. | 47 | M · X | — | ops |
| LEG-10 | **Government and legal request log:** intake, mandatory counsel review, and a decision log for takedown and blocking requests and court notices, with one accountable owner; legal hold on affected content | 47 | H · X | EWF-07, SEC-06 | XS |
| LEG-11 | **Advertising and sponsored-content standards:** mandatory labels ("বিজ্ঞাপন" / "Sponsored"); no gambling, betting, adult or scam ads; political ads disclosed | 28, 40 | M · T, X | REV-02 | ops |
| LEG-12 | **Staff and correspondent register:** identity, district, role and contract on file; accreditation records; onboarding checklist; offboarding that **revokes all access the same day** | 47, 65, 45 | H · X, T | EWF-01 | XS |

### 6.2 Security

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| SEC-01 | **Staff identity:** sign-in through company SSO (Google Workspace or Microsoft 365) with **enforced 2-step verification** (passkeys or security keys for editors and admins); password policy; brute-force limits; session timeout; forced logout; emergency revocation | 45 | H · X | PLT-01 | S |
| SEC-02 | **Isolated CMS:** separate host (such as `cms.truenews.press`), `noindex`, behind zero-trust identity access. Not an IP allowlist, because district correspondents work from changing mobile networks. | 45 | H · X | SEC-01 | S |
| SEC-03 | **Edge protection:** WAF with the OWASP ruleset, DDoS mitigation, bot management, rate limits, and CAPTCHA (or equivalent) on public forms; a documented "under attack" mode | 45 | H · X | PLT-02 | S |
| SEC-04 | **Secure-by-default application:** HTTPS + HSTS, CSP, `frame-ancestors`, secure cookies, CSRF protection, server-side validation, output encoding, authenticated and rate-limited internal API. OWASP ASVS Level 2 controls for the CMS. | 45, 52 | H · X | — | M |
| SEC-05 | **Upload hardening:** MIME and extension checks, size limits, SVG blocked or sanitised, images re-encoded, **GPS/device EXIF stripped (IPTC credit kept)**, malware scan, quarantine bucket for reader submissions | 9, 14, 45 | H · X | CMS-05 | S |
| SEC-06 | **Tamper-resistant audit log:** logins and failures, role, permission and configuration changes, every create/edit (with diff)/publish/unpublish/delete, approvals, uploads, API calls. Searchable, exportable, copied off-platform, kept for at least 2 years (evidence in defamation and legal disputes). | 46 | H · X | EWF-02 | S |
| SEC-07 | **Supply chain:** dependency and secret scanning in CI, lockfiles, patch SLA (critical within 72 h), least-privilege service keys, secrets in a vault | 45 | H · X | PLT-01 | XS |
| SEC-08 | **Domain, DNS and email hardening:** registrar lock and MFA, DNSSEC, CAA, SPF/DKIM/DMARC (move to `p=reject` after monitoring) so nobody can send email as "True News"; SSL renewal monitoring | 45, 49 | H · X, T | — | XS |
| SEC-09 | **Social account security** for Facebook, YouTube, X, TikTok, Instagram, Threads, LinkedIn, Telegram and WhatsApp Channel: company-owned business accounts, security keys or MFA, named admin roster with at least 2 owners, quarterly review. Hijacked news pages are a common attack in Bangladesh. | 16, 45 | H · X, A | — | ops |
| SEC-10 | **Pre-launch penetration test** (authentication, CMS, uploads, permissions, preview links, forms). All critical and high findings fixed. `security.txt` published. | 45, 55 | H · X | Sprints 1–6 | S (+ ext) |
| SEC-11 | **Incident response runbook:** defacement, account takeover, DDoS, data leak, false or hacked post. Contact tree includes the Editor-in-Chief and counsel. Tested once in a tabletop exercise. | 45 | H · X | OPS-05 | ops |

### 6.3 Platform, performance, backups and operations

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| PLT-01 | **Environments:** dev, CI test, staging and production; CI/CD with automated tests and preview builds; zero-downtime deploys; one-click rollback; staging password-protected and `noindex` | 49 | H · E, X | D1 | S |
| PLT-02 | **CDN and caching:** full-page edge caching; on-demand revalidation on publish, update or unpublish (**live within 60 s**); `stale-if-error`, so readers still get cached pages if the origin or CMS goes down | 27, 48 | H · A, X | PLT-01 | M |
| PLT-03 | **Media pipeline:** object storage, responsive AVIF/WebP, lazy loading, prioritised main image, originals of at least 1200 px kept (Discover) | 9, 48 | H · A | PLT-01 | S |
| PLT-04 | **Observability:** external uptime checks (including from South Asia), error tracking, structured logs, on-call alerts; monitoring of resources, database, bandwidth, storage and certificates | 49 | H · X | PLT-01 | S |
| PLT-05 | **Load and stress test** at 10× the expected peak, simulating Bangladeshi spike events: SSC/HSC results, the budget, cyclones, cricket, elections | 48, 55 | H · A, X | PLT-02 | S |
| PLT-06 | **Background jobs:** scheduled publication and expiry, sitemap regeneration, revalidation retries, with failure alerts. Scheduled publishing must never fail silently. | 27, 48 | H · E, X | PLT-01 | S |
| OPS-01 | **Database backups:** managed PostgreSQL with point-in-time recovery (**RPO ≤ 15 min**), daily snapshots kept 35 days, monthly snapshots kept 12 months, failure alerts | 50 | H · X | PLT-01 | XS |
| OPS-02 | **Media backups:** versioning, **object lock** (immutable, protects against ransomware), replication to a second region or provider | 50 | H · X | PLT-03 | XS |
| OPS-03 | **3-2-1 copies:** a weekly encrypted export (database dump, media manifest, configuration) to a separate cloud account with separate credentials; recovery keys held offline by 2 named custodians | 50 | H · X | OPS-01, OPS-02 | S |
| OPS-04 | **Restore drill:** full restore into a clean environment before launch, plus a single-article restore; measured against **RTO ≤ 4 h**; repeated quarterly and recorded | 50, 55 | H · X | OPS-01–03 | S |
| OPS-05 | **Runbooks and on-call:** deploy and rollback, cache purge, spike handling, a **"CMS down: publish a statement" fallback**, emergency homepage mode, and an escalation matrix (tech → shift-in-charge → Editor-in-Chief → counsel); named rota for the launch month | 49, 50 | H · X, E | PLT-04 | ops |
| QA-01 | **Test strategy and automation:** unit, integration and API tests; end-to-end tests for critical journeys (submit → approve → publish, breaking, correction, unpublish/410, fact check, permissions); cross-browser matrix including the Facebook in-app browser; bug tracker; release approval | 55 | H · X, E | PLT-01 | M |

### 6.4 CMS and content model

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| CMS-01 | **Article model:** edition (bn/en); headline; alternative SEO/social headline; subheadline; summary; structured body blocks; featured media (caption, credit, alt); multiple bylines with contribution credits (named staff or generic: "নিজস্ব প্রতিবেদক" / Staff Correspondent, "জেলা প্রতিনিধি" / District Correspondent); reporter location; primary + secondary category; tags; topics; location; **content type** (news, feature, investigative, explainer, opinion, editorial, interview, fact check, video story, obituary, sponsored); flags (breaking, exclusive, AI-assisted); sources; SEO and social fields; counterpart link | 3, 8, 20, 54 | H · E, A | D2 | M |
| CMS-02 | **Block editor:** headings, lists, tables, quotes and pull-quotes; images; YouTube, Facebook, X, Instagram and TikTok embeds; audio; internal and external links; related-story block; info box. Pasted Word and Google Docs content is cleaned. | 20 | H · E | CMS-01 | S |
| CMS-03 | **Taxonomies:** admin-managed **unlimited categories and subcategories** per edition (seeded with the master list's 27), with descriptions, SEO fields, custom URLs, order and visibility; tags and hashtags; topics and special collections; **locations: 8 divisions → 64 districts** (upazilas later). Controlled vocabularies stop duplicates such as "চট্টগ্রাম" vs "চট্রগ্রাম". | 2, 6 | H · A, E | CMS-01, LNG-06 | S |
| CMS-04 | **Author and correspondent profiles:** photo, bio in both languages, role, district, social links; columnist profiles with an opinion disclaimer | 3, 6, 40 | M · T, A | CMS-01 | XS |
| CMS-05 | **Media library:** multiple uploads, automatic thumbnails, crop, focal point and aspect ratios, required caption, credit and alt text, rights fields (`LEG-08`), private and public assets, search and reuse | 9 | H · E | PLT-03, SEC-05 | S |
| CMS-06 | **Homepage and section curation:** slot-based templates per edition (lead, featured, top stories, editor's choice, category, regional, video and opinion blocks); manual pinning with automatic fallback; scheduled changes; live preview; **homepage revision history and restore**; menu and mega-menu management | 1, 23 | H · A | CMS-01 | M |
| CMS-07 | **Preview** on real templates (mobile, tablet, desktop) and **protected, time-limited preview links** | 20 | M · E | WEB-04 | S |
| CMS-08 | **Revisions:** full history, compare, restore, autosave and recovery; duplicate as draft; soft delete and restore | 20 | H · E, X | CMS-01 | XS |
| CMS-09 | **Content locking** so two sub-editors cannot overwrite each other | 20 | M · E | CMS-01 | S |
| CMS-10 | **Scheduling, embargo and expiry,** shown in Asia/Dhaka time (UTC+6, no DST) and stored in UTC. Expiry covers breaking banners and sponsored placements. | 20, 27 | M · E | CMS-01, PLT-06 | XS |
| CMS-11 | **Redirect manager:** automatic 301 on slug or category change; manual redirects; **410 Gone** for content removed for legal reasons; 404 monitoring | 33 | H · A, X | LNG-07 | S |
| SITE-01 | **Site configuration panel:** name, description, logo, favicon; header, footer and social links; language, timezone and date formats; default image and SEO; ads and analytics IDs; maintenance mode; cache purge; feature toggles. Restricted to Super Admin and IT Admin, with every change in the audit log. | 37 | M · E | SEC-06 | S |

### 6.5 Editorial workflow and journalist tools

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| EWF-01 | **Roles and permissions:** custom roles; **category and location restrictions** (for example, a correspondent edits only their own drafts in their own district); individual overrides; suspension. Launch roles are listed under §18 in [§5](#part-d-newsroom-and-cms). **Super Admin and IT Admin cannot publish by default.** | 18 | H · E, X | SEC-01 | S |
| EWF-02 | **Configurable workflow:** Draft → Submitted → Under review (sub-editor) → *Fact checking* → *Legal review* → Approved → Embargoed/Scheduled → Published → Updated/Corrected → Unpublished/Retracted, plus Revision required, Rejected, and soft Deleted. The *italic* stages are **triggered** by sensitivity flags or content type (investigative, fact check, claims-heavy), so routine stories stay fast. Editor-in-Chief sign-off is required only for flagged stories. Every transition is logged. | 21 | H · E, X | EWF-01 | M |
| EWF-03 | **Mandatory publish checklist** enforced by the CMS: headline length, summary, category, location (required for regional stories), featured image with credit and alt, internal source note, labels (opinion, sponsored, AI-assisted), sensitivity flags reviewed | 21, 40 | H · T, X | EWF-02 | S |
| EWF-04 | **Breaking fast track:** the shift-in-charge publishes a short alert with a ticker and banner (Breaking or Developing) in **under 2 minutes**; it is queued automatically for a full edit within 30 minutes | 7, 21 | H · A | EWF-02, WEB-03 | S |
| EWF-05 | **Editorial notes and feedback** on stories (internal, @mentions), and a **revision request** that returns the story to the reporter with instructions | 19, 20 | M · E | CMS-01 | S |
| EWF-06 | **Updates, corrections and retractions:** an "Updated" note and timestamp; correction notices appended to the story; formal retraction notices; a public **corrections register** page | 21, 40 | H · T | EWF-02 | S |
| EWF-07 | **Unpublish and takedown** with reason codes (legal order, factual error, rights claim). The content is kept internally under legal hold; the public URL returns 410 or a notice page; the action is logged. | 21, 47 | H · X | EWF-02, CMS-11 | S |
| EWF-08 | **Sensitivity flags** that route to legal or senior review: minors, sexual-violence victims, court matters, communal or religious content, national security, unverified viral claims, elections | 21, 47 | H · X | EWF-02, LEG-05 | XS |
| EWF-09 | **"My work" journalist dashboard:** my drafts, submitted, returned with feedback, published and rejected; private source and reference notes; secure evidence uploads (private assets) | 19 | M · E | EWF-02 | S |
| ANL-03 | **Newsroom counters on the CMS home:** published today, scheduled, pending approval, rejected, active breaking items | 36 | M · E | EWF-02 | XS |

### 6.6 Fact Check and reader submissions

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| FCK-01 | **Fact-check article type:** claim, where and when it circulated, claim source, **rating** (True, Mostly true, Partly true, Misleading, False, Unverified, Satire), methodology, evidence links, right-of-reply note; Fact Checker + News Editor approval; **ClaimReview** markup (Google no longer shows it as a Search rich result, but fact-check aggregators still read it); rating badge on sharing cards | 39 | H · T, A | EWF-02, SEO-03 | S |
| FCK-02 | **Fact Check section:** a dedicated homepage and archive, filters by rating and topic, a "submit a claim / report misinformation" form feeding the fact-check desk queue | 39, 14 | H · T, A | FCK-01, SUB-01 | S |
| SUB-01 | **"Send us news" form:** text, photos and video, optional location, copyright and consent declaration, CAPTCHA; files go to private quarantine storage with a malware scan; routed to the right desk. **The form says clearly that it is not a confidential channel.** | 14 | M · A, T | SEC-05 | S |

### 6.7 Bilingual and Bangla-language foundations

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| LNG-01 | **Two editions on one domain:** Bangla at the root, English at `/en/`, each with its own homepage, categories and menus (D2, D3) | 5 | H · A | D2 | S |
| LNG-02 | **Independent editorial per edition,** with an optional **counterpart link** (BN↔EN) that drives the language switcher and hreflang. Translation goes through the normal workflow, and **machine translation is never published automatically**. | 5 | H · T, A | CMS-01 | S |
| LNG-03 | **Full UI localisation:** navigation, labels, dates, forms, errors and static pages in both languages | 5 | H · A | LNG-01 | S |
| LNG-04 | **Bangla typography:** Unicode only; OFL web fonts (such as Noto Serif Bengali, Noto Sans Bengali, Hind Siliguri), self-hosted and subset, `font-display: swap`; body text at least 17 px, line-height at least 1.6. **Conjunct (যুক্তাক্ষর) QA** on Android Chrome, Samsung Internet, iOS Safari, the Facebook and Messenger in-app browsers, and Windows Chrome. | 5 | H · A, T | WEB-01 | M |
| LNG-05 | **Bangla numerals (০–৯),** Bangla month and weekday names, BST timestamps and relative times ("৫ মিনিট আগে") in the Bangla edition; English formats in the English edition; date line with Bangla and English dates | 1, 5 | M · A | LNG-03 | S |
| LNG-06 | **Text hygiene on save:** Unicode NFC normalisation; fixes for legacy sequences (য়, ড়, ঢ়, khanda-ta); stray zero-width characters removed; **Bijoy/SutonnyMJ (ANSI) → Unicode converter on paste**. Text that skips this step breaks search, duplicate detection and screen readers. | 5, 20 | H · E, A | CMS-02 | S |
| LNG-07 | **URLs:** a stable numeric ID plus a short ASCII slug, for example `/bangladesh/123456/dhaka-metro-rail-fare`. Readable when shared on WhatsApp and Facebook, and unaffected by headline edits. | 33 | M · A | CMS-01 | XS |
| LNG-08 | **Bangla-aware search:** normalised, numeral-folded index (PostgreSQL full-text + trigram for typo tolerance); filters by edition, category, journalist, location, date range and media type; highlighted matches | 4 | H · A | LNG-06 | M |

### 6.8 Reader-facing website

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| WEB-01 | **Design system from the brand:** tokens for True News red, charcoal and white, and components for cards, ticker, video tiles and ad slots; mobile-first. **Lock the brand red at about `#DD0000`:** white text on it passes WCAG 4.5:1, while pure `#FF0000` fails at 4.0:1. | 1, 51 | H · T, A | — | M |
| WEB-02 | **Homepage per edition:** main headline, featured, latest, top stories, editor's choice, category and regional blocks, exclusive and investigative strips, special coverage, *True News TV* strip, opinion, Fact Check strip; "load more" over crawlable paginated URLs | 1 | H · A, R | CMS-06 | M |
| WEB-03 | **Breaking ticker and alert banner** with priority level, automatic expiry and a visible **pause control** (WCAG 2.2.2) | 1, 7 | H · A | CMS-01 | S |
| WEB-04 | **Article page:** every Must item listed for §3 in [§5](#part-a-public-facing-news-portal), including share buttons (Facebook, WhatsApp, Messenger, Telegram, X, copy link), print stylesheet, disclosure labels, correction notices and "report inaccurate information" (feeds `LEG-04`) | 3, 40 | H · A, T, R | CMS-01 | M |
| WEB-05 | **Listing pages:** category and subcategory, tag/topic, **division and district**, author, latest (সর্বশেষ), and the প্রবাস (diaspora) section, all with crawlable pagination | 2, 6 | H · A | CMS-03, CMS-04 | M |
| WEB-06 | **Search results page** with filters (see `LNG-08`) | 4 | M · A | LNG-08 | S |
| WEB-07 | **Static pages in both languages,** covering the full Must list under §38 in [§5](#part-h-super-admin-and-management), plus Contact and Become a Correspondent forms | 38 | H · T, X, R | LEG-03–07 | S |
| WEB-08 | **Error handling:** 404 with search and latest stories; 410 for removed content; offline fallback page; 5xx served from CDN cache where possible | 33, 44 | M · A | PLT-02 | XS |
| WEB-09 | **Performance budget** on a mid-range Android phone over 4G: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 at p75; first-party JS on article pages kept to about 150 KB compressed or less; enforced in CI | 48 | H · A, R | PLT-02, PLT-03 | M |
| WEB-10 | **Emergency announcement and emergency homepage mode:** a site-wide notice, plus a lightweight homepage for disasters, attacks or national emergencies that switches on in one click and is also used during DDoS | 1, 23, 50 | H · A, X | CMS-06 | S |

### 6.9 Studio: True News TV

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| MED-01 | ***True News TV* hub:** video content type, YouTube-first with a facade embed (no player JS until tapped), Facebook video embeds, categories, thumbnails, transcript field, related articles, `VideoObject` data | 10 | H · A, R, T | CMS-01 | S |
| MED-02 | **Show pages for the three studio formats:** News bulletin (single presenter), Podcast (2–4 people) and Talk Show (3–6 people), each with description, hosts, guests, an episode playlist and links to related coverage | 10, 11 | M · A, R | MED-01 | S |

### 6.10 SEO and Google News / Discover readiness

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| SEO-01 | **Crawlable foundations:** server-rendered HTML, canonicals, pagination, breadcrumbs, `max-image-preview:large`, robots.txt, index/noindex controls; staging and the CMS blocked | 33, 34 | H · A | WEB-02, WEB-04, WEB-05 | S |
| SEO-02 | **Metadata:** title and description templates with editorial overrides; Open Graph and X cards; custom social headline and image; OG image at least 1200 px, **compressed to about 300 KB or less so WhatsApp shows previews**; Meta domain verification; checked in the Facebook Sharing Debugger | 16, 33 | H · A | CMS-01, PLT-03 | S |
| SEO-03 | **Structured data (JSON-LD):** `NewsArticle` (author `Person`, accurate `datePublished` and `dateModified`), `NewsMediaOrganization` (logo, `publishingPrinciples`, corrections, ethics and ownership policy links), `BreadcrumbList`, `VideoObject`, `ImageObject`, `ClaimReview`, `WebSite` | 33, 34 | H · A, T | WEB-04, CMS-04, LEG-03 | S |
| SEO-04 | **Sitemaps:** a sitemap index, monthly article sitemaps, a **Google News sitemap** (last 48 h, ≤ 1,000 URLs, old entries dropped automatically) and image entries, regenerated on publish | 33, 34 | H · A | PLT-06 | S |
| SEO-05 | **hreflang** (`bn-BD`, `en`, `x-default`) only between real counterparts, plus edition alternates for homepages and categories | 5, 33 | M · A | LNG-02 | S |
| SEO-06 | **RSS feeds** per edition, category and district | 26 | M · A | WEB-05 | XS |
| SEO-07 | **Search Console, Bing Webmaster Tools and Google News Publisher Center** set up; indexing and coverage monitored after launch. Article dates are never changed artificially. | 34, 35 | H · A | SEO-01–04 | XS |

### 6.11 Accessibility

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| A11Y-01 | **WCAG 2.2 AA is the acceptance standard** for every template and the staff login: semantic HTML, landmarks, heading order, skip link, visible focus, keyboard use, accessible forms, menus and errors | 51 | H · T, X | WEB-01 | M |
| A11Y-02 | **Language markup:** `lang="bn"` or `lang="en"` per edition, plus `lang` on embedded quotes in the other language, so screen readers switch voice | 51 | M · T | LNG-01 | XS |
| A11Y-03 | **No auto-rotating carousels.** Ticker and motion can be paused; `prefers-reduced-motion` respected; no autoplay audio | 51 | M · T | WEB-01 | XS |
| A11Y-04 | **Alt text required in the CMS** (with a "decorative" option); no text burned into news images; ads labelled as ads | 51 | M · T, A | CMS-05 | XS |
| A11Y-05 | **Text resizes to 200%** without loss; contrast checked for all tokens; touch targets at least 24×24 CSS px; built-in font-size controls arrive in P2 | 51 | M · T | WEB-01 | XS |
| A11Y-06 | **Testing:** axe in CI on core templates; manual pass with TalkBack (Android, Bangla voice) and NVDA or VoiceOver; Accessibility Statement and feedback form published | 51, 55 | M · T, X | A11Y-01 | S |

### 6.12 Revenue and analytics

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| REV-01 | **Ad inventory:** header/leaderboard, homepage, sidebar, in-article, in-feed and mobile anchor slots, each with reserved space (no layout shift) and lazy-loaded below the fold. **Google Ad Manager** with AdSense backfill. Key-values for edition, category, district and content type, so direct campaigns can use date ranges, rotation, priority, impression or click goals, device and region targeting, frequency caps and reporting **without a custom ad server**. | 28 | H · R | WEB-01, LEG-06 | M |
| REV-02 | **Brand safety:** `ads.txt`; blocked categories (gambling and betting, adult, scams, misleading health); political ads labelled; **per-story ad switch-off** (disasters, deaths, sensitive stories) | 28 | H · R, X | REV-01 | XS |
| REV-03 | **Advertise page, media kit, rate card and enquiry form** | 29 | M · R | WEB-07 | XS |
| ANL-01 | **Analytics:** GA4 through Google Tag Manager (publish rights limited to 2 named people), consent mode, custom dimensions (edition, category, author, content type, district, show), UTM conventions for social | 35, 41 | H · R, A, E | LEG-06 | S |
| ANL-02 | **Real-user Core Web Vitals** monitoring and Search Console reports | 41, 48 | M · A | PLT-04 | XS |

---

## 7. Should-have (P2): launch + 1–3 months

| ID | Feature and "done" definition | List § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| ENG-01 | **Web push:** opt-in shown only after engagement (not on the first page view); topics per edition, category and **district**; preview, scheduling, frequency limits, silent hours, history, click-through tracking | 6, 15, 44 | H · A | PLT-06, LEG-06 | S |
| ENG-02 | **Newsletters:** daily morning briefing (Bangla and English), breaking email alerts, double opt-in, automatic and manual curation, branded templates, open/click/bounce/unsubscribe handling through an email service | 17 | H · A, R | SEC-08, SEO-06, LEG-09 | S |
| ENG-03 | **Social workflow:** WhatsApp Channel and Telegram; platform-specific captions field; scheduled posts through a scheduling tool; correction notices for stories already shared; social performance report | 16 | M · A | ANL-01 | XS |
| ENG-04 | **Contributor programme:** citizen-contributor registration and verification, submission status tracking, duplicate detection | 14 | M · T, A | SUB-01 | S |
| ENG-05 | **Interim confidential tip channel:** a Signal number and PGP email run by the investigations editor, with an honest guidance page. Replaced later by a secure platform (`SEC-14`). | 14 | M · T | — | ops |
| CMS-12 | **Live blog:** timestamped, pinned and multi-author updates; auto-refresh (SSE or polling); "developing" status; archived after the event; `LiveBlogPosting` data. Used for elections, the budget, cricket, cyclones, exam results and press conferences. | 7, 8 | H · A | CMS-02, PLT-02 | M |
| CMS-13 | **Galleries and photo stories:** full-screen viewer, swipe-friendly, ad slots between images, photojournalist credits | 8, 9 | M · A, R | CMS-05 | S |
| CMS-14 | **Editor extras:** custom blocks (timeline, info box, comparison table), chart and infographic embeds, downloadable attachments, bulk updates, duplicate-story warning | 8, 20 | M · E | CMS-02 | S |
| CMS-15 | **Layout and theme management:** category layout templates, sidebar management, category icons and colours, **seasonal and festival themes** (21 February, 26 March, Pohela Boishakh, Eid, 16 December) | 2, 23 | M · A, T | CMS-06 | S |
| MED-03 | **Live stream page** (YouTube Live) for bulletins and breaking coverage, with an "upcoming" state | 7, 10 | M · A | MED-01 | XS |
| MED-04 | **Podcasts:** series and episodes with an audio player and speed control, RSS for Apple Podcasts and Spotify, transcripts, a daily audio briefing from the studio | 11 | M · A, R | MED-02 | S |
| MED-05 | **Bangla and English captions,** chapters, and a video sitemap | 10, 33, 51 | M · T, A | MED-01 | S |
| MED-06 | **Media-library extras:** watermarking own photos, copyright-expiry reminders, duplicate-image detection | 9 | M · X | CMS-05 | S |
| WEB-11 | **Most-read, trending and recommended** blocks per edition | 1, 3 | M · A | ANL-01 | S |
| WEB-12 | **Archive (আর্কাইভ):** daily, monthly and yearly with calendar navigation; topic archive | 4 | M · A | WEB-05 | S |
| WEB-13 | **PWA:** install prompt, service-worker caching, offline reading of recent articles, low-data mode | 44, 48 | M · A | WEB-09 | S |
| WEB-14 | **Reader comfort:** dark mode, font-size control, reading progress, key-takeaways box, previous/next | 1, 3 | L–M · A | WEB-01 | S |
| WEB-15 | **Utility widgets:** Bangla calendar (বঙ্গাব্দ) and Hijri dates, prayer times by district, Bangladesh Bank exchange rates, gold price, each with source and timestamp | 1, 61 | L–M · A | WEB-02 | S |
| WEB-16 | **Topic and special-coverage hubs:** exam results, budget, elections, cyclones, cricket, with deliberate internal linking | 8, 59, 62 | M · A | CMS-03 | S |
| SEO-08 | **Bangla-safe branded news cards and headline posters.** The renderer must handle complex-script shaping (HarfBuzz or browser-based), because some lightweight OG-image tools render Bangla conjuncts incorrectly. | 16 | M · A | SEO-02, LNG-04 | S |
| SEO-09 | **SEO tooling:** internal-link suggestions, broken-link detection, automatic SEO issue checks, podcast metadata, Discover/News monitoring routine | 33, 34 | M · A | SEO-01 | S |
| EWF-10 | **Assignment desk:** "Assigned" status, kanban board, daily planning and editorial calendar, upcoming events, pitch submission and approval, deadlines, transfers, activity feed | 21, 22 | M · E | EWF-02 | M |
| EWF-11 | **Notifications and reminders** (email or chat): new submissions, legal flags, approaching deadlines and embargoes, revision requests | 19, 21 | M · E | EWF-02 | S |
| EWF-12 | **Mobile filing for correspondents:** mobile-optimised filing, in-browser image compression, resumable uploads, offline drafts, audio upload. This is what lets coverage scale across all 64 districts. | 19 | H · E, A | EWF-01, CMS-05 | M |
| EWF-13 | **Translation workflow:** "create counterpart" action, translator assignment, side-by-side view, "translated from" disclosure | 5 | M · E, A | LNG-02 | M |
| EWF-14 | **Style lint:** Bangla Academy standard spellings, banned or sensitive terms, headline length, consistent number formats | 20 | M · T, E | LNG-06 | S |
| EWF-15 | **Permission extras:** temporary access, delegated approval, Managing Director reporting role | 18 | M · E | EWF-01 | S |
| FCK-03 | **Fact-check operations:** searchable claim database, assignment tracking, viral-claim monitoring routine, image and video verification checklist (reverse image search and similar tools), expert consultation records, appeal process, fact-check push topic | 39 | H · T | FCK-02 | S |
| AI-01 | **AI pilot under governance:** headline, summary, SEO metadata, tag and alt-text suggestions; transcription and subtitles for studio video. Human-approved; prompts and outputs logged; per-user access; usage and cost limits; "AI-assisted" label where used. | 24, 25 | M · E | LEG-03 | M |
| AGG-01 | **Internal feed reader:** licensed agency feeds and government press releases (PID, ministries, ISPR) imported **into drafts only**, with attribution, import history and failure alerts | 26 | M · E | EWF-02 | S |
| REV-04 | **Sponsored content and native ads:** labelled content type, sponsor logo, excluded from the Google News sitemap, `rel="sponsored"` links | 28, 32 | H · R | LEG-11 | S |
| REV-05 | **Studio commercial packages:** sponsored podcast and talk show episodes, presenter-read spots, sponsored video, studio rental and production services, rate card | 10, 11, 32 | H · R | MED-02 | ops |
| REV-06 | **Newsletter and podcast sponsorship slots;** takeover and event-banner creatives through Ad Manager | 28 | M · R | ENG-02, MED-04 | XS |
| ANL-04 | **Management dashboard** in Looker Studio (traffic, sources, districts, devices, Ad Manager revenue, push and newsletter subscribers) with scheduled email reports, plus a monthly **editorial report** drawn from the audit log and paired with quality notes | 36, 42 | M · E | ANL-01, SEC-06 | S |
| ANL-05 | **Deeper audience analytics:** scroll depth and completion, real-time editorial view, search-term reports | 41 | M · E, A | ANL-01 | S |
| SEC-12 | **Defacement and integrity monitoring;** suspicious-login and new-device alerts | 45, 46 | M · X | PLT-04 | S |
| SEC-13 | **Monthly access reviews** and newsroom security training (phishing, SIM-swap, social account hygiene) | 45 | M · X | SEC-01 | ops |
| OPS-06 | **Public status page** and cloud cost alerts | 49 | M · X | PLT-04 | XS |
| LEG-13 | **Digital press cards** with a public validity check that exposes no private data. Fake-journalist misuse of press cards is a known reputational risk in Bangladesh. | 65 | M · T, X | LEG-12 | S |

---

## 8. Later (P3): trigger-based

| ID | Feature (master-list scope) | List § | Value | Depends on | Effort | Start when… |
|---|---|---|---|---|---|---|
| USR-01 | Reader accounts: email, phone OTP through a local SMS gateway, Google and social sign-in, profile, saved articles, history, preferences, device and session management, data download and account deletion | 12 | M · A, R | LEG-09, SEC-04 | L | A membership or personalisation business case is approved |
| USR-02 | Personalisation: follow categories, journalists, topics and districts; personalised feed and notifications | 12, 15 | M · A | USR-01, ANL-01 | L | There are enough returning readers to personalise for |
| ENG-06 | Comments and community: nested replies, reactions, moderation dashboard, AI-assisted moderation, appeals, community guidelines, polls, surveys, quizzes, ask-the-journalist | 13 | L · A (high risk) | USR-01, LEG-05 | L | Moderation staff are hired |
| REV-07 | Memberships, paywall models, donations; payments via **bKash, Nagad, Rocket, SSLCommerz** and cards; invoices, refunds, reconciliation, accounting integration | 30, 31 | M · R | USR-01, merchant agreements | XL | The loyal audience and newsletter show willingness to pay |
| REV-08 | Advertiser self-service portal; header bidding; video pre-, mid- and post-roll; app ads and `app-ads.txt` | 28, 29 | M · R | REV-01 | L–XL | Direct sales volume outgrows manual handling |
| APP-01 | Android app first, then iOS: push, offline reading, audio and video, deep links, crash reporting, remote config | 43 | M · A | Stable API, ENG-01 | XL | PWA installs and returning mobile readers justify it |
| MED-07 | Own video platform: direct uploads, adaptive streaming, own player (picture-in-picture, speed, resume), 24/7 channel, programme guide, failover, vertical short video; live radio; article text-to-speech | 3, 10, 11 | M · A, R | MED-01 | XL | Video becomes a major revenue line, or YouTube becomes a constraint |
| AI-02 | Wider AI under the same governance: translation draft, Bangla writing assistant, research, interview and fact-check assistants, trend and content-gap detection, chatbot and archive assistant (answers must link to source articles), semantic search, personalised audio briefings | 4, 24, 25 | M · E, A | AI-01 | L | The pilot meets quality and cost targets |
| LNG-09 | Advanced search: Bengali-analyser search engine, phonetic and "Banglish" queries ("dhaka" → "ঢাকা"), autocomplete, voice search | 4 | M · A | LNG-08 | L | Search usage or the zero-result rate justifies it |
| DAT-01 | Election platform: candidates, parties, constituencies and maps, attributed live results (preliminary vs official), historical data | 59 | H (event) · A, T | CMS-12, PLT-05 | L | About 3 months before any national or local election |
| DAT-02 | Sports centre: licensed live scores, fixtures, standings, team and player profiles | 60 | H (seasonal) · A, R | Data contract | L | About 6 weeks before a major Bangladesh series or tournament |
| DAT-03 | Market and economic data: authorised DSE/CSE data, commodities, fuel, inflation, economic calendar; local weather and traffic | 6, 61 | L–M · A | Data licences | M | Business desk or advertiser demand |
| INT-01 | Interactive journalism: web stories, interactive maps (including a Bangladesh news map), data visualisations, quizzes, calculators, before/after sliders, microsites | 6, 8 | M · A | — | L | A data desk exists |
| SEC-14 | Secure whistleblower platform (SecureDrop-style) | 14 | M · T | — | M | The investigations desk is established |
| SEC-15 | Annual penetration-test cycle; bug bounty | 45 | L · X | SEC-10 | S | 6 months after launch |
| LEG-14 | Transparency report; IFCN signatory application; C2PA / Content Credentials and IPTC trust metadata | 39, 40 | M · T | LEG-10, FCK-03 | M | 12 months of records |
| ANL-06 | Heatmaps, reader journeys, funnels, A/B testing (headlines, layouts, offers), full journalist performance analytics paired with quality metrics | 35, 41, 42 | M · E, R | ANL-04 | M | Data volume and team capacity allow |
| BIZ-01 | Expansion portals: e-paper, jobs, classifieds and directory, education portal, events, full support desk, HR suite, multi-brand | 56–58, 62–66 | Varies | Per module | L–XL each | Each has its own business case (see [§5](#part-p-business-expansion)) |

---

## 9. Recommended changes to the master list

| # | Master-list item | Recommendation | Reason |
|---|---|---|---|
| 1 | Automatic language detection (§5) | Show a non-blocking "Read in English / বাংলায় পড়ুন" suggestion; **never auto-redirect** | Auto-redirects confuse search crawlers and diaspora readers and break shared links |
| 2 | Bangla-script URLs (§33) | Numeric ID + ASCII slug | Bangla URLs become long percent-encoded strings when shared; IDs survive headline edits |
| 3 | Infinite scrolling (§1) | "Load more" backed by real paginated URLs | Keeps archive pages crawlable and footers reachable |
| 4 | Popup announcements (§1) | Non-modal banners only | Intrusive interstitials hurt user experience, accessibility and Discover eligibility |
| 5 | Public article view counter (§3) | Internal only | Easy to game, and low counts undermine credibility |
| 6 | Drag-and-drop homepage builder (§1, §23) | Slot-based templates at launch; free-form builder later | Free-form layouts break performance, accessibility and brand consistency |
| 7 | Custom code injection (§37) | Not at launch; later only for Super Admin with second-person review and a CSP allowlist | A compromised admin account could otherwise deface the site or skim readers |
| 8 | Colour scheme and font management in admin (§37) | Design tokens in code, changed through review | Protects contrast compliance and Bangla rendering quality |
| 9 | In-house advertising campaign system (§28) | Use Google Ad Manager's free tier for campaigns, targeting, frequency caps and reporting | Avoids building and maintaining an ad server |
| 10 | Building the backend on bare NestJS, Laravel or Django (§53) | Use a CMS framework (Payload, or Wagtail on Django) and customise it | Revisions, drafts, workflow, media library and admin UI already exist and are tested |
| 11 | Mandatory Fact Checker and Editor-in-Chief stages (§21) | Conditional stages triggered by flags or story type | Putting every story through every stage would destroy breaking-news speed |
| 12 | Reader-facing "translate this article" (§3) | Not offered; publish human-edited counterpart articles instead | Machine-translated Bangla↔English output damages trust |
| 13 | Anonymous and confidential tips through ordinary forms (§14) | Ordinary form clearly marked non-confidential; interim Signal/PGP in P2; secure platform later | Matches the master list's own warning; protects sources |
| 14 | Facebook Pixel and remarketing (§35) | Only with consent; otherwise off | Required for EEA/UK visitors under Google's consent rules, and good practice everywhere |
| 15 | Journalist performance by views (§42) | Always pair with quality and corrections data | Matches the master list's own warning about sensationalism |
| 16 | Microservices (§53) | Modular monolith | Matches the master list's own advice |

---

## 10. Dependencies and critical path

```mermaid
flowchart LR
  G["PRJ-01 ownership terms<br/>Decisions D1–D9"] --> P["PLT-01 envs + CI/CD<br/>OPS-01/02 backups<br/>SEC-07/08"]
  P --> S["SEC-01/02 SSO + MFA + isolated CMS<br/>EWF-01 roles · SEC-06 audit log"]
  S --> C["CMS-01/02/03 content model<br/>LNG-06 Unicode/Bijoy hygiene<br/>CMS-05 media"]
  C --> W["EWF-02…09 workflow<br/>FCK-01 fact-check type"]
  C --> F["WEB-01 design system<br/>LNG-04 typography<br/>WEB-04 article page"]
  W --> F2["CMS-06 curation · WEB-02/05 home + listings<br/>MED-01/02 TV hub · PLT-02 revalidation"]
  F --> F2
  F2 --> SEO["SEO-01…06 · LEG-06 consent<br/>REV-01/02 · ANL-01"]
  SEO --> H["Hardening: PLT-05 load · WEB-09 perf<br/>A11Y-06 · SEC-10 pentest · OPS-04 restore drill"]
  H --> SOFT["Soft launch<br/>(2 weeks live)"]
  SOFT --> GO(["Public launch<br/>14 Apr 2027"])
  L["LEG-01/02 registration + company docs<br/>(external, months)"] -.-> GO
  POL["LEG-03/05 standards + legal triggers<br/>(Editor-in-Chief + counsel)"] --> W
```

**Dependency rules**

- **Ownership (`PRJ-01`) comes first.** If a vendor creates accounts or repositories in its own name, every later step builds on assets True News does not control.
- **Registration (`LEG-01`) runs in parallel from Day 1.** It is outside the team's control and can block the launch on its own (decision D6).
- **The content model and URLs (`CMS-01`, `LNG-01`, `LNG-07`) come before any template.** Changing them after launch means migrations, redirects and lost rankings.
- **Policies come before workflow:** `LEG-03` and `LEG-05` define what `EWF-03`, `EWF-08` and `FCK-01` enforce.
- **Consent (`LEG-06`) comes before analytics and ads** (`ANL-01`, `REV-01`).
- **Backups (`OPS-01`, `OPS-02`) are on before the newsroom writes real content on staging,** not before launch.
- **Revalidation (`PLT-02`) and jobs (`PLT-06`) are built as a reusable "content changed" event.** Push, newsletters, sitemaps, live blogs and social drafts in P2 all hang off it.
- **Most P2 audience features need no reader accounts.** That is why `USR-01` can wait for a business case.

---

## 11. Recommended implementation order

The calendar assumes kickoff on **Sunday 6 December 2026** and a Sunday–Thursday work week. It accounts for Victory Day (16 December), Christmas (25 December), Shaheed Dibosh (21 February), Ramadan (expected to start around 8 February 2027, usually with shorter office hours), **Eid-ul-Fitr (expected around 9–10 March 2027, moon-dependent)** and Independence Day (26 March).

| Sprint | Dates | Focus | Backlog items | Exit criteria |
|---|---|---|---|---|
| **0** | 6–17 Dec | Foundations | `PRJ-01`; decisions D1–D9; `LEG-01`/`LEG-02` filed; drafting of `LEG-03`, `-04`, `-05`, `-07`, `-09`, `-10`, `-11` begins; `SEC-08`, `SEC-09`; `PLT-01` skeleton; design discovery; **content-model and taxonomy workshop** with desk heads (`CMS-01`, `CMS-03` frozen); `LNG-04` font tests on low-end Android | Decisions signed; repositories and accounts in company name; filings submitted |
| **1** | 20–31 Dec | Secure skeleton | `SEC-01`, `SEC-02`, `SEC-04` baseline, `SEC-07`, `EWF-01`, `SEC-06`, `PLT-04`, `PLT-06`, `OPS-01`, `OPS-02`, `QA-01` harness | Staff log in through SSO with MFA; every action is audited; backups running |
| **2** | 3–14 Jan | Content core | `CMS-01`–`CMS-05`, `CMS-08`, `SEC-05`, `LNG-06`, `PLT-03`, `LEG-12` | A clean-Unicode Bangla article with media can be created |
| **3** | 17–28 Jan | Workflow | `EWF-02`–`EWF-09`, `CMS-09`, `CMS-10`, `FCK-01`, `LEG-04` case log, `LEG-10`, `ANL-03` | A story passes every role and conditional stage with full history |
| **4** | 31 Jan–11 Feb | Front-end foundation | `WEB-01`, `LNG-01`–`LNG-05`, `LNG-07`, `WEB-04`, `CMS-07`, `WEB-07`, `A11Y-01`, `A11Y-02` | Articles render correctly in both editions on the device matrix |
| **5** | 14–25 Feb | Reader experience | `CMS-06`, `WEB-02`, `WEB-03`, `WEB-05`, `WEB-06`, `WEB-08`, `WEB-10`, `LNG-08`, `FCK-02`, `MED-01`, `MED-02`, `PLT-02`, `CMS-11`, `A11Y-03`–`A11Y-05` | Full site is browsable; breaking news reaches the ticker in under 2 minutes |
| **6** | 28 Feb–11 Mar *(Eid at the end)* | Discoverability and revenue | `SEO-01`–`SEO-06`, `LEG-06`, `REV-01`–`REV-03`, `ANL-01`, `ANL-02`, `SITE-01`, `SUB-01`, `OPS-03`, `SEC-03`. **Newsroom dry run starts on staging** (Week 13): real shifts in both editions, which also seeds launch content. | Valid structured data and sitemaps; consent, ads and analytics working |
| **7** | 14–25 Mar | Hardening | `PLT-05`, `WEB-09`, `A11Y-06`, `SEC-10` + fixes, `SEC-11` tabletop, `OPS-04`, `OPS-05`, `LEG-08` complete; UAT sign-off; **go/no-go on 25 March** | Every item in [§12](#12-launch-gate-gono-go-checklist) evidenced |
| **Soft launch** | 28 Mar–8 Apr | Live, limited promotion | `SEO-07`; daily triage; real-traffic tuning | No P1 defects open |
| **Buffer** | 11–13 Apr | Contingency | — | — |
| **Public launch** | **Wed 14 Apr 2027, Pohela Boishakh** | Announcement on Facebook, YouTube and a studio bulletin; submission to Google News Publisher Center | — | — |

### If the date is at risk: what may slip to the first post-launch sprint

These can move without failing the launch gate: `CMS-09` content locking (manage by desk discipline for a few weeks), `CMS-07` protected preview links, advanced search filters in `WEB-06` (keep basic search), `MED-02` show pages (keep the TV hub), `SEO-05` hreflang (few counterparts exist at launch), relative times in `LNG-05`, `ANL-03` counters, and parts of `SITE-01` (settings can stay in code).

**Never cut:** anything in the launch gate, which covers security, backups, legal, the core workflow, core SEO and basic accessibility.

### After launch: P2 order

| When | Items | Why this order |
|---|---|---|
| **Month 1** (mid-April to mid-May) | `ENG-01` push, `ENG-02` newsletter, `ENG-03` channels, `CMS-12` live blog, `WEB-11` most-read, `FCK-03`, `SEC-12`, `SEC-13`, `OPS-06` | Build an **owned audience** early to reduce Facebook dependence; be ready for event spikes |
| **Month 2** | `EWF-12` mobile filing, `EWF-11` reminders, `EWF-10` assignment desk, `MED-03`–`MED-05`, `REV-04`–`REV-06`, `SEO-08`, `WEB-16` hubs, `ENG-05` | **Scale district coverage** and **earn revenue from the studio** |
| **Month 3** | `EWF-13` translation, `EWF-14` style lint, `EWF-15`, `AI-01` pilot, `AGG-01`, `ANL-04`, `ANL-05`, `WEB-12`–`WEB-15`, `CMS-13`–`CMS-15`, `MED-06`, `SEO-09`, `ENG-04`, `LEG-13` | Efficiency, quality and polish once the core loop is stable |

**P3** items start on their trigger in [§8](#8-later-p3-trigger-based), whatever else is in progress. For example, `DAT-01` starts about 3 months before any election.

---

## 12. Launch gate (go/no-go) checklist

Every item must be **evidenced**, not just asserted.

**Ownership and governance**
- [ ] Repositories, cloud, domain/DNS, Ad Manager, Search Console and every social account are owned by the True News company, with at least 2 company admins on each (`PRJ-01`, `SEC-09`)

**Security**
- [ ] SSO with enforced 2-step verification on 100% of staff accounts; the CMS cannot be reached without zero-trust login
- [ ] **Permission tests pass:** a correspondent cannot publish or edit outside their district; Super Admin and IT Admin cannot publish
- [ ] Penetration test: 0 open critical or high findings; WAF blocking; rate limits and CAPTCHA verified
- [ ] DMARC published; registrar lock and DNSSEC on
- [ ] Incident runbook tested in a tabletop exercise (scenario: hacked Facebook Page posts false news)

**Editorial workflow and Fact Check**
- [ ] Every role used during the staging dry run, with 2+ weeks of real shifts
- [ ] Breaking fast track measured at under 2 minutes end to end
- [ ] Correction, retraction, unpublish/410 and legal-flag flows tested with real examples
- [ ] At least 3 fact checks published on staging with ratings; ClaimReview validates
- [ ] Standards package (`LEG-03`) published to staff and on the site

**SEO and distribution**
- [ ] Rich Results Test passes for article and video pages; Google News sitemap valid; hreflang pairs validated; staging not indexed
- [ ] Previews checked in the Facebook Sharing Debugger and on real WhatsApp and Telegram shares (Bangla headlines render correctly)
- [ ] Search Console and Bing verified; RSS feeds valid

**Accessibility**
- [ ] axe: 0 critical or serious issues on home, category, district, article, video, fact-check, search and static templates in both editions
- [ ] Manual screen-reader pass (TalkBack in Bangla; NVDA or VoiceOver in English); ticker pausable; Accessibility Statement live

**Performance and resilience**
- [ ] Core Web Vitals targets met in lab tests on a mid-range Android profile; 10× load test passed with an error rate under 1%
- [ ] Stale-on-error confirmed with the origin taken offline; emergency homepage mode switched on and off in under 1 minute

**Backups and disaster recovery**
- [ ] PITR on; immutable media copies; off-platform weekly export completed
- [ ] Full restore and single-article restore completed within RTO ≤ 4 h and documented; recovery keys with 2 custodians

**Legal and compliance**
- [ ] Registration filed (receipt on file) and **counsel's written sign-off** on launching (D6)
- [ ] All Must static and policy pages live **in both languages**; masthead and ownership complete
- [ ] CMP live for EEA/UK/CH; `ads.txt` live; harmful ad categories blocked; the "Send us news" form states it is not confidential
- [ ] Rights register covers every seeded image; staff and correspondent register complete

**Quality and content**
- [ ] End-to-end suite green on critical journeys; UAT signed by the Editor-in-Chief
- [ ] Every launch category in both editions has fresh content; author, correspondent and show pages complete

---

## 13. Risk register

Likelihood (L) and impact (I) are rated H/M/L.

| # | Risk | L | I | Mitigation | Owner |
|---|---|---|---|---|---|
| 1 | **Overbuilding from a 67-module list,** delaying launch past budget | H | H | The strict P1 gate in this plan; the cut list in [§11](#11-recommended-implementation-order); new requests go to P2/P3 with a value case | Product owner |
| 2 | **Loss of control** of code, accounts or data to a vendor or a departing staff member | M | H | `PRJ-01` before kickoff; company-owned accounts with 2+ admins; same-day offboarding (`LEG-12`) | Managing Director |
| 3 | **Registration delay,** or blocking as an unregistered portal | M | H | File in Week 1; counsel opinion (D6); keep evidence; regular follow-up | Publisher + counsel |
| 4 | **Legal action** (defamation, cyber-security law, contempt) | H | H | `EWF-08`/`LEG-05` triggers; audit trail; corrections; counsel on retainer; newsroom legal training | Editor-in-Chief + counsel |
| 5 | **Cyber attacks:** DDoS, hacktivist defacement, CMS or social account takeover | H | H | `SEC-01`–`SEC-11`; isolated CMS; stale-on-error; emergency mode; tested runbook | Tech lead |
| 6 | **Credibility failure:** a major error under a brand called *True News* | M | H | Standards package; publish checklist; conditional fact-check and legal stages; visible corrections and retractions | Editor-in-Chief |
| 7 | **Traffic spikes crash the site** (exam results, cyclones, cricket, elections, budget) | M | H | Edge caching, revalidation, 10× load test, emergency homepage mode | Tech lead |
| 8 | **Bangla text problems:** Bijoy paste, broken conjuncts (including in share images), spelling-variant duplicates | H | M | `LNG-04` device QA; `LNG-06` hygiene and converter; controlled vocabularies; shaping-safe card renderer (`SEO-08`) | Tech lead + copy chief |
| 9 | **Slow pages** on low-end Android over mobile data | M | H | Performance budget in CI; YouTube facade; reserved, lazy-loaded ad slots | Tech lead |
| 10 | **Thin launch content** hurts Google News and SEO | M | H | Staging dry run seeds content; curated English scope (D3) | Editor-in-Chief |
| 11 | **Heavy dependence on Facebook referrals** | H | M | Google News and Discover readiness in P1; push, newsletter, WhatsApp and Telegram in P2 Month 1 | Audience lead |
| 12 | **Ad revenue below plan,** or harmful ads (betting) | M | M | Brand-safety blocks; direct sales to Bangladeshi brands; studio sponsorships (`REV-05`) | Revenue lead |
| 13 | **Copyright claims** over photos or video | H | M | Rights register; agency licences; own photographers; takedown procedure | Photo editor |
| 14 | **Holiday and Ramadan capacity** squeezes Sprints 5–7 | H | M | Calendar already accounts for it; buffer week; nothing launch-critical scheduled in Eid week | Tech lead |
| 15 | **Network disruption or throttling** (for example, the nationwide internet shutdown of July 2024) | L–M | H | Lightweight pages; PWA offline reading (P2); owned channels; continuity procedures; lite edition (P3) | Publisher + tech lead |
| 16 | **AI errors** in the P2 pilot (invented facts in summaries or translations) | M | H | Human approval; logging; disclosure; assist-only scope; no autonomous publishing (`LEG-03`, `AI-01`) | Editor-in-Chief |
| 17 | **Data loss or ransomware** | L | H | PITR, object lock, 3-2-1 copies, quarterly drills | Tech lead |
| 18 | **Key-person dependency** in a small tech team | M | M | Runbooks; infrastructure as code; at least 2 people with production access; shared vault | Tech lead |
| 19 | **Fake "True News" correspondents** misusing the brand | M | M | Correspondent register (`LEG-12`); digital press cards with public verification (`LEG-13`) | Editor-in-Chief |
| 20 | **Automated error at scale** (a wrong push alert or social post, an AI-fabricated detail, a duplicate) | M | H | Automation levels capped by risk, push always triggered by a person, AI at L2 only, global emergency stop; see the automation plan's risk register | Editor-in-Chief + tech lead |

---

## 14. Expected business value and KPIs

### Value by phase

| Phase | What it unlocks | Main value drivers |
|---|---|---|
| **P1 Must-have** | A credible, fast, legally sound bilingual publisher with a visible fact-checking identity, national district coverage and a TV hub, found through search and social from day one and earning ad revenue from launch. Costly failures (legal, hacks, outages, data loss, loss of asset control) prevented. | **A** search, News, Discover, social reach · **T** Fact Check, corrections, ownership transparency · **R** Ad Manager programmatic and direct · **E** enforced workflow · **X** security, backups, compliance, ownership |
| **P2 Should-have** | An owned audience (push, newsletters, channels); readiness for event spikes (live blogs, topic hubs); **studio and sponsored revenue**; a newsroom that scales across 64 districts with less effort (mobile filing, assignment desk, translation, AI pilot) | **A** retention and return visits · **R** sponsorships and studio packages · **E** throughput · **T** fact-check operations |
| **P3 Later** | Reader revenue (bKash, Nagad, cards), apps, data products (elections, sports, markets), wider AI, and the expansion portals that turn True News into a broader digital media company | **R** diversified revenue · **A** loyalty · **T** transparency leadership |

### KPIs (example targets for the first 90 days; calibrate after the soft launch)

| Area | KPI | Example target |
|---|---|---|
| Speed | Approved → live on site | ≤ 60 s |
| Speed | Breaking alert published (fast track) | ≤ 2 min |
| Reach | Organic search + Google News/Discover share of sessions | ≥ 25% by Month 3 |
| Reach | Facebook share of sessions | Trending down; below 60% by Month 3 |
| Coverage | Districts with at least one story in the last 7 days | Rising toward 64 |
| Trust | Median time to correct after a valid complaint; fact checks published per week | < 24 h; a steady weekly cadence |
| Experience | Core Web Vitals "Good" on mobile at p75 | All three metrics pass |
| Reliability | Monthly uptime | ≥ 99.9% |
| Resilience | Restore drill RTO / RPO achieved | ≤ 4 h / ≤ 15 min |
| Security | Open critical/high vulnerabilities; staff MFA coverage | 0; 100% |
| Accessibility | Critical/serious axe issues on core templates | 0 |
| Revenue | Ad viewability and fill tracked; first direct-sold or studio-sponsored campaign | From launch; first campaign by Month 2 |
| Owned audience (P2) | Push opt-ins and newsletter subscribers | Baseline in Month 1, growth targets after |

---

## 15. Open questions for stakeholders

1. **Build model (D9):** an in-house team or a development company? If a company, who reviews the §67 terms before signing?
2. **Stack (D1):** is a Payload/Next.js (or Wagtail/Django) baseline acceptable, or is there a strong preference for a framework the team already knows?
3. **Edition priority (D2, D3):** confirm Bangla at the root and a curated English launch scope.
4. **Registration status (D6):** has `LEG-01` been filed, and what is counsel's view on launching while it is pending?
5. **Existing assets:** is there an existing site, Facebook Page or YouTube channel with history? Migration and redirects would join P1.
6. **Newsroom size per edition and shift pattern:** this sets the dry-run targets and whether a 24/7 shift-in-charge is realistic.
7. **Correspondent network:** how many districts are covered at launch? If most of the 64, consider pulling `EWF-12` (mobile filing) into P1.
8. **Studio cadence:** bulletins per day, and podcasts and talk shows per week. This sizes `MED-*` and the sponsorship packages.
9. **Ad sales:** is there an in-house salesperson for direct and studio sponsorships, or will the launch be programmatic-only?
10. **Budget ceilings** for the penetration test, CMP licence, CDN/WAF tier, email and push services, and the P3 data feeds (elections, cricket).
