import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, Mail, X } from 'lucide-react'
import {
  emailLink, facebookPage, supportEmail, telegramLink, telegramName, viberLink, viberNumber,
  whatsappLink, whatsappNumber,
} from './contact'

const OpenContact = createContext(null)

export function ContactButton({ message = '', onClick, ...props }) {
  const open = useContext(OpenContact)
  return (
    <button type="button" aria-haspopup="dialog" {...props} onClick={() => {
      onClick?.()
      open(message)
    }} />
  )
}

function ViberIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path strokeWidth="1.8" d="M7 18.8C3.6 18 2.5 15.9 2.5 10.6 2.5 4 5 2 12 2s9.5 2 9.5 8.6c0 6.5-2.4 8.7-9.5 8.7h-1.7L7 22.5Z" />
      <path strokeWidth="1.3" d="M12.3 5.4a5.5 5.5 0 0 1 5.5 5.5m-5.4-3.2a3 3 0 0 1 3.1 3.1" />
      <path fill="currentColor" stroke="none" d="M8.7 5.9c.5 0 2.2 2.2 2.2 2.8 0 .5-.9 1-.9 1.5 0 .9 2.1 3 3 3 .5 0 1-1 1.5-1 .6 0 2.9 1.8 2.9 2.3 0 .7-1.5 2-2.6 2-3.1 0-8.2-5.4-8.2-8.2 0-1.1 1.3-2.4 2.1-2.4Z" />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22 12A10 10 0 1 0 10.4 21.88v-7.03H7.86V12h2.54V9.8c0-2.5 1.49-3.9 3.78-3.9 1.1 0 2.25.2 2.25.2v2.5h-1.27c-1.25 0-1.6.76-1.6 1.55V12h2.77l-.44 2.85h-2.33v7.03A10 10 0 0 0 22 12Z" />
    </svg>
  )
}

function TelegramIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.8 3.8c.2-1.1-.6-1.6-1.5-1.2L2 9.7c-1.1.4-1.1 1.1-.2 1.4l4.7 1.5L17.4 5.9c.5-.3.8-.1.4.3l-8.9 8-.4 5.1c.6 0 .8-.2 1.1-.5l2.4-2.3 5 3.7c1 .7 1.6.3 1.9-.8Z" />
    </svg>
  )
}

function WhatsAppIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M4 17a9.5 9.5 0 1 1 3.4 3.3L2.5 21.6Z" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinejoin="round" />
      <path d="M8.2 6.8c-.5 0-1.6 1.3-1.4 2.9.3 2.4 3.8 6.6 7.7 7.4 1.2.2 2.9-.5 3.1-2.1.1-.5 0-.6-.3-.8l-2.4-1.1c-.3-.1-.5-.1-.7.2l-1 1.2a8 8 0 0 1-3.8-3.4l.9-1.1c.2-.3.2-.5.1-.8l-.9-2.1c-.2-.4-.7-.3-1.3-.3Z" />
    </svg>
  )
}

function socialChannels(message) {
  return [
    { name: 'Viber', label: 'Message on Viber', Icon: ViberIcon, href: viberLink, detail: viberNumber },
    { name: 'Facebook', label: 'Visit Facebook page', Icon: FacebookIcon, href: facebookPage, detail: 'Cellaris Health Sciences' },
    { name: 'Telegram', label: 'Message on Telegram', Icon: TelegramIcon, href: telegramLink, detail: telegramName },
    { name: 'WhatsApp', label: 'Message on WhatsApp', Icon: WhatsAppIcon, href: whatsappLink(message), detail: '+' + whatsappNumber },
  ].filter(method => method.href)
}

function contactMethods(message) {
  return [
    { name: 'Email', Icon: Mail, href: emailLink('Product inquiry', message), detail: supportEmail },
    ...socialChannels(message),
  ]
}

function ChannelLink({ href, label, children }) {
  const external = href.startsWith('https://')
  return (
    <a href={href} aria-label={label} title={label} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
      {children}
    </a>
  )
}

export function ContactChannels() {
  return (
    <div className="contact-channels" role="group" aria-label="Contact options">
      <a className="contact-email" href={emailLink()}>
        <Mail size={20} strokeWidth={1.7} aria-hidden="true" />{supportEmail}
      </a>
      <div className="contact-socials">
        {socialChannels().map(({ name, label, Icon, href }) => (
          <ChannelLink key={name} href={href} label={label}><Icon /></ChannelLink>
        ))}
      </div>
    </div>
  )
}

export function FooterContacts() {
  return (
    <ul className="footer-contacts" aria-labelledby="footer-contacts">
      {contactMethods().map(({ name, Icon, href, detail }) => (
        <li key={name}>
          <ChannelLink href={href}>
            <span className="footer-channel-name"><Icon aria-hidden="true" />{name}</span>
            <span className="footer-channel-detail">{detail}</span>
          </ChannelLink>
        </li>
      ))}
    </ul>
  )
}

export function ContactLinks({ message }) {
  return (
    <div className="contact-options">
      {contactMethods(message).map(({ name, href, Icon, detail }) => (
        <ChannelLink key={name} href={href}>
          <Icon size={18} strokeWidth={1.7} aria-hidden="true" />
          <span>{name} <span>{detail}</span></span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </ChannelLink>
      ))}
    </div>
  )
}

function InquiryDraft({ message }) {
  const [status, setStatus] = useState('')
  const draft = useRef(null)

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message)
      setStatus('Copied')
    } catch {
      window.getSelection()?.selectAllChildren(draft.current)
      setStatus('Copy the selected text manually')
    }
  }

  return (
    <div className="contact-draft">
      <p ref={draft}>{message}</p>
      <button type="button" onClick={copyMessage} aria-live="polite">
        {status === 'Copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {status || 'Copy message'}
      </button>
    </div>
  )
}

export function ContactProvider({ children }) {
  // A blank draft is a general inquiry. Null means the dialog is closed.
  const [message, setMessage] = useState(null)
  const dialog = useRef(null)

  useLayoutEffect(() => {
    if (message !== null) dialog.current.showModal()
  }, [message])

  return (
    <OpenContact.Provider value={setMessage}>
      {children}
      <dialog ref={dialog} className="contact-dialog" aria-labelledby="contact-title"
        onClose={() => setMessage(null)}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current.close()
        }}>
        <div className="contact-panel">
          <button type="button" aria-label="Close contact options" className="label-close" onClick={() => dialog.current.close()}>
            <X size={19} aria-hidden="true" />
          </button>
          <p className="label-brand"><img src="/cellaris-light.svg" width="16" height="30" alt="" /> Cellaris</p>
          <h2 id="contact-title">Get in <em>touch</em></h2>
          {message && <InquiryDraft message={message} />}
          <ContactLinks message={message} />
        </div>
      </dialog>
    </OpenContact.Provider>
  )
}
