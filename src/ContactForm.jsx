import { useRef, useState } from 'react'
import { ChevronDown, Pencil, X } from 'lucide-react'
import { InquiryDraft } from './ContactOptions.jsx'
import { emailEnabled, sendInquiry } from './emailjs.js'

const topics = ['General inquiry', 'Product details', 'Availability', 'Research documentation', 'Other']
const statusText = {
  idle: emailEnabled ? 'We’ll reply by email.' : 'No email will be sent.',
  sending: 'Sending your message…',
  sent: 'Message sent. Thank you for contacting Cellaris.',
  error: 'We couldn’t confirm delivery. Please try again or contact us directly.',
}

export default function ContactForm({ children }) {
  const dialog = useRef(null)
  const [draft, setDraft] = useState(null)
  const [status, setStatus] = useState('idle')
  const sending = status === 'sending'

  async function submitInquiry(event) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    if (!emailEnabled) {
      setDraft(fields)
      dialog.current.showModal()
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
    <>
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
          <p id="inquiry-note" role="status" data-status={status}>{statusText[status]}</p>
        </div>
      </form>
      <dialog ref={dialog} className="contact-dialog inquiry-preview" aria-labelledby="preview-title"
        onClose={() => setDraft(null)}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current.close()
        }}>
        <div className="contact-panel">
          <button type="button" aria-label="Close preview" className="label-close" onClick={() => dialog.current.close()}>
            <X size={19} aria-hidden="true" />
          </button>
          <h2 id="preview-title">Message <em>preview</em></h2>
          <p>No email has been sent.</p>
          {draft && (
            <>
              <dl>
                <div><dt>From</dt><dd>{draft.from_name}</dd></div>
                <div><dt>Email</dt><dd>{draft.reply_to}</dd></div>
                {draft.phone && <div><dt>Phone</dt><dd>{draft.phone}</dd></div>}
                <div><dt>Topic</dt><dd>{draft.subject}</dd></div>
              </dl>
              <InquiryDraft message={draft.message} />
            </>
          )}
          <button type="button" className="action-link" onClick={() => dialog.current.close()}>
            <Pencil size={16} aria-hidden="true" />Edit message
          </button>
        </div>
      </dialog>
    </>
  )
}
