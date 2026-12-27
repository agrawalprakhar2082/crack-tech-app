// Practice page (/practice/): pick a 45-minute session, answer against the clock
// (type or dictate; code in a real editor; draw designs on a whiteboard),
// save in this browser, then send the answers for review by email.
// Content lives in sessions.js. Built into practice/ by `ruby _blog/build.rb`.
(() => {
  /* ======================= Settings ======================= */
  // Where "Send for review" posts the answers: our practice-review Cloudflare Worker
  // (worker/practice-review/), which emails them to the owner with the answers (.md)
  // and the drawing (.excalidraw) attached. It only accepts posts from cracktech.app.
  // While empty, sending opens an email to REVIEW_EMAIL instead (see sendByEmail).
  const FORM_ENDPOINT = "https://practice-review.cracktech-app.workers.dev";
  const REVIEW_EMAIL = "hello@cracktech.app";
  const MINUTES = 45;
  // The Worker attaches the drawing as a .excalidraw file, up to this size (it accepts
  // 1.2 million characters); bigger ones are left out and the candidate is asked to
  // email the downloaded file instead.
  const MAX_DIAGRAM_CHARS = 1000000;
  // Answers longer than this are trimmed in the submission (with a note), to stay
  // inside what the Worker accepts (500,000). A full 45-minute session is far below it.
  const MAX_ANSWER_CHARS = 400000;
  // A timer left running longer than this without the page open is paused at the
  // moment the page was last seen, so it doesn't count the hours you were away.
  const AWAY_PAUSE_MS = 15 * 60000;

  // Editor and whiteboard libraries, loaded only when a session needs them.
  // jsDelivr mirrors npm exactly; versions are pinned. unpkg is the fallback.
  const CDN = "https://cdn.jsdelivr.net/npm/";
  const ALT_CDN = "https://unpkg.com/";
  const CM = CDN + "codemirror@5.65.16/";
  const EXCALIDRAW_PATH = "@excalidraw/excalidraw@0.17.6/dist/";
  const REACT = [CDN + "react@18.3.1/umd/react.production.min.js", CDN + "react-dom@18.3.1/umd/react-dom.production.min.js"];

  // Running tests (coding practice sets). JavaScript runs in a fresh Web Worker per run;
  // Python runs in Pyodide in a worker that stays loaded. A test that runs longer than
  // CASE_MS is stopped by terminating the worker. Pyodide is pinned and loads from
  // jsDelivr (its own CDN path first, then the npm mirror).
  const RUNNABLE = { python: true, javascript: true };
  const CASE_MS = 5000;
  const PY_LOAD_MS = 90000;
  const PYODIDE = ["https://cdn.jsdelivr.net/pyodide/v0.26.4/full/", CDN + "pyodide@0.26.4/"];
  // AI coding rounds: the live assistant (a small model on Cloudflare Workers AI, through the
  // practice-review Worker's POST /ai route; see worker/practice-review/README.md). While
  // empty, or when it doesn't answer or is rate-limited, the offline scripted assistant
  // (assistant.js) answers instead, and the chat says so.
  const AI_ENDPOINT = "https://practice-review.cracktech-app.workers.dev/ai";
  const AI_TIMEOUT_MS = 20000;
  // Built files (the build adds ?v= to each, so new versions aren't served from cache).
  const FILES = { js: "/practice/runner-js.js?v=51538e30", py: "/practice/runner-py.js?v=009fd3f8", harness: "/practice/harness.py?v=b3d9df50", hidden: "/practice/hidden/", hiddenV: "47c2c734" };

  const LANGS = {
    python:     { label: "Python",     mode: "python",          fence: "python",     file: "python/python" },
    java:       { label: "Java",       mode: "text/x-java",     fence: "java",       file: "clike/clike" },
    cpp:        { label: "C++",        mode: "text/x-c++src",   fence: "cpp",        file: "clike/clike" },
    javascript: { label: "JavaScript", mode: "text/javascript", fence: "javascript", file: "javascript/javascript" },
    typescript: { label: "TypeScript", mode: "text/typescript", fence: "typescript", file: "javascript/javascript" },
    go:         { label: "Go",         mode: "text/x-go",       fence: "go",         file: "go/go" },
    csharp:     { label: "C#",         mode: "text/x-csharp",   fence: "csharp",     file: "clike/clike" }
  };

  /* ======================= Helpers ======================= */
  const SESSIONS = window.PRACTICE_SESSIONS || [];
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const isQuota = e => e && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED" || e.code === 22 || e.code === 1014);
  // set() returns true, "quota" (storage full) or false (storage blocked).
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return isQuota(e) ? "quota" : false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  const saveProblem = r => r === "quota" ? "Browser storage is full" : "This browser blocks storage";
  const PROFILE_KEY = "ct-practice:me";
  const sKey = id => "ct-practice:" + id;
  const bKey = id => "ct-practice:" + id + ":board";
  const slug = s => (s || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const narrow = () => matchMedia("(max-width: 760px)").matches;
  const coarse = () => matchMedia("(pointer: coarse)").matches;
  const timeNow = () => new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

  // Load a script from jsDelivr, falling back to the same file on unpkg.
  // (jsDelivr minifies any file on request; unpkg serves files as published.)
  const altUrl = u => u.replace(CDN, ALT_CDN).replace(/(codemirror@[^/]+\/.*)\.min\.(js|css)$/, "$1.$2");
  const loaded = {};
  function loadOne(src) {
    return new Promise((ok, fail) => {
      const el = document.createElement("script");
      el.src = src; el.async = false; el.crossOrigin = "anonymous";
      el.onload = () => ok(src); el.onerror = () => { el.remove(); fail(new Error("Couldn't load " + src)); };
      document.head.appendChild(el);
    });
  }
  function loadScript(src) {
    if (!loaded[src]) loaded[src] = loadOne(src).catch(() => loadOne(altUrl(src))).catch(e => { delete loaded[src]; throw e; });
    return loaded[src];
  }
  function loadCss(href) {
    if (loaded[href]) return;
    loaded[href] = true;
    const el = document.createElement("link");
    el.rel = "stylesheet"; el.href = href; el.crossOrigin = "anonymous";
    el.onerror = () => { if (el.href !== altUrl(href)) el.href = altUrl(href); };
    document.head.appendChild(el);
  }
  const timeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);

  const PROBLEMS = window.PRACTICE_PROBLEMS || {};
  const J = window.PracticeJudge;
  // Prompt ids like "3-0" (block 3, prompt 0); flags per session.
  SESSIONS.forEach(s => {
    s.prompts = [];
    s.blocks.forEach((b, bi) => b.prompts.forEach((p, pi) => {
      p.id = bi + "-" + pi; p.block = bi; s.prompts.push(p);
      if (p.problem && PROBLEMS[p.problem]) p.prob = PROBLEMS[p.problem];
      if (p.testsFor && PROBLEMS[p.testsFor]) p.testsProb = PROBLEMS[p.testsFor];
    }));
    s.hasCode = s.prompts.some(p => p.kind === "code");
    s.hasTests = s.prompts.some(p => p.prob || p.testsProb);
    s.total = s.prompts.length;
  });

  /* ---------- starter code for runnable questions ---------- */
  const snake = n => n.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase();
  const TYPES = {
    int:       { python: "int", java: "int", cpp: "int", javascript: "number", typescript: "number", go: "int", csharp: "int" },
    long:      { python: "int", java: "long", cpp: "long long", javascript: "number", typescript: "number", go: "int64", csharp: "long" },
    bool:      { python: "bool", java: "boolean", cpp: "bool", javascript: "boolean", typescript: "boolean", go: "bool", csharp: "bool" },
    string:    { python: "str", java: "String", cpp: "string", javascript: "string", typescript: "string", go: "string", csharp: "string" },
    "int[]":   { python: "list[int]", java: "int[]", cpp: "vector<int>", javascript: "number[]", typescript: "number[]", go: "[]int", csharp: "int[]" },
    "int[][]": { python: "list[list[int]]", java: "int[][]", cpp: "vector<vector<int>>", javascript: "number[][]", typescript: "number[][]", go: "[][]int", csharp: "int[][]" },
    tree:      { python: "TreeNode | None", java: "TreeNode", cpp: "TreeNode*", javascript: "TreeNode|null", typescript: "TreeNode | null", go: "*TreeNode", csharp: "TreeNode" }
  };
  // Shown above the starter code when a question takes a binary tree (the page provides TreeNode).
  const TREE_NOTE = {
    python: "# TreeNode is provided by the page:\n# class TreeNode:\n#     def __init__(self, val=0, left=None, right=None):\n#         self.val, self.left, self.right = val, left, right\n\n",
    javascript: "// TreeNode is provided by the page:\n// class TreeNode { constructor(val = 0, left = null, right = null) }  (fields: val, left, right)\n\n",
    typescript: "// TreeNode is provided:\n// class TreeNode { val: number; left: TreeNode | null; right: TreeNode | null }\n\n",
    java: "// TreeNode is provided:\n// class TreeNode { int val; TreeNode left; TreeNode right; }\n\n",
    cpp: "// TreeNode is provided:\n// struct TreeNode { int val; TreeNode* left; TreeNode* right; };\n\n",
    go: "// TreeNode is provided:\n// type TreeNode struct { Val int; Left, Right *TreeNode }\n\n",
    csharp: "// TreeNode is provided:\n// public class TreeNode { public int val; public TreeNode left, right; }\n\n"
  };
  // The function name in each language: snake_case in Python, PascalCase in C#.
  const fnName = (prob, lang) => lang === "python" ? snake(prob.fn) : lang === "csharp" ? prob.fn[0].toUpperCase() + prob.fn.slice(1) : prob.fn;
  function starter(prob, lang) {
    if (prob.starters && prob.starters[lang]) return prob.starters[lang];
    if (prob.otherLangs === "note" || prob.starters) return otherNote(lang);
    const t = ty => TYPES[ty][lang], name = fnName(prob, lang), ps = prob.params, ret = t(prob.returns);
    const typed = sep => ps.map(([n, ty]) => sep(n, ty)).join(", ");
    const cppArg = (n, ty) => (/\[\]|string/.test(ty) ? `${t(ty)}& ` : `${t(ty)} `) + n;
    const pre = ps.some(([, ty]) => ty === "tree") ? TREE_NOTE[lang] : "";
    return pre + body();
    function body() { switch (lang) {
      case "python": return `def ${name}(${typed((n, ty) => `${n}: ${t(ty)}`)}) -> ${ret}:\n    # Your code here\n    pass\n`;
      case "javascript": return `/**\n${ps.map(([n, ty]) => ` * @param {${t(ty)}} ${n}`).join("\n")}\n * @return {${ret}}\n */\nfunction ${name}(${ps.map(p => p[0]).join(", ")}) {\n    // Your code here\n}\n`;
      case "typescript": return `function ${name}(${typed((n, ty) => `${n}: ${t(ty)}`)}): ${ret} {\n    // Your code here\n}\n`;
      case "java": return `class Solution {\n    public ${ret} ${name}(${typed((n, ty) => `${t(ty)} ${n}`)}) {\n        // Your code here\n    }\n}\n`;
      case "cpp": return `class Solution {\npublic:\n    ${ret} ${name}(${typed(cppArg)}) {\n        // Your code here\n    }\n};\n`;
      case "go": return `func ${name}(${typed((n, ty) => `${n} ${t(ty)}`)}) ${ret} {\n    // Your code here\n}\n`;
      case "csharp": return `public class Solution {\n    public ${ret} ${name}(${typed((n, ty) => `${t(ty)} ${n}`)}) {\n        // Your code here\n    }\n}\n`;
    }
    return ""; }
  }
  // What the runners need besides the function name: which arguments are trees, which list
  // may be changed in place, and which must stay unchanged.
  function runSpec(prob, lang) {
    const spec = prob.cls ? { cls: prob.cls } : { fn: lang === "python" ? snake(prob.fn) : prob.fn };
    if (prob.keep) spec.keep = prob.keep;
    if (prob.inplace !== undefined) spec.inplace = prob.inplace;
    if (prob.env) spec.env = true;
    const trees = (prob.params || []).map((p, i) => p[1] === "tree" ? i : -1).filter(i => i >= 0);
    if (trees.length) spec.trees = trees;
    return spec;
  }
  // Code that is only a starter (in any language) doesn't count as an answer.
  const isStarter = (p, code) => (!!p.prob && Object.keys(LANGS).some(l => starter(p.prob, l).trim() === code.trim())) ||
    (!!p.testsProb && Object.keys(LANGS).some(l => testStarter(p.testsProb, l).trim() === code.trim()));
  // An answer counts only when it has text, and isn't just the code we pre-filled.
  const answerOf = (p, st) => {
    const a = ((st && st.answers && st.answers[p.id]) || "").trim();
    return isStarter(p, a) ? "" : a;
  };
  // `code` in problem text.
  const rich = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
  const answeredCount = (s, st) => s.prompts.filter(p => answerOf(p, st)).length;

  /* ======================= Session list ======================= */
  const TRACKS = [
    // Culture-fit tests are separate pages (/practice/culture-fit/, /practice/amazon-behavioral/), shown as extra cards.
    { name: "Culture-fit tests", short: "Culture fit", extraCount: 2, note: "Company values screens, practised in the real formats: rate work-style statements, pick what’s most and least like you, and choose how you’d act in workplace scenarios. Scored instantly, with every answer explained.",
      extra: `<a class="session-card" href="/practice/culture-fit/">
        <div class="session-meta"><span>Google</span><span>~70 min</span></div>
        <h3>Google Hiring Assessment practice test</h3><p>Work-style statements, most/least-like-me picks and workplace scenarios, modelled on Google’s published values.</p>
        <div class="session-foot"><span class="badge muted">70 questions</span><span class="go">Start <span class="arr">→</span></span></div></a>
      <a class="session-card" href="/practice/amazon-behavioral/">
        <div class="session-meta"><span>Amazon</span><span>~50 min</span></div>
        <h3>Amazon behavioral screening practice test</h3><p>All 16 Leadership Principles: a work style survey, most/least-like-me picks and work-simulation scenarios, like Amazon’s online assessment.</p>
        <div class="session-foot"><span class="badge muted">84 questions</span><span class="go">Start <span class="arr">→</span></span></div></a>` },
    { name: "Coding practice sets", short: "Coding", note: "Fifteen sets of two questions, easier to harder. Run your code against sample and hidden tests in Python or JavaScript." },
    { name: "AI coding rounds", short: "AI coding", note: "Six AI-assisted coding patterns: (1) Catch the AI's bug, (2) Extend existing code, (3) Debug with AI, (4) Tests first, (5) Refactor under constraints, and (6) Make it resilient. The assistant is a small model and can be wrong." },
    { name: "System design", short: "System design", note: "Six senior-level design rounds: notes for each step, plus a whiteboard to draw your design." },
    { name: "Behavioral", short: "Behavioral", note: "Three rounds of stories with structure: situation, what you did, and the result." }
  ];
  // One group at a time, picked from a sticky tab bar; the last tab chosen is remembered.
  const TAB_KEY = "ct-practice:tab";
  let tab = (() => { const v = store.get(TAB_KEY); return TRACKS.some(t => t.name === v) ? v : TRACKS[0].name; })();
  function renderList() {
    const count = t => SESSIONS.filter(s => s.track === t.name).length + (t.extraCount || 0);
    const tabs = `<div class="ptabs-wrap"><div class="ptabs" role="tablist" aria-label="Practice groups">${TRACKS.map(t =>
      `<button class="ptab" type="button" role="tab" id="tab-${slug(t.name)}" aria-controls="t-panel" aria-selected="${t.name === tab}" tabindex="${t.name === tab ? 0 : -1}" data-track="${esc(t.name)}">${esc(t.short || t.name)}<span>${count(t)}</span></button>`).join("")}</div></div>`;
    $("#tracks").innerHTML = tabs + TRACKS.filter(t => t.name === tab).map(t => {
      const list = SESSIONS.filter(s => s.track === t.name);
      return `<section class="ptrack" id="t-panel" role="tabpanel" aria-labelledby="tab-${slug(t.name)}">
        <div class="ptrack-head"><h2 id="t-${slug(t.name)}">${esc(t.name)}</h2><p>${esc(t.note)}</p></div>
        <div class="session-grid">${list.map(s => {
          const st = store.get(sKey(s.id)), done = answeredCount(s, st);
          const badge = st && st.sentAt ? `<span class="badge sent">✓ Sent for review</span>`
            : done ? `<span class="badge">${done} of ${s.total} ${s.questions ? "parts" : "answered"}${s.questions ? " answered" : ""}</span>` : `<span class="badge muted">${plural(s.questions || s.total, "question")}</span>`;
          return `<a class="session-card" href="#${esc(s.id)}">
            <div class="session-meta"><span>${esc(s.tag || s.track)}</span><span>${MINUTES} min</span></div>
            <h3>${esc(s.title)}</h3><p>${esc(s.blurb)}</p>
            <div class="session-foot">${badge}<span class="go">${done ? "Continue" : "Start"} <span class="arr">→</span></span></div></a>`;
        }).join("")}${t.extra || ""}</div></section>`;
    }).join("");
    const btns = [...document.querySelectorAll(".ptab")];
    const pick = (name, focus) => {
      if (name === tab) return;
      tab = name; store.set(TAB_KEY, name); renderList();
      const bar = $(".ptabs-wrap"), y = bar.getBoundingClientRect().top + scrollY - 80;
      if (scrollY > y) scrollTo({ top: y }); // keep the new group's start in view
      if (focus) $("#tab-" + slug(name)).focus();
    };
    btns.forEach((b, i) => {
      b.onclick = () => pick(b.dataset.track);
      b.onkeydown = e => { // arrow keys move between tabs
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (d) { e.preventDefault(); pick(btns[(i + d + btns.length) % btns.length].dataset.track, true); }
      };
    });
  }

  /* ======================= Workspace ======================= */
  let cur = null, state = null, saveT = null, tickT = null;
  let dirty = false, stale = false, applying = false; // unsaved local edits; another tab changed this session; applying another tab's data
  const editors = {};          // prompt id -> CodeMirror instance
  // runs: prompt id -> language -> { last, submit }: the latest test results in each language.
  const blank = () => ({ answers: {}, elapsed: 0, runningSince: null, seenAt: null, sentAt: null, lang: "python", note: "", runs: {}, log: [], score: {} });

  function open(id) {
    const s = SESSIONS.find(x => x.id === id);
    if (!s) return close();
    leaveSession();
    stopDictation(true); destroyBoard();
    Object.keys(editors).forEach(k => delete editors[k]);
    cur = s; state = Object.assign(blank(), store.get(sKey(id)) || {}); dirty = false; stale = false;
    if (TRACKS.some(t => t.name === s.track)) { tab = s.track; store.set(TAB_KEY, tab); } // back to the list lands on this group
    try { sessionStorage.setItem("ct-practice:open", id); } catch (e) {}
    if (!LANGS[state.lang]) state.lang = "python";
    if (!state.runs || typeof state.runs !== "object") state.runs = {};
    let awayNote = "";
    if (state.runningSince && state.seenAt && Date.now() - state.seenAt > AWAY_PAUSE_MS) {
      state.elapsed += Math.max(0, state.seenAt - state.runningSince); state.runningSince = null;
      awayNote = "The timer was paused while you were away. Press Resume to continue.";
    }
    $("#list").hidden = true; $("#work").hidden = false;
    document.documentElement.classList.add("in-session");

    let t = 0;
    const agenda = s.blocks.map((b, i) => { const a = t; t += b.min; return `<li id="ag-${i}" style="--m:${b.min}"><button type="button" data-block="${i}"><b>${a}–${t} min</b><span>${esc(b.name)}</span></button></li>`; }).join("");
    $("#work").innerHTML = `
      <div class="work-bar"><div class="wrap work-bar-in">
        <a class="wb-back" href="#" aria-label="All sessions">← <span>All sessions</span></a>
        <div class="timer" role="group" aria-label="45-minute timer">
          <span class="clock" id="clock">45:00</span>
          <button class="btn btn-primary btn-sm" id="timerBtn" type="button">Start timer</button>
          <button class="icon-btn sm" id="timerReset" type="button" aria-label="Reset timer" title="Reset timer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg></button>
        </div>
        <span class="saved" id="saved"></span>
        <span class="phase" id="phase"></span>
        <span class="mic-live" id="micLive" aria-live="polite"></span>
      </div></div>
      <div class="wrap work">
        <div class="work-head">
          <div class="kicker">${esc(s.tag || s.track)} · ${MINUTES} minutes</div>
          <h1>${esc(s.title)}</h1>
          <p class="lede">${esc(s.blurb)}</p>
          <ol class="agenda" aria-label="Agenda: jump to a part">${agenda}</ol>
          <p class="hint">${hintFor(s)}</p>
          <p class="tab-warn" id="tabWarn" role="alert" hidden>This session is also open in another tab or window. Keep working in one of them, or your answers may overwrite each other.</p>
        </div>
        ${s.board ? boardSection() : ""}
        ${s.blocks.map((b, bi) => `<section class="block" id="block-${bi}" aria-labelledby="bh-${bi}">
          <div class="block-head"><h2 id="bh-${bi}"><span class="num">${String(bi + 1).padStart(2, "0")}</span>${esc(b.name)}</h2><span>${b.min} min</span></div>
          ${b.problem && PROBLEMS[b.problem] ? problemCard(PROBLEMS[b.problem], s, bi) : ""}
          ${b.prompts.map(p => promptCard(p)).join("")}
        </section>`).join("")}
        ${s.ai ? scorecard() : ""}
        ${submitPanel(s)}
      </div>`;

    s.prompts.forEach(p => {
      const ta = $("#a-" + p.id);
      // The "review the AI's code" answer starts as a copy of the AI's code to edit;
      // runnable questions start with the function signature in the chosen language.
      ta.value = state.answers[p.id] || (p.prob ? starter(p.prob, state.lang) : "") || (p.testsProb ? testStarter(p.testsProb, state.lang) : "");
      count(p.id);
      ta.addEventListener("input", () => { if (!applying) { state.answers[p.id] = ta.value; queueSave(); } count(p.id); });
      if (p.kind === "code") ta.addEventListener("keydown", tabKey);
      else autoGrow(ta);
    });
    $$(".lang").forEach(sel => { sel.value = state.lang; sel.addEventListener("change", () => setLang(sel.value)); });
    $$(".agenda button").forEach(b => b.addEventListener("click", () => {
      const el = $("#block-" + b.dataset.block); el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      const p = cur.blocks[+b.dataset.block].prompts[0];
      setTimeout(() => { if (editors[p.id]) editors[p.id].focus(); else { const ta = $("#a-" + p.id); if (ta) ta.focus({ preventScroll: true }); } }, 400);
    }));
    const prof = store.get(PROFILE_KEY) || {};
    ["name", "email", "target"].forEach(f => { const el = $("#f-" + f); el.value = prof[f] || ""; el.addEventListener("input", saveProfile); });
    $("#f-note").value = state.note || "";
    $("#f-note").addEventListener("input", () => { state.note = $("#f-note").value; queueSave(); });
    $("#timerBtn").onclick = toggleTimer;
    $("#timerReset").onclick = resetTimer;
    $("#saveBtn").onclick = () => { const r = save(); flash(r === true ? "Saved in this browser. Come back any time to continue." : `${saveProblem(r)}. Download your answers to keep them.`, r !== true); };
    $("#sendBtn").onclick = send;
    $("#dlBtn").onclick = () => { const f = download(markdown({ withDiagram: true }), "md"); flash(`Downloaded ${f}.`); };
    $("#resetBtn").onclick = startOver;
    if (s.board) setupBoardButtons();
    setupDictation();
    if (s.hasCode) setupEditors();
    if (s.hasTests) setupRuns();
    if (s.ai) { if (!Array.isArray(state.log)) state.log = []; if (!state.score || typeof state.score !== "object") state.score = {}; setupChat(); setupScorecard(); }
    paintSaved();
    if (awayNote) { flash(awayNote); save(); }
    clearInterval(tickT); ticks = 0; tickT = setInterval(tick, 1000); tick();
    scrollTo(0, 0);
    document.title = `${s.title} — Practice — Crack Tech`;
    $("#work h1").setAttribute("tabindex", "-1"); $("#work h1").focus({ preventScroll: true });
  }

  function hintFor(s) {
    const parts = ["Start the timer and answer each part as you would out loud."];
    parts.push(SR ? "Type, or press <b>Dictate</b> and speak." : "Type your answers. (Dictation works in Chrome, Edge and Safari.)");
    if (s.board) parts.push("Draw your design on the whiteboard.");
    if (s.hasCode) parts.push("Pick your language for the code editor.");
    if (s.ai) parts.push("Ask the assistant in the panel beside the editor. It's a deliberately small model (or a scripted offline one) and it can be wrong, so check its work. Your prompts, its replies and your test runs are logged and sent with your answers, with your self-scorecard.");
    if (s.hasTests) parts.push("<b>Run</b> checks your code against the sample tests and <b>Submit</b> adds the hidden tests, in Python or JavaScript, right in your browser.");
    parts.push("Everything saves in this browser as you go.");
    return parts.join(" ");
  }

  function promptCard(p) {
    const code = p.kind === "code";
    const langSel = code ? `<label class="lang-pick">Language <select class="lang">${Object.entries(LANGS).map(([k, l]) => `<option value="${k}">${esc(l.label)}</option>`).join("")}</select></label>` : "";
    return `<article class="prompt${code ? " is-code" : ""}">
      <p class="q" id="q-${p.id}">${rich(p.q)}</p>
      ${code ? `<div class="editor-top">${langSel}<span class="editor-note" id="en-${p.id}"></span></div>` : ""}
      <textarea id="a-${p.id}" class="${code ? "ta-code" : "ta-text"}" spellcheck="${code ? "false" : "true"}" rows="${code ? 12 : 5}" placeholder="${code ? "Write your code here" : "Your answer"}" aria-labelledby="q-${p.id}"></textarea>
      ${p.prob ? runArea(p) : p.testsProb ? checkArea(p) : ""}
      <div class="interim" id="i-${p.id}" aria-hidden="true"></div>
      <div class="prompt-tools">
        ${code ? "" : `<button class="btn btn-outline btn-sm mic" type="button" data-p="${p.id}" aria-pressed="false" aria-describedby="q-${p.id}" hidden><span class="dot"></span><span class="mic-label">Dictate</span></button><span class="mic-state" id="ms-${p.id}" aria-live="polite"></span>`}
        <span class="count" id="c-${p.id}"></span>
      </div>
      <details class="look"><summary>What interviewers look for</summary><ul>${p.look.map(l => `<li>${esc(l)}</li>`).join("")}</ul>
        <p class="pnote">Answer first, then compare.</p></details>
    </article>`.replace(/^/, p.chat ? '<div class="ai-grid">' : "") + (p.chat ? chatPanel(p) + "</div>" : "");
  }

  // The problem statement, shown at the top of each question's first block.
  function argText(name, v, lang) {
    const one = J.show(v, 100000, lang);
    const multi = Array.isArray(v) && v.length > 1 && v.every(Array.isArray) && one.length > 70;
    return `${name} = ${multi ? "[\n  " + v.map(r => J.show(r, 100000, lang)).join(",\n  ") + "\n]" : one}`;
  }
  const argNames = prob => prob.cls ? ["ops", "args"] : prob.env ? ["scenario", "policy"] : prob.params.map(p => p[0]);
  function problemCard(prob, s, bi) {
    const qn = s.blocks.slice(0, bi + 1).filter(b => b.problem).length;
    const ex = prob.samples.map((t, i) => `<div class="ex">
        <div class="ex-label">Example ${i + 1}</div>
        <pre><code data-args="${i}">${esc(t.args.map((a, j) => argText(argNames(prob)[j], a, state.lang)).join("\n"))}</code></pre>
        <p class="ex-out"><span>Output</span> <code data-ex="${i}">${esc(J.expectedText(prob.compare, t.expected, state.lang))}</code></p>
        ${t.why ? `<p class="ex-why">${rich(t.why)}</p>` : ""}
      </div>`).join("");
    return `<article class="problem" aria-labelledby="pt-${bi}" data-problem="${esc(s.blocks[bi].problem)}">
      <div class="problem-kicker">${s.ai && s.tag ? `Pattern · ${esc(s.tag)}` : `Question ${qn}`}</div>
      <h3 id="pt-${bi}">${esc(prob.title)}</h3>
      ${prob.statement.map(t => `<p>${rich(t)}</p>`).join("")}
      ${prob.given ? `<div class="given"><div class="given-label">Given code (${LANGS[RUNNABLE[state.lang] ? state.lang : "python"].label})</div><pre><code data-given="${esc(s.blocks[bi].problem)}">${esc(prob.starters[RUNNABLE[state.lang] ? state.lang : "python"])}</code></pre></div>` : ""}
      <div class="problem-io">
        <div><h4>Input</h4><ul>${prob.input.map(t => `<li>${rich(t)}</li>`).join("")}</ul></div>
        <div><h4>Output</h4><p>${rich(prob.output)}</p></div>
      </div>
      <h4>Constraints</h4><ul class="constraints">${prob.constraints.map(t => `<li>${rich(t)}</li>`).join("")}</ul>
      <p class="speed-note">${prob.speed ? "Hidden tests include inputs at the full constraint size: a solution slower than the target complexity runs out of time." : "Hidden tests check correctness on edge cases and medium inputs; they don't measure speed for this question, so state your complexity out loud."}</p>
      <h4>Examples <small>(these are also the sample tests)</small></h4>
      <div class="examples">${ex}</div>
    </article>`;
  }
  function runArea(p) {
    return `<div class="run-bar" id="rb-${p.id}">
        <button class="btn btn-outline btn-sm" type="button" data-run="samples" data-p="${p.id}" aria-describedby="rs-${p.id}">Run</button>
        <button class="btn btn-primary btn-sm" type="button" data-run="all" data-p="${p.id}" aria-describedby="rs-${p.id}">Submit</button>
        <span class="run-state" id="rs-${p.id}" role="status" aria-live="polite"></span>
      </div>
      <p class="run-off" id="ro-${p.id}" hidden></p>
      <div class="results" id="rr-${p.id}"></div>`;
  }

  function submitPanel(s) {
    const viaEmail = !FORM_ENDPOINT;
    return `<section class="submit" id="submit" aria-labelledby="send-h">
      <div class="block-head"><h2 id="send-h">Send for review</h2><span>When you're ready</span></div>
      <p class="hint">Add your name and email and send your answers to Crack Tech. We'll review them and reply to the email you give here.</p>
      <div class="fields">
        <label>Name<input id="f-name" type="text" autocomplete="name" required></label>
        <label>Email<input id="f-email" type="email" autocomplete="email" inputmode="email" required></label>
        <label class="wide">Target role or company <small>(optional)</small><input id="f-target" type="text" placeholder="e.g. Senior engineer, fintech"></label>
        <label class="wide">Anything you'd like feedback on? <small>(optional)</small><textarea id="f-note" rows="3"></textarea></label>
      </div>
      <label class="consent"><input id="f-consent" type="checkbox"><span>I agree to send these answers${s.board ? ", my drawing" : ""}, my name and email to Crack Tech for review.</span></label>
      <div class="hp" aria-hidden="true"><label>Leave this empty<input id="f-hp" type="text" tabindex="-1" autocomplete="off"></label></div>
      ${viaEmail ? `<p class="via-email"><b>How sending works:</b> an email to ${esc(REVIEW_EMAIL)} opens with your answers in it${coarse() ? " (or your phone's share menu opens so you can pick your email app)" : ""}. Long answers are saved as one file to attach instead. Then press send.</p>` : ""}
      <div class="submit-actions">
        <button class="btn btn-primary" id="sendBtn" type="button">Send for review <span class="arr">→</span></button>
        <button class="btn btn-outline" id="saveBtn" type="button">Save</button>
        <button class="btn btn-outline" id="dlBtn" type="button">Download my answers</button>
      </div>
      <p class="status" id="status" role="status" aria-live="polite"></p>
      ${s.after ? `<p class="after">Finished? <a href="${esc(s.after.href)}">${esc(s.after.label)} →</a></p>` : ""}
      <div class="submit-foot">
        <p class="pnote">Your answers stay in this browser until you send them. Prefer live feedback? <a href="/#book">Book a mock interview</a>.</p>
        <button class="link-btn" id="resetBtn" type="button">Start this session over</button>
      </div>
    </section>`;
  }

  function close() {
    leaveSession();
    try { sessionStorage.removeItem("ct-practice:open"); } catch (e) {}
    stopDictation(true); destroyBoard();
    clearInterval(tickT); cur = null;
    $("#work").hidden = true; $("#work").innerHTML = ""; $("#list").hidden = false;
    document.documentElement.classList.remove("in-session");
    document.title = "Practice interviews — Crack Tech";
    renderList();
  }

  function count(id) {
    const v = (state.answers[id] || "").trim();
    const el = $("#c-" + id); if (!el) return;
    const p = cur.prompts.find(x => x.id === id);
    el.textContent = !v || isStarter(p, v) ? "" : p.kind === "code" ? plural(v.split("\n").length, "line") : plural(v.split(/\s+/).length, "word");
  }
  function autoGrow(ta) {
    const fit = () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight + 2, 640) + "px"; };
    ta.addEventListener("input", fit); requestAnimationFrame(fit);
  }
  function tabKey(e) {
    if (e.key !== "Tab" || e.shiftKey) return;
    e.preventDefault();
    const ta = e.target, a = ta.selectionStart, b = ta.selectionEnd;
    ta.value = ta.value.slice(0, a) + "    " + ta.value.slice(b);
    ta.selectionStart = ta.selectionEnd = a + 4;
    ta.dispatchEvent(new Event("input"));
  }
  // Two-step confirm for destructive buttons: the first click arms the button, a second click within 4 s acts.
  const armed = {};
  function confirmTwice(btn, armedText, act) {
    const k = btn.id, iconOnly = !btn.textContent.trim();
    const restore = () => {
      btn.classList.remove("armed");
      btn.innerHTML = btn.dataset.html;
      if (iconOnly) { btn.setAttribute("aria-label", btn.dataset.aria); btn.title = btn.dataset.aria; }
    };
    if (!armed[k]) {
      btn.dataset.html = btn.innerHTML; btn.dataset.aria = btn.getAttribute("aria-label") || "";
      if (iconOnly) { btn.textContent = "Reset?"; btn.setAttribute("aria-label", armedText); btn.title = armedText; } else btn.textContent = armedText;
      btn.classList.add("armed");
      armed[k] = setTimeout(() => { delete armed[k]; if (btn.isConnected) restore(); }, 4000);
      return;
    }
    clearTimeout(armed[k]); delete armed[k]; restore();
    act();
  }
  function startOver() {
    confirmTwice($("#resetBtn"), "Click again to clear this session's answers, timer and drawing", () => {
      const lang = state.lang;
      store.del(sKey(cur.id)); store.del(bKey(cur.id)); delete memScene[cur.id];
      state = Object.assign(blank(), { lang });
      store.set(sKey(cur.id), state);
      const id = cur.id; cur = null; open(id);
      flash("Cleared. Fresh start.");
    });
  }

  /* ======================= Saving ======================= */
  let lastSave = true;
  function queueSave() { dirty = true; clearTimeout(saveT); saveT = setTimeout(save, 500); }
  // Writes this tab's whole session. Never runs while another tab's newer changes are unresolved.
  function save() {
    if (!cur) return true;
    clearTimeout(saveT);
    if (stale) { paintSaved(); return "stale"; }
    state.seenAt = Date.now();
    const r = store.set(sKey(cur.id), state);
    if (r !== true && lastSave === true) flash(`${saveProblem(r)}, so your answers aren't being saved here. Download them to keep them.`, true);
    lastSave = r; if (r === true) dirty = false;
    paintSaved();
    return r;
  }
  // Change only some fields of the stored copy (read, modify, write), so a tab
  // with old data in memory never overwrites another tab's newer answers.
  function patchStored(fn) {
    if (!cur) return;
    const st = store.get(sKey(cur.id)); if (!st) return;
    fn(st); store.set(sKey(cur.id), st);
  }
  function touchSeen() { const now = Date.now(); state.seenAt = now; patchStored(st => { st.seenAt = now; }); }
  // Write everything pending right now: before switching or leaving a session, and when the page hides.
  function flush() {
    if (!cur || !state) return;
    clearTimeout(saveT);
    if (dirty) save(); else touchSeen();
    flushBoard();
  }
  // Leaving a session (back to the list, or to another session): write pending work and pause its timer.
  function leaveSession() {
    if (!cur || !state) return;
    flush();
    if (state.runningSince) {
      const now = Date.now();
      state.elapsed = elapsed(); state.runningSince = null;
      patchStored(st => { if (st.runningSince) { st.elapsed += now - st.runningSince; st.runningSince = null; } });
    }
  }
  function paintSaved() {
    const el = $("#saved"); if (!el || !state) return;
    el.classList.toggle("bad", lastSave !== true || stale);
    el.textContent = stale ? "Not saving (see note)" : lastSave !== true ? "Not saved" : state.sentAt ? "Sent " + new Date(state.sentAt).toLocaleDateString() : state.seenAt ? "Saved " + new Date(state.seenAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "";
  }
  function saveProfile() {
    store.set(PROFILE_KEY, { name: $("#f-name").value.trim(), email: $("#f-email").value.trim(), target: $("#f-target").value.trim() });
  }
  function flash(msg, bad) { const el = $("#status"); if (!el) return; el.textContent = msg; el.classList.toggle("bad", !!bad); }

  // The same session open in another tab: never overwrite its newer data silently.
  // With no unsaved edits here, this tab takes the other tab's data; otherwise it stops
  // saving and asks which version to keep.
  const contentKey = st => JSON.stringify([st.answers || {}, st.note || "", st.lang, st.elapsed || 0, st.runningSince || null, st.sentAt || null, st.runs || {}, st.log || [], st.score || {}]);
  addEventListener("storage", e => {
    if (!cur) return;
    if (e.key === sKey(cur.id)) {
      const theirs = store.get(e.key); if (!theirs) return;
      if (contentKey(theirs) === contentKey(state)) { state.seenAt = theirs.seenAt; return; }
      if (dirty || stale) return markStale();
      adopt(theirs); tabNote("updated");
    } else if (e.key === bKey(cur.id)) {
      const theirs = store.get(e.key); if (!theirs) return;
      if (board && board.pending) return markStale();
      adoptBoard(theirs); tabNote("updated");
    }
  });
  function markStale() { stale = true; clearTimeout(saveT); paintSaved(); tabNote("stale"); }
  function tabNote(kind) {
    const w = $("#tabWarn"); if (!w) return;
    w.hidden = false; w.classList.toggle("stale", kind === "stale");
    w.innerHTML = kind === "stale"
      ? `<b>This session changed in another tab while you were editing here.</b> This tab has stopped saving so nothing gets overwritten. Which answers do you want to keep?<span class="tab-actions"><button class="btn btn-primary btn-sm" type="button" data-keep="theirs">Load the other tab's answers</button><button class="btn btn-outline btn-sm" type="button" data-keep="mine">Keep this tab's answers</button></span>`
      : "This session is also open in another tab. This tab now shows its latest answers.";
    w.querySelectorAll("[data-keep]").forEach(b => b.onclick = () => {
      stale = false;
      if (b.dataset.keep === "theirs") { adopt(store.get(sKey(cur.id)) || blank()); const sb = store.get(bKey(cur.id)); if (sb) adoptBoard(sb); }
      else { save(); if (board && board.pending) writeBoard(board.pending); }
      tabNote("updated"); w.textContent = b.dataset.keep === "theirs" ? "Loaded the answers from the other tab." : "Kept this tab's answers. Close the other tab to avoid mixing them up.";
    });
  }
  // Show another tab's saved data here without marking it as a local edit.
  function adopt(theirs) {
    state = Object.assign(blank(), theirs); dirty = false;
    if (!state.runs || typeof state.runs !== "object") state.runs = {};
    applying = true;
    cur.prompts.forEach(p => {
      const v = state.answers[p.id] || (p.prob ? starter(p.prob, state.lang) : "") || (p.testsProb ? testStarter(p.testsProb, state.lang) : "");
      if (editors[p.id]) { if (editors[p.id].getValue() !== v) editors[p.id].setValue(v); }
      else { const ta = $("#a-" + p.id); if (ta && ta.value !== v) { ta.value = v; ta.dispatchEvent(new Event("input")); } }
      count(p.id);
    });
    applying = false;
    if (LANGS[state.lang]) applyLang(state.lang);
    const note = $("#f-note"); if (note) note.value = state.note || "";
    if (cur.ai) { if (!Array.isArray(state.log)) state.log = []; if (!state.score || typeof state.score !== "object") state.score = {}; setupScorecard(); }
    paintSaved(); tick();
  }
  function adoptBoard(theirs) {
    const sc = liveOnly(theirs); memScene[cur.id] = sc;
    if (board && board.api && board.lib) { board.version = board.lib.getSceneVersion(sc.elements); board.api.updateScene({ elements: sc.elements }); board.pending = null; }
    paintBoardNote();
  }

  /* ======================= Timer ======================= */
  const elapsed = () => state.elapsed + (state.runningSince ? Date.now() - state.runningSince : 0);
  function toggleTimer() {
    if (state.runningSince) { state.elapsed = elapsed(); state.runningSince = null; }
    else state.runningSince = Date.now();
    save(); tick();
  }
  function resetTimer() {
    if (!elapsed()) return;
    confirmTwice($("#timerReset"), "Click again to reset the timer", () => { state.elapsed = 0; state.runningSince = null; save(); tick(); });
  }
  function tick() {
    if (!cur || !$("#clock")) return;
    const ms = elapsed(), left = MINUTES * 60 - Math.floor(ms / 1000), a = Math.abs(left);
    const clock = $("#clock");
    clock.textContent = (left < 0 ? "+" : "") + String(Math.floor(a / 60)).padStart(2, "0") + ":" + String(a % 60).padStart(2, "0");
    clock.classList.toggle("over", left < 0);
    clock.classList.toggle("low", left >= 0 && left < 300 && ms > 0);
    $("#timerBtn").textContent = state.runningSince ? "Pause" : ms ? "Resume" : "Start timer";
    const mins = ms / 60000; let t = 0, at = -1;
    cur.blocks.forEach((b, i) => { if (at < 0 && mins < t + b.min) at = i; t += b.min; });
    cur.blocks.forEach((_, i) => { const el = $("#ag-" + i); if (el) { el.classList.toggle("now", ms > 0 && i === at); el.classList.toggle("past", ms > 0 && (at < 0 || i < at)); } });
    $("#phase").textContent = !ms ? "" : at < 0 ? "Time's up: wrap up and send" : `Now: ${cur.blocks[at].name}`;
    // Remember when the page was last open, so a timer left running can be paused at that point.
    // (By time, not by tick count: background tabs tick less often.)
    if (state.runningSince && Date.now() - (state.seenAt || 0) > 15000) touchSeen();
  }

  /* ======================= Code editor (CodeMirror 5) ======================= */
  let cmReady = null;
  function loadCodeMirror() {
    if (!cmReady) {
      loadCss(CM + "lib/codemirror.min.css");
      const files = [...new Set(Object.values(LANGS).map(l => l.file))];
      cmReady = timeout(loadScript(CM + "lib/codemirror.min.js"), 15000)
        .then(() => Promise.all([
          ...files.map(f => loadScript(CM + "mode/" + f + ".min.js")),
          loadScript(CM + "addon/edit/matchbrackets.min.js"),
          loadScript(CM + "addon/edit/closebrackets.min.js"),
          loadScript(CM + "addon/display/placeholder.min.js")
        ]))
        .catch(e => { cmReady = null; throw e; });
    }
    return cmReady;
  }
  function setupEditors() {
    const session = cur;
    $$(".editor-note").forEach(el => { el.textContent = "Loading editor…"; });
    loadCodeMirror().then(() => {
      if (cur !== session || !window.CodeMirror) return;
      session.prompts.forEach(p => {
        if (p.kind !== "code") return;
        const ta = $("#a-" + p.id);
        ta.placeholder = `Write your ${LANGS[state.lang].label} code here`;
        const cm = CodeMirror.fromTextArea(ta, {
          mode: LANGS[state.lang].mode, theme: "ct", lineNumbers: true, indentUnit: 4, tabSize: 4,
          indentWithTabs: false, matchBrackets: true, autoCloseBrackets: true, lineWrapping: narrow(),
          viewportMargin: Infinity, inputStyle: "contenteditable", screenReaderLabel: p.q.slice(0, 160),
          extraKeys: Object.assign({ Tab: c => c.somethingSelected() ? c.indentSelection("add") : c.replaceSelection("    ", "end"), "Shift-Tab": c => c.indentSelection("subtract"), Esc: c => c.getInputField().blur() },
            p.prob ? { "Ctrl-Enter": () => runTests(p, false), "Cmd-Enter": () => runTests(p, false), "Shift-Ctrl-Enter": () => runTests(p, true), "Shift-Cmd-Enter": () => runTests(p, true) } : {})
        });
        cm.on("change", () => { if (!applying) { state.answers[p.id] = cm.getValue(); queueSave(); } count(p.id); });
        // Start loading Python when someone starts on a runnable question in Python.
        if (p.prob) cm.on("focus", () => { if (state.lang === "python") warmPython(); });
        editors[p.id] = cm;
        $("#en-" + p.id).textContent = p.prob ? "Ctrl+Enter runs · Shift+Ctrl+Enter submits · Esc leaves the editor" : "Tab indents · Esc leaves the editor";
      });
    }).catch(() => {
      if (cur !== session) return;
      $$(".editor-note").forEach(el => { el.textContent = "Simple editor (the code editor couldn't load). Your code still saves."; });
    });
  }
  function setLang(lang) {
    if (!LANGS[lang]) return;
    state.lang = lang;
    // Untouched starter code follows the language; code you've written stays as it is.
    cur.prompts.forEach(p => {
      if (!p.prob && !p.testsProb) return;
      const code = codeOf(p);
      if (code.trim() && !isStarter(p, code)) return;
      const next = p.prob ? starter(p.prob, lang) : testStarter(p.testsProb, lang);
      if (editors[p.id]) editors[p.id].setValue(next);
      else { const ta = $("#a-" + p.id); if (ta) { ta.value = next; ta.dispatchEvent(new Event("input")); } }
      state.answers[p.id] = next;
    });
    queueSave(); applyLang(lang);
  }
  function applyLang(lang) {
    $$(".lang").forEach(s => { s.value = lang; });
    Object.values(editors).forEach(cm => { cm.setOption("mode", LANGS[lang].mode); cm.setOption("placeholder", `Write your ${LANGS[lang].label} code here`); });
    if (cur && cur.hasTests) {
      cur.prompts.forEach(p => { if (p.prob) paintRun(p); else if (p.testsProb) paintCheck(p); if (p.chat) paintChat(p); });
      $$("[data-given]").forEach(el => { const prob = PROBLEMS[el.dataset.given], l = RUNNABLE[lang] ? lang : "python"; el.textContent = prob.starters[l]; el.closest(".given").querySelector(".given-label").textContent = `Given code (${LANGS[l].label})`; });
      // Example outputs read as Python (None, True) or JavaScript (null, true).
      $$(".problem[data-problem]").forEach(card => {
        const prob = PROBLEMS[card.dataset.problem];
        card.querySelectorAll("[data-ex]").forEach(el => { el.textContent = J.expectedText(prob.compare, prob.samples[+el.dataset.ex].expected, lang); });
        card.querySelectorAll("[data-args]").forEach(el => { el.textContent = prob.samples[+el.dataset.args].args.map((v, j) => argText(argNames(prob)[j], v, lang)).join("\n"); });
      });
    }
  }
  const codeOf = p => editors[p.id] ? editors[p.id].getValue() : (($("#a-" + p.id) || {}).value || "");


  /* ======================= Running tests ======================= */
  // Run: the sample tests (inputs, expected and your output shown). Submit: samples plus
  // hidden tests (only counts and the first failing test's number are shown). Results are
  // kept per language in state.runs and go into the downloaded and sent answers.
  const running = {};          // prompt id -> true while its tests run
  const hiddenCache = {};
  const hashCode = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
  function setupRuns() {
    $$("[data-run]").forEach(b => b.addEventListener("click", () => {
      const p = cur.prompts.find(x => x.id === b.dataset.p);
      if (p) runTests(p, b.dataset.run === "all");
    }));
    $$("[data-check]").forEach(b => b.addEventListener("click", () => { const p = cur.prompts.find(x => x.id === b.dataset.check); if (p) checkTests(p); }));
    cur.prompts.forEach(p => { if (p.prob) paintRun(p); else if (p.testsProb) paintCheck(p); });
  }
  // The hidden-tests file: { cases, mutants? } (mutants: the tests-first round's implementations).
  function loadDoc(id) {
    if (!hiddenCache[id]) hiddenCache[id] = fetch(FILES.hidden + id + ".txt" + (FILES.hiddenV ? "?v=" + FILES.hiddenV : ""))
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.text(); })
      .then(t => J.decode(t))
      .catch(e => { delete hiddenCache[id]; throw e; });
    return hiddenCache[id];
  }
  const loadHidden = id => loadDoc(id).then(d => d.cases);

  // A random token sent with each run; result messages without it (e.g. posted by the
  // candidate's own code) are ignored.
  const newNonce = () => { const a = new Uint32Array(4); crypto.getRandomValues(a); return [...a].map(x => x.toString(36)).join(""); };

  // JavaScript: a fresh worker per run. Resolves to per-case results; a case that exceeds
  // CASE_MS ends the run with { timeout: true } in its place (later cases have no result).
  function execJs(code, spec, cases) {
    return new Promise(resolve => {
      let w;
      try { w = new Worker(FILES.js); } catch (e) { return resolve({ failed: "Your browser blocked the test runner." }); }
      const res = [], nonce = newNonce(); let t = null, over = false;
      const finish = () => { if (over) return; over = true; clearTimeout(t); w.terminate(); resolve(res); };
      const arm = () => { clearTimeout(t); t = setTimeout(() => { res[res.length] = { timeout: true }; finish(); }, CASE_MS); }; // results arrive in order
      w.onmessage = e => { const m = e.data; if (!m || m.nonce !== nonce) return; if (m.type === "case") { res[m.i] = m; arm(); } else if (m.type === "done") finish(); };
      w.onerror = e => { e.preventDefault(); res[res.length] = { timeout: true }; finish(); };
      arm();
      w.postMessage({ code, spec, cases, stdout: true, nonce });
    });
  }

  // Python: every run gets a fresh Pyodide in a new worker (so one run can't leave changes
  // behind for the next), and runs go one at a time through a queue. The next worker loads
  // in the background after each run, so it's usually ready before it's needed.
  let pySpare = null, pyLoadedOnce = false, pyQueue = Promise.resolve(), pyActive = 0;
  function warmPython() {
    if (pySpare) return pySpare;
    let w;
    try { w = new Worker(FILES.py); } catch (e) { return null; }
    const spare = { worker: w, ok: false };
    spare.ready = new Promise(res => {
      const t = setTimeout(() => res(false), PY_LOAD_MS);
      w.onmessage = e => { const m = e.data; if (m && (m.type === "ready" || m.type === "fail")) { clearTimeout(t); spare.ok = m.type === "ready"; res(spare.ok); } };
      w.onerror = ev => { ev.preventDefault(); clearTimeout(t); res(false); };
    });
    w.postMessage({ type: "load", base: PYODIDE, harness: FILES.harness });
    return (pySpare = spare);
  }
  function execPy(code, spec, cases, onStatus) {
    if (pyActive++) onStatus("Queued: waiting for the run in progress…");
    const job = pyQueue.then(() => runPy(code, spec, cases, onStatus));
    pyQueue = job.catch(() => {}).then(() => { pyActive--; });
    return job;
  }
  async function runPy(code, spec, cases, onStatus) {
    const spare = warmPython();
    if (!spare) return { failed: "Your browser blocked the test runner." };
    pySpare = null; // this worker is used up by this run
    if (!spare.ok) onStatus(pyLoadedOnce ? "Restarting Python…" : "Loading Python (about 10 MB, only the first time)…");
    if (!(await spare.ready)) {
      spare.worker.terminate();
      return { failed: "Python couldn't load (check your connection or ad blocker). JavaScript tests still run in your browser." };
    }
    pyLoadedOnce = true;
    onStatus("Running…");
    const w = spare.worker, nonce = newNonce();
    const out = await new Promise(resolve => {
      const res = []; let t = null, over = false;
      const finish = () => { if (over) return; over = true; clearTimeout(t); w.onmessage = w.onerror = null; w.terminate(); resolve(res); };
      const arm = () => { clearTimeout(t); t = setTimeout(() => { res[res.length] = { timeout: true }; finish(); }, CASE_MS); };
      w.onmessage = e => {
        const m = e.data; if (!m || m.nonce !== nonce) return;
        if (m.type === "case") { res[m.i] = m; arm(); }
        else if (m.type === "done") finish();
        else if (m.type === "fail") { res.failed = "Python couldn't load. Press Run to try again."; finish(); }
      };
      w.onerror = e => { e.preventDefault(); res[res.length] = { timeout: true }; finish(); };
      arm();
      w.postMessage({ type: "run", base: PYODIDE, harness: FILES.harness, code, spec, cases, stdout: true, nonce });
    });
    setTimeout(warmPython, 50); // get the next fresh interpreter ready
    return out;
  }

  const errText = e => e ? `${e.type}${e.msg ? ": " + e.msg : ""}${e.line ? ` (line ${e.line})` : ""}` : "";
  async function runTests(p, all) {
    const lang = state.lang, prob = p.prob;
    if (!RUNNABLE[lang] || running[p.id]) return;
    const code = codeOf(p), session = cur;
    running[p.id] = true; paintRun(p);
    const status = msg => { const el = $("#rs-" + p.id); if (el && cur === session) el.textContent = msg; };
    status("Running…");
    let cases = prob.samples.map(t => ({ args: t.args, expected: t.expected }));
    const nSamples = cases.length;
    let result;
    try {
      if (all) cases = cases.concat(await loadHidden(p.problem));
      // Full-size hidden tests are generated here from a seed; only their output's hash ships.
      const args = cases.map(c => c.gen ? J.generate(p.problem, c.gen) : c.args);
      const spec = runSpec(prob, lang);
      // Save everything first: runaway code can use so much memory that the browser closes the tab.
      dirty = true; save(); flushBoard();
      const out = lang === "python" ? await execPy(code, spec, args, status) : await execJs(code, spec, args);
      if (!out.failed) for (let i = 0; i < cases.length; i++) if (cases[i].sha && out[i] && out[i].ok) out[i].hash = await J.sha256(out[i].out);
      result = judgeRun(prob, lang, cases, nSamples, out, all, code);
    } catch (e) {
      result = { failed: all ? "Couldn't load the hidden tests. Check your connection and press Submit again." : "Couldn't run the tests. Press Run to try again." };
    }
    running[p.id] = false;
    if (cur !== session) return;
    if (result.failed) { paintRun(p); status(result.failed); return; }
    const runs = state.runs[p.id] = state.runs[p.id] || {};
    const mine = runs[lang] = runs[lang] || {};
    mine.last = result; if (all) mine.submit = result;
    logEvent(all ? "submit" : "run", `${all ? "Submit" : "Run"} (${LANGS[lang].label}): ${summaryText(result)}`, { pid: p.id });
    dirty = true; save();
    paintRun(p, true);
  }
  // Turns raw worker results into what's shown and saved. Hidden tests keep only counts
  // and the first failure's number and kind (never inputs, expected values or output).
  function judgeRun(prob, lang, cases, nSamples, out, all, code) {
    if (out.failed) return { failed: out.failed };
    const verdict = (c, r) => {
      if (!r) return { pass: false, kind: "not run" };
      if (r.timeout) return { pass: false, kind: "timeout" };
      if (!r.ok) return { pass: false, kind: "error", err: r.err };
      if (c.sha) return r.hash === c.sha ? { pass: true, kind: "pass" } : { pass: false, kind: "wrong" };
      const v = J.compare(prob.compare, c.args, r.out, c.expected);
      return { pass: v.pass, kind: v.pass ? "pass" : "wrong", why: v.why };
    };
    const samples = cases.slice(0, nSamples).map((c, i) => {
      const r = out[i], v = verdict(c, r);
      return { pass: v.pass, kind: v.kind, why: v.why || "", out: r && r.ok ? J.show(r.out, 1500, lang) : "", err: errText(v.err), stdout: r && r.stdout ? String(r.stdout).slice(0, 2000) : "" };
    });
    const res = { at: Date.now(), lang, kind: all ? "submit" : "run", code: hashCode(code), samples: { passed: samples.filter(x => x.pass).length, total: nSamples, cases: samples } };
    if (all) {
      let passed = 0, first = null;
      cases.slice(nSamples).forEach((c, j) => {
        const v = verdict(c, out[nSamples + j]);
        if (v.pass) passed++;
        else if (!first) first = { n: j + 1, kind: v.kind, err: v.err ? v.err.type + (v.err.line ? ` on line ${v.err.line}` : "") : "" };
      });
      res.hidden = { passed, total: cases.length - nSamples, first };
    }
    return res;
  }
  const kindText = { wrong: "wrong answer", error: "error", timeout: `took longer than ${CASE_MS / 1000} s or used too much memory (an endless loop, or too slow for the larger tests)`, "not run": "not run (an earlier test stopped the run)" };
  function summaryText(r) {
    if (!r) return "";
    let t = `${r.samples.passed}/${r.samples.total} samples passed`;
    if (r.hidden) t += ` · ${r.hidden.passed}/${r.hidden.total} hidden passed`;
    return t;
  }
  function paintRun(p, fresh) {
    const lang = state.lang, ok = RUNNABLE[lang];
    const bar = $("#rb-" + p.id), off = $("#ro-" + p.id), box = $("#rr-" + p.id);
    if (!bar) return;
    bar.hidden = !ok; box.hidden = !ok; off.hidden = ok;
    if (!ok) { off.textContent = `Running tests is available in Python and JavaScript. Switch language to run, or keep writing in ${LANGS[lang].label}; the sample tests above still show what's expected.`; return; }
    bar.querySelectorAll("button").forEach(b => { b.disabled = !!running[p.id]; });
    const st = $("#rs-" + p.id);
    if (!running[p.id] && st) st.textContent = "";
    const runs = (state.runs[p.id] || {})[lang] || {}, r = runs.last;
    if (!r) { box.innerHTML = ""; return; }
    const edited = r.code !== hashCode(codeOf(p));
    const allPass = r.samples.passed === r.samples.total && (!r.hidden || r.hidden.passed === r.hidden.total);
    const when = new Date(r.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    let html = `<p class="r-sum ${allPass ? "pass" : "fail"}"><span class="r-icon" aria-hidden="true">${allPass ? "✓" : "✗"}</span><b>${esc(summaryText(r))}</b><span class="r-when">${r.kind === "submit" ? "Submit" : "Run"} · ${esc(LANGS[r.lang].label)} · ${when}${edited ? " · code edited since" : ""}</span></p>`;
    if (r.hidden) {
      const f = r.hidden.first;
      const what = p.prob.speed ? "They include edge cases and full-size inputs, so a slow solution runs out of time." : "For this question they check correctness on edge cases and medium inputs, not speed.";
      html += `<p class="r-hidden">${f ? `Hidden test ${f.n} failed: ${esc(kindText[f.kind] || f.kind)}${f.err ? " (" + esc(f.err) + ")" : ""}. Hidden tests don't show their inputs. ${what}` : p.prob.speed ? `All ${r.hidden.total} hidden tests passed, including full-size inputs.` : `All ${r.hidden.total} hidden tests passed. (For this question they check correctness, not speed: say your complexity out loud.)`}</p>`;
    } else if (runs.submit && runs.submit.at !== r.at) html += `<p class="r-hidden">Last submit: ${esc(summaryText(runs.submit))}.</p>`;
    html += r.samples.cases.map((c, i) => {
      const t = p.prob.samples[i]; if (!t) return "";
      return `<details class="case ${c.pass ? "pass" : "fail"}"${c.pass ? "" : " open"}>
        <summary><span class="r-icon" aria-hidden="true">${c.pass ? "✓" : "✗"}</span>Sample ${i + 1}<span class="case-kind">${c.pass ? "passed" : esc(kindText[c.kind] || c.kind)}</span></summary>
        <dl>
          <dt>Input</dt><dd><pre>${esc(t.args.map((a, j) => argText(argNames(p.prob)[j], a, lang)).join("\n"))}</pre></dd>
          <dt>Expected</dt><dd><pre>${esc(J.expectedText(p.prob.compare, t.expected, lang))}</pre></dd>
          ${c.kind === "pass" || c.kind === "wrong" ? `<dt>Your output</dt><dd><pre>${esc(c.out)}</pre>${c.why ? `<p class="case-why">${esc(c.why[0].toUpperCase() + c.why.slice(1))}.</p>` : ""}</dd>` : ""}
          ${c.err ? `<dt>Error</dt><dd><pre class="err">${esc(c.err)}</pre></dd>` : ""}
          ${c.stdout ? `<dt>Printed</dt><dd><pre>${esc(c.stdout.length >= 2000 ? c.stdout + "\n… (cut)" : c.stdout)}</pre></dd>` : ""}
        </dl></details>`;
    }).join("");
    box.innerHTML = html;
    if (fresh) { const st2 = $("#rs-" + p.id); if (st2) st2.textContent = allPass ? "All passed" : "Some tests failed"; }
  }
  // One line per runnable question for the downloaded and sent answers.
  function testsLine(p) {
    const lang = state.lang;
    const other = Object.keys(RUNNABLE).filter(l => l !== lang && ((state.runs[p.id] || {})[l] || {}).last)
      .map(l => `; earlier in ${LANGS[l].label}: ${summaryText(state.runs[p.id][l].last)}`).join("");
    if (!RUNNABLE[lang]) return `Tests: not run (${LANGS[lang].label} can't run in the browser)${other}`;
    if (!((state.runs[p.id] || {})[lang] || {}).last) return `Tests: not run in ${LANGS[lang].label}${other}`;
    const runs = (state.runs[p.id] || {})[lang] || {};
    const fmt = r => `${summaryText(r)}${r.hidden && r.hidden.first ? ` (first failure: hidden test ${r.hidden.first.n}, ${kindText[r.hidden.first.kind] || r.hidden.first.kind})` : ""}${r.code !== hashCode(codeOf(p)) ? ", code edited since" : ""}`;
    let line = `Tests (${LANGS[lang].label}): latest ${runs.last.kind} ${fmt(runs.last)}`;
    if (runs.submit && runs.submit.at !== runs.last.at) line += `; last submit ${fmt(runs.submit)}`;
    return line;
  }

  /* ======================= AI coding rounds ======================= */
  // A chat panel beside the editor, a prompt log (prompts, replies, inserts, runs) saved with
  // the session, a tests-first check and a self-scorecard. The assistant is the live small
  // model behind AI_ENDPOINT when it answers, otherwise the scripted one in assistant.js.
  const LOG_MAX = 200;
  const SCORE = [
    ["understanding", "Understanding", "I clarified the problem and knew what correct looked like before prompting."],
    ["direction", "Direction", "My prompts were specific: the function, the rules, the edge cases."],
    ["verification", "Verification", "I tested the assistant's code and caught its mistakes."],
    ["ownership", "Ownership", "I can explain and defend every line I kept."]];
  const SCALE = ["Not yet", "Partly", "Mostly", "Fully"];
  const clip = (t, n) => { t = String(t || ""); return t.length > n ? t.slice(0, n) + " …" : t; };
  function logEvent(kind, text, extra) {
    if (!cur || !cur.ai) return;
    state.log = (state.log || []).concat([Object.assign({ at: Date.now(), kind, text: clip(text, kind === "reply" ? 4000 : 2000) }, extra || {})]).slice(-LOG_MAX);
  }
  const testStarter = (prob, lang) => (prob.testStarters && prob.testStarters[lang]) || otherNote(lang);
  function otherNote(lang) {
    const c = lang === "python" ? "#" : "//";
    return `${c} This round's given code, tests and assistant are in Python and JavaScript.\n${c} Switch the language to one of them to run your code, or write your answer here in ${LANGS[lang].label}.\n`;
  }

  function chatPanel(p) {
    return `<aside class="chat" aria-labelledby="ch-${p.id}">
      <div class="chat-head"><h3 id="ch-${p.id}">AI assistant</h3><span class="chat-src" id="cs-${p.id}"></span></div>
      <div class="chat-log" id="cl-${p.id}" role="log" aria-live="polite" tabindex="0" aria-label="Conversation with the assistant"></div>
      <form class="chat-form" data-p="${p.id}">
        <label class="sr" for="ci-${p.id}">Message the assistant</label>
        <textarea id="ci-${p.id}" rows="3" placeholder="Ask for code, tests or an explanation. Enter sends (Shift+Enter for new line)."></textarea>
        <button class="btn btn-primary btn-sm" type="submit">Send</button>
      </form>
      <p class="chat-note">A deliberately small model, so it can be wrong: that's part of the exercise. Check everything it gives you. ${AI_ENDPOINT ? "To answer, your prompts and the code in your editor are sent to Cloudflare Workers AI. They're also logged and sent with your answers." : "Your prompts are logged and sent with your answers."}</p>
    </aside>`;
  }
  function chatHtml(text) {
    // Plain text with ``` code blocks; each code block gets "Insert into editor".
    const parts = String(text).split(/```(\w*)\n?([\s\S]*?)```/);
    let html = "";
    for (let i = 0; i < parts.length; i += 3) {
      if (parts[i].trim()) html += parts[i].trim().split(/\n{2,}/).map(t => `<p>${rich(t)}</p>`).join("");
      if (i + 2 < parts.length) html += `<div class="chat-code"><div class="chat-code-bar"><span>${esc(parts[i + 1] || "code")}</span><button class="link-btn insert" type="button" data-code="${(i / 3) | 0}" title="Replaces the code in the editor (Ctrl+Z undoes it)">Insert into editor</button></div><pre><code>${esc(parts[i + 2].replace(/\n+$/, ""))}</code></pre></div>`;
    }
    return html;
  }
  // New messages are appended (not the whole log redrawn), so screen readers announce only them.
  function paintChat(p) {
    const box = $("#cl-" + p.id); if (!box) return;
    const msgs = (state.log || []).filter(e => e.pid === p.id && (e.kind === "prompt" || e.kind === "reply"));
    const msgHtml = (m, i) => m.kind === "prompt"
      ? `<div class="msg me" data-m="${i}"><div class="msg-who">You</div><p>${esc(m.text).replace(/\n/g, "<br>")}</p></div>`
      : `<div class="msg ai" data-m="${i}"><div class="msg-who">Assistant <span>${m.src === "live" ? "live · small model" : "offline assistant"}</span></div>${chatHtml(m.text)}${m.note ? `<p class="msg-note">${esc(m.note)}</p>` : ""}</div>`;
    const shown = box.querySelectorAll(".msg").length;
    const sameStart = shown <= msgs.length && [...box.querySelectorAll(".msg")].every((d, i) => d.dataset.m === String(i) && d.dataset.at === String(msgs[i].at));
    box.querySelectorAll(".chat-wait").forEach(el => el.remove());
    if (!msgs.length) {
      const fn = p.prob.fn ? fnName(p.prob, RUNNABLE[state.lang] ? state.lang : "python") : p.prob.cls;
      const chips = [`Write ${fn} for the spec above`, "What edge cases should I test?", "Explain your approach"];
      box.innerHTML = `<div class="chat-empty"><p>Try asking:</p><div class="chat-chips">${chips.map(c => `<button type="button" class="link-btn chat-chip">${esc(c)}</button>`).join("")}</div></div>`;
      box.querySelectorAll(".chat-chip").forEach(btn => btn.onclick = () => { const ta = $("#ci-" + p.id); if (ta) { ta.value = btn.textContent; sendChat(p); } });
    }
    else {
      if (!sameStart || !shown) { box.innerHTML = ""; }
      const from = sameStart && shown ? shown : 0;
      box.querySelectorAll(".chat-empty").forEach(el => el.remove());
      msgs.slice(from).forEach((m, k) => {
        const i = from + k;
        box.insertAdjacentHTML("beforeend", msgHtml(m, i));
        const div = box.lastElementChild; div.dataset.at = String(m.at);
        div.querySelectorAll(".insert").forEach(b => b.onclick = () => {
          insertCode(p, m.text, +b.dataset.code);
          const orig = b.textContent; b.textContent = "Inserted ✓";
          setTimeout(() => { if (b.isConnected) b.textContent = orig; }, 1500);
        });
      });
    }
    box.scrollTop = box.scrollHeight;
    const src = $("#cs-" + p.id);
    if (src) src.textContent = AI_ENDPOINT ? (aiDown ? "Offline assistant (live one unavailable)" : "Small model") : "Offline assistant";
  }
  function insertCode(p, text, n) {
    const blocks = [...String(text).matchAll(/```(\w*)\n?([\s\S]*?)```/g)];
    const code = blocks[n] ? blocks[n][2].replace(/\n+$/, "") + "\n" : "";
    if (!code) return;
    if (editors[p.id]) { editors[p.id].setValue(code); editors[p.id].focus(); }
    else { const ta = $("#a-" + p.id); ta.value = code; ta.dispatchEvent(new Event("input")); }
    state.answers[p.id] = code;
    logEvent("insert", `Inserted ${plural(code.trim().split("\n").length, "line")} of the assistant's code into the editor`, { pid: p.id });
    dirty = true; save();
  }
  let aiDown = false;
  // Within the Worker's limits (AI_LIMITS in worker/practice-review/src/index.js), with room to spare.
  const AI_LIM = { message: 4000, assistant: 3000, code: 8000, total: 20000, messages: 15 };
  const clipTo = (t, n) => { t = String(t || ""); return t.length > n ? t.slice(0, n - 2) + " …" : t; };
  function liveBody(p, prompt, trim) {
    const msgs = [{ role: "user", content: clipTo(prompt, AI_LIM.message) }];
    let total = msgs[0].content.length;
    if (!trim) {
      // Newest first, keeping strictly alternating turns (the prompt just logged is skipped).
      const past = (state.log || []).filter(e => e.pid === p.id && (e.kind === "prompt" || e.kind === "reply"));
      let want = "assistant";
      for (let i = past.length - 1; i >= 0 && msgs.length < AI_LIM.messages; i--) {
        const role = past[i].kind === "prompt" ? "user" : "assistant";
        if (role !== want) continue;
        const content = clipTo(past[i].text, role === "user" ? AI_LIM.message : AI_LIM.assistant);
        if (total + content.length > AI_LIM.total) break;
        msgs.unshift({ role, content }); total += content.length; want = role === "user" ? "assistant" : "user";
      }
      if (msgs[0].role === "assistant") msgs.shift();
    }
    return { round: cur.id, lang: RUNNABLE[state.lang] ? state.lang : "python", code: clipTo(codeOf(p), trim ? 4000 : AI_LIM.code), messages: msgs };
  }
  // Throws { rate } (busy: offline for this prompt), { down } (offline for the rest of the
  // visit: no answer twice, or too slow) or a plain error (offline for this prompt only).
  async function askLive(p, prompt) {
    let trim = false;
    const fail = (k, m) => { const e = new Error(m || k); e[k] = true; return e; };
    for (let attempt = 0; attempt < 2; attempt++) {
      let r;
      try { r = await timeout(fetch(AI_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(liveBody(p, prompt, trim)) }), AI_TIMEOUT_MS); }
      catch (e) { if (attempt || (e && e.message === "timeout")) throw fail("down"); continue; }
      if (r.status === 429) throw fail("rate");
      if (r.status === 413 && !trim) { trim = true; continue; }
      if (r.status >= 500) { if (attempt) throw fail("down"); continue; }
      if (!r.ok) throw new Error(String(r.status));
      const d = await r.json().catch(() => null);
      if (!d || typeof d.reply !== "string" || !d.reply.trim()) throw new Error("empty");
      return d.reply;
    }
    throw new Error("gave up");
  }
  const sendingChat = {};
  async function sendChat(p) {
    const ta = $("#ci-" + p.id), prompt = ta.value.trim();
    if (!prompt || sendingChat[p.id]) return;
    const session = cur;
    const history = (state.log || []).filter(e => e.pid === p.id && (e.kind === "prompt" || e.kind === "reply")).map(e => ({ role: e.kind === "prompt" ? "user" : "assistant", text: e.text }));
    const submitBtn = ta.closest("form")?.querySelector('button[type="submit"]');
    ta.value = ""; ta.focus(); sendingChat[p.id] = true;
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }
    logEvent("prompt", prompt, { pid: p.id }); paintChat(p);
    const box = $("#cl-" + p.id); box.insertAdjacentHTML("beforeend", `<p class="chat-wait">Thinking…</p>`); box.scrollTop = box.scrollHeight;
    let reply, src = "offline", note = "";
    if (AI_ENDPOINT && !aiDown) {
      try { reply = await askLive(p, prompt); src = "live"; }
      catch (e) {
        if (e && e.rate) note = "The live assistant is busy (too many requests), so the offline assistant answered.";
        else if (e && e.down) { aiDown = true; note = "The live assistant didn't answer, so the offline assistant took over for this session."; }
        else note = "The live assistant couldn't answer this one, so the offline assistant did.";
      }
    }
    if (!reply) reply = window.PRACTICE_ASSISTANT ? window.PRACTICE_ASSISTANT.reply(session.id, prompt, history, state.lang) : "The assistant isn't available right now.";
    sendingChat[p.id] = false;
    if (submitBtn && submitBtn.isConnected) { submitBtn.disabled = false; submitBtn.textContent = "Send"; }
    if (cur !== session) return;
    logEvent("reply", reply, { pid: p.id, src, note });
    dirty = true; save(); paintChat(p);
    const ta2 = $("#ci-" + p.id); if (ta2 && document.activeElement === document.body) ta2.focus();
  }
  function setupChat() {
    $$(".chat-form").forEach(form => {
      const p = cur.prompts.find(x => x.id === form.dataset.p);
      form.addEventListener("submit", e => { e.preventDefault(); sendChat(p); });
      form.querySelector("textarea").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); sendChat(p); } });
      paintChat(p);
    });
  }

  // Tests-first: run the candidate's tests against the correct implementation and the
  // buggy versions shipped (base64) with the hidden tests.
  function checkArea(p) {
    return `<div class="run-bar" id="rb-${p.id}">
        <button class="btn btn-primary btn-sm" type="button" data-check="${p.id}" aria-describedby="rs-${p.id}">Check my tests</button>
        <span class="run-state" id="rs-${p.id}" role="status" aria-live="polite"></span>
      </div>
      <p class="run-off" id="ro-${p.id}" hidden></p>
      <div class="results" id="rr-${p.id}"></div>`;
  }
  async function checkTests(p) {
    const lang = state.lang, prob = p.testsProb;
    if (!RUNNABLE[lang] || running[p.id]) return;
    const code = codeOf(p), session = cur;
    running[p.id] = true; paintCheck(p);
    const status = msg => { const el = $("#rs-" + p.id); if (el && cur === session) el.textContent = msg; };
    status("Checking…");
    let result;
    try {
      const doc = await loadDoc(p.testsFor), impls = doc.mutants[lang], nBugs = impls.length - 1;
      dirty = true; save();
      const spec = { tests: prob.fn };
      // The correct version runs first and last, with the buggy versions in a random order in
      // between; each one starts from a clean state (see the runners). JavaScript gets a fresh
      // worker per implementation; Python restarts after a timeout and carries on with the rest.
      const order = [0, ...shuffled(Array.from({ length: nBugs }, (_, i) => i + 1)), 0], rows = [];
      let failed = null;
      for (let at = 0; at < order.length && !failed;) {
        const chunk = lang === "python" ? order.slice(at) : [order[at]];
        const out = lang === "python" ? await execPy(code, spec, chunk.map(k => [impls[k]]), status) : await execJs(code, spec, chunk.map(k => [impls[k]]));
        if (out.failed) { failed = out.failed; break; }
        let got = 0;
        while (got < chunk.length && out[got]) { rows[at + got] = out[got]; got++; if (rows[at + got - 1].timeout) break; }
        if (!got) { rows[at] = { timeout: true }; got = 1; }
        at += got;
        if (!rows[0] || rows[0].timeout || !rows[0].ok) break; // the correct version failed: report that
      }
      const base = { at: Date.now(), lang, code: hashCode(code) }, first = rows[0], last = rows[order.length - 1];
      const sig = r => (r && r.ok && !r.timeout ? JSON.stringify(r.out.map(t => [t[0], t[1]])) : "");
      if (failed) result = { failed };
      else if (!first || first.timeout) result = { ...base, error: "Your tests took longer than 5 s." };
      else if (!first.ok) result = { ...base, error: errText(first.err) };
      else if (!first.out.length) result = { ...base, error: lang === "python" ? "No tests found: name each test function test_something." : "No tests found: name each test function testSomething." };
      else if (sig(last) !== sig(first)) result = { ...base, error: "Your tests gave different results when the correct version ran a second time. Make each test independent: no state kept between tests or runs, no randomness or timing." };
      else {
        const broken = first.out.filter(t => !t[1]);
        const bugs = Array.from({ length: nBugs }, (_, i) => {
          const r = rows[order.indexOf(i + 1)];
          if (!r || r.timeout) return { caught: false, unchecked: "timed out" };
          if (!r.ok) return { caught: false, unchecked: "couldn't run" };
          const caughtBy = r.out.filter(t => !t[1]).map(t => t[0]);
          return { caught: caughtBy.length > 0, by: caughtBy[0] || "" };
        });
        result = { ...base, tests: first.out.length, broken: broken.map(t => [t[0], clip(t[2], 300)]), bugs, caught: broken.length ? null : bugs.filter(b => b.caught).length };
      }
    } catch (e) { result = { failed: "Couldn't load the checks. Check your connection and try again." }; }
    running[p.id] = false;
    if (cur !== session) return;
    if (result.failed) { paintCheck(p); status(result.failed); return; }
    const runs = state.runs[p.id] = state.runs[p.id] || {};
    runs[lang] = { last: result };
    logEvent("tests", checkSummary(p, result), { pid: p.id });
    dirty = true; save(); paintCheck(p);
  }
  function shuffled(a) {
    const r = new Uint32Array(a.length); crypto.getRandomValues(r);
    for (let i = a.length - 1; i > 0; i--) { const j = r[i] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const uncheckedText = r => { const n = r.bugs.filter(b => b.unchecked).length; return n ? ` · ${n} not checked (${[...new Set(r.bugs.filter(b => b.unchecked).map(b => b.unchecked))].join(", ")})` : ""; };
  function checkSummary(p, r) {
    if (r.error) return `Checked tests (${LANGS[r.lang].label}): ${r.error}`;
    if (r.broken.length) return `Checked tests (${LANGS[r.lang].label}): ${plural(r.broken.length, "test")} ${r.broken.length === 1 ? "fails" : "fail"} on a correct implementation`;
    return `Checked tests (${LANGS[r.lang].label}): ${plural(r.tests, "test")} pass on a correct implementation; caught ${r.caught}/${r.bugs.length} buggy versions${uncheckedText(r)}`;
  }
  function paintCheck(p) {
    const lang = state.lang, ok = RUNNABLE[lang];
    const bar = $("#rb-" + p.id), off = $("#ro-" + p.id), box = $("#rr-" + p.id);
    if (!bar) return;
    bar.hidden = !ok; box.hidden = !ok; off.hidden = ok;
    if (!ok) { off.textContent = `Checking tests is available in Python and JavaScript. Switch language to check them, or keep writing in ${LANGS[lang].label}.`; return; }
    bar.querySelector("button").disabled = !!running[p.id];
    const r = ((state.runs[p.id] || {})[lang] || {}).last;
    if (!running[p.id]) { const st = $("#rs-" + p.id); if (st) st.textContent = ""; }
    if (!r) { box.innerHTML = ""; return; }
    const hints = p.testsProb.mutantHints, edited = r.code !== hashCode(codeOf(p));
    const when = `<span class="r-when">${esc(LANGS[r.lang].label)} · ${new Date(r.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}${edited ? " · tests edited since" : ""}</span>`;
    if (r.error) { box.innerHTML = `<p class="r-sum fail"><span class="r-icon" aria-hidden="true">✗</span><b>${esc(r.error)}</b>${when}</p>`; return; }
    if (r.broken.length) {
      box.innerHTML = `<p class="r-sum fail"><span class="r-icon" aria-hidden="true">✗</span><b>${plural(r.broken.length, "test")} ${r.broken.length === 1 ? "fails" : "fail"} on a correct implementation</b>${when}</p>
        <p class="r-hidden">Fix these tests first: a test that fails on correct code would also flag every implementation.</p>
        ${r.broken.map(([n, m]) => `<p class="mut"><b>${esc(n)}</b>: ${esc(m)}</p>`).join("")}`;
      return;
    }
    const all = r.caught === r.bugs.length;
    box.innerHTML = `<p class="r-sum ${all ? "pass" : "fail"}"><span class="r-icon" aria-hidden="true">${all ? "✓" : "◐"}</span><b>Your tests caught ${r.caught}/${r.bugs.length} buggy versions${uncheckedText(r)}</b>${when}</p>
      <p class="r-hidden">${r.tests === 1 ? "Your test passes" : `All ${r.tests} tests pass`} on a correct implementation. ${all ? "Every buggy version failed at least one of them." : "The ones that slipped through hint at a rule your tests don't pin down yet."}</p>
      ${r.bugs.map((b, i) => `<p class="mut ${b.caught ? "pass" : "fail"}"><span class="r-icon" aria-hidden="true">${b.caught ? "✓" : "✗"}</span>Bug ${i + 1} ${b.caught ? `caught${b.by ? ` by <code>${esc(b.by)}</code>` : ""}` : b.unchecked ? `not checked: your tests ${b.unchecked === "timed out" ? "took longer than 5 s" : "couldn't run"} on a version that ${esc(hints[i])}` : `slipped through: a version that ${esc(hints[i])}`}</p>`).join("")}`;
  }

  // Self-scorecard (1–4 on four criteria) and a short note, sent with the answers.
  function scorecard() {
    return `<section class="scorecard" id="scorecard" aria-labelledby="sc-h">
      <div class="block-head"><h2 id="sc-h"><span class="num">✓</span>Self-scorecard</h2><span>After the round</span></div>
      <p class="hint">Score yourself honestly from 1 (not yet) to 4 (fully). It's sent with your answers, so the review can compare notes.</p>
      ${SCORE.map(([k, label, desc]) => `<fieldset class="sc-row"><legend><b>${label}</b><span>${esc(desc)}</span></legend>
        <div class="sc-scale">${SCALE.map((t, i) => `<label><input type="radio" name="sc-${k}" value="${i + 1}"><span>${i + 1}<small>${t}</small></span></label>`).join("")}</div></fieldset>`).join("")}
      <label class="sc-note">What would you do differently next time? <small>(optional)</small><textarea id="sc-note" rows="2"></textarea></label>
    </section>`;
  }
  function setupScorecard() {
    const sc = state.score || {};
    SCORE.forEach(([k]) => $$(`input[name="sc-${k}"]`).forEach(r => {
      r.checked = String(sc[k] || "") === r.value;
      r.addEventListener("change", () => { state.score = Object.assign({}, state.score, { [k]: +r.value }); queueSave(); });
    }));
    const note = $("#sc-note"); if (note) { note.value = sc.note || ""; note.addEventListener("input", () => { state.score = Object.assign({}, state.score, { note: note.value }); queueSave(); }); }
  }
  // Compact versions for the downloaded and sent answers.
  function scoreMarkdown() {
    const sc = state.score || {};
    let md = "## Self-scorecard\n\n" + SCORE.map(([k, label]) => `- ${label}: ${sc[k] ? `${sc[k]}/4 (${SCALE[sc[k] - 1]})` : "-"}`).join("\n") + "\n";
    if ((sc.note || "").trim()) md += `- Note: ${sc.note.trim()}\n`;
    return md + "\n";
  }
  function logMarkdown() {
    const log = state.log || [];
    if (!log.length) return "## AI prompt log\n\n_(no prompts or runs)_\n\n";
    const t = at => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const lines = log.map(e => {
      if (e.kind === "prompt") return `- ${t(e.at)} **You:** ${clip(e.text.replace(/\s+/g, " "), 600)}`;
      if (e.kind === "reply") {
        const code = [...e.text.matchAll(/```\w*\n?([\s\S]*?)```/g)].reduce((n, m) => n + m[1].trim().split("\n").length, 0);
        return `- ${t(e.at)} Assistant (${e.src === "live" ? "live" : "offline"}): ${clip(e.text.replace(/```[\s\S]*?```/g, " ").replace(/\s+/g, " ").trim(), 200)}${code ? ` [${plural(code, "line")} of code]` : ""}`;
      }
      return `- ${t(e.at)} ${e.text}`;
    });
    return "## AI prompt log\n\n" + lines.join("\n") + "\n\n";
  }

  /* ======================= Whiteboard (Excalidraw) ======================= */
  let board = null;           // { root, api, theme, saveT, version, lib, session, pending }
  const memScene = {};        // session id -> latest scene from the canvas, even if storage is full
  function boardSection() {
    return `<section class="board" id="board" aria-labelledby="board-h">
      <div class="block-head"><h2 id="board-h"><span class="num">✎</span>Whiteboard</h2><span>Use it through the session</span></div>
      <p class="hint">Sketch boxes, arrows and data flow as you would on the interview whiteboard. Your drawing saves in this browser and is included when you send for review.</p>
      <div class="board-tools">
        <button class="btn btn-primary btn-sm" id="boardOpen" type="button" aria-expanded="false" aria-controls="boardFrame">Open whiteboard</button>
        <button class="btn btn-outline btn-sm" id="boardFull" type="button" hidden>Full screen</button>
        <button class="btn btn-outline btn-sm" id="boardPng" type="button">Download PNG</button>
        <button class="btn btn-outline btn-sm" id="boardFile" type="button">Download .excalidraw</button>
        <span class="board-note" id="boardNote"></span>
      </div>
      <div class="board-frame" id="boardFrame" hidden role="region" aria-label="Whiteboard">
        <div class="board-bar"><b>Whiteboard</b><span id="boardSaved"></span><button class="btn btn-primary btn-sm" id="boardExit" type="button">Exit full screen</button></div>
        <div class="board-canvas" id="boardCanvas"></div>
      </div>
    </section>`;
  }
  const liveOnly = sc => sc && sc.elements ? Object.assign({}, sc, { elements: sc.elements.filter(e => !e.isDeleted) }) : null;
  // The latest drawing: what's on the canvas now, or what was saved.
  function boardScene() {
    const sc = liveOnly(memScene[cur.id] || store.get(bKey(cur.id)));
    return sc && sc.elements.length ? sc : null;
  }
  function paintBoardNote() {
    const sc = boardScene(), n = sc ? sc.elements.length : 0;
    const el = $("#boardNote"); if (el) el.textContent = n ? `${plural(n, "shape")} drawn` : "Nothing drawn yet";
  }
  function setupBoardButtons() {
    paintBoardNote();
    $("#boardOpen").onclick = () => { if ($("#boardFrame").hidden) openBoard(); else closeBoardPanel(); };
    $("#boardFull").onclick = () => setFull(true);
    $("#boardExit").onclick = () => setFull(false);
    $("#boardPng").onclick = downloadPng;
    $("#boardFile").onclick = () => { const f = downloadScene(); flash(f ? `Downloaded ${f}. Open it at excalidraw.com (menu → Open).` : "Nothing drawn yet.", !f); };
  }
  // Full screen: the rest of the page is made inert so keyboard focus stays on the board.
  let inerted = [];
  function setFull(on) {
    const frame = $("#boardFrame"); if (!frame) return;
    frame.classList.toggle("full", on);
    document.documentElement.classList.toggle("board-full", on);
    inerted.forEach(el => { el.inert = false; }); inerted = [];
    if (on) {
      let node = frame;
      while (node && node !== document.body) {
        [...node.parentElement.children].forEach(sib => { if (sib !== node && !sib.inert && sib.tagName !== "SCRIPT") { sib.inert = true; inerted.push(sib); } });
        node = node.parentElement;
      }
      // Focus the canvas so drawing shortcuts (R, O, A…) work straight away; Exit is one Shift+Tab away.
      const canvasBox = $("#boardCanvas .excalidraw"); (canvasBox && canvasBox.tabIndex >= 0 ? canvasBox : $("#boardExit")).focus();
    } else if ($("#boardFull") && !$("#boardFull").hidden) $("#boardFull").focus();
  }
  function loadExcalidraw() {
    const tryFrom = base => {
      window.EXCALIDRAW_ASSET_PATH = base + EXCALIDRAW_PATH; // fonts load from the same host as the script
      const react = REACT.map(u => u.replace(CDN, base));
      return loadOne(react[0]).then(() => loadOne(react[1])).then(() => loadOne(base + EXCALIDRAW_PATH + "excalidraw.production.min.js"));
    };
    if (!loaded.excalidraw) loaded.excalidraw = timeout(
      (window.ExcalidrawLib ? Promise.resolve() : tryFrom(CDN).catch(() => tryFrom(ALT_CDN))), 30000)
      .then(() => { if (!window.ExcalidrawLib) throw new Error("Excalidraw missing"); return window.ExcalidrawLib; })
      .catch(e => { delete loaded.excalidraw; throw e; });
    return loaded.excalidraw;
  }
  const pageTheme = () => document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  function openBoard() {
    const session = cur;
    $("#boardFrame").hidden = false; $("#boardFull").hidden = false;
    $("#boardOpen").textContent = "Hide whiteboard"; $("#boardOpen").setAttribute("aria-expanded", "true");
    // Phones and tablets get the board full screen; elsewhere, scroll it into view below the bar.
    if (coarse()) setFull(true); else requestAnimationFrame(() => $("#board").scrollIntoView({ block: "start" }));
    if (board) return;
    $("#boardCanvas").innerHTML = `<p class="board-loading">Loading the whiteboard…</p>`;
    loadExcalidraw().then(lib => {
      if (cur !== session || board) return;
      const saved = memScene[session.id] || store.get(bKey(session.id)) || {};
      board = { root: ReactDOM.createRoot($("#boardCanvas")), api: null, theme: pageTheme(), saveT: null, version: -1, lib, session, pending: null };
      board.initial = {
        elements: (saved.elements || []).filter(e => !e.isDeleted),
        appState: { viewBackgroundColor: (saved.appState && saved.appState.viewBackgroundColor) || "#ffffff", currentItemFontFamily: 1 },
        files: saved.files || {},
        scrollToContent: true
      };
      renderBoard();
      board.observer = new MutationObserver(() => { if (board && board.theme !== pageTheme()) { board.theme = pageTheme(); renderBoard(); } });
      board.observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    }).catch(() => {
      if (cur !== session) return;
      $("#boardCanvas").innerHTML = `<p class="board-loading">The whiteboard couldn't load (check your connection or ad blocker). You can draw on paper and describe the design in your notes, or <a href="https://excalidraw.com" target="_blank" rel="noopener">use excalidraw.com</a> and attach the file when you send.</p>`;
    });
  }
  function renderBoard() {
    const { lib } = board;
    board.root.render(React.createElement(lib.Excalidraw, {
      initialData: board.initial,
      theme: board.theme,
      excalidrawAPI: api => { if (board) board.api = api; },
      onChange: (elements, appState, files) => queueBoardSave(elements, appState, files),
      // Images are turned off: they would quickly fill browser storage and the review email.
      UIOptions: { tools: { image: false }, canvasActions: { loadScene: true, saveToActiveFile: false, export: false, saveAsImage: true, toggleTheme: false, changeViewBackgroundColor: true, clearCanvas: true } },
      name: cur ? cur.title : "Practice"
    }, mainMenu(lib)));
  }
  // The canvas menu with only the drawing actions (no links to Excalidraw's socials).
  function mainMenu(lib) {
    const M = lib.MainMenu, D = M && M.DefaultItems, h = React.createElement;
    if (!D) return null;
    return h(M, null, h(D.LoadScene), h(D.SaveAsImage), h(D.ClearCanvas), h(D.Help), h(D.ChangeCanvasBackground));
  }
  function queueBoardSave(elements, appState, files) {
    if (!board || !board.lib) return;
    const v = board.lib.getSceneVersion(elements);
    if (v === board.version) return;
    board.version = v;
    const session = board.session;
    const live = elements.filter(e => !e.isDeleted);
    const used = {}; live.forEach(e => { if (e.fileId && files && files[e.fileId]) used[e.fileId] = files[e.fileId]; });
    memScene[session.id] = { elements: live, appState: { viewBackgroundColor: appState.viewBackgroundColor }, files: used };
    board.pending = session.id;
    if (cur === session) paintBoardNote();
    clearTimeout(board.saveT);
    board.saveT = setTimeout(() => writeBoard(session.id), 700);
  }
  function writeBoard(id) {
    if (board) clearTimeout(board.saveT);
    const sc = memScene[id]; if (!sc) return;
    if (stale) { if (board) board.pending = id; return; }
    const r = store.set(bKey(id), Object.assign({ savedAt: Date.now() }, sc));
    if (board) board.pending = r === true ? null : id; // keep trying (on the next change, leave or hide) if storage was full
    if (cur && cur.id === id) {
      const el = $("#boardSaved"); if (el) el.textContent = r === true ? "Saved " + timeNow() : `${saveProblem(r)}: download your drawing to keep it`;
      const note = $("#boardNote"); if (note && r !== true) note.textContent = `${saveProblem(r)}: download your drawing`;
    }
  }
  function flushBoard() { if (board && board.pending) writeBoard(board.pending); }
  function closeBoardPanel() {
    setFull(false);
    $("#boardFrame").hidden = true; $("#boardFull").hidden = true;
    $("#boardOpen").textContent = "Open whiteboard"; $("#boardOpen").setAttribute("aria-expanded", "false");
  }
  function destroyBoard() {
    if (inerted.length) { inerted.forEach(el => { el.inert = false; }); inerted = []; }
    document.documentElement.classList.remove("board-full");
    if (!board) return;
    flushBoard();
    if (board.observer) board.observer.disconnect();
    try { board.root.unmount(); } catch (e) {}
    board = null;
  }
  // The .excalidraw file format: plain JSON that excalidraw.com opens (menu → Open).
  function sceneJson(sc) {
    return JSON.stringify({ type: "excalidraw", version: 2, source: "https://cracktech.app/practice/", elements: sc.elements, appState: { viewBackgroundColor: (sc.appState && sc.appState.viewBackgroundColor) || "#ffffff", gridSize: null }, files: sc.files || {} });
  }
  function downloadScene() {
    const sc = boardScene(); if (!sc) return null;
    return saveFile(sceneJson(sc), fileBase() + ".excalidraw", "application/json");
  }
  function downloadPng() {
    const sc = boardScene();
    if (!sc) return flash("Nothing drawn yet.", true);
    flash("Preparing your image…");
    loadExcalidraw().then(lib => lib.exportToBlob({
      elements: sc.elements, files: sc.files || {}, mimeType: "image/png",
      appState: { exportBackground: true, viewBackgroundColor: (sc.appState && sc.appState.viewBackgroundColor) || "#ffffff", exportWithDarkMode: false, exportScale: 2 }
    })).then(blob => { const f = saveFile(blob, fileBase() + ".png"); flash(`Downloaded ${f}.`); })
      .catch(() => flash("Couldn't make the image. Download the .excalidraw file instead.", true));
  }

  /* ======================= Dictation (Web Speech API) ======================= */
  // Chrome ends recognition after silence, after a while, and whenever the tab is
  // hidden. We keep the user's intent (wanted) and restart until they press Stop.
  // Text already transcribed is never lost or added twice: each recognition run
  // remembers which final results it has written (and skips cumulative repeats that
  // Android sends), and whenever a run is cut short (tab hidden, another question
  // picked) its unfinished words are written once and the run is closed.
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, target = null, lastTarget = null, wanted = false, fails = 0, restartT = null, micState = "stopped", heard = false;
  function setupDictation() {
    if (!SR) return;
    $$(".mic").forEach(b => { b.hidden = false; b.onclick = () => (target === b.dataset.p && wanted) ? stopDictation() : startDictation(b.dataset.p); });
    paintMics();
  }
  function appendText(id, text) {
    text = text.trim(); if (!text) return;
    const ta = $("#a-" + id); if (!ta) return;
    const v = ta.value;
    ta.value = v + (v && !/\s$/.test(v) ? " " : "") + text;
    ta.dispatchEvent(new Event("input"));
  }
  function startDictation(id) {
    if (rec && target && target !== id) closeRun(true); // keep the previous question's unfinished words
    stopDictation(true);
    target = lastTarget = id; wanted = true; fails = 0; heard = false;
    if (document.hidden) setMic("paused"); else beginRun();
  }
  function beginRun() {
    clearTimeout(restartT);
    if (!wanted || !target || rec) return;
    const r = new SR(), done = new Set(), id = target;
    r.lang = navigator.language || "en-US";
    r.continuous = true; r.interimResults = true;
    r.pending = ""; r.closed = false; r.target = id; r.lastFinal = "";
    r.onstart = () => { heard = true; };
    r.onresult = e => {
      if (r.closed) return;
      fails = 0; heard = true;
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          if (done.has(i)) continue;
          done.add(i);
          let text = res[0].transcript.trim();
          // Some phones repeat everything said so far in each new final result. Treat a final as
          // a repeat only when it extends the previous one at a word boundary and that one had
          // at least two words (or repeats were already seen in this run), so normal separate
          // phrases like "I" then "I led the migration" are kept.
          const prev = r.lastFinal, low = text.toLowerCase(), plow = prev.toLowerCase();
          if (prev && (r.cumulative || prev.split(/\s+/).length >= 2) && low.startsWith(plow + " ")) { r.cumulative = true; r.lastFinal = text; text = text.slice(prev.length); }
          else if (prev && r.cumulative && low === plow) text = "";
          else r.lastFinal = text;
          appendText(id, text);
        } else interim += res[0].transcript;
      }
      r.pending = interim;
      const el = $("#i-" + id); if (el) el.textContent = interim;
    };
    r.onerror = e => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        wanted = false;
        // After it has worked once, this usually means the browser paused the mic (e.g. the phone locked), not a block.
        setMic(heard ? "tap" : "blocked");
      } else if (e.error !== "no-speech" && e.error !== "aborted") fails++;
    };
    r.onend = () => {
      if (rec === r) rec = null;
      const el = $("#i-" + id); if (el) el.textContent = "";
      if (r.userStopped) { finishRun(r, id); return; }
      if (r.closed || !wanted || target !== id) return;
      if (document.hidden) return setMic("paused");
      if (fails >= 3) { wanted = false; return setMic("failed"); }
      restartT = setTimeout(beginRun, fails ? 800 * fails : 150);
    };
    rec = r;
    try { r.start(); setMic("listening"); }
    catch (e) { rec = null; fails++; restartT = setTimeout(beginRun, 600); }
  }
  // Write any unfinished words once, then close the run so nothing arrives twice.
  function closeRun(commit) {
    const r = rec; if (!r) return;
    if (commit && r.pending && r.target) appendText(r.target, r.pending);
    r.pending = ""; r.closed = true; rec = null;
    const el = $("#i-" + r.target); if (el) el.textContent = "";
    try { r.abort(); } catch (e) {}
  }
  // After Stop, the browser delivers the last words as final results, then ends.
  // Words still unfinished at that point are written once, then the run is closed.
  function finishRun(r, id) {
    if (r.closed) return;
    r.closed = true;
    if (r.pending && r.pending.trim()) appendText(id, r.pending);
  }
  function stopDictation(silent) {
    clearTimeout(restartT);
    wanted = false;
    if (rec) {
      const r = rec, id = r.target; rec = null;
      if (silent) { r.closed = true; try { r.abort(); } catch (e) {} }
      else {
        r.userStopped = true;
        try { r.stop(); } catch (e) {}
        setTimeout(() => { finishRun(r, id); try { r.abort(); } catch (e) {} }, 2000);
      }
    }
    target = null;
    setMic("stopped");
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) flush();
    if (!wanted || !target) return;
    if (document.hidden) { closeRun(true); setMic("paused"); }
    else { fails = 0; beginRun(); }
  });
  function setMic(s) { micState = s; paintMics(); }
  function paintMics() {
    const labels = { listening: "Listening… speak your answer", paused: "Paused while this tab is hidden. It picks up again when you come back.", stopped: "", blocked: "Microphone blocked. Allow it in your browser's site settings to dictate.", tap: "Dictation paused. Tap Dictate to continue.", failed: "Dictation stopped (the speech service didn't respond). Press Dictate to try again." };
    $$(".mic").forEach(b => {
      const on = b.dataset.p === target && wanted;
      b.setAttribute("aria-pressed", String(on));
      b.classList.toggle("on", on); b.classList.toggle("paused", on && micState === "paused");
      b.querySelector(".mic-label").textContent = on ? "Stop" : "Dictate";
      const st = $("#ms-" + b.dataset.p);
      if (st) st.textContent = b.dataset.p === (target || lastTarget) ? labels[micState] || "" : "";
    });
    const live = $("#micLive");
    if (live) {
      const blockName = target && cur ? cur.blocks[+target.split("-")[0]].name : "";
      live.textContent = wanted && micState === "listening" ? `● Dictating: ${blockName}` : wanted && micState === "paused" ? "Dictation paused" : "";
      live.classList.toggle("on", wanted && micState === "listening");
    }
  }

  /* ======================= Export and send ======================= */
  const fileBase = () => (slug($("#f-name") ? $("#f-name").value : "") || "practice") + "-" + cur.id;
  function fmtTime(ms) { const m = Math.round(ms / 60000); return m ? `${m} min` : "timer not used"; }
  // A code fence longer than any run of backticks inside the text, so answers can't break out of it.
  function fence(text, lang) {
    const longest = Math.max(2, ...(String(text).match(/`+/g) || []).map(s => s.length));
    const f = "`".repeat(longest + 1);
    return `${f}${lang || ""}\n${text}\n${f}\n\n`;
  }
  // withDiagram: put the drawing's .excalidraw JSON in the file, so one file carries everything.
  function markdown(opts) {
    opts = opts || {};
    const s = cur, f = id => ($("#f-" + id).value || "").trim(), lang = LANGS[state.lang];
    let md = `# Practice: ${s.title}\n\n${s.tag || s.track} · ${MINUTES}-minute session\n\n`;
    md += `- Name: ${f("name") || "-"}\n- Email: ${f("email") || "-"}\n- Target: ${f("target") || "-"}\n- Time used: ${fmtTime(elapsed())}\n- Answered: ${answeredCount(s, state)} of ${s.total}\n`;
    if (s.hasCode) md += `- Language: ${lang.label}\n`;
    md += `- Date: ${new Date().toLocaleString()}\n\n`;
    if (f("note")) md += `## Feedback request\n\n${f("note")}\n\n`;
    if (s.board) {
      const sc = boardScene();
      md += `## Whiteboard\n\n`;
      if (!sc) md += "_(nothing drawn)_\n\n";
      else if (opts.diagramNote) md += opts.diagramNote + "\n\n";
      else if (opts.withDiagram) md += `${plural(sc.elements.length, "shape")}. To see the drawing, copy the JSON below into a file ending in .excalidraw and open it at excalidraw.com (menu → Open).\n\n` + fence(sceneJson(sc), "json");
      else md += `${plural(sc.elements.length, "shape")}.\n\n`;
    }
    s.blocks.forEach((b, bi) => {
      md += `## ${bi + 1}. ${b.name} (${b.min} min)\n\n`;
      b.prompts.forEach(p => {
        const a = answerOf(p, state);
        md += `**${p.q}**\n\n`;
        md += a ? (p.kind === "code" ? fence(a, lang.fence) : a + "\n\n") : "_(no answer)_\n\n";
        if (p.prob) md += testsLine(p) + "\n\n";
        if (p.testsProb) { const r = ((state.runs[p.id] || {})[state.lang] || {}).last; md += (r ? checkSummary(p, r) : `Tests check: not run (${lang.label})`) + "\n\n"; }
      });
    });
    if (s.ai) md += scoreMarkdown() + logMarkdown();
    return md;
  }
  function saveFile(data, name, type) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: type || "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return name;
  }
  const download = (md, ext) => saveFile(md, fileBase() + "." + ext, "text/markdown");

  // Without a form endpoint: short answers go straight into an email; on phones the share
  // menu sends one file; otherwise one file (answers plus drawing) downloads to attach.
  async function sendByEmail(name, subject) {
    const md = markdown({ withDiagram: true });
    const intro = `Hi Crack Tech,\n\nPlease review my practice answers for "${cur.title}".\n\n`;
    const direct = `mailto:${REVIEW_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(intro + md + `\nThanks,\n${name}`)}`;
    if (direct.length < 1800) {
      location.href = direct;
      return flash(`An email with your answers just opened. Press send. If nothing opened, use "Download my answers" and email the file to ${REVIEW_EMAIL}.`);
    }
    const file = fileBase() + ".md";
    if (coarse() && navigator.canShare && window.File) {
      try {
        const f = new File([md], file, { type: "text/markdown" });
        if (navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], title: subject, text: `${intro}My answers are attached.\n\nPlease reply to ${$("#f-email").value.trim()}.\nThanks,\n${name}` });
          return flash(`Shared. Make sure it goes to ${REVIEW_EMAIL}.`);
        }
      } catch (e) { if (e && e.name === "AbortError") return flash("Sharing cancelled. Press Send for review to try again."); }
    }
    download(md, "md");
    location.href = `mailto:${REVIEW_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(intro + `Attached: ${file} (it just downloaded to my device).\n\nThanks,\n${name}`)}`;
    flash(`Downloaded ${file}. Attach it to the email that just opened and press send. If no email opened, send it to ${REVIEW_EMAIL}.`);
  }

  let sending = false;
  async function send() {
    if (sending) return;
    flush();
    const name = $("#f-name").value.trim(), email = $("#f-email").value.trim();
    const sc = cur.board ? boardScene() : null;
    if (!answeredCount(cur, state) && !sc) return flash("Answer at least one question before sending.", true);
    if (!name) { $("#f-name").focus(); return flash("Please add your name.", true); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { $("#f-email").focus(); return flash("Please add a valid email address.", true); }
    if (!$("#f-consent").checked) { $("#f-consent").focus(); return flash("Please tick the box to agree to send your answers.", true); }
    saveProfile();
    const subject = `Practice for review: ${cur.title} — ${name}`;
    const trap = $("#f-hp").value;

    if (!FORM_ENDPOINT) { if (trap) return flash("Thanks."); return sendByEmail(name, subject); }

    let diagram = "", diagramNote = "";
    if (sc) {
      const json = sceneJson(sc);
      if (json.length <= MAX_DIAGRAM_CHARS) { diagram = json; diagramNote = `${plural(sc.elements.length, "shape")}. The drawing is attached as a .excalidraw file: open it at excalidraw.com (menu → Open).`; }
      else diagramNote = "The drawing was too large to send here; the candidate was asked to email the .excalidraw file.";
    }
    let answers = markdown({ diagramNote }), trimmed = false;
    if (answers.length > MAX_ANSWER_CHARS) { answers = answers.slice(0, MAX_ANSWER_CHARS) + "\n\n[Trimmed: the answers were too long to send in full. The candidate was asked to email the full file.]"; trimmed = true; }
    sending = true; $("#sendBtn").disabled = true; flash("Sending…");
    try {
      // _gotcha is the spam trap (hidden honeypot field): real people leave it empty.
      const payload = { name, email, target: $("#f-target").value.trim(), session: cur.title, time_used: fmtTime(elapsed()), answers, _subject: subject, _gotcha: trap };
      if (diagram) payload.diagram_excalidraw = diagram;
      const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Accept": "application/json", "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error(String(r.status));
      state.sentAt = Date.now(); save();
      const extra = [];
      if (sc && !diagram) extra.push("your drawing (press Download .excalidraw)");
      if (trimmed) extra.push("your full answers (press Download my answers)");
      flash(`Sent. We'll review your answers and reply to ${email}.` + (extra.length ? ` Some of it was too large to send here: please email ${extra.join(" and ")} to ${REVIEW_EMAIL}.` : ""));
    } catch (e) {
      flash(`Couldn't send right now. Your answers are saved here. Try again, or press "Download my answers" and email the file to ${REVIEW_EMAIL}.`, true);
    } finally { sending = false; $("#sendBtn").disabled = false; }
  }

  /* ======================= Routing ======================= */
  // Session links are #<session-id>; an empty hash is the list. Any other hash
  // (like the skip link's #main) leaves the page as it is.
  function route(first) {
    let id = decodeURIComponent(location.hash.slice(1));
    // After a reload on a non-session hash (e.g. #main), reopen the session that was open.
    if (first === true && id && !SESSIONS.some(s => s.id === id)) { try { id = sessionStorage.getItem("ct-practice:open") || id; } catch (e) {} }
    if (id && SESSIONS.some(s => s.id === id)) { if (!cur || cur.id !== id) gate(id); }
    else if (!id && (cur || $("#list").hidden)) close();
  }
  // Before the first session on this device, ask for an email (and optional phone): signup.js.
  // Closing the form goes back to the list.
  function gate(id) {
    const su = window.CTSignup;
    if (!su || su.done()) return open(id);
    su.ask(SESSIONS.find(s => s.id === id).title).then(ok => {
      if (decodeURIComponent(location.hash.slice(1)) !== id) return; // moved on meanwhile
      if (!ok) { history.replaceState(null, "", location.pathname + location.search); if (cur || $("#list").hidden) close(); return; }
      const me = su.get(), prof = store.get(PROFILE_KEY) || {};
      if (me && !prof.email) store.set(PROFILE_KEY, Object.assign(prof, { email: me.email })); // pre-fill "Send for review"
      open(id);
    });
  }
  addEventListener("hashchange", route);
  addEventListener("pagehide", flush);
  addEventListener("keydown", e => { if (e.key === "Escape" && document.documentElement.classList.contains("board-full") && !(board && document.activeElement && $("#boardCanvas").contains(document.activeElement))) setFull(false); });
  renderList(); route(true);
})();
