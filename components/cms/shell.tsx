"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { buildNav, type NavGroup } from "@/lib/cms-nav";
import { ROLES } from "@/lib/store";
import { data, onChange, resetDemoData } from "@/lib/store/client";
import { setSession, useSession } from "@/lib/store/session";
import { aiStatus, type AiStatus } from "@/lib/ai/client";
import { Icon } from "./icons";
import { InboxRunner } from "./inbox";
import { SocialAutopilotRunner } from "./social";
import { Button, confirmBox, cx, Field, inputCls, toast, Toaster , DialogHost } from "./ui";

const OPEN_KEY = "tn:cms-nav";

function Logo() {
  return (
    <span className="inline-flex flex-col rounded-sm bg-[#D40000] px-2 py-1.5 font-display leading-[0.85] tracking-tight text-white">
      <span className="text-[0.9rem] font-light">True</span>
      <span className="text-[1.05rem] font-extrabold">News.</span>
    </span>
  );
}

function Sidebar({ nav, onNavigate }: { nav: NavGroup[]; onNavigate?: () => void }) {
  const pathname = usePathname() || "/admin";
  const [open, setOpen] = useState<Record<string, boolean>>({ Overview: true, "AI Studio": true, Content: true });
  const [q, setQ] = useState("");
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(OPEN_KEY) ?? "null");
      if (s) setOpen(s);
    } catch {
      /* ignore */
    }
  }, []);
  const isActive = (href: string) => href === pathname || (href !== "/admin" && pathname.startsWith(href + "/")) || (href === "/admin/articles" && pathname.startsWith("/admin/stories/") && pathname !== "/admin/stories/new");
  useEffect(() => {
    const g = nav.find((x) => x.items.some((i) => isActive(i.href)));
    if (g) setOpen((o) => (o[g.label] ? o : { ...o, [g.label]: true }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  const toggle = (l: string) =>
    setOpen((o) => {
      const n = { ...o, [l]: !o[l] };
      try {
        localStorage.setItem(OPEN_KEY, JSON.stringify(n));
      } catch {
        /* ignore */
      }
      return n;
    });
  const f = q.trim().toLowerCase();
  return (
    <div className="flex h-full flex-col">
      <Link href="/admin" onClick={onNavigate} className="flex items-center gap-3 px-5 pb-4 pt-5" aria-label="True News newsroom">
        <Logo />
        <span className="leading-tight"><span className="block text-[0.95rem] font-semibold text-slate-800">Newsroom</span><span className="block text-xs text-slate-500">AI-powered CMS</span></span>
      </Link>
      <div className="px-4 pb-2">
        <label htmlFor="nav-q" className="sr-only">Find a page</label>
        <input id="nav-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a page…" className="w-full rounded-xl border border-slate-200 bg-white/80 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-primary focus:outline-none" />
      </div>
      <nav aria-label="Admin" className="min-h-0 flex-1 overflow-y-auto px-3 pb-6">
        {nav.map((g) => {
          const items = g.items.filter((i) => !f || i.label.toLowerCase().includes(f));
          if (!items.length) return null;
          const expanded = !!f || open[g.label];
          return (
            <div key={g.label} className="mt-2">
              <button type="button" onClick={() => toggle(g.label)} aria-expanded={expanded} className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-[0.7rem] font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-800">
                <span className="flex items-center gap-1.5"><Icon name={g.icon} size={13} />{g.label}</span>
                <Icon name={expanded ? "ChevronDown" : "ChevronRight"} size={14} />
              </button>
              {expanded && (
                <ul className="mt-0.5 grid gap-0.5">
                  {items.map((i) => (
                    <li key={i.href}>
                      <Link href={i.href} onClick={onNavigate} aria-current={isActive(i.href) ? "page" : undefined} className={cx("flex items-center gap-2.5 rounded-xl px-3 py-2 text-[0.9rem]", isActive(i.href) ? "bg-primary-soft font-semibold text-primary-ink" : "text-slate-700 hover:bg-white")}>
                        <Icon name={i.icon} size={17} className={isActive(i.href) ? "text-primary" : "text-slate-500"} />
                        <span className="truncate">{i.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
      <div className="border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
        <Link href="/" className="font-medium text-slate-700 hover:text-primary-ink">View website</Link><span className="mx-1.5">·</span><Link href="/en" className="font-medium text-slate-700 hover:text-primary-ink">English</Link>
      </div>
    </div>
  );
}

type Note = { text: string; href: string; tone: "bad" | "warn" };
function useNotes(): Note[] {
  const [notes, setNotes] = useState<Note[]>([]);
  useEffect(() => {
    const load = async () => {
      const [arts, comments, creatives, runs, jobs, campaigns] = await Promise.all(["articles", "comments", "ad-creatives", "pipeline-runs", "ai-jobs", "ad-campaigns"].map((k) => data.list(k)));
      const n: Note[] = [];
      const review = arts.filter((a) => ["Submitted", "Under review", "Fact checking", "Legal review"].includes(String(a.status))).length;
      if (review) n.push({ text: `${review} stories waiting for review`, href: "/admin/queue", tone: "warn" });
      const aiDrafts = arts.filter((a) => a.origin === "ai" && a.status === "Draft").length;
      if (aiDrafts) n.push({ text: `${aiDrafts} AI drafts to check`, href: "/admin/queue", tone: "warn" });
      const pend = comments.filter((c) => c.status === "Pending" || c.status === "Flagged").length;
      if (pend) n.push({ text: `${pend} comments to moderate`, href: "/admin/comments", tone: "warn" });
      const cr = creatives.filter((c) => c.status === "Pending review").length;
      if (cr) n.push({ text: `${cr} ad creatives to approve`, href: "/admin/ad-creatives", tone: "warn" });
      const pc = campaigns.filter((c) => c.status === "Pending approval").length;
      if (pc) n.push({ text: `${pc} campaigns waiting for approval`, href: "/admin/ad-campaigns", tone: "warn" });
      const blocked = runs.filter((r) => r.status === "Blocked by policy" || r.status === "Failed").length;
      if (blocked) n.push({ text: `${blocked} Autopilot runs held or failed`, href: "/admin/pipeline-runs", tone: "bad" });
      const day = new Date().toISOString().slice(0, 10);
      const failed = jobs.filter((j) => j.status === "Failed" && String(j.createdAt).slice(0, 10) === day).length;
      if (failed) n.push({ text: `${failed} AI requests failed today`, href: "/admin/ai-jobs", tone: "bad" });
      setNotes(n);
    };
    load();
    return onChange(load);
  }, []);
  return notes;
}

export function useAiStatus() {
  const [s, setS] = useState<AiStatus | null>(null);
  useEffect(() => {
    aiStatus().then(setS);
  }, []);
  return s;
}

export function AiStatusPill({ s }: { s: AiStatus | null }) {
  if (!s) return null;
  const anyKey = s.providers.anthropic || s.providers.openai;
  const live = s.live && anyKey;
  return (
    <Link href="/admin/ai/settings" title={s.reason} className={cx("hidden items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold md:flex", live ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800")}>
      <span className={cx("h-2 w-2 rounded-full", live ? "bg-emerald-500" : "bg-amber-500")} />
      AI: {live ? `Live (${[s.providers.anthropic && "Claude", s.providers.openai && "OpenAI", s.providers.elevenlabs && "ElevenLabs"].filter(Boolean).join(", ")})` : "Demo mode"}
    </Link>
  );
}

/** Purge the website cache (server) and clear this browser's cached pages and data. */
function CacheTools() {
  const [busy, setBusy] = useState("");
  const purge = async () => {
    setBusy("purge");
    try {
      const r = await fetch("/api/admin/cache", { method: "POST" });
      const j = await r.json().catch(() => ({}));
      toast(r.ok ? "Website cache purged: readers get fresh pages" : String(j.error ?? "Could not purge"), r.ok ? "good" : "bad");
    } finally {
      setBusy("");
    }
  };
  const clear = async () => {
    setBusy("clear");
    try {
      if ("caches" in window) for (const k of await caches.keys()) await caches.delete(k);
      sessionStorage.clear();
      toast("Browser cache cleared");
    } finally {
      setBusy("");
    }
  };
  return (
    <span className="hidden items-center gap-1.5 xl:flex">
      <button type="button" onClick={purge} disabled={!!busy} className="whitespace-nowrap rounded-xl border border-dashed border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-primary hover:text-primary disabled:opacity-50">{busy === "purge" ? "Purging…" : "Purge cache"}</button>
      <button type="button" onClick={clear} disabled={!!busy} className="whitespace-nowrap rounded-xl border border-dashed border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-primary hover:text-primary disabled:opacity-50">{busy === "clear" ? "Clearing…" : "Clear cache"}</button>
    </span>
  );
}

const LINKS: [string, string][] = [
  ["Website (বাংলা)", "/"], ["English edition", "/en"], ["Latest news", "/latest"], ["Sitemap", "/sitemap.xml"], ["News sitemap", "/news-sitemap.xml"], ["RSS feed", "/feed.xml"], ["robots.txt", "/robots.txt"],
  ["Google Search Console", "https://search.google.com/search-console"], ["Google Analytics", "https://analytics.google.com/"], ["Google News Publisher Center", "https://publishercenter.google.com/"], ["Meta Business Suite", "https://business.facebook.com/"],
];

function QuickLinks({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <div className="relative hidden md:block">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex items-center gap-1 whitespace-nowrap rounded-xl border border-dashed border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-primary hover:text-primary">Links<Icon name="ChevronDown" size={13} /></button>
      {open && (
        <div className="absolute right-0 top-10 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
          {LINKS.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50">{label}<Icon name="ExternalLink" size={13} className="text-slate-400" /></a>)}
        </div>
      )}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/admin";
  const nav = useMemo(buildNav, []);
  const session = useSession();
  const notes = useNotes();
  const status = useAiStatus();
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState<"user" | "bell" | "links" | null>(null);
  const router = useRouter();
  useEffect(() => setMenu(null), [pathname]);
  if (pathname === "/admin/login") return <>{children}<Toaster /></>;
  const crumb = (() => {
    for (const g of nav) for (const i of g.items) if (i.href === pathname || (i.href !== "/admin" && pathname.startsWith(i.href + "/"))) return [g.label, i.label];
    if (pathname.startsWith("/admin/stories/")) return ["Content", "Story editor"];
    return ["Overview", "Dashboard"];
  })();
  const initials = session.name.split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "TN";

  return (
    <div className="min-h-screen bg-canvas text-slate-900 lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="hidden border-r border-slate-200 bg-[#F1F5F9] print:!hidden lg:sticky lg:top-0 lg:block lg:h-screen"><Sidebar nav={nav} /></aside>
      {mobile && (
        <div className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden" onClick={() => setMobile(false)}>
          <aside className="h-full w-[85%] max-w-xs bg-[#F1F5F9] shadow-xl" onClick={(e) => e.stopPropagation()}><Sidebar nav={nav} onNavigate={() => setMobile(false)} /></aside>
        </div>
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex print:hidden items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-2.5 backdrop-blur lg:px-8">
          <button type="button" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setMobile(true)} aria-label="Open menu"><Icon name="Menu" size={20} /></button>
          <nav aria-label="Breadcrumb" className="min-w-0 flex-1 truncate text-sm text-slate-500">{crumb[0]} <span className="mx-1 text-slate-300">/</span> <span className="font-semibold text-slate-900">{crumb[1]}</span></nav>
          <span className="ml-auto" />
          <CacheTools />
          <QuickLinks open={menu === "links"} onToggle={() => setMenu(menu === "links" ? null : "links")} />
          <AiStatusPill s={status} />
          <Link href="/admin/ai/writer" className="hidden items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-violet-600 to-primary px-3 py-2 text-sm font-medium text-white shadow-sm hover:opacity-95 sm:flex"><Icon name="Wand2" size={15} />Write with AI</Link>
          <Link href="/admin/stories/new" className="hidden items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 2xl:flex"><Icon name="Plus" size={15} />New story</Link>
          <div className="relative">
            <button type="button" onClick={() => setMenu(menu === "bell" ? null : "bell")} className="relative rounded-xl p-2.5 text-slate-600 hover:bg-slate-100" aria-label={`${notes.length} notifications`} aria-expanded={menu === "bell"}>
              <Icon name="Bell" size={19} />
              {notes.length > 0 && <span className="absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[0.6rem] font-bold text-white">{notes.length}</span>}
            </button>
            {menu === "bell" && (
              <div className="absolute right-0 top-12 w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">Needs attention</p>
                <ul>{notes.map((n, i) => <li key={i}><Link href={n.href} className="flex gap-2 rounded-xl px-2 py-2 text-sm text-slate-700 hover:bg-slate-50"><span className={cx("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.tone === "bad" ? "bg-red-500" : "bg-amber-500")} />{n.text}</Link></li>)}{notes.length === 0 && <li className="px-2 py-4 text-sm text-slate-500">All clear.</li>}</ul>
              </div>
            )}
          </div>
          <div className="relative">
            <button type="button" onClick={() => setMenu(menu === "user" ? null : "user")} className="flex items-center gap-2 rounded-xl p-1 pr-2 hover:bg-slate-100" aria-expanded={menu === "user"} aria-label="Account menu">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-mint-soft text-sm font-bold text-mint">{initials}</span>
              <span className="hidden whitespace-nowrap text-left leading-tight 2xl:block"><span className="block text-sm font-semibold">{session.name}</span><span className="block text-xs text-slate-500">{session.role}</span></span>
            </button>
            {menu === "user" && (
              <div className="absolute right-0 top-12 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                <p className="text-sm font-semibold">{session.name}</p>
                <p className="text-xs text-slate-500">{status?.authEnabled ? "Signed in" : "Demo mode (no password set)"}</p>
                <label htmlFor="role-switch" className="mt-3 block text-xs font-medium text-slate-500">Act as role (to test permissions)</label>
                <select id="role-switch" value={session.role} onChange={(e) => setSession({ ...session, role: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-2 py-2 text-sm">{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
                <div className="mt-3 grid gap-1 border-t border-slate-100 pt-2 text-sm">
                  <Link href="/admin/profile" className="rounded-lg px-2 py-1.5 hover:bg-slate-50">My profile</Link>
                  <Link href="/admin/settings" className="rounded-lg px-2 py-1.5 hover:bg-slate-50">Settings</Link>
                  <button type="button" onClick={async () => { if (await confirmBox("Reset all demo data in this browser?", { ok: "Reset", danger: true })) resetDemoData(); }} className="rounded-lg px-2 py-1.5 text-left hover:bg-slate-50">Reset demo data</button>
                  {status?.authEnabled && <button type="button" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); router.push("/admin/login"); }} className="rounded-lg px-2 py-1.5 text-left text-red-600 hover:bg-red-50">Sign out</button>}
                </div>
              </div>
            )}
          </div>
        </header>
        <main className="px-4 py-6 lg:px-10 lg:py-8 print:p-0" onClick={() => menu && setMenu(null)}>{children}</main>
      </div>
      <SocialAutopilotRunner />
      <InboxRunner />
      <DialogHost />
      <Toaster />
    </div>
  );
}

export function LoginScreen() {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const status = useAiStatus();
  return (
    <div className="grid min-h-screen place-items-center bg-canvas px-4">
      <form
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setErr("");
          const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: pw, name }) });
          setBusy(false);
          if (!res.ok) return setErr((await res.json().catch(() => ({}))).error ?? "Sign-in failed.");
          if (name) setSession({ name, role: "Editor-in-Chief" });
          router.push(new URLSearchParams(window.location.search).get("next") || "/admin");
        }}
      >
        <div className="flex items-center gap-3"><Logo /><div><p className="font-semibold">Newsroom sign-in</p><p className="text-xs text-slate-500">AI-powered CMS</p></div></div>
        {status && !status.authEnabled ? (
          <p className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">No password is set, so the admin is open in demo mode and AI runs in demo mode. Set <code>ADMIN_PASSWORD</code> on the server to require sign-in and turn on live AI. <Link href="/admin" className="font-semibold underline">Open the admin</Link></p>
        ) : (
          <div className="mt-5 grid gap-3">
            <Field label="Your name"><input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></Field>
            <Field label="Password" required><input type="password" required className={inputCls} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></Field>
            {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
            <Button type="submit" tone="primary" busy={busy}>Sign in</Button>
          </div>
        )}
      </form>
    </div>
  );
}
