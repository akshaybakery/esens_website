# WhatsApp enquiries and Meta ads: setup

This file stays in the repository and is not published on esens.in.

## What the website does now

- **Department pages** (`/services/...`): each has an **Ask on WhatsApp** button. It opens a chat with +91 62357 69975, with a message already filled in, for example "Hello Esens Hospital, I'd like details about Orthopaedic consultation (doctor, days and timings)." Casualty has no WhatsApp button, because emergencies must call or come in.
- **Department pages** now also send Google Analytics events (`call_click`, `whatsapp_click`), so GA4 shows which pages lead to enquiries.
- **Homepage** has the Meta Pixel. It stays switched off until a Pixel ID is pasted in (step 2). Once on, it sends Meta only these events:
  - `PageView`
  - `Contact`, when someone taps call or WhatsApp
  - `Lead`, when someone sends a form

  It never sends the department, symptom, name or number. The pixel is deliberately not placed on the department pages.
- The **privacy notice** on the site now explains the pixel.

## 1. WhatsApp Business app on 62357 69975 (free, do this first)

Open WhatsApp Business, then go to Settings → Business tools.

- **Greeting message** (sent to new chats). Example:
  "Thank you for contacting Esens Hospital, Mathamangalam. Reception will reply shortly (8 am to 8 pm). For emergencies, come straight to 24×7 Casualty or call 62357 69975."
- **Away message**: turn it on outside reception hours, with the same emergency line.
- **Quick replies**: make one per department with the doctor, days and timings, so reception can paste it in two taps. For example:
  - `/ortho` → Dr Gerard Savio, Mon and Fri, 6:00 to 7:30 pm
  - `/paed` → paediatrics timings
  - `/neuro` → Dr Shaheer V K, first Sunday of the month
  - `/physio` → physiotherapy, daily 10 am to 5 pm

  Update a quick reply whenever a doctor's timing changes.
- **Labels**: New enquiry, Booked, Visited, Follow-up. Reception labels every chat. That gives you a count of WhatsApp enquiries each month.

## 2. Create the Meta Pixel and switch it on

1. In business.facebook.com, open **Events Manager**. Choose **Connect data → Web**, name it "Esens website" and pick the manual setup. Copy the **Pixel ID** (a long number).
2. On GitHub, edit `index.html`. Find `var PIXEL_ID="";` (near the top) and put the number inside the quotes. Commit. The site redeploys automatically.
3. In Business settings, go to **Brand safety → Domains** and verify `esens.in`. Meta gives you a TXT record. Add it at GoDaddy and leave the existing records unchanged.
4. In Events Manager, open the pixel and go to **Settings**. Check whether Meta has classified the site as **Health and wellness**. A hospital site very likely will be. That limits what Meta lets you do with website audiences. Do not try to work around it by renaming events.

## 3. Ads (Meta Ads Manager)

**Campaign A: Click-to-WhatsApp, local (the main one)**

- Objective: **Engagement**. Conversion location: **Messaging apps → WhatsApp** (62357 69975).
- Location: Mathamangalam, with a radius of about 15 km. Ages 25 to 65.
- Make one ad per department or service. Show the real doctor, the OPD days and the hospital, and write the ads in Malayalam and English. Set the ad's pre-filled message to match the department.
- Start with ₹300 to ₹500 a day for 2 weeks. Keep the ads with the most conversations and stop the rest.

**Campaign B: Retargeting**

Run this only if Meta allows it after step 2.4.

- Audience: website visitors in the last 30 days, plus people who engaged with the Esens Instagram or Facebook page, plus people who messaged on WhatsApp.
- Keep the ads general: "24×7 Casualty, lab, X-ray and specialists at Mathamangalam".
- If Meta blocks website audiences, use the Instagram and Facebook engagement audiences only.

**Ad copy rules (Meta policy and plain good sense)**

- Do not write anything that implies you know the viewer's condition. "Do you have knee pain?" and "Struggling with diabetes?" get rejected, and they feel invasive.
- Write about the service instead: "Orthopaedic OPD at Esens every Monday and Friday evening."
- Never promise cures or results.

## 4. Rules for WhatsApp chats

- People who message first can be answered freely.
- Send offers, health camps or updates only to people who agreed. The website forms already ask for consent.
- If someone replies STOP, remove them from all broadcast lists that day.
- Never send reports or patient details to a number without confirming who you are talking to.

## 5. Measuring results

Check these every month:

- **GA4**: `whatsapp_click` and `call_click` per page.
- **Meta Ads Manager**: conversations started, and cost per conversation.
- **WhatsApp labels**: how many "New enquiry" chats became "Booked" or "Visited".
- **Reception**: ask every new patient how they heard about Esens.
