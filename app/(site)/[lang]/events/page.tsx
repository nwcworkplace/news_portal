import type { Metadata } from "next";
import { AdBand, PageTitle } from "@/components/site/portal";
import { EventsPage } from "@/components/site/services-a";
import type { Lang } from "@/lib/i18n";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  return { title: lang === "bn" ? "ইভেন্ট ও টিকিট" : "Events & tickets", description: lang === "bn" ? "ট্রু নিউজ আয়োজিত সম্মেলন, কর্মশালা ও প্রশিক্ষণ। নিবন্ধনে কিউআর টিকিট পাবেন।" : "Conferences, workshops and training run by True News. Registering gives you a QR ticket." };
}

export default async function Page({ params }: P) {
  const lang = (await params).lang as Lang;
  return (
    <div className="pb-8">
      <AdBand lang={lang} />
      <PageTitle lang={lang} title={lang === "bn" ? "ইভেন্ট ও টিকিট" : "Events & tickets"} />
      <p className="-mt-3 mb-6 max-w-3xl text-slate-600">{lang === "bn" ? "ট্রু নিউজ আয়োজিত সম্মেলন, কর্মশালা ও প্রশিক্ষণ। নিবন্ধনে কিউআর টিকিট পাবেন।" : "Conferences, workshops and training run by True News. Registering gives you a QR ticket."}</p>
      <EventsPage lang={lang} />
    </div>
  );
}
