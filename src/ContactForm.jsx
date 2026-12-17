import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUp, Check, ChevronDown, X } from 'lucide-react'
import { sendInquiry } from './emailjs.js'

const topics = ['General inquiry', 'Product details', 'Availability', 'Research documentation', 'Other']

const returnDelay = 5

function InquirySuccess({ standalone, onDismiss }) {
  const dialog = useRef(null)
  const [seconds, setSeconds] = useState(returnDelay)
  const Arrow = standalone ? ArrowRight : ArrowUp

  function returnHome() {
    dialog.current.close()
    onDismiss()
    window.location.replace(standalone ? '/' : '#home')
  }

  useLayoutEffect(() => {
    const modal = dialog.current
    modal.showModal()
    const timer = window.setInterval(() => setSeconds(value => value - 1), 1000)
    return () => {
      window.clearInterval(timer)
      modal.close()
    }
  }, [])

  useEffect(() => {
    if (seconds === 0) returnHome()
  }, [seconds])

  return (
    <dialog ref={dialog} className="contact-dialog" aria-labelledby="success-title"
      aria-describedby="success-copy success-countdown" onCancel={onDismiss}>
      <div className="entry-panel inquiry-success">
        <button type="button" className="label-close" aria-label="Close and stay on this page" onClick={onDismiss}>
          <X size={19} aria-hidden="true" />
        </button>
        <div className="success-mark" aria-hidden="true">
          <svg viewBox="0 0 64 64" style={{ animationDuration: returnDelay + 's' }}>
            <circle cx="32" cy="32" r="31" pathLength="1" />
          </svg>
          <Check size={30} strokeWidth={1.8} />
        </div>
        <h2 id="success-title">Message <em>sent.</em></h2>
        <p id="success-copy">Thanks for contacting Cellaris. Our team will reply by email.</p>
        <button type="button" className="action-link" onClick={returnHome}>
          {standalone ? 'Back to home' : 'Back to top'} <Arrow size={18} aria-hidden="true" />
        </button>
        <p id="success-countdown" role="timer">
          Returning {standalone ? 'home' : 'to the top'} in {seconds} {seconds === 1 ? 'second' : 'seconds'}
        </p>
      </div>
    </dialog>
  )
}

export default function ContactForm({ children, standalone }) {
  const [status, setStatus] = useState('idle')
  const sending = status === 'sending'

  async function submitInquiry(event) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))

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
    <form className="inquiry-form" aria-label="Your inquiry"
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
        <button type="submit" className="action-link" disabled={sending}>
          {sending ? 'Sending…' : children}
        </button>
        <p id="inquiry-note" role="status" data-status={status} className="empty:sr-only">
          {status === 'error' && 'We couldn’t confirm delivery. Please try again.'}
        </p>
      </div>
      {status === 'sent' && <InquirySuccess standalone={standalone} onDismiss={() => setStatus('idle')} />}
    </form>
  )
}
