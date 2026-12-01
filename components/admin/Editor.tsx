"use client";

import { useMemo, useState } from "react";
import { PhaseBadge, Pill, cx } from "./ui";

type Block = { kind: "paragraph" | "quote" | "image" | "embed"; text: string };
type Role = "Reporter" | "Sub-editor" | "Fact Checker" | "Legal reviewer" | "Shift-in-charge" | "Editor-in-Chief";
type Status = "Draft" | "Submitted" | "Under review" | "Fact checking" | "Legal review" | "Revision required" | "Approved" | "Scheduled" | "Published";

export type EditorInitial = {
  id?: number;
  edition: "bn" | "en";
  section: string;
  type: string;
  shoulder: string;
  title: string;
  summary: string;
  body: string[];
  district: string;
  byline: string;
  tags: string;
  breaking?: boolean;
};

const SENSITIVE = [
  { key: "minors", label: "Children involved (Children Act 2013)" },
  { key: "victim", label: "Victim of sexual violence (Nari O Shishu Nirjatan Daman Ain, s.14)" },
  { key: "court", label: "Court matter / sub judice" },
  { key: "communal", label: "Communal or religious sensitivity" },
  { key: "security", label: "National security" },
  { key: "viral", label: "Unverified viral claim" },
  { key: "election", label: "Election content" },
] as const;

const AI_SUGGESTIONS: Record<"bn" | "en", string[]> = {
  bn: ["উপকূলে আশ্রয়কেন্দ্র প্রস্তুত, নিরাপদে সরে যাওয়ার আহ্বান", "ঘূর্ণিঝড় সতর্কসংকেত: উপকূলীয় জেলায় যা ঘটছে", "সতর্কসংকেতের পর উপকূলে প্রস্তুতি জোরদার"],
  en: ["Coastal shelters ready as residents urged to move to safety", "Cyclone warning: what is happening in coastal districts", "Coastal preparations step up after warning signal"],
};

// Rough heuristic: Bijoy/SutonnyMJ ANSI text shows up as Latin gibberish with these patterns.
const looksLikeBijoy = (s: string) => /[A-Za-z]{3,}/.test(s) && /(Avgvi|Kiv|n‡q|†_‡K|Ges|wQj|Rb¨)/.test(s);

export function Editor({ initial, sections, districts, initialStatus, onPersist }: { initial: EditorInitial; sections: { slug: string; name: string }[]; districts: { slug: string; name: string }[]; initialStatus?: string; onPersist?: (status: string, values: Record<string, unknown>) => void }) {
  const [s, setS] = useState(initial);
  const [blocks, setBlocks] = useState<Block[]>(initial.body.length ? initial.body.map((text) => ({ kind: "paragraph", text })) : [{ kind: "paragraph", text: "" }]);
  const [image, setImage] = useState({ chosen: Boolean(initial.id), credit: initial.id ? "ছবি: ট্রু নিউজ" : "", alt: initial.id ? initial.title : "" });
  const [source, setSource] = useState(initial.id ? "Control room statement; district correspondent on site" : "");
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [opts, setOpts] = useState({ breaking: Boolean(initial.breaking), exclusive: false, ai: false, ads: true, publishAt: "", embargo: "", expire: "" });
  const [role, setRole] = useState<Role>("Reporter");
  const [status, setStatus] = useState<Status>((initialStatus as Status) || (initial.id ? "Published" : "Draft"));
  const [history, setHistory] = useState<string[]>(initial.id ? ["Published by Shift-in-charge"] : ["Draft created"]);
  const [notice, setNotice] = useState<string | null>(null);
  const [ai, setAi] = useState<string[] | null>(null);

  const set = <K extends keyof EditorInitial>(k: K, v: EditorInitial[K]) => setS((x) => ({ ...x, [k]: v }));
  const hasSensitive = SENSITIVE.some((f) => f.key !== "viral" && flags[f.key]);
  const needsFactCheck = flags.viral || s.type === "factcheck";

  const checks = useMemo(
    () => [
      { ok: s.title.trim().length > 0 && s.title.length <= 90, label: `Headline present and ≤ 90 characters (${s.title.length})` },
      { ok: s.summary.trim().length >= 40, label: "Summary of at least 40 characters" },
      { ok: Boolean(s.section), label: "Category chosen" },
      { ok: s.section !== "country" || Boolean(s.district), label: "District set for Bangladesh-desk stories" },
      { ok: image.chosen && image.credit.trim() !== "" && image.alt.trim() !== "", label: "Featured image with credit and alt text" },
      { ok: source.trim().length > 0, label: "Internal source note" },
      { ok: blocks.some((b) => b.text.trim().length > 0), label: "Body has content" },
    ],
    [s, image, source, blocks],
  );
  const ready = checks.every((c) => c.ok);

  const move = (to: Status, who = role) => {
    setStatus(to);
    onPersist?.(to, {
      title: s.title, edition: s.edition, section: s.section, type: s.type, author: s.byline, district: s.district, summary: s.summary,
      priority: opts.breaking ? "Breaking" : "Normal", flags: SENSITIVE.filter((f) => flags[f.key]).map((f) => f.label.split(" (")[0]),
      publishAt: opts.publishAt || opts.embargo || (to === "Published" ? new Date().toISOString() : ""), aiAssisted: opts.ai, seoTitle: s.title,
      body: blocks.map((b) => b.text).filter(Boolean),
    });
    setHistory((h) => [`${to} by ${who} · ${new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit" })} BST`, ...h]);
  };

  const actions: { label: string; to: Status; allowed: boolean; primary?: boolean; why?: string }[] = [];
  if (status === "Draft" || status === "Revision required") actions.push({ label: "Submit for review", to: "Submitted", allowed: true, primary: true });
  if (status === "Submitted") actions.push({ label: "Start copy edit", to: "Under review", allowed: role !== "Reporter", why: "Sub-editor or above" });
  if (status === "Under review") {
    if (needsFactCheck) actions.push({ label: "Send to fact checking", to: "Fact checking", allowed: role !== "Reporter", primary: true });
    else if (hasSensitive) actions.push({ label: "Send to legal review", to: "Legal review", allowed: role !== "Reporter", primary: true });
    else actions.push({ label: "Approve", to: "Approved", allowed: ["Shift-in-charge", "Editor-in-Chief"].includes(role) && ready, primary: true, why: ready ? "Shift-in-charge or Editor-in-Chief" : "Checklist incomplete" });
    actions.push({ label: "Return with feedback", to: "Revision required", allowed: role !== "Reporter" });
  }
  if (status === "Fact checking") actions.push({ label: hasSensitive ? "Verified: send to legal" : "Verified: approve", to: hasSensitive ? "Legal review" : "Approved", allowed: role === "Fact Checker" || role === "Editor-in-Chief", primary: true, why: "Fact Checker" });
  if (status === "Legal review") actions.push({ label: "Legal cleared", to: "Approved", allowed: role === "Legal reviewer" || role === "Editor-in-Chief", primary: true, why: "Legal reviewer or Editor-in-Chief" });
  if (status === "Approved") {
    actions.push({ label: opts.publishAt || opts.embargo ? "Schedule" : "Publish now", to: opts.publishAt || opts.embargo ? "Scheduled" : "Published", allowed: ["Shift-in-charge", "Editor-in-Chief"].includes(role) && ready, primary: true, why: "Shift-in-charge or Editor-in-Chief" });
  }
  if (status === "Published") actions.push({ label: "Add correction notice", to: "Published", allowed: ["Shift-in-charge", "Editor-in-Chief"].includes(role) });

  const field = "mt-1 w-full rounded border border-slate-200 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none";
  const head = s.edition === "bn" ? "font-bn" : "font-display";

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
      <div className="grid min-w-0 content-start gap-4">
        <section className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 sm:grid-cols-4">
          <label className="text-sm">Edition
            <select id="ed-edition" className={field} value={s.edition} onChange={(e) => set("edition", e.target.value as "bn" | "en")}>
              <option value="bn">বাংলা (root)</option><option value="en">English (/en)</option>
            </select>
          </label>
          <label className="text-sm">Content type
            <select id="ed-type" className={field} value={s.type} onChange={(e) => set("type", e.target.value)}>
              {["news", "feature", "investigative", "explainer", "opinion", "editorial", "interview", "factcheck", "video", "obituary", "sponsored"].map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
          <label className="text-sm">Category
            <select id="ed-section" className={field} value={s.section} onChange={(e) => set("section", e.target.value)}>
              <option value="">—</option>
              {sections.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>
          <label className="text-sm">District
            <select id="ed-district" className={field} value={s.district} onChange={(e) => set("district", e.target.value)}>
              <option value="">—</option>
              {districts.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}
            </select>
          </label>
        </section>

        <section className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-5">
          <label className="text-sm">Shoulder / kicker<input id="ed-shoulder" className={field} value={s.shoulder} onChange={(e) => set("shoulder", e.target.value)} /></label>
          <label className="text-sm">Headline
            <input id="ed-title" className={cx(field, "text-xl font-semibold", head)} value={s.title} onChange={(e) => set("title", e.target.value.normalize("NFC"))} />
          </label>
          <label className="text-sm">Summary
            <textarea id="ed-summary" rows={2} className={field} value={s.summary} onChange={(e) => set("summary", e.target.value.normalize("NFC"))} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm">Byline
              <select id="ed-byline" className={field} value={s.byline} onChange={(e) => set("byline", e.target.value)}>
                {["নিজস্ব প্রতিবেদক / Staff Correspondent", "জেলা প্রতিনিধি / District Correspondent", "নাদিয়া হাসান", "রাফি করিম", "সুমাইয়া আক্তার"].map((b) => <option key={b}>{b}</option>)}
              </select>
            </label>
            <label className="text-sm">Tags (comma separated)<input id="ed-tags" className={field} value={s.tags} onChange={(e) => set("tags", e.target.value)} /></label>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-semibold">Body</h2>
            <span className="text-xs text-slate-500">Text is normalised to Unicode NFC on input; Bijoy (SutonnyMJ) paste is detected</span>
          </div>
          {notice && <p role="status" className="mb-3 rounded bg-amber-50 p-2 text-sm text-amber-900">{notice}</p>}
          <ol className="grid gap-3">
            {blocks.map((b, i) => (
              <li key={i} className="grid gap-1 rounded border border-slate-200 p-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono uppercase">{b.kind}</span>
                  <span className="flex gap-1">
                    <button type="button" className="rounded px-1.5 hover:bg-slate-50" disabled={i === 0} onClick={() => setBlocks((bs) => { const n = [...bs]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; })} aria-label="Move up">↑</button>
                    <button type="button" className="rounded px-1.5 hover:bg-slate-50" disabled={i === blocks.length - 1} onClick={() => setBlocks((bs) => { const n = [...bs]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; return n; })} aria-label="Move down">↓</button>
                    <button type="button" className="rounded px-1.5 hover:bg-slate-50" onClick={() => setBlocks((bs) => bs.filter((_, j) => j !== i))} aria-label="Remove block">✕</button>
                  </span>
                </div>
                <textarea
                  id={`ed-block-${i}`}
                  rows={b.kind === "paragraph" ? 3 : 1}
                  className={cx("w-full resize-y rounded px-2 py-1 text-[0.95rem] focus:outline-none", b.kind === "quote" && "border-l-4 border-primary italic", head)}
                  placeholder={b.kind === "embed" ? "YouTube / Facebook / X URL" : b.kind === "image" ? "Choose from media library: caption · credit · alt" : "Write…"}
                  value={b.text}
                  onPaste={(e) => {
                    const txt = e.clipboardData.getData("text");
                    if (looksLikeBijoy(txt)) setNotice("Bijoy (ANSI) text detected. The production editor converts it to Unicode before saving.");
                  }}
                  onChange={(e) => setBlocks((bs) => bs.map((x, j) => (j === i ? { ...x, text: e.target.value.normalize("NFC") } : x)))}
                />
              </li>
            ))}
          </ol>
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            {(["paragraph", "quote", "image", "embed"] as const).map((k) => (
              <button key={k} type="button" onClick={() => setBlocks((bs) => [...bs, { kind: k, text: "" }])} className="rounded border border-slate-200 px-2.5 py-1 hover:border-slate-400">+ {k}</button>
            ))}
          </div>
        </section>

        <section className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 sm:grid-cols-2">
          <div>
            <h2 className="font-semibold">Featured image</h2>
            <button type="button" onClick={() => setImage((im) => ({ ...im, chosen: true }))} className="mt-2 grid aspect-video w-full place-items-center rounded border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-500">
              {image.chosen ? "Image selected · EXIF/GPS stripped · AVIF/WebP generated" : "Choose from media library"}
            </button>
            <label className="mt-2 block text-sm">Credit<input id="ed-credit" className={field} value={image.credit} onChange={(e) => setImage({ ...image, credit: e.target.value })} /></label>
            <label className="mt-2 block text-sm">Alt text<input id="ed-alt" className={field} value={image.alt} onChange={(e) => setImage({ ...image, alt: e.target.value })} /></label>
          </div>
          <div className="grid content-start gap-2">
            <h2 className="font-semibold">Source note (internal)</h2>
            <textarea id="ed-source" rows={3} className={field} value={source} onChange={(e) => setSource(e.target.value)} placeholder="Who told us, how it was verified" />
            <h2 className="mt-2 font-semibold">Labels & options</h2>
            {([["breaking", "Breaking"], ["exclusive", "Exclusive"], ["ai", "AI-assisted (shows disclosure)"], ["ads", "Show ads on this story"]] as const).map(([k, l]) => (
              <label key={k} className="flex items-center gap-2 text-sm"><input id={`ed-opt-${k}`} type="checkbox" checked={opts[k]} onChange={(e) => setOpts({ ...opts, [k]: e.target.checked })} />{l}</label>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <h2 className="font-semibold">Sensitivity flags</h2>
          <p className="text-xs text-slate-500">Any flag except "unverified viral claim" routes the story to legal review; viral claims go to the fact checker first.</p>
          <div className="mt-2 grid gap-1 sm:grid-cols-2">
            {SENSITIVE.map((f) => (
              <label key={f.key} className="flex items-start gap-2 text-sm"><input id={`ed-flag-${f.key}`} type="checkbox" className="mt-1" checked={Boolean(flags[f.key])} onChange={(e) => setFlags({ ...flags, [f.key]: e.target.checked })} />{f.label}</label>
            ))}
          </div>
        </section>

        <section className="grid gap-3 rounded-2xl border border-slate-200/80 bg-white p-5 sm:grid-cols-3">
          {([["publishAt", "Publish at"], ["embargo", "Embargo until"], ["expire", "Expire at"]] as const).map(([k, l]) => (
            <label key={k} className="text-sm">{l} (BST)<input id={`ed-${k}`} type="datetime-local" className={field} value={opts[k]} onChange={(e) => setOpts({ ...opts, [k]: e.target.value })} /></label>
          ))}
        </section>

        <section className="grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 md:grid-cols-2">
          <div>
            <h2 className="mb-2 font-semibold">Search result preview</h2>
            <div className="rounded border border-slate-200 p-3">
              <div className="text-xs text-emerald-800">truenews.press{s.edition === "en" ? "/en" : ""}/{s.section || "section"}/{initial.id ?? "100200"}/…</div>
              <div className={cx("text-lg text-[#1a0dab]", head)}>{s.title || "Headline"}</div>
              <div className="line-clamp-2 text-sm text-slate-500">{s.summary || "Summary"}</div>
            </div>
          </div>
          <div>
            <h2 className="mb-2 font-semibold">Facebook / WhatsApp card</h2>
            <div className="overflow-hidden rounded border border-slate-200">
              <div className="aspect-[1.91/1] bg-gradient-to-br from-slate-900 to-[#D40000]" />
              <div className="bg-slate-50 p-2"><div className="text-xs uppercase text-slate-500">truenews.press</div><div className={cx("font-semibold", head)}>{s.title || "Headline"}</div></div>
            </div>
          </div>
        </section>
      </div>

      <aside className="grid content-start gap-4">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Workflow</h2>
            <Pill tone={status === "Published" ? "good" : status === "Legal review" || status === "Revision required" ? "bad" : "warn"}>{status}</Pill>
          </div>
          <label className="mt-3 block text-sm">Acting as (demo)
            <select id="ed-role" className={field} value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {(["Reporter", "Sub-editor", "Fact Checker", "Legal reviewer", "Shift-in-charge", "Editor-in-Chief"] as Role[]).map((r) => <option key={r}>{r}</option>)}
            </select>
          </label>
          <div className="mt-3 grid gap-2">
            {actions.map((a) => (
              <button key={a.label} type="button" disabled={!a.allowed} onClick={() => move(a.to)} title={a.allowed ? undefined : a.why}
                className={cx("rounded-xl px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40", a.primary ? "bg-primary text-white hover:bg-primary-ink" : "border border-slate-200 hover:border-slate-400")}>
                {a.label}{!a.allowed && a.why ? ` (${a.why})` : ""}
              </button>
            ))}
            {opts.breaking && status !== "Published" && (
              <button type="button" disabled={role !== "Shift-in-charge" && role !== "Editor-in-Chief"} onClick={() => move("Published")} className="rounded border-2 border-primary px-3 py-2 text-sm font-bold text-primary-ink disabled:opacity-40">
                Breaking fast path: publish alert now (full edit within 30 min)
              </button>
            )}
          </div>
          <ol className="mt-4 grid gap-1 border-t border-slate-200 pt-3 text-xs text-slate-500">
            {history.map((h, i) => <li key={i}>• {h}</li>)}
          </ol>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <h2 className="font-semibold">Publish checklist</h2>
          <ul className="mt-2 grid gap-1.5 text-sm">
            {checks.map((c) => (
              <li key={c.label} className="flex gap-2"><span aria-hidden="true" className={c.ok ? "text-emerald-700" : "text-red-600"}>{c.ok ? "✓" : "✗"}</span><span className={c.ok ? "" : "font-medium"}>{c.label}</span></li>
            ))}
          </ul>
          {(hasSensitive || needsFactCheck) && (
            <p className="mt-3 rounded bg-primary-soft p-2 text-sm text-primary-ink">Route: {needsFactCheck ? "Fact checking" : ""}{needsFactCheck && hasSensitive ? " → " : ""}{hasSensitive ? "Legal review" : ""} before approval</p>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">AI assist</h2>
            <PhaseBadge phase="P2" />
          </div>
          <p className="mt-1 text-xs text-slate-500">Suggestions only (level L2), sent through the AI gateway and logged. Nothing is published automatically.</p>
          <button type="button" onClick={() => setAi(AI_SUGGESTIONS[s.edition])} className="mt-2 rounded border border-slate-200 px-3 py-1.5 text-sm hover:border-slate-400">Suggest headlines</button>
          {ai && (
            <ul className="mt-2 grid gap-1">
              {ai.map((h) => (
                <li key={h}><button type="button" onClick={() => { set("title", h); setOpts((o) => ({ ...o, ai: true })); }} className={cx("w-full rounded bg-slate-50 px-2 py-1.5 text-left text-sm hover:bg-slate-200", head)}>{h}</button></li>
              ))}
            </ul>
          )}
        </section>
      </aside>
    </div>
  );
}
