import type { Article } from "./data";

// Extra SAMPLE stories so every section of the template looks populated.
// Headlines are generic and fictional; the whole site is labelled as sample content.

type Pool = Record<string, [string, string][]>;

const bn: Pool = {
  national: [
    ["শীতের শুরুতে বাড়ছে লঞ্চযাত্রী, ঘাটে বাড়তি নজরদারি", "কুয়াশার কারণে রাতের নৌযান চলাচলে নতুন সময়সূচি দেওয়া হয়েছে।"],
    ["সরকারি হাসপাতালে অনলাইন টিকিট চালু হচ্ছে আরও ২০ জেলায়", "লাইনে দাঁড়ানোর ভোগান্তি কমাতে মোবাইলে টিকিট কাটার সুযোগ মিলবে।"],
    ["মহাসড়কে কুয়াশায় দুর্ঘটনা এড়াতে চালকদের জন্য নির্দেশনা", "হেডলাইট ও গতিসীমা মানার ওপর জোর দিয়েছে কর্তৃপক্ষ।"],
    ["বিজয় দিবস ঘিরে রাজধানীতে নিরাপত্তা জোরদার", "স্মৃতিসৌধ এলাকায় যান চলাচলে থাকবে বিশেষ ব্যবস্থা।"],
    ["নদী খননে নতুন প্রকল্প, উপকৃত হবেন কৃষকেরা", "সেচ সুবিধা বাড়বে বলে আশা করছেন স্থানীয়রা।"],
  ],
  politics: [
    ["স্থানীয় নির্বাচনে প্রার্থী তালিকা চূড়ান্তের কাজ শুরু", "দলগুলো তৃণমূল থেকে নাম চাইছে বলে জানা গেছে।"],
    ["সংসদীয় কমিটিতে বাজেট প্রস্তুতি নিয়ে আলোচনা", "শিক্ষা ও স্বাস্থ্য খাতে বরাদ্দ বাড়ানোর প্রস্তাব এসেছে।"],
    ["তরুণ ভোটারদের নিবন্ধনে বিশেষ উদ্যোগ", "কলেজ ও বিশ্ববিদ্যালয়ে নিবন্ধন বুথ বসানো হবে।"],
    ["রাজনৈতিক দলগুলোর সংলাপে নির্বাচনী আচরণবিধি", "প্রচারে পরিবেশবান্ধব উপকরণ ব্যবহারের আহ্বান।"],
  ],
  economy: [
    ["শীতকালীন সবজির দাম কমতে শুরু করেছে", "বাজারে সরবরাহ বাড়ায় স্বস্তিতে ক্রেতারা।"],
    ["ক্ষুদ্র উদ্যোক্তাদের জন্য সহজ শর্তে ঋণের নতুন তহবিল", "নারী উদ্যোক্তাদের অগ্রাধিকার দেওয়া হবে।"],
    ["রপ্তানি আয়ে পোশাকের বাইরে নতুন পণ্যের অংশ বাড়ছে", "চামড়া, পাট ও হালকা প্রকৌশল পণ্যে আগ্রহ বাড়ছে।"],
    ["মোবাইল ব্যাংকিংয়ে লেনদেনের নতুন রেকর্ড", "উৎসবের আগে লেনদেন বেড়েছে বলে জানাচ্ছেন সংশ্লিষ্টরা।"],
    ["বন্দরে কনটেইনার জট কমাতে রাতেও খালাস", "২৪ ঘণ্টা কার্যক্রম চালুর ফলে সময় বাঁচছে।"],
  ],
  international: [
    ["উপসাগরীয় দেশে বাংলাদেশি কর্মীদের চাহিদা বাড়ছে", "নির্মাণ ও সেবা খাতে নতুন নিয়োগের সম্ভাবনা।"],
    ["দক্ষিণ এশিয়ায় শীতের কুয়াশায় বিমান চলাচল বিঘ্নিত", "কয়েকটি ফ্লাইটের সময় পরিবর্তন করা হয়েছে।"],
    ["জলবায়ু তহবিলে নতুন প্রতিশ্রুতি, অর্থ ছাড়ের দাবি", "উপকূলীয় দেশগুলো দ্রুত বাস্তবায়ন চায়।"],
    ["আঞ্চলিক বাণিজ্য বাড়াতে নতুন সংযোগ সড়কের পরিকল্পনা", "সীমান্ত হাটগুলো আবার চালুর প্রস্তাব।"],
  ],
  country: [
    ["কুড়িগ্রামে নদীভাঙনে ঘরবাড়ি হারাল ৪০ পরিবার", "স্থানীয় প্রশাসন ত্রাণ দেওয়ার কথা জানিয়েছে।"],
    ["সিলেটে পর্যটকের ভিড়, হোটেলে কক্ষ সংকট", "ছুটির দিনে চা বাগান ও জলপ্রপাতে ভিড় বেড়েছে।"],
    ["রাজশাহীতে আমবাগানে শীতের পরিচর্যা শুরু", "এবার ভালো ফলনের আশা করছেন চাষিরা।"],
    ["খুলনায় লবণাক্ততা সহিষ্ণু ধানের চাষ বাড়ছে", "কৃষি বিভাগের প্রশিক্ষণে আগ্রহী কৃষকেরা।"],
    ["বরিশালে নতুন সেতু চালু, কমল যাতায়াতের সময়", "দুই উপজেলার মানুষের দীর্ঘদিনের দাবি পূরণ।"],
    ["রংপুরে শৈত্যপ্রবাহ, শীতবস্ত্র বিতরণ", "শিশু ও বয়স্কদের জন্য বাড়তি সতর্কতা।"],
    ["ময়মনসিংহে ব্রহ্মপুত্রের তীরে নতুন পার্ক", "শহরবাসীর বিনোদনের জায়গা বাড়ল।"],
    ["কক্সবাজারে সৈকত পরিষ্কারে স্বেচ্ছাসেবীদের অভিযান", "প্লাস্টিক বর্জ্য কমাতে সচেতনতা কার্যক্রম।"],
  ],
  sports: [
    ["বয়সভিত্তিক ফুটবলে চট্টগ্রাম বিভাগের শিরোপা", "ফাইনালে টাইব্রেকারে জয় পেয়েছে দলটি।"],
    ["নারী ক্রিকেটারদের জন্য নতুন প্রশিক্ষণ ক্যাম্প", "জেলা পর্যায় থেকে প্রতিভা খোঁজা হবে।"],
    ["জাতীয় অ্যাথলেটিকসে নতুন রেকর্ড", "১০০ মিটারে সেরা সময় গড়লেন এক তরুণ দৌড়বিদ।"],
    ["স্কুল দাবায় অংশ নিচ্ছে ৬৪ জেলার শিক্ষার্থী", "ডিসেম্বরের শেষে চূড়ান্ত পর্ব।"],
    ["কাবাডি লিগ ফিরছে নতুন রূপে", "টেলিভিশনে সরাসরি দেখানো হবে খেলা।"],
  ],
  entertainment: [
    ["শীতের নাট্য উৎসবে ২০ দলের মঞ্চায়ন", "শিল্পকলায় সপ্তাহব্যাপী আয়োজন।"],
    ["লোকসংগীত নিয়ে নতুন প্রামাণ্যচিত্রের প্রদর্শনী", "গ্রামবাংলার গান সংরক্ষণের উদ্যোগ।"],
    ["তরুণ নির্মাতাদের স্বল্পদৈর্ঘ্য চলচ্চিত্র উৎসব", "এবার জমা পড়েছে দুই শতাধিক ছবি।"],
    ["বইমেলার প্রস্তুতি শুরু, স্টল বরাদ্দ জানুয়ারিতে", "এবার শিশু চত্বর বড় করা হচ্ছে।"],
  ],
  education: [
    ["নতুন শিক্ষাবর্ষের বই পৌঁছেছে উপজেলায়", "জানুয়ারির প্রথম দিনেই বই উৎসব।"],
    ["উচ্চমাধ্যমিকের ফল প্রকাশের তারিখ ঘোষণা", "অনলাইনে ও এসএমএসে জানা যাবে ফল।"],
    ["বিদ্যালয়ে বিজ্ঞানাগার উন্নয়নে নতুন প্রকল্প", "প্রথম ধাপে ৫০০ বিদ্যালয় যুক্ত হবে।"],
    ["শিক্ষকদের ডিজিটাল প্রশিক্ষণ শুরু", "অনলাইন ক্লাস নেওয়ার দক্ষতা বাড়ানো হবে।"],
  ],
  health: [
    ["শীতে শিশুদের নিউমোনিয়া নিয়ে সতর্কতা", "উষ্ণ রাখা ও দ্রুত চিকিৎসকের পরামর্শের আহ্বান।"],
    ["উপজেলা হাসপাতালে টেলিমেডিসিন সেবা চালু", "বিশেষজ্ঞ চিকিৎসকের পরামর্শ মিলবে ভিডিও কলে।"],
    ["ডায়াবেটিস সচেতনতায় বিনা মূল্যে রক্ত পরীক্ষা", "সপ্তাহব্যাপী ক্যাম্প চলবে জেলা শহরে।"],
    ["মানসিক স্বাস্থ্যসেবায় নতুন হেল্পলাইন", "২৪ ঘণ্টা পরামর্শ দেবেন প্রশিক্ষিত কর্মীরা।"],
  ],
  technology: [
    ["গ্রামে দ্রুতগতির ইন্টারনেট পৌঁছাতে নতুন উদ্যোগ", "ইউনিয়ন পর্যায়ে ফাইবার সংযোগ বাড়ানো হবে।"],
    ["বাংলা ভাষায় কৃত্রিম বুদ্ধিমত্তার নতুন টুল", "সরকারি সেবার তথ্য পাওয়া সহজ হবে।"],
    ["সাইবার প্রতারণা থেকে বাঁচতে যা মনে রাখবেন", "ওটিপি কাউকে না জানানোর পরামর্শ বিশেষজ্ঞদের।"],
    ["তরুণদের অ্যাপ প্রতিযোগিতায় সেরা ১০ উদ্ভাবন", "কৃষি ও স্বাস্থ্যসেবার অ্যাপ এগিয়ে।"],
  ],
  environment: [
    ["সুন্দরবনে বাঘের সংখ্যা জরিপ শুরু", "ক্যামেরা ট্র্যাপ বসানো হয়েছে বিভিন্ন এলাকায়।"],
    ["নদী দূষণ রোধে কারখানায় বর্জ্য শোধনাগার বাধ্যতামূলক", "নিয়ম না মানলে জরিমানার বিধান।"],
    ["শহরে গাছ লাগানোর নতুন কর্মসূচি", "সড়ক বিভাজকে দেশি গাছ লাগানো হবে।"],
  ],
  probash: [
    ["প্রবাসীদের জন্য বিমানবন্দরে আলাদা সেবা কেন্দ্র", "লাগেজ ও তথ্যসেবা সহজ করার উদ্যোগ।"],
    ["মালয়েশিয়ায় কর্মী পাঠাতে নতুন নিবন্ধন", "অনলাইনে আবেদন করা যাবে বলে জানানো হয়েছে।"],
    ["প্রবাসী সন্তানদের জন্য বাংলা শেখার অনলাইন ক্লাস", "বিদেশে বেড়ে ওঠা শিশুদের মধ্যে আগ্রহ বাড়ছে।"],
  ],
  opinion: [
    ["মতামত: শীতের ভোগান্তি কমাতে স্থানীয় পরিকল্পনা জরুরি", "জেলা প্রশাসনের আগাম প্রস্তুতিই ক্ষতি কমাতে পারে।"],
    ["মতামত: ডিজিটাল সাক্ষরতা কেন সবার দরকার", "প্রতারণা ঠেকাতে মৌলিক জ্ঞান জরুরি।"],
    ["সম্পাদকীয়: বায়ুদূষণ নিয়ন্ত্রণে কঠোর হতে হবে", "নির্মাণকাজের ধুলা নিয়ন্ত্রণে নিয়ম মানাতে হবে।"],
  ],
};

const en: Pool = {
  national: [["Night launch services rescheduled as winter fog sets in", "Authorities issued a new timetable for river transport."], ["Online hospital tickets to reach 20 more districts", "Patients will be able to book from their phones."], ["Security stepped up in Dhaka ahead of Victory Day", "Special traffic arrangements around the memorial."]],
  politics: [["Parties begin finalising local election candidates", "Names are being sought from grassroots units."], ["Drive to register first-time voters on campuses", "Registration booths will be set up at colleges."]],
  economy: [["Winter vegetable prices start to fall", "Shoppers get relief as supply increases."], ["New fund offers easier loans to small businesses", "Women entrepreneurs will get priority."], ["Mobile banking hits a new transaction record", "Transactions rose ahead of the festival season."]],
  international: [["Gulf demand for Bangladeshi workers rises", "Construction and services sectors are hiring."], ["Fog disrupts flights across South Asia", "Several departures have been rescheduled."]],
  country: [["River erosion leaves 40 families homeless in Kurigram", "Local officials say relief is on the way."], ["Tourists crowd Sylhet as hotels run short of rooms", "Tea gardens and waterfalls draw weekend visitors."], ["New bridge cuts travel time in Barishal", "A long-standing demand of two upazilas is met."]],
  education: [["Textbooks for the new school year reach upazilas", "Book festival planned for 1 January."], ["Higher secondary results date announced", "Results will be available online and by SMS."]],
  technology: [["New push to bring fast internet to villages", "Fibre links will be expanded at union level."], ["How to avoid online scams", "Experts advise never sharing one-time passwords."]],
  environment: [["Sundarbans tiger survey begins", "Camera traps have been installed across the forest."]],
  probash: [["Airport opens a service desk for expatriate workers", "Luggage and information services made easier."]],
  opinion: [["Opinion: Local planning can ease winter hardship", "Early preparation by district administrations reduces harm."]],
};

const TONES: [string, string][] = [
  ["#1F3A5F", "#4A7BA7"], ["#3B2F2F", "#8C5A3C"], ["#24452E", "#5E8F4F"], ["#2B2850", "#6A5FB0"], ["#4A4A4A", "#9A9A8A"], ["#3D1F2B", "#9A4462"],
  ["#173A3A", "#3F8A88"], ["#4A2A12", "#B0743A"], ["#12304A", "#3C7FAF"], ["#2E2A24", "#7A6A50"], ["#1A1A1A", "#7A1F1F"], ["#21402A", "#7AA35A"],
];
const DISTRICTS = ["kurigram", "sylhet", "rajshahi", "khulna", "barishal", "rangpur", "mymensingh", "coxs-bazar", "bogura", "cumilla", "jashore", "dinajpur"];
const SLUGIFY = (s: string, i: number) => `sample-story-${i}`;

function build(pool: Pool, lang: "bn" | "en", startId: number): Article[] {
  const out: Article[] = [];
  let n = 0;
  for (const [section, items] of Object.entries(pool)) {
    items.forEach(([title, summary], i) => {
      const id = startId + n;
      const hoursAgo = 1 + ((n * 7) % 46);
      const published = new Date(Date.UTC(2026, 11, 1, 6, 0) - hoursAgo * 3600_000).toISOString().replace(".000Z", "+00:00");
      const district = section === "country" ? DISTRICTS[i % DISTRICTS.length] : undefined;
      out.push({
        id, lang, slug: SLUGIFY(title, id), section, title, summary,
        body: lang === "bn"
          ? [summary, "সংশ্লিষ্ট কর্মকর্তারা জানিয়েছেন, পরিস্থিতি নিয়মিত পর্যবেক্ষণ করা হচ্ছে এবং প্রয়োজনে নতুন সিদ্ধান্ত জানানো হবে।", "স্থানীয় বাসিন্দারা বলছেন, উদ্যোগটি সময়মতো বাস্তবায়ন হলে মানুষ উপকৃত হবে। (এটি টেমপ্লেটের নমুনা সংবাদ।)"]
          : [summary, "Officials said the situation is being monitored and further decisions will be announced as needed.", "Residents said the move would help if carried out on time. (This is a sample story for the template.)"],
        author: section === "country" ? "district" : section === "opinion" ? "mahfuz-rahman" : "staff",
        district, tags: [], type: section === "opinion" ? "opinion" : "news",
        published, tone: TONES[n % TONES.length], caption: lang === "bn" ? "ছবি: ট্রু নিউজ (নমুনা)" : "Photo: True News (sample)",
      });
      n++;
    });
  }
  return out;
}

export const fillerArticles: Article[] = [...build(bn, "bn", 101001), ...build(en, "en", 201001)];

export type VideoItem = { id: number; lang: "bn" | "en"; title: string; summary: string; section: string; show: string; minutes: number; published: string; tone: [string, string] };

const vbn: [string, string, string][] = [
  ["উপকূলে আশ্রয়কেন্দ্রের ভেতরে এক রাত", "national", "bulletin"], ["শীতে ঢাকার ফুটপাতের মানুষ", "national", "bulletin"], ["রাজশাহীর আমবাগানে শীতের পরিচর্যা", "country", "bulletin"],
  ["কুড়িগ্রামে নদীভাঙনের সরেজমিন", "country", "bulletin"], ["নাট্য উৎসবের পর্দার পেছনে", "entertainment", "talk-show"], ["লোকসংগীতের নতুন প্রজন্ম", "entertainment", "podcast"],
  ["বয়সভিত্তিক ফুটবল ফাইনালের সেরা মুহূর্ত", "sports", "bulletin"], ["নারী ক্রিকেট ক্যাম্পে একদিন", "sports", "bulletin"], ["স্থানীয় নির্বাচন নিয়ে মুখোমুখি", "politics", "talk-show"],
  ["সাইবার প্রতারণা চেনার উপায়", "technology", "podcast"], ["প্রবাসী আয়ের ডিজিটাল পথ", "economy", "podcast"], ["বায়ুদূষণ: সমাধান কোথায়", "environment", "talk-show"],
  ["ভাইরাল ছবি যাচাইয়ের ৫ ধাপ", "fact-check", "podcast"], ["সুন্দরবনে বাঘ জরিপ", "environment", "bulletin"], ["বইমেলার প্রস্তুতি", "entertainment", "bulletin"], ["শিশুদের শীতের রোগ: চিকিৎসকের পরামর্শ", "health", "talk-show"],
  ["ভোলার চরে আশ্রয়কেন্দ্রের খোঁজে", "country", "bulletin"], ["সিলেটের চা বাগানে শীতের সকাল", "country", "bulletin"], ["রাজধানীর যানজট: সমাধান কী", "national", "talk-show"], ["লঞ্চঘাটে কুয়াশার রাত", "national", "bulletin"],
  ["ঘরোয়া লিগে তরুণ পেসারদের উত্থান", "sports", "bulletin"], ["ফুটবল লিগের সেরা পাঁচ গোল", "sports", "bulletin"], ["নতুন নাটকের শুটিংয়ে একদিন", "entertainment", "bulletin"], ["চলচ্চিত্র উৎসবের লাল গালিচা", "entertainment", "bulletin"],
  ["বাজেট বুঝুন ৫ মিনিটে", "economy", "podcast"], ["শেয়ারবাজারে নতুন বিনিয়োগকারী", "economy", "bulletin"], ["স্থানীয় সরকার নির্বাচনের প্রস্তুতি", "politics", "bulletin"], ["এআই দিয়ে ভুয়া ছবি চেনার উপায়", "technology", "podcast"],
];
const ven: [string, string, string][] = [["A night inside a cyclone shelter", "national", "bulletin"], ["Winter on Dhaka's pavements", "national", "bulletin"], ["River erosion in Kurigram", "country", "bulletin"], ["How to spot an online scam", "technology", "podcast"], ["Face to Face: local elections", "politics", "talk-show"], ["Five steps to check a viral photo", "fact-check", "podcast"],
  ["Tea gardens of Sylhet in winter", "country", "bulletin"], ["Dhaka traffic: is there a fix?", "national", "talk-show"], ["The budget in five minutes", "economy", "podcast"], ["New investors in the stock market", "economy", "bulletin"], ["Spotting AI-made fake photos", "technology", "podcast"], ["Getting ready for local polls", "politics", "bulletin"]];

export const videoItems: VideoItem[] = [
  ...vbn.map(([title, section, show], i) => ({ id: 300001 + i, lang: "bn" as const, title, summary: "ট্রু নিউজ টিভির নমুনা ভিডিও প্রতিবেদন।", section, show, minutes: 3 + ((i * 5) % 40), published: new Date(Date.UTC(2026, 11, 1, 5, 0) - i * 3 * 3600_000).toISOString(), tone: TONES[(i + 3) % TONES.length] })),
  ...ven.map(([title, section, show], i) => ({ id: 400001 + i, lang: "en" as const, title, summary: "A sample True News TV report.", section, show, minutes: 4 + ((i * 7) % 30), published: new Date(Date.UTC(2026, 11, 1, 5, 0) - i * 4 * 3600_000).toISOString(), tone: TONES[(i + 5) % TONES.length] })),
];

// More SAMPLE stories so each category page has a full "more" list.
const TOPIC_WORDS: Record<string, { bn: string[]; en: string[] }> = {
  national: { bn: ["সরকারি সেবা", "সড়ক নিরাপত্তা", "দুর্যোগ প্রস্তুতি", "নগর পরিকল্পনা"], en: ["Public services", "Road safety", "Disaster readiness", "City planning"] },
  politics: { bn: ["স্থানীয় নির্বাচন", "সংসদ", "রাজনৈতিক সংলাপ", "ভোটার নিবন্ধন"], en: ["Local elections", "Parliament", "Political dialogue", "Voter registration"] },
  economy: { bn: ["নিত্যপণ্যের বাজার", "ব্যাংক খাত", "শেয়ারবাজার", "রপ্তানি", "কৃষি অর্থনীতি"], en: ["Food prices", "Banking", "Stock market", "Exports", "Farm economy"] },
  international: { bn: ["প্রবাসী শ্রমবাজার", "আঞ্চলিক বাণিজ্য", "জলবায়ু আলোচনা"], en: ["Migrant jobs", "Regional trade", "Climate talks"] },
  country: { bn: ["উপজেলা হাসপাতাল", "গ্রামীণ সড়ক", "নদীভাঙন", "কৃষকের বাজার"], en: ["Upazila hospitals", "Rural roads", "River erosion", "Farmers' markets"] },
  sports: { bn: ["ঘরোয়া ক্রিকেট", "ফুটবল লিগ", "নারী ক্রীড়া"], en: ["Domestic cricket", "Football league", "Women's sport"] },
  entertainment: { bn: ["নাটক", "চলচ্চিত্র", "লোকসংগীত"], en: ["Drama", "Film", "Folk music"] },
  education: { bn: ["ভর্তি পরীক্ষা", "শিক্ষাবৃত্তি", "কারিগরি শিক্ষা", "ক্যাম্পাস"], en: ["Admission tests", "Scholarships", "Technical education", "Campus life"] },
  health: { bn: ["শীতের রোগ", "মাতৃস্বাস্থ্য", "ডেঙ্গু"], en: ["Winter illness", "Maternal health", "Dengue"] },
  technology: { bn: ["মোবাইল ইন্টারনেট", "সাইবার নিরাপত্তা", "স্টার্টআপ"], en: ["Mobile internet", "Cyber security", "Startups"] },
  environment: { bn: ["বায়ুদূষণ", "সুন্দরবন", "নদী দখল"], en: ["Air pollution", "Sundarbans", "River encroachment"] },
  probash: { bn: ["রেমিট্যান্স", "প্রবাসী কল্যাণ"], en: ["Remittances", "Migrant welfare"] },
  opinion: { bn: ["নাগরিক সেবা", "তরুণ প্রজন্ম"], en: ["Public services", "Young people"] },
};
const TEMPLATES = {
  bn: [
    ["{t}: মাঠপর্যায়ে কী দেখা গেল", "{t} নিয়ে জেলা ও উপজেলা থেকে আমাদের প্রতিনিধিদের পাঠানো তথ্য।"],
    ["{t} নিয়ে নতুন সিদ্ধান্ত, যা জানা দরকার", "সিদ্ধান্তটি কবে থেকে কার্যকর, কারা উপকৃত হবেন—সংক্ষেপে।"],
    ["{t} খাতে পরিবর্তনের আভাস, বিশেষজ্ঞরা কী বলছেন", "তিনজন বিশেষজ্ঞের সঙ্গে কথা বলেছে ট্রু নিউজ।"],
    ["{t}: পাঠকের প্রশ্ন, আমাদের উত্তর", "পাঠকদের পাঠানো প্রশ্নের উত্তর খুঁজেছে ট্রু নিউজ।"],
    ["সংখ্যায় {t}: গত মাসের চিত্র", "সরকারি ও বেসরকারি তথ্য মিলিয়ে বিশ্লেষণ।"],
  ],
  en: [
    ["{t}: what we found on the ground", "Reports from our district and upazila correspondents on {t}."],
    ["New decision on {t}: what you need to know", "When it takes effect and who benefits, in brief."],
    ["Change ahead for {t}, say experts", "True News spoke to three specialists."],
    ["{t}: your questions answered", "We looked for answers to questions readers sent us."],
    ["{t} in numbers: last month", "An analysis combining public and private data."],
  ],
};

function buildMore(lang: "bn" | "en", startId: number): Article[] {
  const out: Article[] = [];
  let n = 0;
  for (const [section, words] of Object.entries(TOPIC_WORDS)) {
    if (lang === "en" && ["sports", "entertainment", "health"].includes(section)) continue;
    const list = words[lang];
    const count = section === "opinion" ? 4 : 12;
    for (let i = 0; i < count; i++) {
      const topic = list[i % list.length];
      const [h, s] = TEMPLATES[lang][(i + n) % TEMPLATES[lang].length];
      const title = h.replace("{t}", topic);
      const summary = s.replace("{t}", topic);
      const id = startId + n;
      const hoursAgo = 30 + ((n * 11) % 140);
      out.push({
        id, lang, slug: SLUGIFY(title, id), section, title: section === "opinion" ? (lang === "bn" ? `মতামত: ${title}` : `Opinion: ${title}`) : title, summary,
        body: lang === "bn"
          ? [summary, `${topic} বিষয়ে সংশ্লিষ্ট কর্মকর্তা ও সাধারণ মানুষের সঙ্গে কথা বলেছেন আমাদের প্রতিবেদক।`, "বিস্তারিত তথ্য যাচাই শেষে প্রতিবেদনটি হালনাগাদ করা হবে। (এটি টেমপ্লেটের নমুনা সংবাদ।)"]
          : [summary, `Our reporter spoke to officials and residents about ${topic.toLowerCase()}.`, "The story will be updated as details are verified. (This is a sample story for the template.)"],
        author: section === "country" ? "district" : section === "opinion" ? "mahfuz-rahman" : "staff",
        district: section === "country" ? DISTRICTS[(i + 3) % DISTRICTS.length] : undefined,
        tags: [topic], type: section === "opinion" ? "opinion" : i % 7 === 3 ? "explainer" : "news", exclusive: i === 5 ? true : undefined,
        published: new Date(Date.UTC(2026, 11, 1, 6, 0) - hoursAgo * 3600_000).toISOString().replace(".000Z", "+00:00"),
        tone: TONES[(n + 5) % TONES.length], caption: lang === "bn" ? "ছবি: ট্রু নিউজ (নমুনা)" : "Photo: True News (sample)",
      });
      n++;
    }
  }
  return out;
}

export const moreFillerArticles: Article[] = [...buildMore("bn", 102001), ...buildMore("en", 202001)];
