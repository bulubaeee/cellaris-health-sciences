# Cellaris support email

The homepage and Contacts page share one form. **Send message** submits the inquiry directly to EmailJS in one click. The form clears only after EmailJS accepts the submission. If the request fails, the visitor can retry with the same message.

## Set up the templates

Connect `cellarishealth@gmail.com` in the [EmailJS dashboard](https://dashboard.emailjs.com/). Create two templates and paste each HTML file into the corresponding template's HTML editor. Use your connected sender as the default **From Email** for both.

| Setting | Support team | Client auto-reply |
| --- | --- | --- |
| Template ID | `template_69r18c4` | `template_25soano` |
| HTML | [support-notification.html](support-notification.html) | [client-auto-reply.html](client-auto-reply.html) |
| Subject | New Cellaris inquiry — {{subject}} | We received your message — Cellaris Health Sciences |
| To Email | `cellarishealth@gmail.com` | `{{reply_to}}` |
| Reply-To | `{{reply_to}}` | `cellarishealth@gmail.com` |
| From Name | Cellaris Website | Cellaris Health Sciences |

Open `template_69r18c4`, select **Auto-Reply**, choose `template_25soano`, and save. The site submits the team template once. EmailJS sends the linked confirmation. Each successful pair uses two email requests.

## Deployment

[The EmailJS client](../src/emailjs.js) includes Cellaris’s public service ID, team template ID, and public key. A fresh build uses those defaults even without a local environment file. Keep private keys out of browser code.

To change the settings, supply the three values listed in [.env.example](../.env.example) in `.env.local` or in the Vercel project settings. Set `VITE_EMAILJS_TEMPLATE_ID` to the support template ID. If it still contains the original client auto-reply ID, the form uses the support template above. Restart the dev server or redeploy for changes to take effect.

To check delivery, use an email address you control. Confirm that the team receives the inquiry, the client receives one confirmation, and replies in each direction reach the correct inbox.

The form supplies `from_name`, `reply_to`, `phone`, `subject` (inquiry type), and `message`. Only the team receives the message text and optional phone number. The client receives a greeting and confirmation.

## Trace a missing email

In **Email History**, look for two records near the submission time. Check **Template ID** and **Error Description** on each.

- If only `template_69r18c4` succeeded, open that template’s **Auto-Reply** tab. Select `template_25soano` as the linked template, save, then check a new submission.
- If only `template_25soano` appears, verify the website is calling the support template. Check `user_referrer` to distinguish a local test from a deployed site.
- If both records appear, check the failed record’s error. If neither reports an error, verify each **To Email** field against the table above and check Spam in the receiving inbox.

[EmailJS auto-reply setup](https://www.emailjs.com/docs/tutorial/prepare-auto-reply-template/) · [EmailJS request usage](https://www.emailjs.com/docs/user-guide/auto-reply/)
