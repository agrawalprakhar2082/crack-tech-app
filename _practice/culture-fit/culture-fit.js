/* Culture-fit practice test engine. Reads window.CF (questions.js) and renders into #cf-app.
   Everything is scored in the browser; nothing is sent anywhere. */
(() => {
  const CF = window.CF, app = document.getElementById('cf-app');
  if (!CF || !app) return;
  const BOOK = '/#book';
  const SHARE = window.CF_SHARE_URL || location.origin + location.pathname;
  const COMPANY = CF.company || 'the company', VALUES = CF.values || 'the company’s published values';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const $ = s => app.querySelector(s);

  // ---- build the sequence of screens ----
  const L = CF.likert, F = CF.forced, J = CF.sjt;
  const screens = [{kind: 'intro'}];
  screens.push({kind: 'sec', sec: 'likert', n: 1});
  for (let i = 0; i < L.items.length; i += L.perPage) screens.push({kind: 'likert', items: L.items.slice(i, i + L.perPage), sec: 'likert'});
  screens.push({kind: 'sec', sec: 'forced', n: 2});
  F.items.forEach(it => screens.push({kind: 'choice', item: it, sec: 'forced'}));
  screens.push({kind: 'sec', sec: 'sjt', n: 3});
  J.items.forEach(it => screens.push({kind: 'choice', item: it, sec: 'sjt'}));
  const QSCREENS = screens.filter(s => s.kind === 'likert' || s.kind === 'choice').length;

  // shuffle option order once per attempt for the choice items, so the key order isn't the display order
  const order = {};
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let idx = 0, deadline = 0, started = 0, running = false, timer = null, answers = {}, choice = {};
  const reset = () => {
    idx = 0; answers = {}; choice = {};
    [...F.items, ...J.items].forEach(it => order[it.id] = shuffle(it.options.map((_, i) => i)));
  };

  const SEC = {likert: L, forced: F, sjt: J};
  const M = CF.mins || {};
  const secMeta = {
    likert: {count: L.items.length + ' statements', mins: M.likert || '~20 min'},
    forced: {count: F.items.length + ' blocks', mins: M.forced || '~15 min'},
    sjt: {count: J.items.length + ' scenarios', mins: M.sjt || '~35 min'}
  };

  // ---- rendering ----
  function render() {
    const s = screens[idx];
    if (s.kind === 'intro') return renderIntro();
    if (s.kind === 'sec') return renderSecIntro(s);
    if (s.kind === 'likert') return renderLikert(s);
    if (s.kind === 'choice') return renderChoice(s);
  }

  function bar() {
    const done = screens.slice(0, idx).filter(s => s.kind === 'likert' || s.kind === 'choice').length;
    const pct = Math.round(done / QSCREENS * 100);
    const s = screens[idx];
    return `<div class="cf-bar"><div class="cf-bar-top"><span class="cf-sec">${esc(SEC[s.sec].title)}</span><span class="cf-time" id="cf-time" aria-live="off"></span></div>
      <div class="cf-prog" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progress"><i style="width:${pct}%"></i></div></div>`;
  }

  function renderIntro() {
    app.innerHTML = `<div class="cf-card cf-intro">
      <h2>Before you start</h2>
      <ul class="cf-secs">
        <li><b>1. ${esc(L.title)}</b><span>${secMeta.likert.count} · agree / disagree · ${secMeta.likert.mins}</span></li>
        <li><b>2. ${esc(F.title)}</b><span>${secMeta.forced.count} · pick one of each · ${secMeta.forced.mins}</span></li>
        <li><b>3. ${esc(J.title)}</b><span>${secMeta.sjt.count} · most and least likely action · ${secMeta.sjt.mins}</span></li>
      </ul>
      <div class="cf-tips">
        <p><b>About ${CF.minutes} minutes.</b> The timer is a guide, not a cut-off. It starts when you press Start and doesn’t pause. If it runs out, keep going: you can finish every question, and your results show how long you took.</p>
        <p><b>You can go back within a section, not to an earlier one,</b> like the real thing.</p>
        <p><b>Answer honestly and consistently.</b> The test checks how consistent you are and flags answers that look “too good to be true”.</p>
        <p>Your answers stay in this browser and aren’t sent anywhere. They aren’t saved either, so don’t reload the page mid-test.</p>
      </div>
      <button class="btn btn-primary cf-go" id="cf-start" type="button">Start the ${CF.minutes}-minute test <span class="arr">→</span></button>
    </div>`;
    // signup.js asks for an email (and optional phone) before the first test on this device
    $('#cf-start').onclick = () => { const su = window.CTSignup; if (su && !su.done()) su.ask(document.title.split(' — ')[0]).then(ok => { if (ok) begin(); }); else begin(); };
    const begin = () => { reset(); started = Date.now(); deadline = started + CF.minutes * 60000; running = true; startTimer(); idx = 1; render(); top(); };
  }

  function renderSecIntro(s) {
    const S = SEC[s.sec];
    app.innerHTML = `${bar()}<div class="cf-card cf-secintro">
      <div class="kicker">Section ${s.n} of 3 · ${secMeta[s.sec].count} · ${secMeta[s.sec].mins}</div>
      <h2>${esc(S.title)}</h2><p>${esc(S.intro)}</p>
      <button class="btn btn-primary cf-go" id="cf-next" type="button">Begin section ${s.n} <span class="arr">→</span></button></div>`;
    $('#cf-next').onclick = next; tick();
  }

  function navRow(ok, label) {
    const prev = screens[idx - 1];
    const canBack = prev && prev.kind !== 'sec' && prev.kind !== 'intro';
    return `<div class="cf-nav">${canBack ? '<button class="btn btn-outline" id="cf-back" type="button">← Back</button>' : '<span></span>'}
      <button class="btn btn-primary" id="cf-next" type="button" ${ok ? '' : 'disabled'}>${label} <span class="arr">→</span></button></div>
      <p class="cf-hint" id="cf-hint" ${ok ? 'hidden' : ''}>Answer every item on this page to continue.</p>`;
  }
  const nextLabel = () => { const n = screens[idx + 1]; return !n ? 'See my results' : n.kind === 'sec' ? 'Finish section' : 'Next'; };
  function wireNav(check) {
    $('#cf-next').onclick = () => { if (check()) next(); };
    const b = $('#cf-back'); if (b) b.onclick = () => { idx--; render(); top(); };
  }
  const refresh = ok => { $('#cf-next').disabled = !ok; $('#cf-hint').hidden = ok; };

  function renderLikert(s) {
    const scale = L.scale;
    const rows = s.items.map(it => `<fieldset class="cf-lk"><legend>${esc(it.text)}</legend><div class="cf-scale">
      ${scale.map((lab, k) => `<label><input type="radio" name="${it.id}" value="${k + 1}" ${answers[it.id] === k + 1 ? 'checked' : ''}><span>${esc(lab)}</span></label>`).join('')}
      </div></fieldset>`).join('');
    const ok = () => s.items.every(it => answers[it.id]);
    app.innerHTML = `${bar()}<div class="cf-card">${rows}${navRow(ok(), nextLabel())}</div>`;
    app.querySelectorAll('input[type=radio]').forEach(r => r.onchange = () => { answers[r.name] = +r.value; refresh(ok()); });
    wireNav(ok); tick();
  }

  function renderChoice(s) {
    const it = s.item, c = choice[it.id] || (choice[it.id] = {}), isSjt = s.sec === 'sjt';
    const n = (isSjt ? J : F).items.indexOf(it) + 1, tot = (isSjt ? J : F).items.length;
    const rows = order[it.id].map(oi => `<div class="cf-opt" data-oi="${oi}">
        <p>${esc(it.options[oi].text)}</p>
        <label class="cf-pick most"><input type="radio" name="most" value="${oi}" ${c.most === oi ? 'checked' : ''}><span>Most</span></label>
        <label class="cf-pick least"><input type="radio" name="least" value="${oi}" ${c.least === oi ? 'checked' : ''}><span>Least</span></label>
      </div>`).join('');
    const ok = () => c.most != null && c.least != null && c.most !== c.least;
    app.innerHTML = `${bar()}<div class="cf-card">
      <div class="cf-qnum">${isSjt ? 'Scenario' : 'Block'} ${n} of ${tot}</div>
      ${isSjt ? `<p class="cf-scn">${esc(it.text)}</p><p class="cf-ask">Which action would you be <b>most</b> likely and <b>least</b> likely to take?</p>` : '<p class="cf-ask">Which statement is <b>most</b> like you, and which is <b>least</b> like you?</p>'}
      <div class="cf-opts"><div class="cf-opt cf-opt-head" aria-hidden="true"><span></span><span>Most</span><span>Least</span></div>${rows}</div>
      ${navRow(ok(), nextLabel())}</div>`;
    const sync = () => app.querySelectorAll('.cf-opt[data-oi]').forEach(row => {
      const oi = +row.dataset.oi;
      row.classList.toggle('is-most', c.most === oi); row.classList.toggle('is-least', c.least === oi);
      row.querySelector('input[name=most]').checked = c.most === oi;
      row.querySelector('input[name=least]').checked = c.least === oi;
    });
    app.querySelectorAll('input[type=radio]').forEach(r => r.onchange = () => {
      const v = +r.value;
      if (r.name === 'most') { c.most = v; if (c.least === v) c.least = null; }
      else { c.least = v; if (c.most === v) c.most = null; }
      sync(); refresh(ok());
    });
    sync(); wireNav(ok); tick();
  }

  function next() { idx++; if (idx >= screens.length) return finish(); render(); top(); }
  // keep the current question in view: jump to the top of the test card on every screen change
  const top = () => { const y = app.getBoundingClientRect().top + scrollY - 80; scrollTo({top: Math.max(0, y), behavior: 'instant'}); };

  // warn before closing or reloading mid-test: answers aren't saved, so they'd be lost
  addEventListener('beforeunload', e => { if (running) { e.preventDefault(); e.returnValue = ''; } });

  // ---- timer ----
  function startTimer() { clearInterval(timer); timer = setInterval(tick, 1000); }
  function tick() {
    // soft limit: past the suggested time the clock counts up ("+m:ss over") and the test carries on
    const left = deadline - Date.now(), t = Math.abs(left);
    const el = document.getElementById('cf-time');
    if (el && running) {
      const m = Math.floor(t / 60000), s = Math.floor(t % 60000 / 1000), mmss = `${m}:${String(s).padStart(2, '0')}`;
      el.textContent = left >= 0 ? `${mmss} left` : `+${mmss} over the suggested time`;
      el.classList.toggle('low', left < 5 * 60000);
    }
  }

  // ---- scoring ----
  const pickScore = (opts, most, least) => {
    let p = 0;
    if (most != null) p += opts[most].r === 4 ? 2 : opts[most].r === 3 ? 1 : 0;
    if (least != null) p += opts[least].r === 1 ? 2 : opts[least].r === 2 ? 1 : 0;
    return p;
  };
  function score() {
    const traits = {};
    Object.keys(CF.traits).forEach(t => traits[t] = []);
    const keyed = {};
    let extreme = 0, answered = 0, sd = 0;
    L.items.forEach(it => {
      const a = answers[it.id]; if (!a) return;
      answered++; if (a === 1 || a === 5) extreme++;
      if (it.t === 'SD') { if (a >= 4) sd++; return; }
      const v = it.r ? 6 - a : a; keyed[it.id] = v; traits[it.t].push(v);
    });
    const traitPct = {};
    Object.entries(traits).forEach(([t, vs]) => traitPct[t] = vs.length ? Math.round((vs.reduce((x, y) => x + y, 0) / vs.length - 1) / 4 * 100) : null);
    const tv = Object.values(traitPct).filter(v => v != null);
    const likert = tv.length ? Math.round(tv.reduce((x, y) => x + y, 0) / tv.length) : 0;
    const pairs = L.pairs.filter(([x, y]) => keyed[x] && keyed[y]);
    const consistent = pairs.filter(([x, y]) => Math.abs(keyed[x] - keyed[y]) <= 1).length;
    const consistency = pairs.length ? Math.round(consistent / pairs.length * 100) : null;
    const sec = items => { let p = 0; items.forEach(it => { const c = choice[it.id] || {}; p += pickScore(it.options, c.most, c.least); }); return Math.round(p / (items.length * 4) * 100); };
    const forced = sec(F.items), sjt = sec(J.items);
    const overall = Math.round(0.3 * likert + 0.3 * forced + 0.4 * sjt);
    return {traitPct, likert, forced, sjt, overall, consistency, sd, extremeShare: answered ? extreme / answered : 0, answered,
      unanswered: L.items.length - answered + [...F.items, ...J.items].filter(it => { const c = choice[it.id] || {}; return c.most == null || c.least == null; }).length};
  }

  // ---- results ----
  function band(v) {
    if (v >= 80) return ['Strong fit', `Your answers line up closely with ${VALUES}.`];
    if (v >= 65) return ['Good fit', 'Mostly aligned, with a few areas worth thinking through before the real test.'];
    if (v >= 50) return ['Mixed', 'Some answers pull against the culture the test looks for. Review the scenarios below.'];
    return ['Needs work', 'Several answers point away from what the test rewards. Go through the review closely.'];
  }
  const rank = r => ({4: 'Best', 3: '2nd best', 2: '3rd', 1: 'Worst'}[r]);

  function finish() {
    clearInterval(timer); running = false;
    const taken = Math.max(1, Math.round((Date.now() - started) / 60000)), over = Date.now() > deadline;
    const R = score(), [bName, bText] = band(R.overall);
    const flags = [];
    if (over) flags.push(['warn', 'Over the suggested time', `You took about ${taken} minutes, against the suggested ${CF.minutes}. Practise keeping a steady pace so you finish comfortably in the real thing.`]);
    if (R.unanswered) flags.push(['warn', 'Unanswered items', `${R.unanswered} item(s) were left blank and scored zero.`]);
    if (R.sd) flags.push(['bad', '“Too good to be true” answers', `You agreed with ${R.sd} of ${L.items.filter(i => i.t === 'SD').length} statements that are almost never true of anyone (for example “${esc((L.items.find(i => i.t === 'SD') || {}).text || '')}”). Tests like this treat that as faking good. Be honest: everyone misses a deadline sometimes.`]);
    if (R.consistency != null && R.consistency < 75) flags.push(['bad', 'Inconsistent answers', `Only ${R.consistency}% of your reworded statement pairs got matching answers. The real test repeats the same values in different words, so inconsistency counts against you.`]);
    else if (R.consistency != null) flags.push(['good', 'Consistent answers', `${R.consistency}% of your reworded statement pairs matched. Good: this is one of the things the real test checks.`]);
    if (R.extremeShare > 0.8) flags.push(['warn', 'Mostly extreme answers', 'Over 80% of your work-style answers were “strongly agree” or “strongly disagree”. Some nuance looks more credible.']);

    const traitRows = Object.entries(CF.traits).map(([t, name]) => {
      const v = R.traitPct[t];
      return `<div class="cf-trait"><span>${esc(name)}</span><div class="cf-track"><i style="width:${v ?? 0}%"></i></div><b>${v == null ? '—' : v}</b></div>`;
    }).join('');
    const sorted = Object.entries(R.traitPct).filter(([, v]) => v != null).sort((a, b) => a[1] - b[1]);
    const low = sorted.slice(0, 2).map(([t]) => CF.traits[t]);

    const review = (items, isSjt) => items.map((it, n) => {
      const c = choice[it.id] || {}, p = pickScore(it.options, c.most, c.least);
      const opts = it.options.map((o, oi) => ({o, oi})).sort((a, b) => b.o.r - a.o.r).map(({o, oi}) => `<li class="r${o.r}">
          <div class="cf-rv-top"><span class="cf-rank">${rank(o.r)}</span>${c.most === oi ? '<span class="cf-you most">Your most</span>' : ''}${c.least === oi ? '<span class="cf-you least">Your least</span>' : ''}</div>
          <p>${esc(o.text)}</p>${o.why ? `<small>${esc(o.why)}</small>` : ''}</li>`).join('');
      return `<details class="cf-rv"><summary><span>${isSjt ? 'Scenario' : 'Block'} ${n + 1}${isSjt ? ': ' + esc(it.text) : ''}</span><b class="p${p}">${p}/4</b></summary>
        <ol>${opts}</ol>${it.note ? `<p class="cf-note">${esc(it.note)}</p>` : ''}</details>`;
    }).join('');

    // work-style answer key: the culture-aligned direction for each statement next to the visitor's answer
    const lkRows = L.items.map((it, n) => {
      const a = answers[it.id], agreeIsGood = !it.r && it.t !== 'SD';
      const keyed = a ? (agreeIsGood ? a : 6 - a) : 0;
      const mark = !a ? ['skip', 'Not answered'] : keyed >= 4 ? ['ok', 'Aligned'] : keyed === 3 ? ['mid', 'Neutral'] : ['no', 'Against'];
      const tag = it.t === 'SD' ? 'Too good to be true' : CF.traits[it.t];
      return `<li class="cf-lkr ${mark[0]}"><div class="cf-rv-top"><span class="cf-rank">${n + 1}. ${esc(tag)}</span><span class="cf-you ${mark[0]}">${mark[1]}</span></div>
        <p>${esc(it.text)}</p><small>Aligned answer: <b>${agreeIsGood ? 'Agree' : 'Disagree'}</b> · Yours: <b>${a ? esc(L.scale[a - 1]) : '—'}</b>${it.t === 'SD' ? ' · Almost nobody can honestly agree with this one.' : ''}</small></li>`;
    }).join('');

    app.innerHTML = `<div class="cf-card cf-res">
      <div class="kicker">Your results</div>
      <div class="cf-score"><div class="cf-ring" style="--v:${R.overall}"><b>${R.overall}</b><span>/ 100</span></div>
        <div><h2>${bName}</h2><p>${bText}</p></div></div>
      <div class="cf-sub">
        <div><b>${R.likert}</b><span>Work style</span></div>
        <div><b>${R.forced}</b><span>Most / least like me</span></div>
        <div><b>${R.sjt}</b><span>Scenarios</span></div>
      </div>
      <p class="cf-weights">Overall = 30% work style + 30% most/least + 40% scenarios. Time taken: about ${taken} min (suggested ${CF.minutes}).</p>
      <a class="btn btn-outline cf-jump" href="#cf-answers">See all answers and explanations ↓</a>
      <div class="cf-flags">${flags.map(([k, h, t]) => `<div class="cf-flag ${k}"><b>${h}</b><p>${t}</p></div>`).join('')}</div>
      <h3>${esc(CF.profile || 'Your values profile')}</h3>
      <p class="cf-muted">From the work-style section. ${low.length ? `Your lowest areas: <b>${esc(low.join(' and '))}</b>. Have a story ready for each of them before the real thing.` : ''}</p>
      <div class="cf-traits">${traitRows}</div>
      <h3 id="cf-answers">Answers and explanations</h3>
      <p class="cf-muted">Click any item below to open it and see every option ranked from best to worst, with the reason. Each one is marked with your picks and your score out of 4.</p>
      <h3 class="cf-h4">${esc(J.title)}</h3>
      <div class="cf-rvs">${review(J.items, true)}</div>
      <h3 class="cf-h4">Most / least like me</h3><p class="cf-muted">There’s no single right answer here, but some priorities fit the culture better than others. Ranked by how closely each one matches ${esc(VALUES)}.</p>
      <div class="cf-rvs">${review(F.items, false)}</div>
      <h3 class="cf-h4">Work style statements</h3>
      <details class="cf-rv"><summary><span>All ${L.items.length} statements, with the aligned answer for each</span><b>${L.items.filter(it => { const a = answers[it.id]; return a && ((!it.r && it.t !== 'SD') ? a : 6 - a) >= 4; }).length}/${L.items.length} aligned</b></summary><ol>${lkRows}</ol></details>
      <div class="cf-cta">
        <p><b>Want to turn this into real offers?</b> Behavioral rounds are where strong engineers lose offers. Practise your stories with someone who runs these interviews.</p>
        <div class="cf-cta-row"><a class="btn btn-primary" href="${BOOK}">Book a free 15-min call <span class="arr">→</span></a>
        <button class="btn btn-outline" id="cf-retake" type="button">Retake the test</button>
        ${SHARE ? '<button class="btn btn-outline" id="cf-share" type="button">Share this test</button>' : ''}</div>
        <p class="cf-share-msg" id="cf-share-msg" hidden></p>
      </div>
      <p class="cf-disclaimer">This is an unofficial practice test from Crack Tech. It isn’t affiliated with or endorsed by ${esc(COMPANY)}, and it doesn’t use real assessment content. It is modelled on public candidate reports and ${esc(VALUES)}, and the keyed answers are our mentor’s judgment.</p>
    </div>`;
    $('#cf-retake').onclick = () => { idx = 0; render(); top(); };
    const sh = $('#cf-share');
    if (sh) sh.onclick = async () => {
      const msg = $('#cf-share-msg');
      try { if (navigator.share) { await navigator.share({title: document.title, url: SHARE}); return; } await navigator.clipboard.writeText(SHARE); msg.textContent = 'Link copied: ' + SHARE; }
      catch (e) { msg.textContent = 'Share this link: ' + SHARE; }
      msg.hidden = false;
    };
    top();
  }

  render();
})();
