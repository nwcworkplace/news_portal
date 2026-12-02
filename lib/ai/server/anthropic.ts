import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { CLAUDE_MODELS, DEFAULT_CLAUDE_MODEL, tokenCost } from "../config";
import { EFFORT, SYSTEM, schemas, userPrompt, type TaskName, type TextInputT } from "../tasks";
import { AiError, type TextResult } from "./types";

let client: Anthropic | null = null;
function getClient() {
  // Reads ANTHROPIC_API_KEY from the environment. Never sent to the browser.
  client ??= new Anthropic();
  return client;
}

export const anthropicConfigured = () => !!process.env.ANTHROPIC_API_KEY;

/** Models that accept the server-side refusal fallback ("default" routing). */
const FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-sonnet-5-5"]);

type ImageBlock = { type: "image"; source: { type: "url"; url: string } | { type: "base64"; media_type: "image/jpeg" | "image/png" | "image/webp" | "image/gif"; data: string } };
function imageBlock(src: string): ImageBlock {
  const m = /^data:(image\/(?:jpeg|png|webp|gif));base64,(.+)$/.exec(src);
  return m ? { type: "image", source: { type: "base64", media_type: m[1] as "image/jpeg", data: m[2] } } : { type: "image", source: { type: "url", url: src } };
}

/** `images`: photos to look at with the task (reporter photos); public https URLs or data URLs. */
export async function claudeText(task: TaskName, input: TextInputT, model?: string, images: string[] = []): Promise<TextResult> {
  const m = CLAUDE_MODELS.some((x) => x.id === model) ? (model as string) : DEFAULT_CLAUDE_MODEL;
  const started = Date.now();
  try {
    const res = await getClient().beta.messages.parse({
      model: m,
      max_tokens: 16000,
      // Stable newsroom rules first and cached; per-request inputs go in the user turn.
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: images.length ? [...images.slice(0, 4).map(imageBlock), { type: "text" as const, text: userPrompt(task, input) }] : userPrompt(task, input) }],
      output_config: { effort: EFFORT[task], format: betaZodOutputFormat(schemas[task]) },
      // If Claude declines on safety grounds, the API retries on a suitable fallback model.
      ...(FALLBACK_MODELS.has(m) ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
    });
    if (res.stop_reason === "refusal") {
      const why = res.stop_details?.explanation ?? "The model declined this request.";
      throw new AiError(why, 422, "refused");
    }
    if (res.stop_reason === "max_tokens") throw new AiError("The answer was cut off (max tokens). Try a shorter length.", 502, "truncated");
    if (!res.parsed_output) throw new AiError("The model's answer did not match the expected format.", 502, "invalid_output");
    const tokensIn = (res.usage.input_tokens ?? 0) + (res.usage.cache_read_input_tokens ?? 0) + (res.usage.cache_creation_input_tokens ?? 0);
    const tokensOut = res.usage.output_tokens ?? 0;
    return {
      output: res.parsed_output,
      meta: { provider: "Claude (Anthropic)", model: res.model ?? m, tokensIn, tokensOut, cost: tokenCost(m, tokensIn, tokensOut), ms: Date.now() - started, demo: false },
    };
  } catch (e) {
    if (e instanceof AiError) throw e;
    if (e instanceof Anthropic.AuthenticationError) throw new AiError("The Anthropic API key was rejected. Check ANTHROPIC_API_KEY.", 502, "auth");
    if (e instanceof Anthropic.RateLimitError) throw new AiError("Claude rate limit reached. Try again in a minute.", 429, "rate_limit");
    if (e instanceof Anthropic.BadRequestError) throw new AiError(`Claude rejected the request: ${e.message}`, 400, "bad_request");
    if (e instanceof Anthropic.APIError) throw new AiError(`Claude error ${e.status ?? ""}: ${e.message}`, 502, "provider");
    throw new AiError(e instanceof Error ? e.message : "Unknown error calling Claude", 502, "provider");
  }
}
