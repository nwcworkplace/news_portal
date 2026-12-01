"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { adminNav } from "@/lib/admin-nav";
import { PhaseBadge, cx } from "./ui";

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <aside className="border-b border-white/10 bg-ink text-white lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-b-0">
      <div className="flex items-center justify-between px-4 py-4">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="rounded bg-brand px-2 py-1 font-display text-sm font-extrabold leading-none">True<br />News.</span>
          <span className="text-sm font-semibold">Newsroom</span>
        </Link>
        <button type="button" className="rounded border border-white/30 px-2 py-1 text-sm lg:hidden" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen((o) => !o)}>
          Menu
        </button>
      </div>
      <nav id="admin-nav" aria-label="Newsroom" className={cx("px-2 pb-6 lg:block", open ? "block" : "hidden")}>
        {adminNav.map((g) => (
          <div key={g.label} className="mt-3">
            <div className="px-2 text-[0.65rem] font-semibold uppercase tracking-widest text-white/45">{g.label}</div>
            <ul className="mt-1">
              {g.items.map((it) => {
                const active = pathname === it.href;
                return (
                  <li key={it.href}>
                    <Link
                      href={it.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setOpen(false)}
                      className={cx("flex items-center justify-between gap-2 rounded px-2 py-1.5 text-sm", active ? "bg-white/15 font-semibold" : "text-white/80 hover:bg-white/10 hover:text-white")}
                    >
                      <span>{it.label}</span>
                      <PhaseBadge phase={it.phase} short />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <div className="mt-6 border-t border-white/10 px-2 pt-4 text-xs text-white/60">
          <p>P1 = launch · P2 = launch + 1–3 months · P3 = when its trigger is met</p>
          <Link href="/" className="mt-3 inline-block font-semibold text-white hover:underline">← View website (বাংলা)</Link>
          <br />
          <Link href="/en" className="mt-1 inline-block font-semibold text-white hover:underline">← View website (English)</Link>
        </div>
      </nav>
    </aside>
  );
}
