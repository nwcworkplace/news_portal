import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Listing } from "../../listing";
import { FollowButton } from "@/components/site/widgets";
import { byLang, categories } from "@/lib/data";
import { href, type Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams({ params }: { params: { lang: string } }) {
  return categories.filter((c) => params.lang === "bn" || c.inEnglish).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, slug } = await params;
  const c = categories.find((x) => x.slug === slug);
  return c ? { title: c.name[lang as Lang], alternates: { canonical: href(lang as Lang, `/category/${slug}`) } } : {};
}

export default async function CategoryPage({ params }: P) {
  const { lang: l, slug } = await params;
  const lang = l as Lang;
  if (slug === "fact-check") permanentRedirect(href(lang, "/fact-check"));
  if (slug === "country") permanentRedirect(href(lang, "/country"));
  const c = categories.find((x) => x.slug === slug);
  if (!c) notFound();
  const subs = (SUBS[slug] ?? SUBS.default)[lang];
  const links = subs.map((label) => ({ label, href: href(lang, `/search?q=${encodeURIComponent(label)}`) }));
  return (
    <Listing lang={lang} title={c.name[lang]} links={links} area={slug === "national" || slug === "politics"} items={byLang(lang).filter((a) => a.section === slug)}>
      <div className="-mt-2 mb-5"><FollowButton lang={lang} value={`section:${slug}`} label={c.name[lang]} /></div>
    </Listing>
  );
}

const SUBS: Record<string, { bn: string[]; en: string[] }> = {
  national: { bn: ["সরকার", "আইন ও বিচার", "দুর্যোগ", "যোগাযোগ", "নগর"], en: ["Government", "Law & courts", "Disasters", "Transport", "Cities"] },
  politics: { bn: ["নির্বাচন", "সংসদ", "দল", "স্থানীয় সরকার"], en: ["Elections", "Parliament", "Parties", "Local government"] },
  economy: { bn: ["বাজার", "ব্যাংক", "শেয়ারবাজার", "রপ্তানি", "বাজেট", "কৃষি"], en: ["Markets", "Banking", "Stocks", "Exports", "Budget", "Agriculture"] },
  international: { bn: ["এশিয়া", "মধ্যপ্রাচ্য", "যুক্তরাষ্ট্র", "ইউরোপ", "জলবায়ু"], en: ["Asia", "Middle East", "USA", "Europe", "Climate"] },
  sports: { bn: ["ক্রিকেট", "ফুটবল", "অন্য খেলা", "লাইভ স্কোর"], en: ["Cricket", "Football", "Other sports", "Live scores"] },
  entertainment: { bn: ["চলচ্চিত্র", "নাটক", "সংগীত", "ওটিটি", "বইমেলা"], en: ["Film", "Drama", "Music", "OTT", "Book fair"] },
  education: { bn: ["ভর্তি", "পরীক্ষা", "ফল", "বৃত্তি", "ক্যাম্পাস"], en: ["Admissions", "Exams", "Results", "Scholarships", "Campus"] },
  technology: { bn: ["মোবাইল", "ইন্টারনেট", "সাইবার নিরাপত্তা", "স্টার্টআপ", "এআই"], en: ["Mobile", "Internet", "Cyber security", "Startups", "AI"] },
  health: { bn: ["রোগ", "হাসপাতাল", "পুষ্টি", "মানসিক স্বাস্থ্য"], en: ["Diseases", "Hospitals", "Nutrition", "Mental health"] },
  default: { bn: ["সর্বশেষ", "বিশ্লেষণ", "সাক্ষাৎকার", "ফিচার"], en: ["Latest", "Analysis", "Interviews", "Features"] },
}

