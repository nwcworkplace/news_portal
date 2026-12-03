"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { recordHref } from "@/lib/cms-nav";
import { can, getResource, type Field as F, type Rec, type Resource } from "@/lib/store";
import { titleOf, useCollection } from "@/lib/store/client";
import { useSession } from "@/lib/store/session";
import { aiSpecFor, GenerateWithAi, recordContext } from "./ai-field";
import { Icon } from "./icons";
import { Button, Card, confirmBox, cx, Drawer, Empty, Field, fmtDT, inputCls, PageHeader, Pill, toast, toneFor } from "./ui";

const PAGE = 25;

function RelName({ resource, id }: { resource: string; id: string }) {
  const { rows } = useCollection(resource);
  const rec = (rows ?? []).find((r) => r.id === id);
  return <>{rec ? titleOf(resource, rec) : id || "—"}</>;
}

export function Cell({ f, v }: { f: F; v: unknown }) {
  if (v === undefined || v === null || v === "") return <span className="text-slate-300">—</span>;
  switch (f.type) {
    case "boolean":
      return v ? <Icon name="Check" size={16} className="text-mint" /> : <span className="text-slate-300">—</span>;
    case "select":
      return <Pill tone={toneFor(String(v))}>{String(v)}</Pill>;
    case "multiselect":
    case "tags":
      return <span className="flex flex-wrap gap-1">{(Array.isArray(v) ? v : String(v).split(",")).slice(0, 4).map((x) => <Pill key={String(x)}>{String(x)}</Pill>)}</span>;
    case "money":
      return <span className="tabular-nums">{/USD/.test(f.label) ? `$${Number(v).toFixed(Number(v) < 1 ? 4 : 2)}` : `৳${Number(v).toLocaleString("en-IN")}`}</span>;
    case "percent":
      return <span className="tabular-nums">{Number(v)}%</span>;
    case "number":
      return <span className="tabular-nums">{Number(v).toLocaleString("en-IN")}</span>;
    case "datetime":
      return <span className="whitespace-nowrap">{fmtDT(v)}</span>;
    case "relation":
      return <RelName resource={f.relation!} id={String(v)} />;
    case "color":
      return <span className="inline-flex items-center gap-1.5"><i className="h-3.5 w-3.5 rounded" style={{ background: String(v) }} />{String(v)}</span>;
    case "url":
      return <a href={String(v)} target="_blank" rel="noopener noreferrer" className="text-primary-ink hover:underline">{String(v).replace(/^https?:\/\//, "").slice(0, 32)}</a>;
    case "rating":
      return <span>{"★".repeat(Number(v))}<span className="text-slate-300">{"★".repeat(Math.max(0, 5 - Number(v)))}</span></span>;
    default:
      return <span className="line-clamp-2">{String(v)}</span>;
  }
}

export function FieldInput({ f, value, onChange }: { f: F; value: unknown; onChange: (v: unknown) => void }) {
  const id = `f-${f.key}`;
  const opts = useCollection(f.type === "relation" ? f.relation! : "__none__");
  switch (f.type) {
    case "textarea":
      return <textarea id={id} rows={f.key === "body" ? 10 : 4} className={inputCls} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
    case "number":
    case "money":
    case "percent":
    case "rating":
      return <input id={id} type="number" step="any" className={inputCls} value={value === undefined || value === null ? "" : String(value)} onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))} />;
    case "select":
      return <select id={id} className={inputCls} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}><option value="">—</option>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>;
    case "multiselect": {
      const v = Array.isArray(value) ? (value as string[]) : [];
      return <div className="flex flex-wrap gap-1.5">{f.options!.map((o) => <button key={o} type="button" onClick={() => onChange(v.includes(o) ? v.filter((x) => x !== o) : [...v, o])} className={cx("rounded-full border px-2.5 py-1 text-xs", v.includes(o) ? "border-primary bg-primary-soft text-primary-ink" : "border-slate-200 text-slate-600 hover:border-slate-300")}>{o}</button>)}</div>;
    }
    case "tags":
      return <input id={id} className={inputCls} value={Array.isArray(value) ? (value as string[]).join(", ") : String(value ?? "")} onChange={(e) => onChange(e.target.value.split(",").map((x) => x.trim()).filter(Boolean))} placeholder="Comma-separated" />;
    case "boolean":
      return <label className="inline-flex items-center gap-2 text-sm"><input id={id} type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-primary" />Yes</label>;
    case "date":
      return <input id={id} type="date" className={inputCls} value={String(value ?? "").slice(0, 10)} onChange={(e) => onChange(e.target.value)} />;
    case "datetime":
      return <input id={id} type="datetime-local" className={inputCls} value={String(value ?? "").slice(0, 16)} onChange={(e) => onChange(e.target.value)} />;
    case "color":
      return <input id={id} type="color" className="h-10 w-20 rounded-lg border border-slate-200" value={String(value || "#2563EB")} onChange={(e) => onChange(e.target.value)} />;
    case "relation":
      return <select id={id} className={inputCls} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}><option value="">—</option>{(opts.rows ?? []).map((r) => <option key={r.id} value={r.id}>{titleOf(f.relation!, r)}</option>)}</select>;
    default:
      return <input id={id} type={f.type === "email" ? "email" : f.type === "url" ? "url" : f.type === "phone" ? "tel" : "text"} className={inputCls} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />;
  }
}

export function RecordForm({ r, initial, onSave, onCancel }: { r: Resource; initial?: Rec; onSave: (v: Record<string, unknown>) => Promise<void>; onCancel: () => void }) {
  const [v, setV] = useState<Record<string, unknown>>(() => initial ?? Object.fromEntries(r.fields.filter((f) => f.type === "select" && f.key === r.status).map((f) => [f.key, f.options?.[0] ?? ""])));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const errs: Record<string, string> = {};
        for (const f of r.fields) {
          const x = v[f.key];
          if (f.required && (x === undefined || x === "" || (Array.isArray(x) && !x.length))) errs[f.key] = "Required";
          if (f.type === "email" && x && !/^\S+@\S+\.\S+$/.test(String(x))) errs[f.key] = "Not a valid email";
          if (f.type === "url" && x && !/^(https?:\/\/|\/)/.test(String(x))) errs[f.key] = "Start with https:// or /";
        }
        setErrors(errs);
        if (Object.keys(errs).length) return;
        setBusy(true);
        await onSave(v);
        setBusy(false);
      }}
    >
      {r.fields.map((f) => {
        const spec = aiSpecFor(r.key, f.key, f.type);
        const setField = (x: unknown) => setV((o) => ({ ...o, [f.key]: x }));
        return (
          <Field key={f.key} label={f.label} required={f.required} hint={errors[f.key] ? <span className="text-red-600">{errors[f.key]}</span> : f.help}
            action={spec ? <GenerateWithAi spec={{ ...spec, label: spec.list || /^(Title|Name|Description|Summary|Caption|Body)$/.test(spec.label) ? f.label : spec.label }} context={() => recordContext(r, v)} value={v[f.key]} onResult={setField} /> : undefined}>
            <FieldInput f={f} value={v[f.key]} onChange={setField} />
          </Field>
        );
      })}
      <div className="sticky bottom-0 -mx-5 flex gap-2 border-t border-slate-100 bg-white px-5 py-3">
        <Button type="submit" tone="primary" busy={busy} icon="Save">Save</Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}

function csv(r: Resource, rows: Rec[]) {
  const cols = ["id", ...r.fields.map((f) => f.key)];
  const esc = (x: unknown) => `"${(Array.isArray(x) ? x.join("; ") : String(x ?? "")).replace(/"/g, '""')}"`;
  const body = [cols.join(","), ...rows.map((row) => cols.map((c) => esc(row[c])).join(","))].join("\n");
  const blob = new Blob(["﻿" + body], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${r.key}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}

export function ResourceList({ rkey, actions }: { rkey: string; actions?: React.ReactNode }) {
  const r = getResource(rkey)!;
  const { rows, create, update, remove } = useCollection(rkey);
  const session = useSession();
  const sp = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 }>({ key: "updatedAt", dir: -1 });
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<string[]>([]);
  const [form, setForm] = useState(false);
  useEffect(() => {
    if (sp.get("new") === "1") setForm(true);
  }, [sp]);
  const listFields = r.fields.filter((f) => f.list).slice(0, 7);
  const statusField = r.status ? r.fields.find((f) => f.key === r.status) : undefined;
  const all = rows ?? [];
  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    let x = all.filter((row) => (!status || String(row[r.status!]) === status) && (!s || JSON.stringify(row).toLowerCase().includes(s)));
    x = [...x].sort((a, b) => {
      const av = a[sort.key], bv = b[sort.key];
      const c = typeof av === "number" && typeof bv === "number" ? av - bv : String(av ?? "").localeCompare(String(bv ?? ""));
      return c * sort.dir;
    });
    return x;
  }, [all, q, status, sort, r.status]);
  const pageRows = filtered.slice(page * PAGE, page * PAGE + PAGE);
  const canCreate = can(session.role, "create", r);
  const canEdit = can(session.role, "update", r);
  const canDelete = can(session.role, "delete", r);
  const counts = statusField?.type === "select" ? statusField.options!.map((o) => [o, all.filter((x) => x[r.status!] === o).length] as const).filter(([, n]) => n) : [];

  return (
    <div>
      <PageHeader title={r.label} icon={r.icon} sub={r.description} actions={<>{actions}<Button icon="Download" onClick={() => csv(r, filtered)}>Export CSV</Button>{canCreate && <Button tone="primary" icon="Plus" onClick={() => (rkey === "articles" ? router.push("/admin/stories/new") : setForm(true))}>New {r.singular.toLowerCase()}</Button>}</>} />
      {!canCreate && !r.readonly && <p className="mb-3 text-xs text-slate-500">Your role ({session.role}) can view but not change {r.label.toLowerCase()}.</p>}
      <Card pad={false}>
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
          <div className="relative min-w-[14rem] flex-1">
            <Icon name="Search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder={`Search ${r.label.toLowerCase()}…`} className={cx(inputCls, "pl-9")} aria-label="Search" />
          </div>
          {counts.length > 0 && (
            <div className="flex flex-wrap gap-1">
              <button type="button" onClick={() => setStatus("")} className={cx("rounded-full px-2.5 py-1 text-xs font-medium", !status ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600")}>All {all.length}</button>
              {counts.map(([o, n]) => <button key={o} type="button" onClick={() => { setStatus(o); setPage(0); }} className={cx("rounded-full px-2.5 py-1 text-xs font-medium", status === o ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600")}>{o} {n}</button>)}
            </div>
          )}
        </div>
        {sel.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-primary-soft/40 px-3 py-2 text-sm">
            <b>{sel.length} selected</b>
            {statusField?.type === "select" && canEdit && <select aria-label="Set status" className="rounded-lg border border-slate-200 px-2 py-1 text-sm" value="" onChange={async (e) => { for (const id of sel) await update(id, { [r.status!]: e.target.value }); toast(`Updated ${sel.length} records`); setSel([]); }}><option value="">Set {statusField.label.toLowerCase()}…</option>{statusField.options!.map((o) => <option key={o}>{o}</option>)}</select>}
            {canDelete && <Button size="sm" tone="danger" icon="Trash2" onClick={async () => { if (!(await confirmBox(`Delete ${sel.length} records?`, { ok: "Delete", danger: true }))) return; for (const id of sel) await remove(id); toast(`Deleted ${sel.length} records`); setSel([]); }}>Delete</Button>}
            <Button size="sm" tone="ghost" onClick={() => setSel([])}>Clear</Button>
          </div>
        )}
        {rows === null ? <p className="p-6 text-sm text-slate-500">Loading…</p> : filtered.length === 0 ? (
          <div className="p-6"><Empty title={all.length ? "Nothing matches" : `No ${r.label.toLowerCase()} yet`}>{all.length ? "Try another search or filter." : canCreate ? "Create the first one with the button above." : ""}</Empty></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="w-10 px-3 py-2.5"><input type="checkbox" aria-label="Select all" checked={pageRows.length > 0 && pageRows.every((x) => sel.includes(x.id))} onChange={(e) => setSel(e.target.checked ? pageRows.map((x) => x.id) : [])} className="accent-primary" /></th>
                  {listFields.map((f) => (
                    <th key={f.key} className="px-3 py-2.5 font-medium">
                      <button type="button" onClick={() => setSort((s) => ({ key: f.key, dir: s.key === f.key ? (-s.dir as 1 | -1) : 1 }))} className="inline-flex items-center gap-1 hover:text-slate-900">{f.label}{sort.key === f.key && <Icon name="ArrowUpDown" size={12} />}</button>
                    </th>
                  ))}
                  <th className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row) => {
                  const act = r.actions?.find((a) => !a.when || a.when.includes(String(row[r.status ?? ""])));
                  const actOk = act && canEdit && (act.set.status !== "Published" || can(session.role, "publish", r));
                  return (
                    <tr key={row.id} className="border-b border-slate-50 hover:bg-slate-50/60">
                      <td className="px-3 py-2.5"><input type="checkbox" aria-label="Select" checked={sel.includes(row.id)} onChange={(e) => setSel((s) => (e.target.checked ? [...s, row.id] : s.filter((x) => x !== row.id)))} className="accent-primary" /></td>
                      {listFields.map((f, i) => (
                        <td key={f.key} className="max-w-[22rem] px-3 py-2.5 align-top">
                          {i === 0 ? <Link href={recordHref(rkey, row.id)} className="font-medium text-slate-900 hover:text-primary-ink"><Cell f={f} v={row[f.key]} /></Link> : <Cell f={f} v={row[f.key]} />}
                        </td>
                      ))}
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        {actOk && <Button size="sm" tone={act.tone === "danger" ? "danger" : act.tone === "primary" ? "primary" : "secondary"} onClick={async () => { await update(row.id, act.set); toast(`${act.label}: ${titleOf(rkey, row)}`); }}>{act.label}</Button>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {filtered.length > PAGE && (
          <div className="flex items-center justify-between border-t border-slate-100 px-3 py-2 text-sm text-slate-500">
            <span>{page * PAGE + 1}–{Math.min(filtered.length, (page + 1) * PAGE)} of {filtered.length}</span>
            <span className="flex gap-1"><Button size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)} icon="ChevronLeft">Prev</Button><Button size="sm" disabled={(page + 1) * PAGE >= filtered.length} onClick={() => setPage((p) => p + 1)}>Next</Button></span>
          </div>
        )}
      </Card>
      <Drawer open={form} onClose={() => setForm(false)} title={`New ${r.singular.toLowerCase()}`}>
        <RecordForm r={r} onCancel={() => setForm(false)} onSave={async (v) => { const rec = await create(v); setForm(false); toast(`Created ${titleOf(rkey, rec)}`); }} />
      </Drawer>
    </div>
  );
}

export function RecordView({ rkey, id }: { rkey: string; id: string }) {
  const r = getResource(rkey)!;
  const { rows, update, remove } = useCollection(rkey);
  const audit = useCollection("audit");
  const session = useSession();
  const router = useRouter();
  const [edit, setEdit] = useState(false);
  const [json, setJson] = useState(false);
  if (rows === null) return <p className="text-sm text-slate-500">Loading…</p>;
  const rec = rows.find((x) => x.id === id);
  if (!rec) return <Empty title="Not found">This record does not exist in this browser's demo data. <Link className="text-primary-ink underline" href={`/admin/${rkey}`}>Back to {r.label}</Link></Empty>;
  const title = titleOf(rkey, rec);
  const canEdit = can(session.role, "update", r);
  const history = (audit.rows ?? []).filter((a) => a.resource === rkey && a.record === title).slice(0, 12);
  return (
    <div>
      <PageHeader title={title} icon={r.icon} sub={<Link href={`/admin/${rkey}`} className="text-primary-ink hover:underline">← {r.label}</Link>}
        actions={<>
          {canEdit && r.actions?.filter((a) => !a.when || a.when.includes(String(rec[r.status ?? ""]))).map((a) => <Button key={a.label} tone={a.tone === "danger" ? "danger" : a.tone === "primary" ? "primary" : "secondary"} onClick={async () => { await update(id, a.set); toast(a.label); }}>{a.label}</Button>)}
          {canEdit && <Button icon="PenLine" onClick={() => setEdit(true)}>Edit</Button>}
          {can(session.role, "delete", r) && <Button tone="danger" icon="Trash2" onClick={async () => { if (!(await confirmBox(`Delete "${title}"?`, { ok: "Delete", danger: true }))) return; await remove(id); toast("Deleted"); router.push(`/admin/${rkey}`); }}>Delete</Button>}
        </>} />
      <div className="grid gap-5 xl:grid-cols-[1fr_22rem]">
        <Card title="Details" action={<Button size="sm" tone="ghost" icon="Code2" onClick={() => setJson((x) => !x)}>{json ? "Fields" : "API JSON"}</Button>}>
          {json ? <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">{JSON.stringify(rec, null, 2)}</pre> : (
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {r.fields.map((f) => (
                <div key={f.key} className={f.type === "textarea" ? "sm:col-span-2" : ""}>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">{f.label}</dt>
                  <dd className="mt-1 whitespace-pre-wrap text-sm text-slate-900">{f.type === "textarea" ? String(rec[f.key] ?? "—") : <Cell f={f} v={rec[f.key]} />}</dd>
                </div>
              ))}
            </dl>
          )}
        </Card>
        <Card title="History">
          <p className="mb-2 text-xs text-slate-500">Created {fmtDT(rec.createdAt)} · updated {fmtDT(rec.updatedAt)}</p>
          {history.length ? <ul className="grid gap-2 text-sm">{history.map((h) => <li key={h.id} className="rounded-lg bg-slate-50 px-3 py-2"><b>{String(h.action)}</b><span className="block text-xs text-slate-500">{String(h.actor)} · {fmtDT(h.time)}</span></li>)}</ul> : <p className="text-sm text-slate-500">No changes recorded yet.</p>}
        </Card>
      </div>
      <Drawer open={edit} onClose={() => setEdit(false)} title={`Edit ${r.singular.toLowerCase()}`}>
        <RecordForm r={r} initial={rec} onCancel={() => setEdit(false)} onSave={async (v) => { await update(id, v); setEdit(false); toast("Saved"); }} />
      </Drawer>
    </div>
  );
}
