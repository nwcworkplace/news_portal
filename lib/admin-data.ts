// SAMPLE operational data for the newsroom template. Every figure is illustrative.

export type Status =
  | "Assigned" | "Draft" | "Submitted" | "Under review" | "Fact checking" | "Legal review" | "Revision required"
  | "Approved" | "Scheduled" | "Published" | "Updated" | "Corrected" | "Unpublished" | "Rejected";

export const workflowColumns: Status[] = ["Draft", "Submitted", "Under review", "Fact checking", "Legal review", "Approved", "Scheduled", "Published"];

export type Story = { id: number; title: string; edition: "bn" | "en"; desk: string; author: string; status: Status; updated: string; flags: string[]; due?: string };

export const stories: Story[] = [
  { id: 100118, title: "নদীভাঙনে ঘর হারাল ৪০ পরিবার", edition: "bn", desk: "সারাদেশ", author: "জেলা প্রতিনিধি, কুড়িগ্রাম", status: "Submitted", updated: "10:42", flags: [] },
  { id: 100119, title: "শিশুশ্রম নিয়ে অনুসন্ধান: কারখানার ভেতরে", edition: "bn", desk: "অনুসন্ধান", author: "Investigations desk", status: "Legal review", updated: "10:30", flags: ["Minors", "Investigative"], due: "Today 16:00" },
  { id: 100120, title: "বাজেটে শিক্ষা খাতে বরাদ্দ: যা জানা দরকার", edition: "bn", desk: "অর্থনীতি", author: "নাদিয়া হাসান", status: "Under review", updated: "10:18", flags: [] },
  { id: 100121, title: "ভাইরাল ভিডিওটি কি এ বছরের?", edition: "bn", desk: "ফ্যাক্ট চেক", author: "রাফি করিম", status: "Fact checking", updated: "09:55", flags: ["Unverified viral claim"] },
  { id: 200118, title: "Riverbank erosion leaves 40 families homeless", edition: "en", desk: "Bangladesh", author: "Translator: English desk", status: "Draft", updated: "10:50", flags: ["Translation"] },
  { id: 100122, title: "আদালতে শুনানি: বিচারাধীন মামলার প্রতিবেদন", edition: "bn", desk: "আইন-আদালত", author: "নিজস্ব প্রতিবেদক", status: "Legal review", updated: "09:40", flags: ["Court matter"] },
  { id: 100123, title: "সকালের বুলেটিনের স্ক্রিপ্ট", edition: "bn", desk: "স্টুডিও", author: "Video desk", status: "Approved", updated: "08:10", flags: [] },
  { id: 100124, title: "ভর্তি পরীক্ষার সময়সূচি প্রকাশ", edition: "bn", desk: "শিক্ষা", author: "সুমাইয়া আক্তার", status: "Scheduled", updated: "08:00", flags: [], due: "Today 18:00" },
  { id: 100101, title: "উপকূলে ঘূর্ণিঝড় সতর্কসংকেত, খোলা হচ্ছে আশ্রয়কেন্দ্র", edition: "bn", desk: "জাতীয়", author: "জেলা প্রতিনিধি, পটুয়াখালী", status: "Published", updated: "10:15", flags: ["Breaking"] },
  { id: 100102, title: "নতুন বাজারে রপ্তানি বাড়াতে প্রণোদনার দাবি ব্যবসায়ীদের", edition: "bn", desk: "অর্থনীতি", author: "নাদিয়া হাসান", status: "Corrected", updated: "09:00", flags: [] },
  { id: 100125, title: "চা বাগানে মজুরি আলোচনা", edition: "bn", desk: "সারাদেশ", author: "জেলা প্রতিনিধি, মৌলভীবাজার", status: "Revision required", updated: "09:12", flags: [] },
  { id: 200119, title: "Explainer: how the cyclone signals work", edition: "en", desk: "National", author: "English desk", status: "Submitted", updated: "10:35", flags: [] },
];

export const assignments = [
  { story: "ঘূর্ণিঝড়: আশ্রয়কেন্দ্রের সরেজমিন", who: "জেলা প্রতিনিধি, ভোলা", desk: "সারাদেশ", due: "Today 14:00", status: "In progress", rule: "District → correspondent (AUT-17)" },
  { story: "Cyclone signals explainer (EN)", who: "English desk", desk: "National", due: "Today 13:00", status: "Assigned", rule: "Translation → translator" },
  { story: "বাজেট অধিবেশন প্রস্তুতি", who: "নাদিয়া হাসান", desk: "অর্থনীতি", due: "Tomorrow", status: "Planned", rule: "Event calendar (AUT-16)" },
  { story: "ভর্তি আবেদন: সাধারণ প্রশ্ন", who: "সুমাইয়া আক্তার", desk: "শিক্ষা", due: "Overdue 2h", status: "Escalated", rule: "Overdue → senior editor" },
];

export const calendar = [
  { date: "2026-12-14", label: "Martyred Intellectuals Day (14 Dec)", kind: "National observance" },
  { date: "2026-12-16", label: "Victory Day (16 Dec)", kind: "National holiday" },
  { date: "2026-12-25", label: "Christmas Day", kind: "Public holiday" },
  { date: "2027-01-01", label: "New school year: textbook distribution (sample)", kind: "Education" },
  { date: "2027-02-21", label: "Shaheed Dibosh and International Mother Language Day", kind: "National holiday" },
  { date: "2027-03-26", label: "Independence Day", kind: "National holiday" },
  { date: "2027-04-14", label: "Pohela Boishakh · True News public launch", kind: "Launch" },
];

export const leads = [
  { source: "PID press release", title: "Ministry notice on coastal relief allocation (sample)", time: "10:31", status: "New", dupes: 2, desk: "National" },
  { source: "BMD warning page", title: "Maritime port warning signal raised (sample)", time: "07:52", status: "Assigned", dupes: 0, desk: "National" },
  { source: "Bangladesh Bank circular", title: "Circular on mobile financial services limits (sample)", time: "09:10", status: "New", dupes: 1, desk: "Economy" },
  { source: "Education board notice", title: "Admission test schedule published (scanned PDF, OCR) (sample)", time: "08:44", status: "Drafted", dupes: 0, desk: "Education" },
  { source: "press@truenews.press", title: "Press release: district health camp (sample)", time: "08:02", status: "New", dupes: 0, desk: "Bangladesh" },
];

export const submissions = [
  { ref: "TN-TIP-482113", district: "Kurigram", summary: "Riverbank erosion photos", files: 3, scan: "Clean", consent: true, status: "With district correspondent" },
  { ref: "TN-TIP-482090", district: "Dhaka", summary: "Viral claim about free internet", files: 1, scan: "Clean", consent: true, status: "Fact-check queue" },
  { ref: "TN-TIP-481977", district: "Sylhet", summary: "School roof damaged in storm", files: 2, scan: "Quarantined: file type", consent: false, status: "Held: no consent" },
];

export const factQueue = [
  { claim: "Viral video shows this year's flooding", platform: "Facebook", status: "Checking", owner: "রাফি করিম", rating: "—", age: "2h" },
  { claim: "Free 10 GB data message", platform: "WhatsApp", status: "Published", owner: "রাফি করিম", rating: "False", age: "1d" },
  { claim: "Old flood photo shared as new", platform: "Facebook", status: "Published", owner: "রাফি করিম", rating: "Misleading", age: "18h" },
  { claim: "Quote attributed to a public figure", platform: "X", status: "Needs second source", owner: "Fact-check desk", rating: "—", age: "5h" },
];

export const automations = [
  { id: "AUT-01", name: "Automation registry", owner: "Tech lead", level: "—", trigger: "Policy", status: "Active", success: "—", lastRun: "—", phase: "P1" },
  { id: "PLT-06", name: "Scheduled publish & expiry", owner: "Tech lead", level: "L4", trigger: "Time", status: "Active", success: "100%", lastRun: "10:45", phase: "P1" },
  { id: "PLT-03", name: "Image resize, AVIF/WebP, EXIF strip", owner: "Tech lead", level: "L4", trigger: "Upload", status: "Active", success: "99.9%", lastRun: "10:41", phase: "P1" },
  { id: "SEO-04", name: "Sitemaps & Google News sitemap", owner: "SEO manager", level: "L4", trigger: "Publish event", status: "Active", success: "100%", lastRun: "10:15", phase: "P1" },
  { id: "AUT-02", name: "Job heartbeats & duplicate guard", owner: "Automation engineer", level: "L4", trigger: "Every 5 min", status: "Active", success: "100%", lastRun: "10:45", phase: "P1" },
  { id: "AUT-13", name: "Source monitoring → leads inbox", owner: "News editor", level: "L4 collect / L2 use", trigger: "Every 10 min", status: "Active", success: "98.7%", lastRun: "10:40", phase: "P2" },
  { id: "AUT-14", name: "Press-release email intake", owner: "News editor", level: "L4", trigger: "Email", status: "Active", success: "99.5%", lastRun: "10:02", phase: "P2" },
  { id: "AUT-18", name: "Distribution engine (social queue)", owner: "Social media manager", level: "L3", trigger: "Publish event", status: "Active", success: "99.1%", lastRun: "10:16", phase: "P2" },
  { id: "AUT-19", name: "Nightly quality scan", owner: "SEO manager", level: "L4", trigger: "02:00 daily", status: "Active", success: "100%", lastRun: "02:00", phase: "P2" },
  { id: "AUT-21", name: "6 AM newsroom briefing", owner: "Executive editor", level: "L4", trigger: "06:00 daily", status: "Active", success: "100%", lastRun: "06:00", phase: "P2" },
  { id: "AUT-26", name: "BMD warning → prepared alert", owner: "Shift-in-charge", level: "L3", trigger: "Monitoring", status: "Active", success: "100%", lastRun: "07:53", phase: "P2" },
  { id: "AUT-22", name: "Advertiser CRM follow-ups", owner: "Ad manager", level: "L4", trigger: "15:00 daily", status: "Paused", success: "96.0%", lastRun: "Yesterday", phase: "P2" },
];

export const runs = [
  { time: "10:45", workflow: "Job heartbeats", result: "Success", ms: 120, cost: "৳0" },
  { time: "10:41", workflow: "Image pipeline", result: "Success", ms: 840, cost: "৳0" },
  { time: "10:40", workflow: "Source monitoring", result: "Failed: source timeout (PID)", ms: 30000, cost: "৳0" },
  { time: "10:40", workflow: "Source monitoring", result: "Retry succeeded", ms: 4100, cost: "৳0" },
  { time: "10:16", workflow: "Distribution engine", result: "Waiting for approval (L3)", ms: 300, cost: "৳0" },
  { time: "10:12", workflow: "AI headline suggestions", result: "Success · 3 suggestions", ms: 2300, cost: "৳1.80" },
];

export const people = [
  { name: "Editor-in-Chief (sample)", role: "Editor-in-Chief", scope: "All", mfa: "Security key", status: "Active" },
  { name: "Shift-in-charge (sample)", role: "News Editor / Shift-in-charge", scope: "All desks", mfa: "Passkey", status: "Active" },
  { name: "নাদিয়া হাসান", role: "Reporter", scope: "Economy", mfa: "Authenticator", status: "Active" },
  { name: "রাফি করিম", role: "Fact Checker", scope: "Fact Check", mfa: "Authenticator", status: "Active" },
  { name: "জেলা প্রতিনিধি, পটুয়াখালী", role: "Correspondent", scope: "Patuakhali only", mfa: "Authenticator", status: "Active" },
  { name: "Former contractor (sample)", role: "Contributor", scope: "—", mfa: "—", status: "Revoked same day" },
];

export const roleMatrix: { role: string; perms: Record<string, boolean | "own" | "flagged"> }[] = [
  { role: "Correspondent", perms: { Draft: "own", Submit: true, Edit: "own", Approve: false, Publish: false, Unpublish: false, Settings: false } },
  { role: "Reporter", perms: { Draft: true, Submit: true, Edit: "own", Approve: false, Publish: false, Unpublish: false, Settings: false } },
  { role: "Sub-editor", perms: { Draft: true, Submit: true, Edit: true, Approve: false, Publish: false, Unpublish: false, Settings: false } },
  { role: "Fact Checker", perms: { Draft: true, Submit: true, Edit: "flagged", Approve: "flagged", Publish: false, Unpublish: false, Settings: false } },
  { role: "Legal reviewer", perms: { Draft: false, Submit: false, Edit: false, Approve: "flagged", Publish: false, Unpublish: false, Settings: false } },
  { role: "Shift-in-charge", perms: { Draft: true, Submit: true, Edit: true, Approve: true, Publish: true, Unpublish: false, Settings: false } },
  { role: "Editor-in-Chief", perms: { Draft: true, Submit: true, Edit: true, Approve: true, Publish: true, Unpublish: true, Settings: false } },
  { role: "Super Admin / IT", perms: { Draft: false, Submit: false, Edit: false, Approve: false, Publish: false, Unpublish: false, Settings: true } },
];

export const audit = [
  { time: "10:45:12", who: "Shift-in-charge", action: "Published breaking alert", target: "#100101", ip: "103.x.x.x" },
  { time: "10:31:40", who: "System (AUT-13)", action: "Created lead from PID", target: "lead-8812", ip: "internal" },
  { time: "10:18:03", who: "নাদিয়া হাসান", action: "Moved to Under review", target: "#100120", ip: "103.x.x.x" },
  { time: "09:58:27", who: "Super Admin", action: "Changed role: Contributor → revoked", target: "user-219", ip: "103.x.x.x" },
  { time: "09:00:05", who: "Editor-in-Chief", action: "Added correction notice", target: "#100102", ip: "103.x.x.x" },
  { time: "08:12:55", who: "unknown", action: "Failed login ×5, rate-limited", target: "cms login", ip: "45.x.x.x" },
];

export const complaints = [
  { ref: "TN-C-2026-0141", type: "Factual error", story: "#100102", received: "Yesterday 21:10", due: "Tomorrow 21:10", status: "Resolved: correction published" },
  { ref: "TN-C-2026-0142", type: "Right of reply", story: "#100117", received: "Today 08:40", due: "In 46h", status: "With editor" },
  { ref: "TN-C-2026-0143", type: "Copyright", story: "#100113", received: "Today 09:15", due: "In 47h", status: "With legal" },
];

export const legalRequests = [
  { ref: "GOV-2026-007", from: "Regulator (sample)", type: "Takedown request", received: "28 Nov", status: "Counsel reviewing", decision: "—" },
  { ref: "CRT-2026-002", from: "Court notice (sample)", type: "Hearing notice", received: "20 Nov", status: "Closed", decision: "Response filed" },
];

export const compliance = [
  { item: "Online portal registration: follow-up with ministry", due: "2026-12-10", owner: "Publisher", status: "Due soon" },
  { item: "Monthly VAT return", due: "2026-12-15", owner: "Accountant", status: "Scheduled" },
  { item: "SSL certificate auto-renewal check", due: "2026-12-22", owner: "Tech lead", status: "Automatic" },
  { item: "Quarterly restore drill", due: "2027-01-10", owner: "Tech lead", status: "Scheduled" },
  { item: "Press card renewals (12 correspondents)", due: "2027-01-31", owner: "HR", status: "Scheduled" },
  { item: "Trade licence renewal", due: "2027-06-30", owner: "Admin", status: "Scheduled" },
  { item: "Domain renewal truenews.press", due: "2027-09-01", owner: "Tech lead", status: "Auto-renew on" },
];

export const adInventory = [
  { slot: "Header leaderboard", size: "728×90 / 320×100", fill: "92%", viewability: "71%", source: "Direct + AdSense backfill" },
  { slot: "Homepage sidebar", size: "300×250", fill: "88%", viewability: "64%", source: "Ad Manager" },
  { slot: "In-article", size: "300×250 / fluid", fill: "95%", viewability: "68%", source: "Ad Manager" },
  { slot: "Mobile anchor", size: "320×50", fill: "90%", viewability: "82%", source: "AdSense" },
];

export const campaigns = [
  { advertiser: "Sample Bank", type: "Sponsored article", dates: "1–7 Dec", goal: "Fixed", delivered: "On track", status: "Live" },
  { advertiser: "Sample Telecom", type: "Leaderboard", dates: "1–31 Dec", goal: "500k impressions", delivered: "38%", status: "Live" },
  { advertiser: "Sample Real Estate", type: "Podcast sponsorship", dates: "From 10 Dec", goal: "4 episodes", delivered: "0/4", status: "Booked" },
];

export const crmLeads = [
  { company: "Sample Mobile Wallet", stage: "Proposal sent", value: "৳180,000", owner: "Ad manager", next: "Follow up Thu" },
  { company: "Sample University", stage: "New enquiry", value: "—", owner: "Unassigned", next: "Media kit sent automatically" },
  { company: "Sample Electronics", stage: "Negotiation", value: "৳95,000", owner: "Ad manager", next: "Call tomorrow" },
];
