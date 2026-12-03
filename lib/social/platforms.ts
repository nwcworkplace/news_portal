// Social networks True News can post to automatically. Shared by the browser
// (admin screens) and the server (publishers). No secrets here.

export type PlatformId = "facebook" | "instagram" | "x" | "linkedin" | "threads" | "telegram" | "pinterest" | "youtube";

export type Platform = {
  id: PlatformId;
  /** Value stored in the account's "platform" field. */
  label: string;
  color: string;
  mark: string;
  /** Longest caption the network accepts (we trim to fit). */
  maxCaption: number;
  /** How an account is connected: sign in with the network, or paste a token. */
  connect: "oauth" | "token";
  /** Server env vars that turn on "Connect" for this network. */
  env: string[];
  /** The network fetches the card from a public URL (needs public image hosting). */
  publicImage: boolean;
  /** Links in captions are clickable. */
  clickableLinks: boolean;
  /** Card sizes the network accepts in the feed. */
  sizes: string[];
  tokenHelp?: string;
  idLabel?: string;
  idHelp?: string;
  /** Can post videos (reporter clips, story videos). */
  video?: boolean;
  /** Posts only videos (YouTube). */
  videoOnly?: boolean;
};

const ALL = ["Square 1080×1080", "Portrait 1080×1350", "Landscape 1200×630", "Story 1080×1920"];

export const PLATFORMS: Record<PlatformId, Platform> = {
  facebook: { id: "facebook", label: "Facebook Page", color: "#1877F2", mark: "f", maxCaption: 5000, connect: "oauth", env: ["META_APP_ID", "META_APP_SECRET"], publicImage: false, clickableLinks: true, sizes: ALL, video: true },
  instagram: { id: "instagram", label: "Instagram", color: "#D62976", mark: "IG", maxCaption: 2200, connect: "oauth", env: ["META_APP_ID", "META_APP_SECRET", "BLOB_READ_WRITE_TOKEN"], publicImage: true, clickableLinks: false, sizes: ["Square 1080×1080", "Portrait 1080×1350"], video: true },
  youtube: { id: "youtube", label: "YouTube channel", color: "#FF0000", mark: "▶", maxCaption: 5000, connect: "oauth", env: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "BLOB_READ_WRITE_TOKEN"], publicImage: true, clickableLinks: true, sizes: ALL, video: true, videoOnly: true },
  x: { id: "x", label: "X (Twitter)", color: "#0F1419", mark: "X", maxCaption: 280, connect: "oauth", env: ["X_CLIENT_ID", "X_CLIENT_SECRET"], publicImage: false, clickableLinks: true, sizes: ALL },
  linkedin: { id: "linkedin", label: "LinkedIn Page", color: "#0A66C2", mark: "in", maxCaption: 3000, connect: "oauth", env: ["LINKEDIN_CLIENT_ID", "LINKEDIN_CLIENT_SECRET"], publicImage: false, clickableLinks: true, sizes: ALL },
  threads: { id: "threads", label: "Threads", color: "#101010", mark: "@", maxCaption: 500, connect: "oauth", env: ["THREADS_APP_ID", "THREADS_APP_SECRET", "BLOB_READ_WRITE_TOKEN"], publicImage: true, clickableLinks: true, sizes: ALL, video: true },
  telegram: {
    id: "telegram", label: "Telegram channel", color: "#229ED9", mark: "tg", maxCaption: 1024, connect: "token", env: [], publicImage: false, clickableLinks: true, sizes: ALL, video: true,
    tokenHelp: "Create a bot with @BotFather, add it to your channel as an admin with “Post messages”, then paste the bot token here.",
    idLabel: "Channel", idHelp: "Public channel username like @truenewsbd, or the numeric chat ID of a private channel.",
  },
  pinterest: {
    id: "pinterest", label: "Pinterest", color: "#E60023", mark: "P", maxCaption: 500, connect: "token", env: [], publicImage: false, clickableLinks: true, sizes: ["Portrait 1080×1350", "Story 1080×1920", "Square 1080×1080"],
    tokenHelp: "Create an app at developers.pinterest.com, generate an access token with boards:read and pins:write, and paste it here.",
    idLabel: "Board ID", idHelp: "The board to pin to. Leave empty to use your first board.",
  },
};

export const PLATFORM_LIST = Object.values(PLATFORMS);
export const PLATFORM_LABELS = PLATFORM_LIST.map((p) => p.label);
export const platformOf = (label: unknown): Platform | undefined => PLATFORM_LIST.find((p) => p.label === label || p.id === label);

export const CARD_SIZES: Record<string, { w: number; h: number }> = {
  "Square 1080×1080": { w: 1080, h: 1080 },
  "Portrait 1080×1350": { w: 1080, h: 1350 },
  "Landscape 1200×630": { w: 1200, h: 630 },
  "Story 1080×1920": { w: 1080, h: 1920 },
};
export const CARD_LAYOUTS = ["True News", "Classic", "Breaking", "Bold band", "Quote", "Minimal", "Split"];

export const DELAYS: Record<string, number> = { Immediately: 0, "After 5 minutes": 5, "After 15 minutes": 15, "After 30 minutes": 30, "After 1 hour": 60 };
export const CAPTION_STYLES = ["Standard news", "Breaking", "Short & punchy", "Explainer", "Question"];
export const LINK_PLACEMENTS = ["In caption", "First comment", "No link"];

/** Trim a caption to the network's limit without cutting a word in half. */
export function fitCaption(text: string, max: number) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 20)).trimEnd()}…`;
}
