"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang, bn: string, en: string) => (lang === "bn" ? bn : en);

/**
 * Click-to-load video facade. With a YouTube ID it loads the privacy-enhanced
 * player only after the tap (saves data and keeps third-party cookies off the page).
 * Without one (demo), it shows a simulated player.
 */
export function VideoPlayer({ lang, title, tone, minutes, youtubeId }: { lang: Lang; title: string; tone: [string, string]; minutes: number; youtubeId?: string }) {
  const [on, setOn] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const total = minutes * 60;
  useEffect(() => {
    if (!playing) return;
    const i = setInterval(() => setT((x) => (x + 1 >= total ? (setPlaying(false), total) : x + 1)), 1000);
    return () => clearInterval(i);
  }, [playing, total]);
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  if (on && youtubeId)
    return (
      <div className="aspect-video w-full overflow-hidden rounded bg-black">
        <iframe className="h-full w-full" src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      </div>
    );
  return (
    <div className="photo relative aspect-video w-full overflow-hidden rounded" style={{ background: `linear-gradient(135deg, ${tone[0]}, ${tone[1]})` }}>
      {!on ? (
        <button type="button" onClick={() => { setOn(true); setPlaying(true); }} className="absolute inset-0 grid place-items-center" aria-label={`${L(lang, "চালান", "Play")}: ${title}`}>
          <span className="grid h-20 w-20 place-items-center rounded-full bg-[#D40000] text-white shadow-xl transition hover:scale-105"><Play size={36} fill="currentColor" className="translate-x-0.5" /></span>
        </button>
      ) : (
        <div className="absolute inset-0 flex flex-col justify-end bg-black/30 p-3 text-white">
          <p className="mb-auto self-start rounded bg-black/50 px-2 py-1 text-xs">{L(lang, "ডেমো প্লেয়ার — অ্যাডমিনে ইউটিউব আইডি দিলে আসল ভিডিও চলবে", "Demo player — add a YouTube ID in the admin to play the real video")}</p>
          <div className="h-1.5 w-full rounded bg-white/30"><div className="h-1.5 rounded bg-[#D40000]" style={{ width: `${(t / total) * 100}%` }} /></div>
          <div className="mt-2 flex items-center gap-3 text-sm">
            <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? L(lang, "থামান", "Pause") : L(lang, "চালান", "Play")} className="grid h-9 w-9 place-items-center rounded-full bg-white/20 hover:bg-white/30">{playing ? <Pause size={16} /> : <Play size={16} />}</button>
            <span className="font-mono">{mm(t)} / {mm(total)}</span>
            <span className="ml-auto rounded bg-white/20 px-1.5 text-xs">CC</span>
          </div>
        </div>
      )}
    </div>
  );
}

/** Podcast / audio player with speed control (simulated in the demo). */
export function AudioPlayer({ lang, title, duration }: { lang: Lang; title: string; duration: string }) {
  const parts = duration.split(":").map(Number);
  const total = Number.isFinite(parts[0]) ? (parts[0] || 0) * 60 + (parts[1] || 0) : 600;
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [speed, setSpeed] = useState(1);
  useEffect(() => {
    if (!playing) return;
    const i = setInterval(() => setT((x) => Math.min(total, x + speed)), 1000);
    return () => clearInterval(i);
  }, [playing, speed, total]);
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  return (
    <div className="flex items-center gap-3 rounded border border-slate-200 p-3">
      <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={`${playing ? L(lang, "থামান", "Pause") : L(lang, "শুনুন", "Play")}: ${title}`} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#D40000] text-white">
        {playing ? <Pause size={18} /> : <Play size={18} className="translate-x-0.5" />}
      </button>
      <div className="min-w-0 flex-1">
        <input type="range" min={0} max={total} value={t} onChange={(e) => setT(Number(e.target.value))} aria-label={L(lang, "অবস্থান", "Position")} className="w-full accent-[#D40000]" />
        <div className="flex justify-between font-mono text-xs text-slate-500"><span>{mm(t)}</span><span>{mm(total)}</span></div>
      </div>
      <button type="button" onClick={() => setSpeed((s) => (s >= 2 ? 0.75 : s + 0.25))} className="shrink-0 rounded border border-slate-300 px-2 py-1 font-mono text-xs" aria-label={L(lang, "গতি", "Speed")}>{speed}×</button>
    </div>
  );
}
