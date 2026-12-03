"use client";

// Client data access. The demo uses browser storage seeded with demo data, so
// every screen works without a server. Set NEXT_PUBLIC_DATA_SOURCE=api to use
// the REST API (/api/v1) instead; connect a database by implementing
// lib/store/server.ts against it. Screens do not change.
import { useCallback, useEffect, useState } from "react";
import { getResource, seedRecords, type Rec } from "./index";

export interface DataAdapter {
  list(resource: string): Promise<Rec[]>;
  get(resource: string, id: string): Promise<Rec | undefined>;
  create(resource: string, data: Record<string, unknown>): Promise<Rec>;
  update(resource: string, id: string, patch: Record<string, unknown>): Promise<Rec>;
  remove(resource: string, id: string): Promise<void>;
}

const PREFIX = "tn:data:v1:";
const memory = new Map<string, Rec[]>();
const listeners = new Set<() => void>();
export const emitChange = () => listeners.forEach((l) => l());
export const onChange = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

function read(resource: string): Rec[] {
  if (memory.has(resource)) return memory.get(resource)!;
  let data: Rec[] | null = null;
  try {
    const raw = window.localStorage.getItem(PREFIX + resource);
    if (raw) data = JSON.parse(raw);
  } catch {
    data = null;
  }
  if (!data) {
    const r = getResource(resource);
    data = r ? seedRecords(r) : [];
  } else data = upgrade(resource, data);
  memory.set(resource, data);
  return data;
}

/**
 * One-time updates for demo data a browser saved before a change shipped. Each runs once per browser
 * (remembered in localStorage), so anything the user changes or deletes afterwards stays that way.
 */
const UPGRADES: { id: string; resource: string; run: (rows: Rec[], seeds: Rec[]) => Rec[] }[] = [
  // The True News house photocard becomes the default template…
  { id: "2026-12-truenews-photocard", resource: "card-templates", run: (rows, seeds) => (rows.some((x) => x.id === "ct-truenews") ? rows : [...seeds.filter((x) => x.id === "ct-truenews"), ...rows.map((x) => ({ ...x, isDefault: false }))]) },
  // …and the Bangla Facebook pages and Instagram use it, unless someone already picked another design.
  { id: "2026-12-truenews-photocard", resource: "social-accounts", run: (rows) => rows.map((x) => (({ "sa-fb-bn": "ct-classic", "sa-fb-sports": "ct-bold", "sa-ig": "ct-portrait" }) as Record<string, string>)[x.id] === x.template ? { ...x, template: "ct-truenews" } : x) },
  // Several Pages per network: the demo gains two local Facebook Pages and an English YouTube channel.
  {
    id: "2026-12-multi-pages", resource: "social-accounts",
    run: (rows, seeds) => {
      const add = seeds.filter((x) => ["sa-fb-barishal", "sa-fb-ctg", "sa-yt-en"].includes(String(x.id)) && !rows.some((r) => r.id === x.id));
      const out = rows.map((x) => (x.id === "sa-yt" && x.edition === "Both" ? { ...x, edition: "Bangla" } : x));
      const at = out.findIndex((x) => x.id === "sa-fb-sports");
      return at < 0 ? [...out, ...add] : [...out.slice(0, at + 1), ...add.filter((x) => String(x.id).startsWith("sa-fb")), ...out.slice(at + 1), ...add.filter((x) => !String(x.id).startsWith("sa-fb"))];
    },
  },
];

function upgrade(resource: string, data: Rec[]): Rec[] {
  let out = data;
  for (const u of UPGRADES.filter((x) => x.resource === resource)) {
    const key = `tn:upgrade:${u.id}:${resource}`;
    try {
      if (window.localStorage.getItem(key)) continue;
      const r = getResource(resource);
      out = u.run(out, r ? seedRecords(r) : []);
      window.localStorage.setItem(key, "1");
      window.localStorage.setItem(PREFIX + resource, JSON.stringify(out));
    } catch {
      /* storage blocked: try again next time */
    }
  }
  return out;
}

function write(resource: string, data: Rec[]) {
  memory.set(resource, data);
  try {
    window.localStorage.setItem(PREFIX + resource, JSON.stringify(data));
  } catch {
    /* storage full or blocked: keep in memory */
  }
  emitChange();
}

export function currentActor(): string {
  try {
    const s = JSON.parse(window.localStorage.getItem("tn:session") ?? "null");
    if (s?.name) return `${s.name} (${s.role})`;
  } catch {
    /* ignore */
  }
  return "Demo Editor (Editor-in-Chief)";
}

function logAudit(action: string, resource: string, record: string) {
  if (resource === "audit") return;
  const list = read("audit");
  const now = new Date().toISOString();
  write("audit", [{ id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, createdAt: now, updatedAt: now, time: now, actor: currentActor(), action, resource, record, ip: "this browser" }, ...list].slice(0, 500));
}

const newId = (resource: string) => `${resource.slice(0, 3)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export const localAdapter: DataAdapter = {
  async list(resource) {
    return read(resource);
  },
  async get(resource, id) {
    return read(resource).find((r) => r.id === id);
  },
  async create(resource, data) {
    const now = new Date().toISOString();
    const rec = { ...data, id: (data.id as string) || newId(resource), createdAt: now, updatedAt: now } as Rec;
    write(resource, [rec, ...read(resource)]);
    logAudit("Created", resource, titleOf(resource, rec));
    return rec;
  },
  async update(resource, id, patch) {
    let updated: Rec | undefined;
    const next = read(resource).map((r) => (r.id === id ? (updated = { ...r, ...patch, id, updatedAt: new Date().toISOString() }) : r));
    write(resource, next);
    if (updated) logAudit(`Updated ${Object.keys(patch).join(", ")}`, resource, titleOf(resource, updated));
    return updated as Rec;
  },
  async remove(resource, id) {
    const rec = read(resource).find((r) => r.id === id);
    write(resource, read(resource).filter((r) => r.id !== id));
    if (rec) logAudit("Deleted", resource, titleOf(resource, rec));
  },
};

const json = async (res: Response) => {
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
};

export const apiAdapter: DataAdapter = {
  list: (r) => fetch(`/api/v1/${r}`).then(json).then((d) => d.data),
  get: (r, id) => fetch(`/api/v1/${r}/${id}`).then(json).then((d) => d.data),
  create: (r, data) => fetch(`/api/v1/${r}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }).then(json).then((d) => (emitChange(), d.data)),
  update: (r, id, patch) => fetch(`/api/v1/${r}/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) }).then(json).then((d) => (emitChange(), d.data)),
  remove: (r, id) => fetch(`/api/v1/${r}/${id}`, { method: "DELETE" }).then(json).then(() => emitChange()),
};

export const data: DataAdapter = process.env.NEXT_PUBLIC_DATA_SOURCE === "api" ? apiAdapter : localAdapter;

export function titleOf(resource: string, rec: Rec): string {
  const r = getResource(resource);
  const v = r ? rec[r.title] : rec.id;
  return String(v ?? rec.id);
}

export function resetDemoData() {
  try {
    Object.keys(window.localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => window.localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
  memory.clear();
  emitChange();
}

/** Live collection hook used by every admin screen and by public pages that show admin-managed data. */
export function useCollection(resource: string) {
  const [rows, setRows] = useState<Rec[] | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => data.list(resource).then((r) => alive && setRows([...r]), () => alive && setRows([]));
    load();
    const off = onChange(load);
    return () => {
      alive = false;
      off();
    };
  }, [resource]);
  const create = useCallback((d: Record<string, unknown>) => data.create(resource, d), [resource]);
  const update = useCallback((id: string, p: Record<string, unknown>) => data.update(resource, id, p), [resource]);
  const remove = useCallback((id: string) => data.remove(resource, id), [resource]);
  return { rows, create, update, remove };
}
