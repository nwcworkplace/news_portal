import type { Field, Resource } from "./registry";

const ident = (s: string) => s.replace(/-/g, "_").replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();

function column(f: Field): string {
  const name = f.type === "relation" ? `${ident(f.key)}_id` : ident(f.key);
  const type: Record<string, string> = {
    text: "text", textarea: "text", email: "text", url: "text", phone: "text", color: "text", select: "text",
    number: "numeric", money: "numeric(14,2)", percent: "numeric(5,2)", rating: "smallint",
    date: "date", datetime: "timestamptz", boolean: "boolean", tags: "text[]", multiselect: "text[]", relation: "text",
  };
  let sql = `  ${name} ${type[f.type]}`;
  if (f.required) sql += " not null";
  if (f.type === "boolean") sql += " default false";
  if (f.type === "relation" && f.relation) sql += ` references ${ident(f.relation)}(id)`;
  if (f.type === "select" && f.options?.length) sql += ` check (${name} in (${f.options.map((o) => `'${o.replace(/'/g, "''")}'`).join(", ")}))`;
  return sql;
}

/** PostgreSQL DDL generated from the resource registry. Tables are ordered so references resolve. */
export function toSQL(resources: Resource[]): string {
  const ordered = [...resources].sort((a, b) => Number(a.fields.some((f) => f.type === "relation")) - Number(b.fields.some((f) => f.type === "relation")));
  const head = `-- True News database schema (PostgreSQL), generated from lib/store registry.\n-- ${resources.length} tables. Run in order. Add indexes for your query patterns.\n\n`;
  return head + ordered.map((r) => [
    `-- ${r.label} (${r.ids})`,
    `create table if not exists ${ident(r.key)} (`,
    `  id text primary key,`,
    ...r.fields.map((f) => column(f) + ","),
    `  created_at timestamptz not null default now(),`,
    `  updated_at timestamptz not null default now()`,
    `);`,
    r.status ? `create index if not exists ${ident(r.key)}_${ident(r.status)}_idx on ${ident(r.key)} (${ident(r.status)});` : "",
  ].filter(Boolean).join("\n")).join("\n\n") + "\n";
}
