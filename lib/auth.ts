// Admin sign-in: a password from ADMIN_PASSWORD and a signed, HttpOnly session
// cookie. Works in middleware (edge) and route handlers (Node) via Web Crypto.
// For a larger team, replace with SSO (Google Workspace / Microsoft Entra) + 2FA.
export const SESSION_COOKIE = "tn_admin";
export const SESSION_HOURS = 12;

const enc = new TextEncoder();

export const authEnabled = () => !!process.env.ADMIN_PASSWORD;
const secret = () => process.env.ADMIN_SESSION_SECRET || `tn-session:${process.env.ADMIN_PASSWORD ?? ""}`;

function b64url(buf: ArrayBuffer) {
  let s = "";
  new Uint8Array(buf).forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(message: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
}

function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function createSession(name: string) {
  const exp = Date.now() + SESSION_HOURS * 3600_000;
  const payload = `${exp}.${encodeURIComponent(name).slice(0, 60)}`;
  return `${payload}.${await hmac(payload)}`;
}

export async function verifySession(token?: string | null): Promise<boolean> {
  if (!token) return false;
  const i = token.lastIndexOf(".");
  if (i < 0) return false;
  const payload = token.slice(0, i);
  const exp = Number(payload.split(".")[0]);
  if (!exp || exp < Date.now()) return false;
  return same(await hmac(payload), token.slice(i + 1));
}

/** Compare a submitted password with ADMIN_PASSWORD without leaking timing. */
export async function passwordMatches(input: string) {
  const want = process.env.ADMIN_PASSWORD ?? "";
  if (!want) return false;
  return same(await hmac(`pw:${input}`), await hmac(`pw:${want}`));
}
