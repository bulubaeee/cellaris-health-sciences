import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Activity, ArrowRight, ArrowUpRight, BookOpen, Droplet, Egg,
  FlaskConical, Leaf, Menu, Microscope, MoonStar, Plus, ScanLine, Search, Waypoints, X,
} from 'lucide-react'

import { ContactChannels, ContactLinks, ContactProvider, FooterContacts } from './ContactOptions.jsx'
import ContactForm from './ContactForm.jsx'
import { emailEnabled } from './emailjs.js'
import Collection, { catalogFeatures, categoryLinks } from './Collection.jsx'

const habits = [
  { name: 'Sleep', icon: MoonStar, text: 'Aim for 7+ hours. Keep a regular bedtime and wake time, even on weekends.' },
  { name: 'Protein', icon: Egg, text: 'Include a protein source at each meal, like eggs, fish, beans, or yogurt.' },
  { name: 'Hydration', icon: Droplet, text: 'Sip water through the day instead of waiting until you feel thirsty.' },
  { name: 'Movement', icon: Activity, text: 'Work toward 150 minutes of moderate activity a week. A daily walk counts.' },
]

const facts = [
  { title: 'What they are', icon: Waypoints, text: 'Peptides are short chains of amino acids, the building blocks of proteins.' },
  { title: 'In the body', icon: Activity, text: 'Your body makes peptides naturally. Insulin is a peptide hormone.' },
  { title: 'Areas of study', icon: Microscope, text: 'Peptide research spans metabolism, skin health, tissue repair, and gut health.' },
  { title: 'How they differ', icon: FlaskConical, text: 'Each works differently. Some are FDA‑approved medicines. Others are still under study.' },
]

const homeSections = [
  ['collection', 'Collection'],
  ['learn', 'Education'],
  ['about', 'About'],
  ['standards', 'Our standards'],
]

const pages = [
  { path: '/faq', label: 'FAQ', content: <FAQ /> },
  { path: '/contacts', label: 'Contacts', content: <Contact standalone /> },
]

// Page links use native navigation. The homepage keeps its existing hash links.
const page = pages.find(item => item.path === window.location.pathname.replace(/\/+$/, ''))

function ActionLabel({ children }) {
  return (
    <span className="action-label">
      {children}
      <ArrowRight size="1.25em" aria-hidden="true" />
    </span>
  )
}

function ActionLink({ children, secondary = false, className = '', ...props }) {
  const variant = secondary ? 'action-link action-link-secondary' : 'action-link'
  return (
    <a className={[variant, className].filter(Boolean).join(' ')} {...props}>
      <ActionLabel>{children}</ActionLabel>
    </a>
  )
}

function Brand({ onClick }) {
  return (
    <a className="brand" onClick={onClick} href="/#home" aria-label="Cellaris Health Sciences home">
      <img src="/cellaris-light.svg" width="26" height="48" alt="" />
      <span>Cellaris<small>Health Sciences</small></span>
    </a>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(null)
  const toggle = useRef(null)

  useEffect(() => {
    if (page) return
    const sections = [...homeSections.map(([id]) => document.getElementById(id)), document.getElementById('contact')]

    function updateNavigation() {
      // Track the section in the upper third, including short sections at the end.
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
      const section = atEnd ? sections.at(-1) : sections.findLast(
        element => element.getBoundingClientRect().top <= window.innerHeight / 3
      )
      setCurrent(section?.id ?? null)
    }

    const resize = new ResizeObserver(updateNavigation)
    for (const section of sections) resize.observe(section)
    window.addEventListener('scroll', updateNavigation, { passive: true })
    window.addEventListener('resize', updateNavigation)
    updateNavigation()
    return () => {
      resize.disconnect()
      window.removeEventListener('scroll', updateNavigation)
      window.removeEventListener('resize', updateNavigation)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    const desktop = window.matchMedia('(width > 55rem)')
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      document.removeEventListener('keydown', closeOnEscape)
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [open])

  function closeMenu() {
    setOpen(false)
  }

  return (
    <header className="site-header" onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) closeMenu()
    }}>
      {open && <div className="menu-backdrop" aria-hidden="true" onClick={closeMenu} />}
      <div className="wrap header-inner">
        <Brand onClick={closeMenu} />
        <div className="header-tools">
          <a href="/#product-search" className="search-shortcut" aria-label="Search products" onClick={closeMenu}>
            <Search strokeWidth={1.6} size={21} aria-hidden="true" />
          </a>
          <ActionLink className="contact-link" href={page ? '/contacts#inquiry-name' : '#contact'} onClick={closeMenu}
            aria-current={current === 'contact' ? 'location' : undefined}>
            Get in touch
          </ActionLink>
          <button type="button" ref={toggle} className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open} aria-controls="navigation" onClick={() => setOpen(!open)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        <nav id="navigation" className={open ? 'navigation open' : 'navigation'} aria-label="Main navigation">
          {homeSections.map(([id, label]) => (
            <a key={id} href={'/#' + id} onClick={closeMenu} aria-current={current === id ? 'location' : undefined}>
              {label}<ArrowUpRight size={17} aria-hidden="true" />
            </a>
          ))}
          {pages.map(({ path, label }) => (
            <a key={path} href={path} onClick={closeMenu} aria-current={page?.path === path ? 'page' : undefined}>
              {label}<ArrowUpRight size={17} aria-hidden="true" />
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}

function Ribbon() {
  return (
    <svg className="ribbon" viewBox="0 0 940 180" preserveAspectRatio="none" fill="none" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} stroke="currentColor" strokeWidth=".7"
          d={`M-10 ${15 + 7 * i} C235 ${230 - i * 7}, 389 ${230 + 4 * i}, 650 ${98 + 4 * i} S938 ${75 - 5 * i}, 970 113`} />
      ))}
    </svg>
  )
}

function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <figure className="hero-art">
        <img src="/media/cellaris-collection.webp"
          srcSet="/media/cellaris-collection-small.webp 864w, /media/cellaris-collection.webp 1536w"
          sizes="(max-width: 47.99rem) 120vw, 66vw" width="1536" height="1024" fetchPriority="high"
          alt="Cellaris packaging concept with a gold-capped vial and ivory carton." />
      </figure>
      <Ribbon />
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <a className="eyebrow research-link" href="#research-disclaimer">For research use only</a>
          <h1 id="hero-title">The Science of <em>Better Living.</em></h1>
          <p>Explore the Cellaris collection of research peptides and the science behind them.</p>
          <div className="hero-actions">
            <ActionLink href="#collection">Explore collection</ActionLink>
            <ActionLink href="#learn" secondary>Read the guides</ActionLink>
          </div>
        </div>
      </div>
    </section>
  )
}

function HabitsGuide() {
  return (
    <>
      <h3><span>Four everyday habits for <em>better living</em></span></h3>
      <ul className="habit-grid">
        {habits.map(({ name, icon: Icon, text }) => (
          <li className="habit" key={name}>
            <h4>
              <span className="habit-icon"><Icon size={24} strokeWidth={1.65} aria-hidden="true" /></span>
              {name}
            </h4>
            <p>{text}</p>
          </li>
        ))}
      </ul>
      <p className="note">Educational purposes only. Not medical advice. Talk to a qualified healthcare provider about your individual needs.</p>
    </>
  )
}

function PeptideGuide() {
  return (
    <>
      <div className="peptide-guide">
        <div className="myth">
          <Ribbon />
          <h3 className="eyebrow">The myth</h3>
          <p>“Peptides are only about <em>weight loss.</em>”</p>
        </div>
        <div className="facts">
          <h3 className="eyebrow">The facts</h3>
          <ul>
            {facts.map(({ title, icon: Icon, text }) => (
              <li key={title}>
                <h4><Icon size={22} strokeWidth={1.55} aria-hidden="true" />{title}</h4>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="note">Educational purposes only. Not medical advice. Talk to a qualified healthcare provider about your individual needs before starting any therapy.</p>
    </>
  )
}

const guides = [
  { id: 'habits', title: 'Everyday habits', icon: Leaf, content: HabitsGuide },
  { id: 'peptides', title: 'Peptide facts', icon: Microscope, content: PeptideGuide },
]

function Education() {
  const [selected, setSelected] = useState(0)
  const tabs = useRef([])

  function navigate(event, index) {
    let next
    switch (event.key) {
      case 'ArrowRight': next = (index + 1) % guides.length; break
      case 'ArrowLeft': next = (index - 1 + guides.length) % guides.length; break
      case 'Home': next = 0; break
      case 'End': next = guides.length - 1; break
      default: return
    }
    event.preventDefault()
    setSelected(next)
    tabs.current[next]?.focus()
  }

  return (
    <section id="learn" className="education section-space" aria-labelledby="education-title">
      <Ribbon />
      <div className="wrap">
        <header className="education-nav">
          <span className="eyebrow">Education</span>
          <h2 id="education-title">Cellaris <em>guides</em></h2>
          <div className="guide-tabs" role="tablist" aria-label="Educational guides">
            {guides.map(({ id, title, icon: Icon }, index) => (
              <button type="button" key={id} id={'tab-' + id} role="tab" aria-selected={selected === index}
                aria-controls={'guide-' + id} tabIndex={selected === index ? 0 : -1}
                ref={(element) => { tabs.current[index] = element }}
                onKeyDown={(event) => navigate(event, index)} onClick={() => setSelected(index)}>
                <Icon aria-hidden="true" size={18} strokeWidth={1.7} /><span>{title}</span>
              </button>
            ))}
          </div>
        </header>
        {guides.map(({ id, content: Content }, index) => (
          <article key={id} role="tabpanel" id={'guide-' + id} aria-labelledby={'tab-' + id}
            tabIndex={0} hidden={selected !== index} className="guide-panel">
            <Content />
          </article>
        ))}
      </div>
    </section>
  )
}

function About() {
  return (
    <section id="about" className="wrap about section-space" aria-labelledby="about-title">
      <img src="/media/cellaris-glass.webp" loading="lazy" alt="" width="1260" height="840" />
      <div>
        <span className="eyebrow">About Cellaris</span>
        <h2 id="about-title">Cellaris <em>Health Sciences</em></h2>
        <p>We bring research peptide labels, vial sizes, and educational guides together in one place.</p>
        <p>Looking for a specific item? We can help you find the right listing or clarify a detail on the label.</p>
        <a className="about-inquiry" href="#contact">
          Ask a question <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}

function Standards() {
  return (
    <section id="standards" className="wrap standards" aria-labelledby="standards-title">
      <h2 id="standards-title"><span>Our <em>standards</em></span></h2>
      <div className="standards-list">
        <article>
          <BookOpen size={23} strokeWidth={1.5} aria-hidden="true" />
          <h3>Label previews</h3>
          <p>Open a product photo for a closer look at the label.</p>
        </article>
        <article>
          <FlaskConical size={23} strokeWidth={1.5} aria-hidden="true" />
          <h3>Amount per vial</h3>
          <p>See the amount in milligrams for each available vial size.</p>
        </article>
        <article>
          <ScanLine size={23} strokeWidth={1.5} aria-hidden="true" />
          <h3>Catalog codes</h3>
          <p>Each product has a unique code you can use in an inquiry.</p>
        </article>
      </div>
    </section>
  )
}

function BrandWaves() {
  return (
    <svg className="brand-waves" viewBox="0 0 540 210" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <g stroke="#7cdac8" strokeWidth=".65" opacity=".3">
        {Array.from({ length: 30 }, (_, i) => (
          <path key={i} d={`M-20 ${188 - 2.9*i} C120 ${166 + 2.1*i} 180 ${62 + 2.7*i} 312 ${122 + 2*i} S460 ${245 - 2.5*i} 568 ${85 + .6*i}`} />
        ))}
      </g>
      <g stroke="currentColor" strokeWidth=".75" opacity=".56">
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} d={`M-15 ${82 + 3.7*i} C115 ${98 + 6*i} 135 ${232 - 4.4*i} 293 ${165 - 2.45*i} S435 ${12 + 1.75*i} 565 ${24 + 4.5*i}`} />
        ))}
      </g>
    </svg>
  )
}

function Contact({ standalone = false }) {
  const Heading = standalone ? 'h1' : 'h2'
  return (
    <section id="contact" className={standalone ? 'contact-section contact-page' : 'contact-section'}
      aria-labelledby="contact-heading" tabIndex={-1}>
      <BrandWaves />
      <div className="wrap contact-inner">
        <div className="contact-intro">
          <span className="eyebrow">Contact Cellaris</span>
          <Heading id="contact-heading">Get in <em>touch</em></Heading>
          {standalone ? (
            <>
              <p>{emailEnabled
                ? 'Send our support team a message using the form, or reach us directly through one of the channels below.'
                : 'Choose a channel below to reach us directly. You can also draft a message in the form and copy it into your chat.'}</p>
              <ContactLinks />
            </>
          ) : (
            <>
              <p>Ask about labels, vial sizes, or availability. Include the product name or catalog code if you have it.</p>
              <ContactChannels />
            </>
          )}
        </div>
        <ContactForm>
          <ActionLabel>{emailEnabled ? 'Send message' : 'Preview message'}</ActionLabel>
        </ContactForm>
      </div>
    </section>
  )
}

const questions = [
  {
    question: 'What does “for research use only” mean?',
    answer: <>The products in our collection are for laboratory research and scientific studies only. They are not for human use. Read the <a href="#research-disclaimer">research disclaimer</a> for details.</>,
  },
  {
    question: 'How do I find a specific product?',
    answer: <>Use the <a href="/#product-search">collection search</a> to look up a product by name, catalog code, category or vial size. You can also filter by category{catalogFeatures.availabilityFilter && ' and availability'}.</>,
  },
  {
    question: 'Where can I check the label and vial size?',
    answer: <>Open a product photo in the <a href="/#collection">collection</a> to see the label and product details. If the item has several sizes, select one to see the amount per vial.</>,
  },
  {
    question: 'How can I check pricing and availability?',
    answer: <>For current pricing or availability, <a href="/contacts">contact Cellaris</a> with the product name and vial size.</>,
  },
  {
    question: 'What should I include in an inquiry?',
    answer: 'Include the product name or catalog code, the vial size if you know it, and your question. If you need research documentation, tell us which document you’re looking for.',
  },
  {
    question: 'Does the contact form send my message?',
    answer: emailEnabled
      ? <>Yes. The <a href="/contacts">contact form</a> sends your message to Cellaris support. We’ll reply to the email address you provide.</>
      : <>The form lets you preview and copy your message. To send it, choose a channel on the <a href="/contacts">Contacts page</a> and paste the message into the chat.</>,
  },
]

function FAQ() {
  return (
    <article className="faq-page" aria-labelledby="faq-heading">
      <header className="faq-banner">
        <BrandWaves />
        <div className="wrap">
          <span className="eyebrow">Cellaris support</span>
          <h1 id="faq-heading">Frequently asked <em>questions</em></h1>
        </div>
      </header>
      <div className="wrap faq-list">
        {questions.map(({ question, answer }, index) => (
          <details key={question} name="faq" open={index === 0}>
            <summary>{question}<Plus size={20} strokeWidth={1.6} aria-hidden="true" /></summary>
            <p>{answer}</p>
          </details>
        ))}
        <p className="faq-contact">
          Still have a question?
          <a className="about-inquiry" href="/contacts">Contact Cellaris <ArrowUpRight size={17} aria-hidden="true" /></a>
        </p>
      </div>
    </article>
  )
}

function ResearchCopy() {
  return (
    <>
      <p>All peptides are intended exclusively for laboratory research, scientific studies, and experimental purposes.</p>
      <p>These products are not FDA-approved for human use and are strictly designated for research applications only.</p>
      <p>By purchasing or handling these products, the buyer acknowledges responsibility for their proper handling, storage, and use in accordance with all applicable laws and regulations.</p>
    </>
  )
}

const noticeKey = 'cellaris.research-notice.v1'

function EntryNotice() {
  const dialog = useRef(null)

  useLayoutEffect(() => {
    try {
      if (sessionStorage.getItem(noticeKey) === 'acknowledged') return
    } catch {
      // Show the notice even when the browser blocks session storage.
    }
    const notice = dialog.current
    notice.showModal()
    return () => notice.close()
  }, [])

  function acknowledge() {
    try {
      sessionStorage.setItem(noticeKey, 'acknowledged')
    } catch {
      // The visitor can still enter for this page load.
    }
    dialog.current.close()
  }

  return (
    <dialog className="entry-notice" ref={dialog} closedby="none" aria-labelledby="entry-title"
      aria-describedby="entry-copy" onCancel={event => event.preventDefault()}>
      <div className="entry-panel">
        <Ribbon />
        <img src="/cellaris-light.svg" width="26" height="48" alt="Cellaris Health Sciences" />
        <h2 id="entry-title" tabIndex={-1}>
          <span className="eyebrow">Disclaimer</span>
          <span className="sr-only"> &ndash; </span>
          For research use <em>only</em>
        </h2>
        <div className="entry-copy" id="entry-copy"><ResearchCopy /></div>
        <button type="button" className="action-link" onClick={acknowledge}>
          <ActionLabel>I understand</ActionLabel>
        </button>
      </div>
    </dialog>
  )
}

function ResearchDisclaimer() {
  return (
    <aside id="research-disclaimer" className="wrap research-notice" aria-labelledby="research-title" tabIndex={-1}>
      <h2 id="research-title">DISCLAIMER &ndash; FOR RESEARCH USE ONLY</h2>
      <ResearchCopy />
    </aside>
  )
}

function Footer({ onCategory }) {
  return (
    <footer id="footer">
      <div className="wrap">
        <div className="footer-main">
          <div className="footer-brand">
            <Brand />
            <p className="footer-tagline">The Science of <em>Better Living.</em></p>
            <BrandWaves />
          </div>
          <nav className="footer-column" aria-labelledby="footer-categories">
            <h2 className="footer-heading" id="footer-categories">Categories</h2>
            <ul>
              {categoryLinks.map(({ name, href }) => (
                <li key={href}>
                  <a href={'/' + href} onClick={event => {
                    // A second visit to the same URL doesn't fire hashchange.
                    if (!page && href === window.location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
                      onCategory(name)
                    }
                  }}>
                    {name}
                    <ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="footer-column footer-directory">
            <h2 className="footer-heading" id="footer-contacts">Reach us</h2>
            <span className="footer-heading">Details</span>
            <FooterContacts />
          </div>
        </div>
        <div className="footer-meta">
          <span>&copy; {new Date().getFullYear()} Cellaris Health Sciences</span>
          <a href="#research-disclaimer"><FlaskConical size={15} aria-hidden="true" /> For research use only</a>
          <a className="footer-credit" href="https://francisc-portfolio.netlify.app/" target="_blank" rel="noopener noreferrer">
            <span>Developed by <strong>Francis</strong></span>
          </a>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const collection = useRef(null)

  // On a direct visit the browser can look for the anchor before React mounts it.
  useEffect(() => {
    if (page) document.title = page.label + ' | Cellaris Health Sciences'
    function followCategory(initial) {
      const link = categoryLinks.find(item => item.href === window.location.hash)
      if (link || window.location.hash === '#collection') {
        collection.current?.browseCategory(link?.name, initial)
      }
    }
    const onHashChange = () => followCategory(false)
    window.addEventListener('hashchange', onHashChange)
    followCategory(true)
    if (window.location.hash && window.scrollY === 0) {
      const target = document.getElementById(window.location.hash.slice(1))
      target?.scrollIntoView({ behavior: 'instant' })
      if (target instanceof HTMLInputElement) target.focus({ preventScroll: true })
    }
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return (
    <ContactProvider>
      <div id="home">
        <EntryNotice />
        <a className="skip-link" href="#content">Skip to content</a>
        <Header />
        <main id="content">
          {page?.content ?? (
            <>
              <Hero />
              <Collection ref={collection} />
              <Education />
              <About />
              <Standards />
              <Contact />
            </>
          )}
          <ResearchDisclaimer />
        </main>
        <Footer onCategory={name => collection.current.browseCategory(name)} />
      </div>
    </ContactProvider>
  )
}
