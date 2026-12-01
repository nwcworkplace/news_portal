"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { NAV_GROUPS, specialNav, type NavGroup } from "@/lib/admin-nav";
import { GROUP_ORDER, resources, ROLES } from "@/lib/store";
import { data, resetDemoData } from "@/lib/store/client";
import { setSession, useSession } from "@/lib/store/session";
import { Icon } from "./icons";
import { PhaseBadge, cx } from "./ui";

export function buildNav(): NavGroup[] {
  const groups = Array.from(new Set([...NAV_GROUPS, ...GROUP_ORDER]));
  return groups
    .map((label) => ({
      label,
      items: [
        ...(specialNav[label] ?? []),
        ...resources.filter((r) => r.group === label).map((r) => ({ href: `/admin/${r.key}`, label: r.label, phase: r.phase, ids: r.ids, icon: r.icon })),
      ],
    }))
    .filter((g) => g.items.length > 0);
}

const OPEN_KEY = "tn:nav-open";

function Sidebar({ nav, onNavigate }: { nav: NavGroup[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<Record<string, boolean>>({ Overview: true, Newsroom: true });
  const [filter, setFilter] = useState("");
  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(OPEN_KEY) ?? "null");
      if (saved) setOpen(saved);
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    const g = nav.find((x) => x.items.some((i) => i.href === pathname || (i.href !== "/admin" && pathname.startsWith(i.href + "/"))));
    if (g) setOpen((o) => (o[g.label] ? o : { ...o, [g.label]: true }));
  }, [pathname, nav]);
  const toggle = (label: string) =>
    setOpen((o) => {
      const n = { ...o, [label]: !o[label] };
      try {
        window.localStorage.setItem(OPEN_KEY, JSON.stringify(n));
      } catch {
        /* ignore */
      }
      return n;
    });
  const f = filter.trim().toLowerCase();
  return (
    <div className="flex h-full flex-col">
      <Link href="/admin" onClick={onNavigate} className="flex items-center gap-3 px-5 pb-4 pt-5" aria-label="True News newsroom, dashboard">
        <span className="inline-flex flex-col rounded-sm bg-[#D40000] px-2 py-1.5 font-display leading-[0.85] tracking-tight text-white">
          <span className="text-[0.95rem] font-light">True</span>
          <span className="text-[1.1rem] font-extrabold">News.</span>
        </span>
        <span className="text-[0.95rem] font-semibold text-slate-700">Newsroom CMS</span>
      </Link>
      <div className="px-4 pb-2">
        <label htmlFor="nav-filter" className="sr-only">Find a page</label>
        <input id="nav-filter" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Find a page…" className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-primary focus:outline-none" />
      </div>
      <nav aria-label="Admin" className="min-h-0 flex-1 overflow-y-auto px-3 pb-6">
        {nav.map((g) => {
          const items = g.items.filter((i) => !f || i.label.toLowerCase().includes(f));
          if (!items.length) return null;
          const isOpen = Boolean(f) || open[g.label];
          return (
            <div key={g.label} className="mt-2">
              <button type="button" onClick={() => toggle(g.label)} aria-expanded={isOpen} className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-[0.7rem] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-600">
                {g.label}
                <Icon name="ChevronDown" size={14} className={cx("transition-transform", !isOpen && "-rotate-90")} />
              </button>
              {isOpen && (
                <ul className="mt-0.5 grid gap-0.5">
                  {items.map((it) => {
                    const active = pathname === it.href || (it.href !== "/admin" && !it.href.endsWith("/new") && pathname.startsWith(it.href + "/"));
                    return (
                      <li key={it.href}>
                        <Link href={it.href} onClick={onNavigate} aria-current={active ? "page" : undefined}
                          className={cx("flex items-center gap-3 rounded-xl px-3 py-2 text-[0.92rem]", active ? "bg-primary-soft font-semibold text-primary-ink" : "text-slate-700 hover:bg-white hover:text-slate-900")}>
                          <Icon name={it.icon} size={19} className={active ? "text-primary-ink" : "text-slate-500"} />
                          <span className="min-w-0 flex-1 truncate">{it.label}</span>
                          {it.phase !== "P1" && <PhaseBadge phase={it.phase} short />}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
        <Link href="/" className="font-medium text-slate-700 hover:text-primary-ink">View website (বাংলা)</Link>
        <span className="mx-1.5">·</span>
        <Link href="/en" className="font-medium text-slate-700 hover:text-primary-ink">English</Link>
      </div>
    </div>
  );
}

type Note = { text: string; href: string; tone: "bad" | "warn" };

function useNotifications(): Note[] {
  const [notes, setNotes] = useState<Note[]>([]);
  useEffect(() => {
    const load = async () => {
      const [asg, cmp, comp, runs, comments, social, flagged] = await Promise.all(["assignments", "complaints", "compliance", "workflow-runs", "comments", "social-posts", "articles"].map((k) => data.list(k)));
      const n: Note[] = [];
      asg.filter((a) => /Overdue|Escalated/.test(String(a.status))).forEach((a) => n.push({ text: `Assignment overdue: ${a.story}`, href: `/admin/assignments/${a.id}`, tone: "bad" }));
      cmp.filter((c) => /New|With legal/.test(String(c.status))).forEach((c) => n.push({ text: `Complaint ${c.ref}: ${c.status}`, href: `/admin/complaints/${c.id}`, tone: "warn" }));
      comp.filter((c) => /Due soon|Overdue/.test(String(c.status))).forEach((c) => n.push({ text: `Compliance: ${c.item}`, href: `/admin/compliance/${c.id}`, tone: "warn" }));
      runs.filter((r) => r.result === "Failed").forEach((r) => n.push({ text: `Automation failed: ${r.workflow}`, href: "/admin/automation", tone: "bad" }));
      const pend = comments.filter((c) => c.status === "Pending" || c.status === "Flagged").length;
      if (pend) n.push({ text: `${pend} comments waiting for moderation`, href: "/admin/comments", tone: "warn" });
      const q = social.filter((s) => s.status === "Awaiting approval").length;
      if (q) n.push({ text: `${q} social posts waiting for approval`, href: "/admin/social-posts", tone: "warn" });
      const legal = flagged.filter((a) => a.status === "Legal review").length;
      if (legal) n.push({ text: `${legal} stories in legal review`, href: "/admin/workflow", tone: "bad" });
      setNotes(n);
    };
    load();
  }, []);
  return notes;
}

export function Shell({ children }: { children: React.ReactNode }) {
  const nav = useMemo(buildNav, []);
  const session = useSession();
  const pathname = usePathname();
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState<"user" | "bell" | null>(null);
  const notes = useNotifications();
  const crumb = useMemo(() => {
    for (const g of nav) for (const i of g.items) if (i.href === pathname || (i.href !== "/admin" && pathname.startsWith(i.href + "/"))) return [g.label, i.label];
    return ["Overview", "Dashboard"];
  }, [nav, pathname]);
  const initials = session.name.replace(/[^A-Za-zঀ-৿ ]/g, "").split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "TN";

  return (
    <div className="min-h-screen bg-canvas text-slate-900 lg:grid lg:grid-cols-[17.5rem_1fr]">
      <aside className="hidden border-r border-slate-200 bg-[#F1F5F9] lg:sticky lg:top-0 lg:block lg:h-screen">
        <Sidebar nav={nav} />
      </aside>
      {mobile && (
        <div className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden" onClick={() => setMobile(false)}>
          <aside className="h-full w-[85%] max-w-xs bg-[#F1F5F9] shadow-xl" onClick={(e) => e.stopPropagation()}>
            <Sidebar nav={nav} onNavigate={() => setMobile(false)} />
          </aside>
        </div>
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:px-8">
          <button type="button" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Icon name="Menu" size={20} /></button>
          <nav aria-label="Breadcrumb" className="min-w-0 truncate text-sm text-slate-500">
            {crumb[0]} <span className="mx-1 text-slate-300">/</span> <span className="font-semibold text-slate-900">{crumb[1]}</span>
          </nav>
          <span className="ml-auto" />
          <div className="relative">
            <button type="button" onClick={() => setMenu(menu === "bell" ? null : "bell")} className="relative rounded-xl p-2.5 text-slate-600 hover:bg-slate-100" aria-label={`${notes.length} notifications`} aria-expanded={menu === "bell"}>
              <Icon name="Bell" size={20} />
              {notes.length > 0 && <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[0.6rem] font-bold text-white">{notes.length}</span>}
            </button>
            {menu === "bell" && (
              <div className="absolute right-0 top-12 w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Needs attention</p>
                <ul className="max-h-80 overflow-y-auto">
                  {notes.map((n, i) => (
                    <li key={i}><Link href={n.href} onClick={() => setMenu(null)} className="flex gap-2 rounded-xl px-2 py-2 text-sm text-slate-700 hover:bg-slate-50"><span className={cx("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.tone === "bad" ? "bg-red-500" : "bg-amber-500")} />{n.text}</Link></li>
                  ))}
                  {notes.length === 0 && <li className="px-2 py-4 text-sm text-slate-500">All clear.</li>}
                </ul>
              </div>
            )}
          </div>
          <div className="relative">
            <button type="button" onClick={() => setMenu(menu === "user" ? null : "user")} className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-slate-100" aria-expanded={menu === "user"}>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-mint-soft text-sm font-bold text-mint">{initials}</span>
              <span className="hidden text-left leading-tight xl:block"><span className="block text-sm font-semibold">{session.name}</span><span className="block text-xs text-slate-500">{session.role}</span></span>
            </button>
            {menu === "user" && (
              <div className="absolute right-0 top-12 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                <p className="text-sm font-semibold">{session.name}</p>
                <p className="text-xs text-slate-500">Demo sign-in · MFA verified</p>
                <label htmlFor="role-switch" className="mt-3 block text-xs font-medium text-slate-500">Act as role (to test permissions)</label>
                <select id="role-switch" value={session.role} onChange={(e) => setSession({ ...session, role: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-2 py-2 text-sm">
                  {ROLES.map((r) => <option key={r}>{r}</option>)}
                </select>
                <div className="mt-3 grid gap-1 border-t border-slate-100 pt-2 text-sm">
                  <Link href="/admin/settings" onClick={() => setMenu(null)} className="rounded-lg px-2 py-1.5 hover:bg-slate-50">Profile & settings</Link>
                  <button type="button" onClick={() => { resetDemoData(); setMenu(null); }} className="rounded-lg px-2 py-1.5 text-left hover:bg-slate-50">Reset demo data</button>
                  <Link href="/" className="rounded-lg px-2 py-1.5 hover:bg-slate-50">View website</Link>
                </div>
              </div>
            )}
          </div>
        </header>
        <main className="px-4 py-6 lg:px-10 lg:py-8" onClick={() => menu && setMenu(null)}>{children}</main>
      </div>
    </div>
  );
}
