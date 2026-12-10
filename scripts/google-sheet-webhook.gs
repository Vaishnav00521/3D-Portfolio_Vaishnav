/**
 * Google Apps Script for the portfolio contact form: appends one row per message to a Google Sheet.
 * Setup (about 5 minutes): see docs/SETUP.md section 3.2.
 *   1. Create a Google Sheet. Extensions > Apps Script. Paste this file over Code.gs and save.
 *   2. Project Settings > Script properties > add  SECRET = <a long random string>  (the same value goes in SHEET_WEBHOOK_SECRET).
 *   3. Deploy > New deployment > type "Web app" > Execute as: Me > Who has access: Anyone > Deploy. Copy the web app URL.
 * @OnlyCurrentDoc  (limits the script's permission to this one spreadsheet instead of all your spreadsheets)
 * Rows are written as plain text, so a message that starts with "=" can never run as a formula.
 */
const SHEET_NAME = "Messages";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const secret = PropertiesService.getScriptProperties().getProperty("SECRET");
    if (!secret || data.secret !== secret) return out_({ ok: false, error: "unauthorized" });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
      if (sh.getLastRow() === 0) {
        sh.appendRow(["Received (UTC)", "Name", "Email", "Message"]);
        sh.setFrozenRows(1);
      }
      const range = sh.getRange(sh.getLastRow() + 1, 1, 1, 4);
      range.setNumberFormat("@"); // plain text: no formula injection
      range.setValues([[new Date().toISOString(), cap_(data.name, 100), cap_(data.email, 200), cap_(data.message, 3000)]]);
    } finally {
      lock.releaseLock();
    }
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, error: "server" });
  }
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function cap_(v, n) {
  return String(v == null ? "" : v).slice(0, n);
}
