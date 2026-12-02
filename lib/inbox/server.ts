import "server-only";

// Reporter inbox on the server. WhatsApp and Messenger send each message to a
// webhook; we save the text and media (photos, videos, voice notes) and the
// admin picks them up. Storage is Vercel Blob when BLOB_READ_WRITE_TOKEN is set
// (works on Vercel without a database); otherwise memory (development only).

export type InboundMedia = { url: string; type: "image" | "video" | "audio" | "file"; mime: string; name?: string };
export type InboundTip = {
  id: string;
  channel: "WhatsApp" | "Messenger" | "Telegram" | "Web" | "Simulated";
  from: string;
  fromName: string;
  text: string;
  media: InboundMedia[];
  location?: { lat: number; lng: number; name?: string };
  receivedAt: string;
};

const g = globalThis as unknown as { __tnInbox?: InboundTip[] };
const memory = (g.__tnInbox ??= []);
export const blobReady = () => !!process.env.BLOB_READ_WRITE_TOKEN;

export async function saveMedia(bytes: ArrayBuffer | Uint8Array, mime: string, name: string): Promise<string> {
  if (blobReady()) {
    const { put } = await import("@vercel/blob");
    const r = await put(`inbox/media/${new Date().toISOString().slice(0, 10)}/${name}`, Buffer.from(bytes as ArrayBuffer), { access: "public", contentType: mime, addRandomSuffix: true });
    return r.url;
  }
  // Development fallback: keep small files inline.
  const b64 = Buffer.from(bytes as ArrayBuffer).toString("base64");
  return `data:${mime};base64,${b64}`;
}

export async function saveTip(tip: InboundTip) {
  if (blobReady()) {
    const { put } = await import("@vercel/blob");
    await put(`inbox/tips/${tip.receivedAt.replace(/[:.]/g, "-")}-${tip.id}.json`, JSON.stringify(tip), { access: "public", contentType: "application/json", addRandomSuffix: false });
  } else {
    memory.unshift(tip);
    memory.splice(200);
  }
}

/** Tips received after `since` (ISO time), oldest first. */
export async function listTips(since = ""): Promise<InboundTip[]> {
  if (!blobReady()) return memory.filter((t) => t.receivedAt > since).reverse();
  const { list } = await import("@vercel/blob");
  const out: InboundTip[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: "inbox/tips/", cursor, limit: 1000 });
    for (const b of page.blobs) {
      const at = b.pathname.slice("inbox/tips/".length, "inbox/tips/".length + 24);
      if (since && at.replace(/-/g, "") <= since.replace(/[-:.]/g, "")) continue;
      const r = await fetch(b.url, { cache: "no-store" });
      if (r.ok) out.push((await r.json()) as InboundTip);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return out.filter((t) => t.receivedAt > since).sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));
}

/* ---------- signatures ---------- */

/** Meta signs webhook bodies with the app secret (X-Hub-Signature-256). */
export async function metaSignatureOk(raw: string, header: string | null) {
  const secret = process.env.META_APP_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production"; // never accept unsigned calls in production
  if (!header?.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = Buffer.from(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw))).toString("hex");
  const want = header.slice(7);
  if (sig.length !== want.length) return false;
  let d = 0;
  for (let i = 0; i < sig.length; i++) d |= sig.charCodeAt(i) ^ want.charCodeAt(i);
  return d === 0;
}

/* ---------- WhatsApp Cloud API ---------- */

const GRAPH = () => `https://graph.facebook.com/${process.env.META_GRAPH_VERSION || "v23.0"}`;
export const whatsappReady = () => !!process.env.WHATSAPP_TOKEN && !!process.env.WHATSAPP_PHONE_NUMBER_ID;
export const messengerReady = () => !!process.env.MESSENGER_PAGE_TOKEN;

export async function whatsappMedia(id: string): Promise<{ bytes: ArrayBuffer; mime: string }> {
  const h = { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}` };
  const meta = await fetch(`${GRAPH()}/${id}`, { headers: h });
  if (!meta.ok) throw new Error(`WhatsApp media lookup failed (${meta.status})`);
  const m = (await meta.json()) as { url: string; mime_type: string };
  const file = await fetch(m.url, { headers: h });
  if (!file.ok) throw new Error(`WhatsApp media download failed (${file.status})`);
  return { bytes: await file.arrayBuffer(), mime: m.mime_type };
}

export async function whatsappSend(to: string, text: string) {
  if (!whatsappReady()) return { ok: false, note: "WhatsApp is not connected." };
  const r = await fetch(`${GRAPH()}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: text.slice(0, 4000), preview_url: true } }),
  });
  return { ok: r.ok, note: r.ok ? "" : `WhatsApp answered ${r.status}` };
}

/* ---------- Messenger (Facebook Page) ---------- */

export async function messengerSend(psid: string, text: string) {
  if (!messengerReady()) return { ok: false, note: "Messenger is not connected." };
  const r = await fetch(`${GRAPH()}/me/messages?access_token=${process.env.MESSENGER_PAGE_TOKEN}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ recipient: { id: psid }, messaging_type: "RESPONSE", message: { text: text.slice(0, 2000) } }),
  });
  return { ok: r.ok, note: r.ok ? "" : `Messenger answered ${r.status}` };
}

export async function messengerName(psid: string) {
  if (!messengerReady()) return "";
  const r = await fetch(`${GRAPH()}/${psid}?fields=name&access_token=${process.env.MESSENGER_PAGE_TOKEN}`);
  return r.ok ? String(((await r.json()) as { name?: string }).name ?? "") : "";
}

export function inboxStatus() {
  return {
    whatsapp: whatsappReady(),
    messenger: messengerReady(),
    verifyToken: !!process.env.INBOUND_VERIFY_TOKEN,
    signed: !!process.env.META_APP_SECRET,
    blob: blobReady(),
    transcription: !!process.env.OPENAI_API_KEY,
  };
}
