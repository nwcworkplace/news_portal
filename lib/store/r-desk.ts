import { L, LR, area, bool, date, dt, num, rel, res, rows, sel, tags, text, url } from "./registry";

// Desk modules used by a daily newsroom: tickers, trending topics, special
// collections, quotes, event hubs, topic pages, incidents, photocard sponsors,
// pulled agency/web news, departments.

const ED = ["Bangla", "English", "Both"];

export const deskResources = [
  res({
    key: "scrolls", label: "Scrolls (ticker)", singular: "Scroll", group: "Desk", icon: "Radio", phase: "P1",
    description: "One-line items for the scrolling ticker under the header. Breaking items show in red; each can link to a story and expire on its own.",
    title: "text", status: "status",
    fields: [text("text", "Text", LR), sel("type", "Type", ["Breaking", "Headline", "Notice"], L), sel("edition", "Edition", ED, L), url("link", "Link"), num("order", "Order", L), dt("startsAt", "Show from", L), dt("expiresAt", "Expires", L), sel("status", "Status", ["Active", "Inactive"], L)],
    actions: [{ label: "Deactivate", set: { status: "Inactive" }, when: ["Active"], tone: "danger" }, { label: "Activate", set: { status: "Active" }, when: ["Inactive"], tone: "primary" }],
    seed: rows(["text", "type", "edition", "link", "order", "startsAt", "expiresAt", "status"], [
      ["উপকূলে ঘূর্ণিঝড় সতর্কসংকেত, খোলা হচ্ছে আশ্রয়কেন্দ্র", "Breaking", "Bangla", "/national/100101/coastal-cyclone-shelters", 1, "2026-12-01T07:40", "2026-12-03T23:59", "Active"],
      ["বিশ্ববিদ্যালয় ভর্তির আবেদন শুরু আগামী সপ্তাহে", "Headline", "Bangla", "/education/100103/university-admission-applications", 2, "2026-12-01T06:30", "", "Active"],
      ["শীত শুরুতেই রাজধানীর বায়ুমান নিয়ে উদ্বেগ", "Headline", "Bangla", "/environment/100107/dhaka-air-quality-winter", 3, "2026-12-01T05:45", "", "Active"],
      ["Coastal districts open cyclone shelters", "Breaking", "English", "/en/national/200101/coastal-cyclone-shelters", 1, "2026-12-01T08:05", "2026-12-03T23:59", "Active"],
      ["অফিস সময়সূচি: বিজয় দিবসে সাধারণ ছুটি", "Notice", "Bangla", "", 4, "2026-12-01T09:00", "2026-12-16T23:59", "Inactive"],
    ]),
  }),
  res({
    key: "trending-topics", label: "Trending topics", singular: "Trending topic", group: "Desk", icon: "TrendingUp", phase: "P1",
    description: "Topics shown in the trending bar on the website. Each opens a topic page or a search for the topic.",
    title: "title", status: "status",
    fields: [text("title", "Title", LR), text("slug", "URL slug", L), sel("edition", "Edition", ED, L), url("link", "Link (optional)"), num("order", "Order", L), sel("status", "Status", ["Active", "Inactive"], L)],
    seed: rows(["title", "slug", "edition", "link", "order", "status"], [
      ["ঘূর্ণিঝড়", "cyclone", "Bangla", "", 1, "Active"], ["বিশ্ববিদ্যালয় ভর্তি", "university-admission", "Bangla", "", 2, "Active"], ["বায়ুদূষণ", "air-pollution", "Bangla", "", 3, "Active"],
      ["স্থানীয় নির্বাচন", "local-election", "Bangla", "", 4, "Active"], ["Cyclone", "cyclone", "English", "", 1, "Active"], ["Remittance", "remittance", "English", "", 2, "Active"],
    ]),
  }),
  res({
    key: "special-tags", label: "Special tags", singular: "Special tag", group: "Desk", icon: "Tags", phase: "P1",
    description: "Hand-picked collections (a person, an issue, a long-running story). Editors choose exactly which stories belong, in order.",
    title: "title", status: "status",
    fields: [text("title", "Title", LR), text("slug", "URL slug", L), sel("edition", "Edition", ED, L), area("description", "Description"), tags("articles", "Stories (IDs, in order)"), text("banner", "Banner image"), sel("status", "Status", ["Active", "Inactive"], L)],
    seed: rows(["title", "slug", "edition", "description", "articles", "banner", "status"], [
      ["ঘূর্ণিঝড় প্রস্তুতি", "cyclone-preparedness", "Bangla", "উপকূলের প্রস্তুতি, আশ্রয়কেন্দ্র ও ত্রাণ নিয়ে সব খবর।", ["art-100101"], "", "Active"],
      ["শিক্ষা ও ভর্তি", "education-admission", "Bangla", "ভর্তি পরীক্ষা, ফল ও বৃত্তির খবর।", ["art-100103"], "", "Active"],
      ["Climate & coast", "climate-coast", "English", "Our coverage of the coast and climate.", ["art-200101"], "", "Active"],
    ]),
  }),
  res({
    key: "popular-news", label: "Popular news", singular: "Popular item", group: "Desk", icon: "Flame", phase: "P1",
    description: "The “most read” list on the website. Pull it from analytics (story views) or add items by hand.",
    title: "title", status: "status",
    fields: [text("title", "Title", LR), text("story", "Story ID"), url("link", "Link"), num("hits", "Total hits", L), sel("source", "Source", ["Analytics", "Manual"], L), sel("edition", "Edition", ["Bangla", "English"], L), num("order", "Order"), sel("status", "Status", ["Active", "Inactive"], L)],
    seed: [],
  }),
  res({
    key: "event-hubs", label: "Event hubs", singular: "Event hub", group: "Desk", icon: "CalendarDays", phase: "P2",
    description: "Pages for big events (an election, a summit, a national day) with banners and the latest stories on the topic.",
    title: "title", status: "status",
    fields: [text("title", "Title", LR), text("slug", "URL slug", L), text("topic", "Topic / tag", L), num("posts", "Number of stories", L), sel("layout", "Layout", ["Banner + grid", "Banner + list", "Live coverage"], L), text("smallBanner", "Small banner (800×150)"), text("largeBanner", "Large banner (1600×150)"), date("startsOn", "Starts"), date("endsOn", "Ends"), sel("status", "Status", ["Active", "Inactive"], L)],
    seed: rows(["title", "slug", "topic", "posts", "layout", "startsOn", "endsOn", "status"], [
      ["বিজয় দিবস ২০২৬", "victory-day-2026", "বিজয় দিবস", 10, "Banner + grid", "2026-12-10", "2026-12-17", "Active"],
      ["স্থানীয় সরকার নির্বাচন", "local-election-2026", "স্থানীয় নির্বাচন", 12, "Live coverage", "2026-12-01", "2027-01-31", "Inactive"],
    ]),
  }),
  res({
    key: "topic-pages", label: "Topic pages", singular: "Topic page", group: "Growth & SEO", icon: "FileText", phase: "P1",
    description: "Landing pages for topics, people, organisations and places with their own SEO title, description, keywords and share image. Shown at /topic/{slug}.",
    title: "title", status: "status",
    fields: [text("title", "Title", LR), text("slug", "URL slug", LR), sel("pageType", "Page type", ["Topic", "Person", "Organisation", "Place", "Event"], L), sel("edition", "Edition", ED, L), area("description", "Page description"),
      text("metaTitle", "Meta title", L), area("metaDescription", "Meta description (160 characters)"), tags("metaKeywords", "Meta keywords"), text("metaPhoto", "Share image (1200×675)"), bool("dateInTitle", "Add today's date to the title"), area("headerCode", "Header code"), sel("status", "Status", ["Active", "Inactive"], L)],
    seed: rows(["title", "slug", "pageType", "edition", "description", "metaTitle", "metaDescription", "metaKeywords", "dateInTitle", "status"], [
      ["ঘূর্ণিঝড়", "cyclone", "Topic", "Bangla", "ঘূর্ণিঝড়, সতর্কসংকেত ও উপকূলের প্রস্তুতি নিয়ে সর্বশেষ খবর।", "ঘূর্ণিঝড়ের সর্বশেষ খবর | ট্রু নিউজ", "ঘূর্ণিঝড়ের সতর্কসংকেত, আশ্রয়কেন্দ্র ও ত্রাণ নিয়ে ট্রু নিউজের সর্বশেষ খবর ও বিশ্লেষণ।", ["ঘূর্ণিঝড়", "সতর্কসংকেত", "উপকূল"], true, "Active"],
      ["Remittance", "remittance", "Topic", "English", "Money sent home by Bangladeshis abroad: flows, rules and stories.", "Remittance news and updates | True News", "Latest news on remittance inflows to Bangladesh, exchange rates and migrant workers, from True News.", ["remittance", "migrant workers", "Bangladesh economy"], false, "Active"],
    ]),
  }),
  res({
    key: "incidents", label: "Incidents", singular: "Incident", group: "Content", icon: "Siren", phase: "P2",
    description: "Group every story about one incident (a fire, an accident, a disaster) so readers and the archive can follow it.",
    title: "name", status: "status",
    fields: [text("name", "Incident", LR), text("slug", "URL slug", L), date("date", "Date", L), text("location", "Location", L), area("description", "Summary"), sel("status", "Status", ["Ongoing", "Closed"], L)],
    seed: rows(["name", "slug", "date", "location", "description", "status"], [
      ["উপকূলে ঘূর্ণিঝড় ২০২৬", "coastal-cyclone-2026", "2026-12-01", "পটুয়াখালী, বরগুনা, ভোলা", "ঘূর্ণিঝড়ের সতর্কসংকেত থেকে ত্রাণ পর্যন্ত সব খবর।", "Ongoing"],
      ["কুড়িগ্রামে নদীভাঙন", "kurigram-erosion", "2026-11-28", "কুড়িগ্রাম", "নদীভাঙনে ঘরবাড়ি হারানো পরিবারগুলোর খবর।", "Ongoing"],
    ]),
  }),
  res({
    key: "quotes", label: "Quotes & comment cards", singular: "Quote card", group: "Desk", icon: "MessageCircle", phase: "P1",
    description: "Cards with a person's photo and what they said, made in the Comment card tool and shared on social media.",
    title: "person", status: "status",
    fields: [text("person", "Person", LR), text("designation", "Designation", L), area("quote", "Quote", { required: true }), sel("edition", "Edition", ["Bangla", "English"], L), text("photoRef", "Photo"), text("cardRef", "Card image"), text("story", "Related story ID"), text("source", "Source"), sel("status", "Status", ["Draft", "Published"], L)],
    seed: rows(["person", "designation", "quote", "edition", "source", "status"], [
      ["জেলা প্রশাসক (নমুনা)", "পটুয়াখালী", "উপকূলের সব আশ্রয়কেন্দ্র প্রস্তুত রাখা হয়েছে; কেউ যেন ঝুঁকিতে না থাকেন।", "Bangla", "সংবাদ সম্মেলন (নমুনা)", "Published"],
      ["Education Board official (sample)", "Dhaka", "Applications open next week and the full schedule will be online.", "English", "Press briefing (sample)", "Draft"],
    ]),
  }),
  res({
    key: "card-sponsors", label: "Photocard sponsors", singular: "Photocard sponsor", group: "Ads", icon: "Megaphone", phase: "P1",
    description: "Sponsor strips (995×100) printed at the bottom of social photocards between two dates. Pick one per story or let the active one apply.",
    title: "title", status: "status",
    fields: [text("title", "Sponsor", LR), text("imageRef", "Strip image (995×100)"), text("text", "Strip text (if no image)"), date("activeFrom", "Active from", L), date("activeTo", "Active to", L), bool("showInPhotocard", "Show in photocards", L), rel("advertiser", "Advertiser", "advertisers"), sel("status", "Status", ["Active", "Inactive"], L)],
    seed: rows(["title", "text", "activeFrom", "activeTo", "showInPhotocard", "status"], [
      ["ট্রু নিউজ অ্যাপ (হাউস)", "ট্রু নিউজ অ্যাপে প্রতিটি খবর শুনুন · Google Play / App Store", "2026-11-01", "2027-12-31", true, "Active"],
      ["Sample Telco (demo)", "Fast 5G across Dhaka · Switch today", "2026-12-01", "2026-12-31", false, "Inactive"],
    ]),
  }),
  res({
    key: "pulled-news", label: "Pulled news", singular: "Pulled item", group: "Desk", icon: "Rss", phase: "P2",
    description: "Headlines pulled from news sites and agency feeds. Use them as leads: AI writes an original draft with attribution, or translates the summary.",
    title: "title", status: "status",
    fields: [text("title", "Title", LR), url("link", "Link", L), text("domain", "Domain", L), dt("publishedOnDomain", "Published on source", L), area("summary", "Summary"), text("draft", "Draft story ID"), sel("status", "Status", ["Pulled", "Drafted", "Translated", "Ignored"], L)],
    seed: [],
  }),
  res({
    key: "departments", label: "Departments", singular: "Department", group: "Team & security", icon: "Building2", phase: "P2",
    description: "Newsroom departments used for users, task reports and permissions.",
    title: "name", status: "status",
    fields: [text("name", "Department", LR), text("head", "Head", L), num("members", "Members", L), text("email", "Email"), sel("status", "Status", ["Active", "Inactive"], L)],
    seed: rows(["name", "head", "members", "email", "status"], [
      ["Online (Bangla)", "Shift-in-charge", 14, "online@truenews.press", "Active"], ["English desk", "Desk Editor", 6, "english@truenews.press", "Active"],
      ["Multimedia", "Video Journalist", 5, "video@truenews.press", "Active"], ["SEO & Social", "SEO Manager", 3, "seo@truenews.press", "Active"], ["District correspondents", "Desk Editor", 64, "districts@truenews.press", "Active"],
    ]),
  }),
];
