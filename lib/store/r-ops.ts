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
  res({
    key: "workflows", label: "Automation registry", singular: "Workflow", group: "Automation & AI", icon: "Workflow", phase: "P2", ids: "AUT-01 · AUT-10 · AUT-11 · §68–§70",
    description: "Every automation with owner, level, trigger, approval, limits, retries and an off switch.", title: "name", status: "status",
    fields: [text("name", "Workflow", LR), sel("department", "Department", ["Newsroom", "Distribution", "Revenue", "Finance", "HR", "IT", "Management"], L), text("owner", "Owner", L), text("trigger", "Trigger", L), sel("level", "Level", ["L1", "L2", "L3", "L4", "L5 (recommend only)"], L),
      bool("approval", "Needs human approval"), money("costLimit", "Monthly cost limit"), num("executionLimit", "Max runs per day"), num("retries", "Retries"), text("fallback", "Fallback"), pct("successRate", "Success rate", L), sel("phase", "Phase", ["P1", "P2", "P3"], L), sel("status", "Status", ["Active", "Paused", "Testing", "Inactive"], L)],
    actions: [{ label: "Pause", set: { status: "Paused" }, when: ["Active", "Testing"], tone: "danger" }, { label: "Activate", set: { status: "Active" }, when: ["Paused", "Testing", "Inactive"], tone: "primary" }],
    seed: rows(["name", "department", "owner", "trigger", "level", "approval", "costLimit", "executionLimit", "retries", "fallback", "successRate", "phase", "status"], [
      ["Scheduled publish & expiry", "Newsroom", "Tech lead", "Every minute", "L4", false, 0, 2000, 3, "Alert shift-in-charge", 100, "P1", "Active"],
      ["Image resize, AVIF/WebP, EXIF strip", "Newsroom", "Tech lead", "Upload", "L4", false, 0, 5000, 2, "Keep original, flag", 99.9, "P1", "Active"],
      ["Sitemaps & Google News sitemap", "Distribution", "SEO manager", "Publish event", "L4", false, 0, 1000, 3, "Nightly full rebuild", 100, "P1", "Active"],
      ["Job heartbeats & duplicate guard", "IT", "Automation engineer", "Every 5 min", "L4", false, 0, 300, 0, "Page on-call", 100, "P1", "Active"],
      ["Source monitoring → leads inbox", "Newsroom", "News editor", "Every 10 min", "L4", false, 2000, 200, 3, "Manual monitoring", 98.7, "P2", "Active"],
      ["Press-release email intake", "Newsroom", "News editor", "Email", "L4", false, 1000, 500, 2, "Shared inbox", 99.5, "P2", "Active"],
      ["Bangla OCR assist", "Newsroom", "Copy chief", "Scanned PDF lead", "L2", true, 3000, 100, 1, "Manual typing", 95, "P2", "Testing"],
      ["Distribution engine (social queue)", "Distribution", "Social media manager", "Publish event", "L3", true, 1000, 300, 3, "Scheduler tool / manual", 99.1, "P2", "Active"],
      ["Nightly quality scan", "Newsroom", "SEO manager", "02:00 daily", "L4", false, 0, 1, 2, "Weekly manual audit", 100, "P2", "Active"],
      ["6 AM newsroom briefing", "Management", "Executive editor", "06:00 daily", "L4", false, 500, 1, 2, "Shift-in-charge sends manually", 100, "P2", "Active"],
      ["BMD warning → prepared alert", "Newsroom", "Shift-in-charge", "Monitoring", "L3", true, 0, 50, 3, "Manual check", 100, "P2", "Active"],
      ["Advertiser CRM follow-ups", "Revenue", "Ad manager", "15:00 daily", "L4", false, 500, 50, 1, "Manual reminders", 96, "P2", "Paused"],
      ["AI headline & summary suggestions", "Newsroom", "Executive editor", "Editor request", "L2", true, 15000, 2000, 1, "Editor writes manually", 99.2, "P2", "Active"],
      ["Invoice drafts from Ad Manager", "Finance", "Accounts manager", "Month end", "L2", true, 0, 100, 1, "Manual invoicing", 100, "P3", "Inactive"],
    ]),
  }),
  res({
    key: "workflow-runs", label: "Automation runs", singular: "Run", group: "Automation & AI", icon: "Activity", phase: "P2", ids: "AUT-02 · §69",
    description: "Execution history with results, duration and cost.", title: "workflow", status: "result", readonly: true,
    fields: [text("workflow", "Workflow", LR), dt("startedAt", "Started", L), num("durationMs", "Duration (ms)", L), sel("result", "Result", ["Success", "Failed", "Retried", "Waiting for approval"], L), money("cost", "Cost", L), text("notes", "Notes", L)],
    seed: rows(["workflow", "startedAt", "durationMs", "result", "cost", "notes"], [["Job heartbeats & duplicate guard", "2026-12-01T10:45", 120, "Success", 0, ""], ["Image resize, AVIF/WebP, EXIF strip", "2026-12-01T10:41", 840, "Success", 0, "3 images"], ["Source monitoring → leads inbox", "2026-12-01T10:40", 30000, "Failed", 0, "PID timeout"], ["Source monitoring → leads inbox", "2026-12-01T10:40", 4100, "Retried", 0, "Retry succeeded"], ["Distribution engine (social queue)", "2026-12-01T10:16", 300, "Waiting for approval", 0, "2 posts queued"], ["AI headline & summary suggestions", "2026-12-01T10:12", 2300, "Success", 1.8, "3 suggestions"]]),
  }),
  res({
    key: "ai-requests", label: "AI usage log", singular: "AI request", group: "Automation & AI", icon: "Brain", phase: "P2", ids: "AUT-20 · AI-01 · §25",
    description: "Every AI call through the gateway: feature, user, cost, whether the output was accepted, and redaction.", title: "feature", readonly: true,
    fields: [sel("feature", "Feature", ["Headline suggestions", "Summary", "SEO metadata", "Alt text", "Transcription", "Translation draft"], LR), text("user", "User", L), text("model", "Model", L), num("tokens", "Tokens", L), money("cost", "Cost", L), bool("accepted", "Accepted", L), bool("redacted", "Personal data redacted"), dt("time", "Time", L)],
    seed: rows(["feature", "user", "model", "tokens", "cost", "accepted", "redacted", "time"], [["Headline suggestions", "Sub-editor", "Approved provider A", 820, 1.8, true, false, "2026-12-01T10:12"], ["SEO metadata", "SEO manager", "Approved provider A", 640, 1.4, true, false, "2026-12-01T09:50"], ["Alt text", "Photo desk", "Approved provider B", 300, 0.6, false, false, "2026-12-01T09:31"], ["Transcription", "Video desk", "Approved provider B", 14000, 22, true, true, "2026-12-01T08:15"], ["Summary", "Sub-editor", "Approved provider A", 1100, 2.3, true, false, "2026-12-01T07:58"]]),
  }),

  // ---------- People & HR ----------
  res({
    key: "staff", label: "Staff & correspondents", singular: "Staff member", group: "People & HR", icon: "Users", phase: "P1", ids: "EWF-01 · SEC-01 · LEG-12 · §18 §65",
    description: "Staff and correspondent register with roles, scopes and sign-in security. Leavers lose access the same day.", title: "name", status: "status",
    fields: [text("name", "Name", LR), sel("role", "Role", ROLES, L), text("department", "Department", L), text("scope", "Scope (category / district)", L), email("email", "Work email"), sel("mfa", "Second factor", ["Security key", "Passkey", "Authenticator", "None"], L), date("joined", "Joined"), sel("status", "Status", ["Active", "On leave", "Suspended", "Revoked"], L)],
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
    key: "attendance", label: "Attendance & shifts", singular: "Attendance record", group: "People & HR", icon: "Clock", phase: "P3", ids: "AUT-41 · §46 (automation)",
    description: "Check-in, check-out and shift records. Monitoring is limited to what is needed and visible to staff.", title: "staff", status: "status",
    fields: [text("staff", "Staff", LR), date("date", "Date", L), text("checkIn", "Check-in", L), text("checkOut", "Check-out", L), num("hours", "Hours", L), sel("mode", "Mode", ["Office", "Remote", "Field"], L), sel("shift", "Shift", ["Morning", "Evening", "Night"], L), sel("status", "Status", ["Present", "Late", "Absent", "Leave"], L)],
    seed: rows(["staff", "date", "checkIn", "checkOut", "hours", "mode", "shift", "status"], [["Shift-in-charge (sample)", "2026-12-01", "06:00", "14:00", 8, "Office", "Morning", "Present"], ["Nadia Hasan", "2026-12-01", "10:20", "", 0, "Field", "Morning", "Late"], ["Rafi Karim", "2026-12-01", "09:00", "", 0, "Remote", "Morning", "Present"], ["Sumaiya Akter", "2026-12-01", "", "", 0, "Office", "Morning", "Leave"], ["District Correspondent, Bhola", "2026-12-01", "07:30", "", 0, "Field", "Morning", "Present"]]),
  }),
  res({
    key: "leave", label: "Leave requests", singular: "Leave request", group: "People & HR", icon: "CalendarCheck", phase: "P3", ids: "AUT-41 · §46 §65",
    description: "Leave requests with balances and approvals.", title: "staff", status: "status",
    fields: [text("staff", "Staff", LR), sel("kind", "Type", ["Annual", "Sick", "Casual", "Maternity", "Unpaid"], L), date("from", "From", L), date("to", "To", L), num("days", "Days", L), sel("status", "Status", ["Requested", "Approved", "Rejected"], L), text("approver", "Approver")],
    actions: [{ label: "Approve", set: { status: "Approved" }, when: ["Requested"], tone: "primary" }, { label: "Reject", set: { status: "Rejected" }, when: ["Requested"], tone: "danger" }],
    seed: rows(["staff", "kind", "from", "to", "days", "status", "approver"], [["Sumaiya Akter", "Sick", "2026-12-01", "2026-12-02", 2, "Approved", "Desk editor"], ["Nadia Hasan", "Annual", "2026-12-20", "2026-12-24", 5, "Requested", ""], ["Rafi Karim", "Casual", "2026-12-10", "2026-12-10", 1, "Requested", ""]]),
  }),
  res({
    key: "payroll", label: "Payroll", singular: "Payslip", group: "People & HR", icon: "Banknote", phase: "P3", ids: "AUT-41 · §47 (automation)",
    description: "Payroll prepared from attendance, overtime and correspondent payments. Approval is required before payment.", title: "staff", status: "status",
    fields: [text("staff", "Staff", LR), text("month", "Month", L), money("basic", "Basic"), money("allowances", "Allowances"), money("overtime", "Overtime"), money("deductions", "Deductions"), money("net", "Net pay", L), sel("status", "Status", ["Draft", "Approved", "Paid"], L)],
    actions: [{ label: "Approve", set: { status: "Approved" }, when: ["Draft"], tone: "primary" }, { label: "Mark paid", set: { status: "Paid" }, when: ["Approved"] }],
    seed: rows(["staff", "month", "basic", "allowances", "overtime", "deductions", "net", "status"], [["Shift-in-charge (sample)", "2026-11", 90000, 15000, 6000, 4000, 107000, "Approved"], ["Nadia Hasan", "2026-11", 60000, 10000, 0, 3000, 67000, "Draft"], ["Rafi Karim", "2026-11", 55000, 8000, 2000, 2500, 62500, "Draft"], ["District Correspondent, Patuakhali", "2026-11", 0, 0, 0, 0, 18400, "Draft"]]),
  }),
  res({
    key: "press-cards", label: "Press cards", singular: "Press card", group: "People & HR", icon: "IdCard", phase: "P2", ids: "LEG-13 · §65",
    description: "Digital press cards. The public can check a card's validity on the website without seeing private data.", title: "number", status: "status",
    fields: [text("number", "Card number", LR), text("holder", "Holder", L), text("district", "District", L), date("issued", "Issued", L), date("expires", "Expires", L), sel("status", "Status", ["Valid", "Expired", "Revoked", "Pending"], L)],
    actions: [{ label: "Revoke", set: { status: "Revoked" }, when: ["Valid", "Pending"], tone: "danger" }],
    seed: rows(["number", "holder", "district", "issued", "expires", "status"], [["TN-PC-0001", "Nadia Hasan", "Dhaka", "2026-03-01", "2027-02-28", "Valid"], ["TN-PC-0002", "Rafi Karim", "Dhaka", "2026-03-01", "2027-02-28", "Valid"], ["TN-PC-0014", "District Correspondent, Patuakhali", "Patuakhali", "2026-04-01", "2027-03-31", "Valid"], ["TN-PC-0015", "District Correspondent, Bhola", "Bhola", "2026-04-01", "2027-03-31", "Valid"], ["TN-PC-0009", "Former contractor (sample)", "Gazipur", "2026-05-01", "2027-04-30", "Revoked"]]),
  }),
  res({
    key: "trainings", label: "Training & compliance", singular: "Training", group: "People & HR", icon: "GraduationCap", phase: "P2", ids: "AUT-24 · §49 §65",
    description: "Mandatory training and policy acknowledgements with completion tracking.", title: "title", status: "status",
    fields: [text("title", "Training", LR), text("audience", "Audience", L), date("due", "Due", L), pct("completion", "Completion", L), bool("mandatory", "Mandatory", L), sel("status", "Status", ["Planned", "Open", "Closed"], L)],
    seed: rows(["title", "audience", "due", "completion", "mandatory", "status"], [["Code of ethics acknowledgement", "All staff", "2026-12-15", 82, true, "Open"], ["Phishing and SIM-swap awareness", "All staff", "2026-12-20", 64, true, "Open"], ["Verification basics", "Correspondents", "2027-01-10", 30, true, "Open"], ["AI usage policy", "Editorial", "2026-12-31", 45, true, "Open"]]),
  }),
  res({
    key: "candidates", label: "Recruitment", singular: "Candidate", group: "People & HR", icon: "UserCheck", phase: "P3", ids: "AUT-41 · §44 (automation)",
    description: "Candidates for open positions. Hiring decisions stay with people; AI scores are not used to reject.", title: "name", status: "stage",
    fields: [text("name", "Candidate", LR), text("position", "Position", L), sel("source", "Source", ["bdjobs.com", "Referral", "Website", "LinkedIn"], L), sel("stage", "Stage", ["Applied", "Screening", "Interview", "Offer", "Hired", "Rejected"], L), email("email", "Email"), date("interview", "Interview", L)],
    seed: rows(["name", "position", "source", "stage", "email", "interview"], [["Candidate A (sample)", "Sub-editor", "bdjobs.com", "Interview", "a@example.com", "2026-12-03"], ["Candidate B (sample)", "Video journalist", "Referral", "Screening", "b@example.com", ""], ["Candidate C (sample)", "District correspondent, Bhola", "Website", "Offer", "c@example.com", "2026-11-28"], ["Candidate D (sample)", "Automation engineer", "LinkedIn", "Applied", "d@example.com", ""]]),
  }),

  // ---------- Operations & finance ----------
  res({
    key: "expenses", label: "Expenses", singular: "Expense", group: "Operations", icon: "Coins", phase: "P3", ids: "AUT-39 · §41 (automation)",
    description: "Expense claims including field reporting, with approvals and reimbursement.", title: "title", status: "status",
    fields: [text("title", "Expense", LR), text("staff", "Claimed by", L), sel("category", "Category", ["Travel", "Field reporting", "Equipment", "Software", "Hosting", "Other"], L), money("amount", "Amount", L), date("date", "Date", L), bool("receipt", "Receipt attached", L), sel("status", "Status", ["Submitted", "Approved", "Rejected", "Reimbursed"], L), text("approver", "Approver")],
    actions: [{ label: "Approve", set: { status: "Approved" }, when: ["Submitted"], tone: "primary" }, { label: "Reject", set: { status: "Rejected" }, when: ["Submitted"], tone: "danger" }, { label: "Reimburse", set: { status: "Reimbursed" }, when: ["Approved"] }],
    seed: rows(["title", "staff", "category", "amount", "date", "receipt", "status", "approver"], [["Boat fare to char areas", "District Correspondent, Bhola", "Field reporting", 1200, "2026-12-01", true, "Submitted", ""], ["Cloud hosting (November)", "IT administrator (sample)", "Hosting", 38000, "2026-11-30", true, "Approved", "Managing Director"], ["Microphone replacement", "Video desk", "Equipment", 8500, "2026-11-28", true, "Reimbursed", "Executive editor"], ["Taxi to court", "Nadia Hasan", "Travel", 650, "2026-11-27", false, "Submitted", ""]]),
  }),
  res({
    key: "vendors", label: "Vendors", singular: "Vendor", group: "Operations", icon: "Truck", phase: "P3", ids: "AUT-40 · §43",
    description: "Suppliers with contracts and ratings.", title: "name", status: "status",
    fields: [text("name", "Vendor", LR), text("service", "Service", L), text("contact", "Contact"), date("contractEnd", "Contract ends", L), rating("rating", "Rating", L), sel("status", "Status", ["Active", "Review", "Ended"], L)],
    seed: [
      { id: "ven-1", name: "Cloud hosting provider (sample)", service: "Hosting & CDN", contact: "", contractEnd: "2027-11-30", rating: 4, status: "Active" },
      { id: "ven-2", name: "Email service (sample)", service: "Newsletters", contact: "", contractEnd: "2027-06-30", rating: 4, status: "Active" },
      { id: "ven-3", name: "Studio equipment supplier (sample)", service: "Cameras & lights", contact: "", contractEnd: "", rating: 3, status: "Active" },
      { id: "ven-4", name: "Security tester (sample)", service: "Penetration test", contact: "", contractEnd: "2027-03-31", rating: 5, status: "Active" },
      { id: "ven-5", name: "Old SMS gateway (sample)", service: "SMS", contact: "", contractEnd: "2026-10-31", rating: 2, status: "Ended" },
    ],
  }),
  res({
    key: "purchase-requests", label: "Purchase requests", singular: "Purchase request", group: "Operations", icon: "ShoppingCart", phase: "P3", ids: "AUT-40 · §43 (automation)",
    description: "Purchases checked against budgets, approved and tracked to delivery.", title: "item", status: "status",
    fields: [text("item", "Item", LR), text("department", "Department", L), money("amount", "Amount", L), rel("vendor", "Vendor", "vendors", L), sel("status", "Status", ["Requested", "Approved", "Ordered", "Received", "Rejected"], L), text("requestedBy", "Requested by")],
    actions: [{ label: "Approve", set: { status: "Approved" }, when: ["Requested"], tone: "primary" }, { label: "Mark received", set: { status: "Received" }, when: ["Ordered", "Approved"] }],
    seed: rows(["item", "department", "amount", "vendor", "status", "requestedBy"], [["2 wireless lavalier mics", "Studio", 42000, "ven-3", "Requested", "Video desk"], ["Penetration test (pre-launch)", "IT", 350000, "ven-4", "Approved", "Tech lead"], ["CDN bandwidth add-on", "IT", 25000, "ven-1", "Ordered", "Tech lead"]]),
  }),
  res({
    key: "contracts", label: "Contracts", singular: "Contract", group: "Operations", icon: "FileSignature", phase: "P1", ids: "PRJ-01 · §67 §53 (automation)",
    description: "Vendor, advertiser, employment, correspondent and licence contracts with expiry alerts.", title: "title", status: "status",
    fields: [text("title", "Contract", LR), text("party", "Party", L), sel("kind", "Type", ["Vendor", "Advertiser", "Employment", "Correspondent", "Licence", "Development"], L), date("start", "Start", L), date("end", "End", L), money("value", "Value"), sel("status", "Status", ["Draft", "Active", "Expiring", "Expired"], L)],
    seed: rows(["title", "party", "kind", "start", "end", "value", "status"], [["Platform development & IP assignment", "Development company (sample)", "Development", "2026-12-06", "2027-06-30", 0, "Draft"], ["News agency licence", "National news agency (sample)", "Licence", "2026-01-01", "2026-12-31", 240000, "Expiring"], ["Correspondent agreement, Bhola", "District Correspondent, Bhola", "Correspondent", "2026-04-01", "2027-03-31", 0, "Active"], ["Hosting agreement", "Cloud hosting provider (sample)", "Vendor", "2025-12-01", "2027-11-30", 456000, "Active"], ["December leaderboard", "Sample Telecom", "Advertiser", "2026-12-01", "2026-12-31", 250000, "Active"]]),
  }),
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
  res({
    key: "meetings", label: "Meeting notes", singular: "Meeting", group: "Operations", icon: "NotebookPen", phase: "P3", ids: "AUT-47 · §22 §61",
    description: "Meeting notes and action points. Recordings and transcripts only with consent.", title: "title",
    fields: [text("title", "Meeting", LR), dt("date", "Date", L), text("attendees", "Attendees", L), area("notes", "Notes"), area("actions", "Action points"), bool("consent", "Recording consent", L)],
    seed: rows(["title", "date", "attendees", "notes", "actions", "consent"], [["Morning news meeting", "2026-12-01T09:30", "All desk heads", "Cyclone coverage plan; English explainer.", "Bhola shelter story; push alert at noon if signal rises.", false], ["Revenue weekly", "2026-11-29T15:00", "Ad manager, MD", "December inventory 70% sold.", "Send rate card to two prospects.", false]]),
  }),
  res({
    key: "kpis", label: "KPI targets", singular: "KPI", group: "Operations", icon: "Target", phase: "P2", ids: "AUT-21 · AUT-45 · §60 (automation)",
    description: "Department targets with automatic alerts when they are missed.", title: "metric", status: "status",
    fields: [sel("department", "Department", ["Editorial", "Regional bureaus", "SEO", "Marketing", "Sales", "Finance", "HR", "Support", "IT", "Automation"], L), text("metric", "Metric", LR), text("target", "Target", L), text("actual", "Actual", L), text("period", "Period", L), sel("status", "Status", ["On track", "At risk", "Missed"], L)],
    seed: rows(["department", "metric", "target", "actual", "period", "status"], [["Editorial", "Approved → live", "≤ 60 s", "41 s", "Today", "On track"], ["Editorial", "Breaking alert time", "≤ 2 min", "1 min 40 s", "Today", "On track"], ["Regional bureaus", "Districts with a story (7 days)", "64", "41", "This week", "At risk"], ["SEO", "Organic share of sessions", "≥ 25%", "21%", "This month", "At risk"], ["Sales", "Direct revenue", "৳1,500,000", "৳1,120,000", "December", "On track"], ["Support", "First reply", "≤ 4 h", "3 h", "This week", "On track"], ["IT", "Uptime", "≥ 99.9%", "99.97%", "30 days", "On track"], ["Automation", "Workflow success rate", "≥ 99%", "99.6%", "24 h", "On track"]]),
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
    seed: rows(["label", "url", "source", "medium", "campaign", "clicks"], [["Cyclone story on Facebook", "https://truenews.press/national/100101/coastal-cyclone-shelters", "facebook", "social", "breaking", 18402], ["Morning briefing link", "https://truenews.press/", "newsletter", "email", "morning_bn", 3120], ["Membership page from podcast", "https://truenews.press/membership", "podcast", "audio", "sponsor_read", 211]]),
  }),
];
