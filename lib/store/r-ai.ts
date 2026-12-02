// AI Studio data: every AI generation is logged, prompts are versioned
// templates, and Autopilot pipelines describe what runs automatically and
// whether a human must approve the result before it is published.
import { L, LR, area, bool, dt, money, multi, num, rel, res, rows, sel, text } from "./registry";

export const AI_TASKS = ["Article", "Headlines", "Summary", "SEO", "Translate", "Tags", "Rewrite", "Fact-check assist", "Social posts", "Push alert", "Newsletter", "Moderation", "Video script", "Image prompt", "Ad copy", "Image", "Voice", "Video"];
export const AI_PROVIDERS = ["Claude (Anthropic)", "ChatGPT (OpenAI)", "OpenAI Images", "OpenAI Voice", "ElevenLabs", "OpenAI Sora", "Demo"];
export const PIPELINE_STEPS = ["Fetch sources", "Remove duplicates", "Write draft", "Fact-check notes", "Translate", "SEO", "Featured image", "Audio version", "Video", "Social posts", "Push alert", "Newsletter", "Publish"];

export const aiResources = [
  res({
    key: "ai-jobs", label: "AI activity & costs", singular: "AI job", group: "AI Studio", icon: "Activity",
    description: "Every AI request: task, provider, model, tokens, estimated cost and result. Written automatically by the AI gateway.", title: "title", status: "status", readonly: true,
    fields: [text("title", "Request", LR), sel("task", "Task", AI_TASKS, L), sel("provider", "Provider", AI_PROVIDERS, L), text("model", "Model", L), num("tokensIn", "Input tokens"), num("tokensOut", "Output tokens"),
      money("cost", "Est. cost (USD)", L), num("ms", "Time (ms)"), sel("status", "Status", ["Succeeded", "Failed", "Refused", "Blocked by policy"], L), text("user", "By", L), area("note", "Note")],
    seed: rows(["title", "task", "provider", "model", "tokensIn", "tokensOut", "cost", "ms", "status", "user", "note", "createdAt"], [
      ["Draft: ঢাকায় শীতের দাপট", "Article", "Claude (Anthropic)", "claude-opus-5-5", 1820, 2410, 0.0555, 21400, "Succeeded", "Autopilot: Agency wire", "", "2026-12-01T08:10:00+06:00"],
      ["Featured image: cyclone shelters", "Image", "OpenAI Images", "gpt-image-1", 0, 0, 0.04, 9800, "Succeeded", "Desk Editor", "", "2026-12-01T08:22:00+06:00"],
      ["Translate bn → en: exporters", "Translate", "Claude (Anthropic)", "claude-opus-5-5", 2100, 1900, 0.0464, 15200, "Succeeded", "Autopilot: Translation", "", "2026-12-01T08:40:00+06:00"],
      ["Audio: উপকূলে আশ্রয়কেন্দ্র", "Voice", "ElevenLabs", "eleven_multilingual_v2", 0, 0, 0.09, 6100, "Succeeded", "Autopilot: Audio", "", "2026-12-01T09:00:00+06:00"],
      ["Comment check #100109", "Moderation", "Claude (Anthropic)", "claude-opus-5-5", 260, 90, 0.0028, 2100, "Succeeded", "Autopilot: Moderation", "Rejected: abuse", "2026-12-01T09:05:00+06:00"],
      ["Draft about a court case", "Article", "Claude (Anthropic)", "claude-opus-5-5", 0, 0, 0, 40, "Blocked by policy", "Autopilot: Agency wire", "Court matter: auto-publish not allowed, sent to legal review", "2026-12-01T09:12:00+06:00"],
      ["Daily roundup video", "Video", "OpenAI Sora", "sora-2", 0, 0, 0.8, 182000, "Succeeded", "Autopilot: Video", "8 s B-roll + narration", "2026-12-01T09:30:00+06:00"],
    ]),
  }),
  res({
    key: "prompts", label: "Prompt library", singular: "Prompt", group: "AI Studio", icon: "ScrollText",
    description: "Reusable, versioned prompt templates. {{variables}} are filled in by the writer, editor and Autopilot.", title: "name", status: "status",
    fields: [text("name", "Name", LR), sel("task", "Task", AI_TASKS, L), sel("language", "Language", ["Bangla", "English", "Both"], L), area("system", "Instructions (system prompt)"), area("template", "Template"), text("version", "Version", L), sel("status", "Status", ["Active", "Draft", "Retired"], L)],
    seed: rows(["name", "task", "language", "system", "template", "version", "status"], [
      ["News article from brief", "Article", "Both", "You are a senior news editor at True News, Bangladesh. Write accurate, neutral news in the inverted-pyramid style. Never invent facts, quotes, numbers or names; use only the brief and sources. Mark anything that needs checking.", "Write a {{length}} {{language}} news story for the {{section}} section.\nBrief: {{brief}}\nSources: {{sources}}", "v3", "Active"],
      ["Article from press release", "Article", "Both", "Turn press releases into news. Remove promotional language, attribute claims to the organisation, add context only from the sources given.", "Press release:\n{{source}}", "v2", "Active"],
      ["Headline variants", "Headlines", "Both", "Write clear, accurate headlines under 70 characters. No clickbait, no question headlines unless the story is a question.", "Story: {{text}}", "v2", "Active"],
      ["Bangla ↔ English translation", "Translate", "Both", "Translate news faithfully. Keep names, numbers and quotes exact. Use Bangladeshi conventions (taka, crore, lakh, upazila).", "Translate to {{target}}:\n{{text}}", "v4", "Active"],
      ["SEO package", "SEO", "Both", "Write an SEO title (max 60 chars), meta description (max 155 chars), URL slug and keywords that match the story without exaggeration.", "{{text}}", "v1", "Active"],
      ["Social posts", "Social posts", "Both", "Write platform-appropriate posts that link to the story. No engagement bait, no emojis in hard news.", "{{text}}", "v1", "Active"],
      ["Comment moderation", "Moderation", "Both", "Decide approve / reject / review against the comment policy: no personal attacks, hate, threats, doxxing, spam or false medical claims. Bangla slang and Banglish included.", "Comment: {{text}}", "v2", "Active"],
      ["Video news script", "Video script", "Both", "Write a 60–90 second news video script in short scenes with narration, a visual description (no real people's likeness) and on-screen text.", "{{text}}", "v1", "Active"],
      ["Editorial illustration prompt", "Image prompt", "Both", "Describe an editorial illustration for the story. Never photorealistic images of real people or real events; symbolic, clearly illustrated.", "{{text}}", "v2", "Active"],
      ["Ad copy variants", "Ad copy", "Both", "Write short, honest ad copy. No false claims, no fake urgency, follow BTRC and Bangladesh Bank advertising rules for telecom and finance.", "Product: {{product}}\nAudience: {{audience}}", "v1", "Active"],
    ]),
  }),
  res({
    key: "pipelines", label: "Autopilot pipelines", singular: "Pipeline", group: "AI Studio", icon: "Workflow",
    description: "Automatic content pipelines. Each one says what triggers it, which steps run, and whether results need an editor's approval. Sensitive topics always go to review.", title: "name", status: "status",
    fields: [text("name", "Pipeline", LR), sel("trigger", "Trigger", ["Schedule", "New source item", "Story published", "Data feed update", "Manual"], L), text("source", "Source", L), text("schedule", "Runs", L),
      multi("steps", "Steps", PIPELINE_STEPS), sel("review", "Review", ["Editor approval required", "Auto-publish (low-risk data only)"], L), text("section", "Section"), sel("language", "Language", ["Bangla", "English", "Both"], L),
      num("dailyCap", "Max items / day"), money("budget", "Daily budget (USD)", L), sel("status", "Status", ["Active", "Paused", "Draft"], L), dt("lastRun", "Last run", L), num("produced", "Items today", L)],
    actions: [{ label: "Pause", set: { status: "Paused" }, when: ["Active"] }, { label: "Activate", set: { status: "Active" }, when: ["Paused", "Draft"], tone: "primary" }],
    seed: [
      { id: "pl-wire", name: "Agency wire → draft stories", trigger: "New source item", source: "BSS + UNB feeds (sample)", schedule: "Every 15 min", steps: ["Fetch sources", "Remove duplicates", "Write draft", "Fact-check notes", "SEO", "Featured image"], review: "Editor approval required", section: "national", language: "Bangla", dailyCap: 40, budget: 6, status: "Active", lastRun: "2026-12-01T09:15", produced: 18 },
      { id: "pl-markets", name: "Market rates → daily market story", trigger: "Data feed update", source: "Market data feed", schedule: "Daily 11:00 and 16:00", steps: ["Fetch sources", "Write draft", "SEO", "Publish"], review: "Auto-publish (low-risk data only)", section: "economy", language: "Both", dailyCap: 4, budget: 1, status: "Active", lastRun: "2026-12-01T11:00", produced: 2 },
      { id: "pl-weather", name: "Weather & prayer times", trigger: "Schedule", source: "BMD + Islamic Foundation feeds", schedule: "Daily 06:00", steps: ["Fetch sources", "Write draft", "Audio version", "Publish"], review: "Auto-publish (low-risk data only)", section: "national", language: "Both", dailyCap: 2, budget: 0.5, status: "Active", lastRun: "2026-12-01T06:00", produced: 2 },
      { id: "pl-sports", name: "Match results → report", trigger: "Data feed update", source: "Licensed sports feed", schedule: "When a match ends", steps: ["Fetch sources", "Write draft", "Featured image", "Social posts"], review: "Editor approval required", section: "sports", language: "Bangla", dailyCap: 10, budget: 2, status: "Active", lastRun: "2026-11-30T18:40", produced: 1 },
      { id: "pl-translate", name: "Translate Bangla stories to English", trigger: "Story published", source: "Bangla edition", schedule: "On publish", steps: ["Translate", "SEO"], review: "Editor approval required", section: "", language: "English", dailyCap: 60, budget: 5, status: "Active", lastRun: "2026-12-01T08:40", produced: 11 },
      { id: "pl-audio", name: "Audio version of every story", trigger: "Story published", source: "Both editions", schedule: "On publish", steps: ["Audio version"], review: "Auto-publish (low-risk data only)", section: "", language: "Both", dailyCap: 120, budget: 8, status: "Active", lastRun: "2026-12-01T09:00", produced: 23 },
      { id: "pl-images", name: "Free photo for stories without a picture", trigger: "Story published", source: "Both editions", schedule: "On publish", steps: ["Featured image"], review: "Auto-publish (low-risk data only)", section: "", language: "Both", dailyCap: 100, budget: 0.5, status: "Active", lastRun: "2026-12-01T08:22", produced: 6 },
      { id: "pl-video", name: "Daily 90-second news video", trigger: "Schedule", source: "Top 5 stories", schedule: "Daily 20:00", steps: ["Write draft", "Audio version", "Video", "Social posts"], review: "Editor approval required", section: "", language: "Bangla", dailyCap: 1, budget: 5, status: "Active", lastRun: "2026-11-30T20:00", produced: 0 },
      { id: "pl-social", name: "Photocards + AI captions to social media", trigger: "Story published", source: "Both editions", schedule: "On publish", steps: ["Social posts"], review: "Auto-publish (low-risk data only)", section: "", language: "Both", dailyCap: 80, budget: 2, status: "Active", lastRun: "2026-12-01T09:10", produced: 20 },
      { id: "pl-newsletter", name: "Morning newsletter", trigger: "Schedule", source: "Yesterday's top stories", schedule: "Daily 06:30", steps: ["Newsletter"], review: "Editor approval required", section: "", language: "Both", dailyCap: 2, budget: 0.5, status: "Active", lastRun: "2026-12-01T06:30", produced: 2 },
      { id: "pl-moderation", name: "Comment moderation", trigger: "New source item", source: "Reader comments", schedule: "Instantly", steps: ["Fact-check notes"], review: "Editor approval required", section: "", language: "Both", dailyCap: 2000, budget: 2, status: "Active", lastRun: "2026-12-01T09:05", produced: 64 },
    ],
  }),
  res({
    key: "pipeline-runs", label: "Autopilot runs", singular: "Run", group: "AI Studio", icon: "History",
    description: "Every Autopilot run with what it produced, what it cost and anything it held back for review.", title: "summary", status: "status", readonly: true,
    fields: [rel("pipeline", "Pipeline", "pipelines", L), text("summary", "Summary", LR), dt("startedAt", "Started", L), num("drafts", "Drafts", L), num("published", "Published", L), num("held", "Held for review", L), money("cost", "Cost (USD)", L), sel("status", "Status", ["Succeeded", "Partial", "Failed", "Blocked by policy"], L)],
    seed: rows(["pipeline", "summary", "startedAt", "drafts", "published", "held", "cost", "status"], [
      ["pl-wire", "6 wire items → 4 drafts (2 duplicates skipped)", "2026-12-01T09:15", 4, 0, 4, 0.22, "Succeeded"],
      ["pl-markets", "Market story published in both editions", "2026-12-01T11:00", 2, 2, 0, 0.06, "Succeeded"],
      ["pl-wire", "1 item about a court case held for legal review", "2026-12-01T09:12", 1, 0, 1, 0.05, "Blocked by policy"],
      ["pl-video", "Script, narration and 5 scenes ready for review", "2026-11-30T20:00", 1, 0, 1, 1.2, "Succeeded"],
      ["pl-audio", "Audio failed for 1 story (provider timeout), retried", "2026-12-01T08:00", 3, 2, 0, 0.18, "Partial"],
    ]),
  }),
  res({
    key: "voices", label: "Voices", singular: "Voice", group: "AI Studio", icon: "Mic",
    description: "Synthetic voices for article audio, bulletins and video narration. Cloning a real person's voice needs their written consent.", title: "name",
    fields: [text("name", "Name", LR), sel("provider", "Provider", ["OpenAI Voice", "ElevenLabs", "Browser (demo)"], L), text("voiceId", "Voice ID", L), sel("language", "Language", ["Bangla", "English", "Both"], L), text("style", "Style"),
      multi("use", "Used for", ["Article audio", "Bulletin", "Podcast", "Video narration", "Ads"]), bool("isDefault", "Default", L), sel("consent", "Consent", ["Stock synthetic voice", "Cloned with written consent"], L)],
    seed: rows(["name", "provider", "voiceId", "language", "style", "use", "isDefault", "consent"], [
      ["News anchor (calm)", "OpenAI Voice", "alloy", "Both", "Calm, clear newsreader", ["Article audio", "Bulletin"], true, "Stock synthetic voice"],
      ["Bangla narrator", "ElevenLabs", "set-your-voice-id", "Bangla", "Warm, measured", ["Video narration", "Podcast"], false, "Stock synthetic voice"],
      ["Sports voice", "OpenAI Voice", "verse", "Both", "Energetic", ["Video narration"], false, "Stock synthetic voice"],
      ["Browser voice (demo)", "Browser (demo)", "system", "Both", "Device text-to-speech", ["Article audio"], false, "Stock synthetic voice"],
    ]),
  }),
  res({
    key: "video-projects", label: "AI videos", singular: "Video project", group: "AI Studio", icon: "Clapperboard",
    description: "AI-made news videos: script, scenes, narration and captions, rendered for YouTube, Facebook, Reels and Shorts. Always labelled AI-generated.", title: "title", status: "status",
    fields: [text("title", "Title", LR), text("article", "From story"), sel("format", "Format", ["16:9 (YouTube)", "9:16 (Reels / Shorts)", "1:1 (Feed)"], L), num("seconds", "Length (s)", L), text("voice", "Voice"),
      sel("provider", "Renderer", ["Scene render (template)", "OpenAI Sora", "Demo preview"], L), sel("status", "Status", ["Script", "Scenes", "Narration", "Rendering", "Ready for review", "Published", "Failed"], L), area("script", "Script"), text("youtubeId", "YouTube ID"), bool("aiLabel", "AI-generated label", L)],
    actions: [{ label: "Approve & publish", set: { status: "Published" }, when: ["Ready for review"], tone: "primary" }],
    seed: rows(["title", "article", "format", "seconds", "voice", "provider", "status", "script", "youtubeId", "aiLabel"], [
      ["আজকের ৯০ সেকেন্ড: উপকূলে প্রস্তুতি", "#100101", "9:16 (Reels / Shorts)", 88, "News anchor (calm)", "Scene render (template)", "Ready for review", "", "", true],
      ["Market wrap: taka, gold, fuel", "#pl-markets", "16:9 (YouTube)", 75, "News anchor (calm)", "Scene render (template)", "Published", "", "", true],
      ["Winter haze explainer", "#100107", "16:9 (YouTube)", 8, "", "OpenAI Sora", "Rendering", "", "", true],
    ]),
  }),
];
