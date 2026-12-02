// Built-in library of real, free photos (Unsplash License: free for commercial
// and editorial use, no permission or attribution required). They are hosted
// in /public/images/stock so the site never hot-links. Every story without its
// own photo gets a topic-matched one, captioned as a symbolic image.
//
// Add more: drop a 1200×800 JPEG into public/images/stock and add a row here,
// or use "Free photos" in the admin (Unsplash/Pexels search when keys are set).

export type StockPhoto = {
  id: string;
  alt: { bn: string; en: string };
  /** Sections where this photo is a good default. */
  sections: string[];
  /** Words in a headline, slug or tag that make this photo the best match (English and Bangla). */
  keys: string[];
  /** Unsplash photo id, for the source link. */
  unsplash: string;
};

const P = (id: string, unsplash: string, bn: string, en: string, sections: string[], keys: string[]): StockPhoto => ({ id, unsplash, alt: { bn, en }, sections, keys });

export const STOCK: StockPhoto[] = [
  P("newspapers", "1504711434969-e33886168f5c", "সংবাদপত্রের স্তূপ", "A stack of newspapers", ["opinion", "national", "fact-check"], ["newspaper", "press", "media", "journalism", "local news", "সংবাদপত্র", "গণমাধ্যম", "সাংবাদিক", "স্থানীয় সংবাদ"]),
  P("reading-newspaper", "1495020689067-958852a7765e", "পত্রিকা পড়ছেন একজন পাঠক", "A reader with a newspaper", ["opinion"], ["column", "কলাম"]),
  P("typewriter-news", "1585829365295-ab7cd400c167", "টাইপরাইটারে লেখা 'News'", "A typewriter with the word News", ["fact-check", "opinion"], ["fact", "fake", "rumour", "rumor", "viral", "claim", "misinformation", "scam", "গুজব", "ভাইরাল", "ভুয়া", "যাচাই", "প্রতারণা"]),
  P("parliament-chamber", "1529107386315-e1a2ed48a620", "সংসদ অধিবেশন কক্ষ", "A parliamentary chamber in session", ["politics"], ["parliament", "budget", "committee", "law", "bill", "mp", "সংসদ", "বাজেট", "কমিটি", "আইন", "সংসদীয়"]),
  P("stock-chart", "1611974789855-9c2a0a7236a3", "শেয়ারবাজারের সূচকের চার্ট", "A stock market price chart", ["economy"], ["stock", "share", "market index", "dse", "cse", "shares", "শেয়ার", "পুঁজিবাজার", "সূচক"]),
  P("trading-screen", "1590283603385-17ffb3a7f29f", "লেনদেনের স্ক্রিনে বাজারদর", "Market prices on a trading screen", ["economy"], ["exchange rate", "dollar", "taka", "inflation", "trading", "reserve", "ডলার", "টাকা", "মূল্যস্ফীতি", "রিজার্ভ", "লেনদেন"]),
  P("analytics-laptop", "1460925895917-afdab827c52f", "ল্যাপটপে অর্থনৈতিক তথ্যের গ্রাফ", "Economic data on a laptop", ["economy", "technology"], ["growth", "gdp", "revenue", "statistics", "mobile banking", "remittance", "প্রবৃদ্ধি", "মোবাইল ব্যাংকিং", "রেমিট্যান্স", "পরিসংখ্যান"]),
  P("cricket-stadium", "1540747913346-19e32dc3e97e", "ফ্লাডলাইটে আলোকিত ক্রিকেট স্টেডিয়াম", "A floodlit cricket stadium", ["sports"], ["cricket", "stadium", "series", "test", "t20", "odi", "ক্রিকেট", "স্টেডিয়াম", "সিরিজ", "টেস্ট"]),
  P("cricket-ball", "1531415074968-036ba1b575da", "মাঠে পড়ে থাকা ক্রিকেট বল", "A cricket ball on the grass", ["sports"], ["cricket", "school cricket", "bowler", "champions", "ক্রিকেট", "স্কুল ক্রিকেট", "চ্যাম্পিয়ন"]),
  P("football", "1574629810360-7efbbe195018", "মাঠে ফুটবল", "A football on the pitch", ["sports"], ["football", "soccer", "league", "goal", "fifa", "ফুটবল", "লিগ", "গোল"]),
  P("cycling-race", "1517649763962-0c623066013b", "সাইকেল প্রতিযোগিতা", "A cycling race", ["sports"], ["cycling", "race", "athletics", "marathon", "olympic", "সাইক্লিং", "দৌড়", "অ্যাথলেটিকস"]),
  P("school-books", "1503676260728-1c00da094a0b", "বই, আপেল ও বর্ণমালার ব্লক", "Books, an apple and alphabet blocks", ["education"], ["school", "textbook", "primary", "pupils", "book festival", "স্কুল", "পাঠ্যবই", "প্রাথমিক", "বই উৎসব", "শিক্ষার্থী"]),
  P("library", "1427504494785-3a9ca7044f45", "গ্রন্থাগারে এক শিক্ষার্থী", "A student in a library", ["education"], ["university", "admission", "exam", "results", "hsc", "ssc", "college", "library", "book fair", "বইমেলা", "বিশ্ববিদ্যালয়", "ভর্তি", "পরীক্ষা", "ফল", "কলেজ", "গ্রন্থাগার"]),
  P("circuit-board", "1518770660439-4636190af475", "ইলেকট্রনিক সার্কিট বোর্ড", "An electronic circuit board", ["technology"], ["chip", "semiconductor", "electronics", "hardware", "factory", "ইলেকট্রনিক", "চিপ", "হার্ডওয়্যার"]),
  P("code-laptop", "1488590528505-98d2b5aba04b", "ল্যাপটপের পর্দায় প্রোগ্রামিং কোড", "Code on a laptop screen", ["technology"], ["software", "app", "developer", "programming", "startup", "সফটওয়্যার", "অ্যাপ", "প্রোগ্রামিং", "স্টার্টআপ"]),
  P("digital-code", "1526374965328-7f61d4dc18c5", "পর্দায় ডিজিটাল কোডের সারি", "Streams of digital code", ["technology", "fact-check"], ["cyber", "hack", "cyber security", "cybersecurity", "otp", "password", "scam", "fraud", "সাইবার", "হ্যাক", "ওটিপি", "পাসওয়ার্ড", "প্রতারণা"]),
  P("forest", "1441974231531-c6227db76b6e", "ঘন বনের ভেতর দিয়ে পথ", "A path through a dense forest", ["environment"], ["forest", "sundarbans", "tiger", "trees", "wildlife", "সুন্দরবন", "বাঘ", "গাছ", "বন্যপ্রাণী"]),
  P("green-hills", "1470071459604-3b5ec3a7fe05", "সবুজ পাহাড় ও মেঘ", "Green hills under clouds", ["environment", "country"], ["hill", "hills", "tourism", "tourists", "bandarban", "পাহাড়", "পর্যটক", "পর্যটন", "বান্দরবান"]),
  P("field-sunset", "1500382017468-9049fed747ef", "সূর্যাস্তে পাকা ফসলের মাঠ", "A ripe crop field at sunset", ["country", "economy", "environment"], ["rice", "paddy", "harvest", "farmer", "farmers", "crop", "agriculture", "ধান", "ফসল", "কৃষক", "কৃষি", "চাষ", "চাষি"]),
  P("vegetable-market", "1464226184884-fa280b87c399", "বাজারে শীতের সবজি", "Fresh vegetables at a market", ["economy", "country"], ["vegetable", "vegetables", "price", "prices", "market", "bazaar", "food", "সবজি", "দাম", "বাজার", "খাদ্য", "দ্রব্যমূল্য"]),
  P("storm-clouds", "1527482797697-8795b05a13fe", "ঝড়ের কালো মেঘ", "Dark storm clouds over fields", ["national", "environment"], ["cyclone", "storm", "signal", "tornado", "disaster", "weather", "ঘূর্ণিঝড়", "ঝড়", "সংকেত", "দুর্যোগ", "আবহাওয়া"]),
  P("lake-dusk", "1561484930-998b6a7b22e8", "সন্ধ্যায় শান্ত হ্রদ", "A calm lake at dusk", ["environment"], ["lake", "wetland", "haor", "হ্রদ", "জলাশয়", "হাওর"]),
  P("airplane-wing", "1436491865332-7a61a109cc05", "মেঘের ওপর উড়োজাহাজের ডানা", "An aircraft wing above the clouds", ["probash", "international"], ["flight", "flights", "airport", "airline", "fog", "ফ্লাইট", "বিমান", "বিমানবন্দর", "উড়োজাহাজ"]),
  P("flight-window", "1488085061387-422e29b40080", "উড়োজাহাজের জানালা দিয়ে সূর্যাস্ত", "Sunset from an aircraft window", ["probash"], ["expatriate", "migrant", "workers abroad", "diaspora", "visa", "remittance", "gulf", "প্রবাসী", "প্রবাস", "ভিসা", "রেমিট্যান্স", "উপসাগরীয়"]),
  P("doctor-laptop", "1576091160550-2173dba999ef", "স্টেথোস্কোপ হাতে চিকিৎসক", "A doctor at work with a stethoscope", ["health"], ["doctor", "hospital", "clinic", "health centre", "telemedicine", "online ticket", "চিকিৎসক", "হাসপাতাল", "ক্লিনিক", "স্বাস্থ্যকেন্দ্র", "টেলিমেডিসিন"]),
  P("stethoscope", "1584982751601-97dcc096659c", "সাদা পটভূমিতে স্টেথোস্কোপ", "A stethoscope on a white background", ["health"], ["health", "dengue", "fever", "pneumonia", "নিউমোনিয়া", "vaccine", "disease", "medicine", "স্বাস্থ্য", "ডেঙ্গু", "জ্বর", "টিকা", "রোগ", "ওষুধ"]),
  P("surgeons", "1579684385127-1ef15d508118", "অস্ত্রোপচার কক্ষে চিকিৎসকেরা", "Surgeons in an operating theatre", ["health"], ["surgery", "operation", "icu", "patients", "অস্ত্রোপচার", "আইসিইউ", "রোগী"]),
  P("concert-lights", "1514525253161-7a46d19cd819", "কনসার্টে আলোর ঝলক", "Stage lights at a concert", ["entertainment"], ["concert", "music", "festival", "band", "song", "কনসার্ট", "গান", "উৎসব", "ব্যান্ড", "সংগীত"]),
  P("concert-crowd", "1501281668745-f7f57925c3b4", "কনসার্টে দর্শকের ভিড়", "A crowd at a concert", ["entertainment"], ["fans", "show", "folk", "performance", "audience", "দর্শক", "লোকসংগীত", "অনুষ্ঠান", "ভক্ত"]),
  P("cinema-hall", "1489599849927-2ee91cede3ba", "সিনেমা হলের আসন", "Seats in a cinema hall", ["entertainment"], ["film", "cinema", "movie", "drama", "ott", "actor", "চলচ্চিত্র", "সিনেমা", "নাটক", "নাট্য", "মঞ্চ", "প্রামাণ্যচিত্র", "অভিনেতা", "ওটিটি", "theatre", "documentary"]),
  P("city-skyline", "1477959858617-67f85cf4f1df", "উঁচু ভবনে ঘেরা শহর", "A city skyline", ["international", "economy"], ["urban", "capital", "summit", "শহর", "নগর", "সম্মেলন"]),
  P("city-street", "1449824913935-59a10b8d2000", "ব্যস্ত শহরের রাস্তা", "A busy city street", ["international", "national"], ["traffic", "road", "street", "transport", "যানজট", "সড়ক", "রাস্তা", "পরিবহন", "মহাসড়ক"]),
  P("ballot-box", "1540910419892-4a36d2c3266c", "ব্যালট বাক্সে ভোট দেওয়া", "Casting a vote in a ballot box", ["politics"], ["election", "vote", "voter", "voters", "ballot", "candidate", "candidates", "polls", "নির্বাচন", "ভোট", "ভোটার", "প্রার্থী", "ব্যালট"]),
  P("assembly-hall", "1555848962-6e79363ec58f", "সম্মেলন কক্ষে বৈঠক", "An assembly hall", ["international", "politics"], ["un", "united nations", "assembly", "talks", "climate talks", "council", "জাতিসংঘ", "আলোচনা", "পরিষদ", "জলবায়ু সম্মেলন"]),
  P("handshake", "1521791136064-7986c2920216", "করমর্দন", "A handshake", ["international", "economy", "politics"], ["deal", "agreement", "trade", "investment", "talks", "dialogue", "partnership", "চুক্তি", "বাণিজ্য", "বিনিয়োগ", "সংলাপ", "সমঝোতা"]),
  P("office-notes", "1454165804606-c3d57bc86b40", "ল্যাপটপে কাজ ও নোট নেওয়া", "Working on laptops and taking notes", ["economy", "technology"], ["jobs", "loan", "loans", "sme", "entrepreneur", "business", "চাকরি", "ঋণ", "উদ্যোক্তা", "ব্যবসা"]),
  P("skyscrapers", "1486406146926-c627a92ad1ab", "কাচঘেরা উঁচু ভবন", "Glass office towers", ["economy", "international"], ["bank", "banking", "export", "exporters", "company", "corporate", "ব্যাংক", "রপ্তানি", "রপ্তানিকারক", "প্রতিষ্ঠান"]),
  P("open-office", "1504384308090-c894fdcc538d", "খোলা অফিসে কর্মীরা", "People at work in an open office", ["technology", "economy"], ["outsourcing", "call centre", "employment", "আইটি", "কর্মী", "কর্মসংস্থান"]),
  P("office-corridor", "1497366216548-37526070297c", "অফিসের করিডর", "An office corridor", ["economy"], ["corridor", "ministry", "secretariat", "মন্ত্রণালয়", "সচিবালয়"]),
  P("beach-sunrise", "1507525428034-b723cf961d3e", "সূর্যোদয়ে সমুদ্রসৈকত", "A beach at sunrise", ["country", "environment"], ["beach", "sea", "cox's bazar", "coast", "coastal", "সৈকত", "সমুদ্র", "কক্সবাজার", "উপকূল", "উপকূলীয়"]),
  P("mountain-clouds", "1506905925346-21bda4d32df4", "মেঘের ওপর পাহাড়চূড়া", "Mountain peaks above the clouds", ["environment"], ["mountain", "himalaya", "glacier", "পর্বত", "হিমালয়", "হিমবাহ"]),
  P("green-valley", "1472214103451-9374bd1c798e", "সবুজ উপত্যকা", "A green valley", ["environment", "country"], ["nature", "tea", "tea garden", "valley", "sylhet", "প্রকৃতি", "চা", "চা বাগান", "সিলেট"]),
  P("hazy-hills", "1469474968028-56623f02e42e", "কুয়াশা আর ধোঁয়াশায় ঢাকা প্রান্তর", "Hills in haze and fog", ["environment", "national"], ["air quality", "pollution", "smog", "haze", "fog", "cold wave", "বায়ুমান", "দূষণ", "বায়ুদূষণ", "কুয়াশা", "ধোঁয়াশা", "শৈত্যপ্রবাহ"]),
  P("lake-boat", "1501785888041-af3ef285b470", "স্বচ্ছ জলে নৌকা", "A boat on clear water", ["country", "environment", "national"], ["boat", "river", "launch", "ferry", "dredging", "erosion", "নৌকা", "নদী", "লঞ্চ", "ফেরি", "খনন", "নদীভাঙন", "নৌযান"]),
  P("sea-waves", "1518837695005-2083093ee35b", "সমুদ্রের ঢেউ", "Waves at sea", ["national", "environment"], ["sea", "tide", "surge", "flood", "flooding", "water level", "ঢেউ", "জোয়ার", "জলোচ্ছ্বাস", "বন্যা"]),
  P("rain-storm", "1534274988757-a28bf1a57c17", "বৃষ্টি ও ঝোড়ো আকাশ", "Rain and a stormy sky", ["national", "environment"], ["rain", "monsoon", "rainfall", "thunder", "বৃষ্টি", "বর্ষা", "বজ্রপাত"]),
  P("relief-volunteers", "1593113598332-cd288d649433", "ত্রাণ বিতরণে স্বেচ্ছাসেবকেরা", "Volunteers handing out relief", ["national", "country"], ["relief", "aid", "shelter", "shelters", "homeless", "families", "donation", "ত্রাণ", "সহায়তা", "আশ্রয়কেন্দ্র", "আশ্রয়", "পরিবার"]),
  P("volunteer", "1559027615-cd4628902d4a", "স্বেচ্ছাসেবক", "A volunteer at an event", ["national", "health"], ["volunteer", "volunteers", "awareness", "campaign", "door to door", "community", "স্বেচ্ছাসেবক", "সচেতনতা", "প্রচারণা", "বাড়ি বাড়ি"]),
  P("coins-hands", "1532629345422-7515f3d16bb6", "হাতের তালুতে কয়েন", "Coins in cupped hands", ["economy"], ["poverty", "allowance", "wage", "wages", "salary", "savings", "দারিদ্র্য", "ভাতা", "মজুরি", "বেতন", "সঞ্চয়"]),
  P("robot", "1485827404703-89b55fcc595e", "মানবসদৃশ রোবট", "A humanoid robot", ["technology"], ["ai", "artificial intelligence", "robot", "automation", "chatbot", "এআই", "কৃত্রিম বুদ্ধিমত্তা", "রোবট"]),
  P("group-discussion", "1515187029135-18ee286d815b", "দলবদ্ধ আলোচনা সভা", "A group discussion", ["politics", "national"], ["meeting", "discussion", "party", "parties", "alliance", "grassroots", "বৈঠক", "সভা", "দল", "দলগুলো", "তৃণমূল", "জোট"]),
  P("workshop", "1556761175-5973dc0f32e7", "কর্মশালায় প্রশিক্ষণ", "A training workshop", ["technology", "education"], ["training", "workshop", "skills", "freelancing", "freelancer", "course", "প্রশিক্ষণ", "কর্মশালা", "দক্ষতা", "ফ্রিল্যান্সিং", "কোর্স"]),
  P("meeting-room", "1542744173-8e7e53415bb0", "ল্যাপটপ নিয়ে সভাকক্ষে আলোচনা", "A meeting room with laptops", ["technology", "economy"], ["conference", "seminar", "board", "সেমিনার", "সম্মেলন"]),
  P("laptop-team", "1553877522-43269d4ea984", "ল্যাপটপে কাজ করছেন তরুণেরা", "Young people working on laptops", ["technology"], ["internet", "online", "digital", "e-commerce", "broadband", "youth", "ইন্টারনেট", "অনলাইন", "ডিজিটাল", "ই-কমার্স", "তরুণ"]),
  P("laptop-dark", "1531297484001-80022131f5a1", "অন্ধকারে ল্যাপটপ", "A laptop glowing in the dark", ["technology", "fact-check"], ["mobile", "phone", "sms", "message", "privacy", "মোবাইল", "ফোন", "বার্তা", "এসএমএস", "গোপনীয়তা"]),
];

export const STOCK_CREDIT = { bn: "প্রতীকী ছবি: Unsplash", en: "Symbolic image: Unsplash" };
export const stockSrc = (id: string) => `/images/stock/${id}.jpg`;
export const stockById = (id?: string | null) => (id ? STOCK.find((p) => p.id === id || p.unsplash === id) : undefined);
export const unsplashPage = (p: StockPhoto) => `https://unsplash.com/photos/${p.unsplash}`;

const SECTION_DEFAULT: Record<string, string[]> = {
  national: ["storm-clouds", "relief-volunteers", "city-street", "lake-boat", "group-discussion"],
  politics: ["ballot-box", "parliament-chamber", "group-discussion", "assembly-hall", "handshake"],
  economy: ["vegetable-market", "trading-screen", "skyscrapers", "analytics-laptop", "office-notes", "stock-chart"],
  international: ["assembly-hall", "city-skyline", "handshake", "airplane-wing", "city-street"],
  country: ["field-sunset", "lake-boat", "green-valley", "beach-sunrise", "relief-volunteers"],
  sports: ["cricket-stadium", "football", "cricket-ball", "cycling-race"],
  entertainment: ["concert-lights", "cinema-hall", "concert-crowd"],
  education: ["library", "school-books", "workshop"],
  health: ["stethoscope", "doctor-laptop", "surgeons", "volunteer"],
  technology: ["laptop-team", "code-laptop", "circuit-board", "robot", "workshop", "laptop-dark"],
  environment: ["forest", "hazy-hills", "green-valley", "lake-dusk", "green-hills", "sea-waves"],
  probash: ["flight-window", "airplane-wing"],
  opinion: ["reading-newspaper", "newspapers", "typewriter-news"],
  "fact-check": ["typewriter-news", "digital-code", "laptop-dark"],
};

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function hasKey(text: string, key: string) {
  // Bangla adds endings to words (শীতের, ধানের), so a Bangla key must start a word but may run on.
  if (/[^\x00-\x7F]/.test(key)) return text.includes(` ${key}`) || new RegExp(`[\\s,.:;!?'"‘’“”()—–-]${key}`).test(text);
  return new RegExp(`(^|[^a-z])${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(e?s)?([^a-z]|$)`).test(text);
}

export type PhotoInput = { id?: string | number; section?: string; title?: string; slug?: string; summary?: string; tags?: string[]; photo?: string | null };

function score(s: PhotoInput) {
  // Headline, slug and tags decide; the summary only nudges.
  const main = ` ${[s.title, s.slug?.replace(/-/g, " "), ...(s.tags ?? [])].filter(Boolean).join(" ").toLowerCase()} `;
  const extra = ` ${(s.summary ?? "").toLowerCase()} `;
  return STOCK.map((p) => {
    let n = 0;
    for (const k of p.keys) {
      const key = k.toLowerCase();
      if (hasKey(main, key)) n += key.includes(" ") ? 4 : 3;
      else if (hasKey(extra, key)) n += 1;
    }
    if (s.section && p.sections.includes(s.section)) n += 1;
    return { p, n };
  });
}

/** Best-matching photos for a story, best first; section membership breaks ties. */
export function rankPhotos(s: PhotoInput, limit = 6): StockPhoto[] {
  return score(s)
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, limit)
    .map((x) => x.p);
}

/** The photo a story shows when it has no image of its own. Stable for the same story. */
export function photoFor(s: PhotoInput): StockPhoto {
  const own = stockById(s.photo);
  if (own) return own;
  const seed = hash(String(s.id ?? s.slug ?? s.title ?? ""));
  const scored = score(s);
  const top = Math.max(...scored.map((x) => x.n));
  if (top >= 3) {
    const best = scored.filter((x) => x.n === top);
    return best[seed % best.length].p;
  }
  const pool = SECTION_DEFAULT[s.section ?? ""] ?? ["newspapers", "reading-newspaper", "city-street"];
  return stockById(pool[seed % pool.length])!;
}

/** Keyword search over the built-in library (used when no photo API key is set). */
export function searchStock(q: string): StockPhoto[] {
  const words = q.toLowerCase().split(/[\s,]+/).filter(Boolean);
  if (!words.length) return STOCK;
  return STOCK.map((p) => ({ p, n: words.filter((w) => p.keys.some((k) => k.toLowerCase().includes(w)) || p.alt.en.toLowerCase().includes(w) || p.alt.bn.includes(w) || p.sections.includes(w)).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .map((x) => x.p);
}

/** Image, alt text and caption for a story that has no photo of its own. */
export function storyImage(s: PhotoInput, lang: "bn" | "en") {
  const p = photoFor(s);
  return { src: stockSrc(p.id), alt: p.alt[lang], caption: `${p.alt[lang]}${lang === "bn" ? "।" : "."} ${STOCK_CREDIT[lang]}`, photo: p };
}
