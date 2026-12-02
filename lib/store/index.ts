import { adResources } from "./r-ads";
import { aiResources } from "./r-ai";
import { businessResources } from "./r-business";
import { newsroomResources } from "./r-newsroom";
import { opsResources } from "./r-ops";
import { socialResources } from "./r-social";
import { deskResources } from "./r-desk";
import { inboxResources } from "./r-inbox";
import type { Resource } from "./registry";

export * from "./registry";
export { ROLES } from "./r-ops";

/** Admin sections, in sidebar order. */
export const GROUP_ORDER = ["AI Studio", "Content", "Desk", "Media", "Social media", "Ads", "Audience", "Marketplace", "Data", "Growth & SEO", "Reports", "Team & security", "Settings"];

/** Which admin section each module lives in. */
const SECTION: Record<string, string> = {
  articles: "Content", assignments: "Content", pitches: "Content", calendar: "Content", corrections: "Content", translations: "Content",
  categories: "Content", tags: "Content", authors: "Content", locations: "Content", pages: "Content", menus: "Content", redirects: "Content",
  "fact-checks": "Content", complaints: "Content", "reader-reports": "Content", "legal-requests": "Content",
  media: "Media", videos: "Media", podcasts: "Media", galleries: "Media", "web-stories": "Media",
  "ai-jobs": "AI Studio", prompts: "AI Studio", pipelines: "AI Studio", "pipeline-runs": "AI Studio", voices: "AI Studio", "video-projects": "AI Studio",
  advertisers: "Ads", "ad-campaigns": "Ads", "ad-creatives": "Ads", "ad-placements": "Ads", "ad-rules": "Ads", sponsored: "Ads", "crm-leads": "Ads",
  readers: "Audience", comments: "Audience", newsletters: "Audience", subscribers: "Audience", push: "Desk", polls: "Desk", "live-updates": "Desk", breaking: "Desk", matches: "Desk", elections: "Desk", quizzes: "Audience", submissions: "Audience", tickets: "Audience",
  jobs: "Marketplace", "job-applications": "Marketplace", classifieds: "Marketplace", businesses: "Marketplace", events: "Marketplace", registrations: "Marketplace",
  "market-rates": "Data", "data-feeds": "Data", sources: "Data", "news-leads": "Data",
  "seo-issues": "Growth & SEO", experiments: "Growth & SEO", campaigns: "Growth & SEO", "utm-links": "Growth & SEO",
  staff: "Team & security", "press-cards": "Team & security", tasks: "Team & security", audit: "Team & security", compliance: "Team & security",
  languages: "Settings", integrations: "Settings", "api-keys": "Settings", webhooks: "Settings", backups: "Settings",
};

export const resources: Resource[] = [...aiResources, ...newsroomResources, ...inboxResources, ...deskResources, ...socialResources, ...adResources, ...businessResources, ...opsResources].map((r) => ({ ...r, group: SECTION[r.key] ?? r.group }));
export const resourceMap: Record<string, Resource> = Object.fromEntries(resources.map((r) => [r.key, r]));
export const getResource = (key: string) => resourceMap[key];

/** Which roles may change records in each section (everyone can read; Auditor is read-only). */
const GROUP_WRITERS: Record<string, string[]> = {
  "AI Studio": ["Editor-in-Chief", "Executive Editor", "Shift-in-charge", "Desk Editor", "IT Administrator"],
  Content: ["Editor-in-Chief", "Executive Editor", "Shift-in-charge", "Desk Editor", "Sub-editor", "Reporter", "Correspondent", "Translator", "Contributor", "Fact Checker"],
  Media: ["Editor-in-Chief", "Executive Editor", "Shift-in-charge", "Desk Editor", "Sub-editor", "Photojournalist", "Video Journalist", "SEO Manager"],
  Desk: ["Editor-in-Chief", "Executive Editor", "Shift-in-charge", "Desk Editor", "Sub-editor", "Social Media Manager", "SEO Manager"],
  Reports: ["Editor-in-Chief", "Executive Editor", "Managing Director", "SEO Manager"],
  "Social media": ["Editor-in-Chief", "Executive Editor", "Shift-in-charge", "Desk Editor", "Social Media Manager"],
  Ads: ["Managing Director", "Ad Manager", "Accounts Manager"],
  Audience: ["Editor-in-Chief", "Shift-in-charge", "Social Media Manager", "Moderator"],
  Marketplace: ["Managing Director", "Ad Manager", "Moderator"],
  Data: ["Editor-in-Chief", "Shift-in-charge", "Desk Editor", "IT Administrator"],
  "Growth & SEO": ["SEO Manager", "Social Media Manager", "Editor-in-Chief"],
  "Team & security": ["HR Manager", "Managing Director", "IT Administrator"],
  Settings: ["IT Administrator"],
};

export type Permission = "create" | "update" | "delete" | "publish";

export function can(role: string, perm: Permission, r: Resource): boolean {
  if (role === "Auditor" || r.readonly) return false;
  if (perm === "publish") return ["Super Admin", "Editor-in-Chief", "Executive Editor", "Shift-in-charge"].includes(role);
  if (role === "Super Admin") return true;
  if (role === "Editor-in-Chief" && perm !== "delete") return true;
  const writers = GROUP_WRITERS[r.group] ?? [];
  if (!writers.includes(role)) return false;
  if (perm === "delete") return !["Reporter", "Correspondent", "Contributor", "Translator", "Sub-editor"].includes(role);
  return true;
}
