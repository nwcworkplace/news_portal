"use client";

// Auto-share engine (runs in the admin). When a story is published it picks the
// matching accounts, writes captions with AI, draws a photocard per account,
// queues the posts and sends them through /api/social/publish.
import { aiText } from "@/lib/ai/client";
import type { TaskOutput } from "@/lib/ai/tasks";
import { getBlob, putFile } from "@/lib/blobstore";
import { photoFor } from "@/lib/photos";
import type { Rec } from "@/lib/store";
import { data } from "@/lib/store/client";
import { cardDataUrl, toTemplate, type CardData, type CardSponsor } from "./card";
import { areaMatches } from "./area";
import { DELAYS, fitCaption, platformOf, type PlatformId } from "./platforms";

export type SocialStatus = { canSeal: boolean; blob: boolean; live: boolean; reason: string; platforms: Record<PlatformId, { oauth: boolean; token: boolean; publicImage: boolean }> };
export type Captions = TaskOutput<"social">;
/** Per-story choices saved on the article as `social`. */
export type StorySocial = { enabled: boolean; accounts?: string[]; template?: string; cardHeadline?: string; captions?: Partial<Record<PlatformId, string>> };

export const SECTION_NAMES: Record<string, { bn: string; en: string }> = {
  national: { bn: "জাতীয়", en: "National" }, politics: { bn: "রাজনীতি", en: "Politics" }, economy: { bn: "অর্থনীতি", en: "Economy" }, international: { bn: "আন্তর্জাতিক", en: "International" },
  country: { bn: "সারাদেশ", en: "Bangladesh" }, sports: { bn: "খেলা", en: "Sports" }, entertainment: { bn: "বিনোদন", en: "Entertainment" }, education: { bn: "শিক্ষা", en: "Education" },
  health: { bn: "স্বাস্থ্য", en: "Health" }, technology: { bn: "প্রযুক্তি", en: "Technology" }, environment: { bn: "পরিবেশ", en: "Environment" }, probash: { bn: "প্রবাস", en: "Diaspora" },
  opinion: { bn: "মতামত", en: "Opinion" }, "fact-check": { bn: "ফ্যাক্ট চেক", en: "Fact Check" }, "law-crime": { bn: "আইন-আদালত", en: "Law & Crime" },
};

export async function socialStatus(): Promise<SocialStatus | null> {
  try {
    const r = await fetch("/api/social/status", { cache: "no-store" });
    return r.ok ? r.json() : null;
  } catch {
    return null;
  }
}

const langOf = (s: Rec | Record<string, unknown>) => (s.edition === "en" ? "en" : "bn") as "bn" | "en";
const site = () => (process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== "undefined" ? window.location.origin : "https://truenews.press")).replace(/\/$/, "");

export function storyLink(story: Rec | Record<string, unknown>) {
  return `${site()}${langOf(story) === "en" ? "/en" : ""}/story?id=${encodeURIComponent(String(story.id ?? ""))}`;
}

const today = () => new Date().toISOString().slice(0, 10);

/** Accounts whose rules say they should post this story. */
export function matchingAccounts(story: Record<string, unknown>, accounts: Rec[], posts: Rec[] = []): Rec[] {
  const lang = langOf(story);
  return accounts.filter((a) => {
    if (!["Connected", "Demo"].includes(String(a.status))) return false;
    if (!a.autoShare) return false;
    if (a.edition !== "Both" && a.edition !== (lang === "en" ? "English" : "Bangla")) return false;
    const secs = Array.isArray(a.sections) ? (a.sections as string[]) : [];
    if (secs.length && !secs.includes(String(story.section))) return false;
    if (a.breakingOnly && story.priority !== "Breaking") return false;
    if (!areaMatches(a, story)) return false;
    const cap = Number(a.dailyCap) || 0;
    if (cap && posts.filter((p) => p.account === a.id && String(p.createdAt).slice(0, 10) === today()).length >= cap) return false;
    return true;
  });
}

/** The sponsor strip for a story: the one chosen on the story, else the active photocard sponsor. */
export function sponsorFor(a: Record<string, unknown>, sponsors: Rec[]): CardSponsor | null {
  const today = new Date().toISOString().slice(0, 10);
  const chosen = sponsors.find((s) => s.id === a.sponsor);
  const active = chosen ?? sponsors.find((s) => s.status === "Active" && s.showInPhotocard && (!s.activeFrom || String(s.activeFrom) <= today) && (!s.activeTo || String(s.activeTo) >= today));
  return active ? { image: String(active.imageRef ?? "") || null, text: String(active.text ?? ""), title: String(active.title ?? "") } : null;
}

export function pickTemplate(templates: Rec[], ...ids: (unknown | undefined)[]) {
  for (const id of ids) {
    const t = templates.find((x) => x.id === id);
    if (t) return t;
  }
  return templates.find((x) => x.isDefault) ?? templates[0];
}

/** What goes on the card for a story. */
export function cardDataFor(story: Record<string, unknown>, headline?: string): CardData {
  const lang = langOf(story);
  const own = typeof story.imageRef === "string" && story.imageRef ? story.imageRef : "";
  const photo = own || `stock:${photoFor({ id: String(story.id ?? ""), section: String(story.section ?? ""), title: String(story.title ?? ""), summary: String(story.summary ?? ""), tags: Array.isArray(story.tags) ? (story.tags as string[]) : [] }).id}`;
  const when = String(story.publishAt || "") || new Date().toISOString();
  return {
    headline: (headline || String(story.title ?? "")).trim(),
    category: SECTION_NAMES[String(story.section)]?.[lang] ?? String(story.section ?? ""),
    date: new Date(when).toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" }),
    photo,
    lang,
    breaking: story.priority === "Breaking",
    summary: cardSummary(story),
  };
}

/** The standfirst for the card, or the body's first sentence when there is none. */
function cardSummary(story: Record<string, unknown>) {
  const t = String(story.summary ?? "").trim() || (String(story.body ?? "").replace(/<[^>]+>/g, " ").trim().split(/(?<=[.!?।])\s+/)[0] ?? "");
  return t.length > 260 ? `${t.slice(0, 259).trimEnd()}…` : t;
}

const storyText = (s: Record<string, unknown>) => [s.title, s.summary, s.body].filter(Boolean).join("\n\n");

export async function writeCaptions(story: Record<string, unknown>, style = "Standard news", hashtags: string[] = []): Promise<Captions> {
  const r = await aiText("social", { language: langOf(story), text: storyText(story), mode: style, extra: hashtags.join(" ") }, { title: `Social captions: ${String(story.title ?? "").slice(0, 60)}` });
  return r.output;
}

/** The caption for one account: story override, else the AI caption for that network, plus the account's hashtags. */
export function captionFor(account: Rec, caps: Captions | null, story: StorySocial | undefined, title: string) {
  const p = platformOf(account.platform);
  if (!p) return title;
  let text = story?.captions?.[p.id] || (caps ? String((caps as Record<string, unknown>)[p.id] ?? caps.facebook) : title);
  const tags = (Array.isArray(account.hashtags) ? (account.hashtags as string[]) : []).filter((t) => !text.includes(t));
  if (tags.length && p.id !== "pinterest") text = `${text}\n${tags.join(" ")}`;
  return fitCaption(text, p.maxCaption - 40);
}

async function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(b);
  });
}

export type ShareLog = (line: string) => void;

/**
 * Shares one story to the given accounts (default: every account whose rules match).
 * Creates one queued post per account; posts with no delay go out straight away.
 */
export async function shareStory(story: Rec, opts: { accounts?: Rec[]; log?: ShareLog } = {}): Promise<Rec[]> {
  const log = opts.log ?? (() => {});
  const [accountsAll, templates, posts, sponsors] = await Promise.all([data.list("social-accounts"), data.list("card-templates"), data.list("social-posts"), data.list("card-sponsors")]);
  const sponsor = sponsorFor(story, sponsors);
  const choice = (story.social ?? undefined) as StorySocial | undefined;
  let targets = opts.accounts ?? (choice?.accounts?.length ? accountsAll.filter((a) => choice.accounts!.includes(a.id) && a.status !== "Paused") : matchingAccounts(story, accountsAll, posts));
  targets = targets.filter((a) => !posts.some((p) => p.story === story.id && p.account === a.id && !["Failed", "Cancelled"].includes(String(p.status))));
  if (!targets.length) {
    log("No social accounts match this story (or it was already shared).");
    return [];
  }
  // One AI call per caption style.
  const byStyle = new Map<string, Captions>();
  for (const style of new Set(targets.map((a) => String(a.captionStyle || "Standard news")))) {
    try {
      byStyle.set(style, await writeCaptions(story, style));
    } catch (e) {
      log(`Captions failed (${e instanceof Error ? e.message : "error"}); using the headline.`);
    }
  }
  const created: Rec[] = [];
  const hasVideo = !!(story.videoUrl || story.videoRef);
  for (const acc of targets) {
    const p = platformOf(acc.platform);
    if (!p) continue;
    // YouTube only takes videos; video-capable networks get the story's video when there is one.
    if (p.videoOnly && !hasVideo) continue;
    const asVideo = !!p.video && hasVideo && acc.postVideos !== false;
    const caps = byStyle.get(String(acc.captionStyle || "Standard news")) ?? null;
    const tpl = pickTemplate(templates, choice?.template, acc.template);
    const headline = choice?.cardHeadline || String(story.photocardCaption || "") || caps?.cardHeadline || String(story.title);
    const url = await cardDataUrl(toTemplate(tpl), { ...cardDataFor(story, headline), sponsor });
    const cardRef = await putFile(url);
    const delay = DELAYS[String(acc.delay)] ?? 0;
    const at = new Date(Date.now() + delay * 60_000);
    const post = await data.create("social-posts", {
      title: String(story.title), account: acc.id, platform: acc.platform, caption: captionFor(acc, caps, choice, String(story.title)), story: story.id, link: storyLink(story),
      template: tpl?.id ?? "", cardRef, scheduledAt: delay ? at.toISOString().slice(0, 16) : "", postedAt: "", status: "Scheduled", remoteUrl: "", error: "", reach: 0, clicks: 0,
      kind: asVideo ? "Video" : "Photocard", videoUrl: asVideo ? String(story.videoUrl || story.videoRef || "") : "",
    });
    created.push(post);
    log(`${delay ? `⏱ Scheduled in ${delay} min` : "→ Posting"}: ${acc.name}`);
    if (!delay) await postNow(post, acc, log);
  }
  return created;
}

let posting = new Set<string>();

/** Sends one queued post to its network. */
export async function postNow(post: Rec, account?: Rec, log: ShareLog = () => {}) {
  if (posting.has(post.id)) return;
  posting.add(post.id);
  try {
    const acc = account ?? (await data.list("social-accounts")).find((a) => a.id === post.account);
    const p = platformOf(post.platform);
    if (!acc || !p) {
      await data.update("social-posts", post.id, { status: "Failed", error: "The account no longer exists." });
      return;
    }
    await data.update("social-posts", post.id, { status: "Posting", error: "" });
    const video = post.kind === "Video";
    const blob = !video && typeof post.cardRef === "string" ? await getBlob(post.cardRef) : null;
    const image = blob ? await blobToDataUrl(blob) : "";
    const res = video
      ? await fetch("/api/social/publish-video", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ platform: p.id, sealed: acc.tokenSealed ?? "", videoUrl: post.videoUrl, title: post.title, caption: post.caption, link: post.link, linkPlacement: acc.linkPlacement || "In caption", tags: Array.isArray(acc.hashtags) ? (acc.hashtags as string[]).map((h) => h.replace(/^#/, "")) : [], privacy: acc.privacy || "public", lang: /[\u0980-\u09FF]/.test(String(post.title)) ? "bn" : "en" }),
        })
      : await fetch("/api/social/publish", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ platform: p.id, sealed: acc.tokenSealed ?? "", caption: post.caption, image, alt: String(post.title), link: post.link, linkPlacement: acc.linkPlacement || "In caption", title: post.title }),
        });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      await data.update("social-posts", post.id, { status: "Failed", error: String(j.error ?? `Failed (${res.status})`) });
      if (j.code === "reconnect") await data.update("social-accounts", acc.id, { status: "Needs reconnect" });
      log(`✗ ${acc.name}: ${j.error ?? res.status}`);
      return;
    }
    const now = new Date().toISOString().slice(0, 16);
    await data.update("social-posts", post.id, { status: j.simulated ? "Simulated" : "Posted", postedAt: now, remoteUrl: j.url ?? "", error: j.note ?? "" });
    await data.update("social-accounts", acc.id, { posts: (Number(acc.posts) || 0) + 1, lastPost: now, ...(j.resealed ? { tokenSealed: j.resealed } : {}) });
    log(`${j.simulated ? "✓ Simulated (demo)" : "✓ Posted"}: ${acc.name}`);
  } catch (e) {
    await data.update("social-posts", post.id, { status: "Failed", error: e instanceof Error ? e.message : "Posting failed." });
  } finally {
    posting.delete(post.id);
  }
}

/** Posts every scheduled item whose time has come. */
export async function processDue(log?: ShareLog) {
  const posts = await data.list("social-posts");
  const now = new Date().toISOString().slice(0, 16);
  const due = posts.filter((p) => p.status === "Scheduled" && (!p.scheduledAt || String(p.scheduledAt) <= now) && p.cardRef);
  for (const p of due) await postNow(p, undefined, log);
  return due.length;
}

const isLive = (a: Rec) => a.status === "Published";

/**
 * Finds newly published stories that have not been shared yet and shares them.
 * Called on a timer from the admin shell, so every way of publishing (editor,
 * approval queue, AI writer, autopilot) triggers auto-share.
 */
export async function autoShareNew(log?: ShareLog) {
  const stories = await data.list("articles");
  const fresh = stories.filter((s) => {
    if (!isLive(s) || !s.origin || s.socialSharedAt) return false;
    const social = s.social as StorySocial | undefined;
    if (social && social.enabled === false) return false;
    const t = Date.parse(String(s.publishAt || s.updatedAt));
    return !Number.isNaN(t) ? Date.now() - t < 6 * 3600_000 : true;
  });
  for (const s of fresh) {
    await data.update("articles", s.id, { socialSharedAt: new Date().toISOString() });
    await shareStory(s, { log });
  }
  return fresh.length;
}

/** Keeps auto-share and the post queue running while any admin page is open. */
export function startSocialAutopilot(intervalMs = 15_000) {
  let busy = false;
  const tick = async () => {
    if (busy) return;
    busy = true;
    try {
      await autoShareNew();
      await processDue();
    } catch {
      /* try again next tick */
    } finally {
      busy = false;
    }
  };
  const t = window.setInterval(tick, intervalMs);
  const first = window.setTimeout(tick, 2500);
  return () => {
    window.clearInterval(t);
    window.clearTimeout(first);
    posting = new Set();
  };
}
