import { Bar, Card, PageHeader, Stat, Table } from "@/components/admin/ui";

const sources = [["Facebook", 52], ["Google Search", 21], ["Direct", 12], ["Google Discover / News", 9], ["WhatsApp / Telegram", 6]] as const;

export default function AnalyticsPage() {
  return (
    <div>
      <PageHeader title="Analytics" phase="P1" ids="ANL-01 · ANL-02 · ANL-04/05 (P2)">
        GA4 with consent mode, plus real-user Core Web Vitals. Illustrative figures only; the plan&apos;s goal is to bring Facebook below 60% of sessions by month 3.
      </PageHeader>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Sessions today" value="82,450" note="illustrative" />
        <Stat label="Bangla / English" value="81% / 19%" />
        <Stat label="Mobile share" value="88%" note="mostly Android" />
        <Stat label="Districts with a story (7 days)" value="41 / 64" tone="warn" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Traffic sources">
          <ul className="grid gap-3 text-sm">
            {sources.map(([n, v]) => (
              <li key={n}><div className="flex justify-between"><span>{n}</span><span className="font-mono">{v}%</span></div><Bar value={v} tone={n === "Facebook" ? "bg-slate-900" : "bg-primary"} /></li>
            ))}
          </ul>
        </Card>
        <Card title="Most read (24h)">
          <Table head={["Story", "Views"]} rows={[
            [<span key="1" className="font-bn">উপকূলে ঘূর্ণিঝড় সতর্কসংকেত, খোলা হচ্ছে আশ্রয়কেন্দ্র</span>, "48,210"],
            [<span key="2" className="font-bn">বিশ্ববিদ্যালয় ভর্তির আবেদন শুরু আগামী সপ্তাহে</span>, "21,904"],
            [<span key="3" className="font-bn">ভাইরাল ছবিটি এ বছরের বন্যার নয়</span>, "12,377"],
            ["Coastal districts open cyclone shelters…", "6,120"],
          ]} />
        </Card>
      </div>
    </div>
  );
}
