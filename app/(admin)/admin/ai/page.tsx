import { Bar, Card, PageHeader, Pill, Stat, Table } from "@/components/admin/ui";

export default function AiPage() {
  return (
    <div>
      <PageHeader title="AI gateway" phase="P2" ids="AUT-20 · AI-01 · LEG-03 (AI policy)">
        Every AI call goes through one gateway: approved providers only, personal data redacted, prompts and outputs logged, and cost capped. AI suggests; people decide. Sample figures.
      </PageHeader>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Suggestions this week" value="1,284" />
        <Stat label="Accepted with minor or no edits" value="62%" note="decides level changes" />
        <Stat label="Blocked requests" value="7" note="confidential or unpublished material" tone="warn" />
        <Stat label="Spend vs cap" value="৳4,200" note="of ৳15,000 this month" />
      </div>
      <Card title="Pilot features (level L2: suggestions only)" className="mt-4">
        <Table head={["Feature", "Used by", "Acceptance", "Status"]} rows={[
          ["Headline and summary suggestions", "Sub-editors", <Bar key="1" value={64} />, <Pill key="a" tone="good">Active</Pill>],
          ["SEO title and description", "SEO manager", <Bar key="2" value={78} />, <Pill key="b" tone="good">Active</Pill>],
          ["Alt-text suggestions", "Photo desk", <Bar key="3" value={55} />, <Pill key="c" tone="good">Active</Pill>],
          ["Studio transcription and subtitles (Bangla)", "Video desk", <Bar key="4" value={41} tone="bg-amber-500" />, <Pill key="d" tone="warn">Evaluating quality</Pill>],
          ["Bangla ↔ English translation drafts", "English desk", "—", <Pill key="e" tone="neutral">Later (AUT-31)</Pill>],
          ["Source-grounded article drafts", "—", "—", <Pill key="f" tone="neutral">Later (AUT-30)</Pill>],
        ]} />
      </Card>
      <Card title="Rules enforced by the gateway" className="mt-4">
        <ul className="list-disc pl-5 text-sm">
          <li>Providers must not train on True News data, and retention is limited by contract.</li>
          <li>Whistleblower material, confidential sources and unpublished investigations are blocked.</li>
          <li>Phone numbers, emails and national ID numbers are redacted before sending.</li>
          <li>AI-assisted stories carry a disclosure label; AI never publishes.</li>
        </ul>
      </Card>
    </div>
  );
}
