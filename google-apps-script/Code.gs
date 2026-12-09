// Loopwright waitlist: saves every sign-up as a row in this Google Sheet
// and emails you (the owner of this sheet) for each new sign-up.
// Setup: see ANLEITUNG.md in the same repository.

// ID of the Google Sheet (from its URL). Leave empty if this script was opened from the sheet via Extensions > Apps Script.
const SHEET_ID = '';
const SHEET_NAME = 'Waitlist';
const EMAIL_ME = true; // set to false if you don't want an email per sign-up
const WELCOME = true; // set to false to stop the automatic welcome email to new sign-ups
const HEADERS = ['Joined', 'Name', 'Email', 'Team size', 'Tools', 'First task'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    let data = {};
    try {
      data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    } catch (err) {
      return reply({ ok: false, error: 'bad_request' });
    }

    // Hidden honeypot field: people leave it empty, bots fill it in.
    if (clean(data.website, 200)) return reply({ ok: true, already: false });

    const name = clean(data.name, 80);
    const email = clean(data.email, 120).toLowerCase();
    if (!name) return reply({ ok: false, error: 'name' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return reply({ ok: false, error: 'email' });

    const sheet = getSheet();
    const last = sheet.getLastRow();
    if (last > 1) {
      const emails = sheet.getRange(2, 3, last - 1, 1).getValues().map(function (r) { return String(r[0]).toLowerCase(); });
      if (emails.indexOf(email) !== -1) return reply({ ok: true, already: true });
    }

    const team = clean(data.team, 20), tools = clean(data.tools, 120), task = clean(data.task, 500);
    sheet.appendRow([new Date(), safe(name), safe(email), safe(team), safe(tools), safe(task)]);

    if (EMAIL_ME) {
      try {
        MailApp.sendEmail({
          to: Session.getEffectiveUser().getEmail(),
          subject: 'New Loopwright waitlist sign-up: ' + name,
          replyTo: email,
          body: 'Name: ' + name + '\nEmail: ' + email + '\nTeam size: ' + (team || '-') +
                '\nTools: ' + (tools || '-') + '\nFirst task: ' + (task || '-') +
                '\n\nAll sign-ups: ' + book_().getUrl()
        });
      } catch (err) {
        console.warn('Notification email skipped: ' + err);
      }
    }
    if (WELCOME) {
      try {
        MailApp.sendEmail({
          to: email,
          name: 'Loopwright',
          subject: "You're on the Loopwright waitlist",
          body: welcomeText(name, task)
        });
      } catch (err) {
        console.warn('Welcome email skipped: ' + err);
      }
    }
    return reply({ ok: true, already: false });
  } finally {
    lock.releaseLock();
  }
}

function welcomeText(name, task) {
  return 'Hi ' + name + ',\n\n' +
    "thanks for joining the Loopwright waitlist. You're on the list.\n\n" +
    (task ? 'You told us you would hand off this task first:\n"' + task + '"\n\n' : '') +
    'What happens next:\n' +
    '- We read every sign-up personally and will get back to you soon with first ideas for your automation.\n' +
    '- We open to the first teams in early 2027, in the order people joined.\n' +
    '- The first 50 teams get a free automation audit.\n\n' +
    'Want to tell us more? Just reply to this email: which tools you use and how often the task comes up helps us most.\n\n' +
    'Loopwright\n' +
    'https://seuno7699-max.github.io/loopwright/';
}

// Open the web app URL in a browser to check it is running.
function doGet() {
  return reply({ ok: true, service: 'Loopwright waitlist' });
}

function book_() {
  return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function getSheet() {
  const book = book_();
  const sheet = book.getSheetByName(SHEET_NAME) || book.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function clean(value, max) {
  return String(value == null ? '' : value).trim().slice(0, max);
}

// Stops text like "=IMPORTXML(...)" from being run as a spreadsheet formula.
function safe(text) {
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
