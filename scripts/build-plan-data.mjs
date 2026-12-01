// Builds lib/plan.json from docs/MVP_PLAN.md and docs/AUTOMATION_PLAN.md so the
// admin roadmap always matches the written plan. Run: npm run plan:data
import { readFileSync, writeFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../docs/${p}`, import.meta.url), "utf8");

function sections(md) {
  const out = {};
  for (const chunk of md.split(/^## /m).slice(1)) {
    const nl = chunk.indexOf("\n");
    const m = chunk.slice(0, nl).trim().match(/^(\d+)\. (.+)/);
    if (m) out[Number(m[1])] = chunk.slice(nl + 1);
  }
  return out;
}

const cells = (row) => row.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
const plain = (s) => (s ?? "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*`\\]/g, "").replace(/⚠/g, "(change)").trim();

function tables(body) {
  const lines = body.split("\n");
  const out = [];
  let heading = null;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith("### ")) heading = l.slice(4).trim();
    else if (l.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) rows.push(cells(lines[i++]));
      out.push({ heading, rows: rows.slice(2) });
    }
  }
  return out;
}

const mvp = sections(read("MVP_PLAN.md"));
const auto = sections(read("AUTOMATION_PLAN.md"));

const coverage = (body) =>
  tables(body).flatMap(({ heading, rows }) =>
    rows.map((r) => ({ n: Number(r[0]), name: plain(r[1]), part: plain(heading), must: plain(r[2]), should: plain(r[3]), later: plain(r[4]) })),
  );

const backlog = [];
for (const { heading, rows } of tables(mvp[6])) {
  const area = plain(heading).replace(/^6\.\d+\s*/, "");
  rows.forEach((r) => backlog.push({ id: plain(r[0]), phase: "P1", area, feature: plain(r[1]), source: `§${r[2]}`, value: plain(r[3]), depends: plain(r[4]), effort: plain(r[5]), trigger: "" }));
}
for (const [n, phase] of [[7, "P2"], [8, "P3"]]) {
  for (const { rows } of tables(mvp[n])) {
    rows.forEach((r) => backlog.push({ id: plain(r[0]), phase, area: plain(r[0]).split("-")[0], feature: plain(r[1]), source: `§${r[2]}`, value: plain(r[3]), depends: plain(r[4]), effort: plain(r[5]), trigger: plain(r[6]) }));
  }
}
for (const { heading, rows } of tables(auto[6])) {
  const phase = `P${plain(heading).match(/^6\.(\d)/)[1]}`;
  rows.forEach((r) => backlog.push({ id: plain(r[0]), phase, area: "Automation", feature: plain(r[1]), source: `Scope §${r[2]}`, value: plain(r[3]), depends: plain(r[4]), effort: plain(r[5]), trigger: plain(r[6]) }));
}

const data = { modules: coverage(mvp[5]), automationAreas: coverage(auto[5]), backlog };
writeFileSync(new URL("../lib/plan.json", import.meta.url), JSON.stringify(data, null, 1) + "\n");
console.log(`plan.json: ${data.modules.length} modules, ${data.automationAreas.length} automation areas, ${backlog.length} backlog items`);
