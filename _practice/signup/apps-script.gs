/**
 * Crack Tech practice sign-ups → Google Sheet.
 * Paste this into Extensions > Apps Script of the sign-ups Sheet and deploy it as a web app
 * (steps in _practice/signup/README.md). Each sign-up from the practice pages adds a row to
 * the "Sign-ups" tab: Time, Email, Phone, Test, Page.
 */
const SHEET_NAME = 'Sign-ups';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function doPost(e) {
  const ok = ContentService.createTextOutput('ok');
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return ok; }
  if (!d || d._gotcha) return ok;                       // bots fill the hidden field
  const email = String(d.email || '').trim();
  if (!EMAIL_RE.test(email) || email.length > 254) return ok;
  let phone = String(d.phone || '').trim();
  if (phone && !/^[+()\d\s.-]{7,25}$/.test(phone)) phone = '';
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) { sh.appendRow(['Time', 'Email', 'Phone', 'Test', 'Page']); sh.setFrozenRows(1); }
    sh.appendRow([new Date(), cell(email), cell(phone), cell(d.test), cell(d.page)]);
  } finally {
    lock.releaseLock();
  }
  return ok;
}

// Keeps values as plain text: a leading = + - @ would otherwise be read as a formula
// (and a phone number like +1 555… would turn into a sum).
function cell(v) {
  v = String(v == null ? '' : v).slice(0, 200);
  return /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
}
