# Website forms: connect to Google Sheet + email

The appointment, WhatsApp-info and enquiry forms post to a Google Apps Script web app
(`leadWebhook` in `assets/site.js`). Until that is set, each form opens WhatsApp with the
request typed in instead.

1. Signed in to the Esens Google account, create a Google Sheet named **Esens website requests**.
2. In the sheet: **Extensions → Apps Script**. Delete what is there, paste all of `apps-script/Code.gs`, press **Save**.
3. In the function list at the top choose **testSetup**, press **Run**, and allow the permissions
   (Google shows "Google hasn't verified this app": **Advanced → Go to … (unsafe)** — it is your own script).
   A row appears in the sheet and an email reaches care@esens.in. Delete the test row.
4. **Deploy → New deployment → Select type: Web app**. Execute as: **Me**. Who has access: **Anyone**. **Deploy**.
5. Copy the **Web app URL** (ends in `/exec`) and set it as `leadWebhook` in `assets/site.js`, then push.

To change who gets the email, edit `NOTIFY_EMAIL` in the script, then **Deploy → Manage deployments → Edit → Version: New version → Deploy** (the URL stays the same).
