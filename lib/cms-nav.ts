import { GROUP_ORDER, resources } from "@/lib/store";

export type NavItem = { href: string; label: string; icon: string };
export type NavGroup = { label: string; icon: string; items: NavItem[] };

const special: Record<string, NavItem[]> = {
  Overview: [
    { href: "/admin", label: "Dashboard", icon: "LayoutDashboard" },
    { href: "/admin/analytics", label: "Analytics", icon: "BarChart3" },
  ],
  "AI Studio": [
    { href: "/admin/ai/writer", label: "AI Writer", icon: "Wand2" },
    { href: "/admin/ai/autopilot", label: "Autopilot", icon: "Rocket" },
    { href: "/admin/ai/images", label: "Image Studio", icon: "ImagePlus" },
    { href: "/admin/ai/voice", label: "Voice Studio", icon: "Mic" },
    { href: "/admin/ai/video", label: "Video Studio", icon: "Clapperboard" },
    { href: "/admin/ai/settings", label: "AI settings & keys", icon: "Settings2" },
  ],
  Content: [
    { href: "/admin/stories/new", label: "Write a story", icon: "PenLine" },
    { href: "/admin/queue", label: "Approval queue", icon: "Columns3" },
    { href: "/admin/homepage", label: "Homepage & breaking", icon: "Home" },
  ],
  "Social media": [
    { href: "/admin/social", label: "Auto-share & accounts", icon: "Share2" },
    { href: "/admin/social/cards", label: "Photocard designer", icon: "Palette" },
    { href: "/admin/social/queue", label: "Post queue", icon: "ListChecks" },
  ],
  Ads: [{ href: "/admin/ads", label: "Ads dashboard", icon: "Gauge" }],
  "Team & security": [{ href: "/admin/roles", label: "Roles & permissions", icon: "ShieldCheck" }],
  Settings: [
    { href: "/admin/settings", label: "Site settings", icon: "Settings2" },
    { href: "/admin/system", label: "System health", icon: "Server" },
    { href: "/admin/developer", label: "Developer & API", icon: "Code2" },
  ],
};

const GROUP_ICON: Record<string, string> = {
  Overview: "LayoutDashboard", "AI Studio": "Sparkles", Content: "Newspaper", Media: "Image", "Social media": "Share2", Ads: "Megaphone", Audience: "Users",
  Marketplace: "Store", Data: "LineChart", "Growth & SEO": "TrendingUp", "Team & security": "ShieldCheck", Settings: "Settings2",
};

export function buildNav(): NavGroup[] {
  return ["Overview", ...GROUP_ORDER].map((label) => ({
    label,
    icon: GROUP_ICON[label] ?? "Circle",
    items: [
      ...(special[label] ?? []),
      ...resources.filter((r) => r.group === label && !["pipelines", "social-posts"].includes(r.key)).map((r) => ({ href: r.key === "articles" ? "/admin/articles" : `/admin/${r.key}`, label: r.key === "articles" ? "All stories" : r.label, icon: r.icon })),
    ],
  }));
}

/** Where a record opens: stories open in the editor, everything else in its record page. */
export const recordHref = (resource: string, id: string) => (resource === "articles" ? `/admin/stories/${id}` : resource === "pipelines" ? "/admin/ai/autopilot" : `/admin/${resource}/${id}`);
