// Website settings edited in Admin → Settings. Stored in this browser for the
// demo (key "tn:settings"); move to the database with the other modules.

export const FEATURES: [string, string][] = [
  ["aiAssist", "AI news assistant on the website"], ["comments", "Reader comments"], ["liveBlog", "Live blogs"],
  ["webPush", "Browser push alerts"], ["jobs", "Jobs portal"], ["classifieds", "Classifieds"], ["cookieBanner", "Cookie consent banner"],
  ["trending", "Trending topics bar"], ["ticker", "Scrolling ticker"],
];

export const DEFAULT_SITE = {
  // General
  siteNameBn: "ট্রু নিউজ", siteNameEn: "True News", tagline: "সত্য খবর, যাচাই করা খবর", brandColor: "#D40000", hoverColor: "#B00000",
  editor: "", publisher: "", address: "", phone: "", email: "newsroom@truenews.press",
  aboutUs: "", contactUs: "", terms: "", privacy: "", adTariff: "", commentPolicy: "", footerInfo: "",
  logo: "", logo2: "", favicon: "", defaultImage: "",
  // Meta & SEO
  metaTitle: "True News | ট্রু নিউজ — Bangladesh news in Bangla and English", domain: "https://truenews.press", metaKeywords: "", metaDescription: "Latest news from Bangladesh and the world in Bangla and English: national, politics, economy, sports, technology and fact checks.",
  facebookPageId: "", facebookAppId: "", xUsername: "", autoRefresh: 0, headerCode: "", bodyCode: "", searchPlugin: "", googleVerification: "", bingVerification: "", ga4Id: "",
  // Social links
  facebook: "", x: "", instagram: "", youtube: "", linkedin: "", tiktok: "", whatsappChannel: "", telegram: "", threads: "", androidApp: "", iosApp: "", rss: "/feed.xml", otherSite1: "", otherSite2: "",
  features: Object.fromEntries(FEATURES.map(([k]) => [k, true])) as Record<string, boolean>,
};
export type SiteSettings = typeof DEFAULT_SITE;

export function readSite(): SiteSettings {
  try {
    const raw = JSON.parse(localStorage.getItem("tn:settings") ?? "{}");
    return { ...DEFAULT_SITE, ...raw, features: { ...DEFAULT_SITE.features, ...(raw.features ?? {}) } };
  } catch {
    return DEFAULT_SITE;
  }
}

export function saveSite(s: SiteSettings) {
  try {
    localStorage.setItem("tn:settings", JSON.stringify(s));
    window.dispatchEvent(new Event("tn:settings"));
  } catch {
    /* storage blocked */
  }
}
