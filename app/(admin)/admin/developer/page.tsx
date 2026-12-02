import { DeveloperPage } from "@/components/cms/admin-pages";
import { resources } from "@/lib/store";
import { toSQL } from "@/lib/store/sql";

export const metadata = { title: "Developer & API" };
export default function Page() {
  return <DeveloperPage sql={toSQL(resources)} keys={resources.map((r) => ({ key: r.key, label: r.label, group: r.group, fields: r.fields.length, readonly: !!r.readonly }))} />;
}
