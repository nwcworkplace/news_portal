// Ad decision engine and automation rules. Pure functions so the same logic
// runs on the website (to fill slots) and in the admin (to preview and
// optimise). Move decide() behind an API (or Google Ad Manager) in production.
import type { Rec } from "@/lib/store";

export type AdCtx = { slot: string; lang: "bn" | "en"; device: "mobile" | "desktop"; section?: string; sensitive?: boolean; now?: Date };
export type Counters = Record<string, { imp: number; clk: number }>;
export type Decision = { kind: "campaign" | "house" | "backfill" | "empty"; placement?: Rec; campaign?: Rec; creative?: Rec; reasons: string[] };
export type AdDb = { placements: Rec[]; campaigns: Rec[]; creatives: Rec[] };

const arr = (v: unknown) => (Array.isArray(v) ? (v as string[]) : []);
const num = (v: unknown) => Number(v ?? 0) || 0;

export function delivered(c: Rec, counters: Counters) {
  return num(c.delivered) + (counters[c.id]?.imp ?? 0);
}
export function clicks(c: Rec, counters: Counters) {
  return num(c.clicks) + (counters[c.id]?.clk ?? 0);
}
export function spend(c: Rec, counters: Counters) {
  return num(c.spend) + ((counters[c.id]?.imp ?? 0) * num(c.cpm)) / 1000;
}

/** Share of the flight that has passed (0–1) and share of the goal delivered (0–1). */
export function pacing(c: Rec, counters: Counters, now = new Date()) {
  const start = new Date(String(c.start)).getTime();
  const end = new Date(String(c.end)).getTime() + 86400000;
  const elapsed = Math.min(1, Math.max(0, (now.getTime() - start) / Math.max(1, end - start)));
  const goal = num(c.goal);
  const done = goal ? Math.min(1, delivered(c, counters) / goal) : 0;
  return { elapsed, done, behind: goal ? elapsed - done : 0 };
}

function live(c: Rec, now: Date) {
  if (c.status !== "Live") return false;
  const d = now.toISOString().slice(0, 10);
  return (!c.start || String(c.start) <= d) && (!c.end || String(c.end) >= d);
}

function targeted(c: Rec, ctx: AdCtx) {
  const t = arr(c.targeting);
  if (!t.length) return true;
  const editions = t.filter((x) => x.endsWith("edition"));
  if (editions.length && !editions.includes(ctx.lang === "bn" ? "Bangla edition" : "English edition")) return false;
  const devices = t.filter((x) => x === "Mobile" || x === "Desktop");
  if (devices.length && !devices.includes(ctx.device === "mobile" ? "Mobile" : "Desktop")) return false;
  const topics = t.filter((x) => ["Economy", "Sports", "Education", "Technology"].includes(x));
  if (topics.length && ctx.section && !topics.map((x) => x.toLowerCase()).includes(ctx.section)) return false;
  return true;
}

function pickWeighted<T>(items: T[], weight: (t: T) => number, rnd: () => number) {
  const total = items.reduce((n, t) => n + Math.max(0.01, weight(t)), 0);
  let r = rnd() * total;
  for (const t of items) {
    r -= Math.max(0.01, weight(t));
    if (r <= 0) return t;
  }
  return items[items.length - 1];
}

/** Choose what fills one ad slot. */
export function decide(ctx: AdCtx, db: AdDb, counters: Counters, freq: Record<string, number>, rnd: () => number = Math.random): Decision {
  const now = ctx.now ?? new Date();
  const reasons: string[] = [];
  const placement = db.placements.find((p) => p.slot === ctx.slot);
  if (!placement) return { kind: "empty", reasons: [`No slot named "${ctx.slot}" in Ad slots.`] };
  if (!placement.active) return { kind: "empty", placement, reasons: ["Slot is switched off."] };
  const format = String(placement.format);
  const page = String(placement.page);
  const creativesFor = (c: Rec) => db.creatives.filter((x) => x.campaign === c.id && x.status === "Approved" && (x.format === format || (format === "Native" && x.format === "Leaderboard")));

  const safeOnly = !!ctx.sensitive && !!placement.sensitiveOff;
  if (safeOnly) reasons.push("Brand safety: sensitive story, only house ads may show.");

  const eligible = db.campaigns.filter((c) => {
    if (c.priority === "House") return false;
    if (safeOnly) return false;
    if (!live(c, now)) return false;
    if (!arr(c.formats).includes(format)) return false;
    if (arr(c.pages).length && !arr(c.pages).includes(page)) return false;
    if (!targeted(c, ctx)) return false;
    if (num(c.budget) && spend(c, counters) >= num(c.budget)) return false;
    if (num(c.freqCap) && (freq[c.id] ?? 0) >= num(c.freqCap)) {
      reasons.push(`Frequency cap reached for "${c.name}".`);
      return false;
    }
    return creativesFor(c).length > 0;
  });

  if (eligible.length) {
    const top = eligible.some((c) => c.priority === "Sponsorship") ? eligible.filter((c) => c.priority === "Sponsorship") : eligible;
    // Even pacing: campaigns behind schedule get more weight, those ahead get less.
    const campaign = pickWeighted(top, (c) => (c.pacing === "As fast as possible" ? 3 : 1) * Math.max(0.2, 1 + pacing(c, counters, now).behind * 4), rnd);
    const creative = pickWeighted(creativesFor(campaign), (x) => num(x.weight) || 1, rnd);
    reasons.push(`${campaign.priority} campaign "${campaign.name}" selected (${eligible.length} eligible).`);
    return { kind: "campaign", placement, campaign, creative, reasons };
  }

  if (placement.backfill && !safeOnly) {
    reasons.push("No direct campaign eligible: programmatic backfill (Google Ad Manager).");
    return { kind: "backfill", placement, reasons };
  }
  if (placement.house) {
    const houses = db.campaigns.filter((c) => c.priority === "House" && c.status === "Live" && arr(c.formats).includes(format) && creativesFor(c).length);
    if (houses.length) {
      const campaign = houses[Math.floor(rnd() * houses.length)];
      const creative = pickWeighted(creativesFor(campaign), () => 1, rnd);
      reasons.push(`House ad "${campaign.name}".`);
      return { kind: "house", placement, campaign, creative, reasons };
    }
  }
  reasons.push("Nothing to show; slot stays empty.");
  return { kind: "empty", placement, reasons };
}

export type Change = { resource: string; id: string; patch: Record<string, unknown>; why: string; rule: string };

/** Policy check for a creative: secure link, known format, no banned claims. */
export function checkCreative(c: Rec): { ok: boolean; problems: string[] } {
  const problems: string[] = [];
  const url = String(c.url ?? "");
  if (!(/^https:\/\/[^/\s]+\.[^/\s]+/.test(url) || url.startsWith("/"))) problems.push("Link must be a full https:// address.");
  if (!c.headline) problems.push("Headline is missing.");
  if (/(guaranteed|100% free|cure|miracle|ঝুঁকিমুক্ত|নিশ্চিত লাভ|গ্যারান্টি)/i.test(`${c.headline} ${c.body}`)) problems.push("Contains a banned claim (guaranteed, miracle, cure…).");
  if (String(c.headline ?? "").length > 60) problems.push("Headline longer than 60 characters.");
  return { ok: problems.length === 0, problems };
}

/** Runs the active automation rules and returns the changes to apply. */
export function runRules(db: AdDb & { rules: Rec[] }, counters: Counters, now = new Date()): { changes: Change[]; invoices: Record<string, unknown>[]; fired: Record<string, number> } {
  const on = (id: string) => db.rules.find((r) => r.id === id)?.active !== false;
  const changes: Change[] = [];
  const invoices: Record<string, unknown>[] = [];
  const fired: Record<string, number> = {};
  const fire = (rule: string, c: Change) => {
    changes.push(c);
    fired[rule] = (fired[rule] ?? 0) + 1;
  };
  const today = now.toISOString().slice(0, 10);

  for (const c of db.campaigns.filter((x) => x.priority !== "House")) {
    if (["Live", "Paused"].includes(String(c.status))) {
      if (on("rule-budget") && num(c.budget) && spend(c, counters) >= num(c.budget)) {
        fire("rule-budget", { resource: "ad-campaigns", id: c.id, patch: { status: "Completed" }, why: `Spent its budget of ৳${num(c.budget).toLocaleString("en-IN")}.`, rule: "Stop at budget" });
        continue;
      }
      if (on("rule-end") && c.end && String(c.end) < today) {
        fire("rule-end", { resource: "ad-campaigns", id: c.id, patch: { status: "Completed" }, why: `Ended on ${c.end}.`, rule: "End date" });
        if (on("rule-invoice")) {
          const amount = Math.round(spend(c, counters));
          invoices.push({ number: `TN-INV-AD-${String(c.id).toUpperCase()}`, customer: String(c.advertiser), kind: "Advertising", amount, vat: Math.round(amount * 0.15), issued: today, due: new Date(now.getTime() + 15 * 86400000).toISOString().slice(0, 10), status: "Draft", mushak: true });
          fired["rule-invoice"] = (fired["rule-invoice"] ?? 0) + 1;
        }
        continue;
      }
    }
    if (c.status === "Scheduled" && c.start && String(c.start) <= today) fire("rule-pacing", { resource: "ad-campaigns", id: c.id, patch: { status: "Live" }, why: "Start date reached.", rule: "Even pacing" });
    if (c.status === "Live" && c.autoOptimise && on("rule-ctr")) {
      const cr = db.creatives.filter((x) => x.campaign === c.id && x.status === "Approved");
      if (cr.length > 1) {
        for (const x of cr) {
          const imp = num(x.impressions) + (counters[x.id]?.imp ?? 0);
          const clk = num(x.clicks) + (counters[x.id]?.clk ?? 0);
          if (imp >= 20000 && clk / imp < 0.0015 && cr.filter((y) => y.status === "Approved").length > 1) {
            fire("rule-ctr", { resource: "ad-creatives", id: x.id, patch: { status: "Paused" }, why: `CTR ${((clk / imp) * 100).toFixed(2)}% after ${imp.toLocaleString("en-IN")} impressions.`, rule: "Pause weak creatives" });
            break;
          }
        }
      }
    }
  }
  if (on("rule-approve")) {
    for (const x of db.creatives.filter((y) => y.status === "Pending review")) {
      const chk = checkCreative(x);
      fire("rule-approve", chk.ok
        ? { resource: "ad-creatives", id: x.id, patch: { status: "Approved", safety: "Passed" }, why: "Passed automatic checks.", rule: "Auto-approve creatives" }
        : { resource: "ad-creatives", id: x.id, patch: { safety: "Flagged" }, why: chk.problems.join(" "), rule: "Auto-approve creatives" });
    }
  }
  return { changes, invoices, fired };
}

/* ---------- browser counters (impressions, clicks, frequency) ---------- */

const CK = "tn:ads:counters";
const FK = () => `tn:ads:freq:${new Date().toISOString().slice(0, 10)}`;

export function readCounters(): Counters {
  try {
    return JSON.parse(localStorage.getItem(CK) ?? "{}");
  } catch {
    return {};
  }
}
export function readFreq(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(FK()) ?? "{}");
  } catch {
    return {};
  }
}
export function track(kind: "imp" | "clk", campaignId?: string, creativeId?: string) {
  try {
    const c = readCounters();
    for (const id of [campaignId, creativeId]) {
      if (!id) continue;
      c[id] ??= { imp: 0, clk: 0 };
      c[id][kind] += 1;
    }
    localStorage.setItem(CK, JSON.stringify(c));
    if (kind === "imp" && campaignId) {
      const f = readFreq();
      f[campaignId] = (f[campaignId] ?? 0) + 1;
      localStorage.setItem(FK(), JSON.stringify(f));
    }
  } catch {
    /* storage blocked */
  }
}
export function clearCounters() {
  try {
    localStorage.removeItem(CK);
  } catch {
    /* ignore */
  }
}
