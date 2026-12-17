const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim()
const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim()
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim()

export const emailEnabled = Boolean(serviceId && templateId && publicKey)

// EmailJS sends the linked client auto-reply from the support template.
export async function sendInquiry({ from_name, reply_to, phone, subject, message }) {
  if (!emailEnabled) throw new Error('EmailJS is not configured')

  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      template_params: {
        from_name: from_name.trim(),
        reply_to: reply_to.trim(),
        phone: phone.trim(),
        subject,
        message: message.trim(),
      },
    }),
    signal: AbortSignal.timeout(20000),
  })

  if (!response.ok) throw new Error('EmailJS did not accept the inquiry')
}
