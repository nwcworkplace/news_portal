"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { can, getResource, type Field, type Rec, type Resource } from "@/lib/store";
import { titleOf, useCollection } from "@/lib/store/client";
import { useSession } from "@/lib/store/session";
import { Icon } from "./icons";
import { PageHeader, Pill, btn, cx, input, toneFor } from "./ui";

const fmtMoney = (v: unknown) => (v === "" || v == null ? "—" : `৳${Number(v).toLocaleString("en-IN")}`);
const fmtDate = (v: unknown, withTime: boolean) => {
  if (!v) return "—";
  const d = new Date(String(v));
  if (isNaN(d.getTime())) return String(v);
  return d.toLocaleString("en-GB", { timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}) });
};

function RelationTitle({ f, value }: { f: Field; value: unknown }) {
  const { rows } = useCollection(f.relation!);
  const rec = rows?.find((r) => r.id === value);
  return <>{rec ? titleOf(f.relation!, rec) : String(value ?? "—")}</>;
}

export function Cell({ r, f, value }: { r: Resource; f: Field; value: unknown }) {
  if (value === undefined || value === null || value === "") return <span className="text-slate-300">—</span>;
  if (f.key === r.status) return <Pill tone={toneFor(String(value))}>{String(value)}</Pill>;
  switch (f.type) {
    case "boolean": return value ? <Icon name="Check" size={16} className="text-emerald-600" /> : <span className="text-slate-300">—</span>;
    case "money": return <span className="tabular-nums">{fmtMoney(value)}</span>;
    case "percent": return <span className="tabular-nums">{String(value)}%</span>;
    case "number": return <span className="tabular-nums">{Number(value).toLocaleString("en-IN")}</span>;
    case "date": return <span className="whitespace-nowrap">{fmtDate(value, false)}</span>;
    case "datetime": return <span className="whitespace-nowrap">{fmtDate(value, true)}</span>;
    case "rating": return <span className="text-amber-500">{"★".repeat(Number(value))}<span className="text-slate-200">{"★".repeat(5 - Number(value))}</span></span>;
    case "color": return <span className="inline-flex items-center gap-1.5"><span className="h-4 w-4 rounded-full border border-slate-200" style={{ background: String(value) }} />{String(value)}</span>;
    case "url": return <a href={String(value)} target="_blank" rel="noopener noreferrer" className="text-primary-ink hover:underline">{String(value).replace(/^https?:\/\//, "").slice(0, 40)}</a>;
    case "relation": return <RelationTitle f={f} value={value} />;
    case "tags":
    case "multiselect": {
      const arr = Array.isArray(value) ? value : [];
      return arr.length ? <span className="flex flex-wrap gap-1">{arr.map((x) => <span key={String(x)} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs text-slate-700">{String(x)}</span>)}</span> : <span className="text-slate-300">—</span>;
    }
    default: {
      const s = String(value);
      return <span className={cx(f.key === r.title && "font-medium text-slate-900")} lang={/[ঀ-৿]/.test(s) ? "bn" : undefined}>{s.length > 90 ? s.slice(0, 88) + "…" : s}</span>;
    }
  }
}

function RelationSelect({ f, value, onChange, id }: { f: Field; value: unknown; onChange: (v: unknown) => void; id: string }) {
  const { rows } = useCollection(f.relation!);
  return (
    <select id={id} className={input} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
      <option value="">—</option>
      {rows?.map((r) => <option key={r.id} value={r.id}>{titleOf(f.relation!, r)}</option>)}
    </select>
  );
}

export function FieldInput({ f, value, onChange }: { f: Field; value: unknown; onChange: (v: unknown) => void }) {
  const id = `f-${f.key}`;
  switch (f.type) {
    case "textarea": return <textarea id={id} rows={4} className={input} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
    case "number": case "money": case "percent":
      return <input id={id} type="number" step="any" className={input} value={value === undefined || value === null ? "" : String(value)} onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} />;
    case "date": return <input id={id} type="date" className={input} value={String(value ?? "").slice(0, 10)} onChange={(e) => onChange(e.target.value)} />;
    case "datetime": return <input id={id} type="datetime-local" className={input} value={String(value ?? "").slice(0, 16)} onChange={(e) => onChange(e.target.value)} />;
    case "boolean":
      return (
        <button id={id} type="button" role="switch" aria-checked={Boolean(value)} onClick={() => onChange(!value)} className={cx("relative h-6 w-11 rounded-full transition-colors", value ? "bg-primary" : "bg-slate-300")}>
          <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", value ? "left-[1.35rem]" : "left-0.5")} />
        </button>
      );
    case "select":
      return (
        <select id={id} className={input} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
          <option value="">—</option>
          {f.options?.map((o) => <option key={o}>{o}</option>)}
        </select>
      );
    case "multiselect": {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      return (
        <div className="flex flex-wrap gap-1.5">
          {f.options?.map((o) => {
            const on = arr.includes(o);
            return <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? arr.filter((x) => x !== o) : [...arr, o])} className={cx("rounded-full border px-2.5 py-1 text-xs", on ? "border-primary bg-primary-soft text-primary-ink" : "border-slate-200 text-slate-600 hover:border-slate-300")}>{o}</button>;
          })}
        </div>
      );
    }
    case "tags":
      return <input id={id} className={input} value={Array.isArray(value) ? value.join(", ") : String(value ?? "")} onChange={(e) => onChange(e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} placeholder="Comma separated" />;
    case "color": return <input id={id} type="color" className="h-10 w-16 rounded-lg border border-slate-200" value={String(value || "#2563EB")} onChange={(e) => onChange(e.target.value)} />;
    case "rating":
      return <select id={id} className={input} value={String(value ?? "")} onChange={(e) => onChange(Number(e.target.value))}><option value="">—</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}</select>;
    case "relation": return <RelationSelect f={f} value={value} onChange={onChange} id={id} />;
    default:
      return <input id={id} type={f.type === "email" ? "email" : f.type === "url" ? "url" : f.type === "phone" ? "tel" : "text"} className={input} value={String(value ?? "")} onChange={(e) => onChange(e.target.value.normalize("NFC"))} />;
  }
}

export function RecordForm({ r, initial, onSubmit, onClose }: { r: Resource; initial?: Rec; onSubmit: (v: Record<string, unknown>) => Promise<unknown>; onClose: () => void }) {
  const [v, setV] = useState<Record<string, unknown>>(() => initial ?? Object.fromEntries(r.fields.map((f) => [f.key, f.type === "multiselect" || f.type === "tags" ? [] : f.type === "boolean" ? false : f.key === r.status && f.options ? f.options[0] : ""])));
  const [errors, setErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const missing = r.fields.filter((f) => f.required && (v[f.key] === undefined || v[f.key] === "" || (Array.isArray(v[f.key]) && !(v[f.key] as unknown[]).length))).map((f) => f.label);
    if (f_invalidEmail(r, v)) missing.push("valid email");
    setErrors(missing);
    if (missing.length) return;
    setSaving(true);
    await onSubmit(v);
    setSaving(false);
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/30 backdrop-blur-[2px]" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl" aria-label={`${initial ? "Edit" : "New"} ${r.singular}`}>
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-lg font-semibold">{initial ? `Edit ${r.singular.toLowerCase()}` : `New ${r.singular.toLowerCase()}`}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Close"><Icon name="X" size={18} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
          {errors.length > 0 && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">Fill in: {errors.join(", ")}.</p>}
          <div className="grid gap-4">
            {r.fields.map((f) => (
              <div key={f.key}>
                <label htmlFor={`f-${f.key}`} className="mb-1.5 block text-sm font-medium text-slate-700">{f.label}{f.required && <span className="text-red-500"> *</span>}</label>
                <FieldInput f={f} value={v[f.key]} onChange={(x) => setV((o) => ({ ...o, [f.key]: x }))} />
                {f.help && <p className="mt-1 text-xs text-slate-500">{f.help}</p>}
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">
          <button type="button" onClick={onClose} className={btn.secondary}>Cancel</button>
          <button type="submit" disabled={saving} className={btn.primary}>{saving ? "Saving…" : initial ? "Save changes" : `Create ${r.singular.toLowerCase()}`}</button>
        </div>
      </form>
    </div>
  );
}

function f_invalidEmail(r: Resource, v: Record<string, unknown>) {
  return r.fields.some((f) => f.type === "email" && v[f.key] && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v[f.key])));
}

function Confirm({ text, onYes, onNo }: { text: string; onYes: () => void; onNo: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/30 px-4" onClick={onNo}>
      <div role="alertdialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <p className="font-semibold">{text}</p>
        <p className="mt-1 text-sm text-slate-500">This is recorded in the audit log.</p>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onNo} className={btn.secondary}>Cancel</button>
          <button type="button" onClick={onYes} className="rounded-xl bg-red-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-red-700">Delete</button>
        </div>
      </div>
    </div>
  );
}

function toCSV(r: Resource, rows: Rec[]) {
  const cols = ["id", ...r.fields.map((f) => f.key)];
  const esc = (v: unknown) => `"${(Array.isArray(v) ? v.join("; ") : String(v ?? "")).replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((x) => cols.map((c) => esc(x[c])).join(","))].join("\n");
}

const href = (r: Resource, rec: Rec) => (r.key === "articles" ? `/admin/articles/${rec.id}` : `/admin/${r.key}/${rec.id}`);

export function ResourceList({ rkey }: { rkey: string }) {
  const r = getResource(rkey)!;
  const { rows, create, update, remove } = useCollection(rkey);
  const session = useSession();
  const search = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 }>({ key: "", dir: 1 });
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(25);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<Rec | "new" | null>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const canCreate = can(session.role, "create", r);
  const canEdit = can(session.role, "update", r);
  const canDelete = can(session.role, "delete", r);
  const cols = r.fields.filter((f) => f.list).slice(0, 7);
  const statusField = r.fields.find((f) => f.key === r.status);

  useEffect(() => {
    if (search.get("new") === "1" && canCreate) {
      if (r.key === "articles") router.replace("/admin/articles/new");
      else setEditing("new");
    }
  }, [search, canCreate, r.key, router]);

  const filtered = useMemo(() => {
    let x = rows ?? [];
    const s = q.trim().toLowerCase().normalize("NFC");
    if (s) x = x.filter((rec) => r.fields.some((f) => String(Array.isArray(rec[f.key]) ? (rec[f.key] as unknown[]).join(" ") : rec[f.key] ?? "").toLowerCase().includes(s)));
    if (status !== "all" && r.status) x = x.filter((rec) => rec[r.status!] === status);
    if (sort.key) {
      x = [...x].sort((a, b) => {
        const av = a[sort.key];
        const bv = b[sort.key];
        if (typeof av === "number" && typeof bv === "number") return (av - bv) * sort.dir;
        return String(av ?? "").localeCompare(String(bv ?? "")) * sort.dir;
      });
    }
    return x;
  }, [rows, q, status, sort, r]);
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const shown = filtered.slice(page * size, page * size + size);
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    (rows ?? []).forEach((x) => { if (r.status) m[String(x[r.status])] = (m[String(x[r.status])] ?? 0) + 1; });
    return m;
  }, [rows, r.status]);

  const exportCSV = () => {
    const blob = new Blob(["﻿" + toCSV(r, filtered)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${r.key}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const allSel = shown.length > 0 && shown.every((x) => sel.has(x.id));

  return (
    <div>
      <PageHeader title={r.label} phase={r.phase} ids={r.ids}
        actions={<>
          <button type="button" onClick={exportCSV} className={btn.secondary}><Icon name="Download" size={16} />Export CSV</button>
          {r.key === "articles" && canCreate && <Link href="/admin/articles/new" className={btn.primary}><Icon name="PenLine" size={16} />Write a story</Link>}
          {r.key !== "articles" && !r.readonly && <button type="button" disabled={!canCreate} title={canCreate ? undefined : `${session.role} cannot create here`} onClick={() => setEditing("new")} className={btn.primary}><Icon name="Plus" size={16} />New {r.singular.toLowerCase()}</button>}
        </>}>
        {r.description}
      </PageHeader>

      {statusField?.options && (
        <div className="mb-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => { setStatus("all"); setPage(0); }} className={cx("rounded-full px-3 py-1.5 text-sm", status === "all" ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300")}>All <span className="opacity-70">{rows?.length ?? 0}</span></button>
          {statusField.options.filter((o) => counts[o]).map((o) => (
            <button key={o} type="button" onClick={() => { setStatus(o); setPage(0); }} className={cx("rounded-full px-3 py-1.5 text-sm", status === o ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300")}>{o} <span className="opacity-70">{counts[o]}</span></button>
          ))}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
          <div className="relative min-w-0 flex-1">
            <Icon name="Search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <label htmlFor={`q-${r.key}`} className="sr-only">Search {r.label}</label>
            <input id={`q-${r.key}`} value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder={`Search ${r.label.toLowerCase()}…`} className={cx(input, "pl-9")} />
          </div>
          {sel.size > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-primary-soft/60 px-3 py-1.5 text-sm text-primary-ink">
              {sel.size} selected
              {statusField?.options && canEdit && (
                <select aria-label="Set status for selected" className="rounded-lg border border-blue-200 bg-white px-2 py-1 text-sm" value="" onChange={async (e) => { for (const id of sel) await update(id, { [r.status!]: e.target.value }); setSel(new Set()); }}>
                  <option value="">Set status…</option>
                  {statusField.options.map((o) => <option key={o}>{o}</option>)}
                </select>
              )}
              {canDelete && <button type="button" onClick={() => setConfirm([...sel])} className="rounded-lg px-2 py-1 font-medium text-red-600 hover:bg-white">Delete</button>}
            </div>
          )}
          <span className="ml-auto font-mono text-xs text-slate-400">{filtered.length} of {rows?.length ?? 0}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50/70">
                <th className="w-10 px-3 py-2.5"><input type="checkbox" aria-label="Select all on this page" checked={allSel} onChange={() => setSel(allSel ? new Set() : new Set(shown.map((x) => x.id)))} /></th>
                {cols.map((c) => (
                  <th key={c.key} className="whitespace-nowrap px-3 py-2.5 text-left text-xs font-semibold text-slate-500">
                    <button type="button" className="inline-flex items-center gap-1 hover:text-slate-800" onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key ? (s.dir === 1 ? -1 : 1) : 1 }))}>
                      {c.label}<Icon name="ArrowUpDown" size={12} className={sort.key === c.key ? "text-primary" : "text-slate-300"} />
                    </button>
                  </th>
                ))}
                <th className="px-3 py-2.5"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows === null && <tr><td colSpan={cols.length + 2} className="px-3 py-10 text-center text-slate-400">Loading…</td></tr>}
              {rows !== null && shown.length === 0 && (
                <tr><td colSpan={cols.length + 2} className="px-3 py-12 text-center text-slate-500">
                  {rows.length === 0 ? `No ${r.label.toLowerCase()} yet.` : "Nothing matches. Clear the search or choose All."}
                </td></tr>
              )}
              {shown.map((rec) => {
                const acts = (r.actions ?? []).filter((a) => !a.when || (r.status && a.when.includes(String(rec[r.status]))));
                return (
                  <tr key={rec.id} className="border-t border-slate-100 hover:bg-slate-50/60">
                    <td className="px-3 py-2.5"><input type="checkbox" aria-label={`Select ${titleOf(r.key, rec)}`} checked={sel.has(rec.id)} onChange={() => setSel((s) => { const n = new Set(s); if (n.has(rec.id)) n.delete(rec.id); else n.add(rec.id); return n; })} /></td>
                    {cols.map((c, i) => (
                      <td key={c.key} className="max-w-[22rem] px-3 py-2.5 align-top">
                        {i === 0 ? <Link href={href(r, rec)} className="hover:text-primary-ink"><Cell r={r} f={c} value={rec[c.key]} /></Link> : <Cell r={r} f={c} value={rec[c.key]} />}
                      </td>
                    ))}
                    <td className="whitespace-nowrap px-3 py-2 text-right">
                      {canEdit && acts.slice(0, 1).map((a) => (
                        <button key={a.label} type="button" onClick={() => update(rec.id, a.set)} className={cx("mr-1 rounded-lg px-2 py-1 text-xs font-medium", a.tone === "danger" ? "text-red-600 hover:bg-red-50" : "text-primary-ink hover:bg-primary-soft/60")}>{a.label}</button>
                      ))}
                      {!r.readonly && canEdit && <button type="button" onClick={() => (r.key === "articles" ? router.push(href(r, rec)) : setEditing(rec))} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" aria-label={`Edit ${titleOf(r.key, rec)}`}><Icon name="Pencil" size={15} /></button>}
                      {canDelete && <button type="button" onClick={() => setConfirm([rec.id])} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${titleOf(r.key, rec)}`}><Icon name="Trash2" size={15} /></button>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-3 py-2.5 text-sm text-slate-500">
          <label className="flex items-center gap-2">Rows
            <select className="rounded-lg border border-slate-200 px-2 py-1" value={size} onChange={(e) => { setSize(Number(e.target.value)); setPage(0); }}>{[10, 25, 50, 100].map((n) => <option key={n}>{n}</option>)}</select>
          </label>
          <span className="flex items-center gap-2">
            <button type="button" className={btn.ghost} disabled={page === 0} onClick={() => setPage((p) => p - 1)} aria-label="Previous page"><Icon name="ChevronLeft" size={16} /></button>
            Page {page + 1} of {pages}
            <button type="button" className={btn.ghost} disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)} aria-label="Next page"><Icon name="ChevronRight" size={16} /></button>
          </span>
        </div>
      </div>
      {!canEdit && !r.readonly && <p className="mt-3 text-xs text-slate-500">You are acting as <b>{session.role}</b>, which can view {r.label.toLowerCase()} but not change them. Switch role from the profile menu to test permissions.</p>}
      {r.readonly && <p className="mt-3 text-xs text-slate-500">Read-only: these records are written by the system.</p>}

      {editing && <RecordForm r={r} initial={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} onSubmit={(v) => (editing === "new" ? create(v) : update(editing.id, v))} />}
      {confirm && <Confirm text={`Delete ${confirm.length} ${confirm.length === 1 ? r.singular.toLowerCase() : r.label.toLowerCase()}?`} onNo={() => setConfirm(null)} onYes={async () => { for (const id of confirm) await remove(id); setSel(new Set()); setConfirm(null); }} />}
    </div>
  );
}

export function ResourceDetail({ rkey, id }: { rkey: string; id: string }) {
  const r = getResource(rkey)!;
  const { rows, update, remove } = useCollection(rkey);
  const audit = useCollection("audit");
  const session = useSession();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [raw, setRaw] = useState(false);
  const rec = rows?.find((x) => x.id === id);
  if (rows === null) return <p className="text-slate-400">Loading…</p>;
  if (!rec) return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
      <p className="font-semibold">This {r.singular.toLowerCase()} no longer exists.</p>
      <Link href={`/admin/${r.key}`} className="mt-3 inline-block text-primary-ink hover:underline">Back to {r.label.toLowerCase()}</Link>
    </div>
  );
  const title = titleOf(r.key, rec);
  const acts = (r.actions ?? []).filter((a) => !a.when || (r.status && a.when.includes(String(rec[r.status]))));
  const history = (audit.rows ?? []).filter((a) => a.record === title).slice(0, 12);
  const canEdit = can(session.role, "update", r);
  return (
    <div>
      <nav className="mb-3 text-sm text-slate-500"><Link href={`/admin/${r.key}`} className="hover:text-primary-ink">{r.label}</Link> <span className="mx-1">/</span> <span className="text-slate-700">{r.singular}</span></nav>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight" lang={/[ঀ-৿]/.test(title) ? "bn" : undefined}>{title}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            {r.status && <Pill tone={toneFor(String(rec[r.status]))}>{String(rec[r.status])}</Pill>}
            <span className="font-mono text-xs">{rec.id}</span>
            <span>· updated {fmtDate(rec.updatedAt, true)}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {canEdit && acts.map((a) => <button key={a.label} type="button" onClick={() => update(rec.id, a.set)} className={a.tone === "danger" ? btn.danger : a.tone === "primary" ? btn.primary : btn.secondary}>{a.label}</button>)}
          {!r.readonly && canEdit && <button type="button" onClick={() => setEditing(true)} className={btn.secondary}><Icon name="Pencil" size={15} />Edit</button>}
          {can(session.role, "delete", r) && <button type="button" onClick={() => setConfirm(true)} className={btn.danger}><Icon name="Trash2" size={15} />Delete</button>}
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1fr_22rem]">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
          <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
            {r.fields.map((f) => (
              <div key={f.key} className={cx("min-w-0", f.type === "textarea" && "sm:col-span-2")}>
                <dt className="text-xs font-medium text-slate-500">{f.label}</dt>
                <dd className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-800">{f.type === "textarea" ? String(rec[f.key] || "—") : <Cell r={r} f={f} value={rec[f.key]} />}</dd>
              </div>
            ))}
          </dl>
          <button type="button" onClick={() => setRaw((x) => !x)} className="mt-6 text-xs font-medium text-slate-500 hover:text-primary-ink">{raw ? "Hide" : "Show"} API record (GET /api/v1/{r.key}/{rec.id})</button>
          {raw && <pre className="mt-2 max-h-80 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">{JSON.stringify(rec, null, 2)}</pre>}
        </section>
        <aside className="grid content-start gap-4">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h2 className="mb-3 font-semibold">Activity</h2>
            <ol className="grid gap-3 text-sm">
              {history.map((h) => <li key={h.id} className="border-l-2 border-slate-200 pl-3"><span className="font-medium">{String(h.action)}</span><br /><span className="text-xs text-slate-500">{String(h.actor)} · {fmtDate(h.time, true)}</span></li>)}
              <li className="border-l-2 border-slate-200 pl-3 text-xs text-slate-500">Created {fmtDate(rec.createdAt, true)}</li>
            </ol>
          </section>
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 text-sm text-slate-600">
            <h2 className="mb-1 font-semibold text-slate-900">Plan reference</h2>
            <p className="font-mono text-xs">{r.ids}</p>
          </section>
        </aside>
      </div>
      {editing && <RecordForm r={r} initial={rec} onClose={() => setEditing(false)} onSubmit={(v) => update(rec.id, v)} />}
      {confirm && <Confirm text={`Delete this ${r.singular.toLowerCase()}?`} onNo={() => setConfirm(false)} onYes={async () => { await remove(rec.id); router.push(`/admin/${r.key}`); }} />}
    </div>
  );
}
