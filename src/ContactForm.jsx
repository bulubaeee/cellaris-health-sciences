import { useRef, useState } from 'react'
import { ChevronDown, Pencil, X } from 'lucide-react'
import { InquiryDraft } from './ContactOptions.jsx'

const topics = ['General inquiry', 'Product details', 'Availability', 'Research documentation', 'Other']

export default function ContactForm({ children }) {
  const dialog = useRef(null)
  const [draft, setDraft] = useState(null)

  // Preview only. Keep the named fields on the form for a future EmailJS integration.
  function preview(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setDraft(Object.fromEntries(fields))
    dialog.current.showModal()
  }

  return (
    <>
      <form className="inquiry-form" aria-label="Your inquiry" aria-describedby="preview-note" onSubmit={preview}>
        <div className="inquiry-fields">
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
        </div>
        <div className="inquiry-actions">
          <button type="submit" className="action-link">{children}</button>
          <p id="preview-note">No email will be sent.</p>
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
