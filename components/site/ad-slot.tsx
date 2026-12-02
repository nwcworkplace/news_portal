"use client";

// Website ad slots, filled by the ad engine (lib/ads/engine). Each slot keeps
// its size so the page never jumps, counts an impression only when at least
// half of the ad is on screen, and is hidden for ad-free members.
import { useEffect, useRef, useState } from "react";
import { decide, readCounters, readFreq, track, type Decision } from "@/lib/ads/engine";
import { useCollection } from "@/lib/store/client";
import { useReader } from "@/lib/reader";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang, bn: string, en: string) => (lang === "bn" ? bn : en);
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

function useDecision(slot: string, lang: Lang, sensitive?: boolean, section?: string) {
  const placements = useCollection("ad-placements");
  const campaigns = useCollection("ad-campaigns");
  const creatives = useCollection("ad-creatives");
  const [d, setD] = useState<Decision | null>(null);
  const ready = placements.rows && campaigns.rows && creatives.rows;
  useEffect(() => {
    if (!ready || d) return;
    setD(decide({ slot, lang, device: window.innerWidth < 768 ? "mobile" : "desktop", sensitive, section }, { placements: placements.rows!, campaigns: campaigns.rows!, creatives: creatives.rows! }, readCounters(), readFreq()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);
  return d;
}

function Creative({ d, lang, big, tall, box }: { d: Decision; lang: Lang; big?: boolean; tall?: boolean; box?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const c = d.creative!;
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && e.intersectionRatio >= 0.5) {
        track("imp", d.campaign?.id, c.id);
        io.disconnect();
      }
    }, { threshold: [0.5] });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [d, c.id]);
  const url = String(c.url ?? "#");
  const href = url.startsWith("/") && lang === "en" ? `/en${url}` : url;
  return (
    <a
      ref={ref}
      href={href}
      target={url.startsWith("/") ? undefined : "_blank"}
      rel={url.startsWith("/") ? undefined : "sponsored noopener noreferrer"}
      onClick={() => track("clk", d.campaign?.id, c.id)}
      data-keep-colour
      className={cx("group flex h-full w-full overflow-hidden text-left text-white", tall || box ? "flex-col justify-between p-5" : "items-center justify-between gap-4 px-5", big && "px-8")}
      style={{ background: `linear-gradient(135deg, ${c.color ?? "#334155"}, #0f172a)` }}
    >
      <span className="min-w-0">
        <span className="block text-[0.6rem] uppercase tracking-wider opacity-70">{d.kind === "house" ? "True News" : L(lang, "বিজ্ঞাপন", "Ad")}</span>
        <span className={cx("block font-bn font-bold leading-snug", big ? "text-[1.6rem] sm:text-[2rem]" : tall ? "text-[1.5rem]" : box ? "text-[1.25rem]" : "text-[1.05rem] sm:text-[1.2rem]")}>{String(c.headline)}</span>
        {c.body ? <span className={cx("block font-bn opacity-85", big || tall ? "mt-2 text-base" : "mt-0.5 line-clamp-1 text-xs sm:text-sm")}>{String(c.body)}</span> : null}
      </span>
      <span className="shrink-0 self-start rounded-lg bg-white px-3 py-1.5 font-bn text-sm font-semibold text-slate-900 transition group-hover:scale-105 sm:self-center">{String(c.cta ?? L(lang, "বিস্তারিত", "Learn more"))}</span>
    </a>
  );
}

function Fill({ d, lang, size, format, big }: { d: Decision | null; lang: Lang; size: string; format: string; big?: boolean }) {
  if (d && (d.kind === "campaign" || d.kind === "house") && d.creative) return <Creative d={d} lang={lang} big={big} tall={format === "Half page"} box={format === "Box"} />;
  return <span className="font-mono text-xs text-slate-400">{d?.kind === "backfill" ? `${size} · Google Ad Manager` : size}</span>;
}

function useAdFree() {
  const { reader } = useReader();
  return !!reader && reader.plan !== "plan-free" && !!reader.plan;
}

export function AdBand({ lang, size = "728×90", h = "h-[90px]", className, slot = "category-top", sensitive, section }: { lang: Lang; size?: string; h?: string; className?: string; slot?: string; sensitive?: boolean; section?: string }) {
  const d = useDecision(slot, lang, sensitive, section);
  const adFree = useAdFree();
  if (adFree || d?.kind === "empty") return null;
  const format = String(d?.placement?.format ?? "Leaderboard");
  const filled = d && (d.kind === "campaign" || d.kind === "house");
  return (
    <div className={cx("mx-auto w-full py-4 text-center print:hidden", className)}>
      <span className="mb-1 block text-[0.7rem] text-slate-400">{L(lang, "বিজ্ঞাপন", "Advertisement")}</span>
      <div className={cx("mx-auto grid max-w-[728px] place-items-center overflow-hidden", filled ? "rounded" : "border border-dashed border-slate-300 bg-slate-50", h)}>
        <Fill d={d} lang={lang} size={size} format={format} big={format === "Billboard"} />
      </div>
    </div>
  );
}

export function SideAd({ lang, size = "300×250", h = "h-[250px]", slot = "category-sidebar", sensitive, section }: { lang: Lang; size?: string; h?: string; slot?: string; sensitive?: boolean; section?: string }) {
  const d = useDecision(slot, lang, sensitive, section);
  const adFree = useAdFree();
  if (adFree || d?.kind === "empty") return null;
  const format = String(d?.placement?.format ?? "Box");
  const filled = d && (d.kind === "campaign" || d.kind === "house");
  return (
    <div className="text-center print:hidden">
      <span className="mb-1 block text-[0.7rem] text-slate-400">{L(lang, "বিজ্ঞাপন", "Advertisement")}</span>
      <div className={cx("grid place-items-center overflow-hidden", filled ? "rounded" : "border border-dashed border-slate-300 bg-slate-50", h)}>
        <Fill d={d} lang={lang} size={size} format={format} />
      </div>
    </div>
  );
}
