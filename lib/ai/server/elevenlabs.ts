import "server-only";
import { VOICE_COST_PER_CHAR } from "../config";
import { chunkText } from "./openai";
import { AiError, type Meta } from "./types";

// ElevenLabs text-to-speech (good multilingual voices, including Bangla on recent models).
export const elevenConfigured = () => !!process.env.ELEVENLABS_API_KEY;

export async function elevenSpeech(text: string, voiceId: string): Promise<{ audio: Buffer; meta: Meta }> {
  const model = process.env.ELEVENLABS_MODEL || "eleven_multilingual_v2";
  const voice = voiceId && voiceId !== "set-your-voice-id" ? voiceId : process.env.ELEVENLABS_VOICE_ID;
  if (!voice) throw new AiError("Set an ElevenLabs voice ID in AI settings or ELEVENLABS_VOICE_ID.", 400, "config");
  const started = Date.now();
  const parts: Buffer[] = [];
  for (const chunk of chunkText(text, 2500)) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voice)}?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": String(process.env.ELEVENLABS_API_KEY), "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({ text: chunk, model_id: model }),
    });
    if (!res.ok) throw new AiError(`ElevenLabs error ${res.status}`, res.status === 429 ? 429 : 502, res.status === 429 ? "rate_limit" : "provider");
    parts.push(Buffer.from(await res.arrayBuffer()));
  }
  return { audio: Buffer.concat(parts), meta: { provider: "ElevenLabs", model, tokensIn: 0, tokensOut: 0, cost: Math.round(text.length * VOICE_COST_PER_CHAR.elevenlabs * 10000) / 10000, ms: Date.now() - started, demo: false } };
}
