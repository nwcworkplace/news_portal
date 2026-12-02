import { GROUP_ORDER, resources } from "@/lib/store";

export type NavItem = { href: string; label: string; icon: string };
export type NavGroup = { label: string; icon: string; items: NavItem[] };

const special: Record<string, NavItem[]> = {
  Overview: [
    { href: "/admin", label: "Dashboard", icon: "LayoutDashboard" },
    { href: "/admin/analytics", label: "Analytics", icon: "BarChart3" },
    { href: "/admin/profile", label: "My profile", icon: "User" },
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
    { href: "/admin/stories/new", label: "New post", icon: "PenLine" },
    { href: "/admin/posts", label: "Post list", icon: "Newspaper" },
    { href: "/admin/sort-news", label: "Sort news", icon: "ArrowUpDown" },
    { href: "/admin/posts/drafts", label: "Draft list", icon: "NotebookPen" },
    { href: "/admin/posts/photos", label: "Photo stories", icon: "Images" },
    { href: "/admin/posts/videos", label: "Video stories", icon: "Film" },
    { href: "/admin/queue", label: "Approval queue", icon: "Columns3" },
    { href: "/admin/homepage", label: "Homepage & breaking", icon: "Home" },
    { href: "/admin/archive", label: "News archive", icon: "History" },
  ],
  Desk: [
    { href: "/admin/desk/inbox", label: "Reporter inbox", icon: "Inbox" },
    { href: "/admin/desk/notifications", label: "Push notifications", icon: "Bell" },
    { href: "/admin/desk/comment-cards", label: "Comment cards & quotes", icon: "MessageCircle" },
    { href: "/admin/desk/special-tags", label: "Special tags", icon: "Tags" },
    { href: "/admin/desk/popular-news", label: "Popular news", icon: "Flame" },
    { href: "/admin/desk/pull-news", label: "Pull news", icon: "Rss" },
  ],
  "Growth & SEO": [{ href: "/admin/seo/meta-tags", label: "Post meta tags", icon: "Tags" }],
  Reports: [
    { href: "/admin/reports/tasks", label: "Task report", icon: "ClipboardCheck" },
    { href: "/admin/reports/hits", label: "Hit report", icon: "Filter" },
    { href: "/admin/reports/daily", label: "Daily report", icon: "FileText" },
    { href: "/admin/reports/monthly", label: "Monthly report", icon: "FileText" },
    { href: "/admin/reports/comparison", label: "Monthly comparison", icon: "Scale" },
  ],
  "Social media": [
    { href: "/admin/social", label: "Auto-share & accounts", icon: "Share2" },
    { href: "/admin/social/cards", label: "Photocard designer", icon: "Palette" },
    { href: "/admin/social/queue", label: "Post queue", icon: "ListChecks" },
  ],
  Ads: [{ href: "/admin/ads", label: "Ads dashboard", icon: "Gauge" }],
  "Team & security": [{ href: "/admin/roles", label: "Roles & permissions", icon: "ShieldCheck" }],
  Settings: [
    { href: "/admin/settings", label: "General settings", icon: "Settings2" },
    { href: "/admin/settings?tab=meta", label: "Meta & SEO settings", icon: "Tags" },
    { href: "/admin/settings?tab=social", label: "Social links", icon: "Share2" },
    { href: "/admin/settings?tab=features", label: "Features & data", icon: "Zap" },
    { href: "/admin/system", label: "System health", icon: "Server" },
    { href: "/admin/developer", label: "Developer & API", icon: "Code2" },
  ],
};

const GROUP_ICON: Record<string, string> = {
  Overview: "LayoutDashboard", "AI Studio": "Sparkles", Content: "Newspaper", Desk: "Radio", Reports: "FileText", Media: "Image", "Social media": "Share2", Ads: "Megaphone", Audience: "Users",
  Marketplace: "Store", Data: "LineChart", "Growth & SEO": "TrendingUp", "Team & security": "ShieldCheck", Settings: "Settings2",
};

// Modules that have a dedicated screen above instead of the generic list.
const HIDDEN = ["pipelines", "social-posts", "articles", "special-tags", "popular-news", "pulled-news", "quotes", "push", "reporter-tips"];

export function buildNav(): NavGroup[] {
  return ["Overview", ...GROUP_ORDER].map((label) => ({
    label,
    icon: GROUP_ICON[label] ?? "Circle",
    items: [
      ...(special[label] ?? []),
      ...resources.filter((r) => r.group === label && !HIDDEN.includes(r.key)).map((r) => ({ href: r.key === "articles" ? "/admin/articles" : `/admin/${r.key}`, label: r.key === "articles" ? "All stories" : r.label, icon: r.icon })),
    ],
  }));
}

/** Where a record opens: stories open in the editor, everything else in its record page. */
export const recordHref = (resource: string, id: string) => (resource === "articles" ? `/admin/stories/${id}` : resource === "pipelines" ? "/admin/ai/autopilot" : `/admin/${resource}/${id}`);
