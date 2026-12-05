/**
 * Esens Hospital website forms -> Google Sheet + email alert.
 * Standalone Apps Script project (script.google.com) writing to the sheet SHEET_ID.
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 * See SETUP.md in the website repository.
 */
const SHEET_ID = '1ZlAyYcnEPCW6HU2lYIRY0h0F1QpaNFAZFJqjXM3Olek';   // "Esens website requests" in esenshospital@gmail.com
const NOTIFY_EMAIL = 'care@esens.in';   // who gets an email for every request; add more with commas

const TABS = {
  appointment: {name: 'Appointments',
    cols: ['Received', 'Ref', 'Name', 'Mobile', 'Age', 'For', 'Department', 'Doctor', 'Preferred date', 'Reason', 'Language', 'Status']},
  lead: {name: 'WhatsApp info requests',
    cols: ['Received', 'Ref', 'Name', 'Mobile', 'Topic', 'Reply language', 'Status']},
  enquiry: {name: 'Enquiries',
    cols: ['Received', 'Ref', 'Name', 'Mobile', 'Type', 'Message', 'Status']},
};

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return reply('bad request'); }
  const tab = d && TABS[d.type];
  if (!tab || !d.name || !d.phone) return reply('ignored');

  const now = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm');
  const rows = {
    appointment: [now, d.ref, d.name, d.phone, d.age, d.patient, d.department, d.doctor, d.date, d.notes, d.lang, 'New'],
    lead: [now, d.ref, d.name, d.phone, d.service, d.lang, 'New'],
    enquiry: [now, d.ref, d.name, d.phone, d.kind, d.message, 'New'],
  }[d.type].map(clean);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    let sh = ss.getSheetByName(tab.name);
    if (!sh) {
      sh = ss.insertSheet(tab.name);
      sh.appendRow(tab.cols);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, tab.cols.length).setFontWeight('bold');
    }
    sh.appendRow(rows);
  } finally {
    lock.releaseLock();
  }

  const label = {appointment: 'Appointment request', lead: 'WhatsApp info request', enquiry: 'Website enquiry'}[d.type];
  const lines = tab.cols.slice(0, -1).map((c, i) => c + ': ' + (rows[i] || '-'));
  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: label + ' ' + clean(d.ref) + ' - ' + clean(d.name) + (d.department ? ' (' + clean(d.department) + ')' : ''),
    body: lines.join('\n') + '\n\nCall or WhatsApp the patient to confirm. Mark Status in the sheet when done.\n' + SpreadsheetApp.openById(SHEET_ID).getUrl(),
  });
  return reply('ok');
}

// Plain text only, limited length, and never treated as a spreadsheet formula.
function clean(v) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B-\u001F]/g, '').slice(0, 1000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

// Health check for the monthly website audit: GET the /exec URL; "ok" means the sheet is reachable.
function doGet() {
  try { SpreadsheetApp.openById(SHEET_ID).getName(); return reply('ok'); }
  catch (err) { return reply('error: sheet not reachable'); }
}

function reply(t) { return ContentService.createTextOutput(t); }

// Run once from the editor (select testSetup, press Run) to grant permissions and check the email arrives.
function testSetup() {
  SpreadsheetApp.openById(SHEET_ID).rename('Esens website requests');
  doPost({postData: {contents: JSON.stringify({type: 'appointment', ref: 'TEST-1', name: 'Test patient', phone: '+919999999999',
    department: 'Paediatrics', doctor: 'Any', date: 'Flexible', notes: 'Setup test - delete this row', lang: 'en'})}});
}
