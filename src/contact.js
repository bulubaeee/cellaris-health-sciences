export const supportEmail = 'cellarishealth@gmail.com'

export function emailLink(subject, message) {
  const inbox = 'mailto:' + supportEmail
  if (!message) return inbox
  return inbox + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message)
}

export const viberNumber = '+63 955 913 2359'
export const viberLink = 'viber://chat?number=' + encodeURIComponent(viberNumber.replace(/\s/g, ''))
export const facebookPage = 'https://www.facebook.com/cellarishealthsciences'

// Leave each messaging channel unlinked until its own destination is configured.
const telegramHandle = (import.meta.env.VITE_CELLARIS_TELEGRAM || '').trim().replace(/^@/, '')
export const telegramLink = /^[a-zA-Z0-9_]+$/.test(telegramHandle) ? 'https://t.me/' + telegramHandle : ''
export const telegramName = telegramLink && '@' + telegramHandle

export const whatsappNumber = (import.meta.env.VITE_CELLARIS_WHATSAPP || '').replace(/\D/g, '')
export function whatsappLink(message) {
  const draft = message ? '?text=' + encodeURIComponent(message) : ''
  return whatsappNumber && 'https://wa.me/' + whatsappNumber + draft
}
