export type Phase = "P1" | "P2" | "P3";
export type NavItem = { href: string; label: string; phase: Phase; ids: string };
export type NavGroup = { label: string; items: NavItem[] };

// Every screen is tagged with the plan phase it belongs to and the backlog IDs it shows.
export const adminNav: NavGroup[] = [
  {
    label: "Newsroom",
    items: [
      { href: "/admin", label: "Dashboard", phase: "P1", ids: "ANL-03, AUT-21" },
      { href: "/admin/articles", label: "Articles", phase: "P1", ids: "CMS-01, EWF-09" },
      { href: "/admin/articles/new", label: "Write a story", phase: "P1", ids: "CMS-02, EWF-03, LNG-06" },
      { href: "/admin/workflow", label: "Approval workflow", phase: "P1", ids: "EWF-02, EWF-04, EWF-08" },
      { href: "/admin/assignments", label: "Assignments & calendar", phase: "P2", ids: "EWF-10, AUT-16, AUT-17" },
      { href: "/admin/homepage", label: "Homepage & breaking", phase: "P1", ids: "CMS-06, WEB-03, WEB-10" },
      { href: "/admin/media", label: "Media library", phase: "P1", ids: "CMS-05, SEC-05, LEG-08" },
      { href: "/admin/fact-check", label: "Fact Check desk", phase: "P1", ids: "FCK-01, FCK-02, FCK-03" },
      { href: "/admin/leads", label: "Leads & submissions", phase: "P2", ids: "SUB-01, AGG-01, AUT-13" },
    ],
  },
  {
    label: "Audience",
    items: [
      { href: "/admin/distribution", label: "Distribution & alerts", phase: "P2", ids: "ENG-01, ENG-02, AUT-18" },
      { href: "/admin/seo", label: "SEO & Google News", phase: "P1", ids: "SEO-01…07" },
      { href: "/admin/analytics", label: "Analytics", phase: "P1", ids: "ANL-01, ANL-02, ANL-04" },
    ],
  },
  {
    label: "Revenue",
    items: [
      { href: "/admin/ads", label: "Advertising", phase: "P1", ids: "REV-01, REV-02, REV-04" },
      { href: "/admin/crm", label: "Advertiser CRM", phase: "P2", ids: "AUT-22" },
    ],
  },
  {
    label: "Automation & AI",
    items: [
      { href: "/admin/automation", label: "Automation hub", phase: "P2", ids: "AUT-01, AUT-02, AUT-10, AUT-11" },
      { href: "/admin/ai", label: "AI gateway", phase: "P2", ids: "AUT-20, AI-01" },
    ],
  },
  {
    label: "Governance",
    items: [
      { href: "/admin/people", label: "People & roles", phase: "P1", ids: "EWF-01, LEG-12, SEC-01" },
      { href: "/admin/complaints", label: "Complaints & legal", phase: "P1", ids: "LEG-04, LEG-10, AUT-23" },
      { href: "/admin/compliance", label: "Compliance calendar", phase: "P1", ids: "AUT-03" },
      { href: "/admin/audit", label: "Audit log", phase: "P1", ids: "SEC-06" },
    ],
  },
  {
    label: "Platform",
    items: [
      { href: "/admin/system", label: "System, backups & jobs", phase: "P1", ids: "PLT-04, OPS-01…05, AUT-02" },
      { href: "/admin/settings", label: "Site settings", phase: "P1", ids: "SITE-01" },
      { href: "/admin/roadmap", label: "Roadmap (all features)", phase: "P1", ids: "MVP + automation plans" },
    ],
  },
  {
    label: "Later modules",
    items: [
      { href: "/admin/later/reader-accounts", label: "Reader accounts", phase: "P3", ids: "USR-01, USR-02" },
      { href: "/admin/later/memberships", label: "Memberships & payments", phase: "P3", ids: "REV-07, AUT-39" },
      { href: "/admin/later/comments", label: "Comments & community", phase: "P3", ids: "ENG-06" },
      { href: "/admin/later/apps", label: "Mobile apps", phase: "P3", ids: "APP-01" },
      { href: "/admin/later/data-products", label: "Elections, sports, markets", phase: "P3", ids: "DAT-01…03" },
      { href: "/admin/later/back-office", label: "Finance & HR", phase: "P3", ids: "AUT-39…41" },
      { href: "/admin/later/expansion", label: "E-paper, jobs, events", phase: "P3", ids: "BIZ-01, AUT-48" },
    ],
  },
];

export const phaseName: Record<Phase, string> = { P1: "Must-have", P2: "Should-have", P3: "Later" };
