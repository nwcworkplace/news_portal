import { articles as siteArticles, authors as siteAuthors, divisions } from "@/lib/data";
import { stories } from "@/lib/admin-data";
import { L, LR, area, bool, color, date, dt, email, multi, num, rel, res, rows, sel, tags, text, url } from "./registry";

const STATUSES = ["Assigned", "Draft", "Submitted", "Under review", "Fact checking", "Legal review", "Revision required", "Rejected", "Approved", "Embargoed", "Scheduled", "Published", "Updated", "Corrected", "Unpublished", "Retracted", "Archived"];
const TYPES = ["news", "photo", "feature", "investigative", "explainer", "opinion", "editorial", "interview", "factcheck", "video", "obituary", "sponsored"];
const SECTIONS = ["national", "politics", "economy", "international", "country", "sports", "entertainment", "education", "health", "technology", "environment", "probash", "opinion", "fact-check", "law-crime"];
export const ARTICLE_VIA = ["Staff", "AI Writer", "Autopilot", "Reporter inbox", "Pull news", "Translation"];
export const PLACEMENTS = ["None", "Lead", "Top 1", "Top 2", "Top 3", "Top 4", "Top 5", "Top 6", "Top 7", "Top 8", "Top 9", "Top 10"];
const ARTICLE_SECTIONS = SECTIONS.filter((s) => s !== "law-crime");
const SEED_PLACE: Record<number, string> = { 100101: "Lead", 100103: "Top 1", 100107: "Top 2", 100102: "Top 3", 100105: "Top 4", 200101: "Lead", 200103: "Top 1", 200102: "Top 2" };
const FLAGS = ["Minors", "Sexual-violence victim", "Court matter", "Communal/religious", "National security", "Unverified viral claim", "Election", "Death or disaster", "Health claim"];
const DESKS = ["National", "Politics", "Economy", "Bangladesh", "International", "Sports", "Education", "Fact Check", "Studio", "English desk", "Investigations"];

const articleSeed = [
  ...siteArticles.map((a) => ({
    id: `art-${a.id}`, title: a.title, edition: a.lang, section: a.section, type: a.type, author: siteAuthors.find((x) => x.slug === a.author)?.name[a.lang] ?? a.author,
    district: a.district ?? "", status: a.correction ? "Corrected" : "Published", priority: a.breaking ? "Breaking" : "Normal", flags: [], publishAt: a.published,
    placement: SEED_PLACE[a.id] ?? "None", shoulder: a.shoulder ?? "", latest: true, scroll: !!a.breaking, createdBy: "Desk Editor (sample)", updatedBy: "", pushCount: a.breaking ? 1 : 0,
    summary: a.summary, body: a.body.join("\n\n"), kicker: a.shoulder ?? "", tags: a.tags, seoTitle: a.title, aiAssisted: Boolean(a.aiAssisted), views: 1000 + (a.id % 97) * 311,
  })),
  ...stories.filter((s) => !siteArticles.some((a) => a.id === s.id)).map((s) => ({
    id: `art-${s.id}`, title: s.title, edition: s.edition, section: "national", type: s.flags.includes("Investigative") ? "investigative" : "news", author: s.author, district: "",
    status: s.status, priority: "Normal", flags: s.flags.filter((f) => FLAGS.some((g) => g.toLowerCase().startsWith(f.toLowerCase().slice(0, 5)))), publishAt: "", summary: "", seoTitle: "", aiAssisted: false, views: 0,
  })),
];

const cats: [string, string, string][] = [
  ["national", "জাতীয়", "National"], ["politics", "রাজনীতি", "Politics"], ["international", "আন্তর্জাতিক", "International"], ["country", "সারাদেশ", "Local News"],
  ["economy", "অর্থনীতি", "Economy"], ["business", "বাণিজ্য", "Business"], ["sports", "খেলা", "Sports"], ["entertainment", "বিনোদন", "Entertainment"],
  ["education", "শিক্ষা", "Education"], ["health", "স্বাস্থ্য", "Health"], ["technology", "প্রযুক্তি", "Technology"], ["law-crime", "আইন-আদালত", "Law & Crime"],
  ["environment", "পরিবেশ", "Environment"], ["religion", "ধর্ম", "Religion"], ["travel", "ভ্রমণ", "Travel"], ["lifestyle", "জীবনযাপন", "Lifestyle"],
  ["interviews", "সাক্ষাৎকার", "Interviews"], ["opinion", "মতামত", "Opinion"], ["fact-check", "ফ্যাক্ট চেক", "Fact Check"], ["editorial", "সম্পাদকীয়", "Editorial"],
  ["real-estate", "আবাসন", "Real Estate"], ["automobile", "অটোমোবাইল", "Automobile"], ["science", "বিজ্ঞান", "Science"], ["jobs", "চাকরি", "Jobs"],
  ["photography", "আলোকচিত্র", "Photography"], ["video", "ভিডিও সংবাদ", "Video News"], ["literature", "সাহিত্য", "Literature"], ["probash", "প্রবাস", "Diaspora"],
];
const palette = ["#2563EB", "#DC2626", "#059669", "#7C3AED", "#D97706", "#0891B2", "#DB2777", "#4B5563"];

const locationSeed = [
  ...divisions.map((dv) => ({ id: `loc-${dv.slug}`, name_bn: dv.name.bn, name_en: dv.name.en, type: "Division", parent: "Bangladesh", correspondent: "", stories: dv.districts.length * 3 })),
  ...divisions.flatMap((dv) => dv.districts.map((ds, i) => ({ id: `loc-d-${ds.slug}`, name_bn: ds.name.bn, name_en: ds.name.en, type: "District", parent: dv.name.en, correspondent: i % 3 === 2 ? "" : `District Correspondent, ${ds.name.en}`, stories: (ds.slug.length * 7) % 40 }))),
  { id: "loc-u-sreemangal", name_bn: "শ্রীমঙ্গল", name_en: "Sreemangal", type: "Upazila", parent: "Moulvibazar", correspondent: "Upazila contributor (sample)", stories: 6 },
  { id: "loc-u-kalapara", name_bn: "কলাপাড়া", name_en: "Kalapara", type: "Upazila", parent: "Patuakhali", correspondent: "", stories: 4 },
];

const pageTitles: [string, string][] = [
  ["About Us", "Corporate"], ["Contact Us", "Corporate"], ["Our Team", "Corporate"], ["Editor's Information", "Corporate"], ["Ownership Information", "Corporate"],
  ["Publisher Information", "Corporate"], ["Career Opportunities", "Corporate"], ["Advertise With Us", "Corporate"], ["Media Kit", "Corporate"], ["Partner With Us", "Corporate"],
  ["Press Releases", "Corporate"], ["Become a Journalist", "Corporate"], ["Become a Correspondent", "Corporate"], ["Support Centre", "Corporate"], ["FAQ", "Corporate"],
  ["Editorial Policy", "Editorial & policy"], ["Code of Ethics", "Editorial & policy"], ["Fact-Checking Policy", "Editorial & policy"], ["Correction Policy", "Editorial & policy"],
  ["AI Usage Policy", "Editorial & policy"], ["Privacy Policy", "Editorial & policy"], ["Cookie Policy", "Editorial & policy"], ["Terms and Conditions", "Editorial & policy"],
  ["Copyright Policy", "Editorial & policy"], ["Comment Policy", "Editorial & policy"], ["Community Guidelines", "Editorial & policy"], ["Complaints Procedure", "Editorial & policy"],
  ["Right of Reply Policy", "Editorial & policy"], ["Accessibility Statement", "Editorial & policy"], ["Subscription and Refund Policy", "Editorial & policy"],
];

export const newsroomResources = [
  res({
    key: "articles", label: "Articles", singular: "Article", group: "Newsroom", icon: "Newspaper", phase: "P1", ids: "CMS-01 · EWF-02 · §3 §20 §21",
    description: "Every story in both editions with its workflow status. Open a story to edit it in the full editor.",
    title: "title", status: "status",
    fields: [text("title", "Headline", LR), sel("edition", "Edition", ["bn", "en"], L), sel("section", "Category", SECTIONS, L), sel("type", "Content type", TYPES), text("author", "Byline", L),
      text("district", "District"), sel("status", "Status", STATUSES, L), sel("priority", "Priority", ["Normal", "Developing", "Breaking"], L), sel("via", "Came from", ARTICLE_VIA), sel("placement", "Home placement", PLACEMENTS, L), sel("categoryPlacement", "Category page placement", PLACEMENTS), multi("categories", "Also in categories", ARTICLE_SECTIONS), text("division", "Division"), text("upazila", "Upazila"),
      text("shoulder", "Shoulder"), text("hanger", "Hanger"), tags("reporters", "Reporters / authors"), text("sourceLine", "Source line"),
      bool("featured", "Featured"), bool("editorsPick", "Editor's pick"), bool("pinned", "Pinned"), bool("scroll", "In the ticker"), bool("latest", "In latest news"), bool("liveStory", "Live update story"),
      text("photocardCaption", "Photocard caption"), rel("sponsor", "Photocard sponsor", "card-sponsors"), rel("incident", "Incident", "incidents"), multi("flags", "Sensitivity flags", FLAGS),
      dt("publishAt", "Publish at"), text("kicker", "Kicker"), area("summary", "Standfirst / summary"), area("body", "Body (one paragraph per line)"), area("bodyHtml", "Body (formatted)"), tags("metaKeywords", "Meta keywords"), text("createdBy", "Created by"), text("updatedBy", "Updated by"), num("pushCount", "Push alerts sent"), text("lockedBy", "Being edited by"), dt("lockedAt", "Editing since"), tags("tags", "Tags"),
      text("seoTitle", "SEO title"), text("metaDescription", "Meta description"), text("slug", "URL slug"), text("imageRef", "Featured image"), text("imageAlt", "Image alt text"), text("imageCredit", "Image credit"), text("audioRef", "Audio version"), text("videoRef", "Video"),
      area("sources", "Sources (one per line)"), bool("aiAssisted", "AI-assisted", L), text("origin", "Origin"), num("views", "Views", L)],
    actions: [
      { label: "Submit for review", set: { status: "Submitted" }, when: ["Draft", "Revision required"] },
      { label: "Approve", set: { status: "Approved" }, when: ["Submitted", "Under review", "Fact checking", "Legal review"] },
      { label: "Publish", set: { status: "Published" }, when: ["Approved", "Scheduled", "Embargoed"], tone: "primary" },
      { label: "Unpublish", set: { status: "Unpublished" }, when: ["Published", "Updated", "Corrected"], tone: "danger" },
      { label: "Retract", set: { status: "Retracted" }, when: ["Published", "Updated", "Corrected"], tone: "danger" },
    ],
    seed: articleSeed,
  }),
  res({
    key: "assignments", label: "Assignments", singular: "Assignment", group: "Newsroom", icon: "ListChecks", phase: "P2", ids: "EWF-10 · AUT-17 · §19 §22",
    description: "Story assignments with deadlines. Routing rules assign district stories to district correspondents automatically.",
    title: "story", status: "status",
    fields: [text("story", "Story", LR), text("assignee", "Assigned to", L), sel("desk", "Desk", DESKS, L), dt("due", "Due", L), sel("priority", "Priority", ["Low", "Normal", "High", "Urgent"], L),
      sel("status", "Status", ["Assigned", "In progress", "Filed", "Overdue", "Escalated", "Done"], L), text("rule", "Assigned by"), area("instructions", "Editorial instructions")],
    actions: [{ label: "Mark filed", set: { status: "Filed" }, when: ["Assigned", "In progress", "Overdue", "Escalated"] }, { label: "Escalate", set: { status: "Escalated" }, when: ["Overdue", "Assigned", "In progress"], tone: "danger" }],
    seed: rows(["story", "assignee", "desk", "due", "priority", "status", "rule", "instructions"], [
      ["ঘূর্ণিঝড়: আশ্রয়কেন্দ্রের সরেজমিন", "District Correspondent, Bhola", "Bangladesh", "2026-12-01T14:00", "Urgent", "In progress", "District → correspondent (AUT-17)", "Photos of shelters, quotes from two families, verify numbers with the control room."],
      ["Cyclone signals explainer (EN)", "English desk", "English desk", "2026-12-01T13:00", "High", "Assigned", "Translation → translator", "Use the BMD signal table; keep it under 600 words."],
      ["বাজেট অধিবেশন প্রস্তুতি", "Nadia Hasan", "Economy", "2026-12-02T12:00", "Normal", "Assigned", "Event calendar (AUT-16)", ""],
      ["ভর্তি আবেদন: সাধারণ প্রশ্ন", "Sumaiya Akter", "Education", "2026-11-30T18:00", "High", "Overdue", "Manual", "FAQ format, 10 questions."],
      ["Tea garden wages follow-up", "District Correspondent, Moulvibazar", "Bangladesh", "2026-12-03T17:00", "Normal", "Assigned", "Follow-up reminder", ""],
    ]),
  }),
  res({
    key: "pitches", label: "Story pitches", singular: "Pitch", group: "Newsroom", icon: "NotebookPen", phase: "P2", ids: "EWF-10 · §22",
    description: "Reporters pitch stories; desk editors approve, reject or assign them.", title: "title", status: "status",
    fields: [text("title", "Pitch", LR), text("reporter", "Reporter", L), sel("desk", "Desk", DESKS, L), area("angle", "Angle and sources"), sel("status", "Status", ["Pitched", "Approved", "Assigned", "Rejected"], L)],
    actions: [{ label: "Approve", set: { status: "Approved" }, when: ["Pitched"], tone: "primary" }, { label: "Reject", set: { status: "Rejected" }, when: ["Pitched"], tone: "danger" }],
    seed: rows(["title", "reporter", "desk", "angle", "status"], [
      ["How district hospitals cope in winter", "Sumaiya Akter", "Bangladesh", "Three hospitals, bed occupancy data, doctors on record.", "Pitched"],
      ["Remittance fees compared", "Nadia Hasan", "Economy", "Compare fees of five channels with sample transfers.", "Approved"],
      ["Who checks the viral videos?", "Rafi Karim", "Fact Check", "Behind-the-scenes explainer on our verification method.", "Assigned"],
      ["River erosion map of the north", "District Correspondent, Kurigram", "Bangladesh", "Satellite comparison plus families' accounts.", "Pitched"],
    ]),
  }),
  res({
    key: "calendar", label: "Editorial calendar", singular: "Event", group: "Newsroom", icon: "CalendarDays", phase: "P2", ids: "AUT-16 · §5 (automation)",
    description: "Known events that create assignments and reminders ahead of time.", title: "title",
    fields: [text("title", "Event", LR), date("date", "Date", LR), sel("kind", "Kind", ["National holiday", "Observance", "Religious festival", "Exam", "Election", "Sports", "Business", "Parliament", "Follow-up", "Launch"], L), text("owner", "Desk", L), num("reminderDays", "Remind days before", L), area("notes", "Notes")],
    seed: rows(["title", "date", "kind", "owner", "reminderDays", "notes"], [
      ["Martyred Intellectuals Day", "2026-12-14", "Observance", "National", 3, ""], ["Victory Day", "2026-12-16", "National holiday", "National", 5, "Special coverage hub and seasonal theme."],
      ["Christmas Day", "2026-12-25", "Religious festival", "National", 2, ""], ["New school year: textbook distribution (sample)", "2027-01-01", "Exam", "Education", 4, ""],
      ["Shaheed Dibosh and International Mother Language Day", "2027-02-21", "National holiday", "National", 7, "Bangla-language special."],
      ["Independence Day", "2027-03-26", "National holiday", "National", 5, ""], ["Eid-ul-Fitr (moon-dependent)", "2027-03-10", "Religious festival", "National", 7, "Reduced staffing plan."],
      ["Pohela Boishakh · public launch", "2027-04-14", "Launch", "All desks", 14, "True News public launch."],
    ]),
  }),
  res({
    key: "breaking", label: "Breaking alerts", singular: "Breaking alert", group: "Newsroom", icon: "Siren", phase: "P1", ids: "EWF-04 · WEB-03 · §7",
    description: "Breaking and developing banners with automatic expiry. Publishing an alert is the shift-in-charge's fast path.", title: "headline", status: "state",
    fields: [text("headline", "Headline", LR), sel("edition", "Edition", ["bn", "en"], L), sel("priority", "Priority", ["Breaking", "Developing"], L), dt("expiresAt", "Expires at", L),
      sel("state", "Status", ["Live", "Expired", "Draft"], L), bool("pushSent", "Push alert sent", L)],
    actions: [{ label: "Expire now", set: { state: "Expired" }, when: ["Live"], tone: "danger" }, { label: "Go live", set: { state: "Live" }, when: ["Draft"], tone: "primary" }],
    seed: rows(["headline", "edition", "priority", "expiresAt", "state", "pushSent"], [
      ["উপকূলে ঘূর্ণিঝড় সতর্কসংকেত, খোলা হচ্ছে আশ্রয়কেন্দ্র", "bn", "Breaking", "2026-12-01T14:00", "Live", true],
      ["Coastal districts open cyclone shelters", "en", "Breaking", "2026-12-01T14:00", "Live", false],
      ["নৌযান চলাচল সীমিত", "bn", "Developing", "2026-12-01T12:00", "Expired", false],
    ]),
  }),
  res({
    key: "live-updates", label: "Live blog entries", singular: "Live entry", group: "Newsroom", icon: "Radio", phase: "P2", ids: "CMS-12 · §7",
    description: "Timestamped updates for live coverage. Several journalists can post to the same live blog.", title: "text",
    fields: [sel("blog", "Live blog", ["Cyclone preparations", "Budget session", "Election day"], L), rel("story", "Live story", "articles", L), text("title", "Update title", L), dt("time", "Time", LR), area("text", "Update", { required: true, list: true }), text("imageRef", "Image (995×560)"), text("caption", "Image caption"),
      bool("replaceHeadline", "Use as the story headline"), bool("replaceThumbnail", "Use image as the story thumbnail"), text("author", "Author", L), bool("pinned", "Pinned", L), sel("status", "Status", ["Active", "Hidden"], L)],
    seed: rows(["blog", "time", "text", "author", "pinned"], [
      ["Cyclone preparations", "2026-12-01T10:40", "পটুয়াখালীর নিয়ন্ত্রণকক্ষ জানিয়েছে, সব আশ্রয়কেন্দ্রে পানি ও শুকনো খাবার পৌঁছেছে।", "District Correspondent, Patuakhali", false],
      ["Cyclone preparations", "2026-12-01T10:05", "অভ্যন্তরীণ নৌপথে ছোট নৌযান চলাচল বন্ধ রাখার নির্দেশ।", "Shift-in-charge", false],
      ["Cyclone preparations", "2026-12-01T09:20", "ভোলায় স্বেচ্ছাসেবকেরা চরাঞ্চলে মাইকিং শুরু করেছেন।", "District Correspondent, Bhola", false],
      ["Cyclone preparations", "2026-12-01T08:00", "উপকূলীয় জেলায় আশ্রয়কেন্দ্র খোলা হচ্ছে; নৌযান চলাচল সীমিত।", "Shift-in-charge", true],
    ]),
  }),
  res({
    key: "corrections", label: "Corrections", singular: "Correction", group: "Newsroom", icon: "Undo2", phase: "P1", ids: "EWF-06 · §40",
    description: "Corrections, clarifications and retractions. Approved notices appear on the story and in the public register.", title: "article",
    fields: [text("article", "Story", LR), sel("kind", "Kind", ["Correction", "Clarification", "Retraction", "Update"], L), area("text", "Notice text", { required: true }), dt("publishedAt", "Published", L), text("approvedBy", "Approved by", L), bool("syncedToEnglish", "Synced to the other edition", L)],
    seed: rows(["article", "kind", "text", "publishedAt", "approvedBy", "syncedToEnglish"], [
      ["নতুন বাজারে রপ্তানি বাড়াতে প্রণোদনার দাবি ব্যবসায়ীদের", "Correction", "এই প্রতিবেদনের আগের সংস্করণে সভার তারিখ ভুল লেখা হয়েছিল। তা সংশোধন করা হয়েছে।", "2026-12-01T09:00", "Editor-in-Chief", true],
      ["Coastal districts open cyclone shelters", "Update", "Updated with the latest information from the control room.", "2026-12-01T10:20", "Shift-in-charge", true],
    ]),
  }),
  res({
    key: "translations", label: "Translations", singular: "Translation", group: "Newsroom", icon: "Languages", phase: "P2", ids: "EWF-13 · §5 §9 (automation)",
    description: "Counterpart stories between the Bangla and English editions, with translator assignment and status.", title: "article", status: "status",
    fields: [text("article", "Source story", LR), sel("from", "From", ["bn", "en"], L), sel("to", "To", ["en", "bn"], L), text("translator", "Translator", L), sel("status", "Status", ["Requested", "In progress", "Review", "Done"], L), dt("due", "Due", L), bool("aiDraft", "AI draft used (labelled)")],
    seed: rows(["article", "from", "to", "translator", "status", "due", "aiDraft"], [
      ["নদীভাঙনে ঘর হারাল ৪০ পরিবার", "bn", "en", "English desk", "In progress", "2026-12-01T15:00", false],
      ["বিশ্ববিদ্যালয় ভর্তির আবেদন শুরু আগামী সপ্তাহে", "bn", "en", "English desk", "Done", "2026-12-01T07:00", false],
      ["Explainer: how the cyclone signals work", "en", "bn", "Bangla desk", "Requested", "2026-12-01T17:00", false],
    ]),
  }),

  // ---------- Content library ----------
  res({
    key: "categories", label: "Categories", singular: "Category", group: "Content library", icon: "FolderTree", phase: "P1", ids: "CMS-03 · §2",
    description: "Unlimited categories and subcategories per edition, each with its own SEO settings, colour, order and visibility.", title: "name_en",
    fields: [text("name_bn", "Name (Bangla)", LR), text("name_en", "Name (English)", LR), text("slug", "URL slug", LR), text("parent", "Parent category"), color("color", "Colour", L), text("icon", "Icon"),
      num("order", "Order", L), bool("visible", "Visible", L), bool("inMenu", "In main menu", L), bool("onHome", "Block on homepage", L), bool("inFooter", "In footer"), bool("inEnglish", "In English edition", L), text("seoTitle", "SEO title"), area("seoDescription", "SEO description"), bool("adTargeting", "Ad targeting key-value")],
    seed: cats.map(([slug, bn, en], i) => ({ id: `cat-${slug}`, name_bn: bn, name_en: en, slug, parent: "", color: palette[i % palette.length], icon: "", order: i + 1, visible: true, inEnglish: i < 14, seoTitle: `${en} news | True News`, seoDescription: "", adTargeting: true })),
  }),
  res({
    key: "tags", label: "Tags & topics", singular: "Tag", group: "Content library", icon: "Tags", phase: "P1", ids: "CMS-03 · §2 §8",
    description: "Tags, hashtags, topic hubs and special collections.", title: "name",
    fields: [text("name", "Name", LR), sel("kind", "Kind", ["Tag", "Hashtag", "Topic hub", "Special collection"], L), num("stories", "Stories", L), bool("featured", "Featured", L), area("description", "Description")],
    seed: rows(["name", "kind", "stories", "featured", "description"], [
      ["ঘূর্ণিঝড়", "Topic hub", 14, true, "Cyclone coverage hub."], ["ভর্তি", "Topic hub", 9, true, "Admissions and exam results."], ["#ফ্যাক্টচেক", "Hashtag", 22, false, ""],
      ["বাজেট ২০২৭", "Special collection", 0, false, "Activates during the budget session."], ["প্রবাসী আয়", "Tag", 6, false, ""], ["Victory Day", "Special collection", 3, true, "16 December special."],
    ]),
  }),
  res({
    key: "locations", label: "Divisions, districts & upazilas", singular: "Location", group: "Content library", icon: "MapPin", phase: "P1", ids: "CMS-03 · §6",
    description: "All 8 divisions and 64 districts, with upazila level added as coverage grows. Correspondents are attached by location.", title: "name_en",
    fields: [text("name_bn", "Name (Bangla)", LR), text("name_en", "Name (English)", LR), sel("type", "Level", ["Division", "District", "Upazila", "Union"], L), text("parent", "Parent", L), text("correspondent", "Correspondent", L), num("stories", "Stories (30 days)", L)],
    seed: locationSeed,
  }),
  res({
    key: "authors", label: "Authors & bylines", singular: "Author", group: "Content library", icon: "UserSquare", phase: "P1", ids: "CMS-04 · §40",
    description: "Public journalist profiles with photos, bios in both languages and verification.", title: "name",
    fields: [text("name", "Name", LR), sel("authorType", "Type", ["Staff reporter", "District correspondent", "Columnist", "External writer", "Contributor", "Agency"], L), text("role", "Role", L), sel("desk", "Desk", DESKS, L), text("district", "District"), email("email", "Public contact"), text("mobile", "Mobile"), text("address", "Address"), area("bio", "About"), text("photo", "Photo (150×150)"),
      text("whatsapp", "WhatsApp number (with country code)"), text("messengerId", "Messenger ID (filled automatically)"), sel("trust", "When they send news", ["Always review", "Auto-publish allowed"]),
      url("facebook", "Facebook"), url("twitter", "X / Twitter"), url("linkedin", "LinkedIn"), bool("verified", "Verified profile", L), bool("active", "Active", L)],
    seed: siteAuthors.map((a) => ({ id: `au-${a.slug}`, name: a.name.en, role: a.role.en, desk: a.slug === "rafi-karim" ? "Fact Check" : a.slug === "nadia-hasan" ? "Economy" : a.slug === "sumaiya-akter" ? "Education" : "National", district: "", email: "", bio: a.bio.en, verified: !a.generic, active: true })),
  }),
  res({
    key: "media", label: "Media library", singular: "Media item", group: "Content library", icon: "Image", phase: "P1", ids: "CMS-05 · SEC-05 · LEG-08 · §9",
    description: "Photos, video, audio and documents with credits, alt text and licences. GPS data is stripped on upload; images without rights cannot be published.", title: "title",
    fields: [text("title", "Title", LR), sel("kind", "Kind", ["Photo", "Video", "Audio", "Document", "Graphic", "AI image", "AI audio", "AI video"], L), text("credit", "Credit", L), bool("ai", "AI-generated", L), text("provider", "AI provider"), area("prompt", "AI prompt"), text("ref", "Stored file"), sel("licence", "Licence", ["Own photographer", "Agency", "Reader submission", "Handout", "Stock"], L), date("licenceExpiry", "Licence expiry", L),
      text("alt", "Alt text"), bool("exifStripped", "EXIF/GPS stripped", L), bool("watermark", "Watermarked"), sel("visibility", "Visibility", ["Public", "Private"], L), url("url", "File URL")],
    seed: rows(["title", "kind", "credit", "licence", "licenceExpiry", "alt", "exifStripped", "watermark", "visibility", "url"], [
      ["Cyclone shelter, Patuakhali", "Photo", "True News", "Own photographer", "", "Families entering a cyclone shelter", true, true, "Public", ""],
      ["Dhaka winter haze", "Photo", "Agency (sample)", "Agency", "2027-03-31", "Hazy skyline over Dhaka", true, false, "Public", ""],
      ["Riverbank erosion, Kurigram", "Photo", "Reader submission", "Reader submission", "", "Collapsed riverbank with houses", true, false, "Private", ""],
      ["Morning bulletin 1 Dec", "Video", "True News TV", "Own photographer", "", "", true, false, "Public", ""],
      ["Podcast: how we check viral claims", "Audio", "True News Audio", "Own photographer", "", "", true, false, "Public", ""],
      ["Election Commission schedule (PDF)", "Document", "Handout", "Handout", "", "", true, false, "Private", ""],
    ]),
  }),
  res({
    key: "galleries", label: "Photo galleries", singular: "Gallery", group: "Content library", icon: "Layers", phase: "P2", ids: "CMS-13 · §9",
    description: "Galleries and photo stories with a full-screen viewer.", title: "title", status: "status",
    fields: [text("title", "Title", LR), text("photographer", "Photographer", L), num("photos", "Photos", L), text("section", "Section", L), sel("status", "Status", ["Draft", "Published"], L)],
    seed: rows(["title", "photographer", "photos", "section", "status"], [["উপকূলে প্রস্তুতির ছবি", "True News", 12, "national", "Published"], ["Winter fair in Kushtia", "District Correspondent, Kushtia", 8, "entertainment", "Published"], ["Victory Day 2026", "Photo desk", 0, "national", "Draft"]]),
  }),
  res({
    key: "videos", label: "True News TV", singular: "Video", group: "Content library", icon: "Film", phase: "P1", ids: "MED-01 · MED-02 · §10",
    description: "Studio output: News bulletins, Podcasts and Talk Shows, published to YouTube and embedded on site.", title: "title", status: "status",
    fields: [text("title", "Title", LR), sel("show", "Show", ["News Bulletin", "True News Podcast", "Talk Show: Face to Face", "Shorts"], L), sel("videoType", "Type", ["Latest", "Live", "Featured", "Shorts", "Documentary"], L), text("youtubeId", "YouTube ID or link"), area("embed", "Embed code (iframe)"), text("thumbnail", "Thumbnail (1600×900)"), text("duration", "Duration", L), multi("captions", "Captions", ["Bangla", "English"]),
      sel("status", "Status", ["Draft", "Scheduled", "Live", "Published"], L), num("views", "Views", L), bool("sponsored", "Sponsored", L), area("chapters", "Chapters")],
    seed: rows(["title", "show", "youtubeId", "duration", "captions", "status", "views", "sponsored", "chapters"], [
      ["সকালের বুলেটিন: উপকূলের প্রস্তুতি", "News Bulletin", "", "18:00", ["Bangla"], "Published", 18420, false, "00:00 Headlines\n04:10 Coast\n12:00 Weather"],
      ["রাতের বুলেটিন: সারাদেশের খবর", "News Bulletin", "", "24:00", ["Bangla", "English"], "Published", 22110, false, ""],
      ["ভাইরাল দাবি কীভাবে যাচাই করি", "True News Podcast", "", "36:00", ["Bangla"], "Published", 6120, false, ""],
      ["স্থানীয় নির্বাচনের প্রস্তুতি", "Talk Show: Face to Face", "", "52:00", [], "Published", 9300, true, ""],
      ["Live: cyclone updates", "News Bulletin", "", "—", [], "Scheduled", 0, false, ""],
    ]),
  }),
  res({
    key: "podcasts", label: "Podcast episodes", singular: "Episode", group: "Content library", icon: "Mic", phase: "P2", ids: "MED-04 · §11",
    description: "Episodes with transcripts and an RSS feed for Apple Podcasts and Spotify.", title: "title", status: "status",
    fields: [text("title", "Episode", LR), text("series", "Series", L), text("duration", "Duration", L), date("publishDate", "Published", L), bool("transcript", "Transcript", L), bool("inRss", "In RSS feed", L), text("sponsor", "Sponsor"), sel("status", "Status", ["Draft", "Scheduled", "Published"], L)],
    seed: rows(["title", "series", "duration", "publishDate", "transcript", "inRss", "sponsor", "status"], [
      ["ভাইরাল দাবি কীভাবে যাচাই করি", "True News Podcast", "36:00", "2026-11-30", true, true, "", "Published"],
      ["জেলা শহরের তরুণ উদ্যোক্তারা", "True News Podcast", "41:00", "2026-11-27", true, true, "Sample Telecom", "Published"],
      ["Morning briefing (audio)", "Daily briefing", "08:00", "2026-12-01", false, true, "", "Published"],
      ["Election special", "True News Podcast", "—", "2026-12-04", false, false, "", "Scheduled"],
    ]),
  }),
  res({
    key: "web-stories", label: "Web stories", singular: "Web story", group: "Content library", icon: "PanelsTopLeft", phase: "P3", ids: "INT-01 · §8",
    description: "Vertical, tappable story cards for mobile.", title: "title", status: "status",
    fields: [text("title", "Title", LR), num("slides", "Slides", L), text("section", "Section", L), sel("status", "Status", ["Draft", "Published"], L)],
    seed: rows(["title", "slides", "section", "status"], [["ঘূর্ণিঝড় সংকেত বুঝুন ৫ ছবিতে", 5, "national", "Published"], ["ভর্তি আবেদনের ৬ ধাপ", 6, "education", "Published"], ["Winter health tips", 4, "health", "Draft"]]),
  }),
  res({
    key: "pages", label: "Static pages", singular: "Page", group: "Content library", icon: "FileText", phase: "P1", ids: "WEB-07 · §38",
    description: "Corporate, editorial and policy pages with revisions, approval and scheduled publishing.", title: "title", status: "status",
    fields: [text("title", "Title", LR), text("slug", "URL", L), sel("group", "Group", ["Corporate", "Editorial & policy"], L), sel("status", "Status", ["Draft", "Legal review", "Published"], L), text("owner", "Owner", L), area("body", "Content")],
    seed: pageTitles.map(([title, group], i) => ({ id: `page-${i + 1}`, title, slug: `/info/${title.toLowerCase().replace(/[^a-z]+/g, "-").replace(/-$/, "")}`, group, status: i < 12 || group === "Editorial & policy" ? "Published" : "Draft", owner: group === "Corporate" ? "Publisher" : "Editor-in-Chief", body: "" })),
  }),
  res({
    key: "menus", label: "Menus", singular: "Menu item", group: "Content library", icon: "Menu", phase: "P1", ids: "CMS-06 · §23",
    description: "Header, mega menu, footer and mobile menu items per edition.", title: "label",
    fields: [text("label", "Label", LR), sel("location", "Location", ["Header", "Mega menu", "Footer", "Mobile"], L), text("link", "Link", L), num("order", "Order", L), sel("edition", "Edition", ["bn", "en", "both"], L)],
    seed: rows(["label", "location", "link", "order", "edition"], [["সর্বশেষ", "Header", "/latest", 1, "bn"], ["জাতীয়", "Header", "/category/national", 2, "bn"], ["সারাদেশ", "Mega menu", "/country", 3, "bn"], ["Fact Check", "Header", "/en/fact-check", 9, "en"], ["Advertise", "Footer", "/info/advertise", 5, "both"], ["Jobs", "Footer", "/jobs", 6, "both"]]),
  }),
  res({
    key: "redirects", label: "Redirects", singular: "Redirect", group: "Content library", icon: "Repeat", phase: "P1", ids: "CMS-11 · §33",
    description: "301 and 302 redirects, and 410 for content removed for legal reasons.", title: "from",
    fields: [text("from", "From", LR), text("to", "To", L), sel("code", "Code", ["301", "302", "410"], L), num("hits", "Hits (30 days)", L), text("reason", "Reason", L)],
    seed: rows(["from", "to", "code", "hits", "reason"], [["/news/123", "/national/100101/coastal-cyclone-shelters", "301", 412, "Old URL format"], ["/bn", "/", "301", 98, "Canonical edition root"], ["/national/100099/removed-story", "", "410", 7, "Legal removal (case GOV-2026-007)"]]),
  }),

  // ---------- Fact Check & trust ----------
  res({
    key: "fact-checks", label: "Fact checks", singular: "Fact check", group: "Fact Check & trust", icon: "BadgeCheck", phase: "P1", ids: "FCK-01…03 · §39",
    description: "Claims, ratings, method and evidence. Published fact checks carry ClaimReview markup.", title: "claim", status: "status",
    fields: [text("claim", "Claim", LR), sel("platform", "Seen on", ["Facebook", "WhatsApp", "X", "TikTok", "YouTube", "Reader tip"], L), sel("rating", "Rating", ["—", "True", "Mostly true", "Partly true", "Misleading", "False", "Unverified", "Satire"], L),
      sel("status", "Status", ["Queued", "Checking", "Needs second source", "Review", "Published", "Appealed"], L), text("checker", "Fact checker", L), area("method", "Method"), area("evidence", "Evidence links"), dt("publishedAt", "Published")],
    actions: [{ label: "Send to review", set: { status: "Review" }, when: ["Checking", "Needs second source"] }, { label: "Publish", set: { status: "Published" }, when: ["Review"], tone: "primary" }],
    seed: rows(["claim", "platform", "rating", "status", "checker", "method", "evidence", "publishedAt"], [
      ["Viral video shows this year's flooding", "Facebook", "—", "Checking", "Rafi Karim", "Reverse image search on key frames.", "", ""],
      ["Free 10 GB data message", "WhatsApp", "False", "Published", "Rafi Karim", "Domain lookup; compared with operators' offer pages.", "Domain record (sample)", "2026-11-29T19:00"],
      ["Old flood photo shared as new", "Facebook", "Misleading", "Published", "Rafi Karim", "Reverse image search found earlier publication.", "Archive link (sample)", "2026-11-30T17:00"],
      ["Quote attributed to a public figure", "X", "—", "Needs second source", "Fact-check desk", "", "", ""],
      ["Claim about school closures", "Reader tip", "Unverified", "Review", "Fact-check desk", "No official notice found yet.", "", ""],
    ]),
  }),
  res({
    key: "complaints", label: "Complaints", singular: "Complaint", group: "Fact Check & trust", icon: "Flag", phase: "P1", ids: "LEG-04 · AUT-23 · §47 §64",
    description: "Every complaint gets a reference number and a reply deadline (acknowledged within 48 hours).", title: "ref", status: "status",
    fields: [text("ref", "Reference", LR), sel("kind", "Type", ["Factual error", "Right of reply", "Copyright", "Defamation", "Privacy", "Advertising", "Other"], L), text("story", "Story", L), dt("received", "Received", L), dt("due", "Reply due", L),
      sel("status", "Status", ["New", "Acknowledged", "With editor", "With legal", "Resolved", "Rejected"], L), sel("priority", "Priority", ["Normal", "Urgent"], L), area("details", "Details")],
    actions: [{ label: "Acknowledge", set: { status: "Acknowledged" }, when: ["New"] }, { label: "Send to legal", set: { status: "With legal" }, when: ["New", "Acknowledged", "With editor"] }, { label: "Resolve", set: { status: "Resolved" }, when: ["Acknowledged", "With editor", "With legal"], tone: "primary" }],
    seed: rows(["ref", "kind", "story", "received", "due", "status", "priority", "details"], [
      ["TN-C-2026-0141", "Factual error", "#100102", "2026-11-30T21:10", "2026-12-02T21:10", "Resolved", "Normal", "Meeting date was wrong; correction published."],
      ["TN-C-2026-0142", "Right of reply", "#100117", "2026-12-01T08:40", "2026-12-03T08:40", "With editor", "Normal", ""],
      ["TN-C-2026-0143", "Copyright", "#100113", "2026-12-01T09:15", "2026-12-03T09:15", "With legal", "Urgent", "Photographer says a photo was used without permission."],
      ["TN-C-2026-0144", "Privacy", "#100106", "2026-12-01T10:02", "2026-12-03T10:02", "New", "Normal", ""],
    ]),
  }),
  res({
    key: "reader-reports", label: "Reader reports", singular: "Report", group: "Fact Check & trust", icon: "CircleAlert", phase: "P1", ids: "WEB-04 · §3",
    description: "\"Report inaccurate information\" and \"Report inappropriate content\" from article pages.", title: "article", status: "status",
    fields: [text("article", "Story", LR), sel("kind", "Kind", ["Inaccurate information", "Inappropriate content", "Broken link", "Other"], L), area("message", "Message"), sel("status", "Status", ["New", "Reviewing", "Actioned", "Dismissed"], L)],
    seed: rows(["article", "kind", "message", "status"], [["#100107", "Inaccurate information", "The AQI figure seems to be from last week.", "Reviewing"], ["#100104", "Broken link", "Scorecard link 404s.", "Actioned"], ["#100109", "Other", "Please add the author's affiliation.", "New"]]),
  }),
  res({
    key: "legal-requests", label: "Legal & government requests", singular: "Request", group: "Fact Check & trust", icon: "Scale", phase: "P1", ids: "LEG-10 · §47",
    description: "Takedown requests, court notices and regulator queries. Every request goes to counsel and is logged.", title: "ref", status: "status",
    fields: [text("ref", "Reference", LR), text("from", "From", L), sel("kind", "Type", ["Takedown request", "Court notice", "Regulator query", "Data request"], L), date("received", "Received", L), sel("status", "Status", ["New", "Counsel reviewing", "Responded", "Closed"], L), text("decision", "Decision", L), text("counsel", "Counsel")],
    seed: rows(["ref", "from", "kind", "received", "status", "decision", "counsel"], [["GOV-2026-007", "Regulator (sample)", "Takedown request", "2026-11-28", "Counsel reviewing", "—", "Retained counsel"], ["CRT-2026-002", "Court notice (sample)", "Court notice", "2026-11-20", "Closed", "Response filed", "Retained counsel"], ["DAT-2026-001", "Reader", "Data request", "2026-11-25", "Responded", "Data export sent", "Data protection lead"]]),
  }),
];
