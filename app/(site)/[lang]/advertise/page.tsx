import type { Metadata } from "next";
import { AdvertiseBooking } from "@/components/site/advertise";
import { PageTitle } from "@/components/site/portal";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "বিজ্ঞাপন দিন" : "Advertise with True News" };
}

export default async function Advertise({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="py-6">
      <PageTitle lang={lang} title={lang === "bn" ? "বিজ্ঞাপন দিন" : "Advertise with True News"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "নিজেই বিজ্ঞাপন বুক করুন: জায়গা, সময় ও বাজেট বেছে নিন, বিজ্ঞাপন লিখুন (চাইলে এআই সাহায্য করবে)। অনুমোদনের পর বিজ্ঞাপন স্বয়ংক্রিয়ভাবে চলবে, রিপোর্ট পাবেন রিয়েল-টাইমে।" : "Book ads yourself: choose placements, dates and budget, write your ad (AI can help). Once approved, delivery, pacing and reports run automatically."}</p>
      <AdvertiseBooking lang={lang} />
    </div>
  );
}
