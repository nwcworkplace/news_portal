import { DISTRICT_SLUGS, DIVISION_SLUGS } from "@/lib/social/area";
import { CAPTION_STYLES, CARD_LAYOUTS, CARD_SIZES, DELAYS, LINK_PLACEMENTS, PLATFORM_LABELS } from "@/lib/social/platforms";
import { L, LR, area, bool, color, dt, multi, num, rel, res, rows, sel, tags, text, url } from "./registry";

const SECTIONS = ["national", "politics", "economy", "international", "country", "sports", "entertainment", "education", "health", "technology", "environment", "probash", "opinion", "fact-check"];

export const socialResources = [
  res({
    key: "social-accounts", label: "Social accounts", singular: "Social account", group: "Social media", icon: "Plug", phase: "P1", ids: "AUT-18 · §16",
    description: "Facebook Pages, YouTube channels, Instagram, X, LinkedIn, Threads, Telegram and Pinterest accounts. Connect as many as you need, even several of the same network (a national Page and district Pages); each has its own auto-share rules and area.",
    title: "name", status: "status",
    fields: [
      text("name", "Account name", LR), sel("platform", "Network", PLATFORM_LABELS, LR), text("handle", "Handle / page", L), text("externalId", "Page / channel / board ID"),
      sel("edition", "Edition", ["Bangla", "English", "Both"], L), multi("sections", "Sections (empty = all)", SECTIONS),
      multi("divisions", "Divisions (empty = whole country)", DIVISION_SLUGS), multi("districts", "Districts (empty = whole country)", DISTRICT_SLUGS), bool("breakingOnly", "Breaking news only"),
      bool("autoShare", "Auto-share on publish", L), rel("template", "Photocard template", "card-templates", L), sel("captionStyle", "Caption style", CAPTION_STYLES),
      tags("hashtags", "Hashtags"), sel("delay", "When to post", Object.keys(DELAYS)), sel("linkPlacement", "Story link", LINK_PLACEMENTS), num("dailyCap", "Max posts per day"),
      bool("postVideos", "Post the video when a story has one"), sel("privacy", "YouTube privacy", ["public", "unlisted", "private"]),
      sel("status", "Status", ["Connected", "Demo", "Needs reconnect", "Paused"], L), num("posts", "Posts", L), dt("lastPost", "Last post", L),
    ],
    actions: [{ label: "Pause", set: { status: "Paused", autoShare: false }, when: ["Connected", "Demo"], tone: "danger" }, { label: "Resume", set: { status: "Connected", autoShare: true }, when: ["Paused"], tone: "primary" }],
    seed: rows(["id", "name", "platform", "handle", "externalId", "edition", "sections", "divisions", "districts", "breakingOnly", "autoShare", "template", "captionStyle", "hashtags", "delay", "linkPlacement", "dailyCap", "status", "posts", "lastPost"], [
      // Five Facebook Pages: the national Bangla and English Pages, sports, a Barishal division Page and a Chattogram district Page (local Pages only get their area's news).
      ["sa-fb-bn", "ট্রু নিউজ (Facebook)", "Facebook Page", "facebook.com/truenewsbd", "", "Bangla", [], [], [], false, true, "ct-truenews", "Standard news", ["#TrueNews", "#বাংলাদেশ"], "Immediately", "First comment", 40, "Demo", 128, "2026-12-01T10:20"],
      ["sa-fb-en", "True News English (Facebook)", "Facebook Page", "facebook.com/truenewsen", "", "English", [], [], [], false, true, "ct-minimal", "Standard news", ["#TrueNews", "#Bangladesh"], "After 5 minutes", "In caption", 25, "Demo", 54, "2026-12-01T09:05"],
      ["sa-fb-sports", "ট্রু নিউজ খেলা (Facebook)", "Facebook Page", "facebook.com/truenewssports", "", "Bangla", ["sports"], [], [], false, true, "ct-truenews", "Short & punchy", ["#খেলা", "#ক্রিকেট"], "Immediately", "First comment", 20, "Demo", 31, "2026-11-30T20:15"],
      ["sa-fb-barishal", "ট্রু নিউজ বরিশাল (Facebook)", "Facebook Page", "facebook.com/truenewsbarishal", "", "Bangla", [], ["barishal"], [], false, true, "ct-truenews", "Standard news", ["#বরিশাল", "#TrueNews"], "Immediately", "First comment", 20, "Demo", 18, "2026-12-01T07:55"],
      ["sa-fb-ctg", "ট্রু নিউজ চট্টগ্রাম (Facebook)", "Facebook Page", "facebook.com/truenewsctg", "", "Bangla", [], [], ["chattogram"], false, true, "ct-truenews", "Standard news", ["#চট্টগ্রাম", "#TrueNews"], "Immediately", "First comment", 20, "Demo", 9, "2026-11-30T18:30"],
      ["sa-ig", "@truenews.bd (Instagram)", "Instagram", "@truenews.bd", "", "Bangla", [], [], [], false, true, "ct-truenews", "Short & punchy", ["#TrueNews", "#বাংলাদেশ", "#খবর"], "After 15 minutes", "No link", 15, "Demo", 76, "2026-12-01T08:40"],
      ["sa-x", "@TrueNewsBD (X)", "X (Twitter)", "@TrueNewsBD", "", "Both", [], [], [], false, true, "ct-landscape", "Short & punchy", ["#Bangladesh"], "Immediately", "In caption", 60, "Demo", 210, "2026-12-01T10:22"],
      ["sa-li", "True News (LinkedIn)", "LinkedIn Page", "linkedin.com/company/truenews", "", "English", ["economy", "technology", "education"], [], [], false, true, "ct-split", "Explainer", ["#Bangladesh", "#Economy"], "After 1 hour", "In caption", 5, "Demo", 12, "2026-11-30T16:00"],
      // Two YouTube channels: Bangla and English.
      ["sa-yt", "ট্রু নিউজ (YouTube)", "YouTube channel", "youtube.com/@truenewsbd", "", "Bangla", [], [], [], false, true, "ct-landscape", "Standard news", ["#TrueNews", "#BangladeshNews"], "Immediately", "In caption", 20, "Demo", 0, ""],
      ["sa-yt-en", "True News English (YouTube)", "YouTube channel", "youtube.com/@truenewsenglish", "", "English", [], [], [], false, true, "ct-landscape", "Standard news", ["#TrueNews", "#Bangladesh"], "Immediately", "In caption", 10, "Demo", 0, ""],
      ["sa-tg", "ট্রু নিউজ টেলিগ্রাম", "Telegram channel", "@truenewsbd", "@truenewsbd", "Bangla", [], [], [], true, true, "ct-breaking", "Breaking", [], "Immediately", "In caption", 30, "Demo", 44, "2026-12-01T07:45"],
    ]),
  }),
  res({
    key: "card-templates", label: "Photocard templates", singular: "Photocard template", group: "Social media", icon: "LayoutTemplate", phase: "P1", ids: "§16",
    description: "Designs for the photocards that go out with every story: layout, size, colours, logo and footer. Make as many as you like and pick one per account or per story.",
    title: "name",
    fields: [
      text("name", "Name", LR), sel("size", "Size", Object.keys(CARD_SIZES), LR), sel("layout", "Layout", CARD_LAYOUTS, LR),
      color("primary", "Main colour", L), color("accent", "Accent colour"), color("ink", "Headline colour"), color("paper", "Panel colour"),
      num("fontScale", "Headline size (%)"), num("overlay", "Photo darkening (%)"), sel("logo", "Logo position", ["Top left", "Top right", "Bottom left", "Bottom right", "Hidden"]),
      bool("showCategory", "Show section"), bool("showDate", "Show date"), bool("showWebsite", "Show website"), text("footer", "Footer text"), text("badge", "Badge text (e.g. ব্রেকিং)"),
      bool("isDefault", "Default template", L),
    ],
    seed: rows(["id", "name", "size", "layout", "primary", "accent", "ink", "paper", "fontScale", "overlay", "logo", "showCategory", "showDate", "showWebsite", "footer", "badge", "isDefault"], [
      ["ct-truenews", "True News (house photocard)", "Portrait 1080×1350", "True News", "#D7141A", "#FFFFFF", "#FFFFFF", "#D7141A", 100, 0, "Bottom left", true, true, true, "www.truenews.press", "", true],
      ["ct-classic", "Classic red (square)", "Square 1080×1080", "Classic", "#D40000", "#FFD400", "#111111", "#FFFFFF", 100, 0, "Top left", true, true, true, "truenews.press", "", false],
      ["ct-breaking", "Breaking news", "Square 1080×1080", "Breaking", "#D40000", "#FFFFFF", "#FFFFFF", "#111111", 110, 55, "Top left", false, true, true, "truenews.press", "ব্রেকিং", false],
      ["ct-portrait", "Instagram portrait", "Portrait 1080×1350", "Bold band", "#D40000", "#FFD400", "#FFFFFF", "#D40000", 105, 10, "Top right", true, true, true, "বিস্তারিত: truenews.press", "", false],
      ["ct-minimal", "Minimal white", "Square 1080×1080", "Minimal", "#D40000", "#1D4ED8", "#111111", "#FFFFFF", 95, 0, "Bottom left", true, true, true, "truenews.press", "", false],
      ["ct-quote", "Quote / opinion", "Square 1080×1080", "Quote", "#1F2937", "#D40000", "#FFFFFF", "#1F2937", 100, 70, "Bottom left", true, false, true, "truenews.press/opinion", "", false],
      ["ct-landscape", "Landscape (X, LinkedIn)", "Landscape 1200×630", "Classic", "#D40000", "#FFD400", "#111111", "#FFFFFF", 90, 0, "Top left", true, true, true, "truenews.press", "", false],
      ["ct-split", "Split panel", "Landscape 1200×630", "Split", "#0F172A", "#D40000", "#FFFFFF", "#0F172A", 95, 0, "Bottom left", true, true, true, "truenews.press", "", false],
      ["ct-story", "Story / Reels cover", "Story 1080×1920", "Bold band", "#D40000", "#FFD400", "#FFFFFF", "#D40000", 120, 25, "Top left", true, true, true, "লিংক বায়োতে · truenews.press", "", false],
    ]),
  }),
  res({
    key: "social-posts", label: "Social post queue", singular: "Social post", group: "Social media", icon: "Share2", phase: "P1", ids: "AUT-18 · ENG-03 · §16 §23",
    description: "Every photocard and caption sent to social media: scheduled, posted, simulated (demo) or failed with the reason. Failed posts can be retried.",
    title: "title", status: "status",
    fields: [
      text("title", "Story", LR), rel("account", "Account", "social-accounts", L), sel("platform", "Network", PLATFORM_LABELS, L), area("caption", "Caption", { required: true }),
      text("story", "Story ID"), url("link", "Link"), rel("template", "Template", "card-templates"), text("cardRef", "Photocard"), sel("kind", "Post type", ["Photocard", "Video"], L), url("videoUrl", "Video"),
      dt("scheduledAt", "Post at", L), dt("postedAt", "Posted at"), sel("status", "Status", ["Scheduled", "Posting", "Posted", "Simulated", "Failed", "Cancelled", "Awaiting approval"], L),
      url("remoteUrl", "Post URL"), text("error", "Error"), num("reach", "Reach", L), num("clicks", "Clicks", L),
    ],
    actions: [
      { label: "Post now", set: { status: "Scheduled", scheduledAt: "" }, when: ["Failed", "Cancelled", "Awaiting approval"], tone: "primary" },
      { label: "Cancel", set: { status: "Cancelled" }, when: ["Scheduled", "Awaiting approval"], tone: "danger" },
    ],
    seed: rows(["title", "account", "platform", "caption", "story", "link", "template", "scheduledAt", "postedAt", "status", "remoteUrl", "error", "reach", "clicks"], [
      ["উপকূলে ঘূর্ণিঝড় সতর্কসংকেত, খোলা হচ্ছে আশ্রয়কেন্দ্র", "sa-fb-bn", "Facebook Page", "উপকূলে ঘূর্ণিঝড় সতর্কসংকেত, খোলা হচ্ছে আশ্রয়কেন্দ্র। বিস্তারিত কমেন্টে।\n#TrueNews #বাংলাদেশ", "100101", "https://truenews.press/national/100101/coastal-cyclone-shelters", "ct-breaking", "2026-12-01T08:10", "2026-12-01T08:10", "Simulated", "", "", 18402, 1240],
      ["Coastal districts open cyclone shelters", "sa-x", "X (Twitter)", "Coastal districts open cyclone shelters as signal rises. https://truenews.press/en/national/200101/coastal-cyclone-shelters #Bangladesh", "200101", "https://truenews.press/en/national/200101/coastal-cyclone-shelters", "ct-landscape", "2026-12-01T08:25", "", "Failed", "", "Demo account: connect X to post for real.", 0, 0],
      ["Freelancing training spreads beyond Dhaka", "sa-li", "LinkedIn Page", "Freelancing training is reaching district towns. What it means for young people outside Dhaka.", "200105", "https://truenews.press/en/technology/200105/freelancing-training-districts", "ct-split", "2026-12-01T15:00", "", "Scheduled", "", "", 0, 0],
    ]),
  }),
];
