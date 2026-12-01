import { businessResources } from "./r-business";
import { newsroomResources } from "./r-newsroom";
import { opsResources } from "./r-ops";
import type { Resource } from "./registry";

export * from "./registry";
export { ROLES } from "./r-ops";

export const resources: Resource[] = [...newsroomResources, ...businessResources, ...opsResources];
export const resourceMap: Record<string, Resource> = Object.fromEntries(resources.map((r) => [r.key, r]));
export const getResource = (key: string) => resourceMap[key];

export const GROUP_ORDER = ["Newsroom", "Content library", "Fact Check & trust", "Audience", "Revenue", "Marketplace", "Live data", "Automation & AI", "People & HR", "Operations", "Platform"];

/** Which roles may change records in each group (everyone can read; Auditor is read-only). */
const GROUP_WRITERS: Record<string, string[]> = {
  Newsroom: ["Editor-in-Chief", "Executive Editor", "Shift-in-charge", "Desk Editor", "Sub-editor", "Reporter", "Correspondent", "Translator", "Contributor"],
  "Content library": ["Editor-in-Chief", "Executive Editor", "Shift-in-charge", "Desk Editor", "Sub-editor", "Photojournalist", "Video Journalist", "SEO Manager"],
  "Fact Check & trust": ["Editor-in-Chief", "Executive Editor", "Shift-in-charge", "Fact Checker"],
  Audience: ["Editor-in-Chief", "Shift-in-charge", "Social Media Manager", "Moderator"],
  Revenue: ["Managing Director", "Ad Manager", "Accounts Manager"],
  Marketplace: ["Managing Director", "Ad Manager", "Moderator"],
  "Live data": ["Editor-in-Chief", "Shift-in-charge", "Desk Editor", "IT Administrator"],
  "Automation & AI": ["IT Administrator", "Editor-in-Chief"],
  "People & HR": ["HR Manager", "Managing Director"],
  Operations: ["Managing Director", "Accounts Manager", "HR Manager", "Editor-in-Chief"],
  Platform: ["IT Administrator"],
};

export type Permission = "create" | "update" | "delete" | "publish";

export function can(role: string, perm: Permission, r: Resource): boolean {
  if (role === "Auditor" || r.readonly) return false;
  if (perm === "publish") return ["Editor-in-Chief", "Executive Editor", "Shift-in-charge"].includes(role);
  if (role === "Super Admin") return true;
  if (role === "Editor-in-Chief" && perm !== "delete") return true;
  const writers = GROUP_WRITERS[r.group] ?? [];
  if (!writers.includes(role)) return false;
  if (perm === "delete") return !["Reporter", "Correspondent", "Contributor", "Translator", "Sub-editor"].includes(role);
  return true;
}
