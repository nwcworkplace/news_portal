// Text tasks for the AI gateway: one output schema and prompt per task.
// The same schemas validate Claude, ChatGPT and demo output.
import { z } from "zod";
import { SECTIONS, SENSITIVITY } from "./config";

export const TextInput = z.object({
  task: z.string(),
  language: z.enum(["bn", "en"]).default("bn"),
  brief: z.string().default(""),
  text: z.string().default(""),
  sources: z.string().default(""),
  section: z.string().default(""),
  length: z.enum(["short", "medium", "long"]).default("medium"),
  target: z.enum(["bn", "en"]).default("en"),
  mode: z.string().default(""),
  extra: z.string().default(""),
});
export type TextInputT = z.infer<typeof TextInput>;

export const schemas = {
  article: z.object({
    headline: z.string(),
    alternativeHeadlines: z.array(z.string()),
    kicker: z.string(),
    standfirst: z.string(),
    body: z.array(z.string()),
    section: z.enum(SECTIONS),
    tags: z.array(z.string()),
    district: z.string(),
    seoTitle: z.string(),
    metaDescription: z.string(),
    slug: z.string(),
    imagePrompt: z.string(),
    imageAlt: z.string(),
    photoQuery: z.string(),
    socialPost: z.string(),
    pushAlert: z.string(),
    claimsToVerify: z.array(z.string()),
    sensitivity: z.array(z.enum(SENSITIVITY)),
    confidence: z.enum(["high", "medium", "low"]),
  }),
  headlines: z.object({ headlines: z.array(z.object({ text: z.string(), angle: z.string() })) }),
  summary: z.object({ summary: z.string(), bullets: z.array(z.string()) }),
  seo: z.object({ seoTitle: z.string(), metaDescription: z.string(), slug: z.string(), keywords: z.array(z.string()) }),
  translate: z.object({ headline: z.string(), standfirst: z.string(), body: z.array(z.string()) }),
  tags: z.object({ tags: z.array(z.string()), section: z.enum(SECTIONS), district: z.string(), people: z.array(z.string()), organisations: z.array(z.string()) }),
  rewrite: z.object({ text: z.string(), changes: z.array(z.string()) }),
  factcheck: z.object({
    claims: z.array(z.object({ claim: z.string(), risk: z.enum(["high", "medium", "low"]), howToVerify: z.string() })),
    legalRisks: z.array(z.string()),
    missingAttribution: z.array(z.string()),
    overall: z.string(),
  }),
  social: z.object({ cardHeadline: z.string(), facebook: z.string(), instagram: z.string(), x: z.string(), linkedin: z.string(), threads: z.string(), telegram: z.string(), pinterest: z.string(), whatsapp: z.string(), hashtags: z.array(z.string()) }),
  push: z.object({ title: z.string(), body: z.string() }),
  newsletter: z.object({ subject: z.string(), preheader: z.string(), intro: z.string(), items: z.array(z.object({ title: z.string(), blurb: z.string() })), signoff: z.string() }),
  moderate: z.object({ decision: z.enum(["approve", "reject", "review"]), categories: z.array(z.string()), reason: z.string() }),
  video_script: z.object({
    title: z.string(),
    scenes: z.array(z.object({ narration: z.string(), visual: z.string(), onScreenText: z.string(), seconds: z.number() })),
    thumbnailText: z.string(),
  }),
  image_prompt: z.object({ prompt: z.string(), alt: z.string() }),
  ad_copy: z.object({ variants: z.array(z.object({ headline: z.string(), body: z.string(), cta: z.string() })) }),
  /** One field of a post or page ("Generate with AI" buttons): text in value, or a list in values. */
  field: z.object({ value: z.string(), values: z.array(z.string()) }),
} as const;

export type TaskName = keyof typeof schemas;
export type TaskOutput<T extends TaskName> = z.infer<(typeof schemas)[T]>;
export const TASKS = Object.keys(schemas) as TaskName[];

/** Effort per task: deeper reasoning where accuracy matters, quick for short copy. */
export const EFFORT: Record<TaskName, "low" | "medium" | "high"> = {
  article: "medium", translate: "medium", factcheck: "high", video_script: "medium", newsletter: "medium",
  headlines: "low", summary: "low", seo: "low", tags: "low", rewrite: "low", social: "low", push: "low", moderate: "low", image_prompt: "low", ad_copy: "low", field: "low",
};

const LANG = { bn: "Bangla (standard Bangladeshi usage, Bangla numerals)", en: "British English" };

/** Stable newsroom instructions: identical on every call so they can be cached. */
export const SYSTEM = `You are the AI desk assistant of True News (truenews.press), a bilingual Bangla and English news organisation in Bangladesh.

Rules you always follow:
- Accuracy first. Use only facts in the brief, the text and the sources you are given. Never invent names, quotes, numbers, dates, casualties or places. If something is missing, write around it or note it in claimsToVerify.
- Attribute every claim to its source ("according to ...", "... said"). Never present allegations as facts.
- Neutral, plain language. No sensationalism, no clickbait, no opinion in news copy.
- Respect Bangladesh law and ethics: do not identify minors or survivors of sexual violence, avoid content that could inflame communal or religious tension, be careful with court cases (sub judice) and election rules.
- Use Bangladeshi conventions: taka (৳), lakh and crore, district and upazila names as officially spelled.
- Headlines under 70 characters. SEO titles under 60 characters, meta descriptions under 155 characters, slugs in lowercase English with hyphens.
- Image prompts describe an editorial illustration, never a photorealistic image of a real person or a real event. Stock-photo searches describe the scene or subject, never a named person.
- Return only the JSON fields requested.`;

function lengthWords(l: TextInputT["length"]) {
  return l === "short" ? "about 200 words" : l === "long" ? "about 700 words" : "about 400 words";
}

/** Task-specific user message. Volatile content (date, inputs) lives here, after the cached system prompt. */
export function userPrompt(task: TaskName, i: TextInputT): string {
  const lang = LANG[i.language];
  const today = new Date().toISOString().slice(0, 10);
  const src = i.sources ? `\n\nSources:\n${i.sources}` : "";
  const sec = i.section ? `\nSection: ${i.section}` : "";
  switch (task) {
    case "article":
      return `Write a complete news story in ${lang}, ${lengthWords(i.length)}, inverted-pyramid style. Date: ${today}.${sec}\n\nBrief:\n${i.brief || i.text}${src}\n\nAlso give 3 alternative headlines, a kicker (2–4 words), a one-sentence standfirst, tags, the district slug if the story is about one district (else empty), SEO fields, an illustration prompt with alt text, photoQuery (2–4 plain English words to search a free stock-photo library for a symbolic photo, e.g. "river erosion village"; never a person's name), one social post, one push alert under 100 characters, claims an editor must verify, sensitivity flags that apply, and your confidence that the story is fully supported by the sources.`;
    case "headlines":
      return `Write 5 headline options in ${lang} for this story, each with a different angle (straight news, explanatory, local impact, data, question only if natural).\n\n${i.text}`;
    case "summary":
      return `Summarise this story in ${lang}: a 2–3 sentence summary and 3–5 key points.\n\n${i.text}`;
    case "seo":
      return `Write the SEO package in ${lang} (slug in English) for this story.\n\n${i.text}`;
    case "translate":
      return `Translate this news story into ${LANG[i.target]}. Keep every name, number and quote exact; adapt only idiom. Return the headline, standfirst and body paragraphs.\n\n${i.text}`;
    case "tags":
      return `Suggest 5–8 topic tags in ${lang}, the best section, the district slug if one district is central (else empty), and people and organisations named.\n\n${i.text}`;
    case "rewrite":
      return `Rewrite this text in ${lang}. Instruction: ${i.mode || "tighten and improve clarity"}. Keep all facts unchanged. List the main changes.\n\n${i.text}`;
    case "factcheck":
      return `Act as a fact-checking editor. List every factual claim in this draft with its risk level and how to verify it, legal risks (defamation, sub judice, privacy, communal), and statements missing attribution. Write in ${lang}.\n\n${i.text}${src}`;
    case "social":
      return `Write social media captions in ${lang} for this story, to go out with a photocard. Style: ${i.mode || "Standard news"}.${i.extra ? ` House hashtags or notes: ${i.extra}.` : ""}\n- cardHeadline: the headline for the photocard image, under 70 characters, factual.\n- facebook: 1–3 short sentences with the key fact; no link (it is added separately).\n- instagram: 2–4 sentences, then a line break and up to 5 hashtags; say the full story is on truenews.press.\n- x: under 240 characters including hashtags; no link.\n- linkedin: 2–4 sentences on why it matters, professional tone.\n- threads: under 400 characters, conversational but factual.\n- telegram: one bold-worthy first line, then one sentence.\n- pinterest: a 1–2 sentence description.\n- whatsapp: one line.\n- hashtags: 3–5.\nNo engagement bait, no emojis that trivialise tragedy, never add facts that are not in the story.\n\n${i.text}`;
    case "push":
      return `Write a push notification in ${lang}: title under 50 characters, body under 110 characters. Factual, no clickbait.\n\n${i.text}`;
    case "newsletter":
      return `Write the morning newsletter in ${lang} from these stories: subject, preheader, a short intro, one item per story (title and 1–2 sentence blurb), and a sign-off.\n\n${i.text}`;
    case "moderate":
      return `Moderate this reader comment against the policy: no personal attacks, hate, threats, doxxing, spam, sexual content or false health claims. Bangla, English and Banglish may be mixed. Decide approve, reject or review and give the categories and a short reason in English.\n\nComment:\n${i.text}`;
    case "video_script":
      return `Write a ${i.length === "short" ? "30–45" : "60–90"} second news video script in ${lang} from this story: 4–7 scenes, each with narration, a visual description (illustrations, maps, charts or archive B-roll; never a real person's likeness), on-screen text and seconds. Add thumbnail text.\n\n${i.text}`;
    case "image_prompt":
      return `Write an image-generation prompt in English for an editorial illustration for this story, in this style: ${i.extra || "editorial illustration"}. No text in the image, no real people, no logos. Give alt text in ${lang}.\n\n${i.text}`;
    case "ad_copy":
      return `Write 3 ad copy variants in ${lang}: headline (under 40 characters), body (under 90 characters) and button text (1–3 words). Honest, no false claims or fake urgency.\n\nProduct and audience:\n${i.text}`;
    case "field":
      return `Write the "${i.mode}" field for the True News admin, in ${i.mode.toLowerCase().includes("slug") ? "lowercase English with hyphens" : lang}. ${i.extra}\nUse only the information given below. Never invent names, quotes, numbers, dates or other facts; if something is unknown, leave it out (for policy or information pages, write [brackets] for details the newsroom must add). Return only the field's content, without labels or quotation marks.\n\nWhat we know:\n${i.text}`;
  }
}

export const TASK_LABEL: Record<TaskName, string> = {
  article: "Article", headlines: "Headlines", summary: "Summary", seo: "SEO", translate: "Translate", tags: "Tags", rewrite: "Rewrite", factcheck: "Fact-check assist",
  social: "Social posts", push: "Push alert", newsletter: "Newsletter", moderate: "Moderation", video_script: "Video script", image_prompt: "Image prompt", ad_copy: "Ad copy", field: "Generate field",
};
