import { Card, PageHeader, Pill, Stat, Table } from "@/components/admin/ui";

export default function SystemPage() {
  return (
    <div>
      <PageHeader title="System, backups & jobs" phase="P1" ids="PLT-04 · PLT-06 · OPS-01…05 · AUT-02">
        Monitoring, backups and job heartbeats. A missed job alerts on-call within 15 minutes. Sample figures.
      </PageHeader>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Uptime (30 days)" value="99.97%" tone="good" />
        <Stat label="Error rate (1h)" value="0.08%" tone="good" />
        <Stat label="Database recovery point" value="≤ 15 min" note="point-in-time recovery on" tone="good" />
        <Stat label="Last restore drill" value="RTO 2h 40m" note="target ≤ 4h" tone="good" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card title="Backups">
          <Table head={["Backup", "Last run", "Status"]} rows={[
            ["Database snapshot (daily, kept 35 days)", "03:00", <Pill key="1" tone="good">Success</Pill>],
            ["Monthly snapshot (kept 12 months)", "1 Dec 03:10", <Pill key="2" tone="good">Success</Pill>],
            ["Media: versioning + object lock + second region", "continuous", <Pill key="3" tone="good">Active</Pill>],
            ["Weekly encrypted export to separate account", "Sun 04:00", <Pill key="4" tone="good">Success</Pill>],
            ["Automation workflows exported to Git (P2)", "02:30", <Pill key="5" tone="good">Success</Pill>],
          ]} />
        </Card>
        <Card title="Job heartbeats">
          <Table head={["Job", "Every", "Last beat", "Status"]} rows={[
            ["Scheduled publish & expiry", "1 min", "10:45", <Pill key="1" tone="good">Healthy</Pill>],
            ["Cache revalidation retries", "1 min", "10:45", <Pill key="2" tone="good">Healthy</Pill>],
            ["Sitemap regeneration", "on publish", "10:15", <Pill key="3" tone="good">Healthy</Pill>],
            ["Source monitoring (P2)", "10 min", "10:40", <Pill key="4" tone="warn">1 retry</Pill>],
          ]} />
        </Card>
      </div>
      <Card title="Runbooks" className="mt-4">
        <ul className="grid gap-1 text-sm sm:grid-cols-2">
          {["Deploy and roll back", "Purge cache", "Traffic spike (exam results, cyclone, cricket)", "CMS down: publish a statement", "Emergency homepage mode", "Hacked social account", "Defacement", "DDoS: switch on 'under attack' mode"].map((r) => <li key={r}>• {r}</li>)}
        </ul>
      </Card>
    </div>
  );
}
