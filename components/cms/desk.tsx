"use client";

// Daily newsroom desk: post lists, Sort News (placements), news archive,
// comment cards, pulled news, push notifications, special tags, popular news
// and the bulk post meta-tag editor.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { aiText, AiCallError } from "@/lib/ai/client";
import { putFile } from "@/lib/blobstore";
import { storyImage } from "@/lib/photos";
import { renderCard, renderQuoteCard, toTemplate } from "@/lib/social/card";
import { SECTION_NAMES, cardDataFor, pickTemplate, sponsorFor } from "@/lib/social/client";
import type { Rec } from "@/lib/store";
import { data, useCollection } from "@/lib/store/client";
import { useSession } from "@/lib/store/session";
import { ARTICLE_VIA, PLACEMENTS } from "@/lib/store/r-newsroom";
import { StoredImage, saveStory } from "./ai-kit";
import { Icon } from "./icons";
import { Button, Card, confirmBox, cx, Drawer, Empty, Field, fmtDT, inputCls, Notice, PageHeader, Pill, Stat, toast, toneFor } from "./ui";

export const PUB = /Published|Updated|Corrected/;
const REVIEW = ["Draft", "Submitted", "Under review", "Fact checking", "Legal review", "Revision required", "Approved", "Assigned"];
const SECTIONS = Object.keys(SECTION_NAMES).filter((s) => s !== "law-crime");
const secName = (s: unknown) => SECTION_NAMES[String(s)]?.en ?? String(s ?? "");
const day = (v: unknown) => String(v ?? "").slice(0, 10);
const when = (a: Rec) => String(a.publishAt || a.updatedAt || a.createdAt);
const PLACE_SHORT: Record<string, string> = { Lead: "L", "Top 1": "T1", "Top 2": "T2", "Top 3": "T3", "Top 4": "T4", "Top 5": "T5", "Top 6": "T6", "Top 7": "T7", "Top 8": "T8", "Top 9": "T9", "Top 10": "T10" };
const LOCK_MIN = 30;

export function isLocked(a: Rec, me?: string) {
  return !!a.lockedBy && a.lockedBy !== me && !!a.lockedAt && Date.now() - Date.parse(String(a.lockedAt)) < LOCK_MIN * 60_000;
}

export function newsId(a: Rec) {
  const n = String(a.id).replace(/\D/g, "");
  return n.length > 3 ? n.slice(-6) : String(a.id);
}

/** Small story picture: its own image or the matching free photo. */
export function Thumb({ a, className }: { a: Rec; className?: string }) {
  const own = typeof a.imageRef === "string" && a.imageRef ? a.imageRef : "";
  if (own) return <StoredImage refId={own} alt="" className={cx("aspect-[3/2] w-full", className)} />;
  const img = storyImage({ id: a.id, section: String(a.section ?? ""), title: String(a.title ?? ""), tags: Array.isArray(a.tags) ? (a.tags as string[]) : [] }, a.edition === "en" ? "en" : "bn");
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={img.src} alt="" loading="lazy" className={cx("aspect-[3/2] w-full rounded-xl object-cover", className)} />;
}

function useSponsors() {
  const { rows } = useCollection("card-sponsors");
  return rows ?? [];
}

async function downloadCard(a: Rec, templates: Rec[], sponsors: Rec[]) {
  const tpl = pickTemplate(templates);
  const c = await renderCard(toTemplate(tpl), { ...cardDataFor(a, String(a.photocardCaption || "") || undefined), sponsor: sponsorFor(a, sponsors) });
  const link = document.createElement("a");
  link.href = c.toDataURL("image/jpeg", 0.92);
  link.download = `photocard-${newsId(a)}.jpg`;
  link.click();
}

export async function sendPush(a: Rec, by: string) {
  const audience = a.edition === "en" ? "All English readers" : "All Bangla readers";
  await data.create("push", { title: String(a.title), audience, sentAt: new Date().toISOString().slice(0, 16), status: "Sent", ctr: 0, sentBy: by, story: a.id });
  await data.update("articles", a.id, { pushCount: (Number(a.pushCount) || 0) + 1, pushedAt: new Date().toISOString() });
}

function csv(rows: Rec[], name: string) {
  const cols = ["id", "title", "edition", "section", "status", "placement", "author", "createdBy", "updatedBy", "publishAt", "views"];
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const body = [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob(["﻿" + body], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

/* ================= Post lists ================= */

type View = "all" | "drafts" | "photo" | "video";
const VIEW_TITLE: Record<View, [string, string]> = {
  all: ["Post list", "Every published story with its place on the homepage, photocard and push alert."],
  drafts: ["Draft list", "Stories still being written or reviewed."],
  photo: ["Photo stories", "Photo features and galleries published as stories."],
  video: ["Video stories", "Stories built around a video."],
};

export function PostList({ view = "all" }: { view?: View }) {
  const arts = useCollection("articles");
  const templates = useCollection("card-templates");
  const sponsors = useSponsors();
  const session = useSession();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [cat, setCat] = useState("");
  const [ed, setEd] = useState("");
  const [via, setVia] = useState("");
  const [q, setQ] = useState("");
  const [size, setSize] = useState(25);
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<string[]>([]);
  const [bulk, setBulk] = useState("");

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (arts.rows ?? [])
      .filter((a) => (view === "drafts" ? REVIEW.includes(String(a.status)) : view === "all" ? PUB.test(String(a.status)) || a.status === "Scheduled" : PUB.test(String(a.status)) && a.type === (view === "photo" ? "photo" : "video")))
      .filter((a) => !cat || a.section === cat || (Array.isArray(a.categories) && (a.categories as string[]).includes(cat)))
      .filter((a) => !ed || a.edition === ed)
      .filter((a) => !via || String(a.via || "Staff") === via)
      .filter((a) => (!from || day(when(a)) >= from) && (!to || day(when(a)) <= to))
      .filter((a) => !s || String(a.title).toLowerCase().includes(s) || newsId(a) === s || String(a.id).toLowerCase() === s)
      .sort((x, y) => when(y).localeCompare(when(x)));
  }, [arts.rows, view, cat, ed, via, from, to, q]);
  const shown = rows.slice(page * size, page * size + size);
  const [title, sub] = VIEW_TITLE[view];

  const applyBulk = async () => {
    if (!bulk || !sel.length) return;
    for (const id of sel) {
      if (bulk === "delete") await data.remove("articles", id);
      else if (bulk === "draft") await data.update("articles", id, { status: "Draft" });
      else if (bulk === "unpublish") await data.update("articles", id, { status: "Unpublished" });
      else if (bulk === "scroll") await data.update("articles", id, { scroll: true });
      else if (bulk === "latest") await data.update("articles", id, { latest: false });
    }
    toast(`${sel.length} stories updated`);
    setSel([]);
    setBulk("");
  };

  return (
    <div>
      <PageHeader title={title} icon={view === "drafts" ? "NotebookPen" : view === "photo" ? "Images" : view === "video" ? "Film" : "Newspaper"} sub={sub}
        actions={<Link href="/admin/stories/new" className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-ink"><Icon name="Plus" size={15} />New post</Link>} />
      <Card pad={false}>
        <div className="flex flex-wrap items-end gap-2 border-b border-slate-100 p-4">
          <Field label="From"><input type="date" className={inputCls} value={from} onChange={(e) => { setFrom(e.target.value); setPage(0); }} /></Field>
          <Field label="To"><input type="date" className={inputCls} value={to} onChange={(e) => { setTo(e.target.value); setPage(0); }} /></Field>
          <Field label="Category"><select className={inputCls} value={cat} onChange={(e) => { setCat(e.target.value); setPage(0); }}><option value="">All categories</option>{SECTIONS.map((s) => <option key={s} value={s}>{secName(s)}</option>)}</select></Field>
          <Field label="Edition"><select className={inputCls} value={ed} onChange={(e) => setEd(e.target.value)}><option value="">Both</option><option value="bn">বাংলা</option><option value="en">English</option></select></Field>
          <Field label="Came from"><select className={inputCls} value={via} onChange={(e) => { setVia(e.target.value); setPage(0); }}><option value="">All sources</option>{ARTICLE_VIA.map((v) => <option key={v} value={v}>{v}</option>)}</select></Field>
          <div className="min-w-[14rem] flex-1"><Field label="Headline or news ID"><input className={inputCls} value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search…" /></Field></div>
          <Field label="Rows"><select className={inputCls} value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}>{[10, 25, 50, 100].map((n) => <option key={n} value={n}>{n}</option>)}</select></Field>
          <Button icon="Download" onClick={() => csv(rows, view === "drafts" ? "drafts" : "posts")}>Report (CSV)</Button>
        </div>
        {arts.rows === null ? <p className="p-5 text-sm text-slate-500">Loading…</p> : shown.length === 0 ? <div className="p-5"><Empty icon="Newspaper" title="No stories match">Change the filters or write a new story.</Empty></div> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[60rem] text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="w-10 px-4 py-2.5"><input type="checkbox" aria-label="Select all" className="accent-primary" checked={sel.length === shown.length} onChange={(e) => setSel(e.target.checked ? shown.map((a) => a.id) : [])} /></th>
                  <th className="px-2 py-2.5">Headline</th><th className="px-2 py-2.5">Place</th><th className="w-24 px-2 py-2.5">Photo</th><th className="px-2 py-2.5">Category</th><th className="px-2 py-2.5">Created & updated</th><th className="px-2 py-2.5">Card</th><th className="px-2 py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((a) => {
                  const locked = isLocked(a, session.name);
                  return (
                    <tr key={a.id} className={cx("align-top", locked && "bg-emerald-50/60")}>
                      <td className="px-4 py-3"><input type="checkbox" aria-label={`Select ${a.title}`} className="accent-primary" checked={sel.includes(a.id)} onChange={(e) => setSel(e.target.checked ? [...sel, a.id] : sel.filter((x) => x !== a.id))} /></td>
                      <td className="max-w-[22rem] px-2 py-3">
                        <Link href={`/admin/stories/${a.id}`} className={cx("font-medium hover:text-primary", a.edition === "bn" && "font-bn")}>{a.shoulder ? <span className="text-red-600">{String(a.shoulder)} • </span> : null}{String(a.title)}</Link>
                        {a.hanger ? <span className="text-violet-700"> • {String(a.hanger)}</span> : null}
                        <p className="mt-1 text-xs text-slate-500">ID {newsId(a)} · {a.edition === "en" ? "English" : "বাংলা"} · <span className={cx("font-medium", !!a.via && a.via !== "Staff" && "text-violet-700")}>{String(a.via || "Staff")}</span>{a.tipId ? <> · <Link href={`/admin/desk/inbox?tip=${encodeURIComponent(String(a.tipId))}`} className="text-primary hover:underline">reporter message</Link></> : null}{a.priority === "Breaking" ? " · Breaking" : ""}{a.liveStory ? " · Live" : ""}{a.featured ? " · Featured" : ""}{a.editorsPick ? " · Editor's pick" : ""}</p>
                        {locked && <p className="mt-1 text-xs font-semibold text-emerald-700">Editing: {String(a.lockedBy)} · {fmtDT(a.lockedAt)}</p>}
                      </td>
                      <td className="px-2 py-3">{a.placement && a.placement !== "None" ? <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white">{PLACE_SHORT[String(a.placement)] ?? String(a.placement)}</span> : <span className="text-slate-300">—</span>}</td>
                      <td className="px-2 py-3"><Thumb a={a} /></td>
                      <td className="px-2 py-3 text-slate-600">{[a.section, ...(Array.isArray(a.categories) ? (a.categories as string[]) : [])].filter((v, i, arr) => v && arr.indexOf(v) === i).map(secName).join(", ")}</td>
                      <td className="px-2 py-3 text-xs">
                        <p><span className="text-slate-500">Created:</span> <b>{String(a.createdBy || a.author || "—")}</b></p>
                        <span className="mt-0.5 inline-block rounded-full bg-emerald-600 px-2 py-0.5 text-white">{fmtDT(a.createdAt)}</span>
                        {a.updatedBy ? <><p className="mt-1"><span className="text-slate-500">Updated:</span> <b>{String(a.updatedBy)}</b></p><span className="mt-0.5 inline-block rounded-full bg-primary px-2 py-0.5 text-white">{fmtDT(a.updatedAt)}</span></> : null}
                      </td>
                      <td className="px-2 py-3"><Button size="sm" icon="Download" onClick={() => downloadCard(a, templates.rows ?? [], sponsors)}>P. Card</Button></td>
                      <td className="px-2 py-3">
                        <div className="flex flex-col items-start gap-1.5">
                          <Link href={`/admin/stories/${a.id}`} className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800 hover:bg-amber-200"><Icon name="PenLine" size={12} />Edit</Link>
                          <a href={`${a.edition === "en" ? "/en" : ""}/story?id=${encodeURIComponent(a.id)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-200"><Icon name="Eye" size={12} />View</a>
                          {PUB.test(String(a.status)) && <button type="button" onClick={async () => { await sendPush(a, session.name); toast("Push alert sent"); }} className={cx("inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-medium text-white", Number(a.pushCount) ? "bg-slate-500 hover:bg-slate-600" : "bg-red-600 hover:bg-red-700")}><Icon name="Send" size={12} />{Number(a.pushCount) ? "Send again" : "Send push"}</button>}
                          {Number(a.pushCount) ? <span className="text-[0.7rem] text-slate-500">pushed {Number(a.pushCount)}×</span> : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 p-4 text-sm">
          <select aria-label="Bulk action" className={cx(inputCls, "w-auto")} value={bulk} onChange={(e) => setBulk(e.target.value)}>
            <option value="">Bulk action…</option><option value="scroll">Add to ticker</option><option value="latest">Remove from latest</option><option value="draft">Move to draft</option><option value="unpublish">Unpublish</option><option value="delete">Delete</option>
          </select>
          <Button size="sm" disabled={!bulk || !sel.length} onClick={applyBulk}>Apply to {sel.length || "selected"}</Button>
          <span className="ml-auto text-slate-500">{rows.length ? `${page * size + 1}–${Math.min(rows.length, page * size + size)} of ${rows.length}` : "0"}</span>
          <Button size="sm" tone="ghost" icon="ChevronLeft" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</Button>
          <Button size="sm" tone="ghost" disabled={(page + 1) * size >= rows.length} onClick={() => setPage(page + 1)}>Next<Icon name="ChevronRight" size={14} /></Button>
        </div>
      </Card>
    </div>
  );
}

/* ================= Sort News (placements) ================= */

const SLOTS = PLACEMENTS.filter((p) => p !== "None");

export function SortNews() {
  const arts = useCollection("articles");
  const session = useSession();
  const [edition, setEdition] = useState<"bn" | "en">("bn");
  const [scope, setScope] = useState("home");
  const field = scope === "home" ? "placement" : "categoryPlacement";
  const pool = (arts.rows ?? []).filter((a) => a.edition === edition && PUB.test(String(a.status)) && (scope === "home" || a.section === scope || (Array.isArray(a.categories) && (a.categories as string[]).includes(scope))));
  const placed = SLOTS.map((s) => pool.find((a) => a[field] === s) ?? null);
  const [order, setOrder] = useState<(Rec | null)[]>([]);
  const [dirty, setDirty] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const [add, setAdd] = useState("");
  useEffect(() => {
    if (!dirty) setOrder(placed);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- refresh from data only while there are no unsaved moves
  }, [arts.rows, edition, scope]);
  useEffect(() => setDirty(false), [edition, scope]);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= SLOTS.length) return;
    const next = [...order];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    setOrder(next);
    setDirty(true);
  };
  const save = async () => {
    const keep = new Set(order.filter(Boolean).map((a) => a!.id));
    for (const a of pool) if (a[field] && a[field] !== "None" && !keep.has(a.id)) await data.update("articles", a.id, { [field]: "None" });
    for (let i = 0; i < order.length; i++) { const a = order[i]; if (a && a[field] !== SLOTS[i]) await data.update("articles", a.id, { [field]: SLOTS[i], updatedBy: session.name }); }
    setDirty(false);
    toast("Order saved: the website shows the new lead and top stories");
  };
  const candidates = pool.filter((a) => !order.some((o) => o?.id === a.id)).sort((x, y) => when(y).localeCompare(when(x))).slice(0, 40);

  return (
    <div>
      <PageHeader title="Sort news" icon="ArrowUpDown" sub="Set the lead and top stories for the homepage or any category. Drag rows (or use the arrows), then save. Stories being edited by someone show in green."
        actions={<>
          <select aria-label="Edition" className={cx(inputCls, "w-auto")} value={edition} onChange={(e) => setEdition(e.target.value as "bn")}><option value="bn">বাংলা</option><option value="en">English</option></select>
          <select aria-label="Page" className={cx(inputCls, "w-auto")} value={scope} onChange={(e) => setScope(e.target.value)}><option value="home">Home page</option>{SECTIONS.map((s) => <option key={s} value={s}>{secName(s)} page</option>)}</select>
          <Button tone="primary" icon="Save" disabled={!dirty} onClick={save}>Save order</Button>
        </>} />
      {dirty && <div className="mb-3"><Notice tone="warn">Unsaved changes.</Notice></div>}
      <Card pad={false}>
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500"><tr><th className="w-12 px-4 py-2.5">SL</th><th className="w-24 px-2 py-2.5">News ID</th><th className="px-2 py-2.5">Headline</th><th className="px-2 py-2.5">Category</th><th className="w-40 px-2 py-2.5">Move</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {SLOTS.map((slot, i) => {
              const a = order[i] ?? null;
              const locked = a && isLocked(a, session.name);
              return (
                <tr key={slot} draggable={!!a} onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag !== null) move(drag, i); setDrag(null); }} className={cx(locked ? "bg-emerald-50" : i === 0 && a ? "bg-red-50/40" : "", a && "cursor-grab")}>
                  <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                  <td className="px-2 py-3 font-mono text-xs text-slate-500">{a ? newsId(a) : "—"}</td>
                  <td className="px-2 py-3">
                    <p className="text-xs font-bold text-red-600">{slot}</p>
                    {a ? <p className={cx(a.edition === "bn" && "font-bn")}>{String(a.title)}{a.hanger ? <span className="text-violet-700"> • {String(a.hanger)}</span> : null}</p> : <p className="text-slate-400">Empty slot</p>}
                    {locked && <p className="text-xs font-semibold text-emerald-700">Editing: {String(a!.lockedBy)}, at {fmtDT(a!.lockedAt)}</p>}
                  </td>
                  <td className="px-2 py-3 text-slate-600">{a ? secName(a.section) : ""}</td>
                  <td className="px-2 py-3">
                    <div className="flex gap-1">
                      <Button size="sm" tone="ghost" icon="ChevronLeft" className="rotate-90" aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)} />
                      <Button size="sm" tone="ghost" icon="ChevronRight" className="rotate-90" aria-label="Move down" disabled={i === SLOTS.length - 1} onClick={() => move(i, i + 1)} />
                      {a && <Button size="sm" tone="ghost" icon="X" aria-label="Remove from slot" onClick={() => { const n = [...order]; n[i] = null; setOrder(n); setDirty(true); }} />}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 p-4">
          <select aria-label="Story to add" className={cx(inputCls, "max-w-xl")} value={add} onChange={(e) => setAdd(e.target.value)}><option value="">Add a published story to the first empty slot…</option>{candidates.map((a) => <option key={a.id} value={a.id}>{newsId(a)} · {String(a.title).slice(0, 80)}</option>)}</select>
          <Button icon="Plus" disabled={!add} onClick={() => { const a = pool.find((x) => x.id === add); const i = order.findIndex((x) => !x); if (!a) return; const n = [...order]; if (i >= 0) n[i] = a; else n[n.length - 1] = a; setOrder(n); setAdd(""); setDirty(true); }}>Add</Button>
        </div>
      </Card>
    </div>
  );
}

/* ================= News archive ================= */

export function NewsArchive() {
  const arts = useCollection("articles");
  const incidents = useCollection("incidents");
  const authors = useCollection("authors");
  const templates = useCollection("card-templates");
  const sponsors = useSponsors();
  const [f, setF] = useState({ edition: "", id: "", headline: "", reporter: "", author: "", category: "", incident: "", live: "", from: "", to: "", status: "published" });
  const [run, setRun] = useState(0);
  const set = (k: keyof typeof f, v: string) => setF({ ...f, [k]: v });
  const results = useMemo(() => {
    const h = f.headline.trim().toLowerCase();
    return (arts.rows ?? []).filter((a) =>
      (!f.edition || a.edition === f.edition) && (!f.id || newsId(a) === f.id.trim() || a.id === f.id.trim()) && (!h || String(a.title).toLowerCase().includes(h)) &&
      (!f.reporter || JSON.stringify(a.reporters ?? []).toLowerCase().includes(f.reporter.toLowerCase()) || String(a.author ?? "").toLowerCase().includes(f.reporter.toLowerCase())) &&
      (!f.author || String(a.author ?? "") === f.author || (Array.isArray(a.reporters) && (a.reporters as string[]).includes(f.author))) &&
      (!f.category || a.section === f.category || (Array.isArray(a.categories) && (a.categories as string[]).includes(f.category))) && (!f.incident || a.incident === f.incident) &&
      (!f.live || (f.live === "yes" ? !!a.liveStory : !a.liveStory)) && (!f.from || day(when(a)) >= f.from) && (!f.to || day(when(a)) <= f.to) &&
      (f.status === "all" || (f.status === "published" ? PUB.test(String(a.status)) : !PUB.test(String(a.status)))),
    ).sort((x, y) => when(y).localeCompare(when(x))).slice(0, 200);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- searches when the button is pressed
  }, [arts.rows, run]);
  return (
    <div>
      <PageHeader title="News archive" icon="History" sub="Search every story ever published or drafted by ID, headline, reporter, author, category, incident, live status and date." />
      <Card>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Edition"><select className={inputCls} value={f.edition} onChange={(e) => set("edition", e.target.value)}><option value="">All editions</option><option value="bn">বাংলা</option><option value="en">English</option></select></Field>
          <Field label="News ID"><input className={inputCls} value={f.id} onChange={(e) => set("id", e.target.value)} /></Field>
          <div className="lg:col-span-2"><Field label="Headline"><input className={inputCls} value={f.headline} onChange={(e) => set("headline", e.target.value)} /></Field></div>
          <Field label="Reporter (name contains)"><input className={inputCls} value={f.reporter} onChange={(e) => set("reporter", e.target.value)} /></Field>
          <Field label="Author"><select className={inputCls} value={f.author} onChange={(e) => set("author", e.target.value)}><option value="">All authors</option>{(authors.rows ?? []).map((a) => <option key={a.id} value={String(a.name)}>{String(a.name)}</option>)}</select></Field>
          <Field label="Category"><select className={inputCls} value={f.category} onChange={(e) => set("category", e.target.value)}><option value="">All categories</option>{SECTIONS.map((s) => <option key={s} value={s}>{secName(s)}</option>)}</select></Field>
          <Field label="Incident"><select className={inputCls} value={f.incident} onChange={(e) => set("incident", e.target.value)}><option value="">All incidents</option>{(incidents.rows ?? []).map((i) => <option key={i.id} value={i.id}>{String(i.name)}</option>)}</select></Field>
          <Field label="Live update story"><select className={inputCls} value={f.live} onChange={(e) => set("live", e.target.value)}><option value="">Any</option><option value="yes">Yes</option><option value="no">No</option></select></Field>
          <Field label="From"><input type="date" className={inputCls} value={f.from} onChange={(e) => set("from", e.target.value)} /></Field>
          <Field label="To"><input type="date" className={inputCls} value={f.to} onChange={(e) => set("to", e.target.value)} /></Field>
          <Field label="Status"><select className={inputCls} value={f.status} onChange={(e) => set("status", e.target.value)}><option value="published">Published</option><option value="unpublished">Not published</option><option value="all">All</option></select></Field>
        </div>
        <div className="mt-4 flex gap-2"><Button tone="success" icon="Search" onClick={() => setRun(run + 1)}>Search</Button><Button icon="Download" disabled={!results.length} onClick={() => csv(results, "archive")}>Export CSV</Button></div>
      </Card>
      <Card className="mt-5" pad={false} title={`${results.length} result${results.length === 1 ? "" : "s"}`}>
        <ul className="divide-y divide-slate-100">
          {results.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-4 px-5 py-3">
              <span className="w-24 shrink-0"><Thumb a={a} /></span>
              <div className="min-w-[16rem] flex-1">
                <Link href={`/admin/stories/${a.id}`} className={cx("font-medium hover:text-primary", a.edition === "bn" && "font-bn")}>{String(a.title)}</Link>
                <p className="text-xs text-slate-500">ID {newsId(a)} · {secName(a.section)} · {String(a.author ?? "")} · {fmtDT(when(a))}</p>
              </div>
              <Pill tone={toneFor(String(a.status))}>{String(a.status)}</Pill>
              <span className="w-20 text-right text-sm tabular-nums text-slate-600">{Number(a.views ?? 0).toLocaleString("en-IN")} hits</span>
              <Button size="sm" icon="Download" onClick={() => downloadCard(a, templates.rows ?? [], sponsors)}>P. Card</Button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

/* ================= Comment card tool + quotes ================= */

export function CommentCards() {
  const quotes = useCollection("quotes");
  const sponsors = useSponsors();
  const [person, setPerson] = useState("");
  const [designation, setDesignation] = useState("");
  const [quote, setQuote] = useState("");
  const [lang, setLang] = useState<"bn" | "en">("bn");
  const [theme, setTheme] = useState<"Dark" | "Red" | "Light">("Dark");
  const [size, setSize] = useState("Square 1080×1080");
  const [photo, setPhoto] = useState("");
  const [withSponsor, setWithSponsor] = useState(false);
  const [preview, setPreview] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const sponsor = withSponsor ? sponsorFor({}, sponsors) : null;
  const key = JSON.stringify([person, designation, quote, lang, theme, size, photo, withSponsor]);
  useEffect(() => {
    let alive = true;
    const t = setTimeout(async () => {
      const c = await renderQuoteCard({ person: person || (lang === "bn" ? "নাম" : "Name"), designation, quote: quote || (lang === "bn" ? "এখানে উক্তি লিখুন।" : "Type the quote here."), photo: photo || null, lang, theme, size, date: new Date().toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric" }), sponsor });
      if (alive) setPreview(c.toDataURL("image/jpeg", 0.88));
    }, 150);
    return () => { alive = false; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- key covers the inputs
  }, [key]);
  const save = async (status: string) => {
    if (!person.trim() || !quote.trim()) return toast("Add the person and the quote", "warn");
    const cardRef = await putFile(preview);
    const rec = { person, designation, quote, edition: lang === "bn" ? "Bangla" : "English", photoRef: photo, cardRef, status };
    if (editing) await quotes.update(editing, rec); else await quotes.create(rec);
    toast(status === "Published" ? "Comment card published" : "Saved as draft");
    setEditing(null);
  };
  return (
    <div>
      <PageHeader title="Comment cards & quotes" icon="MessageCircle" sub="Make a photo card of what someone said: their photo, the quote, name and designation, with the True News logo. Download it or keep it in the quotes list." />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,26rem)_1fr]">
        <Card title={editing ? "Edit card" : "New comment card"}>
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Language"><select className={inputCls} value={lang} onChange={(e) => setLang(e.target.value as "bn")}><option value="bn">বাংলা</option><option value="en">English</option></select></Field>
              <Field label="Theme"><select className={inputCls} value={theme} onChange={(e) => setTheme(e.target.value as "Dark")}><option>Dark</option><option>Red</option><option>Light</option></select></Field>
            </div>
            <Field label="Person" required><input className={cx(inputCls, lang === "bn" && "font-bn")} value={person} onChange={(e) => setPerson(e.target.value)} /></Field>
            <Field label="Designation"><input className={cx(inputCls, lang === "bn" && "font-bn")} value={designation} onChange={(e) => setDesignation(e.target.value)} /></Field>
            <Field label={`Quote (${quote.length})`} required hint="Quote exactly what was said, and keep the source."><textarea rows={4} className={cx(inputCls, lang === "bn" && "font-bn")} value={quote} onChange={(e) => setQuote(e.target.value)} /></Field>
            <Field label="Size"><select className={inputCls} value={size} onChange={(e) => setSize(e.target.value)}>{["Square 1080×1080", "Portrait 1080×1350", "Landscape 1200×630", "Story 1080×1920"].map((s) => <option key={s}>{s}</option>)}</select></Field>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Icon name="Upload" size={15} />{photo ? "Change photo" : "Person's photo"}<input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setPhoto(await putFile(f)); }} /></label>
              {photo && <Button size="sm" tone="ghost" icon="Trash2" onClick={() => setPhoto("")}>Remove photo</Button>}
            </div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={withSponsor} onChange={(e) => setWithSponsor(e.target.checked)} />Add the active photocard sponsor strip</label>
            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
              <Button tone="primary" icon="Check" onClick={() => save("Published")}>Publish</Button>
              <Button icon="Save" onClick={() => save("Draft")}>Save draft</Button>
              <Button tone="ghost" icon="Download" disabled={!preview} onClick={() => { const a = document.createElement("a"); a.href = preview; a.download = `comment-card-${Date.now()}.jpg`; a.click(); }}>Download</Button>
            </div>
          </div>
        </Card>
        <div className="grid content-start gap-5">
          <Card title="Preview">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {preview ? <img src={preview} alt="Comment card preview" className="mx-auto max-h-[34rem] rounded-xl ring-1 ring-slate-200" /> : <p className="text-sm text-slate-500">Drawing…</p>}
          </Card>
          <Card title={`Quotes (${(quotes.rows ?? []).length})`} pad={false}>
            <ul className="divide-y divide-slate-100">
              {(quotes.rows ?? []).map((x) => (
                <li key={x.id} className="flex items-center gap-3 px-5 py-3">
                  <span className="w-16 shrink-0">{x.cardRef ? <StoredImage refId={String(x.cardRef)} alt="" className="w-full" /> : <span className="grid aspect-square place-items-center rounded-xl bg-slate-100 text-slate-400"><Icon name="MessageCircle" size={18} /></span>}</span>
                  <div className="min-w-0 flex-1"><p className="truncate font-medium">{String(x.person)}</p><p className="line-clamp-1 text-sm text-slate-600">“{String(x.quote)}”</p><p className="text-xs text-slate-500">{fmtDT(x.updatedAt)}</p></div>
                  <Pill tone={toneFor(String(x.status))}>{String(x.status)}</Pill>
                  <Button size="sm" tone="ghost" icon="PenLine" aria-label="Edit" onClick={() => { setEditing(x.id); setPerson(String(x.person ?? "")); setDesignation(String(x.designation ?? "")); setQuote(String(x.quote ?? "")); setPhoto(String(x.photoRef ?? "")); setLang(x.edition === "English" ? "en" : "bn"); }} />
                  <Button size="sm" tone="ghost" icon="Trash2" aria-label="Delete" onClick={() => quotes.remove(x.id)} />
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ================= Pull news ================= */

type Pulled = { title: string; link: string; domain: string; published: string; summary: string };

export function PullNews() {
  const sources = useCollection("sources");
  const pulled = useCollection("pulled-news");
  const [src, setSrc] = useState("");
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [filter, setFilter] = useState("");
  const [q, setQ] = useState("");
  const feeds = (sources.rows ?? []).filter((s) => s.url && s.status !== "Paused");
  const pull = async () => {
    const s = feeds.find((x) => x.id === src);
    if (!s) return;
    setBusy("pull"); setNote("");
    try {
      const r = await fetch("/api/ai/pull", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: s.url }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Could not pull this source.");
      const have = new Set((pulled.rows ?? []).map((p) => p.link));
      let n = 0;
      for (const it of j.items as Pulled[]) {
        if (have.has(it.link)) continue;
        await pulled.create({ title: it.title, link: it.link, domain: it.domain, publishedOnDomain: it.published, summary: it.summary, status: "Pulled" });
        n++;
      }
      await sources.update(s.id, { lastItem: new Date().toISOString().slice(0, 16) });
      setNote(`${n} new item${n === 1 ? "" : "s"} from ${String(s.name)}${j.demo ? " (sample items: the live feed is fetched once an admin is signed in)" : ""}.`);
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Pull failed.");
    } finally {
      setBusy("");
    }
  };
  const toDraft = async (p: Rec, mode: "rewrite" | "translate") => {
    setBusy(p.id);
    try {
      const bn = /[ঀ-৿]/.test(String(p.title));
      const brief = `${p.title}\n\n${p.summary ?? ""}`;
      const sourceLine = `${p.domain} (${p.link})`;
      let rec: Rec;
      if (mode === "translate") {
        const t = await aiText("translate", { language: bn ? "bn" : "en", target: bn ? "en" : "bn", text: brief }, { title: `Translate pulled: ${String(p.title).slice(0, 50)}` });
        rec = await saveStory({ title: t.output.headline, summary: t.output.standfirst, body: t.output.body, edition: bn ? "en" : "bn", section: "international", sources: sourceLine, status: "Draft", origin: "ai", via: "Pull news" });
      } else {
        const a = await aiText("article", { language: bn ? "bn" : "en", brief: `Write an original short news story based only on these facts and credit the source. ${brief}`, sources: sourceLine, length: "short" }, { title: `Draft from pulled: ${String(p.title).slice(0, 50)}` });
        rec = await saveStory({ title: a.output.headline, kicker: a.output.kicker, summary: a.output.standfirst, body: a.output.body, edition: bn ? "bn" : "en", section: a.output.section, tags: a.output.tags, sources: sourceLine, flags: a.output.sensitivity, status: "Draft", origin: "ai", via: "Pull news" });
      }
      await pulled.update(p.id, { status: mode === "translate" ? "Translated" : "Drafted", draft: rec.id });
      toast("Draft created: an editor must check it before publishing");
    } catch (e) {
      toast(e instanceof AiCallError ? e.message : "AI request failed", "bad");
    } finally {
      setBusy("");
    }
  };
  const list = (pulled.rows ?? []).filter((p) => (!filter || p.domain === filter) && (!q || String(p.title).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => String(b.publishedOnDomain || b.createdAt).localeCompare(String(a.publishedOnDomain || a.createdAt)));
  const domains = [...new Set((pulled.rows ?? []).map((p) => String(p.domain)))];
  return (
    <div>
      <PageHeader title="Pull news" icon="Rss" sub="Pull the latest headlines from news sites and agency feeds (RSS). Use them as leads: AI writes an original draft from the facts with the source credited, or translates the summary. Nothing is published without an editor." />
      <Card title="Pull data">
        <div className="flex flex-wrap gap-2">
          <select aria-label="Source" className={cx(inputCls, "min-w-[18rem] flex-1")} value={src} onChange={(e) => setSrc(e.target.value)}><option value="">Choose a source…</option>{feeds.map((s) => <option key={s.id} value={s.id}>{String(s.name)} — {String(s.url).replace(/^https?:\/\//, "")}</option>)}</select>
          <Button tone="danger" icon="Download" busy={busy === "pull"} disabled={!src} onClick={pull}>Pull data</Button>
          <Link href="/admin/sources?new=1" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Icon name="Plus" size={15} />Add a source</Link>
        </div>
        {note && <div className="mt-3"><Notice>{note}</Notice></div>}
        <p className="mt-3 text-xs text-slate-500">Respect copyright: pulled items are leads, not copy. Drafts are rewritten from facts and always credit the original source.</p>
      </Card>
      <Card className="mt-5" pad={false} title="Pulled news">
        <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
          <select aria-label="Website" className={cx(inputCls, "w-auto")} value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">All websites</option>{domains.map((d) => <option key={d}>{d}</option>)}</select>
          <input aria-label="Title" className={cx(inputCls, "max-w-sm")} placeholder="Title" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {list.length === 0 ? <div className="p-5"><Empty icon="Rss" title="Nothing pulled yet">Choose a source and press Pull data.</Empty></div> : (
          <ul className="divide-y divide-slate-100">
            {list.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <div className="min-w-[16rem] flex-1">
                  <a href={String(p.link)} target="_blank" rel="noopener noreferrer" className="font-medium text-primary-ink hover:underline">{String(p.title)}</a>
                  <p className="text-xs text-slate-500">{String(p.domain)} · {fmtDT(p.publishedOnDomain)}</p>
                  {p.summary ? <p className="mt-1 line-clamp-2 text-sm text-slate-600">{String(p.summary)}</p> : null}
                </div>
                <Pill tone={toneFor(String(p.status))}>{String(p.status)}</Pill>
                {p.draft ? <Link href={`/admin/stories/${p.draft}`} className="text-sm text-primary hover:underline">Open draft</Link> : (
                  <>
                    <Button size="sm" tone="ai" icon="Wand2" busy={busy === p.id} onClick={() => toDraft(p, "rewrite")}>AI draft</Button>
                    <Button size="sm" icon="Languages" disabled={busy === p.id} onClick={() => toDraft(p, "translate")}>Translate</Button>
                    <Button size="sm" tone="ghost" icon="X" onClick={() => pulled.update(p.id, { status: "Ignored" })}>Ignore</Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

/* ================= Push notifications ================= */

export function Notifications() {
  const arts = useCollection("articles");
  const push = useCollection("push");
  const subs = useCollection("subscribers");
  const session = useSession();
  const [sel, setSel] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const list = (arts.rows ?? []).filter((a) => PUB.test(String(a.status)) && (!q || String(a.title).toLowerCase().includes(q.toLowerCase()))).sort((x, y) => when(y).localeCompare(when(x))).slice(0, 60);
  const reach = Math.max(120, (subs.rows ?? []).length * 37);
  const last = (a: Rec) => (push.rows ?? []).filter((p) => p.story === a.id).sort((x, y) => String(y.sentAt).localeCompare(String(x.sentAt)))[0];
  const sendMany = async () => {
    for (const id of sel) { const a = list.find((x) => x.id === id); if (a) await sendPush(a, session.name); }
    toast(`Push sent for ${sel.length} stor${sel.length === 1 ? "y" : "ies"}`);
    setSel([]);
  };
  return (
    <div>
      <PageHeader title="Push notifications" icon="Bell" sub="Send a published story to readers' phones and browsers. See which stories were pushed, when, and resend." actions={<Button tone="danger" icon="Send" disabled={!sel.length} onClick={sendMany}>Send push ({sel.length})</Button>} />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <Stat label="Pushed today" value={(push.rows ?? []).filter((p) => day(p.sentAt) === new Date().toISOString().slice(0, 10) && p.status === "Sent").length} icon="Send" tone="info" />
        <Stat label="Subscribed devices (demo)" value={reach.toLocaleString("en-IN")} icon="Smartphone" />
        <Stat label="Average click-through" value={`${((push.rows ?? []).reduce((n, p) => n + Number(p.ctr || 0), 0) / Math.max(1, (push.rows ?? []).length)).toFixed(1)}%`} icon="TrendingUp" tone="good" />
      </div>
      <Notice>Demo: alerts are recorded but not delivered. Connect a web push service (Firebase Cloud Messaging or OneSignal) to send them to readers.</Notice>
      <Card className="mt-4" pad={false}>
        <div className="border-b border-slate-100 p-4"><input aria-label="Search" className={cx(inputCls, "max-w-md")} placeholder="Search headlines" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <ul className="divide-y divide-slate-100">
          {list.map((a) => {
            const p = last(a);
            const n = Number(a.pushCount) || 0;
            return (
              <li key={a.id} className={cx("flex flex-wrap items-center gap-3 px-5 py-3", n > 0 && "opacity-80")}>
                <input type="checkbox" aria-label={`Select ${a.title}`} className="accent-primary" checked={sel.includes(a.id)} onChange={(e) => setSel(e.target.checked ? [...sel, a.id] : sel.filter((x) => x !== a.id))} />
                <span className="w-20 shrink-0"><Thumb a={a} /></span>
                <div className="min-w-[14rem] flex-1"><p className={cx("font-medium", a.edition === "bn" && "font-bn")}>{String(a.title)}</p><p className="text-xs text-slate-500">ID {newsId(a)} · {secName(a.section)} · {String(a.author ?? "")} · {fmtDT(when(a))}</p></div>
                {n ? (
                  <div className="text-right text-xs"><Pill tone="info">Sent {n}×</Pill><p className="mt-1 text-slate-500">{p ? `${fmtDT(p.sentAt)} · ${reach.toLocaleString("en-IN")} devices` : ""}</p><button type="button" className="mt-0.5 inline-flex items-center gap-1 text-primary hover:underline" onClick={async () => { await sendPush(a, session.name); toast("Resent"); }}><Icon name="RotateCcw" size={11} />Resend</button></div>
                ) : <div className="flex items-center gap-2"><Pill>Not pushed</Pill><Button size="sm" tone="danger" icon="Send" onClick={async () => { await sendPush(a, session.name); toast("Push alert sent"); }}>Send</Button></div>}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}

/* ================= Special tags (curated collections) ================= */

export function SpecialTags() {
  const tagsC = useCollection("special-tags");
  const arts = useCollection("articles");
  const [manage, setManage] = useState<Rec | null>(null);
  const [newTitle, setNewTitle] = useState("");
  return (
    <div>
      <PageHeader title="Special tags" icon="Tags" sub="Hand-picked collections for a person, an issue or a long-running story. Choose exactly which stories belong and in what order." />
      <Card className="mb-5">
        <form className="flex flex-wrap gap-2" onSubmit={async (e) => { e.preventDefault(); if (!newTitle.trim()) return; await tagsC.create({ title: newTitle.trim(), slug: newTitle.trim().toLowerCase().replace(/[^a-z0-9ঀ-৿]+/g, "-").replace(/^-|-$/g, ""), edition: /[ঀ-৿]/.test(newTitle) ? "Bangla" : "English", articles: [], status: "Active" }); setNewTitle(""); toast("Special tag created"); }}>
          <input aria-label="New special tag" className={cx(inputCls, "max-w-md")} placeholder="New special tag, e.g. বিজয় দিবস" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
          <Button type="submit" tone="primary" icon="Plus">New special tag</Button>
        </form>
      </Card>
      <Card pad={false}>
        <ul className="divide-y divide-slate-100">
          {(tagsC.rows ?? []).map((t) => {
            const ids = Array.isArray(t.articles) ? (t.articles as string[]) : [];
            return (
              <li key={t.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <div className="min-w-[14rem] flex-1"><p className="font-medium">{String(t.title)}</p><p className="text-xs text-slate-500">/{String(t.slug)} · {String(t.edition)} · {ids.length} stor{ids.length === 1 ? "y" : "ies"}</p></div>
                <Pill tone={toneFor(String(t.status))}>{String(t.status)}</Pill>
                <Button size="sm" tone="primary" icon="ListChecks" onClick={() => setManage(t)}>Manage stories</Button>
                <Button size="sm" tone="ghost" icon={t.status === "Active" ? "Pause" : "Play"} onClick={() => tagsC.update(t.id, { status: t.status === "Active" ? "Inactive" : "Active" })}>{t.status === "Active" ? "Deactivate" : "Activate"}</Button>
                <Button size="sm" tone="ghost" icon="Trash2" aria-label="Delete" onClick={async () => (await confirmBox(`Delete “${t.title}”?`, { ok: "Delete", danger: true })) && tagsC.remove(t.id)} />
              </li>
            );
          })}
        </ul>
      </Card>
      {manage && <ManageStories tag={manage} arts={arts.rows ?? []} onClose={() => setManage(null)} onSave={async (ids) => { await tagsC.update(manage.id, { articles: ids }); setManage(null); toast("Stories saved"); }} />}
    </div>
  );
}

function ManageStories({ tag, arts, onClose, onSave }: { tag: Rec; arts: Rec[]; onClose: () => void; onSave: (ids: string[]) => void }) {
  const [ids, setIds] = useState<string[]>(Array.isArray(tag.articles) ? (tag.articles as string[]) : []);
  const [q, setQ] = useState("");
  const pub = arts.filter((a) => PUB.test(String(a.status)));
  const byId = (id: string) => arts.find((a) => a.id === id);
  const hits = pub.filter((a) => !ids.includes(a.id) && (!q || String(a.title).toLowerCase().includes(q.toLowerCase()))).slice(0, 30);
  const mv = (i: number, d: number) => { const n = [...ids]; const [x] = n.splice(i, 1); n.splice(Math.max(0, Math.min(n.length, i + d)), 0, x); setIds(n); };
  return (
    <Drawer open onClose={onClose} title={`Stories in “${String(tag.title)}”`} wide>
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold">In this collection ({ids.length})</h3>
          <ol className="grid gap-2">
            {ids.map((id, i) => { const a = byId(id); return (
              <li key={id} className="flex items-center gap-2 rounded-xl border border-slate-200 p-2 text-sm">
                <span className="w-5 text-slate-400">{i + 1}</span><span className="min-w-0 flex-1 truncate">{a ? String(a.title) : id}</span>
                <Button size="sm" tone="ghost" icon="ChevronLeft" className="rotate-90" aria-label="Up" disabled={i === 0} onClick={() => mv(i, -1)} />
                <Button size="sm" tone="ghost" icon="ChevronRight" className="rotate-90" aria-label="Down" disabled={i === ids.length - 1} onClick={() => mv(i, 1)} />
                <Button size="sm" tone="ghost" icon="X" aria-label="Remove" onClick={() => setIds(ids.filter((x) => x !== id))} />
              </li>
            ); })}
            {!ids.length && <li className="text-sm text-slate-500">No stories yet.</li>}
          </ol>
          <Button className="mt-4" tone="primary" icon="Save" onClick={() => onSave(ids)}>Save</Button>
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold">Add published stories</h3>
          <input aria-label="Search stories" className={inputCls} placeholder="Search headlines" value={q} onChange={(e) => setQ(e.target.value)} />
          <ul className="mt-2 grid max-h-[60vh] gap-1 overflow-y-auto">
            {hits.map((a) => <li key={a.id}><button type="button" onClick={() => setIds([...ids, a.id])} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-primary-soft"><Icon name="Plus" size={14} className="text-primary" /><span className="truncate">{String(a.title)}</span></button></li>)}
          </ul>
        </div>
      </div>
    </Drawer>
  );
}

/* ================= Popular news ================= */

export function PopularNews() {
  const pop = useCollection("popular-news");
  const arts = useCollection("articles");
  const [title, setTitle] = useState("");
  const [link, setLink] = useState("");
  const [hits, setHits] = useState(0);
  const list = (pop.rows ?? []).slice().sort((a, b) => Number(b.hits) - Number(a.hits));
  const pullAnalytics = async () => {
    const top = (arts.rows ?? []).filter((a) => PUB.test(String(a.status))).sort((a, b) => Number(b.views ?? 0) - Number(a.views ?? 0)).slice(0, 10);
    for (const p of (pop.rows ?? []).filter((x) => x.source === "Analytics")) await pop.remove(p.id);
    let i = 1;
    for (const a of top) await pop.create({ title: a.title, story: a.id, link: `${a.edition === "en" ? "/en" : ""}/story?id=${a.id}`, hits: Number(a.views ?? 0), source: "Analytics", edition: a.edition === "en" ? "English" : "Bangla", order: i++, status: "Active" });
    toast(`${top.length} stories pulled from analytics`);
  };
  return (
    <div>
      <PageHeader title="Popular news" icon="Flame" sub="The “most read” list on the website. Pull the most-viewed stories from analytics, or add items by hand." actions={<Button tone="danger" icon="RefreshCw" onClick={pullAnalytics}>Pull analytics data</Button>} />
      <Card className="mb-5" title="Manual entry">
        <form className="flex flex-wrap items-end gap-2" onSubmit={async (e) => { e.preventDefault(); if (!title.trim()) return; await pop.create({ title, link, hits, source: "Manual", edition: /[ঀ-৿]/.test(title) ? "Bangla" : "English", status: "Active" }); setTitle(""); setLink(""); setHits(0); toast("Added"); }}>
          <div className="min-w-[16rem] flex-1"><Field label="Title"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></Field></div>
          <div className="min-w-[14rem] flex-1"><Field label="Link"><input className={inputCls} value={link} onChange={(e) => setLink(e.target.value)} /></Field></div>
          <Field label="Hits"><input type="number" className={inputCls} value={hits} onChange={(e) => setHits(Number(e.target.value))} /></Field>
          <Button type="submit" tone="success" icon="Plus">Add</Button>
        </form>
      </Card>
      <Card pad={false}>
        {list.length === 0 ? <div className="p-5"><Empty icon="Flame" title="Empty list">Press “Pull analytics data”.</Empty></div> : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500"><tr><th className="w-12 px-4 py-2.5">SL</th><th className="px-2 py-2.5">Title</th><th className="px-2 py-2.5 text-right">Total hits</th><th className="px-2 py-2.5">Source</th><th className="px-2 py-2.5">Status</th><th className="px-2 py-2.5" /></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((p, i) => (
                <tr key={p.id}>
                  <td className="px-4 py-2.5 text-slate-500">{i + 1}</td>
                  <td className="px-2 py-2.5"><a href={String(p.link || "#")} target="_blank" rel="noopener noreferrer" className="text-primary-ink hover:underline">{String(p.title)}</a></td>
                  <td className="px-2 py-2.5 text-right tabular-nums">{Number(p.hits).toLocaleString("en-IN")}</td>
                  <td className="px-2 py-2.5">{String(p.source)}</td>
                  <td className="px-2 py-2.5"><button type="button" onClick={() => pop.update(p.id, { status: p.status === "Active" ? "Inactive" : "Active" })}><Pill tone={toneFor(String(p.status))}>{String(p.status)}</Pill></button></td>
                  <td className="px-2 py-2.5 text-right"><Button size="sm" tone="ghost" icon="Trash2" aria-label="Delete" onClick={() => pop.remove(p.id)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}

/* ================= Post meta tags (bulk SEO) ================= */

export function ChipInput({ value, onChange, label }: { value: string[]; onChange: (v: string[]) => void; label: string }) {
  const [t, setT] = useState("");
  return (
    <div className="flex min-h-[2.5rem] flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5">
      {value.map((v) => <span key={v} className="inline-flex items-center gap-1 rounded-md bg-sky-500 px-1.5 py-0.5 text-xs text-white">{v}<button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(value.filter((x) => x !== v))}>×</button></span>)}
      <input aria-label={label} className="min-w-[6rem] flex-1 px-1 text-sm outline-none" value={t} onChange={(e) => setT(e.target.value)} placeholder="Add…" onKeyDown={(e) => { if ((e.key === "Enter" || e.key === ",") && t.trim()) { e.preventDefault(); if (!value.includes(t.trim())) onChange([...value, t.trim()]); setT(""); } }} />
    </div>
  );
}

export function MetaTags() {
  const arts = useCollection("articles");
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState("");
  const [only, setOnly] = useState(false);
  const list = (arts.rows ?? []).filter((a) => PUB.test(String(a.status)) && (!cat || a.section === cat) && (!q || String(a.title).toLowerCase().includes(q.toLowerCase())) && (!only || !a.metaDescription || !(Array.isArray(a.metaKeywords) && (a.metaKeywords as string[]).length))).sort((x, y) => when(y).localeCompare(when(x))).slice(0, 40);
  const fill = async (a: Rec) => {
    const lang = a.edition === "en" ? "en" : "bn";
    const text = [a.title, a.summary, a.body].filter(Boolean).join("\n\n");
    const [seo, tg] = await Promise.all([aiText("seo", { language: lang, text }, { title: `SEO: ${String(a.title).slice(0, 50)}` }), aiText("tags", { language: lang, text }, { title: `Tags: ${String(a.title).slice(0, 50)}` })]);
    await data.update("articles", a.id, { metaDescription: a.metaDescription || seo.output.metaDescription, seoTitle: a.seoTitle || seo.output.seoTitle, metaKeywords: (Array.isArray(a.metaKeywords) && (a.metaKeywords as string[]).length) ? a.metaKeywords : seo.output.keywords, tags: (Array.isArray(a.tags) && (a.tags as string[]).length) ? a.tags : tg.output.tags });
  };
  /** Rewrites one post's meta description and adds AI keywords and tags to the ones it already has. */
  const regen = async (a: Rec) => {
    const lang = a.edition === "en" ? "en" : "bn";
    const text = [a.title, a.summary, a.body].filter(Boolean).join("\n\n");
    const [seo, tg] = await Promise.all([aiText("seo", { language: lang, text }, { title: `SEO: ${String(a.title).slice(0, 50)}` }), aiText("tags", { language: lang, text }, { title: `Tags: ${String(a.title).slice(0, 50)}` })]);
    const merge = (old: unknown, add: string[]) => { const o = Array.isArray(old) ? (old as string[]) : []; return [...o, ...add.filter((x) => !o.some((y) => y.toLowerCase() === x.toLowerCase()))]; };
    await data.update("articles", a.id, { metaDescription: seo.output.metaDescription, seoTitle: a.seoTitle || seo.output.seoTitle, metaKeywords: merge(a.metaKeywords, seo.output.keywords), tags: merge(a.tags, tg.output.tags) });
  };
  const fillAll = async () => {
    setBusy("all");
    try { for (const a of list.filter((x) => !x.metaDescription || !(Array.isArray(x.metaKeywords) && (x.metaKeywords as string[]).length))) await fill(a); toast("Missing meta tags written by AI"); } catch (e) { toast(e instanceof AiCallError ? e.message : "AI request failed", "bad"); }
    setBusy("");
  };
  return (
    <div>
      <PageHeader title="Post meta tags" icon="Tags" sub="Meta description, meta keywords and news tags for every published story, edited in one place. Generate with AI writes them from the story." actions={<Button tone="ai" icon="Sparkles" className="rounded-full" busy={busy === "all"} onClick={fillAll}>Generate all missing with AI</Button>} />
      <Card pad={false}>
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-4">
          <select aria-label="Category" className={cx(inputCls, "w-auto")} value={cat} onChange={(e) => setCat(e.target.value)}><option value="">All categories</option>{SECTIONS.map((s) => <option key={s} value={s}>{secName(s)}</option>)}</select>
          <input aria-label="Headline" className={cx(inputCls, "max-w-sm")} placeholder="Headline" value={q} onChange={(e) => setQ(e.target.value)} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={only} onChange={(e) => setOnly(e.target.checked)} />Only stories missing tags</label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[62rem] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500"><tr><th className="w-64 px-4 py-2.5">Post</th><th className="px-2 py-2.5">Meta description</th><th className="px-2 py-2.5">Meta keywords</th><th className="px-2 py-2.5">News tags</th><th className="w-40 px-2 py-2.5" /></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((a) => (
                <tr key={a.id} className="align-top">
                  <td className="px-4 py-3"><Link href={`/admin/stories/${a.id}`} className={cx("font-medium text-primary-ink hover:underline", a.edition === "bn" && "font-bn")}>{String(a.title)}</Link><p className="mt-1 text-xs text-slate-500">{fmtDT(when(a))} · {String(a.author ?? "")}</p></td>
                  <td className="px-2 py-3"><textarea key={String(a.metaDescription ?? "")} aria-label="Meta description" rows={4} className={cx(inputCls, "text-xs")} defaultValue={String(a.metaDescription ?? "")} onBlur={(e) => e.target.value !== String(a.metaDescription ?? "") && data.update("articles", a.id, { metaDescription: e.target.value })} /><p className="mt-0.5 text-[0.7rem] text-slate-500">{String(a.metaDescription ?? "").length}/155</p></td>
                  <td className="px-2 py-3"><ChipInput label="Meta keywords" value={Array.isArray(a.metaKeywords) ? (a.metaKeywords as string[]) : []} onChange={(v) => data.update("articles", a.id, { metaKeywords: v })} /></td>
                  <td className="px-2 py-3"><ChipInput label="News tags" value={Array.isArray(a.tags) ? (a.tags as string[]) : []} onChange={(v) => data.update("articles", a.id, { tags: v })} /></td>
                  <td className="px-2 py-3"><Button size="sm" tone="ai" icon="Sparkles" className="whitespace-nowrap rounded-full" aria-label={`Generate with AI: meta tags for ${String(a.title).slice(0, 60)}`} title="Write the meta description, keywords and news tags with AI" busy={busy === a.id} onClick={async () => { setBusy(a.id); try { await regen(a); toast("Meta tags generated by AI: check them"); } catch (e) { toast(e instanceof AiCallError ? e.message : "AI failed", "bad"); } setBusy(""); }}>Generate with AI</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}


