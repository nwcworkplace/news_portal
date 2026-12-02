import { NextResponse, type NextRequest } from "next/server";
import { messengerName, messengerSend, metaSignatureOk, saveMedia, saveTip, type InboundMedia } from "@/lib/inbox/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const ok = sp.get("hub.mode") === "subscribe" && !!process.env.INBOUND_VERIFY_TOKEN && sp.get("hub.verify_token") === process.env.INBOUND_VERIFY_TOKEN;
  return ok ? new NextResponse(sp.get("hub.challenge") ?? "", { status: 200 }) : new NextResponse("Forbidden", { status: 403 });
}

type MsEvent = { sender: { id: string }; timestamp: number; message?: { mid: string; text?: string; is_echo?: boolean; attachments?: { type: string; payload?: { url?: string; coordinates?: { lat: number; long: number } } }[] } };
type MsBody = { object?: string; entry?: { messaging?: MsEvent[] }[] };

/** Messages sent to the newsroom's Facebook Page inbox arrive here. */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!(await metaSignatureOk(raw, req.headers.get("x-hub-signature-256")))) return new NextResponse("Bad signature", { status: 401 });
  const body = JSON.parse(raw || "{}") as MsBody;
  for (const entry of body.entry ?? []) {
    for (const ev of entry.messaging ?? []) {
      const msg = ev.message;
      if (!msg || msg.is_echo) continue;
      const media: InboundMedia[] = [];
      let location: { lat: number; lng: number } | undefined;
      for (const a of msg.attachments ?? []) {
        if (a.type === "location" && a.payload?.coordinates) location = { lat: a.payload.coordinates.lat, lng: a.payload.coordinates.long };
        if (!a.payload?.url) continue;
        try {
          const r = await fetch(a.payload.url);
          const mime = r.headers.get("content-type") ?? "application/octet-stream";
          const kind: InboundMedia["type"] = a.type === "image" ? "image" : a.type === "video" ? "video" : a.type === "audio" ? "audio" : "file";
          media.push({ url: await saveMedia(await r.arrayBuffer(), mime, `${msg.mid.slice(-16)}-${media.length}.${(mime.split("/")[1] || "bin").split(";")[0]}`), type: kind, mime });
        } catch {
          /* skip a file that cannot be fetched */
        }
      }
      await saveTip({ id: msg.mid, channel: "Messenger", from: ev.sender.id, fromName: await messengerName(ev.sender.id).catch(() => ""), text: (msg.text ?? "").trim(), media, location, receivedAt: new Date(ev.timestamp || Date.now()).toISOString() });
      await messengerSend(ev.sender.id, "✅ ট্রু নিউজ: আপনার তথ্য পেয়েছি। খসড়া তৈরি হচ্ছে।").catch(() => null);
    }
  }
  return NextResponse.json({ ok: true });
}
