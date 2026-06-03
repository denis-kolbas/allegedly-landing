import { useState, useRef, useEffect } from 'react'
import { Analytics } from '@vercel/analytics/react'
import './App.css'

const FORMSPREE_URL = 'https://formspree.io/f/xjgzdqpe'

const DESTINATIONS = [
  { emoji: "\u{1F1EA}\u{1F1F8}", name: "Andalusia" },
  { emoji: "\u{1F1EA}\u{1F1F8}", name: "Barcelona" },
  { emoji: "\u{1F1EE}\u{1F1F9}", name: "Rome" },
  { emoji: "\u{1F1EB}\u{1F1F7}", name: "Paris" },
  { emoji: "\u{1F1EC}\u{1F1E7}", name: "London" },
  { emoji: "\u{1F1EF}\u{1F1F5}", name: "Tokyo" },
  { emoji: "\u{1F1EC}\u{1F1F7}", name: "Athens" },
  { emoji: "\u{1F1F5}\u{1F1F9}", name: "Lisbon" },
  { emoji: "\u{1F1FA}\u{1F1F8}", name: "New York" },
]

const FAQS = [
  {
    q: "What is Allegedly?",
    a: "An idea for a deck of 64 true-or-false trivia cards about a specific travel destination. Each card has a surprising statement on the front and the answer (plus context) on the back. We\u2019re figuring out if people actually want this.",
  },
  {
    q: "Does it exist yet?",
    a: "Not yet. We\u2019ve designed the concept and created sample content, but we\u2019re gauging interest before going into production. Your signup helps us decide whether to make it real.",
  },
  {
    q: "Would it be physical cards or digital?",
    a: "That depends on what people want. The signup lets you tell us which format you\u2019d prefer \u2014 it directly shapes what we build first (if we build it).",
  },
  {
    q: "How would the facts be picked?",
    a: 'Every fact would be researched, verified, and selected because it\u2019s genuinely surprising. We aim for the \u201Cno way, really?\u201D reaction. If it doesn\u2019t make someone argue at the dinner table, it doesn\u2019t make the deck.',
  },
  {
    q: "Can you play it solo?",
    a: "Absolutely. It would work great solo as a way to learn about your destination. But it really shines with other people \u2014 reading statements aloud and debating the answers is half the fun.",
  },
]

function FlipCard({ statement, answer, explanation }) {
  const [flipped, setFlipped] = useState(false)
  return (
    <div
      className={`card-stage ${flipped ? 'flipped' : ''}`}
      onClick={() => setFlipped(f => !f)}
      role="button"
      tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFlipped(f => !f) } }}
    >
      <div className="card-flip">
        <div className="card-face card-front">
          <div className="card-stmt">{statement}</div>
          <div className="card-hint">tap to flip</div>
        </div>
        <div className="card-face card-back">
          <div className="card-verdict">{answer}</div>
          <div className="card-expl">{explanation}</div>
        </div>
      </div>
    </div>
  )
}

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className={`faq-item ${open ? 'open' : ''}`}
      onClick={() => setOpen(o => !o)}
      role="button"
      tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(o => !o) } }}
    >
      <div className="faq-q">
        <span>{q}</span>
        <div className="faq-toggle">+</div>
      </div>
      <div className="faq-a">{a}</div>
    </div>
  )
}

function FollowupOverlay({ show, onSubmit, onSkip }) {
  const [fmt, setFmt] = useState(null)
  const [dest, setDest] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!show) return
    const handleEsc = (e) => { if (e.key === 'Escape' && !submitting) onSkip() }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [show, onSkip, submitting])

  if (!show) return null

  const handleDone = async () => {
    setSubmitting(true)
    await onSubmit({ format: fmt, dreamDestination: dest })
    setSubmitting(false)
  }

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !submitting) onSkip()
  }

  return (
    <div className="followup-overlay show" onClick={handleBackdropClick}>
      <div className="followup-card">
        <h2>One more thing.</h2>
        <div className="followup-sub">This helps us decide if and how to make this real.</div>
        <div className="format-group">
          <div className="format-label">Preferred format?</div>
          <div className="format-options">
            {[['print', 'Print', 'Physical cards'], ['digital', 'Digital', 'On your phone'], ['both', 'Both', 'Why not']].map(([val, label, desc]) => (
              <label key={val} className={fmt === val ? 'selected' : ''} onClick={() => setFmt(val)}>
                <input type="radio" name="fmt" value={val} />
                {label}
                <span className="fmt-desc">{desc}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="fu-dest-group">
          <label className="fu-dest-label">Dream destination deck?</label>
          <input
            type="text"
            placeholder="e.g. Tokyo, Lisbon, Iceland..."
            value={dest}
            onChange={e => setDest(e.target.value)}
          />
          <div className="fu-dest-hint">Helps us decide which decks to make first.</div>
        </div>
        <button className="followup-done" onClick={handleDone} disabled={submitting}>
          {submitting ? 'Sending\u2026' : 'Done'}
        </button>
        <button className="followup-skip" onClick={onSkip} disabled={submitting}>Skip for now</button>
      </div>
    </div>
  )
}

export default function App() {
  const [vote, setVote] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [showFollowup, setShowFollowup] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const submittingRef = useRef(false)
  const inputRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible')
      }),
      { threshold: 0.15 }
    )
    document.querySelectorAll('.animate-in').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const submitToFormspree = async (data) => {
    if (submittingRef.current) return false
    submittingRef.current = true
    try {
      const res = await fetch(FORMSPREE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error()
      submittingRef.current = false
      return true
    } catch {
      setError('Something went wrong. Please try again.')
      submittingRef.current = false
      return false
    }
  }

  const handleVote = (v) => {
    setVote(v)
    fetch(FORMSPREE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ type: 'vote', vote: v }),
    }).catch(() => {})
  }

  const handleSubmit = () => {
    if (!email || !inputRef.current?.validity.valid) {
      inputRef.current?.focus()
      return
    }
    setError('')
    setShowFollowup(true)
  }

  const handleFollowupDone = async (extras) => {
    const ok = await submitToFormspree({ type: 'signup', email, vote, ...extras })
    if (ok) {
      setShowFollowup(false)
      setSubmitted(true)
    }
  }

  const handleFollowupSkip = () => {
    setShowFollowup(false)
    setSubmitted(true)
    submitToFormspree({ type: 'signup', email, vote })
  }

  const scrollToHero = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCtaClick = () => {
    if (!vote) handleVote('up')
    scrollToHero()
  }

  return (
    <>
      {/* Hero */}
      <div className="hero">
        <div className="hero-top">
          <div className="logo-tagline">A travel trivia card game,</div>
          <div className="logo">Allegedly</div>
        </div>

        <div className="hero-body">
          <FlipCard
            statement="Tapas were originally invented as a lid for drinks."
            answer="TRUE"
            explanation="Tapa = lid. Bartenders covered wine glasses with bread or ham to keep flies out. The snack came with the lid."
          />

          <div className="hero-copy">
            <div className="value-desc">True-or-false trivia cards about the place you're visiting. 64 cards per destination. No screen required.</div>

            {!vote ? (
              <div className="vote-prompt">
                <div className="vote-label">Would you buy something like this?</div>
                <div className="vote-buttons">
                  <button className="vote-btn vote-up" onClick={() => handleVote('up')}>
                    <span className="vote-icon">{'\u{1F44D}'}</span> I'd buy this
                  </button>
                  <button className="vote-btn vote-down" onClick={() => handleVote('down')}>
                    <span className="vote-icon">{'\u{1F44E}'}</span> Not for me
                  </button>
                </div>
              </div>
            ) : vote === 'down' ? (
              <div className="vote-thanks">
                <p>Fair enough. Thanks for the honesty.</p>
              </div>
            ) : !submitted ? (
              <div className="email-followup">
                <div className="email-followup-label">Want us to let you know if we make it?</div>
                <div className="inline-form">
                  <div className="email-row">
                    <input
                      ref={inputRef}
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') handleSubmit() }}
                    />
                    <button onClick={handleSubmit}>Notify me</button>
                  </div>
                  {error && <div className="form-error">{error}</div>}
                </div>
                <button className="skip-email" onClick={() => setSubmitted(true)}>No thanks, just browsing</button>
              </div>
            ) : (
              <div className="final-thanks">
                <h2>Noted.</h2>
                <p>If enough people want this, we'll make it happen. We'll let you know.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section break */}
      <div className="section-break"></div>

      {/* Backstory */}
      <div className="backstory animate-in">
        <div className="kick">The backstory</div>
        <h2 className="section-h2">We wanted something to do without a screen.</h2>
        <div className="backstory-body">
          <p>Waiting for a flight, standing in line for tickets, sitting at a cafe before the museum opens. We wanted a fun way to learn about the places we visit &mdash; together.</p>
          <p>So we started collecting surprising facts. Things to discuss, debate, guess wrong about. A way to actually discover something about where you are, without staring at a screen.</p>
        </div>
      </div>

      {/* Comparison */}
      <div className="comparison animate-in">
        <div className="kick">Instead of scrolling</div>
        <h2 className="section-h2">You could be learning.</h2>
        <div className="compare-grid">
          <div className="compare-col bad">
            <div className="compare-header">Scrolling</div>
            {['Same content everywhere', 'Drains your battery', 'Forget it in minutes', 'Solo activity'].map(t => (
              <div className="compare-item" key={t}><span className="compare-icon">~</span><span>{t}</span></div>
            ))}
          </div>
          <div className="compare-col good">
            <div className="compare-header">Allegedly</div>
            {['Specific to your destination', 'No battery needed', 'Facts that actually stick', 'Play with anyone'].map(t => (
              <div className="compare-item" key={t}><span className="compare-icon">*</span><span>{t}</span></div>
            ))}
          </div>
        </div>
        <div className="mid-cta">
          <button className="cta-pill" onClick={handleCtaClick}>I'd want this</button>
        </div>
      </div>

      {/* How it works */}
      <div className="how-it-works animate-in">
        <div className="kick">How it would work</div>
        <h2 className="section-h2">Simple as it sounds.</h2>
        {[
          ['1', 'Pick your destination', 'Each deck would cover a specific place. 64 cards on food, history, culture, language, and geography.'],
          ['2', 'Read the statement', 'Every card has a surprising claim. Sounds true? Sounds made up? Make your guess before you flip.'],
          ['3', 'Flip to learn', "The back has the answer plus context. You'd remember these facts when you see the real thing on your trip."],
        ].map(([num, title, desc]) => (
          <div className="step" key={num}>
            <div className="step-num">{num}</div>
            <div className="step-text"><h3>{title}</h3><p>{desc}</p></div>
          </div>
        ))}
        <span className="sticker" style={{ transform: 'rotate(1.5deg)' }}>pretty simple right?</span>
      </div>

      {/* Destinations */}
      <div className="destinations animate-in">
        <div className="kick">Destinations</div>
        <h2 className="section-h2">One deck per destination.</h2>
        <p className="dest-sub">Cities, regions, countries. Wherever you're headed.</p>
        <div className="dest-grid">
          {DESTINATIONS.map((d, i) => (
            <div className="dest-card" key={d.name} style={{ '--i': i }}>
              <div className="dest-emoji">{d.emoji}</div>
              <div className="dest-name">{d.name}</div>
            </div>
          ))}
        </div>
        <p className="dest-more">Tell us which destination you want most when you sign up.</p>
      </div>

      {/* FAQ */}
      <div className="faq animate-in">
        <div className="kick">Questions</div>
        <h2 className="section-h2">Frequently asked.</h2>
        {FAQS.map(f => <FaqItem key={f.q} {...f} />)}
      </div>

      {/* Bottom CTA */}
      <div className="bottom-cta animate-in">
        <div className="bottom-cta-inner">
          <p>Would you actually use this on your next trip?</p>
          <button className="cta-pill cta-pill-lg" onClick={handleCtaClick}>Yeah, I'd buy this</button>
          <div className="bottom-sticker">
            <span className="sticker" style={{ transform: 'rotate(-1.5deg)' }}>for real though</span>
          </div>
        </div>
      </div>

      {/* Followup overlay */}
      <FollowupOverlay
        show={showFollowup}
        onSubmit={handleFollowupDone}
        onSkip={handleFollowupSkip}
      />

      <footer>
        <div className="footer-brand"><b>Allegedly</b></div>
        <div className="footer-personal">a TBDK game</div>
      </footer>
      <Analytics />
    </>
  )
}
