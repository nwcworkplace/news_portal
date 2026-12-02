import { audit as auditSeed, compliance as complianceSeed } from "@/lib/admin-data";
import { L, LR, area, bool, date, dt, email, money, multi, num, pct, rating, rel, res, rows, sel, tags, text, url } from "./registry";

export const ROLES = ["Super Admin", "Managing Director", "Editor-in-Chief", "Executive Editor", "Shift-in-charge", "Desk Editor", "Sub-editor", "Reporter", "Correspondent", "Contributor", "Photojournalist", "Video Journalist", "Fact Checker", "Translator", "SEO Manager", "Social Media Manager", "Ad Manager", "Accounts Manager", "HR Manager", "Moderator", "IT Administrator", "Auditor"];

export const opsResources = [
  // ---------- Live data & monitoring ----------
  res({
    key: "elections", label: "Election results", singular: "Result", group: "Live data", icon: "Vote", phase: "P3", ids: "DAT-01 · §59",
    description: "Attributed preliminary and official results by constituency. Sample constituencies and parties only.", title: "constituency", status: "status",
    fields: [text("constituency", "Constituency", LR), text("division", "Division", L), text("candidate", "Candidate", L), text("party", "Party", L), num("votes", "Votes", L), pct("reported", "Centres reported", L), sel("status", "Status", ["Preliminary", "Official"], L), text("source", "Source")],
    seed: rows(["constituency", "division", "candidate", "party", "votes", "reported", "status", "source"], [
      ["Constituency A (sample)", "Dhaka", "Candidate 1 (sample)", "Party Alpha", 84210, 100, "Official", "Election Commission (sample)"], ["Constituency A (sample)", "Dhaka", "Candidate 2 (sample)", "Party Beta", 61330, 100, "Official", "Election Commission (sample)"],
      ["Constituency B (sample)", "Chattogram", "Candidate 3 (sample)", "Party Beta", 50120, 76, "Preliminary", "Returning officer (sample)"], ["Constituency B (sample)", "Chattogram", "Candidate 4 (sample)", "Party Gamma", 47800, 76, "Preliminary", "Returning officer (sample)"],
      ["Constituency C (sample)", "Sylhet", "Candidate 5 (sample)", "Independent", 39200, 52, "Preliminary", "Returning officer (sample)"], ["Constituency C (sample)", "Sylhet", "Candidate 6 (sample)", "Party Alpha", 41010, 52, "Preliminary", "Returning officer (sample)"],
    ]),
  }),
  res({
    key: "matches", label: "Sports scores", singular: "Match", group: "Live data", icon: "Trophy", phase: "P3", ids: "DAT-02 · §60",
    description: "Live scores and results from a licensed data feed. Sample fixtures only.", title: "title", status: "status",
    fields: [text("title", "Match", LR), sel("sport", "Sport", ["Cricket", "Football"], L), text("competition", "Competition", L), text("score", "Score", L), sel("status", "Status", ["Scheduled", "Live", "Finished"], L), dt("startsAt", "Starts", L), text("source", "Source")],
    seed: rows(["title", "sport", "competition", "score", "status", "startsAt", "source"], [["Rajshahi Division vs Dhaka Division", "Cricket", "National School Cricket (sample)", "Rajshahi won by 2 wickets", "Finished", "2026-11-30T14:00", "Licensed feed (sample)"], ["Sylhet Division vs Khulna Division", "Cricket", "National School Cricket (sample)", "142/4 (17.2)", "Live", "2026-12-01T14:00", "Licensed feed (sample)"], ["Dhaka Club XI vs Chattogram Club XI", "Football", "Sample League", "—", "Scheduled", "2026-12-02T16:00", "Licensed feed (sample)"], ["Barishal FC vs Rangpur FC", "Football", "Sample League", "2–1", "Finished", "2026-11-29T16:00", "Licensed feed (sample)"]]),
  }),
  res({
    key: "market-rates", label: "Market & price data", singular: "Rate", group: "Live data", icon: "LineChart", phase: "P2", ids: "WEB-15 · DAT-03 · §61 §66",
    description: "Currency, gold, fuel and stock data with source, update time and fallback. Values are samples.", title: "item",
    fields: [text("item", "Item", LR), num("value", "Value", L), text("unit", "Unit", L), pct("change", "Change", L), text("source", "Source", L), dt("updatedAt", "Updated", L)],
    seed: rows(["item", "value", "unit", "change", "source", "updatedAt"], [["USD → BDT", 121.5, "৳", 0.1, "Bangladesh Bank (sample)", "2026-12-01T10:00"], ["EUR → BDT", 129.8, "৳", -0.2, "Bangladesh Bank (sample)", "2026-12-01T10:00"], ["GBP → BDT", 152.4, "৳", 0.3, "Bangladesh Bank (sample)", "2026-12-01T10:00"], ["Gold 22K", 145000, "৳ per bhori", 0.8, "Jewellers' association (sample)", "2026-12-01T09:00"], ["DSEX", 5210, "points", -0.4, "Authorised feed (sample)", "2026-12-01T14:30"], ["Octane", 126, "৳ per litre", 0, "Official notice (sample)", "2026-11-01T00:00"]]),
  }),
  res({
    key: "data-feeds", label: "Data feeds", singular: "Feed", group: "Live data", icon: "Gauge", phase: "P2", ids: "AUT-44 · §66 (automation)",
    description: "Structured data feeds. Each has a source, sync frequency, validation and a fallback when the source fails.", title: "name", status: "status",
    fields: [text("name", "Feed", LR), sel("kind", "Kind", ["Weather", "Prayer times", "Currency", "Gold", "Stock", "Sports", "Elections", "Fuel", "Holidays", "Indicators"], L), text("source", "Source", L), text("frequency", "Frequency", L), dt("lastSync", "Last sync", L), sel("status", "Status", ["Healthy", "Delayed", "Failed", "Paused"], L), text("fallback", "Fallback")],
    seed: rows(["name", "kind", "source", "frequency", "lastSync", "status", "fallback"], [["Exchange rates", "Currency", "Bangladesh Bank", "Hourly", "2026-12-01T10:00", "Healthy", "Last known value with timestamp"], ["Prayer times by district", "Prayer times", "Calculated (Karachi method, sample)", "Daily", "2026-12-01T00:05", "Healthy", "Cached day"], ["BMD warnings", "Weather", "BMD website", "10 min", "2026-12-01T10:40", "Delayed", "Manual check by shift-in-charge"], ["Gold price", "Gold", "Jewellers' association", "Daily", "2026-12-01T09:00", "Healthy", "Previous day"], ["DSE index", "Stock", "Authorised vendor (later)", "1 min", "", "Paused", "Hide widget"], ["Cricket scores", "Sports", "Licensed feed (later)", "Live", "", "Paused", "Live blog"], ["Public holidays", "Holidays", "Government gazette", "Yearly", "2026-01-01T00:00", "Healthy", "Static list"], ["Fuel prices", "Fuel", "Official notices", "On change", "2026-11-01T00:00", "Healthy", "Last notice"]]),
  }),
  res({
    key: "sources", label: "Monitored sources", singular: "Source", group: "Live data", icon: "Rss", phase: "P2", ids: "AUT-13 · AGG-01 · §2 §26",
    description: "Approved sources watched around the clock: RSS, licensed agency feeds, and change detection on official websites.", title: "name", status: "status",
    fields: [text("name", "Source", LR), sel("kind", "Method", ["RSS", "Website change", "API", "Email", "Agency feed"], L), url("url", "URL"), text("frequency", "Frequency", L), bool("licensed", "Licensed / official", L), sel("status", "Status", ["Active", "Failing", "Paused"], L), dt("lastItem", "Last item", L)],
    seed: rows(["name", "kind", "url", "frequency", "licensed", "status", "lastItem"], [["PID press releases", "Website change", "https://pressinform.gov.bd", "10 min", true, "Active", "2026-12-01T10:31"], ["BMD warnings", "Website change", "https://live6.bmd.gov.bd", "10 min", true, "Failing", "2026-12-01T07:52"], ["Bangladesh Bank circulars", "Website change", "https://www.bb.org.bd", "30 min", true, "Active", "2026-12-01T09:10"], ["Education board notices", "Website change", "", "30 min", true, "Active", "2026-12-01T08:44"], ["National news agency", "Agency feed", "", "Live", true, "Active", "2026-12-01T10:45"], ["press@truenews.press", "Email", "", "Live", true, "Active", "2026-12-01T08:02"], ["ISPR", "Website change", "", "30 min", true, "Active", "2026-11-30T18:00"], ["International wire (licensed)", "Agency feed", "", "Live", true, "Paused", ""]]),
  }),
  res({
    key: "news-leads", label: "Leads inbox", singular: "Lead", group: "Live data", icon: "Inbox", phase: "P2", ids: "AUT-13 · AUT-14 · AUT-15 · §3",
    description: "Leads collected from monitored sources, with duplicates merged. Leads never publish automatically.", title: "title", status: "status",
    fields: [text("title", "Lead", LR), text("source", "Source", L), dt("detected", "Detected", L), text("desk", "Desk", L), num("duplicates", "Duplicates merged", L), sel("priority", "Priority", ["Normal", "High"], L), sel("status", "Status", ["New", "Assigned", "Drafted", "Ignored", "Published"], L), url("link", "Original link")],
    actions: [{ label: "Create draft", set: { status: "Drafted" }, when: ["New", "Assigned"], tone: "primary" }, { label: "Ignore", set: { status: "Ignored" }, when: ["New"] }],
    seed: rows(["title", "source", "detected", "desk", "duplicates", "priority", "status", "link"], [["Ministry notice on coastal relief allocation (sample)", "PID press releases", "2026-12-01T10:31", "National", 2, "High", "New", ""], ["Maritime port warning signal raised (sample)", "BMD warnings", "2026-12-01T07:52", "National", 0, "High", "Assigned", ""], ["Circular on mobile financial services limits (sample)", "Bangladesh Bank circulars", "2026-12-01T09:10", "Economy", 1, "Normal", "New", ""], ["Admission test schedule (scanned PDF, OCR) (sample)", "Education board notices", "2026-12-01T08:44", "Education", 0, "Normal", "Drafted", ""], ["Press release: district health camp (sample)", "press@truenews.press", "2026-12-01T08:02", "Bangladesh", 0, "Normal", "New", ""]]),
  }),

  // ---------- Automation & AI ----------

  // ---------- People & HR ----------
  res({
    key: "staff", label: "Users & staff", singular: "User", group: "People & HR", icon: "Users", phase: "P1", ids: "EWF-01 · SEC-01 · LEG-12 · §18 §65",
    description: "Staff and correspondent register with roles, scopes and sign-in security. Leavers lose access the same day.", title: "name", status: "status",
    fields: [text("name", "Name", LR), text("designation", "Designation", L), sel("role", "Role", ROLES, L), rel("departmentId", "Department", "departments"), text("department", "Department (text)", L), text("mobile", "Mobile"), text("photo", "Photo (150×150)"), bool("pushPermission", "Can send push alerts", L), text("scope", "Scope (category / district)", L), email("email", "Work email"), sel("mfa", "Second factor", ["Security key", "Passkey", "Authenticator", "None"], L), date("joined", "Joined"), sel("status", "Status", ["Active", "On leave", "Suspended", "Revoked"], L)],
    actions: [{ label: "Suspend", set: { status: "Suspended" }, when: ["Active"], tone: "danger" }, { label: "Revoke access", set: { status: "Revoked" }, when: ["Active", "Suspended", "On leave"], tone: "danger" }, { label: "Reactivate", set: { status: "Active" }, when: ["Suspended"] }],
    seed: [
      { id: "stf-1", name: "Editor-in-Chief (sample)", role: "Editor-in-Chief", department: "Editorial", scope: "All", email: "eic@truenews.press", mfa: "Security key", joined: "2026-01-10", status: "Active" },
      { id: "stf-2", name: "Shift-in-charge (sample)", role: "Shift-in-charge", department: "Editorial", scope: "All desks", email: "shift@truenews.press", mfa: "Passkey", joined: "2026-02-01", status: "Active" },
      { id: "stf-3", name: "Nadia Hasan", role: "Reporter", department: "Economy", scope: "Economy", email: "nadia@truenews.press", mfa: "Authenticator", joined: "2026-03-01", status: "Active" },
      { id: "stf-4", name: "Rafi Karim", role: "Fact Checker", department: "Fact Check", scope: "Fact Check", email: "rafi@truenews.press", mfa: "Authenticator", joined: "2026-03-01", status: "Active" },
      { id: "stf-5", name: "Sumaiya Akter", role: "Reporter", department: "Education", scope: "Education", email: "sumaiya@truenews.press", mfa: "Authenticator", joined: "2026-03-15", status: "On leave" },
      { id: "stf-6", name: "District Correspondent, Patuakhali", role: "Correspondent", department: "Bangladesh", scope: "Patuakhali only", email: "patuakhali@truenews.press", mfa: "Authenticator", joined: "2026-04-01", status: "Active" },
      { id: "stf-7", name: "District Correspondent, Bhola", role: "Correspondent", department: "Bangladesh", scope: "Bhola only", email: "bhola@truenews.press", mfa: "Authenticator", joined: "2026-04-01", status: "Active" },
      { id: "stf-8", name: "Ad manager (sample)", role: "Ad Manager", department: "Revenue", scope: "Revenue", email: "ads@truenews.press", mfa: "Authenticator", joined: "2026-05-01", status: "Active" },
      { id: "stf-9", name: "IT administrator (sample)", role: "IT Administrator", department: "IT", scope: "Platform", email: "it@truenews.press", mfa: "Security key", joined: "2026-01-15", status: "Active" },
      { id: "stf-10", name: "Former contractor (sample)", role: "Contributor", department: "Bangladesh", scope: "—", email: "", mfa: "None", joined: "2026-05-01", status: "Revoked" },
    ],
  }),
  res({
    key: "press-cards", label: "Press cards", singular: "Press card", group: "People & HR", icon: "IdCard", phase: "P2", ids: "LEG-13 · §65",
    description: "Digital press cards. The public can check a card's validity on the website without seeing private data.", title: "number", status: "status",
    fields: [text("number", "Card number", LR), text("holder", "Holder", L), text("district", "District", L), date("issued", "Issued", L), date("expires", "Expires", L), sel("status", "Status", ["Valid", "Expired", "Revoked", "Pending"], L)],
    actions: [{ label: "Revoke", set: { status: "Revoked" }, when: ["Valid", "Pending"], tone: "danger" }],
    seed: rows(["number", "holder", "district", "issued", "expires", "status"], [["TN-PC-0001", "Nadia Hasan", "Dhaka", "2026-03-01", "2027-02-28", "Valid"], ["TN-PC-0002", "Rafi Karim", "Dhaka", "2026-03-01", "2027-02-28", "Valid"], ["TN-PC-0014", "District Correspondent, Patuakhali", "Patuakhali", "2026-04-01", "2027-03-31", "Valid"], ["TN-PC-0015", "District Correspondent, Bhola", "Bhola", "2026-04-01", "2027-03-31", "Valid"], ["TN-PC-0009", "Former contractor (sample)", "Gazipur", "2026-05-01", "2027-04-30", "Revoked"]]),
  }),

  // ---------- Operations & finance ----------
  res({
    key: "compliance", label: "Compliance calendar", singular: "Compliance item", group: "Operations", icon: "ClipboardCheck", phase: "P1", ids: "AUT-03 · LEG-01 · §47 §53",
    description: "Registration, licences, VAT returns, renewals and reviews with owners and reminders. Real dates come from counsel and the accountant.", title: "item", status: "status",
    fields: [text("item", "Item", LR), date("due", "Due", L), text("owner", "Owner", L), sel("recurrence", "Repeats", ["One-off", "Monthly", "Quarterly", "Annual"], L), sel("status", "Status", ["Scheduled", "Due soon", "Overdue", "Done", "Automatic"], L)],
    actions: [{ label: "Mark done", set: { status: "Done" }, when: ["Scheduled", "Due soon", "Overdue"], tone: "primary" }],
    seed: [...complianceSeed.map((c) => ({ item: c.item, due: c.due, owner: c.owner, recurrence: /VAT/.test(c.item) ? "Monthly" : /drill/.test(c.item) ? "Quarterly" : /licence|Domain/.test(c.item) ? "Annual" : "One-off", status: c.status })),
      { item: "Data protection: vendor DPA review", due: "2027-02-01", owner: "Counsel", recurrence: "Annual", status: "Scheduled" }, { item: "Policy review: AI usage policy", due: "2027-03-01", owner: "Editor-in-Chief", recurrence: "Annual", status: "Scheduled" }],
  }),
  res({
    key: "tasks", label: "Tasks", singular: "Task", group: "Operations", icon: "ListTodo", phase: "P2", ids: "AUT-19 · §61 (automation)",
    description: "Internal tasks, including those created automatically by quality scans, complaints and failed workflows.", title: "title", status: "status",
    fields: [text("title", "Task", LR), text("assignee", "Assignee", L), text("department", "Department", L), date("due", "Due", L), sel("priority", "Priority", ["Low", "Normal", "High"], L), sel("source", "Source", ["Manual", "Automation", "Meeting", "Complaint", "Quality scan"], L), sel("status", "Status", ["To do", "In progress", "Blocked", "Done"], L)],
    actions: [{ label: "Done", set: { status: "Done" }, when: ["To do", "In progress", "Blocked"], tone: "primary" }],
    seed: rows(["title", "assignee", "department", "due", "priority", "source", "status"], [["Fix 3 broken links found tonight", "SEO manager", "Digital", "2026-12-01", "Normal", "Quality scan", "To do"], ["Two OG images over 300 KB", "Photo desk", "Editorial", "2026-12-01", "Low", "Quality scan", "To do"], ["Reply to right-of-reply request", "Editor-in-Chief", "Editorial", "2026-12-03", "High", "Complaint", "In progress"], ["Investigate PID monitoring timeouts", "Automation engineer", "IT", "2026-12-02", "Normal", "Automation", "In progress"], ["Prepare Victory Day hub", "National desk", "Editorial", "2026-12-12", "Normal", "Meeting", "To do"]]),
  }),

  // ---------- Platform ----------
  res({
    key: "audit", label: "Audit log", singular: "Audit entry", group: "Platform", icon: "ScrollText", phase: "P1", ids: "SEC-06 · §46", readonly: true,
    description: "Tamper-resistant record of every create, edit, publish and delete, logins and permission changes. Your changes in this demo are added here automatically.", title: "action",
    fields: [dt("time", "Time", L), text("actor", "Who", L), text("action", "Action", LR), text("resource", "Area", L), text("record", "Record", L), text("ip", "IP", L)],
    seed: auditSeed.map((a, i) => ({ id: `aud-seed-${i}`, time: `2026-12-01T${a.time}`, actor: a.who, action: a.action, resource: "", record: a.target, ip: a.ip })),
  }),
  res({
    key: "api-keys", label: "API keys", singular: "API key", group: "Platform", icon: "KeyRound", phase: "P1", ids: "SEC-04 · §52",
    description: "Keys for the content API with scopes and rate limits. The automation service account cannot publish.", title: "name", status: "status",
    fields: [text("name", "Name", LR), sel("scope", "Scope", ["Read content", "Write drafts & tasks", "Analytics", "Admin"], L), text("owner", "Owner", L), date("lastUsed", "Last used", L), num("rateLimit", "Requests per minute", L), sel("status", "Status", ["Active", "Revoked"], L)],
    actions: [{ label: "Revoke", set: { status: "Revoked" }, when: ["Active"], tone: "danger" }],
    seed: rows(["name", "scope", "owner", "lastUsed", "rateLimit", "status"], [["Mobile app (future)", "Read content", "IT", "", 600, "Active"], ["n8n service account", "Write drafts & tasks", "Automation engineer", "2026-12-01", 120, "Active"], ["Looker Studio", "Analytics", "Management", "2026-12-01", 60, "Active"], ["Old test key", "Admin", "IT", "2026-09-01", 60, "Revoked"]]),
  }),
  res({
    key: "webhooks", label: "Webhooks", singular: "Webhook", group: "Platform", icon: "Webhook", phase: "P2", ids: "AUT-12 · §52",
    description: "Signed webhooks from the content outbox to the automation hub and partners.", title: "name", status: "status",
    fields: [text("name", "Name", LR), url("url", "Endpoint", L), multi("events", "Events", ["content.published", "content.updated", "content.corrected", "content.unpublished", "payment.verified", "lead.created"], L), bool("signed", "Signed (HMAC)", L), dt("lastDelivery", "Last delivery", L), sel("status", "Status", ["Active", "Failing", "Disabled"], L)],
    seed: rows(["name", "url", "events", "signed", "lastDelivery", "status"], [["Automation hub", "https://automation.truenews.press/webhook/content", ["content.published", "content.updated", "content.corrected", "content.unpublished"], true, "2026-12-01T10:15", "Active"], ["Accounting sync", "https://automation.truenews.press/webhook/payments", ["payment.verified"], true, "2026-12-01T11:20", "Active"], ["Partner syndication (later)", "https://partner.example/hook", ["content.published"], true, "", "Disabled"]]),
  }),
  res({
    key: "integrations", label: "Integrations", singular: "Integration", group: "Platform", icon: "Boxes", phase: "P1", ids: "§52 · integration health",
    description: "Every third-party service with its connection status and phase.", title: "name", status: "status",
    fields: [text("name", "Service", LR), sel("category", "Category", ["Analytics", "Search", "Ads", "CDN & security", "Video", "Social", "Messaging", "Payments", "Notifications", "Email", "AI", "Data"], L), sel("phase", "Phase", ["P1", "P2", "P3"], L), sel("status", "Status", ["Connected", "Not connected", "Error", "Later"], L), area("notes", "Notes")],
    seed: rows(["name", "category", "phase", "status", "notes"], [["Google Analytics 4", "Analytics", "P1", "Connected", "Consent mode on"], ["Google Search Console", "Search", "P1", "Connected", ""], ["Google Tag Manager", "Analytics", "P1", "Connected", "2 publishers only"], ["Google Ad Manager", "Ads", "P1", "Connected", ""], ["Google AdSense", "Ads", "P1", "Connected", "Backfill"], ["CDN & WAF", "CDN & security", "P1", "Connected", ""], ["YouTube", "Video", "P1", "Connected", ""], ["Facebook Page (Meta API)", "Social", "P2", "Connected", ""], ["Telegram Bot API", "Social", "P2", "Connected", ""], ["WhatsApp Business", "Messaging", "P3", "Later", "Channels posting stays manual"], ["SMS gateway", "Messaging", "P3", "Later", "OTP for reader accounts"], ["bKash", "Payments", "P3", "Later", "Merchant onboarding"], ["Nagad", "Payments", "P3", "Later", ""], ["SSLCommerz", "Payments", "P3", "Later", ""], ["Web push provider", "Notifications", "P2", "Connected", ""], ["Email service", "Email", "P2", "Connected", ""], ["AI provider (via gateway)", "AI", "P2", "Connected", "No training on our data"], ["Weather data", "Data", "P2", "Error", "BMD page timeout"], ["Sports data (licensed)", "Data", "P3", "Later", ""], ["Maps", "Data", "P3", "Not connected", ""]]),
  }),
  res({
    key: "backups", label: "Backups", singular: "Backup", group: "Platform", icon: "DatabaseBackup", phase: "P1", ids: "OPS-01…04 · §50", readonly: true,
    description: "Database, media, configuration and workflow backups with retention and verification.", title: "name", status: "status",
    fields: [text("name", "Backup", LR), sel("kind", "Kind", ["Point-in-time recovery", "Database snapshot", "Media replication", "Off-site export", "Workflows to Git", "Config"], L), dt("lastRun", "Last run", L), text("size", "Size", L), text("retention", "Retention", L), sel("status", "Status", ["Success", "Running", "Failed"], L)],
    seed: rows(["name", "kind", "lastRun", "size", "retention", "status"], [["Postgres PITR", "Point-in-time recovery", "2026-12-01T10:45", "—", "7 days continuous", "Success"], ["Daily snapshot", "Database snapshot", "2026-12-01T03:00", "4.2 GB", "35 days", "Success"], ["Monthly snapshot", "Database snapshot", "2026-12-01T03:10", "4.2 GB", "12 months", "Success"], ["Media (object lock + second region)", "Media replication", "2026-12-01T10:44", "312 GB", "Versioned", "Success"], ["Weekly encrypted export", "Off-site export", "2026-11-29T04:00", "6.8 GB", "8 weeks", "Success"], ["Automation workflows", "Workflows to Git", "2026-12-01T02:30", "1.1 MB", "Git history", "Success"]]),
  }),
  res({
    key: "seo-issues", label: "SEO issues", singular: "SEO issue", group: "Platform", icon: "Search", phase: "P2", ids: "SEO-09 · AUT-19 · §33",
    description: "Problems found by the nightly scan and Search Console.", title: "issue", status: "status",
    fields: [text("issue", "Issue", LR), text("url", "URL", L), sel("severity", "Severity", ["High", "Medium", "Low"], L), date("detected", "Detected", L), sel("status", "Status", ["Open", "Fixed", "Ignored"], L)],
    actions: [{ label: "Mark fixed", set: { status: "Fixed" }, when: ["Open"], tone: "primary" }],
    seed: rows(["issue", "url", "severity", "detected", "status"], [["Broken internal link", "/category/sports", "Medium", "2026-12-01", "Open"], ["Open Graph image over 300 KB", "/national/100101/coastal-cyclone-shelters", "Low", "2026-12-01", "Open"], ["Missing alt text", "/country/kushtia", "Medium", "2026-12-01", "Open"], ["Indexing: crawled, not indexed", "/en/category/education", "Low", "2026-11-30", "Ignored"], ["Duplicate title", "/latest", "Low", "2026-11-29", "Fixed"]]),
  }),
  res({
    key: "languages", label: "Languages", singular: "Language", group: "Platform", icon: "Languages", phase: "P1", ids: "LNG-01 · §5",
    description: "Editions and future languages. The data model allows more languages from day one.", title: "name", status: "status",
    fields: [text("name", "Language", LR), text("code", "Code", L), text("path", "URL", L), bool("isDefault", "Default", L), sel("status", "Status", ["Live", "Planned"], L)],
    seed: rows(["name", "code", "path", "isDefault", "status"], [["বাংলা", "bn-BD", "/", true, "Live"], ["English", "en", "/en", false, "Live"], ["العربية (Arabic, for Gulf readers)", "ar", "/ar", false, "Planned"], ["Bahasa Melayu", "ms", "/ms", false, "Planned"]]),
  }),
  res({
    key: "experiments", label: "A/B tests", singular: "Experiment", group: "Platform", icon: "FlaskConical", phase: "P3", ids: "ANL-06 · §35",
    description: "Headline, layout and offer tests.", title: "name", status: "status",
    fields: [text("name", "Test", LR), sel("kind", "Type", ["Headline", "Layout", "Offer"], L), text("variantA", "Variant A"), text("variantB", "Variant B"), text("metric", "Metric", L), text("winner", "Winner", L), sel("status", "Status", ["Draft", "Running", "Finished"], L)],
    seed: rows(["name", "kind", "variantA", "variantB", "metric", "winner", "status"], [["Cyclone headline", "Headline", "Shelters open", "Warning signal raised", "Click-through", "B (+11%)", "Finished"], ["Membership offer", "Offer", "7-day trial", "First month ৳49", "Trial starts", "—", "Running"], ["Homepage TV strip position", "Layout", "Below lead", "Below fold", "Video plays", "—", "Draft"]]),
  }),
  res({
    key: "campaigns", label: "Marketing campaigns", singular: "Marketing campaign", group: "Platform", icon: "TrendingUp", phase: "P3", ids: "AUT-43 · §35 §25 (automation)",
    description: "Audience growth campaigns with spend caps. Automatic pausing is allowed; budget increases need management approval.", title: "name", status: "status",
    fields: [text("name", "Campaign", LR), sel("channel", "Channel", ["Facebook ads", "Google ads", "Email", "Partnerships"], L), money("budget", "Budget", L), money("spend", "Spend", L), money("cpa", "Cost per sign-up", L), num("conversions", "Sign-ups", L), bool("autoPause", "Auto-pause if CPA > target"), sel("status", "Status", ["Draft", "Running", "Paused", "Ended"], L)],
    seed: rows(["name", "channel", "budget", "spend", "cpa", "conversions", "autoPause", "status"], [["Newsletter growth Dec", "Facebook ads", 50000, 18200, 22, 827, true, "Running"], ["Launch awareness (Pohela Boishakh)", "Google ads", 200000, 0, 0, 0, true, "Draft"], ["Diaspora readers UK", "Facebook ads", 30000, 30000, 61, 491, true, "Ended"]]),
  }),
  res({
    key: "utm-links", label: "Tracking links", singular: "Tracking link", group: "Platform", icon: "Link2", phase: "P2", ids: "ANL-01 · §35",
    description: "UTM-tagged links for social, newsletters and campaigns.", title: "label",
    fields: [text("label", "Label", LR), url("url", "Destination", L), text("source", "utm_source", L), text("medium", "utm_medium", L), text("campaign", "utm_campaign", L), num("clicks", "Clicks", L)],
    seed: rows(["label", "url", "source", "medium", "campaign", "clicks"], [["Cyclone story on Facebook", "https://truenews.press/national/100101/coastal-cyclone-shelters", "facebook", "social", "breaking", 18402], ["Morning briefing link", "https://truenews.press/", "newsletter", "email", "morning_bn", 3120], ["Podcast show notes", "https://truenews.press/podcasts", "podcast", "audio", "show_notes", 211]]),
  }),
];
