// Resource registry: one definition per entity drives the admin screens, the
// demo data, the REST API (/api/v1) and the generated SQL schema.
import type { Phase } from "@/lib/admin-nav";

export type FieldType =
  | "text" | "textarea" | "number" | "money" | "percent" | "select" | "multiselect" | "date" | "datetime"
  | "boolean" | "email" | "url" | "phone" | "tags" | "color" | "relation" | "rating";

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  options?: string[];
  relation?: string;
  required?: boolean;
  list?: boolean;
  help?: string;
}

export interface Action {
  label: string;
  set: Record<string, unknown>;
  /** Show only when the record's status is one of these values. */
  when?: string[];
  tone?: "primary" | "danger";
}

export type Rec = { id: string; createdAt: string; updatedAt: string; [k: string]: unknown };

export interface Resource {
  key: string;
  label: string;
  singular: string;
  group: string;
  icon: string;
  phase: Phase;
  ids: string;
  description: string;
  title: string;
  status?: string;
  fields: Field[];
  actions?: Action[];
  readonly?: boolean;
  seed: Record<string, unknown>[];
}

type O = Partial<Field>;
const mk = (type: FieldType) => (key: string, label: string, o: O = {}): Field => ({ key, label, type, ...o });

export const text = mk("text");
export const area = mk("textarea");
export const num = mk("number");
export const money = mk("money");
export const pct = mk("percent");
export const date = mk("date");
export const dt = mk("datetime");
export const bool = mk("boolean");
export const email = mk("email");
export const url = mk("url");
export const phone = mk("phone");
export const tags = mk("tags");
export const color = mk("color");
export const rating = mk("rating");
export const sel = (key: string, label: string, options: string[], o: O = {}): Field => ({ key, label, type: "select", options, ...o });
export const multi = (key: string, label: string, options: string[], o: O = {}): Field => ({ key, label, type: "multiselect", options, ...o });
export const rel = (key: string, label: string, relation: string, o: O = {}): Field => ({ key, label, type: "relation", relation, ...o });

/** Shorthands for field options. */
export const L: O = { list: true };
export const LR: O = { list: true, required: true };

/** Build seed records from a column list and row arrays. */
export function rows(keys: string[], data: unknown[][]): Record<string, unknown>[] {
  return data.map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i]])));
}

export const res = (r: Resource) => r;

export const STAMP = "2026-12-01T09:00:00+06:00";

export function seedRecords(r: Resource): Rec[] {
  return r.seed.map((s, i) => ({
    id: (s.id as string) ?? `${r.key}-${i + 1}`,
    createdAt: (s.createdAt as string) ?? STAMP,
    updatedAt: (s.updatedAt as string) ?? STAMP,
    ...s,
  })) as Rec[];
}
