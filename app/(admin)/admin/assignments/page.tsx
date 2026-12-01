import { Card, PageHeader, Pill, Table, toneFor } from "@/components/admin/ui";
import { assignments, calendar } from "@/lib/admin-data";

export default function AssignmentsPage() {
  return (
    <div>
      <PageHeader title="Assignments & event calendar" phase="P2" ids="EWF-10 · EWF-11 · AUT-16 · AUT-17">
        Routing rules assign work automatically (district stories to the district correspondent, translations to the English desk), and the calendar creates reminders before known events.
      </PageHeader>
      <Card title="Assignment board">
        <Table head={["Story", "Assigned to", "Desk", "Due", "Status", "Why it was assigned"]} rows={assignments.map((a) => [
          <span key="s" className="font-bn">{a.story}</span>, <span key="w" className="font-bn">{a.who}</span>, <span key="d" className="font-bn">{a.desk}</span>, a.due, <Pill key="p" tone={toneFor(a.status)}>{a.status}</Pill>, <span key="r" className="text-xs text-muted">{a.rule}</span>,
        ])} />
      </Card>
      <Card title="Newsroom event calendar" className="mt-4">
        <Table head={["Date", "Event", "Kind", "Reminder"]} rows={calendar.map((c) => [<span key="d" className="font-mono text-xs">{c.date}</span>, c.label, c.kind, "Assignment created 3 days before"])} />
      </Card>
    </div>
  );
}
