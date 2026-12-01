"use client";

import { useEffect, useState } from "react";

export type Session = { name: string; role: string };
const KEY = "tn:session";
const DEFAULT: Session = { name: "Demo Editor", role: "Editor-in-Chief" };
const subs = new Set<(s: Session) => void>();

export function getSession(): Session {
  try {
    const s = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (s?.name && s?.role) return s;
  } catch {
    /* ignore */
  }
  return DEFAULT;
}

export function setSession(s: Session) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
  subs.forEach((fn) => fn(s));
}

/** Demo sign-in. In production this comes from company SSO with two-step verification. */
export function useSession(): Session {
  const [s, setS] = useState<Session>(DEFAULT);
  useEffect(() => {
    setS(getSession());
    subs.add(setS);
    return () => {
      subs.delete(setS);
    };
  }, []);
  return s;
}
