import { Card, PageHeader, Pill, Stat, Table } from "@/components/admin/ui";

export default function SeoPage() {
  return (
    <div>
      <PageHeader title="SEO & Google News" phase="P1" ids="SEO-01…07 · SEO-09 (P2) · AUT-19 (P2)">
        Technical SEO runs automatically on every publish. This screen shows its health. Figures are sample data.
      </PageHeader>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Google News sitemap" value="31 URLs" note="last 48 hours · regenerated 10:15" tone="good" />
        <Stat label="Structured data errors" value="0" note="NewsArticle · ClaimReview · VideoObject" tone="good" />
        <Stat label="Broken links found tonight" value="3" note="tasks created for owners" tone="warn" />
        <Stat label="Core Web Vitals (mobile p75)" value="Good" note="LCP 2.1s · INP 160ms · CLS 0.04" tone="good" />
      </div>
      <Card title="Checks" className="mt-4">
        <Table head={["Check", "Status", "Notes"]} rows={[
          ["Server-rendered article HTML", <Pill key="1" tone="good">Pass</Pill>, "Every story readable without JavaScript"],
          ["Canonical URLs (ID + ASCII slug)", <Pill key="2" tone="good">Pass</Pill>, "e.g. /national/100101/coastal-cyclone-shelters"],
          ["hreflang pairs (bn-BD ↔ en)", <Pill key="3" tone="good">11 pairs</Pill>, "Only real counterparts are linked"],
          ["robots: max-image-preview:large", <Pill key="4" tone="good">Pass</Pill>, "Needed for Google Discover"],
          ["Open Graph images ≤ 300 KB", <Pill key="5" tone="warn">2 over</Pill>, "WhatsApp may skip the preview"],
          ["Staging and CMS blocked from indexing", <Pill key="6" tone="good">Pass</Pill>, "noindex + X-Robots-Tag on /admin"],
          ["Article dates changed artificially", <Pill key="7" tone="good">None</Pill>, "dateModified only on real updates"],
        ]} />
      </Card>
      <p className="mt-4 text-sm">Live endpoints in this template: <a className="text-primary-ink underline" href="/sitemap.xml">/sitemap.xml</a> · <a className="text-primary-ink underline" href="/news-sitemap.xml">/news-sitemap.xml</a> · <a className="text-primary-ink underline" href="/feed.xml">/feed.xml</a> · <a className="text-primary-ink underline" href="/robots.txt">/robots.txt</a></p>
    </div>
  );
}
