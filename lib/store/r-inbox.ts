import { L, LR, area, dt, num, rel, res, rows, sel, tags, text, url } from "./registry";

// Messages from reporters (WhatsApp, Messenger, web form) and what the AI made of them.
export const inboxResources = [
  res({
    key: "reporter-tips", label: "Reporter inbox", singular: "Reporter message", group: "Desk", icon: "Inbox", phase: "P1",
    description: "Text, photos, videos and voice notes from reporters on WhatsApp and Messenger. AI turns each one into a story, photo and video; Manual mode waits for approval, Auto mode publishes when it is safe.",
    title: "summary", status: "status",
    fields: [
      text("summary", "Message", LR), sel("channel", "Channel", ["WhatsApp", "Messenger", "Telegram", "Web", "Simulated"], L), text("from", "From (number / ID)"), text("fromName", "Sender name"), rel("reporter", "Reporter", "authors", L),
      area("text", "Full message"), area("media", "Media (JSON)"), dt("receivedAt", "Received", L), sel("mode", "Mode", ["Manual", "Auto"], L),
      sel("status", "Status", ["Received", "Processing", "Ready for approval", "Published", "Needs info", "Rejected", "Failed"], L),
      text("story", "Latest story ID"), tags("storyIds", "All AI stories from this message"), area("parts", "Messages in this thread (JSON)"), tags("tipIds", "Message IDs"), dt("lastAt", "Last message at"), area("instructions", "Editor instructions (last run)"), url("videoUrl", "Edited video (online)"), text("videoRef", "Edited video (this browser)"), area("transcript", "Transcript"), area("log", "Processing log"), text("provider", "AI used"), text("tipId", "Message ID"), num("mediaCount", "Media files", L),
    ],
    actions: [{ label: "Reject", set: { status: "Rejected" }, when: ["Received", "Ready for approval", "Needs info", "Failed"], tone: "danger" }, { label: "Process again", set: { status: "Received" }, when: ["Failed", "Rejected", "Needs info"], tone: "primary" }],
    seed: rows(["summary", "channel", "from", "fromName", "reporter", "text", "media", "receivedAt", "mode", "status", "tipId", "mediaCount"], [
      ["কলাপাড়া বাজারে আগুন, ১৫ দোকান পুড়েছে (নমুনা)", "WhatsApp", "8801700000011", "কলাপাড়া প্রতিনিধি", "", "কলাপাড়া পৌর বাজারে আজ সকাল ৮টায় আগুন। ১৫টি দোকান পুড়েছে। ফায়ার সার্ভিসের দুটি ইউনিট দুই ঘণ্টায় আগুন নিয়ন্ত্রণে আনে। স্টেশন অফিসার জানান, শর্টসার্কিট থেকে আগুন লাগে বলে ধারণা। কেউ হতাহত হননি। (নমুনা বার্তা)", "[]", "2026-12-02T08:15", "Manual", "Received", "sample-1", 0],
    ]),
  }),
];
