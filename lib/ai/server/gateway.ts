import "server-only";
import { cookies } from "next/headers";
import { SESSION_COOKIE, authEnabled, verifySession } from "@/lib/auth";
import { anthropicConfigured } from "./anthropic";
import { elevenConfigured } from "./elevenlabs";
import { openaiConfigured } from "./openai";
import { AiError } from "./types";

/**
 * Live AI is used only when it is safe: an admin password is set and the
 * caller is signed in (or AI_ALLOW_OPEN=true for local development).
 * Otherwise every request is answered by the demo generators, so a public
 * deployment can never spend your API credit.
 */
export async function liveMode(): Promise<{ live: boolean; why: string }> {
  if (process.env.AI_ALLOW_OPEN === "true") return { live: true, why: "AI_ALLOW_OPEN=true (development only)" };
  if (!authEnabled()) return { live: false, why: "Set ADMIN_PASSWORD to turn on live AI (keeps your API keys safe)." };
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!(await verifySession(token))) return { live: false, why: "Sign in to use live AI." };
  return { live: true, why: "Signed in" };
}

export function providers() {
  return { anthropic: anthropicConfigured(), openai: openaiConfigured(), elevenlabs: elevenConfigured() };
}

// Simple per-instance limits. Use a shared store (Redis / Upstash) when running several instances.
const g = globalThis as unknown as { __aiLimits?: Map<string, number[]>; __aiSpend?: { day: string; usd: number } };
const hits: Map<string, number[]> = (g.__aiLimits ??= new Map<string, number[]>());

export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) throw new AiError("Too many AI requests. Please wait a minute.", 429, "rate_limit");
  list.push(now);
  hits.set(key, list);
}

/** Server-side daily spending cap (AI_DAILY_BUDGET_USD, default 20). */
export function checkBudget(addUsd = 0) {
  const day = new Date().toISOString().slice(0, 10);
  const s = (g.__aiSpend ??= { day, usd: 0 });
  if (s.day !== day) {
    s.day = day;
    s.usd = 0;
  }
  const cap = Number(process.env.AI_DAILY_BUDGET_USD ?? 20);
  if (s.usd + addUsd > cap) throw new AiError(`Daily AI budget of $${cap} reached. Raise AI_DAILY_BUDGET_USD or try tomorrow.`, 429, "budget");
}
export function recordSpend(usd: number) {
  checkBudget();
  g.__aiSpend!.usd += usd;
}

export function clientKey(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}
