// Shared AI configuration (browser and server): models, price estimates,
// newsroom policy and the settings an admin can change.

export type Lang = "bn" | "en";
export type TextProvider = "anthropic" | "openai";
export type VoiceProvider = "openai" | "elevenlabs" | "browser";
export type VideoProvider = "scenes" | "sora";

export const CLAUDE_MODELS = [
  { id: "claude-opus-5-5", label: "Claude Opus 5.5 (best quality, default)" },
  { id: "claude-sonnet-5-5", label: "Claude Sonnet 5.5 (faster, lower cost)" },
  { id: "claude-haiku-5-5", label: "Claude Haiku 5.5 (fastest, lowest cost)" },
] as const;

export const DEFAULT_CLAUDE_MODEL = "claude-opus-5-5";

/** USD per million tokens (input, output). Estimates for the cost log; check your provider's price page. */
export const TOKEN_PRICES: Record<string, [number, number]> = {
  "claude-opus-5-5": [4, 20],
  "claude-sonnet-5-5": [2, 10],
  "claude-haiku-5-5": [0.1, 0.5],
};

export function tokenCost(model: string, tokensIn: number, tokensOut: number) {
  const p = TOKEN_PRICES[model];
  if (!p) return 0;
  return Math.round(((tokensIn * p[0] + tokensOut * p[1]) / 1_000_000) * 10000) / 10000;
}

export const IMAGE_COST = { "1536x1024": 0.06, "1024x1024": 0.04, "1024x1536": 0.06 } as Record<string, number>;
/** Rough per-character voice prices (USD) used for the cost log. */
export const VOICE_COST_PER_CHAR = { openai: 0.015 / 900, elevenlabs: 0.18 / 1000, browser: 0 } as Record<VoiceProvider, number>;
export const VIDEO_COST_PER_SECOND = 0.1;

export const SECTIONS = ["national", "politics", "economy", "international", "country", "sports", "entertainment", "education", "health", "technology", "environment", "probash", "opinion", "fact-check", "law-crime"] as const;

export const SENSITIVITY = ["Minors", "Sexual-violence victim", "Court matter", "Communal/religious", "National security", "Unverified viral claim", "Election", "Death or disaster", "Health claim"] as const;

/**
 * Newsroom policy for automatic publishing. AI output is a draft by default.
 * Only low-risk, data-driven sections may publish without an editor, and
 * never when the story carries a sensitivity flag.
 */
export const AUTO_PUBLISH_ALLOWED = ["Weather", "Prayer times", "Market rates", "Sports results", "Exam and admission dates", "Traffic and transport notices"];
export const NEVER_AUTO_PUBLISH_SECTIONS = ["politics", "law-crime", "health", "opinion", "fact-check", "international"];

export type FeaturedImageMode = "photo" | "ai" | "none";
export const FEATURED_IMAGE_MODES: { id: FeaturedImageMode; label: string }[] = [
  { id: "photo", label: "Real free photo (Unsplash / Pexels / built-in library)" },
  { id: "ai", label: "AI illustration (OpenAI image model)" },
  { id: "none", label: "No image" },
];

export type AiSettings = {
  textProvider: TextProvider;
  claudeModel: string;
  fastModel: string;
  openaiModel: string;
  imageModel: string;
  imageStyle: string;
  /** What AI-written stories get as their main picture. */
  featuredImage: FeaturedImageMode;
  voiceProvider: VoiceProvider;
  voiceId: { bn: string; en: string };
  videoProvider: VideoProvider;
  dailyBudget: number;
  monthlyBudget: number;
  requireReview: boolean;
  autoPublishTopics: string[];
  aiLabel: boolean;
  noRealPeopleImages: boolean;
  bannedTopics: string[];
};

export const DEFAULT_AI_SETTINGS: AiSettings = {
  textProvider: "anthropic",
  claudeModel: DEFAULT_CLAUDE_MODEL,
  fastModel: DEFAULT_CLAUDE_MODEL,
  openaiModel: "gpt-5",
  imageModel: "gpt-image-1",
  imageStyle: "Editorial illustration, flat colours, clean shapes, no text",
  featuredImage: "photo",
  voiceProvider: "openai",
  voiceId: { bn: "alloy", en: "alloy" },
  videoProvider: "scenes",
  dailyBudget: 10,
  monthlyBudget: 200,
  requireReview: true,
  autoPublishTopics: ["Weather", "Prayer times", "Market rates", "Sports results"],
  aiLabel: true,
  noRealPeopleImages: true,
  bannedTopics: [],
};

export const AI_SETTINGS_KEY = "tn:ai-settings";

export function loadAiSettings(): AiSettings {
  try {
    const raw = window.localStorage.getItem(AI_SETTINGS_KEY);
    return raw ? { ...DEFAULT_AI_SETTINGS, ...JSON.parse(raw) } : DEFAULT_AI_SETTINGS;
  } catch {
    return DEFAULT_AI_SETTINGS;
  }
}

export function saveAiSettings(s: AiSettings) {
  try {
    window.localStorage.setItem(AI_SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

/** Decide whether a finished AI story may publish without an editor. */
export function publishDecision(opts: { section: string; topic?: string; sensitivity: string[]; confidence?: string; settings: AiSettings }): { auto: boolean; reason: string } {
  const { section, topic, sensitivity, confidence, settings } = opts;
  if (settings.requireReview && !topic) return { auto: false, reason: "Editor approval is required for AI stories (AI settings)." };
  if (sensitivity.length) return { auto: false, reason: `Sensitive: ${sensitivity.join(", ")}. Sent for review.` };
  if (NEVER_AUTO_PUBLISH_SECTIONS.includes(section)) return { auto: false, reason: `The ${section} section always needs an editor.` };
  if (confidence && confidence !== "high") return { auto: false, reason: `AI confidence is ${confidence}. Sent for review.` };
  if (!topic || !settings.autoPublishTopics.includes(topic)) return { auto: false, reason: "Only low-risk data topics may auto-publish." };
  return { auto: true, reason: `${topic} is on the auto-publish list and has no sensitivity flags.` };
}
