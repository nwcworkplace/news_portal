import { Card, PageHeader, Pill, Table, toneFor } from "@/components/admin/ui";
import { factQueue } from "@/lib/admin-data";
import { ratings, type Rating } from "@/lib/data";

export default function FactCheckDesk() {
  return (
    <div>
      <PageHeader title="Fact Check desk" phase="P1" ids="FCK-01 · FCK-02 · FCK-03 (P2)">
        Claims arrive from readers, monitoring and editors. Each fact check records the claim, its source, the rating, the method and the evidence, and publishes ClaimReview markup.
      </PageHeader>
      <Card title="Claim queue">
        <Table head={["Claim", "Seen on", "Status", "Owner", "Rating", "Age"]} rows={factQueue.map((f) => [f.claim, f.platform, <Pill key="s" tone={toneFor(f.status)}>{f.status}</Pill>, <span key="o" className="font-bn">{f.owner}</span>, f.rating, f.age])} />
      </Card>
      <Card title="Rating scale" className="mt-4">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.keys(ratings) as Rating[]).map((r) => (
            <li key={r} className="rounded border border-line p-3 text-sm">
              <span className={`rounded px-2 py-0.5 text-xs font-bold text-white ${ratings[r].tone}`}>{ratings[r].label.en} · {ratings[r].label.bn}</span>
              <p className="mt-1 text-muted">{ratings[r].meaning.en}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">AI-detection tools are supporting evidence only. Every rating can be appealed through the complaints form.</p>
      </Card>
    </div>
  );
}
