export type Lang = "bn" | "en";
export const LANGS: Lang[] = ["bn", "en"];

export function isLang(x: string): x is Lang {
  return x === "bn" || x === "en";
}

/** Build an edition-aware path. Bangla lives at the root, English under /en (decision D2). */
export function href(lang: Lang, path = "/"): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  if (lang === "en") return p === "/" ? "/en" : `/en${p}`;
  return p;
}

/** Path of the same page in the other edition. Article URLs carry edition-specific IDs, so they fall back to the edition home. */
export function otherEditionPath(lang: Lang, pathname: string): string {
  const bare = lang === "en" ? pathname.replace(/^\/en/, "") || "/" : pathname;
  const isArticle = /^\/[a-z-]+\/\d{6}\//.test(bare);
  const target: Lang = lang === "bn" ? "en" : "bn";
  return href(target, isArticle ? "/" : bare);
}

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export function num(lang: Lang, n: number | string): string {
  const s = String(n);
  return lang === "bn" ? s.replace(/\d/g, (d) => BN_DIGITS[Number(d)]) : s;
}

const TZ = "Asia/Dhaka";
// ICU prints AM/PM even in Bangla; newsroom style uses the Bangla words.
const bnPeriod = (lang: Lang, s: string) => (lang === "bn" ? s.replace(/\bAM\b/, "পূর্বাহ্ণ").replace(/\bPM\b/, "অপরাহ্ণ").replace(" এ ", ", ") : s);

export function fmtDateTime(lang: Lang, iso: string): string {
  return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
    timeZone: TZ,
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso)).replace(/(.*)/, (m) => bnPeriod(lang, m));
}

export function fmtDate(lang: Lang, iso: string | Date): string {
  return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
    timeZone: TZ,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(typeof iso === "string" ? new Date(iso) : iso);
}

export function fmtTime(lang: Lang, iso: string): string {
  return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
    timeZone: TZ,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso)).replace(/(.*)/, (m) => bnPeriod(lang, m));
}

const BN_MONTHS = ["বৈশাখ", "জ্যৈষ্ঠ", "আষাঢ়", "শ্রাবণ", "ভাদ্র", "আশ্বিন", "কার্তিক", "অগ্রহায়ণ", "পৌষ", "মাঘ", "ফাল্গুন", "চৈত্র"];
const BN_MONTHS_EN = ["Boishakh", "Jyoishtho", "Asharh", "Shrabon", "Bhadro", "Ashwin", "Kartik", "Ogrohayon", "Poush", "Magh", "Falgun", "Choitro"];

/** Bangla calendar date (Bangladesh's revised calendar: 1 Boishakh = 14 April). */
export function bongabdo(lang: Lang, date: Date): string {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" })
    .format(date)
    .split("-")
    .map(Number);
  const startYear = m > 4 || (m === 4 && d >= 14) ? y : y - 1;
  let days = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(startYear, 3, 14)) / 86400000);
  const nextYear = startYear + 1;
  const leap = (nextYear % 4 === 0 && nextYear % 100 !== 0) || nextYear % 400 === 0;
  const lengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, leap ? 30 : 29, 30];
  let mi = 0;
  while (days >= lengths[mi]) {
    days -= lengths[mi];
    mi++;
  }
  const year = startYear - 593;
  return lang === "bn"
    ? `${num("bn", days + 1)} ${BN_MONTHS[mi]} ${num("bn", year)}`
    : `${days + 1} ${BN_MONTHS_EN[mi]} ${year}`;
}

/** Hijri date. Bangladesh follows local moon sighting, so this is shown as approximate. */
export function hijri(lang: Lang, date: Date): string {
  const parts = new Intl.DateTimeFormat(lang === "bn" ? "bn-BD-u-ca-islamic-umalqura" : "en-GB-u-ca-islamic-umalqura", {
    timeZone: TZ,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("day")} ${get("month")} ${get("year")} ${lang === "bn" ? "হিজরি" : "AH"}`;
}

export const dict = {
  bn: {
    siteName: "ট্রু নিউজ",
    tagline: "সত্য খবর, যাচাই করা খবর",
    sample: "টেমপ্লেট প্রিভিউ: সব সংবাদ ও তথ্য নমুনা, বাস্তব নয়।",
    latest: "সর্বশেষ",
    topStories: "শীর্ষ সংবাদ",
    editorsChoice: "সম্পাদকের পছন্দ",
    breaking: "ব্রেকিং",
    developing: "চলমান",
    pause: "থামান",
    play: "চালান",
    tv: "ট্রু নিউজ টিভি",
    factCheck: "ফ্যাক্ট চেক",
    country: "সারাদেশ",
    opinion: "মতামত",
    search: "খুঁজুন",
    searchPlaceholder: "শিরোনাম, বিষয় বা জেলার নাম লিখুন",
    noResults: "কোনো ফল পাওয়া যায়নি। অন্য শব্দে খুঁজে দেখুন।",
    readMore: "বিস্তারিত",
    published: "প্রকাশ",
    updated: "আপডেট",
    minRead: "মিনিটে পড়ুন",
    share: "শেয়ার করুন",
    copyLink: "লিংক কপি",
    copied: "কপি হয়েছে",
    related: "আরও পড়ুন",
    correction: "সংশোধনী",
    sponsored: "স্পন্সরড",
    opinionNote: "এই লেখার মতামত লেখকের নিজস্ব; ট্রু নিউজের অবস্থান নয়।",
    aiNote: "এই লেখার কিছু অংশ প্রস্তুতে এআই সহায়তা নেওয়া হয়েছে এবং সম্পাদক তা যাচাই করেছেন।",
    reportError: "ভুল তথ্য জানান",
    readOther: "Read in English",
    divisions: "বিভাগ",
    districts: "জেলা",
    allDistricts: "৮ বিভাগ, ৬৪ জেলা",
    shows: "অনুষ্ঠান",
    episodes: "পর্ব",
    live: "লাইভ",
    liveUpdates: "লাইভ আপডেট",
    pinned: "সংক্ষেপে",
    claim: "দাবি",
    claimSource: "দাবির উৎস",
    verdict: "রায়",
    method: "যেভাবে যাচাই করেছি",
    evidence: "প্রমাণ",
    corrections: "সংশোধনী ও প্রত্যাহার",
    archive: "আর্কাইভ",
    sendNews: "খবর পাঠান",
    complaints: "অভিযোগ ও সংশোধনের অনুরোধ",
    advertise: "বিজ্ঞাপন দিন",
    about: "আমাদের সম্পর্কে",
    editorialPolicy: "সম্পাদকীয় নীতি",
    privacy: "গোপনীয়তা নীতি",
    terms: "ব্যবহারের শর্ত",
    accessibility: "অ্যাক্সেসিবিলিটি",
    ownership: "মালিকানা ও প্রকাশক",
    factPolicy: "ফ্যাক্ট-চেক নীতি",
    aiPolicy: "এআই ব্যবহার নীতি",
    becomeCorrespondent: "প্রতিনিধি হোন",
    editor: "সম্পাদক",
    publisher: "প্রকাশক",
    registration: "অনলাইন পোর্টাল নিবন্ধন: আবেদন প্রক্রিয়াধীন (নমুনা)",
    advertisement: "বিজ্ঞাপন",
    newsletter: "প্রতিদিন সকালে খবরের সারসংক্ষেপ পেতে",
    viewAll: "সব দেখুন",
    menu: "মেনু",
    home: "প্রচ্ছদ",
    submit: "পাঠান",
  },
  en: {
    siteName: "True News",
    tagline: "True news, verified news",
    sample: "Template preview: every story and figure here is sample content, not real news.",
    latest: "Latest",
    topStories: "Top stories",
    editorsChoice: "Editor's choice",
    breaking: "Breaking",
    developing: "Developing",
    pause: "Pause",
    play: "Play",
    tv: "True News TV",
    factCheck: "Fact Check",
    country: "Bangladesh",
    opinion: "Opinion",
    search: "Search",
    searchPlaceholder: "Search headlines, topics or districts",
    noResults: "No results. Try different words.",
    readMore: "Read more",
    published: "Published",
    updated: "Updated",
    minRead: "min read",
    share: "Share",
    copyLink: "Copy link",
    copied: "Copied",
    related: "Related",
    correction: "Correction",
    sponsored: "Sponsored",
    opinionNote: "The views expressed are the author's own and not those of True News.",
    aiNote: "Parts of this article were prepared with AI assistance and checked by an editor.",
    reportError: "Report an error",
    readOther: "বাংলায় পড়ুন",
    divisions: "Divisions",
    districts: "Districts",
    allDistricts: "8 divisions, 64 districts",
    shows: "Shows",
    episodes: "Episodes",
    live: "Live",
    liveUpdates: "Live updates",
    pinned: "Summary",
    claim: "Claim",
    claimSource: "Claim source",
    verdict: "Verdict",
    method: "How we checked",
    evidence: "Evidence",
    corrections: "Corrections and retractions",
    archive: "Archive",
    sendNews: "Send us news",
    complaints: "Complaints and corrections",
    advertise: "Advertise",
    about: "About us",
    editorialPolicy: "Editorial policy",
    privacy: "Privacy policy",
    terms: "Terms of use",
    accessibility: "Accessibility",
    ownership: "Ownership and publisher",
    factPolicy: "Fact-checking policy",
    aiPolicy: "AI usage policy",
    becomeCorrespondent: "Become a correspondent",
    editor: "Editor",
    publisher: "Publisher",
    registration: "Online portal registration: application in progress (sample)",
    advertisement: "Advertisement",
    newsletter: "Get the morning briefing every day",
    viewAll: "View all",
    menu: "Menu",
    home: "Home",
    submit: "Submit",
  },
};

export type Dict = { [K in keyof (typeof dict)["bn"]]: string };
export function t(lang: Lang): Dict {
  return dict[lang];
}
