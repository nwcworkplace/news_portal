import { NextResponse, type NextRequest } from "next/server";
import { inboxStatus, listTips, saveMedia, saveTip, type InboundMedia } from "@/lib/inbox/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** GET ?since=ISO → new reporter messages and channel status (admin only, see middleware). */
export async function GET(req: NextRequest) {
  const since = req.nextUrl.searchParams.get("since") ?? "";
  return NextResponse.json({ tips: await listTips(since), status: inboxStatus() });
}

/** POST — simulate a reporter message (testing without WhatsApp): { from, fromName, channel, text, media: [{ dataUrl, type, name }] } */
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  const media: InboundMedia[] = [];
  for (const m of (Array.isArray(b.media) ? b.media : []).slice(0, 6)) {
    const match = /^data:([\w/+.-]+);base64,(.+)$/.exec(String(m.dataUrl ?? ""));
    if (!match) continue;
    const bytes = Buffer.from(match[2], "base64");
    if (bytes.length > 4 * 1024 * 1024) continue;
    media.push({ url: await saveMedia(bytes, match[1], String(m.name ?? `file-${media.length}`).replace(/[^\w.-]/g, "_")), type: m.type === "video" ? "video" : m.type === "audio" ? "audio" : "image", mime: match[1] });
  }
  const tip = { id: `sim-${Date.now().toString(36)}`, channel: (["WhatsApp", "Messenger", "Telegram", "Web"].includes(b.channel) ? b.channel : "Simulated") as "Simulated", from: String(b.from ?? "").slice(0, 40), fromName: String(b.fromName ?? "").slice(0, 80), text: String(b.text ?? "").slice(0, 6000), media, receivedAt: new Date().toISOString() };
  await saveTip(tip);
  return NextResponse.json({ tip });
}
