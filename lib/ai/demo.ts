// Demo AI: deterministic stand-ins used until an API key is connected, so every
// AI screen and pipeline works end to end. Output follows the real schemas.
import type { TaskName, TaskOutput, TextInputT } from "./tasks";
import { rankPhotos } from "@/lib/photos";

const B = (lang: string, bn: string, en: string) => (lang === "bn" ? bn : en);

function sentences(t: string) {
  return t.replace(/\s+/g, " ").split(/(?<=[.!?।])\s+/).map((s) => s.trim()).filter(Boolean);
}
function firstWords(t: string, n: number) {
  const w = t.replace(/\s+/g, " ").trim().split(" ");
  return w.slice(0, n).join(" ") + (w.length > n ? "…" : "");
}
/** Demo stand-in for the AI's stock-photo search words: the best library match's English keyword. */
function photoQueryFor(text: string, section: string) {
  const best = rankPhotos({ title: text, section }, 1)[0];
  return best?.keys.find((k) => /^[\x00-\x7F]+$/.test(k)) ?? (section || "news");
}
function clip(t: string, n: number) {
  return t.length > n ? t.slice(0, n - 1).trimEnd() + "…" : t;
}
function slugify(t: string) {
  const ascii = t.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 60);
  return ascii || `story-${Math.abs(hash(t)).toString(36)}`;
}
function hash(t: string) {
  let h = 0;
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
  return h;
}
/** Demo stand-in for one field ("Generate with AI"): built from the context lines the admin sends. */
function demoField(i: TextInputT) {
  const lang = i.language;
  // Settings lines (section, district, edition…) are facts for a real AI, not text to copy.
  const lines = i.text.split("\n").filter((l) => !/^(Section|District|Edition|Content type|Type|Priority|Status|Language|Domain|Email|Phone)\s*:/i.test(l)).map((l) => l.replace(/^[A-Za-z][\w /&()'’-]{0,40}:\s*/, "").trim()).filter(Boolean);
  const ctx = lines.join(" ").trim() || B(lang, "নতুন উন্নয়ন প্রকল্পের কাজ শুরু হয়েছে।", "Work has begun on a new development project.");
  const ss = sentences(ctx);
  const lead = ss[0] ?? ctx;
  const head = clip(lead.replace(/[.।?!]$/, ""), 68);
  const m = i.mode.toLowerCase();
  const max = Number(/under (\d+) characters/.exec(i.extra)?.[1]) || 0;
  const fit = (t: string, n: number) => clip(t, max || n);
  if (/items in values/.test(i.extra)) {
    const words = head.split(/[\s,;:।]+/).filter((w) => w.length > 3).slice(0, 3);
    const base = B(lang, "বাংলাদেশ,সর্বশেষ খবর,ট্রু নিউজ,স্থানীয় খবর", "bangladesh,latest news,true news,local news").split(",");
    return { value: "", values: [...new Set([...words, ...base])].slice(0, 7) };
  }
  let value: string;
  if (m.includes("slug")) value = slugify(head);
  else if (/alt|photo caption|image/.test(m)) value = B(lang, `প্রতীকী ছবি: ${firstWords(lead, 6)}`, `Illustration: ${firstWords(lead, 6)}`);
  else if (m.includes("question")) value = B(lang, `${firstWords(lead, 8)} — আপনি কি একমত?`, `Do you agree: ${firstWords(lead, 8)}?`);
  else if (/seo title|meta title/.test(m)) value = clip(head, 58);
  else if (/meta description|seo description/.test(m)) value = clip(ss.slice(0, 2).join(" ") || ctx, 150);
  else if (/shoulder|kicker/.test(m)) value = B(lang, "সর্বশেষ", "Latest");
  else if (m.includes("hanger")) value = fit(firstWords(ss[1] ?? lead, 6), 60);
  else if (/about|contact|terms|privacy|policy|tariff|footer/.test(m))
    value = [B(lang, "ট্রু নিউজ বাংলা ও ইংরেজিতে বাংলাদেশ ও বিশ্বের যাচাই করা খবর প্রকাশ করে।", "True News publishes verified news from Bangladesh and the world in Bangla and English."), B(lang, `[${i.mode}: এখানে প্রতিষ্ঠানের নিজস্ব তথ্য, নাম, ঠিকানা ও নিয়ম যোগ করুন।]`, `[${i.mode}: add the newsroom's own details, names, address and rules here.]`), NOTE[lang]].join("\n\n");
  else if (/body|content|script/.test(m)) value = [lead, ...(ss.slice(1, 4).length ? ss.slice(1, 4) : [B(lang, "বিস্তারিত যাচাই চলছে।", "Details are being verified.")]), NOTE[lang]].join("\n\n");
  else if (/title|headline|name|subject|tagline|button|cta|card/.test(m)) value = fit(head, 68);
  else value = fit(ss.slice(0, 2).join(" ") || ctx, 220);
  return { value, values: [] };
}

const NOTE = { bn: "(ডেমো লেখা — এআই সংযুক্ত হলে আসল লেখা তৈরি হবে।)", en: "(Demo text — connect an AI provider for real writing.)" };

export function demoText<T extends TaskName>(task: T, i: TextInputT): TaskOutput<T> {
  const lang = i.language;
  const src = (i.brief || i.text || B(lang, "নতুন উন্নয়ন প্রকল্পের কাজ শুরু হয়েছে।", "Work has begun on a new development project.")).trim();
  const ss = sentences(src);
  const lead = ss[0] ?? src;
  const head = clip(lead.replace(/[.।]$/, ""), 68);
  const out: Record<TaskName, unknown> = {
    article: {
      headline: head,
      alternativeHeadlines: [clip(B(lang, `${firstWords(lead, 6)}: যা জানা গেল`, `${firstWords(lead, 6)}: what we know`), 68), clip(B(lang, `বিস্তারিত: ${firstWords(lead, 7)}`, `Explained: ${firstWords(lead, 7)}`), 68), clip(B(lang, `স্থানীয়দের চোখে ${firstWords(lead, 5)}`, `${firstWords(lead, 6)}, and why it matters`), 68)],
      kicker: B(lang, "সর্বশেষ", "Latest"),
      standfirst: clip(ss.slice(0, 2).join(" ") || src, 220),
      body: [
        lead,
        ...(ss.slice(1, 4).length ? ss.slice(1, 4) : [B(lang, "সংশ্লিষ্ট কর্মকর্তারা বিষয়টি নিশ্চিত করেছেন বলে প্রাথমিক তথ্যে জানা গেছে; বিস্তারিত যাচাই চলছে।", "Officials confirmed the development, according to initial information; details are being verified.")]),
        B(lang, "স্থানীয় বাসিন্দারা বলছেন, বিষয়টি তাদের দৈনন্দিন জীবনে প্রভাব ফেলবে। ট্রু নিউজ সংশ্লিষ্ট পক্ষগুলোর বক্তব্য জানার চেষ্টা করছে।", "Residents said the change would affect daily life. True News is seeking comment from those involved."),
        NOTE[lang],
      ],
      section: (i.section || "national") as never,
      tags: B(lang, "সর্বশেষ,বাংলাদেশ,স্থানীয় খবর", "latest,bangladesh,local news").split(","),
      district: "",
      seoTitle: clip(head, 58),
      metaDescription: clip(ss.slice(0, 2).join(" ") || src, 150),
      slug: slugify(i.text || i.brief || head),
      imagePrompt: `Editorial illustration about: ${firstWords(lead, 14)}. Flat colours, symbolic, no text, no real people.`,
      imageAlt: B(lang, `প্রতীকী ছবি: ${firstWords(lead, 6)}`, `Illustration: ${firstWords(lead, 6)}`),
      photoQuery: photoQueryFor(`${head} ${i.brief} ${i.text}`, i.section),
      socialPost: clip(`${head} — ${B(lang, "বিস্তারিত ট্রু নিউজে", "more on True News")}`, 240),
      pushAlert: clip(head, 95),
      claimsToVerify: ss.slice(0, 2).map((s) => clip(s, 140)),
      sensitivity: [],
      confidence: i.sources.trim() ? "high" : "medium",
    },
    headlines: { headlines: [["সরাসরি", "Straight"], ["ব্যাখ্যা", "Explainer"], ["স্থানীয় প্রভাব", "Local impact"], ["তথ্য", "Data"], ["প্রশ্ন", "Question"]].map(([b, e], k) => ({ text: clip(k === 0 ? head : `${B(lang, b, e)}: ${firstWords(lead, 7)}`, 68), angle: B(lang, b, e) })) },
    summary: { summary: clip(ss.slice(0, 2).join(" ") || src, 280), bullets: (ss.length ? ss : [src]).slice(0, 4).map((s) => clip(s, 120)) },
    seo: { seoTitle: clip(head, 58), metaDescription: clip(ss.slice(0, 2).join(" ") || src, 150), slug: slugify(head), keywords: B(lang, "বাংলাদেশ,সর্বশেষ খবর,ট্রু নিউজ", "bangladesh,latest news,true news").split(",") },
    translate: {
      headline: B(i.target, `[অনুবাদ] ${head}`, `[Translation] ${head}`),
      standfirst: B(i.target, "এটি ডেমো অনুবাদ; এআই সংযুক্ত হলে পূর্ণ অনুবাদ হবে।", "This is a demo translation; connect an AI provider for a full translation."),
      body: (ss.length ? ss : [src]).map((s) => B(i.target, `[অনুবাদ] ${s}`, `[Translated] ${s}`)),
    },
    tags: { tags: B(lang, "সর্বশেষ,বাংলাদেশ,সরকার,স্থানীয় খবর", "latest,bangladesh,government,local news").split(","), section: (i.section || "national") as never, district: "", people: [], organisations: [] },
    rewrite: { text: `${src} ${NOTE[lang]}`, changes: [B(lang, "ডেমো: লেখা অপরিবর্তিত", "Demo: text unchanged")] },
    factcheck: {
      claims: (ss.length ? ss : [src]).slice(0, 4).map((s, k) => ({ claim: clip(s, 160), risk: (k === 0 ? "high" : "medium") as "high" | "medium", howToVerify: B(lang, "মূল সূত্র ও সংশ্লিষ্ট দপ্তরের সঙ্গে মিলিয়ে দেখুন।", "Check against the original source and the responsible office.") })),
      legalRisks: [B(lang, "নাম উল্লেখ থাকলে বক্তব্য নেওয়া হয়েছে কি না দেখুন।", "If anyone is named, check they were asked for comment.")],
      missingAttribution: ss.filter((s) => !/বলেন|জানান|said|according/.test(s)).slice(0, 2).map((s) => clip(s, 120)),
      overall: B(lang, "ডেমো পর্যালোচনা: প্রকাশের আগে সব দাবি যাচাই করুন।", "Demo review: verify every claim before publishing."),
    },
    social: {
      cardHeadline: clip(head, 70),
      facebook: `${head}${B(lang, "।", ".")} ${clip(ss.slice(1, 2).join(" "), 160)}`.trim(),
      instagram: `${head}${B(lang, "।", ".")} ${clip(ss.slice(1, 2).join(" "), 160)}\n${B(lang, "বিস্তারিত: truenews.press", "Full story: truenews.press")}\n${B(lang, "#TrueNews #বাংলাদেশ #সর্বশেষ", "#TrueNews #Bangladesh #News")}`,
      x: clip(`${head} ${B(lang, "#বাংলাদেশ", "#Bangladesh")}`, 240),
      linkedin: `${head}. ${clip(ss.slice(1, 3).join(" "), 260)}`,
      threads: clip(`${head}. ${ss.slice(1, 2).join(" ")}`, 400),
      telegram: `${head}\n${clip(ss.slice(1, 2).join(" "), 200)}`,
      pinterest: clip(`${head}. ${ss.slice(1, 2).join(" ")}`, 300),
      whatsapp: `*${head}*`,
      hashtags: ["#TrueNews", B(lang, "#বাংলাদেশ", "#Bangladesh"), B(lang, "#সর্বশেষ", "#News")],
    },
    push: { title: clip(head, 48), body: clip(ss.slice(1, 2).join(" ") || B(lang, "বিস্তারিত দেখুন", "Tap for details"), 105) },
    newsletter: {
      subject: B(lang, "সকালের ট্রু নিউজ: আজকের গুরুত্বপূর্ণ খবর", "True News morning: today's key stories"),
      preheader: clip(head, 90),
      intro: B(lang, "শুভ সকাল। আজকের গুরুত্বপূর্ণ খবরগুলো একনজরে।", "Good morning. Here are today's key stories at a glance."),
      items: src.split(/\n+/).filter(Boolean).slice(0, 5).map((l) => ({ title: clip(l, 80), blurb: B(lang, "বিস্তারিত ট্রু নিউজে।", "More on True News.") })),
      signoff: B(lang, "— ট্রু নিউজ ডেস্ক", "— The True News desk"),
    },
    moderate: (() => {
      const t = src.toLowerCase();
      if (/(bit\.ly|free data|click here|http)/.test(t)) return { decision: "reject", categories: ["Spam"], reason: "Contains a link or promotional text." };
      if (/(idiot|stupid|kill|মেরে ফেল|গাধা|বলদ)/.test(t)) return { decision: "reject", categories: ["Abuse"], reason: "Personal attack or threat." };
      if (/(\d{11}|@\w+\.)/.test(t)) return { decision: "review", categories: ["Personal info"], reason: "May contain personal contact details." };
      return { decision: "approve", categories: [], reason: "No policy issues found (demo check)." };
    })(),
    video_script: {
      title: head,
      scenes: [
        { narration: lead, visual: "Map of Bangladesh highlighting the area, animated pin", onScreenText: clip(head, 40), seconds: 8 },
        ...(ss.slice(1, 4).length ? ss.slice(1, 4) : [B(lang, "বিস্তারিত তথ্য যাচাই চলছে।", "Details are being verified.")]).map((s, k) => ({ narration: s, visual: ["Illustrated scene of the location", "Simple bar chart of the key number", "Archive B-roll of the area (no faces)"][k % 3], onScreenText: clip(s, 40), seconds: 9 })),
        { narration: B(lang, "আরও খবরের জন্য চোখ রাখুন ট্রু নিউজে।", "Follow True News for more."), visual: "True News end card", onScreenText: "truenews.press", seconds: 5 },
      ],
      thumbnailText: clip(head, 30),
    },
    image_prompt: { prompt: `${i.extra || "Editorial illustration"}: ${firstWords(lead, 16)}. Symbolic, no text, no real people, no logos.`, alt: B(lang, `প্রতীকী ছবি: ${firstWords(lead, 6)}`, `Illustration: ${firstWords(lead, 6)}`) },
    field: demoField(i),
    ad_copy: { variants: [[B(lang, "আজই শুরু করুন", "Start today"), B(lang, "সহজে, নিরাপদে", "Simple and safe")], [B(lang, "বিশেষ অফার", "Special offer"), B(lang, "সীমিত সময়ের জন্য", "For a limited time")], [B(lang, "আরও জানুন", "Learn more"), B(lang, "আপনার জন্য তৈরি", "Made for you")]].map(([h, b]) => ({ headline: clip(`${h} — ${firstWords(src, 3)}`, 38), body: clip(`${b}. ${firstWords(src, 8)}`, 88), cta: B(lang, "জানুন", "Learn more") })) },
  };
  return out[task] as TaskOutput<T>;
}

/** Placeholder illustration (SVG data URL) used for demo image generation. */
export function demoImage(prompt: string, size: string): string {
  const [w, h] = size.split("x").map(Number);
  const hue = Math.abs(hash(prompt)) % 360;
  const words = prompt.replace(/[<>&"]/g, "").split(/\s+/).slice(0, 9).join(" ");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},55%,30%)"/><stop offset="1" stop-color="hsl(${(hue + 50) % 360},60%,55%)"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#g)"/>
<circle cx="${w * 0.75}" cy="${h * 0.3}" r="${Math.min(w, h) * 0.12}" fill="#fff" opacity=".25"/>
<path d="M0 ${h * 0.78} Q${w * 0.25} ${h * 0.62} ${w * 0.5} ${h * 0.72} T${w} ${h * 0.66} V${h} H0Z" fill="#fff" opacity=".18"/>
<path d="M0 ${h * 0.88} Q${w * 0.3} ${h * 0.78} ${w * 0.6} ${h * 0.86} T${w} ${h * 0.82} V${h} H0Z" fill="#fff" opacity=".12"/>
<text x="${w * 0.05}" y="${h * 0.12}" font-family="Arial, sans-serif" font-size="${Math.round(Math.min(w, h) * 0.035)}" fill="#fff" opacity=".85">AI ILLUSTRATION · DEMO</text>
<text x="${w * 0.05}" y="${h * 0.94}" font-family="Arial, sans-serif" font-size="${Math.round(Math.min(w, h) * 0.03)}" fill="#fff" opacity=".8">${words}</text>
</svg>`;
  return `data:image/svg+xml;base64,${typeof window === "undefined" ? Buffer.from(svg).toString("base64") : btoa(unescape(encodeURIComponent(svg)))}`;
}
