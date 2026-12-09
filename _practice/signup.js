/* Sign-up step before a practice test: email (required) and phone (optional).
   Asked once per browser, then remembered in localStorage ("ct-signup").
   The details are posted to a Google Apps Script web app that adds a row to the owner's
   Google Sheet (see _practice/signup/README.md). While SIGNUP_ENDPOINT is empty the step is off
   and every test starts straight away. Used by practice.js and culture-fit.js via window.CTSignup. */
(() => {
  const SIGNUP_ENDPOINT = "https://script.google.com/macros/s/AKfycbz9QsjM45EZ-kAY1vxI4NB37BqTFjUCwsleSU0ohlcb_6rzPMzfUD8uA1v6njOfQQGEcA/exec";
  const KEY = "ct-signup";
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  let mem = null; // fallback when browser storage is blocked
  const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null") || mem; } catch (e) { return mem; } };
  const save = v => { mem = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} };
  const done = () => !SIGNUP_ENDPOINT || !!(get() && EMAIL_RE.test(get().email || ""));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const phoneOk = p => !p || (/^[+()\d\s.-]{7,25}$/.test(p) && p.replace(/\D/g, "").length >= 7);

  // Fire and forget: Apps Script doesn't send CORS headers, so the response can't be read.
  function send(rec, test, trap) {
    const body = JSON.stringify({ email: rec.email, phone: rec.phone, test, page: location.pathname, _gotcha: trap });
    try { fetch(SIGNUP_ENDPOINT, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body }).catch(() => {}); } catch (e) {}
  }

  // Shows the form; resolves true once details are given, false if the visitor closes it.
  function ask(test) {
    if (done()) return Promise.resolve(true);
    return new Promise(resolve => {
      const prev = get() || {}, lastFocus = document.activeElement;
      const wrap = document.createElement("div");
      wrap.className = "su-wrap";
      wrap.innerHTML = `<div class="su-box" role="dialog" aria-modal="true" aria-labelledby="su-h">
        <form novalidate>
          <div class="kicker">Before you start</div>
          <h2 id="su-h">Where should we reach you?</h2>
          <p class="su-lede">Add your email to start <b>${esc(test)}</b>. You only need to do this once on this device.</p>
          <label>Email<input name="email" type="email" autocomplete="email" inputmode="email" required value="${esc(prev.email || "")}"></label>
          <label>Phone <span class="su-opt">(optional, with country code)</span><input name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="+1 555 123 4567" value="${esc(prev.phone || "")}"></label>
          <input class="su-trap" name="company" tabindex="-1" autocomplete="off" aria-hidden="true">
          <p class="su-err" role="alert" hidden></p>
          <div class="su-row"><button class="btn btn-primary" type="submit">Start the test <span class="arr">→</span></button><button class="btn btn-outline" type="button" data-close>Not now</button></div>
          <p class="su-note">Your email and phone go to Crack Tech, so we can follow up about your practice. We never share them. Your test answers stay in this browser.</p>
        </form></div>`;
      document.body.appendChild(wrap);
      document.documentElement.classList.add("su-open");
      const f = wrap.querySelector("form"), err = wrap.querySelector(".su-err");
      const end = ok => {
        wrap.remove(); document.documentElement.classList.remove("su-open");
        removeEventListener("keydown", onKey, true);
        if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
        resolve(ok);
      };
      const onKey = e => {
        if (e.key === "Escape") { e.preventDefault(); end(false); }
        if (e.key === "Tab") { // keep focus inside the form
          const els = [...f.querySelectorAll("input:not(.su-trap),button")], first = els[0], last = els[els.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      };
      addEventListener("keydown", onKey, true);
      wrap.querySelector("[data-close]").onclick = () => end(false);
      wrap.addEventListener("click", e => { if (e.target === wrap) end(false); });
      f.onsubmit = e => {
        e.preventDefault();
        const email = f.email.value.trim(), phone = f.phone.value.trim();
        const bad = (msg, el) => { err.textContent = msg; err.hidden = false; el.focus(); el.setAttribute("aria-invalid", "true"); };
        f.email.removeAttribute("aria-invalid"); f.phone.removeAttribute("aria-invalid");
        if (!EMAIL_RE.test(email) || email.length > 254) return bad("Please enter a valid email address.", f.email);
        if (!phoneOk(phone)) return bad("That phone number doesn't look right. Use digits with the country code, or leave it empty.", f.phone);
        const rec = { email, phone, at: new Date().toISOString() };
        save(rec);
        send(rec, test, f.company.value);
        end(true);
      };
      setTimeout(() => f.email.focus(), 30);
    });
  }

  window.CTSignup = { done, ask, get };
})();
