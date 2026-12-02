import { NextResponse, type NextRequest } from "next/server";
import { messengerSend, whatsappSend } from "@/lib/inbox/server";

export const dynamic = "force-dynamic";

/** POST { channel, to, text } — message a reporter back on WhatsApp or Messenger. */
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => ({}));
  const text = String(b.text ?? "").slice(0, 3000);
  const to = String(b.to ?? "");
  if (!text || !to) return NextResponse.json({ ok: false, note: "Nothing to send." }, { status: 400 });
  const r = b.channel === "WhatsApp" ? await whatsappSend(to, text) : b.channel === "Messenger" ? await messengerSend(to, text) : { ok: false, note: "Simulated message: not sent." };
  return NextResponse.json({ ...r, simulated: !["WhatsApp", "Messenger"].includes(b.channel) });
}
