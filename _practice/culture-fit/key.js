#!/usr/bin/env node
/* Culture-fit tests: checks each question bank and writes its answer key.
   questions.js -> ANSWER-KEY.md (Google), amazon.js -> ANSWER-KEY-AMAZON.md (Amazon).
   Run: node _practice/culture-fit/key.js          (check + write the keys)
        node _practice/culture-fit/key.js --check  (check only; fails if a key is out of date)
   The build (ruby _blog/build.rb) runs it with --check. */
const fs = require("fs"), path = require("path");
const dir = __dirname;
const TESTS = [["questions.js", "ANSWER-KEY.md"], ["amazon.js", "ANSWER-KEY-AMAZON.md"]];
function fail(msg) { console.error("culture-fit: " + msg); process.exit(1); }

for (const [file, keyFile] of TESTS) {
const src = fs.readFileSync(path.join(dir, file), "utf8");
const m = src.match(/^window\.CF\s*=\s*([\s\S]*);\s*$/m);
if (!m) fail(`${file} must end with \`window.CF = {...};\``);
let CF;
try { CF = JSON.parse(m[1]); } catch (e) { fail(`${file} is not valid JSON after \`window.CF = \`: ` + e.message); }

// ---- checks ----
const errs = [], L = CF.likert, F = CF.forced, J = CF.sjt;
const ids = new Set();
const id = (x, where) => { if (!x || typeof x !== "string") errs.push(`${where}: missing id`); else if (ids.has(x)) errs.push(`duplicate id ${x}`); else ids.add(x); };
if (!(CF.minutes > 0)) errs.push("minutes must be a positive number");
if (!CF.title || !CF.company || !CF.values) errs.push("needs title, company and values");
if (!L || !F || !J) fail("needs likert, forced and sjt sections");
if (!Array.isArray(L.scale) || L.scale.length !== 5) errs.push("likert.scale must have 5 labels");
L.items.forEach((it, i) => {
  id(it.id, `likert ${i + 1}`);
  if (it.t !== "SD" && !CF.traits[it.t]) errs.push(`likert ${it.id}: unknown trait ${it.t}`);
  if (it.t === "SD" && it.r) errs.push(`likert ${it.id}: SD items can't be reversed`);
  if (!it.text) errs.push(`likert ${it.id}: no text`);
});
const lk = Object.fromEntries(L.items.map(it => [it.id, it]));
(L.pairs || []).forEach(([a, b]) => {
  if (!lk[a] || !lk[b]) errs.push(`pair ${a}/${b}: unknown id`);
  else if (lk[a].t === "SD" || lk[b].t === "SD") errs.push(`pair ${a}/${b}: SD items aren't scored, so can't be paired`);
});
Object.keys(CF.traits).forEach(t => { if (!L.items.some(it => it.t === t)) errs.push(`trait ${t} has no work-style statements`); });
[[F, "forced"], [J, "sjt"]].forEach(([S, name]) => S.items.forEach((it, i) => {
  id(it.id, `${name} ${i + 1}`);
  if (name === "sjt" && (!it.text || !CF.traits[it.t])) errs.push(`${it.id}: needs text and a known trait`);
  const ranks = (it.options || []).map(o => o.r).sort().join();
  if (ranks !== "1,2,3,4") errs.push(`${it.id}: options must have ranks 4, 3, 2, 1 exactly once (got ${ranks})`);
  (it.options || []).forEach(o => { if (!o.text) errs.push(`${it.id}: option without text`); if (name === "sjt" && !o.why) errs.push(`${it.id}: option without a "why"`); });
}));
if (errs.length) fail(file + ":\n  " + errs.join("\n  "));

// ---- answer key ----
const keyOf = it => it.t === "SD" ? "SD (disagree)" : it.r ? "R (disagree)" : "Agree";
const byRank = it => it.options.slice().sort((a, b) => b.r - a.r);
const label = {4: "Best", 3: "2nd", 2: "3rd", 1: "Worst"};
const out = [];
out.push(`# ${CF.title}: answer key`, "",
  `Generated from \`_practice/culture-fit/${file}\` by \`node _practice/culture-fit/key.js\`. To change a question or a keyed answer, edit that file (it's the single source the page reads), then run the script again. The build fails if this key is out of date.`, "",
  "The same key is shown on the page after a visitor finishes (every option ranked, with the reason).", "",
  "## How it's scored", "",
  "- **Overall** = 30% work style + 30% most/least + 40% scenarios, out of 100. Bands: 80+ Strong fit, 65–79 Good fit, 50–64 Mixed, under 50 Needs work.",
  "- **Most/least items** (sections 2 and 3): each option is ranked 4 (best) to 1 (worst). Most pick: 2 points for the best option, 1 for the second best. Least pick: 2 points for the worst option, 1 for the second worst. So each item is out of 4. Options are shuffled for each attempt.",
  "- **Work style** (section 1): answers run 1–5, and reverse-worded (R) items are flipped. A trait's score is its average, mapped to 0–100.",
  "- **Flags:** agreeing (4 or 5) with any “too good to be true” (SD) item; under 75% matching answers across the reworded pairs; more than 80% extreme answers; going over the suggested time (the timer is a soft limit: the test carries on).", "",
  `## Section 1: ${L.title} (${L.items.length} statements)`, "",
  "Agreeing is the culture-aligned answer, except on items marked **R**, where disagreeing is. Agreeing with an **SD** item triggers the faking flag.", "",
  "| # | Trait | Key | Statement |", "|---|---|---|---|");
L.items.forEach((it, i) => out.push(`| ${i + 1} | ${it.t === "SD" ? "Social desirability" : CF.traits[it.t]} | ${keyOf(it)} | ${it.text} |`));
out.push("", "**Consistency pairs** (should get matching answers once R items are flipped):", "");
L.pairs.forEach(([a, b]) => out.push(`- “${lk[a].text}” ↔ “${lk[b].text}”`));
out.push("", `## Section 2: ${F.title} (${F.items.length} blocks)`, "");
F.items.forEach((it, i) => {
  out.push(`### Block ${i + 1}`, "");
  byRank(it).forEach(o => out.push(`- **${label[o.r]}:** ${o.text}`));
  if (it.note) out.push("", `*Why:* ${it.note}`);
  out.push("");
});
out.push(`## Section 3: ${J.title} (${J.items.length} scenarios)`, "");
J.items.forEach((it, i) => {
  out.push(`### Scenario ${i + 1} (${CF.traits[it.t]})`, "", it.text, "");
  byRank(it).forEach(o => { out.push(`- **${label[o.r]}:** ${o.text}`); if (o.why) out.push(`  *${o.why}*`); });
  out.push("");
});
const key = out.join("\n");
const keyPath = path.join(dir, keyFile);
const summary = `${L.items.length} statements, ${F.items.length} blocks, ${J.items.length} scenarios`;
if (process.argv.includes("--check")) {
  const cur = fs.existsSync(keyPath) ? fs.readFileSync(keyPath, "utf8") : "";
  if (cur !== key) fail(`${keyFile} is out of date. Run: node _practice/culture-fit/key.js`);
  console.log(`culture-fit: ${file} OK (${summary}; ${keyFile} up to date)`);
} else {
  fs.writeFileSync(keyPath, key);
  console.log(`culture-fit: ${file} OK (${summary}); wrote ${keyFile}`);
}
}
