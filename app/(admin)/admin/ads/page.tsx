import { Card, PageHeader, Pill, Table, toneFor } from "@/components/admin/ui";
import { adInventory, campaigns } from "@/lib/admin-data";

export default function AdsPage() {
  return (
    <div>
      <PageHeader title="Advertising" phase="P1" ids="REV-01 · REV-02 · REV-03 · REV-04 (P2)">
        Google Ad Manager runs delivery, rotation, targeting, frequency caps and reporting, so there is no custom ad server. Slots reserve their space so pages don&apos;t jump.
      </PageHeader>
      <Card title="Inventory">
        <Table head={["Slot", "Size", "Fill", "Viewability", "Source"]} rows={adInventory.map((a) => [a.slot, <span key="s" className="font-mono text-xs">{a.size}</span>, a.fill, a.viewability, a.source])} />
      </Card>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Direct campaigns">
          <Table head={["Advertiser", "Type", "Dates", "Goal", "Delivered", "Status"]} rows={campaigns.map((c) => [c.advertiser, c.type, c.dates, c.goal, c.delivered, <Pill key="s" tone={toneFor(c.status)}>{c.status}</Pill>])} />
        </Card>
        <Card title="Brand safety">
          <p className="text-sm">Blocked categories: <b>gambling and betting, adult, crypto and investment scams, misleading health claims</b>. Political ads are labelled.</p>
          <p className="mt-2 text-sm">Ads switched off on 2 stories today (disaster coverage). Editors can switch ads off per story in the editor.</p>
          <p className="mt-2 font-mono text-xs text-muted">ads.txt published · key-values: edition, category, district, content type</p>
        </Card>
      </div>
    </div>
  );
}
