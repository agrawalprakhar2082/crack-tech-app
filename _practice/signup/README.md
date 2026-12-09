# Practice sign-ups → Google Sheet

Before a visitor's first practice test (any session on `/practice/` or the Google culture-fit test), a small form asks for their **email (required)** and **phone (optional)**. The browser remembers the answer, so it's asked once per device. Each sign-up becomes a row in a Google Sheet: Time, Email, Phone, Test, Page.

The form is off while `SIGNUP_ENDPOINT` at the top of `_practice/signup.js` is empty.

## Switch it on (about 5 minutes, in your Google account)

1. Create a new Google Sheet, e.g. **"Crack Tech practice sign-ups"**.
2. In the Sheet: **Extensions > Apps Script**. Delete what's there and paste the whole of `apps-script.gs` from this folder. Click **Save**.
3. Click **Deploy > New deployment**. Under "Select type" (the gear), choose **Web app**:
   - Description: `Practice sign-ups`
   - Execute as: **Me**
   - Who has access: **Anyone** (needed so visitors' browsers can post; they can only add rows, not read the Sheet)
4. Click **Deploy**, allow the permissions Google asks for (it may say the app isn't verified: Advanced > Go to … (unsafe), since it's your own script), and copy the **Web app URL** (ends in `/exec`).
5. Give that URL to Claude, or paste it into `SIGNUP_ENDPOINT` in `_practice/signup.js`, then run `ruby _blog/build.rb`.

If you later edit the script, use **Deploy > Manage deployments > Edit > Version: New version**, so the URL stays the same.

## Good to know

- The Sheet is private to you. The web app URL only lets people add rows.
- It's a static site, so the step can be skipped by someone determined (e.g. by clearing it in the browser's developer tools), and the URL could receive junk rows. A hidden honeypot field filters simple bots; the script rejects invalid emails and keeps every value as plain text.
- The browser can't read Google's reply (no CORS), so a failed send isn't shown to the visitor; their test still starts.
- Visitors are told their email and phone go to Crack Tech to follow up about their practice and are never shared. If you plan to send newsletters or offers, say so in that note (`su-note` in `signup.js`) and offer an unsubscribe.
