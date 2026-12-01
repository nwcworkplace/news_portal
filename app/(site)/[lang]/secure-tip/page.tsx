import type { Metadata } from "next";
import { AdBand, L, PageTitle } from "@/components/site/portal";
import { SecureTipForm } from "@/components/site/services-b";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "গোপনে তথ্য দিন" : "Send a secure tip" };
}

export default async function SecureTip({ params }: P) {
  const lang = (await params).lang as Lang;
  const ways: [string, string, string, string][] = [
    ["Signal", L(lang, "এনক্রিপ্টেড মেসেজ", "Encrypted messages"), "+880 1X-XXXX-XXXX", L(lang, "ডিসঅ্যাপিয়ারিং মেসেজ চালু রাখুন।", "Turn on disappearing messages.")],
    ["SecureDrop", L(lang, "টর ব্রাউজার দিয়ে", "Via Tor Browser"), "truenews…onion", L(lang, "পরিচয় গোপন রেখে নথি পাঠানোর সবচেয়ে নিরাপদ পথ।", "The safest way to send documents anonymously.")],
    ["PGP", L(lang, "এনক্রিপ্টেড ইমেইল", "Encrypted email"), "tips@truenews.press", "Fingerprint: XXXX XXXX XXXX XXXX"],
    [L(lang, "ডাকযোগে", "By post"), L(lang, "নাম ছাড়া চিঠি", "Unsigned letter"), L(lang, "[অফিসের ঠিকানা], ঢাকা", "[Office address], Dhaka"), L(lang, "খামে প্রেরকের নাম লিখবেন না।", "Leave the sender's name off the envelope.")],
  ];
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={L(lang, "গোপনে তথ্য দিন", "Send a secure tip")} />
      <div className="grid gap-8 lg:grid-cols-[1fr_24rem]">
        <section>
          <p className="max-w-2xl text-slate-700">{L(lang, "দুর্নীতি, ক্ষমতার অপব্যবহার বা জনস্বার্থের কোনো তথ্য থাকলে আমাদের জানান। আমরা উৎসের পরিচয় রক্ষা করি এবং প্রকাশের আগে সব তথ্য স্বাধীনভাবে যাচাই করি।", "If you know of corruption, abuse of power or anything in the public interest, tell us. We protect sources and verify everything independently before we publish.")}</p>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {ways.map(([n, k, a, note]) => (
              <li key={n} className="rounded border border-slate-200 p-4">
                <p className="font-bold">{n} <span className="text-sm font-normal text-slate-500">· {k}</span></p>
                <p className="mt-1 font-mono text-sm">{a}</p>
                <p className="mt-1 text-sm text-slate-600">{note}</p>
              </li>
            ))}
          </ul>
          <h2 className="mt-6 text-lg font-bold">{L(lang, "নিজেকে সুরক্ষিত রাখুন", "Keep yourself safe")}</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
            <li>{L(lang, "অফিসের ফোন, কম্পিউটার বা ওয়াই-ফাই ব্যবহার করবেন না।", "Don't use a work phone, computer or Wi-Fi.")}</li>
            <li>{L(lang, "নথির ছবি তুললে মেটাডেটা (লোকেশন, সময়) মুছে দিন।", "Strip metadata (location, time) from photos of documents.")}</li>
            <li>{L(lang, "কাউকে বলবেন না যে আপনি আমাদের সঙ্গে যোগাযোগ করেছেন।", "Don't tell anyone you contacted us.")}</li>
            <li>{L(lang, "জীবন ঝুঁকিতে থাকলে আগে ৯৯৯-এ ফোন করুন।", "If your life is in danger, call 999 first.")}</li>
          </ul>
          <p className="mt-4 text-xs text-slate-500">{L(lang, "নম্বর, ঠিকানা ও ফিঙ্গারপ্রিন্ট টেমপ্লেটের স্থানধারক; চালুর আগে আসল তথ্য বসাতে হবে।", "Numbers, addresses and fingerprints are template placeholders; replace them before launch.")}</p>
        </section>
        <aside className="h-fit rounded border border-slate-200 p-4">
          <h2 className="mb-3 font-bold">🔒 {L(lang, "সংক্ষিপ্ত গোপন ফর্ম", "Quick secure form")}</h2>
          <SecureTipForm lang={lang} />
          <p className="mt-3 text-xs text-slate-500">{L(lang, "ডেমোতে তথ্য এই ব্রাউজারেই থাকে। প্রোডাকশনে এটি এন্ড-টু-এন্ড এনক্রিপ্টেড ড্রপে যাবে, আইপি লগ রাখা হবে না।", "In the demo this stays in your browser. In production it goes to an end-to-end encrypted drop with no IP logging.")}</p>
        </aside>
      </div>
    </div>
  );
}
