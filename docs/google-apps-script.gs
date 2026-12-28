/**
 * Dar Almas Jewellery — Optional Google Apps Script Webhook Endpoint
 *
 * Use this ONLY if you prefer Apps Script instead of the built-in
 * Google Sheets Service Account API v4 integration in lib/sheets.ts.
 *
 * Setup steps:
 * 1. Create a Google Sheet with 4 exact tabs:
 *    - Diamond Enquiries
 *    - Custom Shape Requests
 *    - Custom Jewellery Enquiries
 *    - Contact Enquiries
 * 2. Open Extensions -> Apps Script and paste this entire script.
 * 3. In Project Settings -> Script Properties, add:
 *    - SHARED_SECRET = <a long random string, matching GOOGLE_APPS_SCRIPT_SHARED_SECRET in .env>
 * 4. Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone (requests are verified by SHARED_SECRET on the server side)
 * 5. Copy the Web App URL into GOOGLE_APPS_SCRIPT_WEBHOOK_URL in your server .env (NEVER in frontend JS).
 */

const ALLOWED_TABS = new Set([
  "Diamond Enquiries",
  "Custom Shape Requests",
  "Custom Jewellery Enquiries",
  "Contact Enquiries",
]);

function sanitizeCell(value) {
  const str = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const expectedSecret = props.getProperty("SHARED_SECRET") || "";
    const payload = JSON.parse(e.postData.contents || "{}");

    if (!expectedSecret || payload.secret !== expectedSecret) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: "Unauthorized" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const tabName = String(payload.tabName || "");
    if (!ALLOWED_TABS.has(tabName)) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: "Invalid tab name" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const row = Array.isArray(payload.row) ? payload.row.map(sanitizeCell) : [];
    if (row.length === 0) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: "Empty row" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(tabName);
    if (!sheet) {
      sheet = ss.insertSheet(tabName);
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sheet.appendRow(row);
    } finally {
      lock.releaseLock();
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true, enquiryId: payload.enquiryId || "" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: "Server error" }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
