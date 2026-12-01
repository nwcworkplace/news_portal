import type { Lang } from "./i18n";
import { fillerArticles, moreFillerArticles } from "./filler";

// All content in this file is SAMPLE content for the template. It is not real news.

export type L10n = { bn: string; en: string };

export type Category = { slug: string; name: L10n; inEnglish: boolean };

export const categories: Category[] = [
  { slug: "national", name: { bn: "জাতীয়", en: "National" }, inEnglish: true },
  { slug: "politics", name: { bn: "রাজনীতি", en: "Politics" }, inEnglish: true },
  { slug: "economy", name: { bn: "অর্থনীতি", en: "Economy" }, inEnglish: true },
  { slug: "international", name: { bn: "আন্তর্জাতিক", en: "International" }, inEnglish: true },
  { slug: "country", name: { bn: "সারাদেশ", en: "Bangladesh" }, inEnglish: true },
  { slug: "sports", name: { bn: "খেলা", en: "Sports" }, inEnglish: false },
  { slug: "entertainment", name: { bn: "বিনোদন", en: "Entertainment" }, inEnglish: false },
  { slug: "education", name: { bn: "শিক্ষা", en: "Education" }, inEnglish: true },
  { slug: "health", name: { bn: "স্বাস্থ্য", en: "Health" }, inEnglish: false },
  { slug: "technology", name: { bn: "প্রযুক্তি", en: "Technology" }, inEnglish: true },
  { slug: "environment", name: { bn: "পরিবেশ", en: "Environment" }, inEnglish: true },
  { slug: "probash", name: { bn: "প্রবাস", en: "Diaspora" }, inEnglish: true },
  { slug: "opinion", name: { bn: "মতামত", en: "Opinion" }, inEnglish: true },
  { slug: "fact-check", name: { bn: "ফ্যাক্ট চেক", en: "Fact Check" }, inEnglish: true },
];

export const navCategories = ["national", "politics", "economy", "country", "international", "sports", "education", "technology", "opinion"];

export type District = { slug: string; name: L10n };
export type Division = { slug: string; name: L10n; districts: District[] };

const d = (slug: string, bn: string, en: string): District => ({ slug, name: { bn, en } });

export const divisions: Division[] = [
  {
    slug: "dhaka", name: { bn: "ঢাকা", en: "Dhaka" },
    districts: [d("dhaka", "ঢাকা", "Dhaka"), d("faridpur", "ফরিদপুর", "Faridpur"), d("gazipur", "গাজীপুর", "Gazipur"), d("gopalganj", "গোপালগঞ্জ", "Gopalganj"), d("kishoreganj", "কিশোরগঞ্জ", "Kishoreganj"), d("madaripur", "মাদারীপুর", "Madaripur"), d("manikganj", "মানিকগঞ্জ", "Manikganj"), d("munshiganj", "মুন্সীগঞ্জ", "Munshiganj"), d("narayanganj", "নারায়ণগঞ্জ", "Narayanganj"), d("narsingdi", "নরসিংদী", "Narsingdi"), d("rajbari", "রাজবাড়ী", "Rajbari"), d("shariatpur", "শরীয়তপুর", "Shariatpur"), d("tangail", "টাঙ্গাইল", "Tangail")],
  },
  {
    slug: "chattogram", name: { bn: "চট্টগ্রাম", en: "Chattogram" },
    districts: [d("bandarban", "বান্দরবান", "Bandarban"), d("brahmanbaria", "ব্রাহ্মণবাড়িয়া", "Brahmanbaria"), d("chandpur", "চাঁদপুর", "Chandpur"), d("chattogram", "চট্টগ্রাম", "Chattogram"), d("cumilla", "কুমিল্লা", "Cumilla"), d("coxs-bazar", "কক্সবাজার", "Cox's Bazar"), d("feni", "ফেনী", "Feni"), d("khagrachhari", "খাগড়াছড়ি", "Khagrachhari"), d("lakshmipur", "লক্ষ্মীপুর", "Lakshmipur"), d("noakhali", "নোয়াখালী", "Noakhali"), d("rangamati", "রাঙ্গামাটি", "Rangamati")],
  },
  {
    slug: "rajshahi", name: { bn: "রাজশাহী", en: "Rajshahi" },
    districts: [d("bogura", "বগুড়া", "Bogura"), d("joypurhat", "জয়পুরহাট", "Joypurhat"), d("naogaon", "নওগাঁ", "Naogaon"), d("natore", "নাটোর", "Natore"), d("chapainawabganj", "চাঁপাইনবাবগঞ্জ", "Chapainawabganj"), d("pabna", "পাবনা", "Pabna"), d("rajshahi", "রাজশাহী", "Rajshahi"), d("sirajganj", "সিরাজগঞ্জ", "Sirajganj")],
  },
  {
    slug: "khulna", name: { bn: "খুলনা", en: "Khulna" },
    districts: [d("bagerhat", "বাগেরহাট", "Bagerhat"), d("chuadanga", "চুয়াডাঙ্গা", "Chuadanga"), d("jashore", "যশোর", "Jashore"), d("jhenaidah", "ঝিনাইদহ", "Jhenaidah"), d("khulna", "খুলনা", "Khulna"), d("kushtia", "কুষ্টিয়া", "Kushtia"), d("magura", "মাগুরা", "Magura"), d("meherpur", "মেহেরপুর", "Meherpur"), d("narail", "নড়াইল", "Narail"), d("satkhira", "সাতক্ষীরা", "Satkhira")],
  },
  {
    slug: "barishal", name: { bn: "বরিশাল", en: "Barishal" },
    districts: [d("barguna", "বরগুনা", "Barguna"), d("barishal", "বরিশাল", "Barishal"), d("bhola", "ভোলা", "Bhola"), d("jhalokati", "ঝালকাঠি", "Jhalokati"), d("patuakhali", "পটুয়াখালী", "Patuakhali"), d("pirojpur", "পিরোজপুর", "Pirojpur")],
  },
  {
    slug: "sylhet", name: { bn: "সিলেট", en: "Sylhet" },
    districts: [d("habiganj", "হবিগঞ্জ", "Habiganj"), d("moulvibazar", "মৌলভীবাজার", "Moulvibazar"), d("sunamganj", "সুনামগঞ্জ", "Sunamganj"), d("sylhet", "সিলেট", "Sylhet")],
  },
  {
    slug: "rangpur", name: { bn: "রংপুর", en: "Rangpur" },
    districts: [d("dinajpur", "দিনাজপুর", "Dinajpur"), d("gaibandha", "গাইবান্ধা", "Gaibandha"), d("kurigram", "কুড়িগ্রাম", "Kurigram"), d("lalmonirhat", "লালমনিরহাট", "Lalmonirhat"), d("nilphamari", "নীলফামারী", "Nilphamari"), d("panchagarh", "পঞ্চগড়", "Panchagarh"), d("rangpur", "রংপুর", "Rangpur"), d("thakurgaon", "ঠাকুরগাঁও", "Thakurgaon")],
  },
  {
    slug: "mymensingh", name: { bn: "ময়মনসিংহ", en: "Mymensingh" },
    districts: [d("jamalpur", "জামালপুর", "Jamalpur"), d("mymensingh", "ময়মনসিংহ", "Mymensingh"), d("netrokona", "নেত্রকোনা", "Netrokona"), d("sherpur", "শেরপুর", "Sherpur")],
  },
];

export const allDistricts = divisions.flatMap((dv) => dv.districts.map((ds) => ({ ...ds, division: dv })));
export const findDistrict = (slug: string) => allDistricts.find((x) => x.slug === slug);

export type Author = { slug: string; name: L10n; role: L10n; bio: L10n; generic?: boolean };

export const authors: Author[] = [
  { slug: "staff", generic: true, name: { bn: "নিজস্ব প্রতিবেদক", en: "Staff Correspondent" }, role: { bn: "ট্রু নিউজ", en: "True News" }, bio: { bn: "ট্রু নিউজের নিজস্ব প্রতিবেদক দল।", en: "The True News reporting team." } },
  { slug: "district", generic: true, name: { bn: "জেলা প্রতিনিধি", en: "District Correspondent" }, role: { bn: "সারাদেশ ডেস্ক", en: "Bangladesh desk" }, bio: { bn: "দেশের ৬৪ জেলায় ট্রু নিউজের প্রতিনিধিরা।", en: "True News correspondents across 64 districts." } },
  { slug: "nadia-hasan", name: { bn: "নাদিয়া হাসান", en: "Nadia Hasan" }, role: { bn: "জ্যেষ্ঠ প্রতিবেদক, অর্থনীতি", en: "Senior Reporter, Economy" }, bio: { bn: "নমুনা প্রোফাইল। অর্থনীতি ও বাণিজ্য বিষয়ে প্রতিবেদন করেন।", en: "Sample profile. Covers the economy and trade." } },
  { slug: "rafi-karim", name: { bn: "রাফি করিম", en: "Rafi Karim" }, role: { bn: "ফ্যাক্ট চেকার", en: "Fact Checker" }, bio: { bn: "নমুনা প্রোফাইল। ভাইরাল দাবি ও ছবি যাচাই করেন।", en: "Sample profile. Verifies viral claims and images." } },
  { slug: "sumaiya-akter", name: { bn: "সুমাইয়া আক্তার", en: "Sumaiya Akter" }, role: { bn: "প্রতিবেদক, শিক্ষা", en: "Reporter, Education" }, bio: { bn: "নমুনা প্রোফাইল। শিক্ষা ও ভর্তি বিষয়ে লেখেন।", en: "Sample profile. Writes on education and admissions." } },
  { slug: "mahfuz-rahman", name: { bn: "মাহফুজ রহমান", en: "Mahfuz Rahman" }, role: { bn: "কলাম লেখক", en: "Columnist" }, bio: { bn: "নমুনা প্রোফাইল। গণমাধ্যম ও সমাজ নিয়ে লেখেন।", en: "Sample profile. Writes on media and society." } },
];
export const findAuthor = (slug: string) => authors.find((a) => a.slug === slug);

export type Rating = "true" | "mostly-true" | "partly-true" | "misleading" | "false" | "unverified" | "satire";
export const ratings: Record<Rating, { label: L10n; tone: string; meaning: L10n }> = {
  true: { label: { bn: "সত্য", en: "True" }, tone: "bg-emerald-700", meaning: { bn: "নির্ভরযোগ্য প্রমাণে সমর্থিত", en: "Supported by reliable evidence" } },
  "mostly-true": { label: { bn: "প্রায় সত্য", en: "Mostly true" }, tone: "bg-emerald-600", meaning: { bn: "মূলত সঠিক, ছোটখাটো ঘাটতি আছে", en: "Generally accurate, with minor omissions" } },
  "partly-true": { label: { bn: "আংশিক সত্য", en: "Partly true" }, tone: "bg-amber-600", meaning: { bn: "সঠিক ও ভুল দুই উপাদানই আছে", en: "Contains both accurate and inaccurate elements" } },
  misleading: { label: { bn: "বিভ্রান্তিকর", en: "Misleading" }, tone: "bg-orange-700", meaning: { bn: "বাস্তবতা সম্পর্কে ভুল ধারণা তৈরি করে", en: "Creates a materially incorrect impression" } },
  false: { label: { bn: "মিথ্যা", en: "False" }, tone: "bg-brand", meaning: { bn: "নির্ভরযোগ্য প্রমাণের বিপরীত", en: "Contradicted by reliable evidence" } },
  unverified: { label: { bn: "যাচাই করা যায়নি", en: "Unverified" }, tone: "bg-slate-600", meaning: { bn: "সিদ্ধান্তে পৌঁছানোর মতো প্রমাণ নেই", en: "Insufficient evidence to reach a conclusion" } },
  satire: { label: { bn: "ব্যঙ্গ", en: "Satire" }, tone: "bg-violet-700", meaning: { bn: "রসিকতা বা ব্যঙ্গ, সংবাদ নয়", en: "Humorous or satirical rather than factual" } },
};

export type ArticleType = "news" | "feature" | "explainer" | "opinion" | "factcheck" | "video" | "sponsored";

export type Article = {
  id: number;
  lang: Lang;
  slug: string;
  section: string;
  title: string;
  shoulder?: string;
  summary: string;
  body: string[];
  author: string;
  district?: string;
  tags: string[];
  type: ArticleType;
  breaking?: boolean;
  exclusive?: boolean;
  aiAssisted?: boolean;
  published: string;
  updated?: string;
  tone: [string, string];
  caption: string;
  counterpart?: number;
  correction?: { date: string; text: string };
  factcheck?: { claim: string; source: string; rating: Rating; method: string; evidence: string[] };
  sponsor?: string;
  show?: string;
};

const PHOTO = { bn: "ছবি: ট্রু নিউজ (নমুনা)", en: "Photo: True News (sample)" };

const baseArticles: Article[] = [
  {
    id: 100101, lang: "bn", slug: "coastal-cyclone-shelters", section: "national", counterpart: 200101, breaking: true,
    shoulder: "উপকূলীয় জেলায় প্রস্তুতি",
    title: "উপকূলে ঘূর্ণিঝড় সতর্কসংকেত, খোলা হচ্ছে আশ্রয়কেন্দ্র",
    summary: "সতর্কসংকেতের পর উপকূলের জেলাগুলোতে আশ্রয়কেন্দ্র প্রস্তুত রাখা হয়েছে। স্বেচ্ছাসেবকেরা মাইকিং করে মানুষকে নিরাপদ স্থানে যেতে বলছেন।",
    body: [
      "সমুদ্রবন্দরগুলোকে সতর্কসংকেত দেখাতে বলার পর উপকূলীয় জেলাগুলোতে আশ্রয়কেন্দ্র খুলে দেওয়ার প্রস্তুতি নেওয়া হয়েছে। জেলা প্রশাসনের নিয়ন্ত্রণকক্ষ সার্বক্ষণিক খোলা রাখা হয়েছে।",
      "স্থানীয় স্বেচ্ছাসেবকেরা গ্রামে গ্রামে মাইকিং করে মানুষকে নিরাপদ আশ্রয়ে যাওয়ার অনুরোধ জানাচ্ছেন। মাছ ধরার নৌকাগুলোকে উপকূলের কাছে নিরাপদে থাকতে বলা হয়েছে।",
      "ট্রু নিউজ পরিস্থিতির ওপর নজর রাখছে। সর্বশেষ তথ্যের জন্য আমাদের লাইভ আপডেট দেখুন।",
    ],
    author: "district", district: "patuakhali", tags: ["ঘূর্ণিঝড়", "উপকূল", "দুর্যোগ"], type: "news",
    published: "2026-12-01T07:40:00+06:00", updated: "2026-12-01T10:15:00+06:00", tone: ["#0F3D5C", "#1E6B8F"], caption: PHOTO.bn,
  },
  {
    id: 200101, lang: "en", slug: "coastal-cyclone-shelters", section: "national", counterpart: 100101, breaking: true,
    shoulder: "Coastal preparedness",
    title: "Coastal districts open cyclone shelters as warning signal is raised",
    summary: "Shelters are being readied across coastal districts after the warning signal was raised, while volunteers urge residents to move to safety.",
    body: [
      "Coastal districts are preparing to open cyclone shelters after seaports were told to hoist warning signals. District control rooms are staffed around the clock.",
      "Local volunteers are going village to village with loudspeakers, asking people to move to shelters. Fishing boats have been told to stay close to shore.",
      "True News is following the situation. See our live updates for the latest information.",
    ],
    author: "district", district: "patuakhali", tags: ["cyclone", "coast", "disaster"], type: "news",
    published: "2026-12-01T08:05:00+06:00", updated: "2026-12-01T10:20:00+06:00", tone: ["#0F3D5C", "#1E6B8F"], caption: PHOTO.en,
  },
  {
    id: 100102, lang: "bn", slug: "exporters-seek-new-incentives", section: "economy", counterpart: 200102,
    shoulder: "রপ্তানি",
    title: "নতুন বাজারে রপ্তানি বাড়াতে প্রণোদনার দাবি ব্যবসায়ীদের",
    summary: "রপ্তানিকারকেরা বলছেন, প্রচলিত বাজারের বাইরে যেতে হলে নীতি সহায়তা ও দ্রুত বন্দরসেবা দরকার।",
    body: [
      "রাজধানীতে আয়োজিত এক মতবিনিময় সভায় রপ্তানিকারকেরা নতুন বাজারে প্রবেশের জন্য বিশেষ প্রণোদনার দাবি জানিয়েছেন। তাঁরা বলেন, পণ্যের বৈচিত্র্য বাড়াতে স্বল্পসুদের ঋণ জরুরি।",
      "সভায় বন্দরে পণ্য খালাসে সময় কমানো এবং অনলাইনে সনদ দেওয়ার ব্যবস্থা দ্রুত চালুর প্রস্তাবও আসে।",
    ],
    author: "nadia-hasan", district: "dhaka", tags: ["রপ্তানি", "বাণিজ্য"], type: "news",
    published: "2026-11-30T18:20:00+06:00", updated: "2026-12-01T09:00:00+06:00", tone: ["#3B2F2F", "#7A4B3A"], caption: PHOTO.bn,
    correction: { date: "2026-12-01T09:00:00+06:00", text: "এই প্রতিবেদনের আগের সংস্করণে সভার তারিখ ভুল লেখা হয়েছিল। তা সংশোধন করা হয়েছে।" },
  },
  {
    id: 200102, lang: "en", slug: "exporters-seek-new-incentives", section: "economy", counterpart: 100102,
    shoulder: "Exports",
    title: "Exporters call for new incentives to reach more markets",
    summary: "Exporters say policy support and faster port services are needed to move beyond traditional markets.",
    body: [
      "At a meeting in Dhaka, exporters asked for targeted incentives to enter new markets. Low-interest credit is essential to diversify products, they said.",
      "Participants also proposed cutting cargo clearance times at ports and moving certificates online.",
    ],
    author: "nadia-hasan", district: "dhaka", tags: ["exports", "trade"], type: "news",
    published: "2026-11-30T19:00:00+06:00", updated: "2026-12-01T09:05:00+06:00", tone: ["#3B2F2F", "#7A4B3A"], caption: PHOTO.en,
    correction: { date: "2026-12-01T09:05:00+06:00", text: "An earlier version of this report gave the wrong date for the meeting. This has been corrected." },
  },
  {
    id: 100103, lang: "bn", slug: "university-admission-applications", section: "education", counterpart: 200103,
    shoulder: "ভর্তি",
    title: "বিশ্ববিদ্যালয় ভর্তির আবেদন শুরু আগামী সপ্তাহে",
    summary: "অনলাইনে আবেদন নেওয়া হবে। আবেদনের আগে শিক্ষার্থীদের যোগ্যতার শর্ত ভালোভাবে দেখে নিতে বলা হয়েছে।",
    body: [
      "আগামী সপ্তাহ থেকে স্নাতক প্রথম বর্ষে ভর্তির আবেদন নেওয়া শুরু হবে। আবেদন করতে হবে অনলাইনে, আর ফি দেওয়া যাবে মোবাইল ব্যাংকিংয়ে।",
      "ভর্তি কমিটি জানিয়েছে, ভুল তথ্য দিলে আবেদন বাতিল হতে পারে। তাই আবেদনের আগে নির্দেশিকা পড়ে নেওয়ার পরামর্শ দেওয়া হয়েছে।",
    ],
    author: "sumaiya-akter", district: "dhaka", tags: ["ভর্তি", "বিশ্ববিদ্যালয়"], type: "explainer",
    published: "2026-12-01T06:30:00+06:00", tone: ["#24452E", "#3E7A4F"], caption: PHOTO.bn,
  },
  {
    id: 200103, lang: "en", slug: "university-admission-applications", section: "education", counterpart: 100103,
    shoulder: "Admissions",
    title: "University admission applications open next week",
    summary: "Applications will be taken online. Students are advised to check the eligibility rules first.",
    body: [
      "Applications for first-year undergraduate admission open next week. Students apply online and can pay the fee through mobile banking.",
      "The admission committee says applications with incorrect information may be cancelled, so students should read the guidelines first.",
    ],
    author: "sumaiya-akter", district: "dhaka", tags: ["admissions", "universities"], type: "explainer",
    published: "2026-12-01T07:00:00+06:00", tone: ["#24452E", "#3E7A4F"], caption: PHOTO.en,
  },
  {
    id: 100104, lang: "bn", slug: "school-cricket-rajshahi-champions", section: "sports",
    title: "জাতীয় স্কুল ক্রিকেটে চ্যাম্পিয়ন রাজশাহী বিভাগ",
    summary: "শেষ ওভারের রোমাঞ্চকর ফাইনালে জিতেছে রাজশাহী বিভাগের দল।",
    body: [
      "জাতীয় স্কুল ক্রিকেটের ফাইনালে শেষ ওভারে জয় তুলে নিয়েছে রাজশাহী বিভাগের দল। টুর্নামেন্টে আটটি বিভাগের দল অংশ নেয়।",
      "আয়োজকেরা জানান, এবারের আসর থেকে কয়েকজন খেলোয়াড়কে বয়সভিত্তিক দলের প্রশিক্ষণে ডাকা হবে।",
    ],
    author: "staff", district: "rajshahi", tags: ["ক্রিকেট", "স্কুল"], type: "news",
    published: "2026-11-30T20:10:00+06:00", tone: ["#1F3A1F", "#4C8A3A"], caption: PHOTO.bn,
  },
  {
    id: 100105, lang: "bn", slug: "freelancing-training-districts", section: "technology", counterpart: 200105,
    title: "জেলা শহরে ছড়িয়ে পড়ছে ফ্রিল্যান্সিং প্রশিক্ষণ",
    summary: "যশোরসহ কয়েকটি জেলায় তরুণদের জন্য বিনা মূল্যে ডিজিটাল দক্ষতার প্রশিক্ষণ চলছে।",
    body: [
      "রাজধানীর বাইরে এখন জেলা শহরেও ফ্রিল্যান্সিং ও ডিজিটাল দক্ষতার প্রশিক্ষণ জনপ্রিয় হচ্ছে। যশোরের একটি কেন্দ্রে প্রতি মাসে শতাধিক তরুণ প্রশিক্ষণ নিচ্ছেন।",
      "প্রশিক্ষকেরা বলছেন, ইন্টারনেটের গতি ও বিদ্যুৎ সরবরাহ স্থিতিশীল থাকলে জেলা শহর থেকেও আন্তর্জাতিক কাজ পাওয়া সম্ভব।",
    ],
    author: "district", district: "jashore", tags: ["ফ্রিল্যান্সিং", "তরুণ"], type: "feature",
    published: "2026-11-30T15:00:00+06:00", tone: ["#2B2850", "#4B4FA0"], caption: PHOTO.bn,
  },
  {
    id: 200105, lang: "en", slug: "freelancing-training-districts", section: "technology", counterpart: 100105,
    title: "Freelancing training spreads beyond Dhaka",
    summary: "Free digital-skills courses for young people are running in Jashore and other districts.",
    body: [
      "Freelancing and digital-skills training is growing in district towns. One centre in Jashore trains more than a hundred young people a month.",
      "Trainers say reliable internet and electricity are what make international work possible from outside the capital.",
    ],
    author: "district", district: "jashore", tags: ["freelancing", "youth"], type: "feature",
    published: "2026-11-30T16:00:00+06:00", tone: ["#2B2850", "#4B4FA0"], caption: PHOTO.en,
  },
  {
    id: 100106, lang: "bn", slug: "tea-garden-health-centre", section: "country",
    title: "শ্রীমঙ্গলে চা শ্রমিকদের জন্য নতুন স্বাস্থ্যকেন্দ্র",
    summary: "চা বাগানের শ্রমিক ও তাঁদের পরিবারের জন্য প্রাথমিক চিকিৎসা ও মাতৃস্বাস্থ্যসেবা মিলবে।",
    body: [
      "মৌলভীবাজারের শ্রীমঙ্গলে চা শ্রমিকদের জন্য একটি নতুন স্বাস্থ্যকেন্দ্র চালু হয়েছে। এখানে প্রাথমিক চিকিৎসা, টিকা ও মাতৃস্বাস্থ্যসেবা দেওয়া হবে।",
      "স্থানীয় শ্রমিকনেতারা বলছেন, দূরের হাসপাতালে যেতে না পারায় অনেকেই চিকিৎসা নিতেন না। নতুন কেন্দ্রটি সেই দূরত্ব কমাবে।",
    ],
    author: "district", district: "moulvibazar", tags: ["চা বাগান", "স্বাস্থ্য"], type: "news",
    published: "2026-11-30T13:30:00+06:00", tone: ["#21402A", "#5C8F45"], caption: PHOTO.bn,
  },
  {
    id: 100107, lang: "bn", slug: "dhaka-air-quality-winter", section: "environment", counterpart: 200107,
    title: "শীত শুরুতেই রাজধানীর বায়ুমান নিয়ে উদ্বেগ",
    summary: "শুষ্ক মৌসুমে ধুলা ও ধোঁয়া বাড়ে। চিকিৎসকেরা শিশু ও বয়স্কদের বাড়তি সতর্কতার পরামর্শ দিচ্ছেন।",
    body: [
      "শীতের শুরুতেই রাজধানীর বাতাসে ধুলা ও ধোঁয়ার পরিমাণ বাড়তে শুরু করেছে। নির্মাণকাজ ও যানবাহনের ধোঁয়াকে এর বড় কারণ বলছেন বিশেষজ্ঞেরা।",
      "চিকিৎসকেরা বাইরে বের হলে মাস্ক ব্যবহারের এবং শ্বাসকষ্টের রোগীদের বাড়তি সতর্ক থাকার পরামর্শ দিয়েছেন।",
    ],
    author: "staff", district: "dhaka", tags: ["বায়ুদূষণ", "শীত"], type: "news",
    published: "2026-12-01T05:45:00+06:00", tone: ["#4A4A4A", "#8A8A7A"], caption: PHOTO.bn,
  },
  {
    id: 200107, lang: "en", slug: "dhaka-air-quality-winter", section: "environment", counterpart: 100107,
    title: "Air quality worries return to Dhaka as winter sets in",
    summary: "Dust and smoke rise in the dry season. Doctors advise extra care for children and older people.",
    body: [
      "Dust and smoke in Dhaka's air have started to rise with the onset of winter. Experts point to construction work and vehicle exhaust as major causes.",
      "Doctors recommend masks outdoors and extra caution for people with breathing problems.",
    ],
    author: "staff", district: "dhaka", tags: ["air pollution", "winter"], type: "news",
    published: "2026-12-01T06:15:00+06:00", tone: ["#4A4A4A", "#8A8A7A"], caption: PHOTO.en,
  },
  {
    id: 100108, lang: "bn", slug: "dengue-awareness-door-to-door", section: "health",
    title: "ডেঙ্গু প্রতিরোধে বাড়ি বাড়ি সচেতনতা কার্যক্রম",
    summary: "স্বেচ্ছাসেবকেরা জমে থাকা পানি সরানো ও লক্ষণ দেখা দিলে দ্রুত পরীক্ষা করানোর বার্তা দিচ্ছেন।",
    body: [
      "চট্টগ্রামে ডেঙ্গু প্রতিরোধে বাড়ি বাড়ি গিয়ে সচেতনতা কার্যক্রম চালাচ্ছেন স্বেচ্ছাসেবকেরা। ফুলের টব, টায়ার ও ছাদে জমে থাকা পানি সরাতে বলা হচ্ছে।",
      "জ্বর হলে দেরি না করে পরীক্ষা করানো এবং চিকিৎসকের পরামর্শ ছাড়া ওষুধ না খাওয়ার অনুরোধ জানানো হয়েছে।",
    ],
    author: "district", district: "chattogram", tags: ["ডেঙ্গু", "জনস্বাস্থ্য"], type: "news",
    published: "2026-11-30T11:00:00+06:00", tone: ["#3D1F2B", "#8A3B57"], caption: PHOTO.bn,
  },
  {
    id: 100109, lang: "bn", slug: "why-local-news-matters", section: "opinion", counterpart: 200109,
    title: "স্থানীয় সংবাদ কেন জরুরি",
    summary: "জেলা ও উপজেলার খবর না থাকলে জাতীয় আলোচনায় বড় অংশের মানুষের কথা হারিয়ে যায়।",
    body: [
      "রাজধানীকেন্দ্রিক সংবাদে দেশের বড় অংশের মানুষের দৈনন্দিন সমস্যা প্রায়ই অদৃশ্য থাকে। স্থানীয় সংবাদ সেই শূন্যতা পূরণ করে।",
      "যাচাই করা স্থানীয় খবর গুজব ঠেকাতেও কাজ করে। দুর্যোগের সময় বিশ্বাসযোগ্য তথ্যই মানুষের সবচেয়ে বড় সহায়।",
    ],
    author: "mahfuz-rahman", tags: ["গণমাধ্যম", "স্থানীয় সংবাদ"], type: "opinion",
    published: "2026-11-29T21:00:00+06:00", tone: ["#2E2A24", "#6B5E4A"], caption: PHOTO.bn,
  },
  {
    id: 200109, lang: "en", slug: "why-local-news-matters", section: "opinion", counterpart: 100109,
    title: "Why local news matters",
    summary: "Without district and upazila reporting, most of the country drops out of the national conversation.",
    body: [
      "News centred on the capital often leaves the everyday problems of most people unseen. Local news fills that gap.",
      "Verified local reporting also stops rumours. In a disaster, reliable information is what people need most.",
    ],
    author: "mahfuz-rahman", tags: ["media", "local news"], type: "opinion",
    published: "2026-11-29T21:30:00+06:00", tone: ["#2E2A24", "#6B5E4A"], caption: PHOTO.en,
  },
  {
    id: 100110, lang: "bn", slug: "viral-flood-photo-old", section: "fact-check", counterpart: 200110,
    title: "ভাইরাল ছবিটি এ বছরের বন্যার নয়",
    summary: "সামাজিক মাধ্যমে ছড়ানো প্লাবিত মহাসড়কের ছবিটি কয়েক বছর আগের। দাবিটি বিভ্রান্তিকর।",
    body: [
      "সামাজিক মাধ্যমে একটি ছবি ছড়িয়ে পড়েছে, যাতে দাবি করা হচ্ছে এটি এ বছরের বন্যায় প্লাবিত একটি মহাসড়ক। ট্রু নিউজ ছবিটি যাচাই করেছে।",
      "যাচাইয়ে দেখা গেছে, ছবিটি কয়েক বছর আগে প্রকাশিত একটি প্রতিবেদনে ব্যবহার করা হয়েছিল। তাই এটিকে এ বছরের ঘটনা হিসেবে প্রচার করা বিভ্রান্তিকর।",
    ],
    author: "rafi-karim", tags: ["ভাইরাল ছবি", "বন্যা"], type: "factcheck",
    published: "2026-11-30T17:00:00+06:00", tone: ["#3A1414", "#8E0000"], caption: PHOTO.bn,
    factcheck: {
      claim: "ছবিটি এ বছরের বন্যায় প্লাবিত একটি মহাসড়কের।",
      source: "ফেসবুকের একাধিক পেজ ও গ্রুপ",
      rating: "misleading",
      method: "রিভার্স ইমেজ সার্চে ছবিটির পুরোনো প্রকাশ খুঁজে পাওয়া গেছে। স্থানীয় প্রতিনিধি সংশ্লিষ্ট সড়কের বর্তমান অবস্থা মিলিয়ে দেখেছেন।",
      evidence: ["আগের প্রকাশের আর্কাইভ লিংক (নমুনা)", "স্থানীয় প্রতিনিধির যাচাই নোট (নমুনা)"],
    },
  },
  {
    id: 200110, lang: "en", slug: "viral-flood-photo-old", section: "fact-check", counterpart: 100110,
    title: "Viral flood photo is not from this year",
    summary: "A widely shared photo of a flooded highway is several years old. The claim is misleading.",
    body: [
      "A photo circulating on social media claims to show a highway flooded this year. True News checked it.",
      "The photo appeared in a report published several years ago, so presenting it as this year's flooding is misleading.",
    ],
    author: "rafi-karim", tags: ["viral photo", "floods"], type: "factcheck",
    published: "2026-11-30T17:30:00+06:00", tone: ["#3A1414", "#8E0000"], caption: PHOTO.en,
    factcheck: {
      claim: "The photo shows a highway flooded this year.",
      source: "Several Facebook pages and groups",
      rating: "misleading",
      method: "A reverse image search found earlier publication of the photo. Our district correspondent checked the current state of the road.",
      evidence: ["Archive link to the earlier publication (sample)", "District correspondent's verification note (sample)"],
    },
  },
  {
    id: 100111, lang: "bn", slug: "free-data-message-scam", section: "fact-check",
    title: "‘বিনা মূল্যে ১০ জিবি ইন্টারনেট’ বার্তাটি প্রতারণা",
    summary: "লিংকে ক্লিক করে ব্যক্তিগত তথ্য দিতে বলা বার্তাটি কোনো মোবাইল অপারেটরের অফার নয়।",
    body: [
      "মেসেজিং অ্যাপে একটি বার্তা ছড়াচ্ছে, যেখানে লিংকে ক্লিক করলে বিনা মূল্যে ১০ জিবি ইন্টারনেট পাওয়ার কথা বলা হচ্ছে।",
      "যাচাইয়ে দেখা গেছে, লিংকটি একটি ভুয়া ওয়েবসাইটে নিয়ে যায় এবং ফোন নম্বর ও পিন চায়। এমন বার্তায় সাড়া না দেওয়ার পরামর্শ দেওয়া হচ্ছে।",
    ],
    author: "rafi-karim", tags: ["প্রতারণা", "মোবাইল"], type: "factcheck",
    published: "2026-11-29T19:00:00+06:00", tone: ["#3A1414", "#B00000"], caption: PHOTO.bn,
    factcheck: {
      claim: "লিংকে ক্লিক করলে বিনা মূল্যে ১০ জিবি ইন্টারনেট পাওয়া যাবে।",
      source: "মেসেজিং অ্যাপে ফরোয়ার্ড করা বার্তা",
      rating: "false",
      method: "লিংকের ডোমেইন পরীক্ষা করা হয়েছে এবং অপারেটরদের প্রকাশিত অফারের তালিকার সঙ্গে মেলানো হয়েছে।",
      evidence: ["ডোমেইন নিবন্ধনের তথ্য (নমুনা)", "অপারেটরদের অফার পাতার স্ক্রিনশট (নমুনা)"],
    },
  },
  {
    id: 100112, lang: "bn", slug: "digital-remittance-rise", section: "probash", counterpart: 200112,
    title: "প্রবাসী আয় পাঠাতে ডিজিটাল মাধ্যমে আগ্রহ বাড়ছে",
    summary: "মোবাইল ওয়ালেট ও ব্যাংকের অ্যাপে টাকা পাঠানো সহজ হওয়ায় অনেক প্রবাসী এখন বৈধ পথে আয় পাঠাচ্ছেন।",
    body: [
      "মধ্যপ্রাচ্য ও মালয়েশিয়ায় কর্মরত অনেক প্রবাসী এখন মোবাইল ওয়ালেট ও ব্যাংকের অ্যাপে দেশে টাকা পাঠাচ্ছেন। পরিবারও দ্রুত টাকা হাতে পাচ্ছে।",
      "প্রবাসীরা বলছেন, খরচ কম ও প্রক্রিয়া সহজ হলে আরও বেশি মানুষ বৈধ পথে আয় পাঠাবেন।",
    ],
    author: "staff", tags: ["প্রবাসী আয়", "ডিজিটাল লেনদেন"], type: "feature",
    published: "2026-11-30T09:00:00+06:00", tone: ["#173A3A", "#2F7A7A"], caption: PHOTO.bn,
  },
  {
    id: 200112, lang: "en", slug: "digital-remittance-rise", section: "probash", counterpart: 100112,
    title: "More expatriate workers send money home digitally",
    summary: "Mobile wallets and banking apps are making formal channels easier for workers abroad.",
    body: [
      "Many Bangladeshis working in the Middle East and Malaysia now send money home through mobile wallets and banking apps, and families receive it faster.",
      "Workers say lower fees and simpler steps would bring even more remittances into formal channels.",
    ],
    author: "staff", tags: ["remittances", "digital payments"], type: "feature",
    published: "2026-11-30T09:30:00+06:00", tone: ["#173A3A", "#2F7A7A"], caption: PHOTO.en,
  },
  {
    id: 100113, lang: "bn", slug: "kushtia-winter-folk-music", section: "entertainment",
    title: "কুষ্টিয়ায় শীতের মেলায় লোকসংগীতের আসর",
    summary: "তিন দিনের মেলায় বাউল ও লোকসংগীতশিল্পীরা গান পরিবেশন করছেন।",
    body: [
      "কুষ্টিয়ায় শুরু হয়েছে তিন দিনের শীতের মেলা। প্রতিদিন সন্ধ্যায় লোকসংগীত ও বাউলগানের আসর বসছে।",
      "আয়োজকেরা জানান, স্থানীয় হস্তশিল্প ও খাবারের দোকানও মেলায় জায়গা পেয়েছে।",
    ],
    author: "district", district: "kushtia", tags: ["লোকসংগীত", "মেলা"], type: "news",
    published: "2026-11-30T19:30:00+06:00", tone: ["#4A2A12", "#A0622A"], caption: PHOTO.bn,
  },
  {
    id: 100114, lang: "bn", slug: "coastal-nations-climate-talks", section: "international", counterpart: 200114,
    title: "জলবায়ু সম্মেলনে উপকূলীয় দেশগুলোর অভিন্ন দাবি",
    summary: "ক্ষয়ক্ষতি মোকাবিলায় দ্রুত অর্থ ছাড়ের দাবি তুলেছে উপকূলীয় ও দ্বীপদেশগুলো।",
    body: [
      "আন্তর্জাতিক জলবায়ু আলোচনায় উপকূলীয় ও দ্বীপদেশগুলো ক্ষয়ক্ষতি তহবিল থেকে দ্রুত অর্থ ছাড়ের দাবি জানিয়েছে।",
      "প্রতিনিধিরা বলেন, ঘূর্ণিঝড় ও লবণাক্ততার ক্ষতি মোকাবিলায় স্থানীয় পর্যায়ে সরাসরি অর্থ পৌঁছানো জরুরি।",
    ],
    author: "staff", tags: ["জলবায়ু", "আন্তর্জাতিক"], type: "news",
    published: "2026-11-30T22:00:00+06:00", tone: ["#12304A", "#2E6A8F"], caption: PHOTO.bn,
  },
  {
    id: 200114, lang: "en", slug: "coastal-nations-climate-talks", section: "international", counterpart: 100114,
    title: "Coastal nations press joint demands at climate talks",
    summary: "Coastal and island states call for faster release of loss-and-damage funding.",
    body: [
      "At international climate talks, coastal and island states called for faster disbursement from the loss-and-damage fund.",
      "Delegates said money must reach local communities directly to deal with cyclone damage and rising salinity.",
    ],
    author: "staff", tags: ["climate", "international"], type: "news",
    published: "2026-11-30T22:30:00+06:00", tone: ["#12304A", "#2E6A8F"], caption: PHOTO.en,
  },
  {
    id: 100115, lang: "bn", slug: "safe-digital-payments-tips", section: "technology",
    title: "ডিজিটাল লেনদেনে নিরাপদ থাকার পাঁচ উপায়",
    summary: "পিন গোপন রাখা থেকে শুরু করে সন্দেহজনক লিংক এড়িয়ে চলা পর্যন্ত কয়েকটি সহজ অভ্যাস।",
    body: [
      "কখনো কাউকে পিন বা ওটিপি জানাবেন না, অপরিচিত লিংকে ক্লিক করবেন না এবং অ্যাপ সব সময় হালনাগাদ রাখুন।",
      "লেনদেনের বার্তা নিয়মিত মিলিয়ে দেখুন। সন্দেহ হলে সঙ্গে সঙ্গে সেবাদাতার হেল্পলাইনে যোগাযোগ করুন।",
    ],
    author: "staff", tags: ["স্পন্সরড", "নিরাপত্তা"], type: "sponsored", sponsor: "নমুনা ব্যাংক",
    published: "2026-11-30T12:00:00+06:00", tone: ["#2A2A2A", "#5A5A5A"], caption: PHOTO.bn,
  },
  {
    id: 100116, lang: "bn", slug: "video-coastal-preparedness", section: "national", counterpart: 200116, show: "bulletin",
    title: "ভিডিও: উপকূলের মানুষের প্রস্তুতি",
    summary: "সংবাদ বুলেটিনে উপকূলের প্রস্তুতি নিয়ে বিশেষ প্রতিবেদন।",
    body: ["ট্রু নিউজের সংবাদ বুলেটিনে উপকূলের আশ্রয়কেন্দ্র ও স্বেচ্ছাসেবকদের প্রস্তুতি তুলে ধরা হয়েছে।"],
    author: "staff", district: "patuakhali", tags: ["ভিডিও", "ঘূর্ণিঝড়"], type: "video",
    published: "2026-12-01T09:00:00+06:00", tone: ["#1A1A1A", "#D40000"], caption: PHOTO.bn,
  },
  {
    id: 200116, lang: "en", slug: "video-coastal-preparedness", section: "national", counterpart: 100116, show: "bulletin",
    title: "Video: How coastal communities are preparing",
    summary: "A News Bulletin report on preparations along the coast.",
    body: ["The True News bulletin looks at shelters and volunteer teams along the coast."],
    author: "staff", district: "patuakhali", tags: ["video", "cyclone"], type: "video",
    published: "2026-12-01T09:20:00+06:00", tone: ["#1A1A1A", "#D40000"], caption: PHOTO.en,
  },
  {
    id: 100117, lang: "bn", slug: "local-election-preparation-dialogue", section: "politics", counterpart: 200117, exclusive: true,
    title: "স্থানীয় সরকার নির্বাচনের প্রস্তুতি নিয়ে সংলাপ",
    summary: "ভোটার তালিকা হালনাগাদ ও ভোটকেন্দ্রের নিরাপত্তা নিয়ে আলোচনা হয়েছে।",
    body: [
      "স্থানীয় সরকার নির্বাচনের প্রস্তুতি নিয়ে রাজনৈতিক দল ও নাগরিক সংগঠনের প্রতিনিধিদের নিয়ে সংলাপ হয়েছে। ভোটার তালিকা হালনাগাদের অগ্রগতি তুলে ধরা হয়।",
      "অংশগ্রহণকারীরা ভোটকেন্দ্রের নিরাপত্তা, প্রতিবন্ধী ভোটারদের সুবিধা এবং সময়মতো ফল প্রকাশের ওপর জোর দেন।",
    ],
    author: "staff", district: "dhaka", tags: ["নির্বাচন", "স্থানীয় সরকার"], type: "news", aiAssisted: true,
    published: "2026-11-30T21:00:00+06:00", tone: ["#2A1F3D", "#5A3F8A"], caption: PHOTO.bn,
  },
  {
    id: 200117, lang: "en", slug: "local-election-preparation-dialogue", section: "politics", counterpart: 100117, exclusive: true,
    title: "Dialogue held on local government election preparations",
    summary: "Voter-list updates and polling-centre security were discussed.",
    body: [
      "Political parties and civic groups met to discuss preparations for local government elections, including progress on updating the voter list.",
      "Participants stressed polling-centre security, access for voters with disabilities and timely publication of results.",
    ],
    author: "staff", district: "dhaka", tags: ["elections", "local government"], type: "news", aiAssisted: true,
    published: "2026-11-30T21:30:00+06:00", tone: ["#2A1F3D", "#5A3F8A"], caption: PHOTO.en,
  },
];

export const articles: Article[] = [...baseArticles, ...fillerArticles, ...moreFillerArticles];

export const byLang = (lang: Lang) =>
  articles.filter((a) => a.lang === lang).sort((a, b) => b.published.localeCompare(a.published));

export const findArticle = (lang: Lang, id: number) => articles.find((a) => a.lang === lang && a.id === id);
export const findById = (id: number) => articles.find((a) => a.id === id);

export function articlePath(a: Article) {
  return `/${a.section}/${a.id}/${a.slug}`;
}

export function readingMinutes(a: Article) {
  const words = a.body.join(" ").split(/\s+/).length;
  return Math.max(1, Math.round(words / 180));
}

export type Show = { slug: string; name: L10n; format: L10n; schedule: L10n; tone: [string, string] };
export const shows: Show[] = [
  { slug: "bulletin", name: { bn: "সংবাদ বুলেটিন", en: "News Bulletin" }, format: { bn: "একজন উপস্থাপক", en: "Single presenter" }, schedule: { bn: "প্রতিদিন সকাল ৯টা ও রাত ৯টা", en: "Daily, 9 AM and 9 PM" }, tone: ["#1A1A1A", "#D40000"] },
  { slug: "podcast", name: { bn: "ট্রু নিউজ পডকাস্ট", en: "True News Podcast" }, format: { bn: "২–৪ জনের আলাপ", en: "2–4 people in conversation" }, schedule: { bn: "প্রতি সোম ও বৃহস্পতিবার", en: "Mondays and Thursdays" }, tone: ["#2A1F1A", "#A05A2A"] },
  { slug: "talk-show", name: { bn: "মুখোমুখি", en: "Face to Face" }, format: { bn: "টক শো: ৩–৬ জন অতিথি", en: "Talk show: 3–6 guests" }, schedule: { bn: "প্রতি শুক্রবার রাত ১০টা", en: "Fridays, 10 PM" }, tone: ["#1F1A2A", "#5A3F8A"] },
];

export type Episode = { show: string; title: L10n; date: string; minutes: number };
export const episodes: Episode[] = [
  { show: "bulletin", title: { bn: "সকালের বুলেটিন: উপকূলের প্রস্তুতি", en: "Morning bulletin: coastal preparations" }, date: "2026-12-01T09:00:00+06:00", minutes: 18 },
  { show: "bulletin", title: { bn: "রাতের বুলেটিন: সারাদেশের খবর", en: "Night bulletin: news from the districts" }, date: "2026-11-30T21:00:00+06:00", minutes: 24 },
  { show: "podcast", title: { bn: "ভাইরাল দাবি কীভাবে যাচাই করি", en: "How we check viral claims" }, date: "2026-11-30T12:00:00+06:00", minutes: 36 },
  { show: "podcast", title: { bn: "জেলা শহরের তরুণ উদ্যোক্তারা", en: "Young entrepreneurs in district towns" }, date: "2026-11-27T12:00:00+06:00", minutes: 41 },
  { show: "talk-show", title: { bn: "স্থানীয় নির্বাচনের প্রস্তুতি", en: "Getting ready for local elections" }, date: "2026-11-28T22:00:00+06:00", minutes: 52 },
  { show: "talk-show", title: { bn: "শহরের বায়ু: সমাধান কোথায়", en: "City air: where are the solutions?" }, date: "2026-11-21T22:00:00+06:00", minutes: 49 },
];

export type LiveEntry = { time: string; text: L10n; pinned?: boolean };
export const liveBlogs: Record<string, { title: L10n; summary: L10n; status: "live" | "ended"; entries: LiveEntry[]; article: number }> = {
  cyclone: {
    title: { bn: "ঘূর্ণিঝড় প্রস্তুতি: লাইভ আপডেট", en: "Cyclone preparations: live updates" },
    summary: { bn: "উপকূলীয় জেলায় আশ্রয়কেন্দ্র খোলা হচ্ছে; নৌযান চলাচল সীমিত।", en: "Coastal shelters are opening; boat traffic is restricted." },
    status: "live",
    article: 100101,
    entries: [
      { time: "2026-12-01T10:40:00+06:00", text: { bn: "পটুয়াখালীর নিয়ন্ত্রণকক্ষ জানিয়েছে, সব আশ্রয়কেন্দ্রে পানি ও শুকনো খাবার পৌঁছেছে।", en: "Patuakhali's control room says water and dry food have reached all shelters." } },
      { time: "2026-12-01T10:05:00+06:00", text: { bn: "অভ্যন্তরীণ নৌপথে ছোট নৌযান চলাচল বন্ধ রাখার নির্দেশ।", en: "Small vessels told to stay off inland waterways." } },
      { time: "2026-12-01T09:20:00+06:00", text: { bn: "ভোলায় স্বেচ্ছাসেবকেরা চরাঞ্চলে মাইকিং শুরু করেছেন।", en: "Volunteers in Bhola have started loudspeaker announcements on the river islands." } },
      { time: "2026-12-01T08:00:00+06:00", text: { bn: "সমুদ্রবন্দরগুলোকে সতর্কসংকেত দেখাতে বলা হয়েছে।", en: "Seaports told to hoist warning signals." } },
    ],
  },
};

export const adSlots = {
  leaderboard: { size: "728×90 / 320×100", label: "Leaderboard" },
  sidebar: { size: "300×250", label: "Sidebar" },
  inArticle: { size: "300×250 / fluid", label: "In-article" },
};
