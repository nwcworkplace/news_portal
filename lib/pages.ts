import type { L10n } from "./data";

// Template text for trust and policy pages. Replace with counsel-approved text before launch.
export type InfoPage = { slug: string; title: L10n; intro: L10n; points: { bn: string[]; en: string[] } };

export const infoPages: InfoPage[] = [
  {
    slug: "about",
    title: { bn: "আমাদের সম্পর্কে", en: "About us" },
    intro: { bn: "ট্রু নিউজ বাংলাদেশকেন্দ্রিক একটি দ্বিভাষিক ডিজিটাল সংবাদমাধ্যম। আমাদের লক্ষ্য যাচাই করা, দায়িত্বশীল ও দ্রুত সংবাদ।", en: "True News is a bilingual, Bangladesh-focused digital news organisation committed to verified, responsible and timely journalism." },
    points: {
      bn: ["বাংলা ও ইংরেজি দুই সংস্করণ, আলাদা সম্পাদকীয় দল", "৮ বিভাগ ও ৬৪ জেলায় প্রতিনিধি", "নিজস্ব স্টুডিও: সংবাদ বুলেটিন, পডকাস্ট ও টক শো", "প্রতিটি সংশোধনী প্রকাশ্যে জানানো হয়"],
      en: ["Bangla and English editions with separate editorial teams", "Correspondents across 8 divisions and 64 districts", "In-house studio: news bulletins, podcasts and talk shows", "Every correction is published openly"],
    },
  },
  {
    slug: "ownership",
    title: { bn: "মালিকানা ও প্রকাশক", en: "Ownership and publisher" },
    intro: { bn: "প্রতিষ্ঠানের মালিকানা, সম্পাদক ও প্রকাশকের তথ্য এখানে প্রকাশ করা হবে।", en: "Company ownership and the names of the editor and publisher are published here." },
    points: { bn: ["প্রতিষ্ঠানের নাম ও নিবন্ধিত ঠিকানা (নমুনা)", "সম্পাদক: [নাম]", "প্রকাশক: [নাম]", "অনলাইন পোর্টাল নিবন্ধন নম্বর: আবেদন প্রক্রিয়াধীন"], en: ["Company name and registered address (sample)", "Editor: [name]", "Publisher: [name]", "Online portal registration number: application in progress"] },
  },
  {
    slug: "editorial-policy",
    title: { bn: "সম্পাদকীয় নীতি ও নৈতিকতা", en: "Editorial policy and code of ethics" },
    intro: { bn: "বাংলাদেশ প্রেস কাউন্সিলের আচরণবিধির আলোকে আমাদের সম্পাদকীয় নীতি।", en: "Our editorial standards, aligned with the Bangladesh Press Council Code of Conduct." },
    points: {
      bn: ["বিতর্কিত দাবিতে অন্তত দুটি স্বাধীন সূত্র", "সংবাদ, বিশ্লেষণ, মতামত ও স্পন্সরড কনটেন্ট আলাদা লেবেলে", "শিশু ও নির্যাতনের শিকার ব্যক্তির পরিচয় প্রকাশ করা হয় না", "স্বার্থের সংঘাত থাকলে প্রকাশ করা হয়", "অজ্ঞাত সূত্র ব্যবহারের কারণ সম্পাদক নথিভুক্ত করেন"],
      en: ["At least two independent sources for contested claims", "News, analysis, opinion and sponsored content are labelled separately", "We never identify children or victims of abuse", "Conflicts of interest are disclosed", "Editors record why an anonymous source is used"],
    },
  },
  {
    slug: "fact-checking-policy",
    title: { bn: "ফ্যাক্ট-চেক নীতি", en: "Fact-checking policy" },
    intro: { bn: "আমরা কীভাবে দাবি বেছে নিই, যাচাই করি এবং রায় দিই।", en: "How we choose claims, check them and rate them." },
    points: {
      bn: ["সাত ধাপের রেটিং: সত্য, প্রায় সত্য, আংশিক সত্য, বিভ্রান্তিকর, মিথ্যা, যাচাই করা যায়নি, ব্যঙ্গ", "প্রতিটি রায়ের সঙ্গে পদ্ধতি ও প্রমাণ প্রকাশ", "এআই শনাক্তকরণ টুলের ফল কেবল সহায়ক প্রমাণ", "রায়ের বিরুদ্ধে আপিল করা যায়"],
      en: ["Seven ratings: True, Mostly true, Partly true, Misleading, False, Unverified, Satire", "Method and evidence published with every rating", "AI-detection results are supporting evidence only", "Any rating can be appealed"],
    },
  },
  {
    slug: "corrections-policy",
    title: { bn: "সংশোধনী ও জবাব দেওয়ার অধিকার", en: "Corrections and right of reply" },
    intro: { bn: "ভুল হলে আমরা তা স্বীকার করি, সংশোধন করি এবং প্রকাশ্যে জানাই।", en: "When we get something wrong, we say so, fix it and record it publicly." },
    points: { bn: ["সংশোধনী লেখার নিচে তারিখসহ প্রকাশ", "সব সংশোধনী একটি তালিকায় থাকে", "অভিযোগ পাওয়ার ৪৮ ঘণ্টার মধ্যে প্রাপ্তি স্বীকার", "সংশ্লিষ্ট পক্ষের জবাব দেওয়ার সুযোগ"], en: ["Corrections appear on the story with a date", "All corrections are listed in one register", "Complaints acknowledged within 48 hours", "People affected by a story can reply"] },
  },
  {
    slug: "ai-policy",
    title: { bn: "এআই ব্যবহার নীতি", en: "AI usage policy" },
    intro: { bn: "এআই সাংবাদিকদের সহায়তা করে, সিদ্ধান্ত নেয় না।", en: "AI assists our journalists; it does not decide what is true or publish anything." },
    points: { bn: ["এআই-সহায়িত লেখা সম্পাদক যাচাই ও অনুমোদন করেন", "এআই ব্যবহার হলে লেবেলে জানানো হয়", "গোপন সূত্র ও অপ্রকাশিত অনুসন্ধানের তথ্য এআই-তে দেওয়া হয় না", "এআই নিজে কিছু প্রকাশ করে না"], en: ["Editors check and approve all AI-assisted work", "AI assistance is labelled", "Confidential sources and unpublished investigations never go into AI tools", "AI never publishes anything by itself"] },
  },
  {
    slug: "privacy",
    title: { bn: "গোপনীয়তা নীতি", en: "Privacy policy" },
    intro: { bn: "আমরা কী তথ্য সংগ্রহ করি, কেন করি এবং কতদিন রাখি।", en: "What data we collect, why, and how long we keep it." },
    points: { bn: ["বিশ্লেষণ ও বিজ্ঞাপনের কুকি সম্মতি সাপেক্ষে", "ইইউ ও যুক্তরাজ্যের পাঠকদের জন্য সম্মতি ব্যবস্থাপনা", "তথ্য দেখার ও মুছে ফেলার অনুরোধ করা যায়", "তথ্য সংরক্ষণের নির্দিষ্ট মেয়াদ"], en: ["Analytics and advertising cookies only with consent", "Consent management for EU and UK readers", "You can ask to see or delete your data", "Defined retention periods"] },
  },
  {
    slug: "terms",
    title: { bn: "ব্যবহারের শর্ত ও কপিরাইট", en: "Terms of use and copyright" },
    intro: { bn: "ট্রু নিউজের কনটেন্ট ব্যবহারের শর্ত।", en: "Terms for using True News content." },
    points: { bn: ["অনুমতি ছাড়া পুনঃপ্রকাশ নিষেধ", "উদ্ধৃতিতে উৎস ও লিংক উল্লেখ বাধ্যতামূলক", "কপিরাইট লঙ্ঘনের অভিযোগ অভিযোগ ফর্মে জানান"], en: ["No republication without permission", "Quotes must credit and link the source", "Report copyright concerns through the complaints form"] },
  },
  {
    slug: "accessibility",
    title: { bn: "অ্যাক্সেসিবিলিটি বিবৃতি", en: "Accessibility statement" },
    intro: { bn: "আমাদের লক্ষ্য WCAG 2.2 AA মান মেনে চলা।", en: "We aim to meet WCAG 2.2 Level AA." },
    points: { bn: ["স্ক্রিন রিডার ও কিবোর্ডে সম্পূর্ণ ব্যবহারযোগ্য", "চলমান শিরোনাম থামানো যায়", "লেখা ২০০% পর্যন্ত বড় করা যায়", "সমস্যা জানাতে অভিযোগ ফর্ম ব্যবহার করুন"], en: ["Usable with screen readers and keyboards", "The moving ticker can be paused", "Text can be enlarged to 200%", "Tell us about barriers through the complaints form"] },
  },
  {
    slug: "advertise",
    title: { bn: "বিজ্ঞাপন দিন", en: "Advertise with us" },
    intro: { bn: "ওয়েবসাইট, নিউজলেটার ও স্টুডিও অনুষ্ঠানে বিজ্ঞাপন ও স্পন্সরশিপ।", en: "Display, newsletter and studio sponsorship opportunities." },
    points: { bn: ["ডিসপ্লে বিজ্ঞাপন: লিডারবোর্ড, সাইডবার, ইন-আর্টিকেল", "পডকাস্ট ও টক শো স্পন্সরশিপ", "স্পন্সরড কনটেন্ট সব সময় স্পষ্ট লেবেলে", "জুয়া, বেটিং ও প্রতারণামূলক বিজ্ঞাপন গ্রহণ করা হয় না"], en: ["Display: leaderboard, sidebar, in-article", "Podcast and talk show sponsorship", "Sponsored content is always clearly labelled", "No gambling, betting or scam advertising"] },
  },
  {
    slug: "become-correspondent",
    title: { bn: "প্রতিনিধি হোন", en: "Become a correspondent" },
    intro: { bn: "আপনার জেলায় ট্রু নিউজের প্রতিনিধি হতে আবেদন করুন।", en: "Apply to represent True News in your district." },
    points: { bn: ["পরিচয় ও কাজের নমুনা যাচাই করা হয়", "নীতিমালা ও প্রশিক্ষণে সম্মতি দিতে হয়", "প্রেস কার্ড প্রকাশ্যে যাচাইযোগ্য"], en: ["Identity and work samples are verified", "You agree to our standards and training", "Press cards can be verified publicly"] },
  },
  {
    slug: "app",
    title: { bn: "ট্রু নিউজ অ্যাপ", en: "The True News app" },
    intro: { bn: "অ্যান্ড্রয়েড ও আইফোনের অ্যাপে ব্রেকিং নিউজ, জেলার খবর, ভিডিও ও অডিও খবর। এই ওয়েবসাইটও অ্যাপের মতো ইনস্টল করা যায় (PWA) এবং অফলাইনে সংরক্ষিত খবর পড়া যায়।", en: "Breaking news, district news, video and audio news on Android and iPhone. This website also installs like an app (PWA) and opens saved stories offline." },
    points: {
      bn: ["গুগল প্লে ও অ্যাপ স্টোর লিংক চালুর সময় যুক্ত হবে।", "ব্রাউজারের মেনু থেকে ‘হোম স্ক্রিনে যোগ করুন’ চাপলে ওয়েবসাইটটি অ্যাপের মতো খুলবে।", "ডেটা সাশ্রয়ী মোড ও ডার্ক মোড আছে।"],
      en: ["Google Play and App Store links are added at launch.", "Choose ‘Add to home screen’ in your browser to open the site like an app.", "Includes a data saver and dark mode."],
    },
  },
];

export const findInfoPage = (slug: string) => infoPages.find((p) => p.slug === slug);
