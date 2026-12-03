"use client";

// Social media auto-share: connected accounts with per-account rules, the
// photocard template designer, the post queue, and the story editor panel.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Rec } from "@/lib/store";
import { data, useCollection } from "@/lib/store/client";
import { renderCard, toTemplate, type CardData, type CardTemplate } from "@/lib/social/card";
import { SECTION_NAMES, cardDataFor, matchingAccounts, pickTemplate, postNow, shareStory, socialStatus, startSocialAutopilot, writeCaptions, type Captions, type SocialStatus, type StorySocial } from "@/lib/social/client";
import { areaLabel, guessArea, isLocal } from "@/lib/social/area";
import { divisions as DIVISIONS } from "@/lib/data";
import { CAPTION_STYLES, CARD_LAYOUTS, CARD_SIZES, DELAYS, LINK_PLACEMENTS, PLATFORM_LIST, platformOf, type Platform, type PlatformId } from "@/lib/social/platforms";
import { StoredImage } from "./ai-kit";
import { Icon } from "./icons";
import { Button, Card, confirmBox, cx, Drawer, Empty, Field, fmtDT, inputCls, Notice, PageHeader, Pill, Stat, Tabs, toast, toneFor } from "./ui";
import { contextLines, GenerateWithAi, specOf } from "./ai-field";

const SECTIONS = Object.keys(SECTION_NAMES).filter((s) => s !== "law-crime");

/* ---------- small pieces ---------- */

/** "Page", "channel", "board" or "account", the word each network uses. */
export function noun(p?: Platform, n = 1) {
  const w = p?.id === "facebook" || p?.id === "linkedin" ? "Page" : p?.id === "youtube" || p?.id === "telegram" ? "channel" : p?.id === "pinterest" ? "board" : "account";
  return n === 1 ? w : `${w}s`;
}

type Area = { divisions: string[]; districts: string[] };
const listOf = (v: unknown) => (Array.isArray(v) ? (v as unknown[]).map(String).filter(Boolean) : []);
const areaOf = (a: Record<string, unknown>): Area => ({ divisions: listOf(a.divisions), districts: listOf(a.districts) });

/** Language of a Page from its name: Bangla letters → Bangla, "English" → English, otherwise both. */
function guessEdition(name: string) {
  if (/[\u0980-\u09FF]/.test(name)) return "Bangla";
  return /english|\ben\b/i.test(name) ? "English" : "Both";
}

/** The part of the country an account covers: the whole country, divisions, or districts. */
function AreaPicker({ value, onChange, label = "Area this account covers" }: { value: Area; onChange: (v: Area) => void; label?: string }) {
  const [mode, setMode] = useState<"country" | "division" | "district">(value.districts.length ? "district" : value.divisions.length ? "division" : "country");
  const pick = (m: typeof mode) => { setMode(m); onChange({ divisions: [], districts: [] }); };
  const districtName = (slug: string) => DIVISIONS.flatMap((d) => d.districts).find((x) => x.slug === slug)?.name.en ?? slug;
  return (
    <div className="grid gap-2">
      <Field label={label} hint={mode === "country" ? "Gets every story that matches the other rules." : "Only stories from this area are posted (set the division and district on the story)."}>
        <select className={inputCls} value={mode} onChange={(e) => pick(e.target.value as typeof mode)}>
          <option value="country">Whole country (national Page)</option>
          <option value="division">Divisions</option>
          <option value="district">Districts</option>
        </select>
      </Field>
      {mode === "division" && (
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Divisions">
          {DIVISIONS.map((d) => {
            const on = value.divisions.includes(d.slug);
            return <button key={d.slug} type="button" aria-pressed={on} onClick={() => onChange({ divisions: on ? value.divisions.filter((x) => x !== d.slug) : [...value.divisions, d.slug], districts: [] })} className={cx("rounded-full border px-2.5 py-1 text-xs", on ? "border-primary bg-primary-soft text-primary-ink" : "border-slate-200 text-slate-600")}>{d.name.en}</button>;
          })}
        </div>
      )}
      {mode === "district" && (
        <div className="grid gap-2">
          <select aria-label="Add a district" className={inputCls} value="" onChange={(e) => { const v = e.target.value; if (v && !value.districts.includes(v)) onChange({ divisions: [], districts: [...value.districts, v] }); }}>
            <option value="">Add a district…</option>
            {DIVISIONS.map((d) => <optgroup key={d.slug} label={`${d.name.en} division`}>{d.districts.map((x) => <option key={x.slug} value={x.slug} disabled={value.districts.includes(x.slug)}>{x.name.en} · {x.name.bn}</option>)}</optgroup>)}
          </select>
          {value.districts.length > 0 && <div className="flex flex-wrap gap-1.5">{value.districts.map((x) => <span key={x} className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs text-primary-ink">{districtName(x)}<button type="button" aria-label={`Remove ${districtName(x)}`} onClick={() => onChange({ divisions: [], districts: value.districts.filter((y) => y !== x) })}><Icon name="X" size={12} /></button></span>)}</div>}
        </div>
      )}
    </div>
  );
}

export function PlatformBadge({ p, size = 28 }: { p?: Platform; size?: number }) {
  if (!p) return null;
  return (
    <span aria-hidden="true" className="inline-grid shrink-0 place-items-center rounded-lg font-bold text-white" style={{ width: size, height: size, background: p.color, fontSize: size * (p.mark.length > 1 ? 0.36 : 0.5) }}>
      {p.mark}
    </span>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cx("relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition", on ? "bg-mint" : "bg-slate-300")}>
      <span className={cx("inline-block h-5 w-5 rounded-full bg-white shadow transition", on ? "translate-x-5" : "translate-x-0.5")} />
    </button>
  );
}

/** Live photocard preview (rendered on a canvas, shown as an image). */
export function CardPreview({ template, card, className }: { template: Partial<CardTemplate>; card: CardData; className?: string }) {
  const [url, setUrl] = useState("");
  const key = JSON.stringify([template, card]);
  useEffect(() => {
    let alive = true;
    const t = setTimeout(async () => {
      const c = await renderCard(template, card);
      if (alive) setUrl(c.toDataURL("image/jpeg", 0.82));
    }, 120);
    return () => {
      alive = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` captures both inputs
  }, [key]);
  const size = CARD_SIZES[template.size ?? ""] ?? CARD_SIZES["Square 1080×1080"];
  return (
    <div className={cx("overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200", className)} style={{ aspectRatio: `${size.w} / ${size.h}` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url ? <img src={url} alt={`Photocard preview: ${card.headline}`} className="h-full w-full object-contain" /> : <div className="grid h-full place-items-center text-xs text-slate-400">Drawing…</div>}
    </div>
  );
}

function useSocialStatus() {
  const [s, setS] = useState<SocialStatus | null>(null);
  useEffect(() => {
    socialStatus().then(setS);
  }, []);
  return s;
}

const SAMPLE: Record<string, unknown> = { id: "sample", title: "উপকূলে ঘূর্ণিঝড় সতর্কসংকেত, খোলা হচ্ছে আশ্রয়কেন্দ্র", section: "national", edition: "bn", priority: "Normal", summary: "উপকূলের ১২ জেলায় ৭ নম্বর বিপৎসংকেত দেখাতে বলা হয়েছে। ঝুঁকিপূর্ণ এলাকার মানুষকে আজ সন্ধ্যার মধ্যে আশ্রয়কেন্দ্রে নেওয়ার কাজ চলছে।", tags: ["ঘূর্ণিঝড়"], publishAt: "2026-12-01T07:40" };

/** Runs auto-share and the scheduled-post queue while the admin is open. */
export function SocialAutopilotRunner() {
  useEffect(() => startSocialAutopilot(), []);
  return null;
}

/* ================= Hub: accounts + rules ================= */

export function SocialHub() {
  const accounts = useCollection("social-accounts");
  const templates = useCollection("card-templates");
  const posts = useCollection("social-posts");
  const articles = useCollection("articles");
  const status = useSocialStatus();
  const [connect, setConnect] = useState<Platform | null>(null);
  const [edit, setEdit] = useState<Rec | null>(null);
  const [flash, setFlash] = useState<{ tone: "good" | "bad"; text: string } | null>(null);
  const [found, setFound] = useState<Found[] | null>(null);
  const handled = useRef(false);

  // Coming back from "Connect with …": the sealed connections are in the URL fragment.
  useEffect(() => {
    if (handled.current || accounts.rows === null) return;
    const h = window.location.hash.slice(1);
    if (!h) return;
    handled.current = true;
    const params = new URLSearchParams(h);
    history.replaceState(null, "", window.location.pathname);
    const err = params.get("error");
    if (err) return setFlash({ tone: "bad", text: err });
    const raw = params.get("connected");
    if (!raw) return;
    try {
      // Every Page / channel the sign-in can post to: the editor ticks the ones to add in a pop-up.
      setFound(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))) as Found[]);
    } catch {
      setFlash({ tone: "bad", text: "Could not read the connection. Try again." });
    }
  }, [accounts.rows]);

  const rows = accounts.rows ?? [];
  const today = new Date().toISOString().slice(0, 10);
  const postsToday = (posts.rows ?? []).filter((p) => String(p.postedAt || p.createdAt).slice(0, 10) === today && ["Posted", "Simulated"].includes(String(p.status))).length;
  const failed = (posts.rows ?? []).filter((p) => p.status === "Failed").length;
  const groups = [...PLATFORM_LIST.map((p) => ({ p: p as Platform | undefined, items: rows.filter((a) => platformOf(a.platform)?.id === p.id) })), { p: undefined, items: rows.filter((a) => !platformOf(a.platform)) }].filter((g) => g.items.length);
  const latest = (articles.rows ?? []).filter((a) => a.status === "Published").sort((a, b) => String(b.publishAt || b.updatedAt).localeCompare(String(a.publishAt || a.updatedAt)))[0];

  return (
    <div>
      <PageHeader
        title="Social media auto-share"
        icon="Share2"
        sub="Publish a story once: AI writes a caption for each network, draws the photocard from your template and posts it to every matching account, automatically."
        actions={<><Link href="/admin/social/cards" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Icon name="Palette" size={15} />Photocard designer</Link><Link href="/admin/social/queue" className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-sm font-medium text-white hover:bg-primary-ink"><Icon name="ListChecks" size={15} />Post queue</Link></>}
      />
      {flash && <div className="mb-4"><Notice tone={flash.tone}>{flash.text}</Notice></div>}
      {status && !status.live && <div className="mb-4"><Notice tone="warn">Demo mode: posts are drawn and queued but only simulated. {status.reason} Then connect your real accounts below.</Notice></div>}
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Accounts" value={rows.length} note={`${rows.filter((a) => a.status === "Connected").length} live · ${rows.filter((a) => a.status === "Demo").length} demo`} icon="Plug" />
        <Stat label="Auto-share on" value={rows.filter((a) => a.autoShare && a.status !== "Paused").length} note="post on every matching story" icon="Zap" tone="good" />
        <Stat label="Posted today" value={postsToday} note={`${(posts.rows ?? []).filter((p) => p.status === "Scheduled").length} scheduled`} icon="Send" tone="info" />
        <Stat label="Failed" value={failed} note={failed ? <Link href="/admin/social/queue?status=Failed" className="underline">Review and retry</Link> : "all good"} icon="TriangleAlert" tone={failed ? "bad" : "neutral"} />
      </div>

      <Card title="Connect an account" className="mb-5">
        <p className="mb-3 text-sm text-slate-600">Connect as many accounts as you like on every network: for example 5 Facebook Pages (your national Page and district Pages) and 2 YouTube channels. Each one has its own rules and area, and new stories post to every matching account automatically.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {PLATFORM_LIST.map((p) => {
            const n = rows.filter((a) => a.platform === p.label).length;
            return (
              <button key={p.id} type="button" onClick={() => setConnect(p)} className="flex flex-col items-start gap-2 rounded-xl border border-slate-200 bg-white p-3 text-left hover:border-primary hover:bg-primary-soft/40">
                <PlatformBadge p={p} size={32} />
                <span className="text-sm font-semibold">{p.label}</span>
                <span className="text-xs text-slate-500">{n ? `${n} ${noun(p, n)} connected` : "Not connected"}{status?.platforms[p.id]?.oauth ? " · sign-in ready" : ""}</span>
                <span className="mt-auto inline-flex items-center gap-1 text-xs font-medium text-primary"><Icon name="Plus" size={12} />{n ? `Add another ${noun(p)}` : `Connect a ${noun(p)}`}</span>
              </button>
            );
          })}
        </div>
      </Card>

      <Card title="Accounts and auto-share rules" pad={false}>
        {accounts.rows === null ? <p className="p-5 text-sm text-slate-500">Loading…</p> : rows.length === 0 ? <div className="p-5"><Empty icon="Plug" title="No accounts yet">Connect your first Page or channel above.</Empty></div> : (
          <div className="divide-y divide-slate-200">
            {groups.map(({ p, items }) => (
              <section key={p?.id ?? "other"} aria-label={`${p?.label ?? "Other"} accounts`}>
                <div className="flex flex-wrap items-center gap-2 bg-slate-50 px-5 py-2.5">
                  <PlatformBadge p={p} size={22} />
                  <h3 className="text-sm font-semibold">{p?.label ?? "Other"}</h3>
                  <Pill>{items.length} {noun(p, items.length)}</Pill>
                  <span className="text-xs text-slate-500">{items.filter((a) => a.autoShare && a.status !== "Paused").length} auto-sharing{items.some(isLocal) ? ` · ${items.filter(isLocal).length} local` : ""}</span>
                  {p && <Button size="sm" tone="ghost" icon="Plus" className="ml-auto" onClick={() => setConnect(p)}>Add another {noun(p)}</Button>}
                </div>
                <ul className="divide-y divide-slate-100">
            {items.map((a) => {
              const p = platformOf(a.platform);
              const tpl = pickTemplate(templates.rows ?? [], a.template);
              const secs = Array.isArray(a.sections) && (a.sections as string[]).length ? (a.sections as string[]).map((s) => SECTION_NAMES[s]?.en ?? s).join(", ") : "All sections";
              return (
                <li key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                  <PlatformBadge p={p} size={36} />
                  <div className="min-w-[14rem] flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-semibold">{String(a.name)}<Pill tone={isLocal(a) ? "info" : "neutral"} className="font-normal"><Icon name="MapPin" size={12} />{areaLabel(a)}</Pill></p>
                    <p className="text-xs text-slate-500">{String(a.handle || p?.label)} · {String(a.edition)} · {secs}{a.breakingOnly ? " · breaking only" : ""}</p>
                    <p className="mt-0.5 text-xs text-slate-500">Card: {String(tpl?.name ?? "default")} · {String(a.delay || "Immediately")} · captions: {String(a.captionStyle || "Standard news")} · link: {String(a.linkPlacement || "In caption")}</p>
                  </div>
                  <Pill tone={toneFor(String(a.status))}>{String(a.status)}</Pill>
                  <label className="flex items-center gap-2 text-xs text-slate-600"><Toggle on={!!a.autoShare && a.status !== "Paused"} label={`Auto-share for ${a.name}`} onChange={(v) => accounts.update(a.id, { autoShare: v, status: v && a.status === "Paused" ? (a.tokenSealed ? "Connected" : "Demo") : a.status })} />Auto</label>
                  <Button size="sm" icon="Settings2" onClick={() => setEdit(a)}>Rules</Button>
                  <Button size="sm" tone="ghost" icon="Send" disabled={!latest} title={latest ? `Post “${latest.title}” now` : "Publish a story first"} onClick={async () => { if (!latest) return; const made = await shareStory(latest, { accounts: [a] }); toast(made.length ? `Test post sent to ${a.name}` : "Already shared to this account", made.length ? "good" : "warn"); }}>Test post</Button>
                  {(a.status === "Needs reconnect" || (p && a.status === "Demo")) && <Button size="sm" tone="ghost" icon="PlugZap" onClick={() => p && setConnect(p)}>Connect</Button>}
                </li>
              );
            })}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-2 [&>*]:min-w-0">
        <Card title="How auto-share works">
          <ol className="grid gap-3 text-sm text-slate-700">
            {[
              ["Rocket", "A story is published", "From the editor, the approval queue, AI Writer or Autopilot."],
              ["Filter", "Accounts are matched", "By edition, section, area (district and division Pages only get their area's stories), breaking-only and daily limits, or the accounts chosen in the story editor."],
              ["Sparkles", "AI writes the captions", "One per network (Facebook, Instagram, X, LinkedIn, Threads, Telegram, Pinterest) in your caption style, plus hashtags."],
              ["Palette", "The photocard is drawn", "Story photo, headline, section, date and logo on the account's template."],
              ["Send", "Posted or scheduled", "Straight away or after the account's delay. Failures are logged and can be retried."],
            ].map(([ic, h, t], i) => (
              <li key={h} className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary-ink"><Icon name={ic} size={16} /></span><span><b>{i + 1}. {h}.</b> {t}</span></li>
            ))}
          </ol>
        </Card>
        <Card title="Latest posts" action={<Link href="/admin/social/queue" className="text-sm text-primary hover:underline">All posts</Link>}>
          <ul className="grid gap-3">
            {(posts.rows ?? []).slice().sort((x, y) => String(y.createdAt).localeCompare(String(x.createdAt))).slice(0, 5).map((x) => {
              const acc = rows.find((a) => a.id === x.account);
              return (
                <li key={x.id} className="flex min-w-0 items-center gap-3">
                  {x.cardRef ? <StoredImage refId={String(x.cardRef)} alt="" className="h-12 w-12 shrink-0" /> : <PlatformBadge p={platformOf(x.platform)} size={48} />}
                  <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{String(x.title)}</p><p className="truncate text-xs text-slate-500">{String(acc?.name ?? x.platform)} · {fmtDT(x.postedAt || x.scheduledAt || x.createdAt)}</p></div>
                  <Pill tone={toneFor(String(x.status))}>{String(x.status)}</Pill>
                </li>
              );
            })}
            {!(posts.rows ?? []).length && <li className="text-sm text-slate-500">Nothing posted yet.</li>}
          </ul>
        </Card>
      </div>

      <ConnectDrawer p={connect} status={status} onClose={() => setConnect(null)} existing={rows} />
      {found && <ChoosePages found={found} existing={rows} onClose={() => setFound(null)} onDone={(names) => { setFound(null); setFlash({ tone: "good", text: `${names.length} connected: ${names.join(", ")}. Auto-share is on; adjust the rules below.` }); }} />}
      <RulesDrawer acc={edit} templates={templates.rows ?? []} onClose={() => setEdit(null)} onSave={async (patch) => { if (edit) await accounts.update(edit.id, patch); setEdit(null); toast("Rules saved"); }} onRemove={async () => { if (edit && (await confirmBox(`Remove ${edit.name}? Its saved connection is deleted.`, { ok: "Remove account", danger: true }))) { await accounts.remove(edit.id); setEdit(null); toast("Account removed"); } }} />
    </div>
  );
}

type Found = { platform: PlatformId; name: string; handle: string; externalId: string; tokenSealed: string };

async function saveConnection(a: Found, existing: Rec[], extra: Record<string, unknown> = {}) {
  const p = platformOf(a.platform)!;
  const same = existing.find((x) => x.platform === p.label && x.externalId && x.externalId === a.externalId);
  if (same) return data.update("social-accounts", same.id, { tokenSealed: a.tokenSealed, status: "Connected", name: same.name || a.name, handle: a.handle, ...extra });
  const fallbackTemplate = p.id === "instagram" ? "ct-portrait" : p.id === "x" || p.id === "linkedin" ? "ct-landscape" : "ct-classic";
  return data.create("social-accounts", {
    name: a.name, platform: p.label, handle: a.handle, externalId: a.externalId, tokenSealed: a.tokenSealed, edition: "Both", sections: [], divisions: [], districts: [], breakingOnly: false, autoShare: true,
    template: fallbackTemplate, captionStyle: "Standard news", hashtags: ["#TrueNews"], delay: "Immediately", linkPlacement: p.clickableLinks ? (p.id === "facebook" ? "First comment" : "In caption") : "No link", dailyCap: 40, status: "Connected", posts: 0, lastPost: "", ...extra,
  });
}

/** After sign-in: every Page / channel found, to tick and give an area before they are added. */
function ChoosePages({ found, existing, onClose, onDone }: { found: Found[]; existing: Rec[]; onClose: () => void; onDone: (names: string[]) => void }) {
  type Row = Found & { pick: boolean; again: boolean; area: Area; edition: string };
  const [rows, setRows] = useState<Row[]>(() => found.map((f) => {
    const same = existing.find((x) => platformOf(x.platform)?.id === f.platform && x.externalId && x.externalId === f.externalId);
    return { ...f, pick: true, again: !!same, area: same ? areaOf(same) : guessArea(f.name), edition: same ? String(same.edition || "Both") : guessEdition(f.name) };
  }));
  const [busy, setBusy] = useState(false);
  const upd = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const picked = rows.filter((r) => r.pick);
  const nets = [...new Set(rows.map((r) => r.platform))];
  const save = async () => {
    setBusy(true);
    for (const r of picked) await saveConnection(r, existing, { divisions: r.area.divisions, districts: r.area.districts, edition: r.edition });
    setBusy(false);
    toast(`${picked.length} connected`);
    onDone(picked.map((r) => r.name));
  };
  return (
    <Drawer open onClose={onClose} wide title={<span className="flex items-center gap-2"><Icon name="Plug" size={18} />Choose what to connect</span>}
      footer={<div className="flex flex-wrap items-center justify-end gap-2"><Button tone="ghost" onClick={onClose}>Cancel</Button><Button tone="primary" icon="Plug" busy={busy} disabled={!picked.length} onClick={save}>Connect {picked.length} selected</Button></div>}>
      <div className="grid gap-4">
        <p className="text-sm text-slate-600">We found {rows.length} {rows.length === 1 ? "account" : "Pages and accounts"} you manage. Tick the ones True News should post to and say what each covers: your national Page takes every story, a district Page only gets news from its district.</p>
        {nets.map((net) => {
          const p = platformOf(net);
          const idx = rows.map((r, i) => (r.platform === net ? i : -1)).filter((i) => i >= 0);
          const all = idx.every((i) => rows[i].pick);
          return (
            <section key={net} className="rounded-xl border border-slate-200">
              <header className="flex items-center gap-2 border-b border-slate-100 px-4 py-2.5">
                <PlatformBadge p={p} size={22} /><h3 className="text-sm font-semibold">{p?.label}</h3><Pill>{idx.length} {noun(p, idx.length)}</Pill>
                <button type="button" className="ml-auto text-xs text-primary hover:underline" onClick={() => idx.forEach((i) => upd(i, { pick: !all }))}>{all ? "Select none" : "Select all"}</button>
              </header>
              <ul className="divide-y divide-slate-100">
                {idx.map((i) => {
                  const r = rows[i];
                  return (
                    <li key={`${r.platform}-${r.externalId}`} className="grid items-start gap-3 px-4 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,15rem)_8rem]">
                      <label className="flex min-w-0 items-start gap-2.5">
                        <input type="checkbox" className="mt-1 accent-primary" checked={r.pick} onChange={(e) => upd(i, { pick: e.target.checked })} aria-label={`Connect ${r.name}`} />
                        <span className="min-w-0"><span className="block truncate font-medium">{r.name}</span><span className="block truncate text-xs text-slate-500">{r.handle}</span>{r.again && <Pill tone="info" className="mt-1">already connected: sign-in refreshed</Pill>}</span>
                      </label>
                      {r.pick && <AreaPicker label="Covers" value={r.area} onChange={(v) => upd(i, { area: v })} />}
                      {r.pick && <Field label="Language"><select className={inputCls} value={r.edition} onChange={(e) => upd(i, { edition: e.target.value })}>{["Bangla", "English", "Both"].map((o) => <option key={o}>{o}</option>)}</select></Field>}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </Drawer>
  );
}

function ConnectDrawer({ p, status, onClose, existing }: { p: Platform | null; status: SocialStatus | null; onClose: () => void; existing: Rec[] }) {
  const [token, setToken] = useState("");
  const [extId, setExtId] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const [demoName, setDemoName] = useState("");
  const [demoArea, setDemoArea] = useState<Area>({ divisions: [], districts: [] });
  const [demoKey, setDemoKey] = useState(0);
  useEffect(() => { setToken(""); setExtId(""); setErr(""); setAdvanced(false); setDemoName(""); setDemoArea({ divisions: [], districts: [] }); setDemoKey((k) => k + 1); }, [p]);
  if (!p) return null;
  const st = status?.platforms[p.id];
  const live = !!status?.live;
  const mine = existing.filter((a) => platformOf(a.platform)?.id === p.id);
  const addDemo = async () => {
    const name = demoName.trim() || `${p.label} (demo ${mine.length + 1})`;
    await data.create("social-accounts", { name, platform: p.label, handle: "", externalId: "", edition: guessEdition(name), sections: [], divisions: demoArea.divisions, districts: demoArea.districts, breakingOnly: false, autoShare: true, template: p.id === "x" || p.id === "linkedin" || p.id === "youtube" ? "ct-landscape" : "ct-truenews", captionStyle: "Standard news", hashtags: ["#TrueNews"], delay: "Immediately", linkPlacement: p.clickableLinks ? (p.id === "facebook" ? "First comment" : "In caption") : "No link", dailyCap: 40, status: "Demo", posts: 0, lastPost: "" });
    toast(`Demo ${noun(p)} added: ${name}`);
    onClose();
  };
  const withToken = async () => {
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/social/token", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ platform: p.id, token, externalId: extId }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error ?? "Could not connect.");
      await saveConnection(j.account, existing);
      toast(`${j.account.name} connected`);
      onClose();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not connect.");
    } finally {
      setBusy(false);
    }
  };
  const showToken = p.connect === "token" || advanced;
  return (
    <Drawer open onClose={onClose} title={<span className="flex items-center gap-2"><PlatformBadge p={p} />Connect {p.label}</span>}>
      <div className="grid gap-4">
        {p.connect === "oauth" && (
          <div className="grid gap-3">
            <p className="text-sm text-slate-600">{p.id === "facebook" || p.id === "instagram"
              ? "Sign in with Facebook once: every Page you manage is listed (with the Instagram accounts linked to them) and you tick the ones to add, such as your national Page and each district Page. Sign in again later to add Pages you create."
              : p.id === "youtube"
                ? "Sign in with Google and choose the channel. To add another channel (for example your English channel), click Continue with YouTube again and pick the other channel or brand account."
                : p.id === "linkedin" ? "Sign in with LinkedIn: every company Page you administer is listed and you tick the ones to add." : `Sign in with ${p.label.split(" ")[0]} to add an account. Repeat to add more accounts.`}</p>
            {mine.length > 0 && <p className="text-xs text-slate-500">Already connected ({mine.length}): {mine.map((a) => String(a.name)).join(", ")}</p>}
            {st?.oauth && live ? (
              <a href={`/api/social/connect/${p.id}`} className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white" style={{ background: p.color }}><Icon name="Plug" size={16} />Continue with {p.label.split(" ")[0]}</a>
            ) : (
              <Notice tone="warn">
                {!live ? <>Live connections need a signed-in admin: set <code>ADMIN_PASSWORD</code> on the server and sign in. </> : null}
                {!st?.oauth ? <>Add {p.env.filter((e) => e !== "BLOB_READ_WRITE_TOKEN").map((e) => <code key={e} className="mx-0.5">{e}</code>)} in Vercel → Settings → Environment Variables to enable sign-in. </> : null}
                {p.publicImage && !status?.blob ? <>{p.label} also needs <code>BLOB_READ_WRITE_TOKEN</code> (Vercel Blob) to host the photocards.</> : null}
              </Notice>
            )}
            {!advanced && <button type="button" className="justify-self-start text-xs text-primary hover:underline" onClick={() => setAdvanced(true)}>I have an access token instead</button>}
          </div>
        )}
        {showToken && (
          <div className="grid gap-3 rounded-xl border border-slate-200 p-4">
            {p.tokenHelp && <p className="text-sm text-slate-600">{p.tokenHelp}</p>}
            <Field label={p.id === "telegram" ? "Bot token" : "Access token"} hint="Checked with the network, then encrypted on the server. It is never shown again."><input className={inputCls} type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} /></Field>
            {(p.idLabel || p.id === "instagram" || p.id === "linkedin") && <Field label={p.idLabel ?? (p.id === "instagram" ? "Instagram business account ID" : "Organisation URN")} hint={p.idHelp ?? (p.id === "linkedin" ? "e.g. urn:li:organization:123456" : "")}><input className={inputCls} value={extId} onChange={(e) => setExtId(e.target.value)} /></Field>}
            {!live && <Notice tone="warn">Sign in as admin (with <code>ADMIN_PASSWORD</code> set) to connect real accounts.</Notice>}
            <Button tone="primary" icon="Plug" busy={busy} disabled={!token || !live} onClick={withToken}>Check and connect</Button>
            {err && <Notice tone="bad">{err}</Notice>}
          </div>
        )}
        <div className="rounded-xl bg-slate-50 p-4 text-sm">
          <p className="font-semibold">Just trying it out?</p>
          <p className="mt-1 text-slate-600">Add a demo {noun(p)}: everything works (captions, photocards, queue) and posts are simulated instead of sent.</p>
          <div className="mt-3 grid gap-3">
            <Field label={`${noun(p)} name`}><input className={inputCls} value={demoName} placeholder={p.id === "facebook" ? "e.g. ট্রু নিউজ পটুয়াখালী" : `${p.label} (demo ${mine.length + 1})`} onChange={(e) => { setDemoName(e.target.value); const g = guessArea(e.target.value); if (g.districts.length || g.divisions.length) { setDemoArea(g); setDemoKey((k) => k + 1); } }} /></Field>
            <AreaPicker key={demoKey} value={demoArea} onChange={setDemoArea} />
          </div>
          <Button size="sm" className="mt-3" icon="Plus" onClick={addDemo}>Add a demo {p.label.replace(/ (Page|channel)$/, "")} {noun(p)}</Button>
        </div>
        <ul className="grid gap-1 text-xs text-slate-500">
          <li>• Caption limit {p.maxCaption.toLocaleString()} characters{p.clickableLinks ? "" : "; links are not clickable, so the caption points readers to truenews.press"}.</li>
          <li>• Card sizes that fit: {p.sizes.join(", ")}.</li>
        </ul>
      </div>
    </Drawer>
  );
}

function RulesDrawer({ acc, templates, onClose, onSave, onRemove }: { acc: Rec | null; templates: Rec[]; onClose: () => void; onSave: (patch: Record<string, unknown>) => void; onRemove: () => void }) {
  const [f, setF] = useState<Record<string, unknown>>({});
  useEffect(() => { if (acc) setF({ ...acc }); }, [acc]);
  if (!acc) return null;
  const p = platformOf(acc.platform);
  const set = (k: string, v: unknown) => setF((x) => ({ ...x, [k]: v }));
  const secs = (Array.isArray(f.sections) ? f.sections : []) as string[];
  const tpl = pickTemplate(templates, f.template);
  return (
    <Drawer open onClose={onClose} title={<span className="flex items-center gap-2"><PlatformBadge p={p} />{String(acc.name)}</span>} wide>
      <div className="grid gap-4 md:grid-cols-[1fr_16rem]">
        <div className="grid gap-4">
          <Field label="Account name"><input className={inputCls} value={String(f.name ?? "")} onChange={(e) => set("name", e.target.value)} /></Field>
          <div className="flex items-center justify-between rounded-xl border border-slate-200 p-3"><span className="text-sm font-medium">Auto-share new stories</span><Toggle on={!!f.autoShare} onChange={(v) => set("autoShare", v)} label="Auto-share" /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Edition"><select className={inputCls} value={String(f.edition ?? "Both")} onChange={(e) => set("edition", e.target.value)}>{["Bangla", "English", "Both"].map((o) => <option key={o}>{o}</option>)}</select></Field>
            <Field label="When to post"><select className={inputCls} value={String(f.delay ?? "Immediately")} onChange={(e) => set("delay", e.target.value)}>{Object.keys(DELAYS).map((o) => <option key={o}>{o}</option>)}</select></Field>
            <Field label="Caption style"><select className={inputCls} value={String(f.captionStyle ?? "Standard news")} onChange={(e) => set("captionStyle", e.target.value)}>{CAPTION_STYLES.map((o) => <option key={o}>{o}</option>)}</select></Field>
            <Field label="Story link"><select className={inputCls} value={String(f.linkPlacement ?? "In caption")} onChange={(e) => set("linkPlacement", e.target.value)}>{LINK_PLACEMENTS.filter((o) => o !== "First comment" || p?.id === "facebook" || p?.id === "instagram").map((o) => <option key={o}>{o}</option>)}</select></Field>
            <Field label="Max posts per day"><input type="number" min={0} className={inputCls} value={Number(f.dailyCap ?? 0)} onChange={(e) => set("dailyCap", Number(e.target.value))} /></Field>
            <Field label="Hashtags" hint="Separate with spaces"><input className={inputCls} value={(Array.isArray(f.hashtags) ? (f.hashtags as string[]) : []).join(" ")} onChange={(e) => set("hashtags", e.target.value.split(/\s+/).filter(Boolean))} /></Field>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700">Sections <span className="font-normal text-slate-500">(none ticked = all sections)</span></legend>
            <div className="flex flex-wrap gap-2">
              {SECTIONS.map((s) => (
                <label key={s} className={cx("cursor-pointer rounded-full border px-3 py-1 text-xs", secs.includes(s) ? "border-primary bg-primary-soft text-primary-ink" : "border-slate-200 text-slate-600")}>
                  <input type="checkbox" className="sr-only" checked={secs.includes(s)} onChange={(e) => set("sections", e.target.checked ? [...secs, s] : secs.filter((x) => x !== s))} />{SECTION_NAMES[s].en}
                </label>
              ))}
            </div>
          </fieldset>
          <AreaPicker key={String(f.id ?? "")} value={areaOf(f)} onChange={(v) => setF((x) => ({ ...x, ...v }))} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={!!f.breakingOnly} onChange={(e) => set("breakingOnly", e.target.checked)} />Only breaking news</label>
          {p?.video && <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={f.postVideos !== false} onChange={(e) => set("postVideos", e.target.checked)} />{p.videoOnly ? "Upload the story's video (reporter clip or story video)" : "Post the story's video instead of the photocard when there is one"}</label>}
          {p?.id === "youtube" && <Field label="YouTube privacy"><select className={inputCls} value={String(f.privacy ?? "public")} onChange={(e) => set("privacy", e.target.value)}><option value="public">Public</option><option value="unlisted">Unlisted</option><option value="private">Private</option></select></Field>}
          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            <Button tone="primary" icon="Save" onClick={() => onSave({ name: f.name, postVideos: f.postVideos, privacy: f.privacy, autoShare: f.autoShare, edition: f.edition, delay: f.delay, captionStyle: f.captionStyle, linkPlacement: f.linkPlacement, dailyCap: f.dailyCap, hashtags: f.hashtags, sections: f.sections, divisions: listOf(f.divisions), districts: listOf(f.districts), breakingOnly: f.breakingOnly, template: f.template, status: f.status === "Paused" && f.autoShare ? (acc.tokenSealed ? "Connected" : "Demo") : f.status })}>Save rules</Button>
            <Button tone="ghost" icon="Trash2" onClick={onRemove}>Remove account</Button>
          </div>
        </div>
        <div className="grid content-start gap-3">
          <Field label="Photocard template"><select className={inputCls} value={String(f.template ?? "")} onChange={(e) => set("template", e.target.value)}>{templates.map((t) => <option key={t.id} value={t.id}>{String(t.name)}</option>)}</select></Field>
          <CardPreview template={toTemplate(tpl)} card={cardDataFor(SAMPLE)} />
          {p && tpl && !p.sizes.includes(String(tpl.size)) && <Notice tone="warn">{p.label} does not accept {String(tpl.size)}; pick a {p.sizes[0]} template.</Notice>}
          <Link href="/admin/social/cards" className="text-xs text-primary hover:underline">Design templates →</Link>
        </div>
      </div>
    </Drawer>
  );
}

/* ================= Photocard designer ================= */

const COLOR_FIELDS: [keyof CardTemplate, string][] = [["primary", "Main colour"], ["accent", "Accent"], ["ink", "Headline"], ["paper", "Panel"]];

export function CardDesigner() {
  const templates = useCollection("card-templates");
  const articles = useCollection("articles");
  const [sel, setSel] = useState<string>("");
  const [f, setF] = useState<Record<string, unknown> | null>(null);
  const [storyId, setStoryId] = useState("");
  const [headline, setHeadline] = useState("");
  const rows = templates.rows ?? [];
  const current = rows.find((t) => t.id === sel) ?? rows.find((t) => t.isDefault) ?? rows[0];
  useEffect(() => { if (current && (!f || f.id !== current.id)) setF({ ...current }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [current?.id]);
  const stories = (articles.rows ?? []).filter((a) => /Published|Updated|Corrected/.test(String(a.status))).slice(0, 40);
  const story = stories.find((s) => s.id === storyId) ?? SAMPLE;
  const card = useMemo(() => cardDataFor(story, headline || undefined), [story, headline]);
  const set = (k: string, v: unknown) => setF((x) => (x ? { ...x, [k]: v } : x));
  const dirty = !!f && !!current && JSON.stringify(f) !== JSON.stringify(current);

  const save = async () => { if (!f || !current) return; const { id: _id, createdAt: _c, updatedAt: _u, ...patch } = f; void _id; void _c; void _u; await templates.update(current.id, patch); toast("Template saved"); };
  const duplicate = async () => { if (!f) return; const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = f; void _id; void _c; void _u; const c = await templates.create({ ...rest, name: `${String(f.name)} (copy)`, isDefault: false }); setSel(c.id); toast("Template copied"); };
  const create = async () => { const c = await templates.create({ name: "New template", size: "Square 1080×1080", layout: "Classic", primary: "#D40000", accent: "#FFD400", ink: "#111111", paper: "#FFFFFF", fontScale: 100, overlay: 0, logo: "Top left", showCategory: true, showDate: true, showWebsite: true, footer: "truenews.press", badge: "", isDefault: false }); setSel(c.id); };
  const makeDefault = async () => { if (!current) return; for (const t of rows) if (t.isDefault && t.id !== current.id) await templates.update(t.id, { isDefault: false }); await templates.update(current.id, { isDefault: true }); toast("Default template set"); };
  const remove = async () => { if (!current || rows.length < 2 || !(await confirmBox(`Delete “${current.name}”?`, { ok: "Delete", danger: true }))) return; await templates.remove(current.id); setSel(""); };

  return (
    <div>
      <PageHeader title="Photocard designer" icon="Palette" sub="Design the cards that go out with every story. Make as many templates as you need and choose one per account, or per story in the editor." actions={<Button tone="primary" icon="Plus" onClick={create}>New template</Button>} />
      <div className="grid gap-5 xl:grid-cols-[17rem_1fr]">
        <Card title="Templates" pad={false}>
          <ul className="max-h-[70vh] divide-y divide-slate-100 overflow-y-auto">
            {rows.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => setSel(t.id)} className={cx("flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-slate-50", current?.id === t.id && "bg-primary-soft/60")}>
                  <span className="w-14 shrink-0"><CardPreview template={toTemplate(t)} card={cardDataFor(SAMPLE)} className="!rounded-md" /></span>
                  <span className="min-w-0"><span className="block truncate text-sm font-medium">{String(t.name)}</span><span className="block text-xs text-slate-500">{String(t.layout)} · {String(t.size).split(" ")[0]}{t.isDefault ? " · default" : ""}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
        {f && current ? (
          <div className="grid gap-5 lg:grid-cols-[1fr_minmax(0,26rem)]">
            <Card title="Design" action={dirty ? <Pill tone="warn">Unsaved</Pill> : null}>
              <div className="grid gap-4">
                <Field label="Name"><input className={inputCls} value={String(f.name ?? "")} onChange={(e) => set("name", e.target.value)} /></Field>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Size"><select className={inputCls} value={String(f.size)} onChange={(e) => set("size", e.target.value)}>{Object.keys(CARD_SIZES).map((o) => <option key={o}>{o}</option>)}</select></Field>
                  <Field label="Layout"><select className={inputCls} value={String(f.layout)} onChange={(e) => set("layout", e.target.value)}>{CARD_LAYOUTS.map((o) => <option key={o}>{o}</option>)}</select></Field>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {COLOR_FIELDS.map(([k, label]) => (
                    <Field key={k} label={label}><span className="flex items-center gap-2"><input type="color" aria-label={label} className="h-9 w-10 cursor-pointer rounded border border-slate-200" value={String(f[k] ?? "#000000")} onChange={(e) => set(k, e.target.value)} /><input className={cx(inputCls, "font-mono text-xs")} value={String(f[k] ?? "")} onChange={(e) => set(k, e.target.value)} /></span></Field>
                  ))}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label={`Headline size: ${Number(f.fontScale ?? 100)}%`}><input type="range" min={70} max={140} value={Number(f.fontScale ?? 100)} onChange={(e) => set("fontScale", Number(e.target.value))} className="w-full accent-primary" /></Field>
                  <Field label={`Photo darkening: ${Number(f.overlay ?? 0)}%`}><input type="range" min={0} max={90} value={Number(f.overlay ?? 0)} onChange={(e) => set("overlay", Number(e.target.value))} className="w-full accent-primary" /></Field>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Logo"><select className={inputCls} value={String(f.logo)} onChange={(e) => set("logo", e.target.value)}>{["Top left", "Top right", "Bottom left", "Bottom right", "Hidden"].map((o) => <option key={o}>{o}</option>)}</select></Field>
                  <Field label="Footer text"><input className={inputCls} value={String(f.footer ?? "")} onChange={(e) => set("footer", e.target.value)} /></Field>
                  <Field label="Badge" hint="e.g. ব্রেকিং, EXCLUSIVE"><input className={inputCls} value={String(f.badge ?? "")} onChange={(e) => set("badge", e.target.value)} /></Field>
                </div>
                <div className="flex flex-wrap gap-4 text-sm">
                  {([["showCategory", "Show section"], ["showDate", "Show date"], ["showWebsite", "Show footer"]] as const).map(([k, l]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" className="accent-primary" checked={!!f[k]} onChange={(e) => set(k, e.target.checked)} />{l}</label>)}
                </div>
                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <Button tone="primary" icon="Save" disabled={!dirty} onClick={save}>Save template</Button>
                  <Button icon="Copy" onClick={duplicate}>Duplicate</Button>
                  <Button tone="ghost" icon="Check" disabled={!!current.isDefault} onClick={makeDefault}>{current.isDefault ? "Default" : "Make default"}</Button>
                  <Button tone="ghost" icon="Trash2" disabled={rows.length < 2} onClick={remove}>Delete</Button>
                </div>
              </div>
            </Card>
            <Card title="Live preview">
              <div className="grid gap-3">
                <CardPreview template={toTemplate(f)} card={card} />
                <Field label="Preview with story"><select className={inputCls} value={storyId} onChange={(e) => setStoryId(e.target.value)}><option value="">Sample story</option>{stories.map((s) => <option key={s.id} value={s.id}>{String(s.title).slice(0, 70)}</option>)}</select></Field>
                <Field label="Card headline (optional)" hint="Try a long headline to check wrapping."><input className={inputCls} value={headline} onChange={(e) => setHeadline(e.target.value)} /></Field>
                <Button size="sm" icon="Download" onClick={async () => { const c = await renderCard(toTemplate(f), card); const a = document.createElement("a"); a.href = c.toDataURL("image/jpeg", 0.92); a.download = `${String(f.name).replace(/\W+/g, "-")}.jpg`; a.click(); }}>Download JPEG</Button>
              </div>
            </Card>
          </div>
        ) : <Empty icon="LayoutTemplate" title="No templates">Create your first template.</Empty>}
      </div>
    </div>
  );
}

/* ================= Post queue ================= */

export function SocialQueue() {
  const posts = useCollection("social-posts");
  const accounts = useCollection("social-accounts");
  const templates = useCollection("card-templates");
  const articles = useCollection("articles");
  const [tab, setTab] = useState("all");
  const [edit, setEdit] = useState<Rec | null>(null);
  useEffect(() => { const s = new URLSearchParams(window.location.search).get("status"); if (s) setTab(s); }, []);
  const all = (posts.rows ?? []).slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const list = tab === "all" ? all : all.filter((p) => p.status === tab);
  const count = (s: string) => all.filter((p) => p.status === s).length;
  return (
    <div>
      <PageHeader title="Social post queue" icon="ListChecks" sub="Everything sent to social media. Scheduled posts go out automatically while the admin is open; failed ones show the reason and can be retried." actions={<Link href="/admin/social" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><Icon name="Settings2" size={15} />Accounts & rules</Link>} />
      <div className="mb-4"><Tabs value={tab} onChange={setTab} tabs={[{ id: "all", label: `All (${all.length})` }, ...["Scheduled", "Posted", "Simulated", "Failed", "Cancelled"].map((s) => ({ id: s, label: `${s} (${count(s)})` }))]} /></div>
      {posts.rows === null ? <p className="text-sm text-slate-500">Loading…</p> : list.length === 0 ? <Empty icon="Share2" title="Nothing here">Publish a story and it will appear here.</Empty> : (
        <ul className="grid gap-3">
          {list.map((x) => {
            const acc = (accounts.rows ?? []).find((a) => a.id === x.account);
            const p = platformOf(x.platform);
            return (
              <li key={x.id} className="flex flex-wrap gap-4 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="w-28 shrink-0">{x.cardRef ? <StoredImage refId={String(x.cardRef)} alt={`Photocard: ${x.title}`} className="w-full" /> : <div className="grid aspect-square place-items-center rounded-xl bg-slate-100"><PlatformBadge p={p} size={36} /></div>}</div>
                <div className="min-w-[16rem] flex-1">
                  <div className="flex flex-wrap items-center gap-2"><PlatformBadge p={p} size={22} /><span className="text-sm font-semibold">{String(acc?.name ?? x.platform)}</span><Pill tone={toneFor(String(x.status))}>{String(x.status)}</Pill>{x.kind === "Video" && <Pill tone="info"><Icon name="Film" size={12} />video</Pill>}</div>
                  <p className="mt-1 text-sm font-medium">{String(x.title)}</p>
                  <p className="mt-1 line-clamp-3 whitespace-pre-line text-sm text-slate-600">{String(x.caption ?? x.text ?? "")}</p>
                  <p className="mt-1 text-xs text-slate-500">{x.postedAt ? `Posted ${fmtDT(x.postedAt)}` : x.scheduledAt ? `Scheduled ${fmtDT(x.scheduledAt)}` : `Created ${fmtDT(x.createdAt)}`}{x.remoteUrl ? <> · <a href={String(x.remoteUrl)} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Open post</a></> : null}</p>
                  {x.error ? <p className={cx("mt-1 text-xs", x.status === "Failed" ? "text-red-700" : "text-slate-500")}>{String(x.error)}</p> : null}
                </div>
                <div className="flex flex-wrap content-start gap-2">
                  {["Scheduled", "Failed", "Cancelled"].includes(String(x.status)) && <Button size="sm" tone="primary" icon="Send" onClick={() => postNow(x).then(() => toast("Sent"))}>{x.status === "Failed" ? "Retry" : "Post now"}</Button>}
                  {["Scheduled", "Failed", "Cancelled"].includes(String(x.status)) && <Button size="sm" icon="PenLine" onClick={() => setEdit(x)}>Edit</Button>}
                  {x.status === "Scheduled" && <Button size="sm" tone="ghost" icon="X" onClick={() => posts.update(x.id, { status: "Cancelled" })}>Cancel</Button>}
                  <Button size="sm" tone="ghost" icon="Trash2" aria-label="Delete" onClick={() => posts.remove(x.id)} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <PostEditor post={edit} templates={templates.rows ?? []} story={(articles.rows ?? []).find((a) => a.id === edit?.story)} onClose={() => setEdit(null)} onSave={async (patch) => { if (edit) await posts.update(edit.id, patch); setEdit(null); toast("Post updated"); }} />
    </div>
  );
}

/** Adjust one post before it goes out: caption, card headline and template. */
function PostEditor({ post, templates, story, onClose, onSave }: { post: Rec | null; templates: Rec[]; story?: Rec; onClose: () => void; onSave: (patch: Record<string, unknown>) => void }) {
  const [caption, setCaption] = useState("");
  const [tplId, setTplId] = useState("");
  const [headline, setHeadline] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (post) { setCaption(String(post.caption ?? "")); setTplId(String(post.template ?? "")); setHeadline(String(post.title ?? "")); } }, [post]);
  if (!post) return null;
  const p = platformOf(post.platform);
  const base = story ?? { id: post.story, title: post.title, section: "national", edition: /[ঀ-৿]/.test(String(post.title)) ? "bn" : "en" };
  const tpl = pickTemplate(templates, tplId);
  const card = cardDataFor(base, headline);
  return (
    <Drawer open onClose={onClose} title="Adjust post" wide>
      <div className="grid gap-4 md:grid-cols-[1fr_18rem]">
        <div className="grid content-start gap-3">
          <Field label={`Caption (${caption.length}/${p?.maxCaption ?? "—"})`} action={<GenerateWithAi spec={{ label: "Caption", guide: `a ${p?.label ?? "social media"} caption under ${Math.min(Number(p?.maxCaption) || 400, 600)} characters: the key fact, factual, no engagement bait, no link.` }} context={() => contextLines([["Story headline", base.title], ["Story", story ? [story.summary, story.body].filter(Boolean).join("\n\n") : ""], ["Current caption", caption]])} value={caption} onResult={setCaption} />}><textarea rows={8} className={inputCls} value={caption} onChange={(e) => setCaption(e.target.value)} /></Field>
          <Field label="Card headline" action={<GenerateWithAi spec={specOf("photocardCaption", { label: "Card headline" })} context={() => contextLines([["Story headline", base.title], ["Story", story ? String(story.summary ?? "") : ""]])} value={headline} onResult={setHeadline} />}><input className={inputCls} value={headline} onChange={(e) => setHeadline(e.target.value)} /></Field>
          <Field label="Template"><select className={inputCls} value={tplId} onChange={(e) => setTplId(e.target.value)}>{templates.map((t) => <option key={t.id} value={t.id}>{String(t.name)}</option>)}</select></Field>
          <Button tone="primary" icon="Save" busy={busy} onClick={async () => { setBusy(true); const { cardDataUrl } = await import("@/lib/social/card"); const { putFile } = await import("@/lib/blobstore"); const ref = await putFile(await cardDataUrl(toTemplate(tpl), card)); setBusy(false); onSave({ caption, template: tpl?.id ?? "", cardRef: ref, status: "Scheduled", error: "" }); }}>Save and queue</Button>
        </div>
        <CardPreview template={toTemplate(tpl)} card={card} />
      </div>
    </Drawer>
  );
}

/* ================= Story editor panel ================= */

type DraftLike = { id?: string; title: string; summary: string; body: string; edition: "bn" | "en"; section: string; priority: string; imageRef: string; tags: string[]; publishAt?: string; division?: string; district?: string };

export function SocialPanel({ story, value, onChange, published }: { story: DraftLike; value: StorySocial; onChange: (v: StorySocial) => void; published: boolean }) {
  const accounts = useCollection("social-accounts");
  const templates = useCollection("card-templates");
  const posts = useCollection("social-posts");
  const [open, setOpen] = useState(false);
  const usable = (accounts.rows ?? []).filter((a) => a.status !== "Paused").sort((x, y) => PLATFORM_LIST.findIndex((p) => p.label === x.platform) - PLATFORM_LIST.findIndex((p) => p.label === y.platform));
  const auto = matchingAccounts(story, accounts.rows ?? [], posts.rows ?? []).map((a) => a.id);
  const chosen = value.accounts ?? auto;
  const mine = (posts.rows ?? []).filter((p) => story.id && p.story === story.id);
  const toggle = (id: string, on: boolean) => onChange({ ...value, accounts: on ? [...chosen, id] : chosen.filter((x) => x !== id) });

  return (
    <Card title="Social media" action={<Toggle on={value.enabled !== false} onChange={(v) => onChange({ ...value, enabled: v })} label="Auto-share when published" />}>
      <div className="grid gap-3 text-sm">
        <p className="text-slate-600">{value.enabled === false ? "Auto-share is off for this story." : published ? "This story is live. Posts below were sent automatically." : "When you publish, photocards and AI captions go out to:"}</p>
        {value.enabled !== false && (
          <>
            {usable.length === 0 ? <p className="text-slate-500"><Link href="/admin/social" className="text-primary underline">Connect an account</Link> to start.</p> : (
              <ul className="grid min-w-0 gap-1.5">
                {usable.map((a) => (
                  <li key={a.id} className="min-w-0"><label className="flex min-w-0 items-center gap-2"><input type="checkbox" className="shrink-0 accent-primary" checked={chosen.includes(a.id)} onChange={(e) => toggle(a.id, e.target.checked)} /><PlatformBadge p={platformOf(a.platform)} size={20} /><span className="min-w-0 flex-1"><span className="block truncate">{String(a.name)}</span>{isLocal(a) && <span className="block truncate text-[11px] text-slate-500" title="Only gets stories from this area">{areaLabel(a)}</span>}</span>{a.status === "Demo" && <Pill className="shrink-0">demo</Pill>}</label></li>
                ))}
              </ul>
            )}
            {value.accounts && <button type="button" className="justify-self-start text-xs text-primary hover:underline" onClick={() => onChange({ ...value, accounts: undefined })}>Reset to account rules</button>}
            <Field label="Photocard"><select className={inputCls} value={value.template ?? ""} onChange={(e) => onChange({ ...value, template: e.target.value || undefined })}><option value="">Each account&apos;s template</option>{(templates.rows ?? []).map((t) => <option key={t.id} value={t.id}>{String(t.name)}</option>)}</select></Field>
            <Button size="sm" tone="ai" icon="Sparkles" disabled={!story.title} onClick={() => setOpen(true)}>Preview cards & captions</Button>
            {published && story.id && <Button size="sm" icon="Send" onClick={async () => { const made = await shareStory({ ...(story as unknown as Rec), id: story.id!, social: value } as Rec); toast(made.length ? `Shared to ${made.length} account${made.length > 1 ? "s" : ""}` : "Already shared to the chosen accounts", made.length ? "good" : "warn"); }}>Share now</Button>}
          </>
        )}
        {mine.length > 0 && (
          <ul className="grid gap-1.5 border-t border-slate-100 pt-3">
            {mine.map((p) => <li key={p.id} className="flex items-center gap-2 text-xs"><PlatformBadge p={platformOf(p.platform)} size={18} /><span className="min-w-0 flex-1 truncate">{String((accounts.rows ?? []).find((a) => a.id === p.account)?.name ?? p.platform)}</span><Pill tone={toneFor(String(p.status))}>{String(p.status)}</Pill></li>)}
          </ul>
        )}
      </div>
      <SharePreview open={open} onClose={() => setOpen(false)} story={story} value={value} onChange={onChange} accounts={usable.filter((a) => chosen.includes(a.id))} templates={templates.rows ?? []} />
    </Card>
  );
}

function SharePreview({ open, onClose, story, value, onChange, accounts, templates }: { open: boolean; onClose: () => void; story: DraftLike; value: StorySocial; onChange: (v: StorySocial) => void; accounts: Rec[]; templates: Rec[] }) {
  const [busy, setBusy] = useState(false);
  const [caps, setCaps] = useState<Captions | null>(null);
  const [err, setErr] = useState("");
  const gen = async () => {
    setBusy(true); setErr("");
    try {
      const c = await writeCaptions({ ...story, body: story.body }, String(accounts[0]?.captionStyle || "Standard news"));
      setCaps(c);
      const captions: Partial<Record<PlatformId, string>> = {};
      for (const p of PLATFORM_LIST) captions[p.id] = value.captions?.[p.id] || String((c as Record<string, unknown>)[p.id] ?? c.facebook);
      onChange({ ...value, cardHeadline: value.cardHeadline || c.cardHeadline, captions });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not write captions.");
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => { if (open && !value.captions && !caps && story.title) gen(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [open]);
  const nets = [...new Set(accounts.map((a) => platformOf(a.platform)?.id).filter(Boolean))] as PlatformId[];
  return (
    <Drawer open={open} onClose={onClose} title="Photocards & captions" wide>
      <div className="grid gap-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[16rem] flex-1"><Field label="Card headline" hint="Shorter than the web headline works best on cards." action={<GenerateWithAi spec={specOf("photocardCaption", { label: "Card headline", lang: story.edition })} context={() => contextLines([["Story headline", story.title], ["Standfirst", story.summary], ["Body", story.body]])} value={value.cardHeadline ?? ""} onResult={(v) => onChange({ ...value, cardHeadline: v })} />}><input className={inputCls} value={value.cardHeadline ?? story.title} onChange={(e) => onChange({ ...value, cardHeadline: e.target.value })} /></Field></div>
          <Button tone="ai" icon="Sparkles" busy={busy} onClick={() => { onChange({ ...value, captions: undefined }); gen(); }}>Rewrite with AI</Button>
        </div>
        {err && <Notice tone="bad">{err}</Notice>}
        {accounts.length === 0 && <Notice>No accounts selected.</Notice>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((a) => {
            const tpl = pickTemplate(templates, value.template, a.template);
            return (
              <figure key={a.id} className="grid gap-2">
                <CardPreview template={toTemplate(tpl)} card={cardDataFor(story, value.cardHeadline)} />
                <figcaption className="flex items-center gap-2 text-xs text-slate-600"><PlatformBadge p={platformOf(a.platform)} size={18} />{String(a.name)} · {String(tpl?.name ?? "")}</figcaption>
              </figure>
            );
          })}
        </div>
        {nets.map((id) => {
          const p = platformOf(id)!;
          const text = value.captions?.[id] ?? "";
          return (
            <Field key={id} label={`${p.label} caption (${text.length}/${p.maxCaption})`}>
              <textarea rows={id === "x" ? 3 : 4} className={cx(inputCls, story.edition === "bn" && "font-bn")} value={text} placeholder={busy ? "Writing…" : ""} onChange={(e) => onChange({ ...value, captions: { ...value.captions, [id]: e.target.value } })} />
            </Field>
          );
        })}
        <p className="text-xs text-slate-500">Hashtags from each account&apos;s rules are added automatically. Your edits are saved with the story and used when it is published.</p>
      </div>
    </Drawer>
  );
}
