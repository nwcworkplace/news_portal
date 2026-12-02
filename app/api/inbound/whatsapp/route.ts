import { NextResponse, type NextRequest } from "next/server";
import { metaSignatureOk, saveMedia, saveTip, whatsappMedia, whatsappSend, type InboundMedia } from "@/lib/inbox/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Meta checks the webhook once with GET (hub.challenge). Token: INBOUND_VERIFY_TOKEN. */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const ok = sp.get("hub.mode") === "subscribe" && !!process.env.INBOUND_VERIFY_TOKEN && sp.get("hub.verify_token") === process.env.INBOUND_VERIFY_TOKEN;
  return ok ? new NextResponse(sp.get("hub.challenge") ?? "", { status: 200 }) : new NextResponse("Forbidden", { status: 403 });
}

type WaMsg = { id: string; from: string; timestamp: string; type: string; text?: { body: string }; image?: { id: string; caption?: string; mime_type?: string }; video?: { id: string; caption?: string; mime_type?: string }; audio?: { id: string; mime_type?: string }; document?: { id: string; caption?: string; filename?: string; mime_type?: string }; location?: { latitude: number; longitude: number; name?: string } };
type WaBody = { entry?: { changes?: { value?: { contacts?: { wa_id: string; profile?: { name?: string } }[]; messages?: WaMsg[] } }[] }[] };

/** Each message a reporter sends to the newsroom's WhatsApp number arrives here. */
export async function POST(req: NextRequest) {
  const raw = await req.text();
  if (!(await metaSignatureOk(raw, req.headers.get("x-hub-signature-256")))) return new NextResponse("Bad signature", { status: 401 });
  const body = JSON.parse(raw || "{}") as WaBody;
  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const v = change.value ?? {};
      for (const m of v.messages ?? []) {
        const name = v.contacts?.find((c) => c.wa_id === m.from)?.profile?.name ?? "";
        const media: InboundMedia[] = [];
        let text = m.text?.body ?? "";
        const file = m.image ?? m.video ?? m.audio ?? m.document;
        if (file) {
          try {
            const { bytes, mime } = await whatsappMedia(file.id);
            const kind: InboundMedia["type"] = m.image ? "image" : m.video ? "video" : m.audio ? "audio" : "file";
            const ext = (mime.split("/")[1] || "bin").split(";")[0];
            media.push({ url: await saveMedia(bytes, mime, `${m.id}.${ext}`), type: kind, mime, name: m.document?.filename });
          } catch (e) {
            text += `\n[Media could not be downloaded: ${e instanceof Error ? e.message : "error"}]`;
          }
          const cap = (file as { caption?: string }).caption;
          if (cap) text = [text, cap].filter(Boolean).join("\n");
        }
        await saveTip({
          id: m.id, channel: "WhatsApp", from: m.from, fromName: name, text: text.trim(), media,
          location: m.location ? { lat: m.location.latitude, lng: m.location.longitude, name: m.location.name } : undefined,
          receivedAt: new Date(Number(m.timestamp) * 1000 || Date.now()).toISOString(),
        });
        // Quick acknowledgement so the reporter knows it arrived.
        await whatsappSend(m.from, "✅ ট্রু নিউজ: আপনার তথ্য পেয়েছি। খসড়া তৈরি হচ্ছে, প্রকাশ হলে লিংক পাঠাব।").catch(() => null);
      }
    }
  }
  // Always 200 so Meta does not retry endlessly.
  return NextResponse.json({ ok: true });
}
