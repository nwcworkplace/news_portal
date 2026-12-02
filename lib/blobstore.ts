"use client";

// Browser file store (IndexedDB) for AI images, audio and video in the demo.
// Records keep a reference like "idb:<id>". In production, upload to S3 / R2 /
// Vercel Blob instead and store the public URL; the screens work the same.
import { stockSrc } from "@/lib/photos";
import { useEffect, useState } from "react";

const DB = "tn-media";
const STORE = "files";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function toBlob(data: Blob | string): Promise<Blob> {
  if (typeof data !== "string") return data;
  const res = await fetch(data);
  return res.blob();
}

/** Saves a Blob or data URL and returns its reference ("idb:…"). */
export async function putFile(data: Blob | string): Promise<string> {
  const blob = await toBlob(data);
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  return `idb:${id}`;
}

export async function getBlob(ref: string): Promise<Blob | null> {
  if (!ref.startsWith("idb:")) return null;
  const db = await open();
  return new Promise((resolve) => {
    const req = db.transaction(STORE).objectStore(STORE).get(ref.slice(4));
    req.onsuccess = () => resolve((req.result as Blob) ?? null);
    req.onerror = () => resolve(null);
  });
}

/** Turns a stored reference (idb:, stock:, data:, https:) into a URL the page can use. */
export function useFileUrl(ref?: string | null) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let revoke: string | null = null;
    let alive = true;
    if (!ref) {
      setUrl(null);
      return;
    }
    if (ref.startsWith("stock:")) {
      setUrl(stockSrc(ref.slice(6)));
      return;
    }
    if (!ref.startsWith("idb:")) {
      setUrl(ref);
      return;
    }
    getBlob(ref).then((b) => {
      if (!alive || !b) return;
      revoke = URL.createObjectURL(b);
      setUrl(revoke);
    });
    return () => {
      alive = false;
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [ref]);
  return url;
}
