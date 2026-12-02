"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { aiText, AiCallError } from "@/lib/ai/client";
import { clearCounters, clicks, decide, delivered, pacing, readCounters, runRules, spend, type AdDb, type Counters, type Decision } from "@/lib/ads/engine";
import type { Rec } from "@/lib/store";
import { data, useCollection } from "@/lib/store/client";
import { Icon } from "./icons";
import { Bar, Button, Card, Field, Notice, PageHeader, Pill, Stat, cx, inputCls, money, toast, toneFor } from "./ui";

export function AdCreativePreview({ creative, format }: { creative?: Rec; format: string }) {
  if (!creative) return <div className="grid h-24 place-items-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-400">Programmatic backfill (Google Ad Manager)</div>;
  const tall = format === "Half page";
  const box = format === "Box";
  return (
    <div className={cx("flex overflow-hidden rounded-xl text-white", tall ? "h-72 w-40 flex-col justify-between p-4" : box ? "h-48 w-60 flex-col justify-between p-4" : "h-24 items-center justify-between gap-4 px-5")} style={{ background: `linear-gradient(135deg, ${creative.color ?? "#334155"}, #0f172a)` }}>
      <div className="min-w-0"><p className="text-[0.6rem] uppercase tracking-wider opacity-70">Ad</p><p className="font-bn font-bold leading-snug">{String(creative.headline)}</p><p className="font-bn mt-0.5 text-xs opacity-85">{String(creative.body ?? "")}</p></div>
      <span className="shrink-0 self-start rounded-lg bg-white px-3 py-1.5 font-bn text-xs font-semibold text-slate-900">{String(creative.cta ?? "Learn more")}</span>
    </div>
  );
}

export function AdsDashboard() {
  const placements = useCollection("ad-placements");
  const campaigns = useCollection("ad-campaigns");
  const creatives = useCollection("ad-creatives");
  const rules = useCollection("ad-rules");
  const [counters, setCounters] = useState<Counters>({});
  const [log, setLog] = useState<string[]>([]);
  const [busy, setBusy] = useState("");
  const ran = useRef(false);
  const ready = placements.rows && campaigns.rows && creatives.rows && rules.rows;
  const db: AdDb = { placements: placements.rows ?? [], campaigns: campaigns.rows ?? [], creatives: creatives.rows ?? [] };

  useEffect(() => setCounters(readCounters()), []);

  const automate = async (sync: boolean) => {
    setBusy("auto");
    const c = readCounters();
    const res = runRules({ ...db, rules: rules.rows ?? [] }, c);
    const lines: string[] = [];
    for (const ch of res.changes) {
      await data.update(ch.resource, ch.id, ch.patch);
      const name = ch.resource === "ad-campaigns" ? db.campaigns.find((x) => x.id === ch.id)?.name : db.creatives.find((x) => x.id === ch.id)?.name;
      lines.push(`${ch.rule}: ${String(name)} → ${Object.entries(ch.patch).map(([k, v]) => `${k} ${v}`).join(", ")}. ${ch.why}`);
    }
    for (const inv of res.invoices) { await data.create("invoices", inv); lines.push(`Monthly invoices: created ${String(inv.number)} for ${money(Number(inv.amount))} + VAT.`); }
    for (const [ruleId, n] of Object.entries(res.fired)) {
      const r = (rules.rows ?? []).find((x) => x.id === ruleId);
      if (r) await data.update("ad-rules", ruleId, { fired: Number(r.fired ?? 0) + n, lastFired: new Date().toISOString().slice(0, 16) });
    }
    if (sync && Object.keys(c).length) {
      for (const cp of db.campaigns) if (c[cp.id]) await data.update("ad-campaigns", cp.id, { delivered: delivered(cp, c), clicks: clicks(cp, c), spend: Math.round(spend(cp, c)) });
      for (const cr of db.creatives) if (c[cr.id]) await data.update("ad-creatives", cr.id, { impressions: Number(cr.impressions ?? 0) + c[cr.id].imp, clicks: Number(cr.clicks ?? 0) + c[cr.id].clk });
      clearCounters();
      setCounters({});
      lines.push(`Synced live delivery from the website into campaigns and creatives.`);
    }
    setLog(lines.length ? lines : ["All rules checked: nothing needed changing."]);
    setBusy("");
    return lines.length;
  };

  useEffect(() => {
    if (ready && !ran.current) {
      ran.current = true;
      automate(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const direct = db.campaigns.filter((c) => c.priority !== "House");
  const revenue = direct.reduce((n, c) => n + spend(c, counters), 0);
  const imps = direct.reduce((n, c) => n + delivered(c, counters), 0);
  const clk = direct.reduce((n, c) => n + clicks(c, counters), 0);
  const liveCount = direct.filter((c) => c.status === "Live").length;

  return (
    <div>
      <PageHeader title="Ads dashboard" icon="Gauge" sub="Ads run themselves: the engine fills every slot on the website by priority, pacing, targeting, frequency caps and brand safety, then backfill, then house ads. Rules pause weak creatives, stop campaigns at budget and raise invoices."
        actions={<Button tone="primary" icon="RefreshCw" busy={busy === "auto"} onClick={() => automate(true).then((n) => toast(n ? `${n} automatic changes` : "Nothing to change"))}>Run automation & sync</Button>} />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Ad revenue (direct, this flight)" value={money(revenue)} note={`${liveCount} live campaigns`} icon="DollarSign" tone="good" />
        <Stat label="Impressions" value={imps.toLocaleString("en-IN")} note={`eCPM ${money(imps ? (revenue / imps) * 1000 : 0)}`} icon="Eye" />
        <Stat label="Clicks" value={clk.toLocaleString("en-IN")} note={`CTR ${imps ? ((clk / imps) * 100).toFixed(2) : "0.00"}%`} icon="Target" />
        <Stat label="Waiting for approval" value={db.campaigns.filter((c) => c.status === "Pending approval").length + db.creatives.filter((c) => c.status === "Pending review").length} note="campaigns + creatives" icon="Columns3" tone="warn" />
      </div>
      {log.length > 0 && <Card title="Automation log" className="mb-5"><ul className="grid gap-1 text-sm">{log.map((l, i) => <li key={i} className="flex gap-2"><Icon name="Zap" size={14} className="mt-0.5 shrink-0 text-amber-500" />{l}</li>)}</ul></Card>}
      <div className="grid gap-5 2xl:grid-cols-[1fr_28rem]">
        <Card title="Campaign pacing" pad={false}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-sm">
              <thead><tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500"><th className="px-4 py-2.5">Campaign</th><th className="px-4 py-2.5">Delivery vs time</th><th className="px-4 py-2.5">Spend</th><th className="px-4 py-2.5">CTR</th><th className="px-4 py-2.5">Status</th><th /></tr></thead>
              <tbody>
                {direct.map((c) => {
                  const p = pacing(c, counters);
                  const d = delivered(c, counters);
                  const ck = clicks(c, counters);
                  return (
                    <tr key={c.id} className="border-b border-slate-50">
                      <td className="px-4 py-3"><p className="font-medium">{String(c.name)}</p><p className="text-xs text-slate-500">{String(c.priority)} · {((c.formats as string[]) ?? []).join(", ")}</p></td>
                      <td className="w-64 px-4 py-3">
                        <div className="relative"><Bar value={p.done * 100} tone={p.behind > 0.1 ? "bg-amber-500" : "bg-mint"} /><span className="absolute top-[-3px] h-3.5 w-0.5 bg-slate-900" style={{ left: `${p.elapsed * 100}%` }} title="Today" /></div>
                        <p className="mt-1 text-xs text-slate-500">{d.toLocaleString("en-IN")} / {Number(c.goal ?? 0).toLocaleString("en-IN")} · {p.behind > 0.1 ? <span className="text-amber-700">behind, boosting</span> : p.behind < -0.1 ? <span className="text-primary-ink">ahead, slowing</span> : "on pace"}</p>
                      </td>
                      <td className="px-4 py-3 tabular-nums">{money(spend(c, counters))}<span className="block text-xs text-slate-500">of {money(Number(c.budget ?? 0))}</span></td>
                      <td className="px-4 py-3 tabular-nums">{d ? ((ck / d) * 100).toFixed(2) : "0.00"}%</td>
                      <td className="px-4 py-3"><Pill tone={toneFor(String(c.status))}>{String(c.status)}</Pill></td>
                      <td className="px-4 py-3 text-right">
                        {c.status === "Live" && <Button size="sm" onClick={() => data.update("ad-campaigns", c.id, { status: "Paused" })}>Pause</Button>}
                        {c.status === "Paused" && <Button size="sm" onClick={() => data.update("ad-campaigns", c.id, { status: "Live" })}>Resume</Button>}
                        {c.status === "Pending approval" && <Button size="sm" tone="primary" onClick={() => data.update("ad-campaigns", c.id, { status: "Live" })}>Approve</Button>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
        <div className="grid content-start gap-5">
          <SlotSimulator db={db} counters={counters} />
          <AiAdCopy campaigns={direct} />
        </div>
      </div>
      <Card title="Automation rules" className="mt-5">
        <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
          {(rules.rows ?? []).map((r) => (
            <li key={r.id} className="rounded-xl border border-slate-200 p-3 text-sm">
              <div className="flex items-center justify-between gap-2"><b>{String(r.name)}</b><button type="button" onClick={() => data.update("ad-rules", r.id, { active: !r.active })} className={cx("rounded-full px-2 py-0.5 text-xs font-semibold", r.active ? "bg-mint-soft text-mint" : "bg-slate-100 text-slate-500")}>{r.active ? "On" : "Off"}</button></div>
              <p className="mt-1 text-xs text-slate-600"><b>When</b> {String(r.condition)}</p>
              <p className="text-xs text-slate-600"><b>Then</b> {String(r.action)}</p>
              <p className="mt-1 text-xs text-slate-400">Fired {Number(r.fired ?? 0).toLocaleString()} times</p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function SlotSimulator({ db, counters }: { db: AdDb; counters: Counters }) {
  const [slot, setSlot] = useState("top-leaderboard");
  const [lang, setLang] = useState<"bn" | "en">("bn");
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [sensitive, setSensitive] = useState(false);
  const [one, setOne] = useState<Decision | null>(null);
  const placement = db.placements.find((p) => p.slot === slot);
  const dist = useMemo(() => {
    const m = new Map<string, number>();
    for (let i = 0; i < 500; i++) {
      const d = decide({ slot, lang, device, sensitive }, db, counters, {});
      const k = d.kind === "campaign" || d.kind === "house" ? `${d.campaign?.name}` : d.kind === "backfill" ? "Programmatic backfill" : "Empty";
      m.set(k, (m.get(k) ?? 0) + 1);
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [slot, lang, device, sensitive, db, counters]);
  return (
    <Card title="What will this slot show?">
      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-2">
          <Field label="Slot"><select className={inputCls} value={slot} onChange={(e) => setSlot(e.target.value)}>{db.placements.map((p) => <option key={p.id} value={String(p.slot)}>{String(p.name)}</option>)}</select></Field>
          <Field label="Reader"><select className={inputCls} value={`${lang}-${device}`} onChange={(e) => { const [l, d] = e.target.value.split("-"); setLang(l as "bn"); setDevice(d as "mobile"); }}><option value="bn-mobile">Bangla · mobile</option><option value="bn-desktop">Bangla · desktop</option><option value="en-mobile">English · mobile</option><option value="en-desktop">English · desktop</option></select></Field>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-primary" checked={sensitive} onChange={(e) => setSensitive(e.target.checked)} />On a sensitive story (disaster, crime, death)</label>
        <p className="text-xs font-medium text-slate-500">Share of 500 simulated views</p>
        <ul className="grid gap-1.5 text-sm">{dist.map(([k, n]) => <li key={k} className="flex items-center gap-2"><span className="w-40 truncate">{k}</span><Bar value={n} max={500} tone={k.startsWith("House") ? "bg-slate-400" : k.startsWith("Programmatic") ? "bg-violet-400" : "bg-primary"} /><span className="w-10 text-right tabular-nums">{Math.round((n / 500) * 100)}%</span></li>)}</ul>
        <Button size="sm" icon="Play" onClick={() => setOne(decide({ slot, lang, device, sensitive }, db, counters, {}))}>Show one ad</Button>
        {one && <div className="grid gap-2"><AdCreativePreview creative={one.creative} format={String(placement?.format)} /><ul className="text-xs text-slate-500">{one.reasons.map((r, i) => <li key={i}>• {r}</li>)}</ul></div>}
      </div>
    </Card>
  );
}

function AiAdCopy({ campaigns }: { campaigns: Rec[] }) {
  const [campaign, setCampaign] = useState("");
  const [brief, setBrief] = useState("");
  const [lang, setLang] = useState<"bn" | "en">("bn");
  const [variants, setVariants] = useState<{ headline: string; body: string; cta: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const c = campaigns.find((x) => x.id === campaign);
  return (
    <Card title={<span className="flex items-center gap-2"><Icon name="Sparkles" size={16} className="text-violet-600" />AI ad copy</span>}>
      <div className="grid gap-3">
        <Field label="Campaign"><select className={inputCls} value={campaign} onChange={(e) => setCampaign(e.target.value)}><option value="">Choose…</option>{campaigns.map((x) => <option key={x.id} value={x.id}>{String(x.name)}</option>)}</select></Field>
        <Field label="Product, offer and audience"><textarea rows={3} className={inputCls} value={brief} onChange={(e) => setBrief(e.target.value)} placeholder="e.g. 30GB data pack for ৳299, students and young professionals in Dhaka" /></Field>
        <div className="flex gap-2">
          <select aria-label="Language" className={cx(inputCls, "w-28")} value={lang} onChange={(e) => setLang(e.target.value as "bn")}><option value="bn">বাংলা</option><option value="en">English</option></select>
          <Button tone="ai" icon="Sparkles" busy={busy} disabled={!campaign || brief.trim().length < 8} onClick={async () => { setBusy(true); setErr(""); try { const r = await aiText("ad_copy", { language: lang, text: brief }, { title: `Ad copy: ${c?.name}` }); setVariants(r.output.variants); } catch (e) { setErr(e instanceof AiCallError ? e.message : "Failed"); } setBusy(false); }}>Write 3 variants</Button>
        </div>
        {err && <Notice tone="bad">{err}</Notice>}
        {variants.map((v, i) => (
          <div key={i} className="grid gap-2 rounded-xl border border-slate-200 p-3">
            <p className="font-bn font-semibold">{v.headline}</p><p className="font-bn text-sm text-slate-600">{v.body}</p>
            <Button size="sm" icon="Plus" onClick={async () => { await data.create("ad-creatives", { name: `AI: ${v.headline}`.slice(0, 60), campaign, format: ((c?.formats as string[]) ?? ["Box"])[0], headline: v.headline, body: v.body, cta: v.cta, url: "https://", color: "#1D4ED8", aiGenerated: true, safety: "Not checked", weight: 1, impressions: 0, clicks: 0, status: "Pending review" }); toast("Creative added — add its link, then automation checks and approves it"); }}>Create creative</Button>
          </div>
        ))}
      </div>
    </Card>
  );
}
