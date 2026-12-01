"use client";

// Reader-side state for the demo: account, bookmarks, history, follows,
// reading preferences and the metered paywall. Stored in this browser only.
// Replace with the readers API (Auth.js / OTP) when the database is connected.
import { useCallback, useEffect, useState } from "react";

export type Reader = {
  name: string;
  email: string;
  phone: string;
  district: string;
  plan: string; // plan-free, plan-monthly ...
  follows: string[]; // section slugs, district slugs, author slugs, tags
  bookmarks: number[];
  history: number[];
  newsletters: string[];
  push: boolean;
};

export type Prefs = { font: number; theme: "light" | "dark" | "system"; dataSaver: boolean };

const KEY = "tn:reader";
const PREFS = "tn:prefs";
const METER = "tn:meter";
const ev = "tn:reader-change";

function readJSON<T>(k: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(k);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}
function writeJSON(k: string, v: unknown) {
  try {
    window.localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(ev));
}

export const emptyReader: Reader = { name: "", email: "", phone: "", district: "", plan: "plan-free", follows: [], bookmarks: [], history: [], newsletters: [], push: false };

export function useReader() {
  const [reader, setR] = useState<Reader | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const load = () => {
      try {
        const raw = window.localStorage.getItem(KEY);
        setR(raw ? { ...emptyReader, ...JSON.parse(raw) } : null);
      } catch {
        setR(null);
      }
      setReady(true);
    };
    load();
    window.addEventListener(ev, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(ev, load);
      window.removeEventListener("storage", load);
    };
  }, []);
  const save = useCallback((r: Reader | null) => {
    if (r) writeJSON(KEY, r);
    else {
      try {
        window.localStorage.removeItem(KEY);
      } catch {
        /* ignore */
      }
      window.dispatchEvent(new Event(ev));
    }
  }, []);
  const patch = useCallback((p: Partial<Reader>) => {
    const cur = readJSON<Reader>(KEY, emptyReader);
    writeJSON(KEY, { ...cur, ...p });
  }, []);
  const toggle = useCallback((field: "follows" | "bookmarks" | "newsletters", value: string | number) => {
    const cur = readJSON<Reader>(KEY, emptyReader);
    const list = cur[field] as (string | number)[];
    const next = list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
    writeJSON(KEY, { ...cur, [field]: next });
  }, []);
  return { reader, ready, save, patch, toggle, signedIn: !!reader?.email || !!reader?.phone };
}

/** Records a page view in reading history, also when signed out (kept locally). */
export function recordHistory(id: number) {
  const cur = readJSON<Reader>(KEY, emptyReader);
  const hist = [id, ...cur.history.filter((x) => x !== id)].slice(0, 50);
  try {
    if (window.localStorage.getItem(KEY)) writeJSON(KEY, { ...cur, history: hist });
    else window.localStorage.setItem("tn:history", JSON.stringify(hist));
  } catch {
    /* ignore */
  }
}

export function usePrefs() {
  const [prefs, setP] = useState<Prefs>({ font: 0, theme: "light", dataSaver: false });
  useEffect(() => {
    const load = () => setP(readJSON<Prefs>(PREFS, { font: 0, theme: "light", dataSaver: false }));
    load();
    window.addEventListener(ev, load);
    return () => window.removeEventListener(ev, load);
  }, []);
  const set = useCallback((p: Partial<Prefs>) => {
    const next = { ...readJSON<Prefs>(PREFS, { font: 0, theme: "light", dataSaver: false }), ...p };
    writeJSON(PREFS, next);
    applyPrefs(next);
  }, []);
  return { prefs, set };
}

export function applyPrefs(p?: Prefs) {
  const prefs = p ?? readJSON<Prefs>(PREFS, { font: 0, theme: "light", dataSaver: false });
  const root = document.documentElement;
  const dark = prefs.theme === "dark" || (prefs.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.classList.toggle("dark", dark);
  root.style.setProperty("--tn-font-step", String(prefs.font));
}

/** Metered paywall: a number of free premium stories per month, counted in this browser. */
export const FREE_PER_MONTH = 3;
export function meterRead(id: number): { used: number; allowed: boolean } {
  const month = new Date().toISOString().slice(0, 7);
  const m = readJSON<{ month: string; ids: number[] }>(METER, { month, ids: [] });
  const ids = m.month === month ? m.ids : [];
  if (!ids.includes(id) && ids.length < FREE_PER_MONTH) ids.push(id);
  try {
    window.localStorage.setItem(METER, JSON.stringify({ month, ids }));
  } catch {
    /* ignore */
  }
  return { used: ids.length, allowed: ids.includes(id) };
}
