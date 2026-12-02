"use client";

// Reader account, membership, checkout, donations, jobs, classifieds, directory
// and events. Everything reads and writes the shared demo store (lib/store), so
// what a reader does here shows up in the admin panel straight away.
import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import QRCode from "qrcode";
import { useCollection } from "@/lib/store/client";
import { useReader, type Reader, emptyReader } from "@/lib/reader";
import type { Lang } from "@/lib/i18n";
import { useFeature } from "./live";

export const L = (lang: Lang, bn: string, en: string) => (lang === "bn" ? bn : en);
export const bnNum = (lang: Lang, n: number | string) => (lang === "bn" ? String(n).replace(/\d/g, (x) => "০১২৩৪৫৬৭৮৯"[+x]) : String(n));
export const base = (lang: Lang, p: string) => (lang === "bn" ? p : `/en${p === "/" ? "" : p}`);
export const inp = "w-full rounded border border-slate-300 bg-white px-3 py-2 text-[0.95rem] focus:border-[#D40000] focus:outline-none";
export const btnRed = "rounded bg-[#D40000] px-4 py-2 font-semibold text-white hover:bg-[#B00000] disabled:opacity-50";
export const btnLine = "rounded border border-slate-300 px-4 py-2 font-semibold hover:border-slate-900";
const today = () => new Date().toISOString().slice(0, 10);
const plusDays = (d: number) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);

export function Title({ lang, title, intro, children }: { lang: Lang; title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 border-b border-slate-200 pb-4">
      <h1 className={`text-[2rem] font-bold text-[#D40000] ${lang === "bn" ? "font-bn" : ""}`}>{title}</h1>
      {intro && <p className="mt-1 max-w-3xl text-slate-600">{intro}</p>}
      {children}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-semibold">{label}</span>
      {children}
      {hint && <span className="text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function Off({ lang, what }: { lang: Lang; what: string }) {
  return <p className="rounded border border-dashed border-slate-300 p-6 text-slate-600">{L(lang, `${what} এখন বন্ধ আছে (অ্যাডমিন → সেটিংস → ফিচার)।`, `${what} is switched off (Admin → Settings → Features).`)}</p>;
}

/* ================= account ================= */

type Story = { id: number; title: string; href: string };

export function AccountPage({ lang, stories, districts, sections }: { lang: Lang; stories: Story[]; districts: { slug: string; name: string }[]; sections: { slug: string; name: string }[] }) {
  const { reader, ready, save, patch, toggle, signedIn } = useReader();
  const readers = useCollection("readers");
  const [tab, setTab] = useState("profile");
  if (!ready) return <p className="py-10 text-slate-500">…</p>;
  if (!signedIn) return <SignIn lang={lang} districts={districts} onDone={async (r) => { save(r); await readers.create({ name: r.name, email: r.email, phone: r.phone, district: r.district, joined: today(), verified: true, language: lang, follows: [], status: "Active" }); }} />;
  const r = reader as Reader;
  const byId = (id: number) => stories.find((s) => s.id === id);
  const tabs: [string, string][] = [["profile", L(lang, "প্রোফাইল", "Profile")], ["saved", L(lang, "সংরক্ষিত", "Saved")], ["history", L(lang, "পড়ার ইতিহাস", "History")], ["follows", L(lang, "অনুসরণ", "Following")], ["alerts", L(lang, "নিউজলেটার ও নোটিফিকেশন", "Newsletters & alerts")], ["privacy", L(lang, "গোপনীয়তা", "Privacy")]];
  const label = (f: string) => {
    const [k, v] = f.split(":");
    return k === "section" ? sections.find((s) => s.slug === v)?.name ?? v : k === "district" ? districts.find((d) => d.slug === v)?.name ?? v : v;
  };
  return (
    <div className="grid gap-6 md:grid-cols-[14rem_1fr]">
      <nav className="grid content-start gap-1" aria-label={L(lang, "অ্যাকাউন্ট", "Account")}>
        <div className="mb-3 flex items-center gap-3 rounded bg-slate-50 p-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[#D40000] text-lg font-bold text-white">{(r.name || "?").slice(0, 1)}</span>
          <div className="min-w-0 text-sm"><p className="truncate font-semibold">{r.name}</p><p className="truncate text-slate-500">{r.email || r.phone}</p></div>
        </div>
        {tabs.map(([k, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={`rounded px-3 py-2 text-left text-[0.95rem] ${tab === k ? "bg-[#FCEBEB] font-semibold text-[#B00000]" : "hover:bg-slate-50"}`}>{l}</button>)}
        <button type="button" onClick={() => save(null)} className="mt-2 rounded px-3 py-2 text-left text-sm text-slate-500 hover:bg-slate-50">↩ {L(lang, "লগআউট", "Log out")}</button>
      </nav>
      <section className="min-w-0">
        {tab === "profile" && (
          <form className="grid max-w-lg gap-3" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); patch({ name: String(f.get("name")), email: String(f.get("email")), phone: String(f.get("phone")), district: String(f.get("district")) }); }}>
            <h2 className="text-xl font-bold">{L(lang, "প্রোফাইল", "Profile")}</h2>
            <Field label={L(lang, "নাম", "Name")}><input name="name" defaultValue={r.name} className={inp} required /></Field>
            <Field label={L(lang, "ইমেইল", "Email")}><input name="email" type="email" defaultValue={r.email} className={inp} /></Field>
            <Field label={L(lang, "মোবাইল", "Mobile")}><input name="phone" defaultValue={r.phone} className={inp} inputMode="tel" /></Field>
            <Field label={L(lang, "জেলা", "District")}><select name="district" defaultValue={r.district} className={inp}><option value="">—</option>{districts.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}</select></Field>
            <button className={`${btnRed} justify-self-start`}>{L(lang, "সংরক্ষণ", "Save")}</button>
          </form>
        )}
        {(tab === "saved" || tab === "history") && (
          <div>
            <h2 className="mb-3 text-xl font-bold">{tab === "saved" ? L(lang, "সংরক্ষিত খবর", "Saved stories") : L(lang, "পড়ার ইতিহাস", "Reading history")}</h2>
            {(tab === "saved" ? r.bookmarks : r.history).length === 0 ? (
              <p className="text-slate-500">{tab === "saved" ? L(lang, "খবরের পাতায় ‘সংরক্ষণ’ চাপলে এখানে দেখা যাবে।", "Tap ‘Save’ on any story to keep it here.") : L(lang, "এখনো কিছু পড়েননি।", "Nothing read yet.")}</p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {(tab === "saved" ? r.bookmarks : r.history).map((id) => {
                  const s = byId(id);
                  return s ? (
                    <li key={id} className="flex items-center justify-between gap-3 py-3">
                      <Link href={s.href} className="font-semibold hover:text-[#B00000]">{s.title}</Link>
                      {tab === "saved" && <button type="button" onClick={() => toggle("bookmarks", id)} className="shrink-0 text-sm text-slate-500 hover:text-[#B00000]">{L(lang, "সরান", "Remove")}</button>}
                    </li>
                  ) : null;
                })}
              </ul>
            )}
            {tab === "history" && r.history.length > 0 && <button type="button" onClick={() => patch({ history: [] })} className={`${btnLine} mt-4 text-sm`}>{L(lang, "ইতিহাস মুছুন", "Clear history")}</button>}
          </div>
        )}
        {tab === "follows" && (
          <div>
            <h2 className="mb-3 text-xl font-bold">{L(lang, "যা অনুসরণ করছেন", "Following")}</h2>
            <div className="flex flex-wrap gap-2">
              {r.follows.length === 0 && <p className="text-slate-500">{L(lang, "কিছুই অনুসরণ করছেন না।", "You don't follow anything yet.")}</p>}
              {r.follows.map((f) => <button key={f} type="button" onClick={() => toggle("follows", f)} className="rounded-full bg-[#D40000] px-3 py-1 text-sm font-semibold text-white">{label(f)} ✕</button>)}
            </div>
            <h3 className="mb-2 mt-6 font-bold">{L(lang, "বিভাগ", "Sections")}</h3>
            <div className="flex flex-wrap gap-2">{sections.filter((s) => !r.follows.includes(`section:${s.slug}`)).map((s) => <button key={s.slug} type="button" onClick={() => toggle("follows", `section:${s.slug}`)} className="rounded-full border border-slate-300 px-3 py-1 text-sm hover:border-slate-900">＋ {s.name}</button>)}</div>
            <h3 className="mb-2 mt-6 font-bold">{L(lang, "জেলা", "Districts")}</h3>
            <select className={`${inp} max-w-xs`} value="" onChange={(e) => e.target.value && toggle("follows", `district:${e.target.value}`)}><option value="">{L(lang, "জেলা যোগ করুন…", "Add a district…")}</option>{districts.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}</select>
          </div>
        )}
        {tab === "alerts" && <Alerts lang={lang} r={r} toggle={toggle} patch={patch} />}
        {tab === "privacy" && (
          <div className="max-w-lg">
            <h2 className="mb-3 text-xl font-bold">{L(lang, "গোপনীয়তা ও তথ্য", "Privacy and your data")}</h2>
            <p className="text-sm text-slate-600">{L(lang, "আপনার তথ্য ডাউনলোড বা অ্যাকাউন্ট মুছে ফেলার অনুরোধ করতে পারেন।", "You can download your data or ask us to delete your account.")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={btnLine} onClick={() => { const blob = new Blob([JSON.stringify(r, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "truenews-my-data.json"; a.click(); }}>⬇ {L(lang, "তথ্য ডাউনলোড", "Download my data")}</button>
              <button type="button" className="rounded border border-red-300 px-4 py-2 font-semibold text-red-700 hover:bg-red-50" onClick={async () => { const rec = (readers.rows ?? []).find((x) => x.email === r.email && r.email); if (rec) await readers.update(rec.id, { status: "Deletion requested" }); save(null); }}>{L(lang, "অ্যাকাউন্ট মুছুন", "Delete account")}</button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function Alerts({ lang, r, toggle, patch }: { lang: Lang; r: Reader; toggle: (f: "newsletters", v: string) => void; patch: (p: Partial<Reader>) => void }) {
  const [perm, setPerm] = useState<string>("default");
  useEffect(() => setPerm(typeof Notification !== "undefined" ? Notification.permission : "unsupported"), []);
  const lists = [["Morning (BN)", L(lang, "সকালের সারসংক্ষেপ (বাংলা)", "Morning briefing (Bangla)")], ["Morning (EN)", L(lang, "সকালের সারসংক্ষেপ (ইংরেজি)", "Morning briefing (English)")], ["Breaking", L(lang, "ব্রেকিং নিউজ", "Breaking news")], ["Weekly", L(lang, "সাপ্তাহিক বাছাই", "Weekly picks")]];
  return (
    <div className="max-w-lg">
      <h2 className="mb-3 text-xl font-bold">{L(lang, "নিউজলেটার", "Newsletters")}</h2>
      <div className="grid gap-2">{lists.map(([v, l]) => <label key={v} className="flex items-center gap-2"><input type="checkbox" checked={r.newsletters.includes(v)} onChange={() => toggle("newsletters", v)} />{l}</label>)}</div>
      <h2 className="mb-2 mt-6 text-xl font-bold">{L(lang, "ব্রাউজার নোটিফিকেশন", "Browser notifications")}</h2>
      <p className="text-sm text-slate-600">{L(lang, "ব্রেকিং ও অনুসরণ করা জেলার খবর (দিনে সর্বোচ্চ ৪টি)।", "Breaking news and your followed districts (at most 4 a day).")}</p>
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          className={r.push ? btnLine : btnRed}
          onClick={async () => {
            if (r.push) return patch({ push: false });
            if (typeof Notification === "undefined") return setPerm("unsupported");
            const p = await Notification.requestPermission();
            setPerm(p);
            if (p === "granted") {
              patch({ push: true });
              new Notification("True News", { body: L(lang, "নোটিফিকেশন চালু হয়েছে (ডেমো)।", "Notifications are on (demo).") });
            }
          }}
        >
          {r.push ? L(lang, "বন্ধ করুন", "Turn off") : L(lang, "চালু করুন", "Turn on")}
        </button>
        <span className="text-sm text-slate-500">{perm === "denied" ? L(lang, "ব্রাউজারে অনুমতি বন্ধ আছে।", "Blocked in browser settings.") : perm === "unsupported" ? L(lang, "এই ব্রাউজারে সমর্থিত নয়।", "Not supported in this browser.") : r.push ? "✓" : ""}</span>
      </div>
    </div>
  );
}

function SignIn({ lang, districts, onDone }: { lang: Lang; districts: { slug: string; name: string }[]; onDone: (r: Reader) => void }) {
  const [mode, setMode] = useState<"phone" | "email">("phone");
  const [step, setStep] = useState<"id" | "code" | "profile">("id");
  const [id, setId] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("");
  return (
    <div className="mx-auto max-w-md rounded border border-slate-200 p-6 shadow-sm">
      <h2 className="text-xl font-bold">{L(lang, "লগইন / নিবন্ধন", "Log in / Sign up")}</h2>
      <p className="mt-1 text-sm text-slate-600">{L(lang, "খবর সংরক্ষণ, জেলা অনুসরণ, মন্তব্য ও নোটিফিকেশনের জন্য।", "Save stories, follow districts, comment and get alerts.")}</p>
      {step === "id" && (
        <>
          <div className="mt-4 grid grid-cols-2 rounded border border-slate-200 p-1 text-sm">
            {(["phone", "email"] as const).map((m) => <button key={m} type="button" onClick={() => setMode(m)} className={`rounded py-1.5 font-semibold ${mode === m ? "bg-[#D40000] text-white" : ""}`}>{m === "phone" ? L(lang, "মোবাইল (ওটিপি)", "Mobile (OTP)") : L(lang, "ইমেইল", "Email")}</button>)}
          </div>
          <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); const ok = mode === "phone" ? /^01[3-9]\d{8}$/.test(id.replace(/[-\s]/g, "")) : /\S+@\S+\.\S+/.test(id); if (!ok) return setErr(mode === "phone" ? L(lang, "সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (01XXXXXXXXX)।", "Enter a valid 11-digit mobile number (01XXXXXXXXX).") : L(lang, "সঠিক ইমেইল দিন।", "Enter a valid email.")); setErr(""); setStep("code"); }}>
            <Field label={mode === "phone" ? L(lang, "মোবাইল নম্বর", "Mobile number") : L(lang, "ইমেইল", "Email")}><input value={id} onChange={(e) => setId(e.target.value)} className={inp} inputMode={mode === "phone" ? "tel" : "email"} placeholder={mode === "phone" ? "01XXXXXXXXX" : "you@example.com"} autoComplete={mode === "phone" ? "tel" : "email"} /></Field>
            {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
            <button className={btnRed}>{L(lang, "কোড পাঠান", "Send code")}</button>
          </form>
          <div className="my-4 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />{L(lang, "অথবা", "or")}<span className="h-px flex-1 bg-slate-200" /></div>
          <button type="button" onClick={() => { setMode("email"); setId("reader@gmail.com"); setStep("profile"); }} className={`${btnLine} w-full`}>G {L(lang, "গুগল দিয়ে চালিয়ে যান", "Continue with Google")}</button>
        </>
      )}
      {step === "code" && (
        <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); if (code !== "123456") return setErr(L(lang, "কোড মেলেনি। ডেমো কোড: 123456", "Wrong code. Demo code: 123456")); setErr(""); setStep("profile"); }}>
          <p className="rounded bg-amber-50 p-2 text-sm text-amber-900">{L(lang, `${id} নম্বরে কোড পাঠানো হয়েছে। ডেমো কোড: 123456`, `We sent a code to ${id}. Demo code: 123456`)}</p>
          <Field label={L(lang, "৬ সংখ্যার কোড", "6-digit code")}><input value={code} onChange={(e) => setCode(e.target.value)} className={`${inp} tracking-[0.4em]`} inputMode="numeric" maxLength={6} autoComplete="one-time-code" /></Field>
          {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
          <button className={btnRed}>{L(lang, "যাচাই করুন", "Verify")}</button>
          <button type="button" onClick={() => setStep("id")} className="text-sm text-slate-500">← {L(lang, "নম্বর বদলান", "Change number")}</button>
        </form>
      )}
      {step === "profile" && (
        <form className="mt-4 grid gap-3" onSubmit={(e) => { e.preventDefault(); onDone({ ...emptyReader, name, district, email: mode === "email" ? id : "", phone: mode === "phone" ? id : "", follows: district ? [`district:${district}`] : [] }); }}>
          <Field label={L(lang, "আপনার নাম", "Your name")}><input value={name} onChange={(e) => setName(e.target.value)} className={inp} required /></Field>
          <Field label={L(lang, "আপনার জেলা (খবর ব্যক্তিগতকরণে)", "Your district (to personalise news)")}><select value={district} onChange={(e) => setDistrict(e.target.value)} className={inp}><option value="">—</option>{districts.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}</select></Field>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" required className="mt-1" />{L(lang, "আমি ব্যবহারের শর্ত ও গোপনীয়তা নীতি মেনে নিচ্ছি।", "I accept the terms of use and privacy policy.")}</label>
          <button className={btnRed}>{L(lang, "শুরু করুন", "Get started")}</button>
        </form>
      )}
    </div>
  );
}

/* ================= jobs ================= */

export function JobsPage({ lang }: { lang: Lang }) {
  const on = useFeature("jobs");
  const jobs = useCollection("jobs");
  const apps = useCollection("job-applications");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [applied, setApplied] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);
  const [posted, setPosted] = useState(false);
  const list = useMemo(() => (jobs.rows ?? []).filter((j) => j.status === "Published" && (!cat || j.category === cat) && `${j.title} ${j.employer} ${j.location}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => Number(!!b.featured) - Number(!!a.featured)), [jobs.rows, q, cat]);
  if (!on) return <Off lang={lang} what={L(lang, "চাকরি", "Jobs")} />;
  const cats = ["Journalism", "IT", "Banking", "Education", "Health", "Sales", "Government", "NGO"];
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0">
        <div className="mb-4 flex flex-wrap gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L(lang, "পদ, প্রতিষ্ঠান বা জেলা", "Role, employer or place")} className={`${inp} min-w-0 flex-1`} aria-label={L(lang, "খুঁজুন", "Search")} />
          <select value={cat} onChange={(e) => setCat(e.target.value)} className={`${inp} w-auto`} aria-label={L(lang, "ধরন", "Category")}><option value="">{L(lang, "সব ধরন", "All categories")}</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        <p className="mb-2 text-sm text-slate-500">{bnNum(lang, list.length)} {L(lang, "টি চাকরি", "jobs")}</p>
        <ul className="grid gap-3">
          {list.map((j) => (
            <li key={j.id} className={`rounded border p-4 ${j.featured ? "border-[#D40000]/40 bg-[#FCEBEB]/40" : "border-slate-200"}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-bold">{String(j.title)} {j.featured ? <span className="ml-1 rounded bg-[#D40000] px-1.5 text-xs text-white">{L(lang, "ফিচারড", "Featured")}</span> : null}</h2>
                  <p className="text-sm text-slate-600">{String(j.employer)} · 📍 {String(j.location)} · {String(j.kind)} · {String(j.category)}</p>
                  <p className="text-sm">💰 {String(j.salary || "—")} · ⏳ {L(lang, "শেষ তারিখ", "Deadline")}: {bnNum(lang, String(j.deadline))}</p>
                </div>
                <button type="button" onClick={() => setOpen(open === j.id ? null : j.id)} className={btnLine}>{open === j.id ? L(lang, "বন্ধ", "Close") : L(lang, "আবেদন", "Apply")}</button>
              </div>
              {open === j.id && (
                applied === j.id ? <p className="mt-3 rounded bg-green-50 p-3 text-sm text-green-800">✓ {L(lang, "আবেদন জমা হয়েছে। নিয়োগকর্তা আপনার সঙ্গে যোগাযোগ করবেন।", "Application sent. The employer will contact you.")}</p> : (
                  <form className="mt-3 grid gap-2 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); await apps.create({ job: j.id, applicant: f.get("name"), email: f.get("email"), phone: f.get("phone"), cv: f.get("cv"), status: "New", applied: new Date().toISOString().slice(0, 16) }); await jobs.update(j.id, { applications: Number(j.applications ?? 0) + 1 }); setApplied(j.id); }}>
                    {j.description ? <p className="text-sm text-slate-700 sm:col-span-2">{String(j.description)}</p> : null}
                    <Field label={L(lang, "নাম", "Name")}><input name="name" required className={inp} /></Field>
                    <Field label={L(lang, "ইমেইল", "Email")}><input name="email" type="email" required className={inp} /></Field>
                    <Field label={L(lang, "মোবাইল", "Mobile")}><input name="phone" className={inp} /></Field>
                    <Field label={L(lang, "সিভির লিংক", "CV link")}><input name="cv" type="url" className={inp} placeholder="https://" /></Field>
                    <button className={`${btnRed} sm:col-span-2`}>{L(lang, "আবেদন পাঠান", "Send application")}</button>
                  </form>
                )
              )}
            </li>
          ))}
        </ul>
      </div>
      <aside className="h-fit rounded border border-slate-200 p-4">
        <h2 className="font-bold">💼 {L(lang, "চাকরির বিজ্ঞাপন দিন", "Post a job")}</h2>
        <p className="mt-1 text-sm text-slate-600">{L(lang, "৳৩,০০০ থেকে। প্রকাশের আগে যাচাই করা হয়।", "From ৳3,000. Reviewed before publishing.")}</p>
        {posted ? <p className="mt-3 rounded bg-green-50 p-2 text-sm text-green-800">✓ {L(lang, "জমা হয়েছে; অনুমোদনের পর প্রকাশিত হবে।", "Submitted; it will go live after review.")}</p> : posting ? (
          <form className="mt-3 grid gap-2" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); await jobs.create({ title: f.get("title"), employer: f.get("employer"), location: f.get("location"), category: f.get("category"), kind: "Full-time", salary: f.get("salary"), deadline: f.get("deadline"), featured: false, status: "Pending review", applications: 0, description: f.get("description") }); setPosted(true); }}>
            <input name="title" required placeholder={L(lang, "পদের নাম", "Job title")} className={inp} />
            <input name="employer" required placeholder={L(lang, "প্রতিষ্ঠান", "Employer")} className={inp} />
            <input name="location" required placeholder={L(lang, "কর্মস্থল", "Location")} className={inp} />
            <select name="category" className={inp}>{cats.map((c) => <option key={c}>{c}</option>)}</select>
            <input name="salary" placeholder={L(lang, "বেতন", "Salary")} className={inp} />
            <input name="deadline" type="date" required className={inp} />
            <textarea name="description" rows={3} placeholder={L(lang, "বিবরণ", "Description")} className={inp} />
            <button className={btnRed}>{L(lang, "জমা দিন", "Submit")}</button>
          </form>
        ) : <button type="button" onClick={() => setPosting(true)} className={`${btnRed} mt-3 w-full`}>{L(lang, "শুরু করুন", "Start")}</button>}
      </aside>
    </div>
  );
}

/* ================= classifieds & directory ================= */

export function ClassifiedsPage({ lang }: { lang: Lang }) {
  const on = useFeature("classifieds");
  const { rows, create, update } = useCollection("classifieds");
  const [cat, setCat] = useState("");
  const [form, setForm] = useState(false);
  const [msg, setMsg] = useState("");
  if (!on) return <Off lang={lang} what={L(lang, "শ্রেণিবদ্ধ বিজ্ঞাপন", "Classifieds")} />;
  const cats = ["Property", "Vehicle", "Rental", "Services", "Public notice", "Other"];
  const list = (rows ?? []).filter((r) => r.status === "Approved" && (!cat || r.category === cat)).sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {["", ...cats].map((c) => <button key={c} type="button" onClick={() => setCat(c)} className={`rounded-full px-3 py-1 text-sm ${cat === c ? "bg-[#D40000] text-white" : "border border-slate-300"}`}>{c || L(lang, "সব", "All")}</button>)}
        <button type="button" onClick={() => setForm((f) => !f)} className={`${btnRed} ml-auto`}>＋ {L(lang, "বিজ্ঞাপন দিন", "Post an ad")}</button>
      </div>
      {msg && <p role="status" className="mb-3 rounded bg-green-50 p-2 text-sm text-green-800">{msg}</p>}
      {form && (
        <form className="mb-5 grid gap-2 rounded border border-slate-200 p-4 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); await create({ title: f.get("title"), category: f.get("category"), price: f.get("price"), location: f.get("location"), contact: f.get("contact"), featured: f.get("featured") === "on", status: "Pending", expires: plusDays(30) }); setForm(false); setMsg(L(lang, "বিজ্ঞাপন জমা হয়েছে; যাচাইয়ের পর প্রকাশিত হবে (৩০ দিন)।", "Ad submitted; it goes live after review (30 days).")); }}>
          <input name="title" required placeholder={L(lang, "শিরোনাম", "Title")} className={`${inp} sm:col-span-2`} />
          <select name="category" className={inp}>{cats.map((c) => <option key={c}>{c}</option>)}</select>
          <input name="price" placeholder={L(lang, "দাম", "Price")} className={inp} />
          <input name="location" required placeholder={L(lang, "এলাকা", "Location")} className={inp} />
          <input name="contact" required placeholder={L(lang, "যোগাযোগ নম্বর", "Contact number")} className={inp} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" />{L(lang, "ফিচারড (৳৫০০)", "Featured (৳500)")}</label>
          <button className={btnRed}>{L(lang, "জমা দিন", "Submit")}</button>
        </form>
      )}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((r) => (
          <li key={r.id} className={`flex flex-col rounded border p-4 ${r.featured ? "border-amber-400 bg-amber-50/50" : "border-slate-200"}`}>
            <p className="text-xs font-semibold uppercase text-slate-500">{String(r.category)} {r.featured ? "· ⭐" : ""}</p>
            <h2 className="mt-1 font-bold">{String(r.title)}</h2>
            <p className="mt-1 text-lg font-semibold text-[#B00000]">{String(r.price)}</p>
            <p className="text-sm text-slate-600">📍 {String(r.location)} {r.contact ? `· ☎ ${r.contact}` : ""}</p>
            <button type="button" onClick={async () => { await update(r.id, { status: "Flagged" }); setMsg(L(lang, "রিপোর্টের জন্য ধন্যবাদ; বিজ্ঞাপনটি পর্যালোচনায় গেছে।", "Thanks for reporting; the ad is under review.")); }} className="mt-auto pt-3 text-left text-xs text-slate-500 hover:text-red-700">⚑ {L(lang, "প্রতারণা রিপোর্ট করুন", "Report fraud")}</button>
          </li>
        ))}
      </ul>
    </>
  );
}

export function DirectoryPage({ lang }: { lang: Lang }) {
  const { rows, create } = useCollection("businesses");
  const [cat, setCat] = useState("");
  const [q, setQ] = useState("");
  const [sent, setSent] = useState(false);
  const cats = ["Restaurant", "Hospital", "School", "Shop", "Services", "Hotel"];
  const list = (rows ?? []).filter((r) => r.status === "Listed" && (!cat || r.category === cat) && `${r.name} ${r.district}`.toLowerCase().includes(q.toLowerCase())).sort((a, b) => Number(!!b.premium) - Number(!!a.premium));
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div>
        <div className="mb-4 flex flex-wrap gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L(lang, "নাম বা জেলা", "Name or district")} className={`${inp} min-w-0 flex-1`} />
          <select value={cat} onChange={(e) => setCat(e.target.value)} className={`${inp} w-auto`}><option value="">{L(lang, "সব ধরন", "All types")}</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {list.map((b) => (
            <li key={b.id} className="rounded border border-slate-200 p-4">
              <h2 className="font-bold">{String(b.name)} {b.verified ? <span title="Verified" className="text-blue-600">✔</span> : null} {b.premium ? <span className="rounded bg-amber-100 px-1.5 text-xs text-amber-900">Premium</span> : null}</h2>
              <p className="text-sm text-slate-600">{String(b.category)} · 📍 {String(b.district)}</p>
            </li>
          ))}
        </ul>
      </div>
      <aside className="h-fit rounded border border-slate-200 p-4">
        <h2 className="font-bold">🏢 {L(lang, "আপনার ব্যবসা যুক্ত করুন", "List your business")}</h2>
        {sent ? <p className="mt-3 rounded bg-green-50 p-2 text-sm text-green-800">✓ {L(lang, "যাচাইয়ের পর তালিকায় আসবে।", "It will appear after verification.")}</p> : (
          <form className="mt-3 grid gap-2" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); await create({ name: f.get("name"), category: f.get("category"), district: f.get("district"), phone: f.get("phone"), website: "", verified: false, premium: false, status: "Pending" }); setSent(true); }}>
            <input name="name" required placeholder={L(lang, "প্রতিষ্ঠানের নাম", "Business name")} className={inp} />
            <select name="category" className={inp}>{cats.map((c) => <option key={c}>{c}</option>)}</select>
            <input name="district" required placeholder={L(lang, "জেলা", "District")} className={inp} />
            <input name="phone" placeholder={L(lang, "ফোন", "Phone")} className={inp} />
            <button className={btnRed}>{L(lang, "জমা দিন", "Submit")}</button>
          </form>
        )}
      </aside>
    </div>
  );
}

/* ================= events ================= */

export function EventsPage({ lang }: { lang: Lang }) {
  const events = useCollection("events");
  const regs = useCollection("registrations");
  const [open, setOpen] = useState<string | null>(null);
  const [ticket, setTicket] = useState<{ code: string; qr: string; event: string; name: string } | null>(null);
  const list = (events.rows ?? []).filter((e) => e.status === "Open" || e.status === "Sold out");
  const register = async (ev: Record<string, unknown> & { id: string }, name: string, email: string) => {
    const n = (regs.rows ?? []).filter((r) => r.event === ev.id).length + 1;
    const code = `TN-${ev.id.toUpperCase().replace("-", "")}-${String(n + 100).padStart(4, "0")}`;
    await regs.create({ event: ev.id, attendee: name, email, ticket: Number(ev.price) > 0 ? "Standard" : "Free", paid: false, checkedIn: false, code });
    await events.update(ev.id, { registered: Number(ev.registered ?? 0) + 1 });
    const qr = await QRCode.toDataURL(`https://truenews.press/verify-ticket/${code}`, { margin: 1, width: 220 });
    setTicket({ code, qr, event: String(ev.title), name });
    setOpen(null);
  };
  return (
    <>
      {ticket && (
        <div className="mb-6 flex flex-wrap items-center gap-5 rounded border-2 border-dashed border-[#D40000] p-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ticket.qr} alt={`QR ${ticket.code}`} width={160} height={160} data-keep-colour />
          <div>
            <p className="text-sm font-semibold text-[#D40000]">🎟️ {L(lang, "আপনার টিকিট", "Your ticket")}</p>
            <h2 className="text-xl font-bold">{ticket.event}</h2>
            <p>{ticket.name}</p>
            <p className="font-mono">{ticket.code}</p>
            <p className="mt-1 text-xs text-slate-500">{L(lang, "প্রবেশপথে কিউআর কোডটি দেখান। ইমেইলেও পাঠানো হয়েছে (ডেমো)।", "Show this QR code at the entrance. Also emailed (demo).")}</p>
            <button type="button" onClick={() => window.print()} className={`${btnLine} mt-2 text-sm`}>🖨 {L(lang, "প্রিন্ট", "Print")}</button>
          </div>
        </div>
      )}
      <ul className="grid gap-4 md:grid-cols-3">
        {list.map((ev) => {
          const full = ev.status === "Sold out" || Number(ev.registered) >= Number(ev.capacity);
          const pct = Math.min(100, (Number(ev.registered) / Math.max(1, Number(ev.capacity))) * 100);
          return (
            <li key={ev.id} className="flex flex-col rounded border border-slate-200 p-4">
              <p className="text-sm font-semibold text-[#D40000]">📅 {new Date(String(ev.date)).toLocaleString(lang === "bn" ? "bn-BD" : "en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
              <h2 className="mt-1 text-lg font-bold">{String(ev.title)}</h2>
              <p className="text-sm text-slate-600">📍 {String(ev.venue)}, {String(ev.city)}</p>
              {ev.description ? <p className="mt-2 text-sm">{String(ev.description)}</p> : null}
              {ev.sponsor ? <p className="mt-1 text-xs text-slate-500">{L(lang, "পৃষ্ঠপোষক", "Sponsor")}: {String(ev.sponsor)}</p> : null}
              <div className="mt-3 h-2 rounded bg-slate-100"><div className="h-2 rounded bg-[#D40000]" style={{ width: `${pct}%` }} /></div>
              <p className="mt-1 text-xs text-slate-500">{bnNum(lang, Number(ev.registered))}/{bnNum(lang, Number(ev.capacity))} {L(lang, "নিবন্ধিত", "registered")}</p>
              <p className="mt-2 font-bold">{Number(ev.price) === 0 ? L(lang, "ফ্রি", "Free") : L(lang, `টিকিট ৳${bnNum(lang, Number(ev.price).toLocaleString("en-IN"))} (প্রবেশপথে)`, `Ticket ৳${Number(ev.price).toLocaleString("en-IN")} (pay at entry)`)}</p>
              <div className="mt-auto pt-3">
                {full ? <span className="block rounded bg-slate-100 py-2 text-center font-semibold text-slate-500">{L(lang, "আসন শেষ", "Sold out")}</span>
                  : open === ev.id ? <EventForm lang={lang} ev={ev} onRegister={register} />
                  : <button type="button" onClick={() => setOpen(ev.id)} className={`${btnRed} w-full`}>{L(lang, "নিবন্ধন করুন", "Register")}</button>}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function EventForm({ lang, ev, onRegister }: { lang: Lang; ev: Record<string, unknown> & { id: string }; onRegister: (ev: Record<string, unknown> & { id: string }, name: string, email: string) => Promise<void> }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  return (
    <form className="grid gap-2" onSubmit={async (e) => { e.preventDefault(); await onRegister(ev, name, email); }}>
      <input required value={name} onChange={(e) => setName(e.target.value)} placeholder={L(lang, "নাম", "Name")} className={inp} />
      <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={L(lang, "ইমেইল", "Email")} className={inp} />
      <button className={btnRed}>{L(lang, "টিকিট নিন", "Get ticket")}</button>
    </form>
  );
}
