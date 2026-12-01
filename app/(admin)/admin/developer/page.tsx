import { DeveloperPanel } from "@/components/admin/extra";
import { PageHeader } from "@/components/admin/ui";
import { resources } from "@/lib/store";
import { toSQL } from "@/lib/store/sql";

export const metadata = { title: "Developer & database" };

export default function DeveloperPage() {
  return (
    <div>
      <PageHeader title="Developer & database" phase="P1" ids="§52 §53 §54 · REST API · PostgreSQL schema">
        Everything in this panel runs on demo data stored in your browser. To connect a real database, create these tables and point the API at them. The screens do not change.
      </PageHeader>
      <DeveloperPanel sql={toSQL(resources)} resources={resources.map((r) => ({ key: r.key, label: r.label, group: r.group, fields: r.fields.length, records: r.seed.length, readonly: Boolean(r.readonly) }))} />
    </div>
  );
}
