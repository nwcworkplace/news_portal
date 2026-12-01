"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { NAV_GROUPS, specialNav, type NavGroup } from "@/lib/admin-nav";
import { GROUP_ORDER, resources, ROLES, type Rec } from "@/lib/store";
import { data, resetDemoData, titleOf } from "@/lib/store/client";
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
      <div className="flex items-center gap-3 px-5 pb-4 pt-5">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-red-100 text-[#D40000]"><Icon name="Newspaper" size={22} /></span>
        <span className="leading-tight">
          <span className="block text-[1.05rem] font-bold text-slate-900">True News</span>
          <span className="block text-[0.8rem] text-slate-500">Verify well. Publish better.</span>
        </span>
      </div>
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

type Hit = { label: string; sub: string; href: string; icon: string };

function CommandPalette({ nav, onClose }: { nav: NavGroup[]; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [recs, setRecs] = useState<Hit[]>([]);
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    inputRef.current?.focus();
    Promise.all(resources.map((r) => data.list(r.key).then((rows: Rec[]) => rows.map((x) => ({ label: titleOf(r.key, x), sub: r.singular, href: r.key === "articles" ? `/admin/articles/${x.id}` : `/admin/${r.key}/${x.id}`, icon: r.icon })))))
      .then((all) => setRecs(all.flat()))
      .catch(() => setRecs([]));
  }, []);
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    const pages: Hit[] = nav.flatMap((g) => g.items.map((i) => ({ label: i.label, sub: g.label, href: i.href, icon: i.icon })));
    const creates: Hit[] = resources.filter((r) => !r.readonly).map((r) => ({ label: `New ${r.singular.toLowerCase()}`, sub: "Create", href: r.key === "articles" ? "/admin/articles/new" : `/admin/${r.key}?new=1`, icon: "Plus" }));
    if (!s) return pages.slice(0, 10);
    const m = (h: Hit) => h.label.toLowerCase().includes(s) || h.sub.toLowerCase().includes(s);
    return [...pages.filter(m).slice(0, 8), ...creates.filter(m).slice(0, 4), ...recs.filter(m).slice(0, 10)];
  }, [q, nav, recs]);
  const go = (h?: Hit) => {
    if (!h) return;
    onClose();
    router.push(h.href);
  };
  return (
    <div className="fixed inset-0 z-50 grid place-items-start bg-slate-900/30 px-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Search" className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-slate-100 px-4">
          <Icon name="Search" size={18} className="text-slate-400" />
          <input ref={inputRef} value={q} onChange={(e) => { setQ(e.target.value); setIdx(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(hits.length - 1, i + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
              if (e.key === "Enter") go(hits[idx]);
              if (e.key === "Escape") onClose();
            }}
            placeholder="Search pages, records, or type “new …”" className="h-14 flex-1 bg-transparent text-[0.95rem] focus:outline-none" aria-label="Search" />
          <kbd className="rounded-md border border-slate-200 px-1.5 py-0.5 text-xs text-slate-500">Esc</kbd>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {hits.map((h, i) => (
            <li key={h.href + h.label + i}>
              <button type="button" onMouseEnter={() => setIdx(i)} onClick={() => go(h)} className={cx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm", i === idx ? "bg-primary-soft text-primary-ink" : "text-slate-700")}>
                <Icon name={h.icon} size={17} className="shrink-0 text-slate-500" />
                <span className="min-w-0 flex-1 truncate">{h.label}</span>
                <span className="shrink-0 text-xs text-slate-400">{h.sub}</span>
              </button>
            </li>
          ))}
          {hits.length === 0 && <li className="px-3 py-6 text-center text-sm text-slate-500">Nothing found. Try another word.</li>}
        </ul>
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
  const [palette, setPalette] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState<"user" | "bell" | null>(null);
  const notes = useNotifications();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const initials = session.name.replace(/[^A-Za-zঀ-৿ ]/g, "").split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "MD";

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
          <div className="hidden items-center gap-3 md:flex">
            <span className="text-[#D40000]"><Icon name="Newspaper" size={30} /></span>
            <span className="leading-tight">
              <span className="block text-[1.15rem] font-bold text-slate-900">True News Newsroom</span>
              <span className="block text-sm text-slate-500">Verified news, every day.</span>
            </span>
          </div>
          <button type="button" onClick={() => setPalette(true)} className="ml-auto flex w-full max-w-md items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left text-sm text-slate-400 hover:border-slate-300 md:ml-8">
            <Icon name="Search" size={18} />
            <span className="flex-1 truncate">Search anything… (stories, people, invoices)</span>
            <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-xs text-slate-500 sm:inline">Ctrl K</kbd>
          </button>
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
      {palette && <CommandPalette nav={nav} onClose={() => setPalette(false)} />}
    </div>
  );
}
