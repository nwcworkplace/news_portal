import "../../globals.css";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Footer, Header, SampleBanner } from "@/components/site/chrome";
import { isLang, t, type Lang } from "@/lib/i18n";

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ lang: "bn" }, { lang: "en" }];
}

type P = { params: Promise<{ lang: string }> };

export const viewport: Viewport = { themeColor: "#D40000", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  const d = t(lang as Lang);
  return {
    metadataBase: new URL("https://truenews.press"),
    title: { default: `${d.siteName} | ${d.tagline}`, template: `%s | ${d.siteName}` },
    description: d.tagline,
    alternates: { languages: { "bn-BD": "/", en: "/en", "x-default": "/" } },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    openGraph: { siteName: d.siteName, locale: lang === "bn" ? "bn_BD" : "en_GB", type: "website" },
    manifest: "/manifest.webmanifest",
    icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192" }], apple: "/icon-192.png" },
    appleWebApp: { capable: true, title: "True News", statusBarStyle: "default" },
  };
}

const orgJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "NewsMediaOrganization",
      "@id": "https://truenews.press/#org",
      name: "True News",
      url: "https://truenews.press",
      logo: "https://truenews.press/logo.png",
      publishingPrinciples: "https://truenews.press/info/editorial-policy",
      correctionsPolicy: "https://truenews.press/info/corrections-policy",
      ethicsPolicy: "https://truenews.press/info/editorial-policy",
      ownershipFundingInfo: "https://truenews.press/info/ownership",
    },
    {
      "@type": "WebSite",
      url: "https://truenews.press",
      name: "True News",
      potentialAction: { "@type": "SearchAction", target: "https://truenews.press/search?q={q}", "query-input": "required name=q" },
    },
  ],
};

export default async function SiteLayout({ children, params }: P & { children: React.ReactNode }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=Outfit:wght@300;600;700;800&family=IBM+Plex+Mono:wght@500;600&display=swap"
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      </head>
      <body className={lang === "bn" ? "font-bn" : "font-sans"}>
        <a href="#main" className="skip-link">{lang === "bn" ? "মূল লেখায় যান" : "Skip to content"}</a>
        <SampleBanner lang={lang} />
        <Header lang={lang} />
        <main id="main" className="mx-auto max-w-site px-4">{children}</main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}
