import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { emailLink } from './contact'
import { emailEnabled, sendInquiry } from './emailjs.js'

const topics = ['General inquiry', 'Product details', 'Availability', 'Research documentation', 'Other']

function openEmailDraft({ subject, message, from_name, reply_to, phone }) {
  const body = [message.trim(), '', from_name.trim(), reply_to.trim()]
  if (phone.trim()) body.push(phone.trim())
  window.location.href = emailLink(subject, body.join('\r\n'))
}

export default function ContactForm({ children }) {
  const [status, setStatus] = useState('idle')
  const sending = status === 'sending'

  async function submitInquiry(event) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))

    if (!emailEnabled || event.nativeEvent.submitter?.value === 'draft') {
      openEmailDraft(fields)
      return
    }

    setStatus('sending')
    try {
      await sendInquiry(fields)
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  return (
    <form className="inquiry-form" aria-label="Your inquiry" aria-describedby="inquiry-note"
      onSubmit={submitInquiry} onChange={() => setStatus('idle')}>
      <fieldset className="inquiry-fields" disabled={sending}>
        <label>
          Full name
          <input id="inquiry-name" name="from_name" autoComplete="name" placeholder="Your full name" required maxLength={100} pattern=".*\S.*" />
        </label>
        <label>
          Email address
          <input name="reply_to" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} />
        </label>
        <label>
          Phone number <span>(optional)</span>
          <input name="phone" type="tel" autoComplete="tel" placeholder="+63 9XX XXX XXXX" maxLength={30} />
        </label>
        <label>
          Inquiry type
          <span className="inquiry-select">
            <select name="subject" defaultValue="" required>
              <option value="" disabled>Select a topic</option>
              {topics.map(topic => <option key={topic}>{topic}</option>)}
            </select>
            <ChevronDown size={17} aria-hidden="true" />
          </span>
        </label>
        <label className="inquiry-body">
          Message
          <textarea name="message" rows={4} required maxLength={2000}
            placeholder="How can we help?"
            onChange={event => event.target.setCustomValidity(event.target.value.trim() ? '' : 'Please enter a message.')} />
        </label>
      </fieldset>
      <div className="inquiry-actions">
        <button type="submit" className="action-link" disabled={sending}>{children}</button>
        <p id="inquiry-note" role="status" data-status={status}>
          {status === 'idle' && (emailEnabled ? 'We’ll reply by email.' : 'Review and send the draft in your email app.')}
          {sending && 'Sending your message…'}
          {status === 'sent' && <><Check size={17} aria-hidden="true" /> Message sent. We’ll reply by email.</>}
          {status === 'error' && (
            <>
              We couldn’t confirm delivery.{' '}
              <button type="submit" value="draft">Open in your email app</button>
            </>
          )}
        </p>
      </div>
    </form>
  )
}
