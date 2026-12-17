# Cellaris support email

The homepage and Contacts page share one form. With all three EmailJS values set, **Send message** submits the inquiry directly. Otherwise, **Open email app** prepares a draft for the visitor to send. If EmailJS fails, the form retains the message and offers the same fallback.

## Set up the templates

Connect `cellarishealth@gmail.com` in the [EmailJS dashboard](https://dashboard.emailjs.com/). Create two templates and paste each HTML file into the corresponding template's HTML editor. Use your connected sender as the default **From Email** for both.

| Setting | Support team | Client auto-reply |
| --- | --- | --- |
| HTML | [support-notification.html](support-notification.html) | [client-auto-reply.html](client-auto-reply.html) |
| Subject | New Cellaris inquiry — {{subject}} | We received your message — Cellaris Health Sciences |
| To Email | `cellarishealth@gmail.com` | `{{reply_to}}` |
| Reply-To | `{{reply_to}}` | `cellarishealth@gmail.com` |
| From Name | Cellaris Website | Cellaris Health Sciences |

Open the support team's template, select **Auto-Reply**, choose the client template, and save. The site submits the team template once. EmailJS sends the linked confirmation. Each successful pair uses two email requests.

## Enable sending

1. Copy [.env.example](../.env.example) to `.env.local` in the project root. Fill in the service ID, **team template ID**, and public key. Keep private keys out of browser code.
2. Restart the dev server. For production, set the same three environment variables in Vercel and redeploy.
3. Try **Send message** using an email address you control. Check that the team receives the inquiry, the client receives one confirmation, and replies in each direction reach the correct inbox.

The form supplies `from_name`, `reply_to`, `phone`, `subject` (inquiry type), and `message`. Only the team receives the message text and optional phone number. The client receives a greeting and confirmation.

[EmailJS auto-reply setup](https://www.emailjs.com/docs/tutorial/prepare-auto-reply-template/) · [EmailJS request usage](https://www.emailjs.com/docs/user-guide/auto-reply/)
