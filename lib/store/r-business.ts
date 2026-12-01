import { L, LR, area, bool, date, dt, email, money, multi, num, pct, phone, rating, rel, res, rows, sel, tags, text, url } from "./registry";

const GATEWAYS = ["bKash", "Nagad", "Rocket", "SSLCommerz", "Card", "Bank transfer"];
const PLATFORMS = ["Facebook", "Telegram", "WhatsApp Channel", "X", "LinkedIn", "Instagram", "TikTok", "YouTube", "Threads"];

export const businessResources = [
  // ---------- Audience ----------
  res({
    key: "readers", label: "Readers", singular: "Reader", group: "Audience", icon: "Users", phase: "P3", ids: "USR-01 · USR-02 · §12",
    description: "Reader accounts with plans, preferences and privacy requests (download and delete).", title: "name", status: "status",
    fields: [text("name", "Name", LR), email("email", "Email", L), phone("phone", "Mobile"), text("district", "District", L), sel("plan", "Plan", ["Free", "Premium", "Family", "Student", "Corporate"], L), date("joined", "Joined", L),
      bool("verified", "Verified", L), sel("language", "Language", ["bn", "en"]), multi("follows", "Follows", ["National", "Economy", "Sports", "Fact Check", "Patuakhali", "Dhaka", "Sylhet"]),
      sel("status", "Status", ["Active", "Inactive", "Blocked", "Deletion requested"], L)],
    actions: [{ label: "Block", set: { status: "Blocked" }, when: ["Active", "Inactive"], tone: "danger" }, { label: "Reactivate", set: { status: "Active" }, when: ["Blocked", "Inactive"] }],
    seed: rows(["name", "email", "phone", "district", "plan", "joined", "verified", "language", "follows", "status"], [
      ["Reader One (sample)", "reader1@example.com", "+8801700000001", "Dhaka", "Premium", "2026-04-14", true, "bn", ["National", "Economy"], "Active"],
      ["Reader Two (sample)", "reader2@example.com", "+8801700000002", "Patuakhali", "Free", "2026-05-02", true, "bn", ["Patuakhali"], "Active"],
      ["Reader Three (sample)", "reader3@example.com", "", "London (diaspora)", "Premium", "2026-06-11", true, "en", ["National", "Fact Check"], "Active"],
      ["Reader Four (sample)", "reader4@example.com", "+8801700000004", "Sylhet", "Student", "2026-08-20", true, "bn", ["Sports"], "Inactive"],
      ["Reader Five (sample)", "reader5@example.com", "", "Chattogram", "Free", "2026-09-01", false, "bn", [], "Deletion requested"],
    ]),
  }),
  res({
    key: "comments", label: "Comments", singular: "Comment", group: "Audience", icon: "MessagesSquare", phase: "P3", ids: "ENG-06 · AUT-37 · §13",
    description: "Pre-moderated comments with automatic spam and abuse flags. Moderators approve, reject or escalate.", title: "text", status: "status",
    fields: [text("article", "Story", L), text("author", "Reader", L), area("text", "Comment", { required: true, list: true }), sel("status", "Status", ["Pending", "Approved", "Rejected", "Spam", "Flagged"], L), multi("flags", "Auto flags", ["Spam", "Abuse", "Personal info", "Threat", "Discrimination"]), num("likes", "Likes", L)],
    actions: [{ label: "Approve", set: { status: "Approved" }, when: ["Pending", "Flagged"], tone: "primary" }, { label: "Reject", set: { status: "Rejected" }, when: ["Pending", "Flagged"], tone: "danger" }, { label: "Mark spam", set: { status: "Spam" }, when: ["Pending", "Flagged"] }],
    seed: rows(["article", "author", "text", "status", "flags", "likes"], [
      ["#100101", "Reader One (sample)", "আমাদের এলাকায় আশ্রয়কেন্দ্রে পানি পৌঁছেছে, ধন্যবাদ।", "Approved", [], 24], ["#100101", "Reader Two (sample)", "Click here for free data!!! bit.ly/xyz", "Spam", ["Spam"], 0],
      ["#100107", "Reader Three (sample)", "Great explainer, please add AQI by area.", "Pending", [], 0], ["#100117", "Reader Four (sample)", "এই সংলাপে কারা ছিলেন তাদের নাম দিন।", "Pending", [], 2],
      ["#100109", "anonymous", "[abusive text hidden]", "Flagged", ["Abuse"], 0],
    ]),
  }),
  res({
    key: "submissions", label: "Reader submissions", singular: "Submission", group: "Audience", icon: "Inbox", phase: "P1", ids: "SUB-01 · ENG-04 · §14",
    description: "Tips, photos and videos from readers. Files go to quarantine and are scanned; consent is required before use.", title: "ref", status: "status",
    fields: [text("ref", "Reference", LR), text("district", "District", L), text("summary", "Summary", L), num("files", "Files", L), sel("scan", "Malware scan", ["Clean", "Quarantined"], L), bool("consent", "Consent given", L),
      sel("status", "Status", ["New", "With correspondent", "Fact-check queue", "Published", "Rejected", "Held"], L), area("details", "Details")],
    actions: [{ label: "Send to correspondent", set: { status: "With correspondent" }, when: ["New"] }, { label: "Send to fact check", set: { status: "Fact-check queue" }, when: ["New"] }, { label: "Reject", set: { status: "Rejected" }, when: ["New", "Held"], tone: "danger" }],
    seed: rows(["ref", "district", "summary", "files", "scan", "consent", "status", "details"], [
      ["TN-TIP-482113", "Kurigram", "Riverbank erosion photos", 3, "Clean", true, "With correspondent", ""], ["TN-TIP-482090", "Dhaka", "Viral claim about free internet", 1, "Clean", true, "Fact-check queue", ""],
      ["TN-TIP-481977", "Sylhet", "School roof damaged in storm", 2, "Quarantined", false, "Held", "File type not allowed; no consent."], ["TN-TIP-482140", "Bhola", "Shelter overcrowded", 4, "Clean", true, "New", ""],
    ]),
  }),
  res({
    key: "polls", label: "Polls", singular: "Poll", group: "Audience", icon: "Vote", phase: "P3", ids: "ENG-06 · §8 §13",
    description: "Reader polls shown on the homepage and in stories.", title: "question", status: "status",
    fields: [text("question", "Question", LR), tags("options", "Options"), num("votes", "Votes", L), sel("status", "Status", ["Draft", "Live", "Closed"], L), dt("endsAt", "Ends", L)],
    seed: rows(["question", "options", "votes", "status", "endsAt"], [
      ["শীতে আপনার এলাকায় বায়ুদূষণ কি বেড়েছে?", ["হ্যাঁ", "না", "বলতে পারছি না"], 1284, "Live", "2026-12-07T23:59"], ["Should schools start later in winter?", ["Yes", "No"], 412, "Closed", "2026-11-25T23:59"], ["Best time for the morning bulletin?", ["7 AM", "8 AM", "9 AM"], 0, "Draft", ""],
    ]),
  }),
  res({
    key: "quizzes", label: "Quizzes", singular: "Quiz", group: "Audience", icon: "HelpCircle", phase: "P3", ids: "INT-01 · §8",
    description: "News quizzes for readers.", title: "title", status: "status",
    fields: [text("title", "Title", LR), num("questions", "Questions", L), num("plays", "Plays", L), sel("status", "Status", ["Draft", "Live", "Closed"], L)],
    seed: rows(["title", "questions", "plays", "status"], [["সপ্তাহের খবর: ৫ প্রশ্ন", 5, 2310, "Live"], ["Victory Day quiz", 8, 0, "Draft"]]),
  }),
  res({
    key: "newsletters", label: "Newsletters", singular: "Newsletter", group: "Audience", icon: "Mail", phase: "P2", ids: "ENG-02 · AUT-21 · §17",
    description: "Morning briefing, evening roundup, weekly digest and district editions, in both languages.", title: "subject", status: "status",
    fields: [text("subject", "Subject", LR), sel("edition", "Edition", ["Morning briefing (BN)", "Morning briefing (EN)", "Evening roundup", "Weekly digest", "District: Patuakhali", "Breaking alert"], L), text("audience", "Audience"),
      dt("scheduled", "Send at", L), sel("status", "Status", ["Draft", "Scheduled", "Sent"], L), pct("openRate", "Open rate", L), pct("clickRate", "Click rate", L), text("sponsor", "Sponsor")],
    actions: [{ label: "Schedule", set: { status: "Scheduled" }, when: ["Draft"], tone: "primary" }],
    seed: rows(["subject", "edition", "audience", "scheduled", "status", "openRate", "clickRate", "sponsor"], [
      ["সকালের খবর: উপকূলে প্রস্তুতি", "Morning briefing (BN)", "All Bangla subscribers", "2026-12-01T07:00", "Sent", 41, 9, ""], ["Morning briefing: coastal preparations", "Morning briefing (EN)", "All English subscribers", "2026-12-01T07:00", "Sent", 47, 11, ""],
      ["সন্ধ্যার সারসংক্ষেপ", "Evening roundup", "All Bangla subscribers", "2026-12-01T19:00", "Scheduled", 0, 0, "Sample Bank"], ["Weekly digest #48", "Weekly digest", "All", "2026-12-04T09:00", "Draft", 0, 0, ""],
    ]),
  }),
  res({
    key: "subscribers", label: "Newsletter subscribers", singular: "Subscriber", group: "Audience", icon: "UserPlus", phase: "P2", ids: "ENG-02 · §17",
    description: "Double opt-in subscribers with list preferences, bounces and unsubscribes.", title: "email", status: "status",
    fields: [email("email", "Email", LR), multi("lists", "Lists", ["Morning (BN)", "Morning (EN)", "Evening", "Weekly", "Breaking", "District"], L), bool("confirmed", "Double opt-in confirmed", L), text("source", "Source", L), sel("status", "Status", ["Subscribed", "Unsubscribed", "Bounced"], L)],
    seed: rows(["email", "lists", "confirmed", "source", "status"], [["reader1@example.com", ["Morning (BN)", "Breaking"], true, "Homepage form", "Subscribed"], ["reader3@example.com", ["Morning (EN)", "Weekly"], true, "Article footer", "Subscribed"], ["old@example.com", ["Weekly"], true, "Import", "Bounced"], ["reader4@example.com", ["Morning (BN)"], false, "Homepage form", "Subscribed"], ["left@example.com", [], true, "Homepage form", "Unsubscribed"]]),
  }),
  res({
    key: "push", label: "Push alerts", singular: "Push alert", group: "Audience", icon: "Bell", phase: "P2", ids: "ENG-01 · §15",
    description: "Web push alerts. Every alert is sent by a person after checking a preview, with frequency caps and quiet hours.", title: "title", status: "status",
    fields: [text("title", "Alert text", LR), sel("audience", "Audience", ["All Bangla readers", "All English readers", "District: Patuakhali", "District: Bhola", "Topic: Fact Check", "Topic: Sports"], L), dt("sentAt", "Sent / scheduled", L), sel("status", "Status", ["Draft", "Scheduled", "Sent", "Cancelled"], L), pct("ctr", "Click-through", L), text("sentBy", "Sent by", L)],
    actions: [{ label: "Send now", set: { status: "Sent" }, when: ["Draft", "Scheduled"], tone: "primary" }, { label: "Cancel", set: { status: "Cancelled" }, when: ["Scheduled"], tone: "danger" }],
    seed: rows(["title", "audience", "sentAt", "status", "ctr", "sentBy"], [["ব্রেকিং: উপকূলে ঘূর্ণিঝড় সতর্কসংকেত", "All Bangla readers", "2026-12-01T08:05", "Sent", 12.4, "Shift-in-charge"], ["Cyclone: shelters open", "All English readers", "2026-12-01T08:20", "Sent", 9.1, "Shift-in-charge"], ["পটুয়াখালী: আশ্রয়কেন্দ্রের তালিকা", "District: Patuakhali", "", "Draft", 0, ""]]),
  }),
  res({
    key: "social-posts", label: "Social posts", singular: "Social post", group: "Audience", icon: "Share2", phase: "P2", ids: "AUT-18 · ENG-03 · §16 §23",
    description: "Publish once, distribute everywhere. Posts wait for the social editor's approval (L3) before going out.", title: "text", status: "status",
    fields: [sel("platform", "Platform", PLATFORMS, L), area("text", "Post text", { required: true, list: true }), url("link", "Link"), dt("scheduledAt", "Scheduled", L), sel("status", "Status", ["Awaiting approval", "Scheduled", "Published", "Failed", "Rejected"], L), text("utm", "UTM campaign")],
    actions: [{ label: "Approve & post", set: { status: "Published" }, when: ["Awaiting approval"], tone: "primary" }, { label: "Reject", set: { status: "Rejected" }, when: ["Awaiting approval"], tone: "danger" }, { label: "Retry", set: { status: "Scheduled" }, when: ["Failed"] }],
    seed: rows(["platform", "text", "link", "scheduledAt", "status", "utm"], [
      ["Facebook", "উপকূলে ঘূর্ণিঝড় সতর্কসংকেত, খোলা হচ্ছে আশ্রয়কেন্দ্র", "https://truenews.press/national/100101/coastal-cyclone-shelters", "2026-12-01T08:10", "Published", "breaking"],
      ["Telegram", "ভাইরাল ছবিটি এ বছরের বন্যার নয়", "https://truenews.press/fact-check/100110/viral-flood-photo-old", "2026-12-01T11:00", "Awaiting approval", "factcheck"],
      ["X", "Coastal districts open cyclone shelters", "https://truenews.press/en/national/200101/coastal-cyclone-shelters", "2026-12-01T08:25", "Failed", "breaking"],
      ["WhatsApp Channel", "আজকের শীর্ষ ৫ খবর", "https://truenews.press/", "2026-12-01T12:00", "Awaiting approval", "digest"],
      ["LinkedIn", "Freelancing training spreads beyond Dhaka", "https://truenews.press/en/technology/200105/freelancing-training-districts", "2026-12-01T15:00", "Scheduled", "feature"],
    ]),
  }),
  res({
    key: "tickets", label: "Support tickets", singular: "Ticket", group: "Audience", icon: "LifeBuoy", phase: "P2", ids: "AUT-23 · AUT-38 · §31 §64",
    description: "Reader, advertiser and subscription enquiries with priorities, deadlines and satisfaction ratings.", title: "subject", status: "status",
    fields: [text("subject", "Subject", LR), sel("channel", "Channel", ["Web form", "Email", "Phone", "Chatbot"], L), sel("category", "Category", ["Advertising", "Subscription", "Technical", "News complaint", "Jobs", "Other"], L), sel("priority", "Priority", ["Low", "Normal", "High"], L),
      sel("status", "Status", ["Open", "Pending", "Resolved", "Closed"], L), text("assignee", "Assignee", L), rating("csat", "Satisfaction")],
    actions: [{ label: "Resolve", set: { status: "Resolved" }, when: ["Open", "Pending"], tone: "primary" }],
    seed: rows(["subject", "channel", "category", "priority", "status", "assignee", "csat"], [["bKash payment not reflected", "Chatbot", "Subscription", "High", "Open", "Accounts", 0], ["Rate card request", "Web form", "Advertising", "Normal", "Resolved", "Ad manager", 5], ["App not loading videos", "Email", "Technical", "Normal", "Pending", "IT", 0], ["How do I submit a story?", "Chatbot", "Other", "Low", "Closed", "Bot", 4]]),
  }),

  // ---------- Revenue ----------
  res({
    key: "advertisers", label: "Advertisers", singular: "Advertiser", group: "Revenue", icon: "Building2", phase: "P1", ids: "REV-01 · §28 §29",
    description: "Advertiser accounts with contacts, account managers and balances.", title: "name", status: "status",
    fields: [text("name", "Name", LR), text("industry", "Industry", L), text("contact", "Contact person"), email("email", "Email"), phone("phone", "Phone"), text("manager", "Account manager", L), money("balance", "Outstanding balance", L), sel("status", "Status", ["Active", "Prospect", "Paused"], L)],
    seed: [
      { id: "adv-1", name: "Sample Bank", industry: "Banking", contact: "Marketing lead", email: "ads@samplebank.example", phone: "", manager: "Ad manager", balance: 0, status: "Active" },
      { id: "adv-2", name: "Sample Telecom", industry: "Telecom", contact: "Brand manager", email: "brand@sampletel.example", phone: "", manager: "Ad manager", balance: 120000, status: "Active" },
      { id: "adv-3", name: "Sample Real Estate", industry: "Real estate", contact: "Owner", email: "info@samplehomes.example", phone: "", manager: "Ad manager", balance: 45000, status: "Active" },
      { id: "adv-4", name: "Sample University", industry: "Education", contact: "Admissions office", email: "admissions@sampleuni.example", phone: "", manager: "Unassigned", balance: 0, status: "Prospect" },
      { id: "adv-5", name: "Sample Electronics", industry: "Retail", contact: "Sales head", email: "sales@sampleelec.example", phone: "", manager: "Ad manager", balance: 0, status: "Paused" },
    ],
  }),
  res({
    key: "ad-campaigns", label: "Ad campaigns", singular: "Campaign", group: "Revenue", icon: "Megaphone", phase: "P1", ids: "REV-01 · REV-02 · §28",
    description: "Direct campaigns with dates, targeting, goals and delivery. Delivery runs through Google Ad Manager.", title: "name", status: "status",
    fields: [text("name", "Campaign", LR), rel("advertiser", "Advertiser", "advertisers", L), sel("type", "Format", ["Display", "Sponsored article", "Video pre-roll", "Newsletter", "Podcast", "Takeover", "Native", "Classified"], L), text("placement", "Placement"),
      date("start", "Start", L), date("end", "End", L), text("goal", "Goal"), money("budget", "Budget", L), pct("delivered", "Delivered", L), multi("targeting", "Targeting", ["Bangla edition", "English edition", "Mobile", "Desktop", "Dhaka", "Chattogram", "Economy", "Sports"]),
      sel("status", "Status", ["Draft", "Pending approval", "Live", "Paused", "Completed"], L)],
    actions: [{ label: "Approve", set: { status: "Live" }, when: ["Pending approval"], tone: "primary" }, { label: "Pause", set: { status: "Paused" }, when: ["Live"] }, { label: "Resume", set: { status: "Live" }, when: ["Paused"] }],
    seed: rows(["name", "advertiser", "type", "placement", "start", "end", "goal", "budget", "delivered", "targeting", "status"], [
      ["December leaderboard", "adv-2", "Display", "Header leaderboard", "2026-12-01", "2026-12-31", "500,000 impressions", 250000, 38, ["Bangla edition", "Mobile"], "Live"],
      ["Digital safety tips", "adv-1", "Sponsored article", "Sponsored article", "2026-11-30", "2026-12-07", "Fixed", 80000, 100, ["Bangla edition"], "Live"],
      ["Podcast sponsorship", "adv-3", "Podcast", "Podcast pre-roll", "2026-12-10", "2027-01-10", "4 episodes", 60000, 0, [], "Pending approval"],
      ["Admissions season", "adv-4", "Display", "Education section", "2027-01-05", "2027-02-05", "300,000 impressions", 150000, 0, ["Education" as never], "Draft"],
      ["Year-end sale", "adv-5", "Takeover", "Homepage takeover", "2026-11-20", "2026-11-27", "1 day", 90000, 100, ["Bangla edition"], "Completed"],
    ]),
  }),
  res({
    key: "ad-placements", label: "Ad inventory", singular: "Placement", group: "Revenue", icon: "PanelsTopLeft", phase: "P1", ids: "REV-01 · §28",
    description: "Every ad slot with size, page, fill rate, viewability and rate. Slots reserve their space so pages don't jump.", title: "name",
    fields: [text("name", "Placement", LR), text("size", "Size", L), sel("page", "Page", ["Homepage", "Article", "Category", "Mobile", "Newsletter", "Podcast", "App"], L), pct("fill", "Fill", L), pct("viewability", "Viewability", L), money("rate", "Rate (CPM)", L), bool("active", "Active", L), bool("sensitiveOff", "Off on sensitive stories")],
    seed: rows(["name", "size", "page", "fill", "viewability", "rate", "active", "sensitiveOff"], [
      ["Header leaderboard", "728×90 / 320×100", "Homepage", 92, 71, 180, true, true], ["Homepage sidebar", "300×250", "Homepage", 88, 64, 150, true, true], ["In-article", "300×250 / fluid", "Article", 95, 68, 160, true, true],
      ["In-feed native", "fluid", "Category", 80, 60, 120, true, true], ["Footer banner", "970×90", "Homepage", 70, 35, 60, true, false], ["Mobile anchor", "320×50", "Mobile", 90, 82, 140, true, true],
      ["Homepage takeover", "Wallpaper + 970×250", "Homepage", 20, 90, 900, true, true], ["Newsletter slot", "600×200", "Newsletter", 50, 0, 80, true, false], ["Podcast pre-roll", "30s audio", "Podcast", 30, 0, 400, true, false],
    ]),
  }),
  res({
    key: "sponsored", label: "Sponsored content", singular: "Sponsored item", group: "Revenue", icon: "Handshake", phase: "P2", ids: "REV-04 · §28 §32 §36 (automation)",
    description: "Labelled sponsored articles and videos, excluded from Google News, with advertiser approval and deliverable tracking.", title: "title", status: "status",
    fields: [text("title", "Title", LR), rel("sponsor", "Sponsor", "advertisers", L), bool("disclosure", "Disclosure label shown", L), text("editor", "Sponsored-content editor"), sel("status", "Status", ["Brief", "Draft", "Advertiser review", "Scheduled", "Published"], L), money("price", "Price", L), text("deliverables", "Deliverables")],
    seed: rows(["title", "sponsor", "disclosure", "editor", "status", "price", "deliverables"], [["ডিজিটাল লেনদেনে নিরাপদ থাকার পাঁচ উপায়", "adv-1", true, "Branded content editor", "Published", 80000, "1 article + 2 Facebook posts"], ["Home-buying checklist", "adv-3", true, "Branded content editor", "Advertiser review", 70000, "1 article"], ["Students' guide to admissions", "adv-4", true, "", "Brief", 0, ""]]),
  }),
  res({
    key: "crm-leads", label: "Sales pipeline", singular: "Lead", group: "Revenue", icon: "Contact", phase: "P2", ids: "AUT-22 · AUT-42 · §29 §33 (automation)",
    description: "Advertising leads from the website, email and referrals, with stages, values and follow-ups.", title: "company", status: "stage",
    fields: [text("company", "Company", LR), text("contact", "Contact", L), sel("source", "Source", ["Website", "Email", "Referral", "Campaign", "Event"], L), sel("stage", "Stage", ["New", "Contacted", "Proposal sent", "Negotiation", "Won", "Lost"], L), money("value", "Value", L), text("owner", "Owner", L), text("next", "Next step", L), num("score", "Lead score")],
    actions: [{ label: "Mark won", set: { stage: "Won" }, when: ["Proposal sent", "Negotiation"], tone: "primary" }, { label: "Mark lost", set: { stage: "Lost" }, when: ["New", "Contacted", "Proposal sent", "Negotiation"], tone: "danger" }],
    seed: rows(["company", "contact", "source", "stage", "value", "owner", "next", "score"], [["Sample Mobile Wallet", "Marketing head", "Website", "Proposal sent", 180000, "Ad manager", "Follow up Thursday", 78], ["Sample University", "Admissions", "Website", "New", 0, "Unassigned", "Media kit sent automatically", 40], ["Sample Electronics", "Sales head", "Referral", "Negotiation", 95000, "Ad manager", "Call tomorrow", 66], ["Sample Hospital", "PR officer", "Event", "Contacted", 50000, "Ad manager", "Send rate card", 52]]),
  }),
  res({
    key: "plans", label: "Membership plans", singular: "Plan", group: "Revenue", icon: "Award", phase: "P3", ids: "REV-07 · §30",
    description: "Free, premium, family, student and corporate plans. Changes here show on the public membership page.", title: "name",
    fields: [text("name", "Plan", LR), money("price", "Price (৳)", L), sel("period", "Billing", ["Free", "Monthly", "Annual"], L), tags("benefits", "Benefits"), bool("adFree", "Ad-free", L), num("trialDays", "Free trial days"), bool("active", "Active", L), num("members", "Members", L)],
    seed: [
      { id: "plan-free", name: "Free", price: 0, period: "Free", benefits: ["All news", "Newsletters", "3 premium stories a month"], adFree: false, trialDays: 0, active: true, members: 48250 },
      { id: "plan-monthly", name: "Premium", price: 99, period: "Monthly", benefits: ["Unlimited premium stories", "Ad-free reading", "E-paper"], adFree: true, trialDays: 7, active: true, members: 1820 },
      { id: "plan-annual", name: "Premium annual", price: 999, period: "Annual", benefits: ["Everything in Premium", "Two months free"], adFree: true, trialDays: 7, active: true, members: 640 },
      { id: "plan-family", name: "Family", price: 199, period: "Monthly", benefits: ["Up to 4 readers", "Ad-free"], adFree: true, trialDays: 0, active: true, members: 120 },
      { id: "plan-student", name: "Student", price: 49, period: "Monthly", benefits: ["Premium with a student ID"], adFree: true, trialDays: 0, active: true, members: 310 },
      { id: "plan-corporate", name: "Corporate", price: 9999, period: "Annual", benefits: ["25 seats", "Invoice billing"], adFree: true, trialDays: 0, active: true, members: 8 },
    ],
  }),
  res({
    key: "members", label: "Subscriptions", singular: "Subscription", group: "Revenue", icon: "CreditCard", phase: "P3", ids: "REV-07 · AUT-36 · §30 §37 (automation)",
    description: "Reader subscriptions with gateway, renewal and retry status.", title: "reader", status: "status",
    fields: [text("reader", "Reader", LR), rel("plan", "Plan", "plans", L), sel("status", "Status", ["Trial", "Active", "Past due", "Cancelled", "Expired"], L), date("started", "Started", L), date("renews", "Renews", L), sel("gateway", "Gateway", GATEWAYS, L), bool("autoRenew", "Auto-renew")],
    actions: [{ label: "Cancel", set: { status: "Cancelled" }, when: ["Trial", "Active", "Past due"], tone: "danger" }],
    seed: rows(["reader", "plan", "status", "started", "renews", "gateway", "autoRenew"], [["Reader One (sample)", "plan-monthly", "Active", "2026-04-14", "2026-12-14", "bKash", true], ["Reader Three (sample)", "plan-annual", "Active", "2026-06-11", "2027-06-11", "Card", true], ["Reader Four (sample)", "plan-student", "Past due", "2026-08-20", "2026-11-20", "Nagad", true], ["Reader Six (sample)", "plan-monthly", "Trial", "2026-11-28", "2026-12-05", "SSLCommerz", true], ["Reader Seven (sample)", "plan-family", "Cancelled", "2026-03-01", "2026-10-01", "Rocket", false]]),
  }),
  res({
    key: "invoices", label: "Invoices", singular: "Invoice", group: "Revenue", icon: "Receipt", phase: "P2", ids: "AUT-39 · §31 §39 (automation)",
    description: "Advertising, subscription, sponsored and event invoices with VAT. VAT invoices follow the Mushak-6.3 format.", title: "number", status: "status",
    fields: [text("number", "Invoice no.", LR), text("customer", "Customer", L), sel("kind", "Type", ["Advertising", "Subscription", "Sponsored", "Event", "Jobs", "Classified"], L), money("amount", "Amount", L), money("vat", "VAT"), date("issued", "Issued", L), date("due", "Due", L),
      sel("status", "Status", ["Draft", "Sent", "Paid", "Overdue", "Void"], L), bool("mushak", "Mushak-6.3 format")],
    actions: [{ label: "Send", set: { status: "Sent" }, when: ["Draft"] }, { label: "Mark paid", set: { status: "Paid" }, when: ["Sent", "Overdue"], tone: "primary" }, { label: "Void", set: { status: "Void" }, when: ["Draft", "Sent"], tone: "danger" }],
    seed: rows(["number", "customer", "kind", "amount", "vat", "issued", "due", "status", "mushak"], [["TN-INV-2026-0098", "Sample Telecom", "Advertising", 120000, 18000, "2026-11-01", "2026-11-30", "Overdue", true], ["TN-INV-2026-0099", "Sample Bank", "Sponsored", 80000, 12000, "2026-11-30", "2026-12-15", "Paid", true], ["TN-INV-2026-0100", "Sample Real Estate", "Advertising", 45000, 6750, "2026-12-01", "2026-12-31", "Sent", true], ["TN-INV-2026-0101", "Corporate reader (sample)", "Subscription", 9999, 1500, "2026-12-01", "2026-12-15", "Draft", true], ["TN-INV-2026-0102", "Job advertiser (sample)", "Jobs", 3000, 450, "2026-12-01", "2026-12-08", "Paid", true]]),
  }),
  res({
    key: "payments", label: "Payments", singular: "Payment", group: "Revenue", icon: "Wallet", phase: "P3", ids: "AUT-39 · §31 §40 (automation)",
    description: "Payments from bKash, Nagad, Rocket, SSLCommerz, cards and bank transfers, matched to invoices.", title: "ref", status: "status",
    fields: [text("ref", "Transaction ref", LR), sel("gateway", "Gateway", GATEWAYS, L), money("amount", "Amount", L), text("invoice", "Invoice", L), text("payer", "Payer", L), dt("receivedAt", "Received", L), sel("status", "Status", ["Pending", "Verified", "Failed", "Refunded", "Duplicate"], L)],
    actions: [{ label: "Verify", set: { status: "Verified" }, when: ["Pending"], tone: "primary" }],
    seed: rows(["ref", "gateway", "amount", "invoice", "payer", "receivedAt", "status"], [["BK8XYZ123", "bKash", 99, "Subscription", "Reader One (sample)", "2026-11-14T10:00", "Verified"], ["NG45ABC789", "Nagad", 49, "Subscription", "Reader Four (sample)", "2026-11-20T09:00", "Failed"], ["SSL-77812", "SSLCommerz", 92000, "TN-INV-2026-0099", "Sample Bank", "2026-12-01T11:20", "Verified"], ["BANK-2211", "Bank transfer", 3450, "TN-INV-2026-0102", "Job advertiser (sample)", "2026-12-01T12:05", "Pending"], ["BK8XYZ123-2", "bKash", 99, "Subscription", "Reader One (sample)", "2026-11-14T10:01", "Duplicate"]]),
  }),
  res({
    key: "refunds", label: "Refunds", singular: "Refund", group: "Revenue", icon: "RotateCcw", phase: "P3", ids: "AUT-39 · §31",
    description: "Refund requests. Approval is required before money moves.", title: "payment", status: "status",
    fields: [text("payment", "Payment", LR), money("amount", "Amount", L), text("reason", "Reason", L), sel("status", "Status", ["Requested", "Approved", "Processed", "Rejected"], L), text("approver", "Approver", L)],
    actions: [{ label: "Approve", set: { status: "Approved" }, when: ["Requested"], tone: "primary" }, { label: "Reject", set: { status: "Rejected" }, when: ["Requested"], tone: "danger" }],
    seed: rows(["payment", "amount", "reason", "status", "approver"], [["BK8XYZ123-2", 99, "Duplicate charge", "Approved", "Accounts manager"], ["SSL-70001", 999, "Cancelled within 7 days", "Requested", ""]]),
  }),
  res({
    key: "donations", label: "Donations", singular: "Donation", group: "Revenue", icon: "Heart", phase: "P3", ids: "REV-07 · §32",
    description: "Reader donations supporting independent journalism.", title: "donor",
    fields: [text("donor", "Donor", LR), money("amount", "Amount", L), sel("gateway", "Gateway", GATEWAYS, L), bool("recurring", "Monthly", L), date("date", "Date", L), bool("anonymous", "Anonymous")],
    seed: rows(["donor", "amount", "gateway", "recurring", "date", "anonymous"], [["Reader Eight (sample)", 500, "bKash", false, "2026-11-29", false], ["Anonymous", 2000, "Card", true, "2026-11-30", true], ["Reader Nine (sample)", 200, "Nagad", true, "2026-12-01", false]]),
  }),

  // ---------- Marketplace & expansion ----------
  res({
    key: "jobs", label: "Jobs portal", singular: "Job", group: "Marketplace", icon: "Briefcase", phase: "P3", ids: "BIZ-01 · AUT-48 · §57 §63 (automation)",
    description: "Paid job listings with moderation and expiry. Published jobs appear on the public jobs page.", title: "title", status: "status",
    fields: [text("title", "Job title", LR), text("employer", "Employer", L), text("location", "Location", L), sel("category", "Category", ["Journalism", "IT", "Banking", "Education", "Health", "Sales", "Government", "NGO"], L), sel("kind", "Type", ["Full-time", "Part-time", "Contract", "Internship"], L),
      text("salary", "Salary"), date("deadline", "Deadline", L), bool("featured", "Featured", L), sel("status", "Status", ["Pending review", "Published", "Expired", "Rejected"], L), num("applications", "Applications", L), area("description", "Description")],
    actions: [{ label: "Publish", set: { status: "Published" }, when: ["Pending review"], tone: "primary" }, { label: "Reject", set: { status: "Rejected" }, when: ["Pending review"], tone: "danger" }, { label: "Expire", set: { status: "Expired" }, when: ["Published"] }],
    seed: [
      { id: "job-1", title: "District Correspondent (Bhola)", employer: "True News", location: "Bhola", category: "Journalism", kind: "Contract", salary: "Per story + allowance", deadline: "2026-12-20", featured: true, status: "Published", applications: 14, description: "Report news from Bhola district. Smartphone and verification training provided." },
      { id: "job-2", title: "Frontend Developer (Next.js)", employer: "Sample Tech Ltd", location: "Dhaka", category: "IT", kind: "Full-time", salary: "৳80,000–120,000", deadline: "2026-12-15", featured: true, status: "Published", applications: 52, description: "Build fast, accessible web apps." },
      { id: "job-3", title: "Branch Officer", employer: "Sample Bank", location: "Chattogram", category: "Banking", kind: "Full-time", salary: "Negotiable", deadline: "2026-12-10", featured: false, status: "Published", applications: 130, description: "" },
      { id: "job-4", title: "Lecturer, Mathematics", employer: "Sample University", location: "Sylhet", category: "Education", kind: "Full-time", salary: "As per policy", deadline: "2026-12-31", featured: false, status: "Published", applications: 9, description: "" },
      { id: "job-5", title: "Field Officer", employer: "Sample NGO", location: "Kurigram", category: "NGO", kind: "Contract", salary: "৳35,000", deadline: "2026-12-12", featured: false, status: "Pending review", applications: 0, description: "" },
      { id: "job-6", title: "Staff Nurse", employer: "Sample Hospital", location: "Rajshahi", category: "Health", kind: "Full-time", salary: "৳40,000", deadline: "2026-11-25", featured: false, status: "Expired", applications: 61, description: "" },
    ],
  }),
  res({
    key: "job-applications", label: "Job applications", singular: "Application", group: "Marketplace", icon: "FileSignature", phase: "P3", ids: "§57",
    description: "Applications submitted through the public jobs page.", title: "applicant", status: "status",
    fields: [rel("job", "Job", "jobs", L), text("applicant", "Applicant", LR), email("email", "Email", L), phone("phone", "Phone"), url("cv", "CV link"), sel("status", "Status", ["New", "Shortlisted", "Interview", "Rejected", "Hired"], L), dt("applied", "Applied", L)],
    seed: rows(["job", "applicant", "email", "phone", "cv", "status", "applied"], [["job-1", "Applicant A (sample)", "a@example.com", "", "", "Shortlisted", "2026-11-28T10:00"], ["job-2", "Applicant B (sample)", "b@example.com", "", "", "New", "2026-12-01T09:12"], ["job-2", "Applicant C (sample)", "c@example.com", "", "", "Interview", "2026-11-26T15:30"]]),
  }),
  res({
    key: "classifieds", label: "Classifieds", singular: "Listing", group: "Marketplace", icon: "Store", phase: "P3", ids: "BIZ-01 · §58 §65 (automation)",
    description: "Property, vehicle, rental, services and public notices, with approval, expiry and fraud reports.", title: "title", status: "status",
    fields: [text("title", "Title", LR), sel("category", "Category", ["Property", "Vehicle", "Rental", "Services", "Public notice", "Other"], L), text("price", "Price", L), text("location", "Location", L), text("contact", "Contact"), bool("featured", "Featured", L),
      sel("status", "Status", ["Pending", "Approved", "Expired", "Rejected", "Flagged"], L), date("expires", "Expires", L)],
    actions: [{ label: "Approve", set: { status: "Approved" }, when: ["Pending", "Flagged"], tone: "primary" }, { label: "Reject", set: { status: "Rejected" }, when: ["Pending", "Flagged"], tone: "danger" }],
    seed: rows(["title", "category", "price", "location", "contact", "featured", "status", "expires"], [["৩ কক্ষের ফ্ল্যাট ভাড়া, মিরপুর", "Rental", "৳25,000/month", "Dhaka", "01700-000000", true, "Approved", "2026-12-31"], ["Used motorbike 150cc", "Vehicle", "৳1,80,000", "Chattogram", "01800-000000", false, "Approved", "2026-12-20"], ["Plot for sale, Purbachal", "Property", "Negotiable", "Dhaka", "01900-000000", true, "Approved", "2027-01-15"], ["Lost certificate notice", "Public notice", "—", "Rajshahi", "", false, "Approved", "2026-12-10"], ["Too-good-to-be-true phone deal", "Other", "৳2,000", "Online", "", false, "Flagged", "2026-12-05"], ["Home tutor available", "Services", "৳6,000/month", "Sylhet", "01600-000000", false, "Pending", "2026-12-31"]]),
  }),
  res({
    key: "businesses", label: "Business directory", singular: "Business", group: "Marketplace", icon: "Building", phase: "P3", ids: "BIZ-01 · §58",
    description: "Verified business listings with premium placement.", title: "name", status: "status",
    fields: [text("name", "Business", LR), sel("category", "Category", ["Restaurant", "Hospital", "School", "Shop", "Services", "Hotel"], L), text("district", "District", L), phone("phone", "Phone"), url("website", "Website"), bool("verified", "Verified", L), bool("premium", "Premium", L), sel("status", "Status", ["Pending", "Listed", "Suspended"], L)],
    seed: rows(["name", "category", "district", "phone", "website", "verified", "premium", "status"], [["Sample Diagnostic Centre", "Hospital", "Dhaka", "", "", true, true, "Listed"], ["Sample Kacchi House", "Restaurant", "Dhaka", "", "", true, false, "Listed"], ["Sample School & College", "School", "Rajshahi", "", "", true, false, "Listed"], ["Sample Resort", "Hotel", "Cox's Bazar", "", "", false, true, "Pending"], ["Sample Electronics Store", "Shop", "Chattogram", "", "", true, false, "Listed"]]),
  }),
  res({
    key: "events", label: "Events", singular: "Event", group: "Marketplace", icon: "Ticket", phase: "P3", ids: "BIZ-01 · §63 §64 (automation)",
    description: "Conferences and seminars with tickets, QR check-in and sponsors. Open events appear on the public events page.", title: "title", status: "status",
    fields: [text("title", "Event", LR), dt("date", "Date", L), text("venue", "Venue", L), text("city", "City"), money("price", "Ticket price", L), num("capacity", "Capacity", L), num("registered", "Registered", L), sel("status", "Status", ["Draft", "Open", "Sold out", "Closed"], L), text("sponsor", "Sponsor"), area("description", "Description")],
    seed: [
      { id: "evt-1", title: "True News Fact-Check Summit 2027", date: "2027-01-20T10:00", venue: "Sample Convention Hall", city: "Dhaka", price: 0, capacity: 300, registered: 212, status: "Open", sponsor: "Sample Bank", description: "Workshops on verifying images, video and data." },
      { id: "evt-2", title: "Digital Bangladesh Business Forum", date: "2027-02-10T09:30", venue: "Sample Hotel", city: "Dhaka", price: 2500, capacity: 150, registered: 150, status: "Sold out", sponsor: "Sample Telecom", description: "" },
      { id: "evt-3", title: "District Journalism Bootcamp", date: "2027-03-05T09:00", venue: "Sample Press Club", city: "Khulna", price: 500, capacity: 60, registered: 18, status: "Open", sponsor: "", description: "Two days of training for district correspondents." },
    ],
  }),
  res({
    key: "registrations", label: "Event registrations", singular: "Registration", group: "Marketplace", icon: "QrCode", phase: "P3", ids: "§63",
    description: "Tickets with QR codes and check-in status.", title: "attendee", status: "ticket",
    fields: [rel("event", "Event", "events", L), text("attendee", "Attendee", LR), email("email", "Email", L), sel("ticket", "Ticket", ["Free", "Standard", "VIP"], L), bool("paid", "Paid", L), bool("checkedIn", "Checked in", L), text("code", "Ticket code", L)],
    actions: [{ label: "Check in", set: { checkedIn: true } }],
    seed: rows(["event", "attendee", "email", "ticket", "paid", "checkedIn", "code"], [["evt-1", "Attendee A (sample)", "a@example.com", "Free", true, false, "TN-EVT1-0001"], ["evt-2", "Attendee B (sample)", "b@example.com", "VIP", true, false, "TN-EVT2-0044"], ["evt-3", "Attendee C (sample)", "c@example.com", "Standard", false, false, "TN-EVT3-0007"]]),
  }),
  res({
    key: "brands", label: "Brands & sites", singular: "Brand", group: "Marketplace", icon: "Globe", phase: "P3", ids: "BIZ-01 · §66",
    description: "Multi-brand expansion under one CMS: each brand with its own domain, languages and editor.", title: "name", status: "status",
    fields: [text("name", "Brand", LR), text("domain", "Domain", L), sel("kind", "Type", ["Main", "TV", "Fact Check", "Sports", "Business", "Jobs", "Audio", "E-paper", "Education", "Global"], L), multi("languages", "Languages", ["bn", "en"], L), sel("status", "Status", ["Live", "Planned"], L), text("editor", "Editor")],
    seed: rows(["name", "domain", "kind", "languages", "status", "editor"], [["True News", "truenews.press", "Main", ["bn", "en"], "Live", "Editor-in-Chief"], ["True News TV", "tv.truenews.press", "TV", ["bn"], "Planned", ""], ["True News Fact Check", "factcheck.truenews.press", "Fact Check", ["bn", "en"], "Planned", ""], ["True News Sports", "sports.truenews.press", "Sports", ["bn"], "Planned", ""], ["True News Business", "business.truenews.press", "Business", ["bn", "en"], "Planned", ""], ["True News Jobs", "jobs.truenews.press", "Jobs", ["bn"], "Planned", ""], ["True News Audio", "audio.truenews.press", "Audio", ["bn"], "Planned", ""], ["True News E-Paper", "epaper.truenews.press", "E-paper", ["bn"], "Planned", ""], ["True News Education", "education.truenews.press", "Education", ["bn"], "Planned", ""], ["True News Global", "global.truenews.press", "Global", ["en"], "Planned", ""]]),
  }),
];
