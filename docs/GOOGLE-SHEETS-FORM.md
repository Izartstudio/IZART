# Izart contact and careers delivery

1. Use one private Google spreadsheet with two tabs named `Enquiries` and `Applications`. The contact form writes to `Enquiries` and the careers form writes to `Applications`. Leave new tabs empty for automatic headers, or match the field order below.
2. In your existing contact Apps Script project, replace the old `doPost` with the script below. Both forms use this project and its existing deployment URL and webhook secret.
3. Under **Project Settings → Script properties**, add `SPREADSHEET_ID` (the value between `/d/` and `/edit` in the Sheet URL), `WEBHOOK_SECRET` (a long random secret), and `NOTIFICATION_EMAIL` (the inbox that should receive each submission).
4. Deploy as a **Web app**, executing as yourself with access set to **Anyone**. Authorize Sheets and email permissions. If updating an existing deployment, publish a new version from **Manage deployments**.
5. Set these server-side variables in `.env.local` and your production hosting environment. Restart locally or redeploy production after saving them.

```dotenv
GOOGLE_SHEETS_WEBHOOK_URL=<deployed /exec URL>
GOOGLE_SHEETS_WEBHOOK_SECRET=<matching Apps Script secret>
```

6. Submit one test from each website form. Confirm a success message, a row in the corresponding tab, and an email containing the submitted fields.

```js
function doPost(event) {
  const data = JSON.parse(event.postData.contents);
  const settings = PropertiesService.getScriptProperties();
  const secret = settings.getProperty("WEBHOOK_SECRET");
  const recipient = settings.getProperty("NOTIFICATION_EMAIL");
  const spreadsheetId = settings.getProperty("SPREADSHEET_ID");
  const reply = (value) => ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);

  if (!secret || data.secret !== secret) {
    console.warn("Webhook secret missing or mismatched");
    return reply({ ok: false, code: "SECRET_REJECTED" });
  }
  if (!recipient || !spreadsheetId) return reply({ ok: false, code: "MISSING_SETTINGS" });

  const form = data.form ?? "contact";
  if (form !== "contact" && form !== "careers") return reply({ ok: false, code: "UNKNOWN_FORM" });
  const isApplication = form === "careers";
  const tab = isApplication ? "Applications" : "Enquiries";

  let sheet;
  try {
    sheet = SpreadsheetApp.openById(spreadsheetId.trim()).getSheetByName(tab);
  } catch {
    return reply({ ok: false, code: "SPREADSHEET_UNAVAILABLE" });
  }
  if (!sheet) return reply({ ok: false, code: "TAB_NOT_FOUND" });

  const fields = isApplication ? [
    ["Submitted At", "submittedAt"],
    ["Role", "role"],
    ["Slug", "slug"],
    ["Name", "name"],
    ["Email", "email"],
    ["Phone", "phone"],
    ["Portfolio", "portfolio"],
    ["Resume", "resume"],
    ["Motivation", "motivation"],
  ] : [
    ["Submitted At", "submittedAt"],
    ["Name", "name"],
    ["Email", "email"],
    ["Phone", "phone"],
    ["Website", "website"],
    ["Brief", "brief"],
    ["Services", "services"],
    ["Budget", "budget"],
    ["Referrals", "referrals"],
  ];
  const values = fields.map(([, key]) => Array.isArray(data[key])
    ? data[key].join(", ") : String(data[key] ?? ""));
  const safeCell = (value) => /^[=+\-@\t\r\n]/.test(value) ? "'" + value : value;

  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    if (sheet.getLastRow() === 0) sheet.appendRow(fields.map(([label]) => label));
    sheet.appendRow(values.map(safeCell));
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  const body = fields.map(([label], index) => label + ": " + values[index]).join("\n");
  try {
    const subject = isApplication ? "New Izart careers application" : "New Izart enquiry";
    MailApp.sendEmail(recipient.trim(), subject, body);
  } catch (error) {
    console.error("Submission saved but email notification failed", error.message);
    return reply({ ok: true, emailSent: false });
  }
  return reply({ ok: true, emailSent: true });
}
```

If Google cannot send the email, the submission stays in the Sheet and the form still confirms receipt. Check **Executions** in Apps Script for the notification error.
