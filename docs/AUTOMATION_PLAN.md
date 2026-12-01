# True News (truenews.press): Automation Plan

**Status:** Draft v0.1 for review · **Date:** 1 December 2026
**Source:** The *True News: Complete Business Automation Scope* (called **"the scope"** below; its 72 automation areas are cited as **§1–§72**, and its parts as Part A–V). This plan is a companion to [MVP_PLAN.md](MVP_PLAN.md) and uses the same phases (Must-have P1, Should-have P2, Later P3), the same backlog-ID style and the same legend.

> **How to read this plan.** [§2](#2-where-automation-fits-the-mvp-phases) shows where automation fits the launch plan. [§3](#3-automation-levels-and-guardrails) sets how far each kind of action may be automated. [§5](#5-coverage-of-all-72-automation-areas) gives each of the 72 areas a phase. [§6](#6-automation-backlog) turns that into backlog items (`AUT-`) with value, dependencies and effort. Items marked ⚠ are changes to the scope, explained in [§7](#7-recommended-changes-to-the-automation-scope).

---

## 1. Summary

- **Automate distribution before production.** Mechanical and distribution automation (images, SEO, sitemaps, scheduling, social posts, push, newsletters) behaves predictably and carries little risk, so it comes first. AI that writes, translates or checks facts comes after a measured pilot. This swaps Phases 2 and 3 of the scope's own priorities (Part V).
- **P1 adds almost no new build work.** The launch platform already contains the core native automations: scheduled publishing, the image pipeline, sitemaps, cache invalidation, the publish gate, backups and monitoring. P1 adds three governance items: an automation registry, job heartbeats with duplicate prevention, and a compliance calendar.
- **Use n8n as the automation hub, not a custom builder.** Self-hosted n8n arrives in P2, behind zero-trust access. Its CMS service account can create drafts and tasks but cannot publish, approve, spend or delete. Publishing, permissions, authentication and payments stay in the core application, as the scope itself advises.
- **Buy the back office.** Use a hosted CRM, accounting software that handles Bangladesh VAT, and an HR/payroll service, all connected through n8n. A custom CRM and ERP would cost more than the newsroom platform itself.
- **Every automation has an owner, a level and an off switch.** Levels are capped by risk: AI text never above L2, push alerts and original journalism never above L3, and money and people decisions stay with people. An automation moves up a level only on evidence.
- **Staffing:** the P2 automation items add about 14–18 developer-weeks. Add one automation engineer from launch to keep P2 at about 3 months; without one, P2 stretches to about 5 months.
- **Savings are capacity, not salary cuts.** A realistic early figure is about 150 hours a month at launch and about 480 hours a month after P2, against the scope's full-scope example of 1,300 hours. See [§8](#8-effort-staffing-and-savings).

---

## 2. Where automation fits the MVP phases

| Phase | Automation focus | Levels in use | Backlog |
|---|---|---|---|
| **P1 Must-have** (public launch 14 Apr 2027) | Native automations inside the platform: scheduled and embargoed publishing, image processing, SEO metadata, sitemaps, cache invalidation, homepage rules, the publish gate, backups, monitoring, security containment | L4 for mechanical work; L3 for publishing | `AUT-01`–`AUT-03` plus the existing MVP P1 items |
| **P2 Should-have** (launch + 1–3 months, with an automation engineer) | The automation hub and distribution: n8n, source monitoring and leads, press-release intake, routing and reminders, publish-once distribution, quality scans, briefings, a hosted CRM, the AI gateway and the narrow AI pilot | L4 mechanical; L3 distribution and alerts; L2 AI suggestions | `AUT-10`–`AUT-26` |
| **P3 Later** (trigger-based) | AI production (drafting, translation, fact-check assistance), media production, reader lifecycle, finance and HR through bought services, forecasting, specialist AI roles | Same caps; L5 for recommendations only | `AUT-30`–`AUT-48` |

### How the scope's six phases map to this plan

| Scope phase (Part V) | This plan |
|---|---|
| 1. Core newsroom | P1 (native automations) and P2 (routing and assignments) |
| 2. Content production: AI writing, translation, fact-checking, images, graphics | Images in P1; graphics in P2; AI writing, translation and fact-check assistance in P3, after the P2 pilot ⚠ |
| 3. Distribution: SEO, social, newsletters, audio, push | SEO in P1; social, newsletters and push in P2; audio in P3 ⚠ |
| 4. Revenue | Ad delivery through Google Ad Manager in P1; CRM in P2; memberships, billing and payments in P3 |
| 5. Administration | Onboarding, offboarding and compliance reminders in P1–P2; HR, payroll, finance and procurement through bought services in P3 |
| 6. Intelligence | Briefings and reports in P2; forecasting, department-wide KPIs and AI roles in P3 |
| All phases: protection | From day one in P1 |

---

## 3. Automation levels and guardrails

The scope's five levels are adopted: **L1** manual with assistance, **L2** semi-automatic (the system prepares, a person reviews), **L3** approval-based, **L4** fully automatic, **L5** intelligent automation. This plan adds a **maximum level for each type of action**.

| Type of action | Maximum level | Notes |
|---|---|---|
| Mechanical processing: resizing, compression, sitemaps, indexing, cache, backups | L4 | — |
| Structured data feeds: currency, prayer times, later scores and results | L4 | Only with source, timestamp, validation and a fallback |
| Distribution of already-approved content: social posts, newsletter assembly, RSS | L3, then L4 on evidence | Breaking and sensitive stories always L3 |
| Push notifications and breaking alerts | L3 | A person triggers every push after seeing a preview; hourly cap |
| AI-generated text: headlines, summaries, drafts, translations, captions, alt text, social copy | L2 | Always reviewed and edited by a person; labelled where used |
| Publishing original journalism | L3 | Editorial approval; investigative and flagged stories also need senior and legal sign-off |
| Corrections, retractions, unpublishing | L3 | Authorised editors only |
| Security containment: rate limits, blocking, quarantining uploads, DDoS mode | L4 | Suspending staff accounts and rotating credentials stay at L3 |
| Money: invoices, refunds, payroll, ad spend, budget increases | L2 drafts, L3 approval | Executing payments and filing taxes stay manual (L1) |
| People decisions: hiring, discipline, termination, performance ratings | L1 | AI may only summarise documents |
| L5 "intelligent automation" | Recommendations only | It may suggest; it never acts on editorial, financial, HR or spending matters ⚠ |

### Moving an automation up a level

An automation moves up one level only when all of these hold:

1. It has run at its current level for at least 4 weeks (8 weeks for anything that posts publicly).
2. Its success rate is at least 99%, and it has caused no incidents.
3. For L2 outputs, editors materially changed fewer than 10% of them (the threshold is set per workflow).
4. Its off switch has been tested.
5. The workflow owner and the department head sign off, and the change is recorded in the registry (`AUT-01`).

Any incident drops it back one level until it has been reviewed.

### Adjustments to the scope's control table (§70)

| Activity | Scope says | This plan |
|---|---|---|
| Publish approved social media content | Automatic | L3 at first (the social editor approves the queue); L4 for standard posts after 8 clean weeks; breaking and sensitive posts always L3 ⚠ |
| Send breaking news alerts | Approved content and configured rules | Always triggered by a person, with a preview, a frequency cap and an off switch ⚠ |
| Generate invoices | Fully automatic | Drafts until the VAT invoice format and reconciliation are proven, then automatic ⚠ |
| Generate business reports | Fully automatic | Agreed. Reports keep observed data, estimates and forecasts visibly separate. |
| Every other row in §70 | — | Adopted as written |

---

## 4. Architecture: build, buy and connect

The scope's own advice is that publishing permissions, payments, authentication and financial logic stay in the secure core application, and the workflow engine connects and orchestrates. This plan applies that rule to the six systems the scope proposes.

| Scope system | Recommendation | Phase | Why |
|---|---|---|---|
| True News CMS | **Build** it: the MVP platform (Payload CMS + Next.js on PostgreSQL), including its native automations | P1 | Publishing, permissions and the audit trail belong in one secure place |
| True News Automation Hub | Native jobs in the CMS, plus **self-hosted n8n** for cross-system workflows | Native P1; n8n P2 | n8n's editor is already a visual workflow builder, with error workflows and retries |
| True News AI Hub | A **thin internal AI gateway** in front of approved providers: redaction, logging, budgets, per-user access | P2 | One control point for data protection and cost |
| True News CRM | **Buy** a hosted CRM (for example HubSpot or Zoho CRM), connected through n8n | P2 | Mature pipelines and follow-up sequences without custom code |
| True News ERP | **Buy** accounting software that issues Bangladesh VAT invoices (Mushak-6.3) and an HR/payroll service, connected through n8n | Accounting from day one (manual use); integration in P3 | VAT, payroll and labour rules change, and specialist vendors keep up with them |
| True News Intelligence | Looker Studio dashboards and scheduled reports; Metabase on a read-only database replica if needed later | P2–P3 | Fast and cheap, with no custom BI code |

### How the pieces connect

1. The CMS records each content event (published, updated, corrected, unpublished) in an outbox.
2. A signed webhook carries the event to n8n with an idempotency key, so a retry never duplicates a post or alert.
3. n8n calls the other services: social platforms, email, push, CRM, the AI gateway.
4. Anything that changes content goes back into the CMS through a service account that can create drafts, tasks and suggestions, but cannot publish, approve, spend or delete.
5. People approve in the CMS, and publishing stays native.

### Securing the hub

- n8n holds credentials to many systems, which makes it a high-value target. Run it on its own host, behind the same zero-trust access as the CMS, with encrypted credentials and least-privilege API tokens.
- Some n8n governance features (SSO, Git-based environments, log streaming, external secrets) are in its paid editions. Budget for them, or compensate with access control at the network edge, a nightly export of workflows to the company Git repository, and the CMS audit log.
- n8n's licence (the Sustainable Use License) allows internal business use. Check it again if True News ever offers automation services to other companies.
- Confidential tips and unpublished investigations never pass through n8n or external AI services.

---

## 5. Coverage of all 72 automation areas

"—" means nothing from that area in that phase. Backlog IDs refer to [§6](#6-automation-backlog) (`AUT-`) or to the MVP plan.

### Foundation: Lifecycle and automation levels

| § | Area | Must-have (launch) | Should-have (launch + 1–3 months) | Later (trigger-based) |
|---|---|---|---|---|
| 1 | Lifecycle and levels | Five levels with a maximum per type of action; automation registry (`AUT-01`); lifecycle stages 4–5 (verification, publication) native in the CMS | Stages 1–3 and 6: discovery, collection, light AI processing, distribution | Stages 7–10 at full scope: audience management, revenue, intelligence, continuous improvement |

### Part A: News collection and research

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 2 | News discovery | — (the newsroom monitors sources by hand) | Curated monitoring of about 20 sources: PID, key ministries, Bangladesh Bank, BMD weather and cyclone warnings, education boards, licensed agency feeds. RSS where offered, polite change detection where not; a leads inbox (`AUT-13`) | Social trend monitoring through permitted APIs; coverage-gap analysis from RSS, never by scraping competitors' articles ⚠; court notices; licensed sports and market feeds; regional lead detection |
| 3 | Collection and processing | — | Licensed feeds and government releases into drafts (`AGG-01`); press-release email intake with PDF text extraction (`AUT-14`); source URL and time recorded; language detection; duplicate detection; routing to desks; editor alerts; Bangla OCR of scanned notices with human checks (`AUT-15`) | Spreadsheet extraction; extraction of people, organisations and dates; grouping sources by event; detecting stories that need updates; AI drafts from source material (`AUT-30`) |
| 4 | Trend and opportunity detection | — | Search Console and site-search reports, including top and unsuccessful queries | Trending topics, search-interest growth, coverage gaps, AI topic and follow-up suggestions (`AUT-35`) |
| 5 | News event calendar | — | Calendar seeded with national holidays and observances, exam and admission schedules, budget and parliament sessions and major fixtures, creating assignments and reminders automatically (`AUT-16`) | Events detected automatically from monitored sources |

### Part B: AI-powered newsroom

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 6 | Article preparation | — | Pilot (`AI-01` through `AUT-20`): headline, subheadline, summary, key points, SEO metadata and readability suggestions; Bangla and English proofreading suggestions evaluated on real copy | Source-grounded drafts, explainers, timelines, FAQs, long-form structures, article comparison (`AUT-30`) ⚠ |
| 7 | Fact-checking assistance | Rule-based checks in the publish gate: missing attribution, rights, sensitivity flags, embargo (`EWF-03`, `EWF-08`) | A verification checklist per story; quotes matched against studio transcripts | Claim extraction and cross-source comparison, evidence reports, image provenance and manipulation flags, AI-media detection as supporting evidence only (`AUT-32`) |
| 8 | Classification and enrichment | Reading time, language, content type, required location, related articles by tag (`CMS-01`, `CMS-03`) | AI suggestions for category, tags, location, people and organisations (L2) | Urgency and sensitivity scoring, target audience, homepage-placement and topic-collection suggestions (`AUT-33`) |
| 9 | Multilingual workflow | Counterpart linking and hreflang (`LNG-02`, `SEO-05`) | Translation tasks (`EWF-13`); a Bangla–English glossary of names, ministries and terms; a "counterpart may be outdated" flag when the other edition changes; correction-sync reminders | AI translation drafts with translation-editor approval; translated metadata, captions and notifications (`AUT-31`) |

### Part C: Journalist and editorial management

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 10 | Journalist assignment | — | Rule-based routing: district → correspondent, category → desk, breaking → duty editor, translation → translator; deadline reminders and escalation (`AUT-17`) | Routing that considers availability and workload (needs roster data) |
| 11 | Editorial workflow | Stage transitions, mandatory checklists, blocking incomplete stories, returning stories with feedback, legal routing, scheduling, revision and approval history (`EWF-02`–`EWF-08`) | Submission notifications, overdue escalation, processing-time reports (`EWF-11`, `ANL-04`) | Productivity analytics paired with quality data (`ANL-06`) |
| 12 | Publication scheduling | Scheduled and embargoed publishing, expiry, emergency notices, failure alerts, retries without duplicates (`CMS-10`, `PLT-06`, `WEB-10`, `AUT-02`) | Recurring data reports from approved templates (currency, prayer times) | Publication-time suggestions after 3+ months of data, never delaying breaking or public-safety news ⚠ |
| 13 | Updating and correction | Correction notices, preserved versions, public corrections register (`EWF-06`) | Broken source-link detection; correction sync between editions; correction follow-up posts on social media rather than silent edits (`AUT-18`, `AUT-19`) ⚠ | Watching original sources for changes; outdated statistics and deadlines; telling subscribers about significant corrections |

### Part D: Images, graphics, video and audio

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 14 | Image processing | Thumbnails, resizing, cropping, compression, WebP/AVIF, credits preserved, GPS data stripped, cloud storage, publishing blocked without usage rights (`PLT-03`, `CMS-05`, `SEC-05`, `LEG-08`) | Duplicate detection, licence-expiry reminders, watermarking, alt-text suggestions, social image variants, low-bandwidth versions (`MED-06`, `AUT-19`) | Image suggestions from the library; archiving by retention policy |
| 15 | Social news cards | — | Template cards with Bangla-safe rendering: breaking, article, quote, fact-check rating, daily roundup (`SEO-08`) | Election, sports, weather and finance cards fed by data; YouTube thumbnails, covers and stories |
| 16 | Video production assistance | — | Transcripts, subtitles, titles, descriptions and chapters as suggestions (`AI-01`, `MED-05`) | Vertical clips, resizing, branded intros and lower thirds from templates, article-to-script, teleprompter scripts (`AUT-34`) |
| 17 | Audio and podcasts | — | Podcast RSS and distribution, transcripts, descriptions (`MED-04`) | Narrated articles and briefings in clearly disclosed synthetic voices, loudness normalisation, audio-ad insertion (`AUT-34`) |

### Part E: Website and CMS

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 18 | Homepage management | Rule-based blocks with manual pin and override; breaking banner, expiry, emergency layout; latest, category and district blocks; ads by Ad Manager rules (`CMS-06`, `WEB-02`, `WEB-10`, `REV-01`) | Trending and most-read; scheduled festival themes and special-event sections (`WEB-11`, `CMS-15`) | Personalised sections (with reader accounts) |
| 19 | Content quality maintenance | Publish gate blocks stories without image, summary, tags or author (`EWF-03`) | Nightly scan for broken links and images, empty categories, orphaned articles and outdated static pages, creating tasks for owners (`AUT-19`) | Automatic fixes for safe formatting issues |
| 20 | Search and archive | Indexing on publication, updates on correction, removal of retracted content (`LNG-08`, `EWF-07`) | Date archives; unsuccessful-search reports (`WEB-12`, `ANL-05`) | Synonyms and "Banglish" handling; trending searches (`LNG-09`) |

### Part F: SEO and organic traffic

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 21 | SEO automation | Slugs, canonicals, structured data, News, XML and image sitemaps, Open Graph, hreflang, redirects on URL change (`SEO-01`–`SEO-05`, `CMS-11`) | Title and description suggestions, internal-link suggestions, broken links, crawl monitoring, video sitemap, SEO reports (`SEO-09`, `AI-01`) | Keyword analysis |
| 22 | Google News and Discover maintenance | Accurate dates, author and publisher data, News sitemap, image-size checks in the publish gate | Search Console reports, indexing-error alerts, detection of pages losing search traffic | Suggestions for updating older articles |

### Part G: Social media and digital marketing

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 23 | Publish once, distribute everywhere | Website, RSS and sitemaps update on publication | Distribution engine (`AUT-18`): Facebook Page and Telegram through their APIs, other platforms through a scheduling tool, email and push queues, UTM on every link | Instagram, TikTok, YouTube and app distribution as API access is approved |
| 24 | Social media management | Sharing metadata and custom social images (`SEO-02`) | Caption suggestions, UTM, scheduling, duplicate prevention, character and image limits, failed-post retries and alerts, prepared correction posts; posting at L3 first (`AUT-18`) ⚠ | Best-time suggestions, evergreen resharing, consolidated reports |
| 25 | Digital marketing campaigns | — | UTM generator and campaign tracking (`ANL-01`) | Segmentation, landing pages from templates, A/B tests; automatic pausing allowed, automatic budget increases never (`AUT-43`) |
| 26 | Newsletter management | — | Verification, welcome email, rule-based article selection, scheduling, unsubscribes and bounces through the email service (`ENG-02`) | Personalised and district editions, AI subject lines, re-engagement campaigns |
| 27 | Notifications and alerts | — | Push triggered by a person, with topics, frequency caps, quiet hours and duplicate prevention ⚠; staff notifications; BMD weather-warning alerts prepared for editor approval (`ENG-01`, `EWF-11`, `AUT-26`) | Personalised notifications; payment and subscription notices |

### Part H: Readers and customers

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 28 | Reader onboarding | — | — | With reader accounts (`USR-01`, `AUT-36`) |
| 29 | Personalised delivery | — | — | With reader accounts and consent (`USR-02`, `AUT-36`) |
| 30 | Comment moderation | Spam protection on public forms (`SEC-03`) | — | With comments (`ENG-06`, `AUT-37`) |
| 31 | Customer service and AI support | Complaint form with reference number and case log (`LEG-04`) | Automatic acknowledgement, routing by type, deadline reminders and escalation (`AUT-23`) | Chatbot on an approved knowledge base with human escalation; ticketing and satisfaction surveys (`AUT-38`) |
| 32 | Citizen journalism processing | Acknowledgement, malware scan, consent and copyright check, quarantine, routing (`SUB-01`) | Duplicate detection, status tracking, contributor records (`ENG-04`) | Contributor payment requests (with finance automation). Whistleblower material stays outside all automation. |

### Part I: Advertising and sales

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 33 | Advertiser CRM | Enquiry form (`REV-03`) | Hosted CRM: lead creation, acknowledgement with the media kit, owner assignment, follow-up reminders, pipeline report (`AUT-22`) | Lead scoring; proposals, quotations and contracts from templates; commission calculation (`AUT-42`) |
| 34 | Ad booking and activation | Ad Manager handles activation, rotation, targeting, frequency caps, impression tracking and automatic stop (`REV-01`) | Creative-spec and prohibited-ad checklist for manual review | Self-service booking with payment (`REV-08`) |
| 35 | Ad revenue optimisation | Ad Manager reporting, with AdSense backfill as the fallback | Daily revenue summary and under-delivery alerts (`AUT-21`) | Pricing and placement recommendations; header bidding |
| 36 | Sponsored content | Labelling rules (`LEG-11`) | Labels enforced by the content type, exclusion from the News sitemap, scheduling, deliverable tracking (`REV-04`) | Quotations and invoices generated automatically |

### Part J: Subscriptions and memberships

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 37 | Subscription lifecycle | — | — | With memberships (`REV-07`, `AUT-36`) |
| 38 | Customer retention | — | — | With memberships (`AUT-36`) |

### Part K: Finance and accounting

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 39 | Billing and invoicing | Invoices issued from accounting software, outside the platform | Invoice drafts in the accounting software from Ad Manager and direct bookings | Automatic invoices once the VAT format (Mushak-6.3) and reconciliation are proven (`AUT-39`) ⚠ |
| 40 | Payments and reconciliation | — | — | bKash, Nagad, card and gateway reconciliation (`AUT-39`) |
| 41 | Expense management | — | — | Expense claims through accounting or expense software (`AUT-39`) |
| 42 | Financial reporting | — | Cloud and AI cost report (`OPS-06`, `AUT-11`) | Management accounts, forecasts, anomaly alerts (`AUT-39`, `AUT-45`) |
| 43 | Procurement and vendors | Renewal calendar for domain, hosting, SSL and licences (`AUT-03`) | — | Purchase requests, approvals and supplier tracking (`AUT-40`) |

### Part L: HR and journalist administration

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 44 | Recruitment | — | — | Job posting and applicant tracking through an HR service; decisions stay with people (`AUT-41`) |
| 45 | Onboarding | Onboarding checklist with role-based CMS access (`LEG-12`, `EWF-01`) | CMS access granted from SSO groups; training and policy reminders (`AUT-24`) | ID and press-card drafts from HR records |
| 46 | Attendance and workforce | — | — | Rosters and leave through an HR service, with monitoring kept proportionate (`AUT-41`) ⚠ |
| 47 | Payroll and commissions | — | Monthly contributor payment report from bylines, for finance approval (`AUT-25`) | Payroll prepared in payroll software and approved before payment (`AUT-41`) |
| 48 | Journalist performance | Workflow data captured in the audit log | Editorial report paired with quality notes (`ANL-04`) | Full performance analytics; decisions stay with management (`ANL-06`) ⚠ |
| 49 | Compliance and training | Policy acknowledgements at onboarding; contract and press-card expiry dates in the compliance calendar (`AUT-03`) | Training assignments and reminders (`AUT-24`) | Integration with a learning-management system |
| 50 | Offboarding | Same-day access revocation (`LEG-12`) | Deprovisioning checklist started automatically by a change in HR status: sessions, API keys, social admin roles, press cards (`AUT-24`) | Trigger from the HR system; records archiving |

### Part M: Legal, compliance and risk

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 51 | Legal risk screening | Rule-based flags routed to review: sensitivity flags, missing rights, missing sponsored label, embargo (`EWF-08`, `EWF-03`) | Alerts on sensitive terms from the style glossary (`EWF-14`) | AI-assisted risk flagging; flags only, never decisions |
| 52 | Complaints and corrections | Reference numbers, case log, correction notices (`LEG-04`, `EWF-06`) | Acknowledgements, deadlines, escalation, correction sync across platforms (`AUT-23`, `AUT-18`) | Complaint analytics |
| 53 | Corporate compliance | Compliance calendar: registration follow-ups, trade licence renewal, monthly VAT return, domain, SSL, insurance, contracts, policy reviews (`AUT-03`) | — | Audit checklists and tracking of corrective actions |

### Part N: IT, security and infrastructure

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 54 | Website and server monitoring | Uptime, errors, database, storage, jobs, integrations, alerts (`PLT-04`) | Status page, cost alerts (`OPS-06`) | Automatic scaling beyond the managed platform |
| 55 | Cybersecurity | Rate limits, step-up verification, WAF and DDoS rules, upload quarantine, dependency alerts, certificate renewal (`SEC-01`–`SEC-07`) | Suspicious-login and unusual-activity alerts (`SEC-12`) | Automated credential rotation |
| 56 | Backup and recovery | Database, media, configuration and code backups; encryption; off-site copies; failure alerts; restore drills (`OPS-01`–`OPS-04`) | Nightly export of automation workflows to Git (`AUT-10`) | Automatic failover of supported services |
| 57 | Software development | Tests, scans, builds, staging deploys, rollback (`PLT-01`, `QA-01`, `SEC-07`) | Errors turned into tickets automatically; release notes | Detection of performance regressions |

### Part O: Management and business intelligence

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 58 | Executive reporting | Newsroom counters on the CMS home (`ANL-03`) | Morning newsroom briefing; midday and evening management summaries (`AUT-21`) | A consolidated report that includes finance, HR and CRM |
| 59 | Forecasting and recommendations | — | — | After 6–12 months of clean data, with predictions labelled as predictions (`AUT-45`) |
| 60 | KPI monitoring | — | Editorial, SEO and IT targets with alerts (`AUT-21`) | All departments (`AUT-45`) |
| 61 | Internal tasks and communication | — | Tasks created from system events: failures, quality scans, complaints | Meeting transcription with consent, and action tracking (`AUT-47`) |

### Part P: Additional revenue modules

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 62 | E-paper | — | — | With the e-paper module (`AUT-48`) |
| 63 | Jobs portal | — | — | With the jobs module (`AUT-48`) |
| 64 | Events | — | — | With the events module (`AUT-48`) |
| 65 | Classifieds and directory | — | — | With the classifieds module (`AUT-48`) |
| 66 | Live data | — | Currency, gold price and prayer times with source, timestamp, validation and fallback (`WEB-15`) | Cricket, football, elections, markets, fuel and economic indicators (`AUT-44`) |

### Part Q: AI agents

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 67 | AI workforce (20 roles) | — | No autonomous agents. Four narrow assist steps in the pilot (editorial suggestions, transcription, social copy, alt text), all through the AI gateway ⚠ | Specialist roles as constrained workflow steps with narrow tools, never with publish, spend or delete permissions (`AUT-46`) |

### Part R: Automation management

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 68 | Automation builder | Native job settings in the CMS | n8n as the visual builder for cross-system workflows (`AUT-10`) ⚠ | — |
| 69 | Monitoring and failure management | Job heartbeats, retries without duplicates, alerts (`AUT-02`) | n8n error workflows, global emergency stop, spending caps, credential-expiry alerts (`AUT-10`, `AUT-11`) | Fallbacks to alternative providers |
| 70 | Rules and permissions | Control table adopted with the adjustments in §3 (`AUT-01`) ⚠ | — | — |

### Part S: Technology architecture

| § | Area | Must-have | Should-have | Later |
|---|---|---|---|---|
| 71 | Technology stack | PostgreSQL job queue, S3-compatible storage, CDN/WAF, monitoring (the MVP baseline) | n8n; the AI gateway; speech-to-text and text-to-speech tested on Bangla; HTML-based card rendering; email and push services; a hosted CRM; Looker Studio | Redis queues, OpenSearch, Grafana/Prometheus, accounting and HR integrations, FFmpeg pipelines |
| 72 | System architecture | The core application owns publishing, permissions and authentication | The hub is connected through outbox events and a restricted service account (`AUT-12`) | The six-system set completed with a bought CRM and ERP ⚠ |

---

## 6. Automation backlog

### 6.1 Must-have (P1): governance only

| ID | Feature and "done" definition | Scope § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| AUT-01 | **Automation registry and levels policy.** Every automation, including native ones (scheduled publishing, image processing, sitemaps, backups), is recorded with the fields in [§10](#10-automation-kpis-and-the-workflow-registry): ID, owner, trigger, level, approval, status, off switch and more. The adjusted control table in §3 is adopted as policy. | 1, 70 | H · X, E | — | XS (ops) |
| AUT-02 | **Job heartbeats and duplicate prevention.** Every scheduled or background job reports a heartbeat, and a missed run alerts on-call within 15 minutes. Every action that publishes, posts or notifies carries an idempotency key, so a retry never creates a duplicate article, post or alert. | 12, 69 | H · X | PLT-04, PLT-06 | S |
| AUT-03 | **Compliance and renewal calendar** with named owners and automatic reminders: registration follow-ups, trade licence renewal, monthly VAT return, domain, SSL, hosting, insurance, contracts, press cards and policy reviews. Dates come from counsel and the accountant. | 43, 49, 53 | M · X | LEG-01, LEG-02, LEG-12 | XS (ops) |

### 6.2 Should-have (P2): launch + 1–3 months, with an automation engineer

| ID | Feature and "done" definition | Scope § | Value | Depends on | Effort |
|---|---|---|---|---|---|
| AUT-10 | **Automation hub (n8n), secured.** Self-hosted on its own host behind zero-trust access; encrypted credentials; least-privilege tokens; a CMS service account that can create drafts, tasks and suggestions but cannot publish, approve, spend or delete; an error workflow that alerts on-call; nightly export of workflows to the company Git repository | 68, 69, 71, 72 | H · E, X | SEC-02, AUT-01 | M |
| AUT-11 | **Global emergency stop and budgets.** One switch pauses every outbound automation (social, push, email, CRM sequences). Per-workflow and monthly spending caps for AI and paid APIs, with alerts at 50%, 80% and 100%. Execution limits. | 69 | H · X | AUT-10 | S |
| AUT-12 | **CMS event outbox:** published, updated, corrected and unpublished events sent as signed webhooks with idempotency keys, built on the "content changed" event from `PLT-02` and `PLT-06` | 27, 72 | H · E | PLT-06, AUT-02 | S |
| AUT-13 | **Source monitoring and leads inbox.** About 20 curated sources at first: PID, key ministries, Bangladesh Bank, BMD warnings, education boards, licensed agencies. RSS where offered; polite, rate-limited change detection where not. Source URL and time recorded, duplicates merged, leads routed to desks. **Leads never publish automatically.** Extends `AGG-01`. | 2, 3 | H · A, E | AUT-10, AGG-01 | M |
| AUT-14 | **Press-release email intake:** a dedicated address; automatic acknowledgement; text extracted from digital PDFs and attached to a lead; spam and malware filtering; routing to the right desk | 3 | M · E | AUT-13 | S |
| AUT-15 | **Bangla OCR assist for scanned notices:** OCR text shown beside the original scan; every name, number and date checked by a person before use. OCR quality is tested on real notices first. | 3 | M · E | AUT-13, AUT-20 | S |
| AUT-16 | **Newsroom event calendar** seeded with national holidays and observances, exam and admission schedules, budget and parliament sessions and major fixtures. It creates assignments and reminders a set number of days ahead. | 5 | M · E, A | EWF-10 | S |
| AUT-17 | **Routing and escalation rules:** district → correspondent, category → desk, breaking → duty editor, translation → translator; deadline reminders; overdue escalation to the senior editor | 10, 11 | M · E | EWF-10, EWF-11, LEG-12 | S |
| AUT-18 | **Distribution engine.** On publication it prepares channel-specific posts with UTM links. It posts to the Facebook Page and Telegram through their APIs and to other platforms through a scheduling tool. WhatsApp Channel posts stay manual unless an official posting API becomes available. It queues newsletter items and push candidates, prevents duplicates, retries failures with alerts, and prepares correction follow-up posts. Runs at L3, with the social editor approving the queue; standard posts may move to L4 after 8 clean weeks. | 13, 23, 24, 27 | H · A, E | AUT-12, ENG-01–03, SEO-08 | M |
| AUT-19 | **Nightly quality scan:** broken links and images, missing alt text, empty categories, orphaned articles, outdated static pages and expiring image licences become tasks for their owners. Only safe formatting fixes are automatic. | 13, 14, 19 | M · T, A | SEO-09, LEG-08 | S |
| AUT-20 | **AI gateway.** Every AI call goes through one internal service: approved providers only (no training on True News data, limited retention); personal data redacted; prompts and outputs logged with restricted access; per-user access and cost caps. Confidential tips and unpublished investigations are blocked. Serves the `AI-01` pilot. | 25, 67, 71 | H · X, E | AUT-11, LEG-03 | M |
| AUT-21 | **Briefings and summaries:** a 6 AM newsroom briefing (overnight leads, today's calendar, pending approvals, failed automations) and midday and 10 PM management summaries (traffic, publishing, Ad Manager revenue, incidents), with editorial, SEO and IT targets flagged. Observed figures are kept separate from estimates. | 35, 58, 60 | M · E | ANL-04, AUT-13 | S |
| AUT-22 | **Advertiser CRM (hosted):** website enquiries become leads; acknowledgement with the media kit; owner assignment; follow-up reminders; pipeline report | 33 | M · R | REV-03, AUT-10 | S |
| AUT-23 | **Complaint and support routing:** acknowledgement with a reference number; routing by type (correction → editorial, copyright → legal, advertising → CRM); response-deadline reminders and escalation | 31, 52 | M · T, X | LEG-04, AUT-10 | S |
| AUT-24 | **Staff lifecycle automation:** CMS roles granted from SSO groups; a change in HR status starts a same-day deprovisioning checklist (sessions, API keys, social admin roles, press cards); training and policy-acknowledgement reminders | 45, 49, 50 | H · X | SEC-01, LEG-12, LEG-13 | S |
| AUT-25 | **Contributor payment report:** a monthly list of published items per correspondent and freelancer, taken from bylines, for finance to approve and pay. Payment itself stays manual. | 47 | M · E | CMS-04 | XS |
| AUT-26 | **Weather and cyclone warning alerts:** BMD warnings detected by monitoring become a prepared alert and a live-blog template; an editor approves before any push | 27, 66 | H · A, T | AUT-13, ENG-01, CMS-12 | S |

### 6.3 Later (P3): trigger-based

| ID | Feature | Scope § | Value | Depends on | Effort | Start when… |
|---|---|---|---|---|---|---|
| AUT-30 | AI drafts from source material: grounded only in official, licensed or True News material; every claim linked to a source; quotes checked against transcripts; labelled; never published without editorial approval | 6 | M · E | AUT-20, AI-01 | L | The pilot shows high acceptance and no fabricated-claim incidents for 8 weeks |
| AUT-31 | AI translation drafts using the Bangla–English glossary; translated metadata, captions and notifications; translation-editor approval | 9 | H · E, A | EWF-13, AUT-20 | M | Pilot quality targets are met (delivered as part of `AI-02`) |
| AUT-32 | Fact-check assistance: claim extraction, cross-source comparison, checklists and evidence reports, image provenance and manipulation flags, AI-media detection as supporting evidence only | 7 | M · T | FCK-03, AUT-20 | L | The fact-check desk has a steady weekly output |
| AUT-33 | Enrichment and recommendations: extraction of people and organisations, urgency and sensitivity scores, homepage and publication-time suggestions | 8, 12, 18 | M · E | AUT-20, ANL-05 | M | 3+ months of performance data |
| AUT-34 | Video and audio production: vertical clips, resizing, branded intros and lower thirds from templates, article-to-script, narrated briefings in disclosed synthetic voices, loudness normalisation, audio-ad insertion | 16, 17 | M · A, R | MED-04, AUT-20 | L | Studio output and video revenue justify it |
| AUT-35 | Trend and opportunity detection through permitted APIs: search and social trends, coverage gaps, follow-up and explainer suggestions | 4 | M · A | AUT-13, ANL-05 | M | API access and budget are agreed |
| AUT-36 | Reader lifecycle: onboarding, personalisation, re-engagement, subscription lifecycle and retention | 28, 29, 37, 38 | M · A, R | USR-01, REV-07 | L | Reader accounts and memberships exist |
| AUT-37 | Comment moderation automation | 30 | L · X | ENG-06 | M | Comments exist |
| AUT-38 | Support chatbot on an approved knowledge base with human escalation; ticketing and satisfaction surveys | 31 | M · E | AUT-23, AUT-20 | M | Support volume justifies it |
| AUT-39 | Finance automation through accounting software: VAT invoices (Mushak-6.3), payment-gateway reconciliation (bKash, Nagad, cards), expense claims, management accounts. Transfers, refunds and tax filings stay approval-based. | 39, 40, 41, 42 | M · R, X | REV-07, AUT-10 | L | Membership payments or direct ad volume make manual work costly |
| AUT-40 | Procurement and vendor workflows | 43 | L · E | AUT-39 | M | Purchase volume justifies it |
| AUT-41 | HR and payroll through an HR service: job posting and applicant tracking, rosters, leave, payroll preparation. Hiring, discipline and pay decisions stay with people. | 44, 46, 47 | M · E | AUT-24 | L | Staff and correspondent numbers outgrow spreadsheets |
| AUT-42 | Ad sales automation: proposals, quotations and contracts from templates, lead scoring, commission calculation | 33, 34, 35 | M · R | AUT-22 | M | A sales team of 2 or more |
| AUT-43 | Marketing automation: segmentation, landing pages from templates, A/B tests, automatic pausing (never automatic budget increases) | 25 | M · A | ANL-06 | M | A paid marketing budget exists |
| AUT-44 | Live data feeds with source, timestamp, validation and fallback: cricket, football, elections, markets, fuel, economic indicators | 66 | H (event) · A | DAT-01–03 | M per feed | The same triggers as the data products |
| AUT-45 | Forecasting and department-wide KPIs: traffic, revenue, cash flow, capacity, with predictions labelled as such | 59, 60 | M · E | AUT-21 | M | 6–12 months of clean data |
| AUT-46 | Specialist AI roles (Scout, Research, Writer, Fact-check, Translator and others) as constrained workflow steps with narrow tools, never with publish, spend or delete permissions | 67 | M · E | AUT-30–32 | L | Individual AI steps are proven in production |
| AUT-47 | Meeting transcription with consent, and action tracking | 61 | L · E | AUT-20 | S | Requested by management |
| AUT-48 | Automations for the expansion modules: e-paper, jobs, events, classifieds | 62, 63, 64, 65 | Varies | BIZ-01 | Varies | Each module launches |

---

## 7. Recommended changes to the automation scope

| # | Scope item | Recommendation | Reason |
|---|---|---|---|
| 1 | A custom drag-and-drop automation builder in the admin panel (§68) | Use n8n's editor for cross-system workflows; the CMS offers rule settings for its native automations | A general workflow builder is a product in its own right |
| 2 | Six interconnected custom systems (§72 and the final recommendation) | Build the CMS and a thin AI gateway; use n8n, a hosted CRM, accounting software and an HR service | A small team cannot build and maintain a CRM and an ERP, and Bangladeshi VAT and payroll rules change |
| 3 | Content production before distribution (Part V) | Distribution first; AI production after a measured pilot | Distribution is predictable and low-risk; AI text needs evidence of quality first |
| 4 | Publishing approved social posts automatically (§70) | L3 at first; L4 for standard posts after 8 clean weeks; breaking and sensitive posts always L3 | One wrong automated post can damage the brand within minutes |
| 5 | Breaking alerts sent by configured rules (§70) | Every push triggered by a person, with a preview and a frequency cap | A push notification cannot be recalled |
| 6 | Fully automatic invoices (§70) | Drafts until the VAT format and reconciliation are proven | Wrong VAT invoices create a tax liability |
| 7 | Competitor and social monitoring (§2) | RSS and permitted APIs only; no scraping or rewriting of other publishers' articles | Copyright and platform terms, and the scope's own licensing rule |
| 8 | AI news drafting in Phase 2 (§6, Part V) | P3, after the pilot; drafts only from official, licensed or True News material | Fabricated facts under the True News name are the biggest automation risk |
| 9 | Updating already-published social posts (§13) | Post a visible correction follow-up instead of silently editing | Silent edits hide errors from readers who saw the original |
| 10 | Publication-time recommendations (§12) | After 3+ months of data; never for breaking or public-safety news | Holding urgent news back for traffic harms readers |
| 11 | Attendance tracking and performance monitoring (§46, §48) | Only what is needed, disclosed to staff and consistent with the Bangladesh Labour Act 2006; no screen or keystroke monitoring | Staff trust and legal exposure |
| 12 | 20 specialist AI agents (§67) | Four narrow assist steps in P2; agent roles later, as constrained workflow steps | Autonomy multiplies risk faster than it saves time |
| 13 | L5 intelligent automation that adapts on its own (levels table) | Recommendations only; never acting on editorial, financial, HR or spending matters | Accountability must stay with named people |
| 14 | Savings calculator figures (Part U) | Measure time before and after each automation, and count review time and build cost | See [§8](#8-effort-staffing-and-savings) |
| 15 | Synthetic narration (§17) | Disclosed synthetic voices only; never clone a journalist's or public figure's voice without written consent | Impersonation and trust; the scope also warns about this |

---

## 8. Effort, staffing and savings

### Effort

| Phase | Automation effort | Effect on the MVP plan |
|---|---|---|
| P1 | About 1 developer-week (`AUT-02`) plus operational work | Fits inside the existing P1 estimate |
| P2 | About 14–18 developer-weeks (`AUT-10`–`AUT-26`) | P2 grows from about 25–30 to about 40–45 developer-weeks |
| P3 | Sized per item when its trigger fires | Several items take 1–3 months each |

**Recommendation:** hire or assign one **automation engineer** from launch to own n8n, the integrations, the AI gateway and the registry. With that person P2 stays at about 3 months; without them it stretches to about 5 months.

**Running costs to budget for**, each capped in `AUT-11`: n8n hosting (plus a paid edition if its SSO and Git features are wanted), AI API usage, OCR and speech services, the email service, the push provider, CRM seats and a social scheduling tool.

### Savings, realistically

These use the same assumptions as the scope's calculator: ৳150 per employee-hour, 176 working hours per full-time month, 30 operating days.

| Scenario | Articles per day | Minutes saved per article (after review) | Other hours saved per day | Hours saved per month | Full-time equivalents | Gross value per month | Running cost (assumed) | Net value per month |
|---|---|---|---|---|---|---|---|---|
| Launch (P1 native automation) | 40 | 6 | 1 | 150 | 0.9 | ৳22,500 | Included in hosting | ৳22,500 |
| End of P2 | 60 | 12 | 4 | 480 | 2.7 | ৳72,000 | ৳15,000 | ৳57,000 |
| The scope's full-scope example | 100 | 20 | 10 | 1,300 | 7.4 | ৳195,000 | ৳25,000 | ৳170,000 |

- The value is **released capacity**: faster publishing, fewer errors, more staff time on reporting. It is not guaranteed salary savings.
- **Measure the minutes saved, don't assume them.** Time a sample of stories before and after each automation, and count the review time that AI suggestions add.
- **Payback = build cost ÷ net monthly value.** For example, if a developer-week costs ৳30,000 (an assumption; replace it with real figures), 16 developer-weeks of P2 automation cost about ৳480,000 and pay back in about 8 months at the end-of-P2 scenario.
- Early value comes mostly from **speed and accuracy**: alerts within minutes, no missed scheduled stories, no duplicate posts, consistent SEO.

---

## 9. Automation risks

Likelihood (L) and impact (I) are rated H/M/L.

| # | Risk | L | I | Mitigation | Owner |
|---|---|---|---|---|---|
| 1 | **Automated error at scale:** a wrong push alert or social post reaches hundreds of thousands of people in seconds | M | H | Every push triggered by a person with a preview; social posting at L3 first; frequency caps; global emergency stop (`AUT-11`) | Editor-in-Chief |
| 2 | **AI fabrication published:** invented facts, quotes or translations | M | H | AI capped at L2; source grounding; quotes matched against transcripts; labelling; no AI drafting before P3 | Editor-in-Chief |
| 3 | **Copyright breach** through automated import or rewriting of other publishers' work | M | H | Drafts only from licensed, official or True News material; no rewriting of competitors' articles; attribution recorded | Counsel |
| 4 | **Hub compromise:** n8n holds credentials to many systems | M | H | Separate host, zero-trust access, encrypted credentials, least-privilege tokens, a CMS service account that cannot publish, credential-expiry alerts | Tech lead |
| 5 | **Silent failure:** a job stops and nobody notices | M | H | Heartbeats (`AUT-02`), error workflows, automation health in the morning briefing | Automation engineer |
| 6 | **Cost runaway** from loops or AI usage | M | M | Per-workflow and monthly caps, execution limits, alerts at 50/80/100% (`AUT-11`) | Tech lead |
| 7 | **Platform API limits or price changes** (Meta, X, TikTok, YouTube) | H | M | Start with the Facebook Page and Telegram; a scheduling tool or manual posting as fallback; a fallback listed for each workflow in the registry | Social media manager |
| 8 | **Personal data or confidential material sent to AI providers** | M | H | AI gateway with redaction and provider terms (no training, limited retention); tips and investigations excluded | Counsel + tech lead |
| 9 | **Weak Bangla quality** in OCR, speech-to-text, text-to-speech and translation | H | M | Test each service on real Bangla samples before use; people check names, numbers and dates | Copy chief |
| 10 | **Duplicate actions:** double posts, double alerts, double charges | M | M | Idempotency keys everywhere (`AUT-02`, `AUT-12`) | Automation engineer |
| 11 | **Staff distrust or over-reliance:** automation seen as surveillance or as a substitute for judgement | M | M | "Automate repetitive work, not accountability"; monitoring limited to legitimate purposes and consistent with the Bangladesh Labour Act 2006; staff help choose what to automate | Managing Director |
| 12 | **Building too much:** a custom CRM, ERP and workflow builder consume the team | H | H | Buy the back office, use n8n's editor, and keep custom building to the CMS and the AI gateway (§4) | Product owner |

---

## 10. Automation KPIs and the workflow registry

### KPIs

| KPI | Target |
|---|---|
| Success rate of L3–L4 workflows | ≥ 99% |
| Time to detect a failed or missed job | ≤ 15 minutes |
| Incidents caused by automation (wrong post, wrong alert, duplicate) | 0, and each one reviewed |
| AI suggestion acceptance rate (used with minor or no edits) | Tracked per workflow; used to decide level changes |
| Editor override rate on automatic placements and posts | Tracked; must stay under 10% for an automation to remain at L4 |
| Automation and AI cost per published article | Tracked monthly against the cap |
| Hours released per month (measured, not estimated) | Reported quarterly against §8 |

### Registry fields

The scope's 25 workflow properties are adopted, plus the automation **level**, which this plan adds. A thumbnail job does not need all 25, so the requirements scale with risk:

| Applies to | Required fields |
|---|---|
| Every automation, from P1 | Automation ID, name, department, owner, trigger, approval, status, manual override (off switch), notification, audit log, and level |
| Anything that posts, notifies, spends or changes records | Also: conditions, input, processing, output, integration, frequency, permissions, cost limit, execution limit, retry rules, fallback, duplicate prevention, version history |
| Before moving up a level | Also: acceptance criteria and recorded performance (time, cost, success rate) |

---

## 11. A day at True News, phase by phase

The scope's example day (Part T), showing when each part becomes available. The times can be changed.

| Time | What runs | Available from |
|---|---|---|
| Overnight | Backups and security checks (P1); source monitoring, press-release intake and emerging-lead alerts (P2) | P1 / P2 |
| 6:00 AM | Newsroom briefing: overnight leads, today's calendar, pending approvals, failed automations, weather and results summary | P2 |
| 8:00 AM | Assignments and reminders from the event calendar and routing rules | P2 |
| Through the day | Metadata, sitemaps, images and homepage rules (P1); distribution queue, alerts and quality checks (P2) | P1 / P2 |
| 12:00 PM | Midday summary: traffic, publishing, ad revenue, open tasks | P2 |
| 3:00 PM | Advertiser follow-up reminders from the CRM; campaign reports from Ad Manager | P2 |
| 6:00 PM | Evening roundup and newsletter draft (P2); audio briefing (P3) | P2 / P3 |
| 10:00 PM | Management summary: editorial, audience, ad revenue, automation health. Finance and HR figures join in P3. | P2 / P3 |
| 11:30 PM | Backups and review of failed workflows (P1–P2); payment reconciliation (P3) | P1–P3 |

---

## 12. Open questions

1. **Automation engineer:** can True News hire or assign one from launch?
2. **Sources:** which 20 or so sources should monitoring start with, and which are licensed (agencies) as opposed to public notices?
3. **Social API access:** can the Facebook Page and Telegram channel be connected now, and who approves the posting queue?
4. **Accounting software:** which package is in use, and does it issue VAT invoices in the required format?
5. **Running-cost ceiling:** what is the monthly limit for automation costs (AI, speech and OCR, n8n edition, CRM, email, push)?
6. **AI providers:** which providers does counsel accept, given their data-retention terms?
7. **Registry owner:** who owns the automation registry, the tech lead or an operations manager?
