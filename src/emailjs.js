// Public browser identifiers for builds without .env.local. Never put a private key here.
const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim() || 'service_ouoktdr'
const configuredTemplateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim()
// Older deployments may still point directly at the client's auto-reply.
const supportTemplateId = !configuredTemplateId || configuredTemplateId === 'template_25soano'
  ? 'template_69r18c4'
  : configuredTemplateId
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim() || '0f3eauhfjuzuNDHfE'

// EmailJS sends the linked client auto-reply from the support template.
export async function sendInquiry({ from_name, reply_to, phone, subject, message }) {
  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: supportTemplateId,
      user_id: publicKey,
      template_params: {
        from_name: from_name.trim(),
        reply_to: reply_to.trim(),
        phone: phone.trim(),
        subject,
        message: message.trim(),
      },
    }),
    signal: AbortSignal.timeout?.(20000),
  })

  if (!response.ok) throw new Error('EmailJS did not accept the inquiry')
}
