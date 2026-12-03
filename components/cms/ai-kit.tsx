"use client";

// Shared AI building blocks for the admin: settings hook, result meta line,
// media previews and the helper that saves an AI story into Articles.
import { useEffect, useState } from "react";
import { DEFAULT_AI_SETTINGS, loadAiSettings, saveAiSettings, type AiSettings } from "@/lib/ai/config";
import type { AiMeta } from "@/lib/ai/client";
import { useFileUrl } from "@/lib/blobstore";
import { data } from "@/lib/store/client";
import { getSession } from "@/lib/store/session";
import { Icon } from "./icons";
import { Pill, usd } from "./ui";

export function useAiSettings(): [AiSettings, (s: AiSettings) => void] {
  const [s, setS] = useState<AiSettings>(DEFAULT_AI_SETTINGS);
  useEffect(() => setS(loadAiSettings()), []);
  return [s, (n: AiSettings) => { saveAiSettings(n); setS(n); }];
}

export function MetaLine({ meta }: { meta?: AiMeta | null }) {
  if (!meta) return null;
  return (
    <p className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
      <Pill tone={meta.demo ? "warn" : "ai"}><Icon name={meta.demo ? "Info" : "Sparkles"} size={12} />{meta.demo ? "Demo output" : meta.provider}</Pill>
      {!meta.demo && <span>{meta.model}</span>}
      {!meta.demo && meta.tokensIn > 0 && <span>{meta.tokensIn.toLocaleString()} in · {meta.tokensOut.toLocaleString()} out</span>}
      {!meta.demo && <span>≈ {usd(meta.cost)}</span>}
      {meta.ms > 0 && <span>{(meta.ms / 1000).toFixed(1)} s</span>}
      {meta.note && <span className="text-amber-700">{meta.note}</span>}
    </p>
  );
}

export function StoredImage({ refId, alt, className }: { refId?: string | null; alt: string; className?: string }) {
  const url = useFileUrl(refId);
  if (!url) return <div className={`grid place-items-center rounded-xl bg-slate-100 text-xs text-slate-400 ${className ?? ""}`}>No image</div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} className={`rounded-xl object-cover ${className ?? ""}`} />;
}

export function StoredVideo({ refId, className }: { refId?: string | null; className?: string }) {
  const url = useFileUrl(refId);
  if (!url) return null;
  return <video src={url} controls playsInline className={`w-full rounded-xl bg-black ${className ?? ""}`} />;
}

export function StoredAudio({ refId }: { refId?: string | null }) {
  const url = useFileUrl(refId);
  if (!url) return null;
  return <audio controls src={url} className="w-full" />;
}

export type StoryDraft = {
  title: string; kicker?: string; summary?: string; body: string[]; edition: "bn" | "en"; section: string; tags?: string[]; district?: string;
  seoTitle?: string; metaDescription?: string; slug?: string; imageRef?: string; imageAlt?: string; imageCredit?: string; audioRef?: string; sources?: string; flags?: string[];
  status?: string; origin?: string; counterpart?: string;
  /** Where the post came from: Staff, AI Writer, Autopilot, Reporter inbox, Pull news, Translation. */
  via?: string;
};

/** Saves a story into Articles (the editor, queue and public site all read from there). */
export async function saveStory(d: StoryDraft) {
  const s = getSession();
  return data.create("articles", {
    title: d.title, edition: d.edition, section: d.section || "national", type: "news", author: `${s.name}${d.origin === "ai" ? " (AI-assisted)" : ""}`, district: d.district ?? "",
    status: d.status ?? "Draft", priority: "Normal", flags: d.flags ?? [], publishAt: d.status === "Published" ? new Date().toISOString().slice(0, 16) : "",
    kicker: d.kicker ?? "", summary: d.summary ?? "", body: d.body.join("\n\n"), tags: d.tags ?? [], seoTitle: d.seoTitle ?? "", metaDescription: d.metaDescription ?? "", slug: d.slug ?? "",
    imageRef: d.imageRef ?? "", imageAlt: d.imageAlt ?? "", imageCredit: d.imageCredit ?? "", audioRef: d.audioRef ?? "", videoRef: "", sources: d.sources ?? "", aiAssisted: d.origin === "ai", origin: d.origin ?? "newsroom", via: d.via ?? (d.origin === "reporter" ? "Reporter inbox" : d.origin === "ai" ? "AI Writer" : "Staff"), views: 0, counterpart: d.counterpart ?? "",
  });
}

/** Hands text to another studio page (e.g. writer → video studio). */
export function handoff(key: string, value: unknown) {
  try {
    sessionStorage.setItem(`tn:handoff:${key}`, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}
export function takeHandoff<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(`tn:handoff:${key}`);
    sessionStorage.removeItem(`tn:handoff:${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
