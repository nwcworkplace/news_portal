import "server-only";
import { PLATFORMS, type PlatformId } from "./platforms";

// Social publishing on the server. Access tokens never reach the browser in
// readable form: the server encrypts them (AES-GCM) and the admin stores only
// the sealed value on the account record. Publishing sends the sealed token
// back; only this server can open it.

const enc = new TextEncoder();
const dec = new TextDecoder();

export class SocialError extends Error {
  constructor(message: string, public status = 400, public code = "social_error") {
    super(message);
  }
}

/* ---------- sealing ---------- */

function secret() {
  return process.env.SOCIAL_TOKEN_SECRET || process.env.ADMIN_SESSION_SECRET || (process.env.ADMIN_PASSWORD ? `tn-social:${process.env.ADMIN_PASSWORD}` : "");
}
export const canSeal = () => !!secret();

async function key() {
  const raw = await crypto.subtle.digest("SHA-256", enc.encode(`tn-social-v1:${secret()}`));
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
}
const b64 = (u: Uint8Array) => Buffer.from(u).toString("base64url");
const unb64 = (s: string) => new Uint8Array(Buffer.from(s, "base64url"));

export type Secret = { platform: PlatformId; token: string; refresh?: string; expires?: number; externalId?: string; extra?: Record<string, string> };

export async function sealData(v: unknown): Promise<string> {
  if (!canSeal()) throw new SocialError("Set ADMIN_PASSWORD (or SOCIAL_TOKEN_SECRET) before connecting real accounts.", 400, "no_secret");
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await key(), enc.encode(JSON.stringify(v))));
  return `v1.${b64(iv)}.${b64(ct)}`;
}

export async function unsealData<T>(sealed: string): Promise<T> {
  const [v, iv, ct] = String(sealed).split(".");
  if (v !== "v1" || !iv || !ct) throw new SocialError("This account is not connected. Connect it again.", 400, "not_connected");
  try {
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(iv) }, await key(), unb64(ct));
    return JSON.parse(dec.decode(pt)) as T;
  } catch {
    throw new SocialError("The saved connection can no longer be read (the server secret changed). Connect the account again.", 400, "reconnect");
  }
}

export const seal = (v: Secret) => sealData(v);
export const unseal = (sealed: string) => unsealData<Secret>(sealed);

/* ---------- config ---------- */

const GRAPH = () => `https://graph.facebook.com/${process.env.META_GRAPH_VERSION || "v23.0"}`;
const THREADS = "https://graph.threads.net/v1.0";
const LI_VERSION = () => process.env.LINKEDIN_API_VERSION || "202610";

export function oauthReady(p: PlatformId) {
  const need = PLATFORMS[p].env.filter((e) => e !== "BLOB_READ_WRITE_TOKEN");
  return PLATFORMS[p].connect === "oauth" && need.every((e) => !!process.env[e]);
}
export const blobReady = () => !!process.env.BLOB_READ_WRITE_TOKEN;

export function socialStatus() {
  const platforms = Object.fromEntries(Object.values(PLATFORMS).map((p) => [p.id, { oauth: oauthReady(p.id), token: p.connect === "token", publicImage: p.publicImage ? blobReady() : true }]));
  return { canSeal: canSeal(), blob: blobReady(), platforms };
}

/* ---------- OAuth ---------- */

export type Discovered = { platform: PlatformId; name: string; handle: string; externalId: string; tokenSealed: string };

function redirectUri(origin: string, p: PlatformId) {
  return `${process.env.SITE_URL || origin}/api/social/callback/${p}`;
}

export function authorizeUrl(p: PlatformId, origin: string, state: string, challenge: string) {
  const r = encodeURIComponent(redirectUri(origin, p));
  switch (p) {
    case "facebook":
    case "instagram":
      return `https://www.facebook.com/${process.env.META_GRAPH_VERSION || "v23.0"}/dialog/oauth?client_id=${process.env.META_APP_ID}&redirect_uri=${r}&state=${state}&scope=${encodeURIComponent("pages_show_list,pages_read_engagement,pages_manage_posts,instagram_basic,instagram_content_publish,business_management")}`;
    case "x":
      return `https://x.com/i/oauth2/authorize?response_type=code&client_id=${process.env.X_CLIENT_ID}&redirect_uri=${r}&scope=${encodeURIComponent("tweet.read tweet.write users.read media.write offline.access")}&state=${state}&code_challenge=${challenge}&code_challenge_method=S256`;
    case "linkedin":
      return `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${process.env.LINKEDIN_CLIENT_ID}&redirect_uri=${r}&state=${state}&scope=${encodeURIComponent("w_organization_social r_organization_social rw_organization_admin")}`;
    case "youtube":
      return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${r}&response_type=code&scope=${encodeURIComponent("https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly")}&access_type=offline&prompt=${encodeURIComponent("consent select_account")}&state=${state}&code_challenge=${challenge}&code_challenge_method=S256`;
    case "threads":
      return `https://threads.net/oauth/authorize?client_id=${process.env.THREADS_APP_ID}&redirect_uri=${r}&scope=threads_basic,threads_content_publish&response_type=code&state=${state}`;
    default:
      throw new SocialError("This network is connected with a token, not sign-in.");
  }
}

async function j<T>(res: Response, what: string): Promise<T> {
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }
  if (!res.ok) {
    const b = body as { error?: { message?: string } | string; message?: string; detail?: string; description?: string };
    const msg = typeof b?.error === "object" ? b.error?.message : b?.error || b?.message || b?.detail || b?.description;
    throw new SocialError(`${what} failed (${res.status})${msg ? `: ${msg}` : ""}`, res.status === 401 ? 401 : 502, res.status === 401 ? "reconnect" : "provider_error");
  }
  return body as T;
}

/** Exchanges the sign-in code and returns every account the user can post to (several Pages, Instagram accounts, organisations…). */
export async function finishOAuth(p: PlatformId, code: string, origin: string, verifier: string): Promise<Discovered[]> {
  const redirect = redirectUri(origin, p);
  switch (p) {
    case "facebook":
    case "instagram": {
      const id = process.env.META_APP_ID!;
      const sec = process.env.META_APP_SECRET!;
      const short = await j<{ access_token: string }>(await fetch(`${GRAPH()}/oauth/access_token?client_id=${id}&redirect_uri=${encodeURIComponent(redirect)}&client_secret=${sec}&code=${encodeURIComponent(code)}`), "Facebook sign-in");
      const long = await j<{ access_token: string }>(await fetch(`${GRAPH()}/oauth/access_token?grant_type=fb_exchange_token&client_id=${id}&client_secret=${sec}&fb_exchange_token=${short.access_token}`), "Facebook long-lived token");
      // Every Page the person manages (national and district Pages), following the pages of results.
      type FbPage = { id: string; name: string; access_token: string; instagram_business_account?: { id: string; username?: string } };
      const all: FbPage[] = [];
      let next: string | undefined = `${GRAPH()}/me/accounts?fields=id,name,access_token,instagram_business_account{id,username}&limit=100&access_token=${long.access_token}`;
      for (let i = 0; next && i < 10; i++) {
        const page: { data: FbPage[]; paging?: { next?: string } } = await j<{ data: FbPage[]; paging?: { next?: string } }>(await fetch(next), "Listing Facebook Pages");
        all.push(...page.data);
        next = page.paging?.next;
      }
      const out: Discovered[] = [];
      for (const pg of all) {
        out.push({ platform: "facebook", name: pg.name, handle: `facebook.com/${pg.id}`, externalId: pg.id, tokenSealed: await seal({ platform: "facebook", token: pg.access_token, externalId: pg.id }) });
        const ig = pg.instagram_business_account;
        if (ig) out.push({ platform: "instagram", name: `@${ig.username ?? ig.id} (Instagram)`, handle: `@${ig.username ?? ig.id}`, externalId: ig.id, tokenSealed: await seal({ platform: "instagram", token: pg.access_token, externalId: ig.id }) });
      }
      if (!out.length) throw new SocialError("No Facebook Pages found for this login. You must be an admin of the Page.");
      return out;
    }
    case "x": {
      const basic = Buffer.from(`${process.env.X_CLIENT_ID}:${process.env.X_CLIENT_SECRET}`).toString("base64");
      const tok = await j<{ access_token: string; refresh_token?: string; expires_in?: number }>(
        await fetch("https://api.x.com/2/oauth2/token", { method: "POST", headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, grant_type: "authorization_code", redirect_uri: redirect, code_verifier: verifier, client_id: process.env.X_CLIENT_ID! }) }),
        "X sign-in",
      );
      const me = await j<{ data: { id: string; name: string; username: string } }>(await fetch("https://api.x.com/2/users/me", { headers: { Authorization: `Bearer ${tok.access_token}` } }), "Reading X account");
      return [{ platform: "x", name: `@${me.data.username} (X)`, handle: `@${me.data.username}`, externalId: me.data.id, tokenSealed: await seal({ platform: "x", token: tok.access_token, refresh: tok.refresh_token, expires: Date.now() + (tok.expires_in ?? 7200) * 1000, externalId: me.data.id, extra: { username: me.data.username } }) }];
    }
    case "linkedin": {
      const tok = await j<{ access_token: string; expires_in?: number }>(
        await fetch("https://www.linkedin.com/oauth/v2/accessToken", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirect, client_id: process.env.LINKEDIN_CLIENT_ID!, client_secret: process.env.LINKEDIN_CLIENT_SECRET! }) }),
        "LinkedIn sign-in",
      );
      const h = { Authorization: `Bearer ${tok.access_token}`, "LinkedIn-Version": LI_VERSION(), "X-Restli-Protocol-Version": "2.0.0" };
      const acl = await j<{ elements: { organization: string }[] }>(await fetch("https://api.linkedin.com/rest/organizationAcls?q=roleAssignee&role=ADMINISTRATOR&state=APPROVED", { headers: h }), "Listing LinkedIn Pages");
      const out: Discovered[] = [];
      for (const el of acl.elements) {
        const id = el.organization.split(":").pop()!;
        const org = await j<{ localizedName?: string; vanityName?: string }>(await fetch(`https://api.linkedin.com/rest/organizations/${id}`, { headers: h }), "Reading LinkedIn Page").catch(() => ({ localizedName: `Organisation ${id}`, vanityName: "" }));
        out.push({ platform: "linkedin", name: `${org.localizedName ?? id} (LinkedIn)`, handle: org.vanityName ? `linkedin.com/company/${org.vanityName}` : el.organization, externalId: el.organization, tokenSealed: await seal({ platform: "linkedin", token: tok.access_token, expires: Date.now() + (tok.expires_in ?? 5184000) * 1000, externalId: el.organization }) });
      }
      if (!out.length) throw new SocialError("No LinkedIn Pages found where you are an administrator.");
      return out;
    }
    case "youtube": {
      const tok = await j<{ access_token: string; refresh_token?: string; expires_in?: number }>(
        await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, redirect_uri: redirect, grant_type: "authorization_code", code_verifier: verifier }) }),
        "Google sign-in",
      );
      const ch = await j<{ items?: { id: string; snippet: { title: string; customUrl?: string } }[] }>(await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: { Authorization: `Bearer ${tok.access_token}` } }), "Reading the YouTube channel");
      const out: Discovered[] = [];
      for (const c of ch.items ?? []) out.push({ platform: "youtube", name: `${c.snippet.title} (YouTube)`, handle: c.snippet.customUrl ? `youtube.com/${c.snippet.customUrl}` : `youtube.com/channel/${c.id}`, externalId: c.id, tokenSealed: await seal({ platform: "youtube", token: tok.access_token, refresh: tok.refresh_token, expires: Date.now() + (tok.expires_in ?? 3600) * 1000, externalId: c.id }) });
      if (!out.length) throw new SocialError("This Google account has no YouTube channel.");
      return out;
    }
    case "threads": {
      const short = await j<{ access_token: string; user_id: string }>(
        await fetch("https://graph.threads.net/oauth/access_token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: process.env.THREADS_APP_ID!, client_secret: process.env.THREADS_APP_SECRET!, grant_type: "authorization_code", redirect_uri: redirect, code }) }),
        "Threads sign-in",
      );
      const long = await j<{ access_token: string; expires_in?: number }>(await fetch(`https://graph.threads.net/access_token?grant_type=th_exchange_token&client_secret=${process.env.THREADS_APP_SECRET}&access_token=${short.access_token}`), "Threads long-lived token");
      const me = await j<{ id: string; username: string }>(await fetch(`${THREADS}/me?fields=id,username&access_token=${long.access_token}`), "Reading Threads account");
      return [{ platform: "threads", name: `@${me.username} (Threads)`, handle: `@${me.username}`, externalId: me.id, tokenSealed: await seal({ platform: "threads", token: long.access_token, expires: Date.now() + (long.expires_in ?? 5184000) * 1000, externalId: me.id }) }];
    }
    default:
      throw new SocialError("Unsupported network.");
  }
}

/* ---------- token connections (Telegram, Pinterest, or a pasted token) ---------- */

export async function connectWithToken(p: PlatformId, token: string, externalId: string): Promise<Discovered> {
  token = token.trim();
  externalId = externalId.trim();
  if (!token) throw new SocialError("Paste the token first.");
  switch (p) {
    case "telegram": {
      if (!externalId) throw new SocialError("Enter the channel, e.g. @truenewsbd.");
      const me = await j<{ result: { username: string } }>(await fetch(`https://api.telegram.org/bot${token}/getMe`), "Checking the bot token");
      const chat = await j<{ result: { title?: string; username?: string; id: number } }>(await fetch(`https://api.telegram.org/bot${token}/getChat?chat_id=${encodeURIComponent(externalId)}`), "Finding the channel (is the bot an admin there?)");
      return { platform: "telegram", name: chat.result.title ?? externalId, handle: chat.result.username ? `@${chat.result.username}` : String(chat.result.id), externalId: String(chat.result.username ? `@${chat.result.username}` : chat.result.id), tokenSealed: await seal({ platform: "telegram", token, externalId, extra: { bot: me.result.username } }) };
    }
    case "pinterest": {
      const h = { Authorization: `Bearer ${token}` };
      const me = await j<{ username: string }>(await fetch("https://api.pinterest.com/v5/user_account", { headers: h }), "Checking the Pinterest token");
      let board = externalId;
      if (!board) {
        const boards = await j<{ items: { id: string; name: string }[] }>(await fetch("https://api.pinterest.com/v5/boards?page_size=1", { headers: h }), "Listing boards");
        board = boards.items[0]?.id ?? "";
        if (!board) throw new SocialError("Create a board on Pinterest first.");
      }
      return { platform: "pinterest", name: `${me.username} (Pinterest)`, handle: `pinterest.com/${me.username}`, externalId: board, tokenSealed: await seal({ platform: "pinterest", token, externalId: board }) };
    }
    case "facebook": {
      const pg = await j<{ id: string; name: string }>(await fetch(`${GRAPH()}/me?fields=id,name&access_token=${token}`), "Checking the Page token");
      return { platform: "facebook", name: pg.name, handle: `facebook.com/${pg.id}`, externalId: pg.id, tokenSealed: await seal({ platform: "facebook", token, externalId: pg.id }) };
    }
    case "instagram": {
      if (!externalId) throw new SocialError("Enter the Instagram business account ID.");
      const ig = await j<{ id: string; username: string }>(await fetch(`${GRAPH()}/${externalId}?fields=id,username&access_token=${token}`), "Checking the Instagram account");
      return { platform: "instagram", name: `@${ig.username} (Instagram)`, handle: `@${ig.username}`, externalId: ig.id, tokenSealed: await seal({ platform: "instagram", token, externalId: ig.id }) };
    }
    case "x": {
      const me = await j<{ data: { id: string; username: string } }>(await fetch("https://api.x.com/2/users/me", { headers: { Authorization: `Bearer ${token}` } }), "Checking the X token");
      return { platform: "x", name: `@${me.data.username} (X)`, handle: `@${me.data.username}`, externalId: me.data.id, tokenSealed: await seal({ platform: "x", token, externalId: me.data.id, extra: { username: me.data.username } }) };
    }
    case "linkedin": {
      if (!/^urn:li:organization:\d+$/.test(externalId)) throw new SocialError("Enter the organisation URN, e.g. urn:li:organization:123456.");
      return { platform: "linkedin", name: `LinkedIn Page ${externalId.split(":").pop()}`, handle: externalId, externalId, tokenSealed: await seal({ platform: "linkedin", token, externalId }) };
    }
    case "youtube":
      throw new SocialError("Connect YouTube with “Continue with YouTube” (Google sign-in).");
    case "threads": {
      const me = await j<{ id: string; username: string }>(await fetch(`${THREADS}/me?fields=id,username&access_token=${token}`), "Checking the Threads token");
      return { platform: "threads", name: `@${me.username} (Threads)`, handle: `@${me.username}`, externalId: me.id, tokenSealed: await seal({ platform: "threads", token, externalId: me.id }) };
    }
  }
}

/* ---------- publishing ---------- */

export type PublishInput = { platform: PlatformId; sealed: string; caption: string; image: Buffer; alt: string; link: string; linkPlacement: string; title: string };
export type PublishResult = { id: string; url: string; resealed?: string; note?: string };

async function publicImageUrl(image: Buffer, name: string) {
  if (!blobReady()) throw new SocialError("This network fetches the photocard from a public link. Connect Vercel Blob (BLOB_READ_WRITE_TOKEN) so cards can be hosted.", 400, "needs_blob");
  const { put } = await import("@vercel/blob");
  const r = await put(`social/${new Date().toISOString().slice(0, 10)}/${name}.jpg`, image, { access: "public", contentType: "image/jpeg", addRandomSuffix: true });
  return r.url;
}

async function refreshX(s: Secret): Promise<{ s: Secret; resealed?: string }> {
  if (!s.refresh || !s.expires || s.expires - Date.now() > 120_000) return { s };
  const basic = Buffer.from(`${process.env.X_CLIENT_ID}:${process.env.X_CLIENT_SECRET}`).toString("base64");
  const tok = await j<{ access_token: string; refresh_token?: string; expires_in?: number }>(
    await fetch("https://api.x.com/2/oauth2/token", { method: "POST", headers: { Authorization: `Basic ${basic}`, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: s.refresh, client_id: process.env.X_CLIENT_ID ?? "" }) }),
    "Refreshing the X sign-in",
  );
  const next: Secret = { ...s, token: tok.access_token, refresh: tok.refresh_token ?? s.refresh, expires: Date.now() + (tok.expires_in ?? 7200) * 1000 };
  return { s: next, resealed: await seal(next) };
}

export async function publish(input: PublishInput): Promise<PublishResult> {
  let s = await unseal(input.sealed);
  if (s.platform !== input.platform) throw new SocialError("This connection belongs to another network.");
  const caption = input.linkPlacement === "In caption" && input.link ? `${input.caption}\n\n${input.link}` : input.caption;
  const blob = new Blob([new Uint8Array(input.image)], { type: "image/jpeg" });
  const slug = `${input.platform}-${Date.now()}`;

  switch (input.platform) {
    case "youtube":
      throw new SocialError("YouTube takes videos only: this story has no video.", 400, "video_only");
    case "facebook": {
      const fd = new FormData();
      fd.append("source", blob, `${slug}.jpg`);
      fd.append("caption", caption);
      fd.append("access_token", s.token);
      const r = await j<{ id: string; post_id?: string }>(await fetch(`${GRAPH()}/${s.externalId}/photos`, { method: "POST", body: fd }), "Posting to Facebook");
      const postId = r.post_id ?? r.id;
      let note = "";
      if (input.linkPlacement === "First comment" && input.link) {
        await fetch(`${GRAPH()}/${postId}/comments`, { method: "POST", body: new URLSearchParams({ message: input.link, access_token: s.token }) }).then((x) => (note = x.ok ? "Link added as the first comment." : "Posted, but the link comment failed."));
      }
      return { id: postId, url: `https://www.facebook.com/${postId}`, note };
    }
    case "instagram": {
      const url = await publicImageUrl(input.image, slug);
      const c = await j<{ id: string }>(await fetch(`${GRAPH()}/${s.externalId}/media`, { method: "POST", body: new URLSearchParams({ image_url: url, caption: input.caption, alt_text: input.alt.slice(0, 1000), access_token: s.token }) }), "Preparing the Instagram post");
      const pub = await j<{ id: string }>(await fetch(`${GRAPH()}/${s.externalId}/media_publish`, { method: "POST", body: new URLSearchParams({ creation_id: c.id, access_token: s.token }) }), "Publishing to Instagram");
      const link = await j<{ permalink?: string }>(await fetch(`${GRAPH()}/${pub.id}?fields=permalink&access_token=${s.token}`), "Reading the Instagram link").catch(() => ({ permalink: "" }));
      const note = input.linkPlacement === "First comment" && input.link ? await igComment(pub.id, s.token, input.link) : "";
      return { id: pub.id, url: link.permalink || "https://www.instagram.com/", note };
    }
    case "x": {
      const fresh = await refreshX(s);
      s = fresh.s;
      const fd = new FormData();
      fd.append("media", blob, `${slug}.jpg`);
      fd.append("media_category", "tweet_image");
      const m = await j<{ data?: { id: string }; id?: string; media_id_string?: string }>(await fetch("https://api.x.com/2/media/upload", { method: "POST", headers: { Authorization: `Bearer ${s.token}` }, body: fd }), "Uploading the card to X");
      const mediaId = m.data?.id ?? m.media_id_string ?? m.id;
      const t = await j<{ data: { id: string } }>(
        await fetch("https://api.x.com/2/tweets", { method: "POST", headers: { Authorization: `Bearer ${s.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ text: caption, media: mediaId ? { media_ids: [mediaId] } : undefined }) }),
        "Posting to X",
      );
      return { id: t.data.id, url: `https://x.com/${s.extra?.username ?? "i"}/status/${t.data.id}`, resealed: fresh.resealed };
    }
    case "linkedin": {
      const h = { Authorization: `Bearer ${s.token}`, "LinkedIn-Version": LI_VERSION(), "X-Restli-Protocol-Version": "2.0.0", "Content-Type": "application/json" };
      const init = await j<{ value: { uploadUrl: string; image: string } }>(await fetch("https://api.linkedin.com/rest/images?action=initializeUpload", { method: "POST", headers: h, body: JSON.stringify({ initializeUploadRequest: { owner: s.externalId } }) }), "Preparing the LinkedIn image");
      const up = await fetch(init.value.uploadUrl, { method: "PUT", headers: { Authorization: `Bearer ${s.token}` }, body: blob });
      if (!up.ok) throw new SocialError(`Uploading the card to LinkedIn failed (${up.status}).`, 502);
      const res = await fetch("https://api.linkedin.com/rest/posts", {
        method: "POST",
        headers: h,
        body: JSON.stringify({ author: s.externalId, commentary: caption, visibility: "PUBLIC", distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] }, content: { media: { id: init.value.image, altText: input.alt.slice(0, 4000), title: input.title.slice(0, 200) } }, lifecycleState: "PUBLISHED", isReshareDisabledByAuthor: false }),
      });
      if (!res.ok) await j(res, "Posting to LinkedIn");
      const id = res.headers.get("x-restli-id") ?? "";
      return { id, url: id ? `https://www.linkedin.com/feed/update/${id}` : "https://www.linkedin.com/" };
    }
    case "threads": {
      const url = await publicImageUrl(input.image, slug);
      const c = await j<{ id: string }>(await fetch(`${THREADS}/${s.externalId}/threads`, { method: "POST", body: new URLSearchParams({ media_type: "IMAGE", image_url: url, text: caption, alt_text: input.alt.slice(0, 1000), access_token: s.token }) }), "Preparing the Threads post");
      const pub = await j<{ id: string }>(await fetch(`${THREADS}/${s.externalId}/threads_publish`, { method: "POST", body: new URLSearchParams({ creation_id: c.id, access_token: s.token }) }), "Publishing to Threads");
      const link = await j<{ permalink?: string }>(await fetch(`${THREADS}/${pub.id}?fields=permalink&access_token=${s.token}`), "Reading the Threads link").catch(() => ({ permalink: "" }));
      return { id: pub.id, url: link.permalink || "https://www.threads.net/" };
    }
    case "telegram": {
      const fd = new FormData();
      fd.append("chat_id", s.externalId ?? "");
      fd.append("photo", blob, `${slug}.jpg`);
      fd.append("caption", caption.slice(0, 1024));
      const r = await j<{ result: { message_id: number; chat: { username?: string } } }>(await fetch(`https://api.telegram.org/bot${s.token}/sendPhoto`, { method: "POST", body: fd }), "Posting to Telegram");
      const u = r.result.chat.username;
      return { id: String(r.result.message_id), url: u ? `https://t.me/${u}/${r.result.message_id}` : "https://t.me/" };
    }
    case "pinterest": {
      const r = await j<{ id: string }>(
        await fetch("https://api.pinterest.com/v5/pins", {
          method: "POST",
          headers: { Authorization: `Bearer ${s.token}`, "Content-Type": "application/json" },
          body: JSON.stringify({ board_id: s.externalId, title: input.title.slice(0, 100), description: input.caption.slice(0, 500), link: input.link || undefined, alt_text: input.alt.slice(0, 500), media_source: { source_type: "image_base64", content_type: "image/jpeg", data: input.image.toString("base64") } }),
        }),
        "Pinning to Pinterest",
      );
      return { id: r.id, url: `https://www.pinterest.com/pin/${r.id}/` };
    }
  }
}

async function igComment(mediaId: string, token: string, link: string) {
  const r = await fetch(`${GRAPH()}/${mediaId}/comments`, { method: "POST", body: new URLSearchParams({ message: `বিস্তারিত / Full story: ${link}`, access_token: token }) });
  return r.ok ? "Link added as the first comment." : "Posted, but the link comment failed.";
}

async function refreshGoogle(s: Secret): Promise<{ s: Secret; resealed?: string }> {
  if (!s.refresh || !s.expires || s.expires - Date.now() > 120_000) return { s };
  const tok = await j<{ access_token: string; expires_in?: number }>(
    await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: s.refresh, client_id: process.env.GOOGLE_CLIENT_ID ?? "", client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "" }) }),
    "Refreshing the YouTube sign-in",
  );
  const next: Secret = { ...s, token: tok.access_token, expires: Date.now() + (tok.expires_in ?? 3600) * 1000 };
  return { s: next, resealed: await seal(next) };
}

/** Waits until Meta/Threads has processed an uploaded video container. */
async function waitReady(url: string, field: "status_code" | "status", ms = 120_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const r = await fetch(url);
    const v = r.ok ? String(((await r.json()) as Record<string, unknown>)[field] ?? "") : "";
    if (v === "FINISHED") return;
    if (v === "ERROR" || v === "EXPIRED") throw new SocialError("The network could not process the video.", 502, "video_failed");
    await new Promise((res) => setTimeout(res, 4000));
  }
  throw new SocialError("The network is still processing the video; try again shortly.", 504, "video_timeout");
}

export type VideoInput = { platform: PlatformId; sealed: string; videoUrl: string; title: string; caption: string; link: string; linkPlacement: string; tags: string[]; privacy: "public" | "unlisted" | "private"; lang: "bn" | "en" };

/** Posts a video (reporter clip or story video) that is hosted at a public https URL (Vercel Blob). */
export async function publishVideo(v: VideoInput): Promise<PublishResult> {
  let s = await unseal(v.sealed);
  if (s.platform !== v.platform) throw new SocialError("This connection belongs to another network.");
  if (!/^https:\/\//.test(v.videoUrl)) throw new SocialError("Videos must be hosted online first: connect Vercel Blob (BLOB_READ_WRITE_TOKEN).", 400, "needs_blob");
  const withLink = v.link && v.linkPlacement !== "No link" ? `${v.caption}\n\n${v.lang === "bn" ? "বিস্তারিত" : "Full story"}: ${v.link}` : v.caption;
  switch (v.platform) {
    case "youtube": {
      const fresh = await refreshGoogle(s);
      s = fresh.s;
      const src = await fetch(v.videoUrl);
      if (!src.ok || !src.body) throw new SocialError("Could not read the video file.", 502);
      const type = src.headers.get("content-type") ?? "video/mp4";
      const len = src.headers.get("content-length") ?? "";
      const init = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
        method: "POST",
        headers: { Authorization: `Bearer ${s.token}`, "Content-Type": "application/json; charset=UTF-8", "X-Upload-Content-Type": type, ...(len ? { "X-Upload-Content-Length": len } : {}) },
        body: JSON.stringify({ snippet: { title: v.title.slice(0, 100), description: withLink.slice(0, 4900), tags: v.tags.slice(0, 15), categoryId: "25", defaultLanguage: v.lang, defaultAudioLanguage: v.lang }, status: { privacyStatus: v.privacy, selfDeclaredMadeForKids: false } }),
      });
      if (!init.ok) await j(init, "Starting the YouTube upload");
      const session = init.headers.get("location");
      if (!session) throw new SocialError("YouTube did not return an upload address.", 502);
      const up = await fetch(session, { method: "PUT", headers: { "Content-Type": type, ...(len ? { "Content-Length": len } : {}) }, body: src.body, duplex: "half" } as RequestInit & { duplex: "half" });
      const done = await j<{ id: string }>(up, "Uploading to YouTube");
      return { id: done.id, url: `https://youtu.be/${done.id}`, resealed: fresh.resealed };
    }
    case "facebook": {
      const r = await j<{ id: string }>(await fetch(`${GRAPH()}/${s.externalId}/videos`, { method: "POST", body: new URLSearchParams({ file_url: v.videoUrl, title: v.title.slice(0, 250), description: v.linkPlacement === "In caption" ? withLink : v.caption, access_token: s.token }) }), "Posting the video to Facebook");
      let note = "";
      if (v.linkPlacement === "First comment" && v.link) {
        const c = await fetch(`${GRAPH()}/${r.id}/comments`, { method: "POST", body: new URLSearchParams({ message: `${v.lang === "bn" ? "বিস্তারিত পড়ুন" : "Read more"}: ${v.link}`, access_token: s.token }) });
        note = c.ok ? "Link added as the first comment." : "Posted, but the link comment failed.";
      }
      return { id: r.id, url: `https://www.facebook.com/${r.id}`, note };
    }
    case "instagram": {
      const c = await j<{ id: string }>(await fetch(`${GRAPH()}/${s.externalId}/media`, { method: "POST", body: new URLSearchParams({ media_type: "REELS", video_url: v.videoUrl, caption: v.caption.slice(0, 2200), share_to_feed: "true", access_token: s.token }) }), "Preparing the Instagram reel");
      await waitReady(`${GRAPH()}/${c.id}?fields=status_code&access_token=${s.token}`, "status_code");
      const pub = await j<{ id: string }>(await fetch(`${GRAPH()}/${s.externalId}/media_publish`, { method: "POST", body: new URLSearchParams({ creation_id: c.id, access_token: s.token }) }), "Publishing the Instagram reel");
      const link = await j<{ permalink?: string }>(await fetch(`${GRAPH()}/${pub.id}?fields=permalink&access_token=${s.token}`), "Reading the reel link").catch(() => ({ permalink: "" }));
      const note = v.linkPlacement === "First comment" && v.link ? await igComment(pub.id, s.token, v.link) : "";
      return { id: pub.id, url: link.permalink || "https://www.instagram.com/", note };
    }
    case "threads": {
      const c = await j<{ id: string }>(await fetch(`${THREADS}/${s.externalId}/threads`, { method: "POST", body: new URLSearchParams({ media_type: "VIDEO", video_url: v.videoUrl, text: withLink.slice(0, 500), access_token: s.token }) }), "Preparing the Threads video");
      await waitReady(`${THREADS}/${c.id}?fields=status&access_token=${s.token}`, "status");
      const pub = await j<{ id: string }>(await fetch(`${THREADS}/${s.externalId}/threads_publish`, { method: "POST", body: new URLSearchParams({ creation_id: c.id, access_token: s.token }) }), "Publishing to Threads");
      return { id: pub.id, url: "https://www.threads.net/" };
    }
    case "telegram": {
      const r = await j<{ result: { message_id: number; chat: { username?: string } } }>(await fetch(`https://api.telegram.org/bot${s.token}/sendVideo`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: s.externalId, video: v.videoUrl, caption: withLink.slice(0, 1024), supports_streaming: true }) }), "Posting the video to Telegram");
      const u = r.result.chat.username;
      return { id: String(r.result.message_id), url: u ? `https://t.me/${u}/${r.result.message_id}` : "https://t.me/" };
    }
    default:
      throw new SocialError("This network does not take videos here; the photocard is posted instead.", 400, "no_video");
  }
}
