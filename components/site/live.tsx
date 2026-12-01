"use client";

// Public widgets that read and write the same demo data the admin panel uses
// (lib/store). A comment posted here appears in Admin → Comments as Pending; a
// newsletter sign-up appears in Admin → Newsletter subscribers, and so on.
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCollection } from "@/lib/store/client";
import { useReader } from "@/lib/reader";
import type { Lang } from "@/lib/i18n";

const L = (lang: Lang, bn: string, en: string) => (lang === "bn" ? bn : en);
const bnNum = (lang: Lang, n: number | string) => (lang === "bn" ? String(n).replace(/\d/g, (x) => "০১২৩৪৫৬৭৮৯"[+x]) : String(n));
const base = (lang: Lang, p: string) => (lang === "bn" ? p : `/en${p === "/" ? "" : p}`);
const input = "w-full rounded border border-slate-300 bg-white px-3 py-2 text-[0.95rem]";

export function useFeature(flag: string) {
  const [on, setOn] = useState(true);
  useEffect(() => {
    try {
      const f = JSON.parse(localStorage.getItem("tn:settings") ?? "{}")?.features;
      if (f && f[flag] === false) setOn(false);
    } catch {
      /* ignore */
    }
  }, [flag]);
  return on;
}

/* ---------------- comments ---------------- */

const BAD = /(bit\.ly|free data|click here|http[s]?:\/\/\S+){1}/i;

export function Comments({ lang, articleId }: { lang: Lang; articleId: number }) {
  const enabled = useFeature("comments");
  const { rows, create } = useCollection("comments");
  const { reader, signedIn } = useReader();
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const [sent, setSent] = useState("");
  const key = `#${articleId}`;
  const approved = (rows ?? []).filter((r) => r.article === key && r.status === "Approved");
  const mine = (rows ?? []).filter((r) => r.article === key && r.status === "Pending" && r.author === (reader?.name || name || "anonymous"));
  if (!enabled) return null;
  return (
    <section aria-labelledby="cm-h" className="print:hidden">
      <h2 id="cm-h" className="mb-3 border-t-2 border-slate-900 pt-2.5 text-[1.3rem] font-bold text-[#D40000]">
        {L(lang, "মন্তব্য", "Comments")} ({bnNum(lang, approved.length)})
      </h2>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (text.trim().length < 3 || !agree) return;
          const flags = BAD.test(text) ? ["Spam"] : [];
          await create({ article: key, author: reader?.name || name || "anonymous", text: text.trim(), status: flags.length ? "Flagged" : "Pending", flags, likes: 0 });
          setText("");
          setSent(L(lang, "ধন্যবাদ! মডারেটর অনুমোদন করলে মন্তব্যটি প্রকাশিত হবে।", "Thank you. Your comment will appear after a moderator approves it."));
        }}
        className="grid gap-2 rounded border border-slate-200 bg-slate-50 p-4"
      >
        {!signedIn && (
          <>
            <label htmlFor="cm-name" className="text-sm font-semibold">{L(lang, "নাম", "Name")}</label>
            <input id="cm-name" className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder={L(lang, "আপনার নাম (ঐচ্ছিক)", "Your name (optional)")} />
          </>
        )}
        <label htmlFor="cm-text" className="text-sm font-semibold">{L(lang, "আপনার মন্তব্য", "Your comment")}</label>
        <textarea id="cm-text" required minLength={3} maxLength={1500} rows={3} className={input} value={text} onChange={(e) => setText(e.target.value)} />
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1" required />
          <span>{L(lang, "আমি মন্তব্য নীতি মেনে চলব। ব্যক্তিগত আক্রমণ, ঘৃণা ও ভুয়া তথ্য প্রকাশ করা হবে না।", "I agree to the comment policy. Personal attacks, hate and false information will not be published.")}</span>
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button className="rounded bg-[#D40000] px-4 py-2 font-semibold text-white hover:bg-[#B00000]">{L(lang, "মন্তব্য পাঠান", "Post comment")}</button>
          {sent && <span role="status" className="text-sm text-green-700">{sent}</span>}
        </div>
      </form>
      <ul className="mt-4 divide-y divide-slate-200">
        {[...mine, ...approved].map((c) => (
          <li key={c.id} className="py-3">
            <p className="text-sm font-semibold">{String(c.author)} {c.status === "Pending" && <span className="ml-1 rounded bg-amber-100 px-1.5 text-xs font-medium text-amber-900">{L(lang, "অনুমোদনের অপেক্ষায়", "Awaiting approval")}</span>}</p>
            <p className="mt-1 text-[0.97rem]">{String(c.text)}</p>
            <p className="mt-1 text-xs text-slate-500">👍 {bnNum(lang, Number(c.likes ?? 0))}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- newsletter ---------------- */

export function NewsletterBox({ lang, source = "Homepage form", dark }: { lang: Lang; source?: string; dark?: boolean }) {
  const { create } = useCollection("subscribers");
  const [email, setEmail] = useState("");
  const [lists, setLists] = useState<string[]>([lang === "bn" ? "Morning (BN)" : "Morning (EN)"]);
  const [done, setDone] = useState(false);
  const opts = lang === "bn" ? [["Morning (BN)", "সকালের সারসংক্ষেপ"], ["Breaking", "ব্রেকিং"], ["Weekly", "সাপ্তাহিক"]] : [["Morning (EN)", "Morning briefing"], ["Breaking", "Breaking"], ["Weekly", "Weekly"]];
  return (
    <section className={`rounded p-4 ${dark ? "bg-slate-900 text-white" : "border border-slate-200 bg-white"}`}>
      <h3 className="text-[1.05rem] font-bold">✉️ {L(lang, "নিউজলেটার", "Newsletter")}</h3>
      <p className={`mt-1 text-sm ${dark ? "text-white/75" : "text-slate-600"}`}>{L(lang, "প্রতিদিন সকালে গুরুত্বপূর্ণ খবরের সারসংক্ষেপ ইমেইলে পান।", "Get the day's key stories by email every morning.")}</p>
      {done ? (
        <p role="status" className="mt-3 rounded bg-green-50 p-2 text-sm text-green-800">{L(lang, "নিশ্চিত করতে আপনার ইমেইল দেখুন (ডাবল অপট-ইন)।", "Check your inbox to confirm (double opt-in).")}</p>
      ) : (
        <form
          className="mt-3 grid gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            await create({ email, lists, confirmed: false, source, status: "Subscribed" });
            setDone(true);
          }}
        >
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
            {opts.map(([v, l]) => (
              <label key={v} className="flex items-center gap-1.5">
                <input type="checkbox" checked={lists.includes(v)} onChange={(e) => setLists((x) => (e.target.checked ? [...x, v] : x.filter((y) => y !== v)))} />
                {l}
              </label>
            ))}
          </div>
          <label htmlFor={`nl-${source}`} className="sr-only">Email</label>
          <div className="flex gap-2">
            <input id={`nl-${source}`} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={`${input} text-slate-900`} />
            <button className="shrink-0 rounded bg-[#D40000] px-3 font-semibold text-white">{L(lang, "সাবস্ক্রাইব", "Subscribe")}</button>
          </div>
        </form>
      )}
    </section>
  );
}

/* ---------------- poll ---------------- */

export function PollBox({ lang }: { lang: Lang }) {
  const { rows, update } = useCollection("polls");
  const poll = (rows ?? []).find((r) => r.status === "Live");
  const [voted, setVoted] = useState<string | null>(null);
  const id = poll?.id;
  useEffect(() => {
    if (!id) return;
    try {
      setVoted(localStorage.getItem(`tn:poll:${id}`));
    } catch {
      /* ignore */
    }
  }, [id]);
  const options = (poll?.options as string[]) ?? [];
  const total = Number(poll?.votes ?? 0);
  // Split of the stored total, for display in the demo (the API stores per-option counts).
  const split = useMemo(() => options.map((_, i) => [0.58, 0.3, 0.12, 0.1][i] ?? 0.05), [options]);
  if (!poll) return null;
  return (
    <section className="rounded border border-slate-200 p-4">
      <h3 className="text-[1.05rem] font-bold text-[#D40000]">🗳️ {L(lang, "অনলাইন জরিপ", "Reader poll")}</h3>
      <p className="mt-2 font-semibold">{String(poll.question)}</p>
      <div className="mt-3 grid gap-2">
        {options.map((o, i) =>
          voted ? (
            <div key={o} className="text-sm">
              <div className="flex justify-between"><span>{o}{voted === o && " ✓"}</span><span>{bnNum(lang, Math.round(split[i] * 100))}%</span></div>
              <div className="mt-1 h-2 rounded bg-slate-100"><div className="h-2 rounded bg-[#D40000]" style={{ width: `${split[i] * 100}%` }} /></div>
            </div>
          ) : (
            <button
              key={o}
              type="button"
              onClick={async () => {
                setVoted(o);
                try {
                  localStorage.setItem(`tn:poll:${poll.id}`, o);
                } catch {
                  /* ignore */
                }
                await update(poll.id, { votes: total + 1 });
              }}
              className="rounded border border-slate-300 px-3 py-2 text-left text-sm hover:border-[#D40000]"
            >
              {o}
            </button>
          ),
        )}
      </div>
      <p className="mt-2 text-xs text-slate-500">{L(lang, "মোট ভোট", "Total votes")}: {bnNum(lang, total)}</p>
    </section>
  );
}

/** Generic "send to the newsroom" form that writes into any collection. */
export function useSubmit(resource: string) {
  const { create } = useCollection(resource);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  return {
    state,
    async submit(data: Record<string, unknown>) {
      setState("sending");
      const rec = await create(data);
      setState("done");
      return rec;
    },
    reset: () => setState("idle"),
  };
}

export function SignInPrompt({ lang }: { lang: Lang }) {
  return (
    <p className="rounded border border-slate-200 bg-slate-50 p-3 text-sm">
      {L(lang, "এই সুবিধা পেতে", "To use this,")} <Link href={base(lang, "/account")} className="font-semibold text-[#B00000] underline">{L(lang, "লগইন করুন", "log in")}</Link>.
    </p>
  );
}

/* ---------------- live data boxes ---------------- */

export function MarketBox({ lang }: { lang: Lang }) {
  const { rows } = useCollection("market-rates");
  return (
    <section className="rounded border border-slate-200 p-4">
      <h3 className="mb-2 flex items-center justify-between text-[1.05rem] font-bold text-[#D40000]">💱 {L(lang, "বাজারদর", "Markets")}<Link href={base(lang, "/markets")} className="text-xs font-semibold text-slate-500 hover:text-[#B00000]">{L(lang, "সব", "All")} ›</Link></h3>
      <table className="w-full text-sm">
        <tbody>
          {(rows ?? []).slice(0, 6).map((r) => {
            const ch = Number(r.change ?? 0);
            return (
              <tr key={r.id} className="border-b border-slate-100 last:border-0">
                <td className="py-1.5">{String(r.item)}</td>
                <td className="py-1.5 text-right font-semibold">{bnNum(lang, Number(r.value).toLocaleString("en-IN"))}</td>
                <td className={`py-1.5 pl-2 text-right text-xs ${ch >= 0 ? "text-green-700" : "text-red-700"}`}>{ch >= 0 ? "▲" : "▼"} {bnNum(lang, Math.abs(ch))}%</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-2 text-[0.7rem] text-slate-500">{L(lang, "সূত্র: বাংলাদেশ ব্যাংক, বাজুস (নমুনা)", "Sources: Bangladesh Bank, BAJUS (sample)")}</p>
    </section>
  );
}

export function ScoreBox({ lang }: { lang: Lang }) {
  const { rows } = useCollection("matches");
  return (
    <section className="rounded border border-slate-200 p-4">
      <h3 className="mb-2 flex items-center justify-between text-[1.05rem] font-bold text-[#D40000]">🏏 {L(lang, "লাইভ স্কোর", "Live scores")}<Link href={base(lang, "/sports")} className="text-xs font-semibold text-slate-500 hover:text-[#B00000]">{L(lang, "সব", "All")} ›</Link></h3>
      <ul className="divide-y divide-slate-100 text-sm">
        {(rows ?? []).slice(0, 4).map((m) => (
          <li key={m.id} className="py-2">
            <p className="flex items-center gap-2 text-xs text-slate-500">
              {m.status === "Live" && <span className="rounded bg-[#D40000] px-1.5 font-bold text-white">LIVE</span>}
              {String(m.competition)}
            </p>
            <p className="font-semibold">{String(m.title)}</p>
            <p className="text-slate-700">{String(m.score || L(lang, "শুরু হয়নি", "Not started"))}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
