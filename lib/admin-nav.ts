export type Phase = "P1" | "P2" | "P3";
export type NavItem = { href: string; label: string; phase: Phase; ids: string; icon: string };
export type NavGroup = { label: string; items: NavItem[] };

export const phaseName: Record<Phase, string> = { P1: "Must-have", P2: "Should-have", P3: "Later" };

/** Purpose-built screens. Every other item in the sidebar is generated from lib/store resources. */
export const specialNav: Record<string, NavItem[]> = {
  Overview: [
    { href: "/admin", label: "Dashboard", phase: "P1", ids: "ANL-03 · AUT-21", icon: "LayoutDashboard" },
    { href: "/admin/roadmap", label: "Roadmap", phase: "P1", ids: "Plans", icon: "Map" },
  ],
  Newsroom: [
    { href: "/admin/articles/new", label: "Write a story", phase: "P1", ids: "CMS-02 · EWF-03", icon: "PenLine" },
    { href: "/admin/workflow", label: "Approval board", phase: "P1", ids: "EWF-02", icon: "Columns3" },
    { href: "/admin/homepage", label: "Homepage & breaking", phase: "P1", ids: "CMS-06 · WEB-10", icon: "Home" },
  ],
  Audience: [{ href: "/admin/distribution", label: "Distribution hub", phase: "P2", ids: "AUT-18 · ENG-01", icon: "Send" }],
  Insights: [
    { href: "/admin/analytics", label: "Analytics", phase: "P1", ids: "ANL-01…06 · §41 §42", icon: "BarChart3" },
    { href: "/admin/seo", label: "SEO & Google News", phase: "P1", ids: "SEO-01…09 · §33 §34", icon: "TrendingUp" },
  ],
  "Automation & AI": [
    { href: "/admin/automation", label: "Automation hub", phase: "P2", ids: "AUT-01 · AUT-10 · AUT-11", icon: "Zap" },
    { href: "/admin/ai", label: "AI gateway", phase: "P2", ids: "AUT-20 · AI-01", icon: "Bot" },
  ],
  "People & HR": [{ href: "/admin/roles", label: "Roles & permissions", phase: "P1", ids: "EWF-01 · §18", icon: "ShieldCheck" }],
  Platform: [
    { href: "/admin/system", label: "System health", phase: "P1", ids: "PLT-04 · OPS-05", icon: "Server" },
    { href: "/admin/settings", label: "Settings", phase: "P1", ids: "SITE-01 · §37", icon: "Settings" },
    { href: "/admin/developer", label: "Developer & database", phase: "P1", ids: "API · SQL schema", icon: "Code2" },
  ],
};

export const NAV_GROUPS = ["Overview", "Newsroom", "Content library", "Fact Check & trust", "Audience", "Revenue", "Marketplace", "Live data", "Insights", "Automation & AI", "People & HR", "Operations", "Platform"];
