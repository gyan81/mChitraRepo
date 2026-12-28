import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, ChevronDown, CircleHelp, Heart, Instagram, Menu, Search, X } from 'lucide-react'
import { collections, paintings, type Painting } from './catalogue'
import { authService, checkoutService, type AuthUser } from './services'

type Route = { path: string; search: string }
const getRoute = (): Route => ({ path: window.location.pathname, search: window.location.search })
function navigate(url: string) {
  window.history.pushState({}, '', url)
  window.dispatchEvent(new PopStateEvent('popstate'))
  const hash = new URL(url, window.location.origin).hash.slice(1)
  if (hash) window.setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }), 0)
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}
function useRoute() {
  const [route, setRoute] = useState(getRoute)
  useEffect(() => { const onPop = () => setRoute(getRoute()); window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop) }, [])
  return route
}
const money = (amount: number, currency: string) => new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
const paintingPath = (id: string) => `/painting/${id}`

export default function App() {
  const route = useRoute()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [pendingPainting, setPendingPainting] = useState<string | null>(null)
  const [detailFromAuth, setDetailFromAuth] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [modal, setModal] = useState<Painting | null>(null)
  const previewTrigger = useRef<HTMLElement | null>(null)
  const [faqOpen, setFaqOpen] = useState<number | null>(0)
  const [preview, setPreview] = useState<{ painting: Painting; x: number; y: number } | null>(null)
  const selectedId = route.path.startsWith('/painting/') ? route.path.split('/')[2] : null
  const selectedPainting = paintings.find((item) => item.id === selectedId)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { setModal(null); setMenuOpen(false); setPreview(null) } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const openPreview = (painting: Painting) => { previewTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null; setModal(painting) }
  const closePreview = () => { setModal(null); window.setTimeout(() => previewTrigger.current?.focus(), 0) }

  const goAuth = (paintingId?: string) => {
    if (paintingId) setPendingPainting(paintingId)
    navigate(`/login${paintingId ? `?returnTo=${encodeURIComponent(paintingPath(paintingId))}&action=buy` : ''}`)
    setMenuOpen(false)
  }

  const handleAuthenticated = (authenticated: AuthUser) => {
    setUser(authenticated)
    const params = new URLSearchParams(route.search)
    const returnTo = params.get('returnTo')
    const id = returnTo?.startsWith('/painting/') ? returnTo.split('/')[2] : pendingPainting
    const painting = paintings.find((item) => item.id === id && item.available)
    if (painting && params.get('action') === 'buy') { setDetailFromAuth(true); navigate(paintingPath(painting.id)) }
    else navigate('/account')
  }

  const navLink = (href: string, label: string) => <a href={href} onClick={(event) => { event.preventDefault(); navigate(href); setMenuOpen(false) }}>{label}</a>

  return <div className="site-shell">
    <header className="nav-wrap">
      <nav className="navbar" aria-label="Main navigation">
        <a className="brand" href="/" onClick={(e) => { e.preventDefault(); navigate('/') }} aria-label="mChitra home"><span className="brand-mark"><i /></span><span>mChitra</span></a>
        <div className={`nav-links ${menuOpen ? 'is-open' : ''}`}>
          {navLink('/', 'Home')}{navLink('/#gallery', 'Explore')}{navLink('/#collections', 'Collections')}{navLink('/#story', 'Our story')}
          <button className="mobile-login" onClick={() => user ? navigate('/account') : goAuth()}>{user ? 'Account' : 'Login'} <ArrowUpRight size={15} /></button>
        </div>
        <div className="nav-actions"><button className="login-link" onClick={() => user ? navigate('/account') : goAuth()}>{user ? 'Account' : 'Login'} <ArrowUpRight size={15} /></button><button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</button></div>
      </nav>
    </header>

    {route.path === '/login' ? <AuthPage onAuthenticated={handleAuthenticated} onBack={() => navigate('/')} />
      : route.path === '/account' ? <AccountPage user={user} onLogin={() => goAuth()} onLogout={() => { setUser(null); navigate('/') }} />
        : selectedPainting ? <PaintingDetail painting={selectedPainting} user={user} continuePurchase={detailFromAuth} onBuy={() => goAuth(selectedPainting.id)} onPreview={() => openPreview(selectedPainting)} />
      : route.path === '/' ? <HomePage onOpen={(painting) => navigate(paintingPath(painting.id))} onPreview={openPreview} preview={preview} setPreview={setPreview} onAuth={goAuth} faqOpen={faqOpen} setFaqOpen={setFaqOpen} />
            : <main className="not-found"><p className="eyebrow">A little off the gallery wall</p><h1>We can’t find that page.</h1><button className="button button-dark" onClick={() => navigate('/')}>Back to the gallery <ArrowRight size={16} /></button></main>}
    <Footer navigate={navigate} />
    {modal && <Lightbox painting={modal} onClose={closePreview} />}
  </div>
}

function HomePage({ onOpen, onPreview, preview, setPreview, onAuth, faqOpen, setFaqOpen }: { onOpen: (p: Painting) => void; onPreview: (p: Painting) => void; preview: { painting: Painting; x: number; y: number } | null; setPreview: (value: { painting: Painting; x: number; y: number } | null) => void; onAuth: (id?: string) => void; faqOpen: number | null; setFaqOpen: (index: number | null) => void }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All works')
  const [sort, setSort] = useState('Featured')
  const categories = ['All works', ...Array.from(new Set(paintings.map((p) => p.category)))]
  const filtered = useMemo(() => {
    const result = paintings.filter((p) => (category === 'All works' || p.category === category) && `${p.title} ${p.artist}`.toLowerCase().includes(query.toLowerCase()))
    if (sort === 'Price: low to high') result.sort((a, b) => a.price - b.price)
    if (sort === 'Price: high to low') result.sort((a, b) => b.price - a.price)
    if (sort === 'Newest') result.sort((a, b) => b.year - a.year)
    return result
  }, [category, query, sort])
  const chooseCollection = (name: string) => { setCategory(name === 'Landscapes' ? 'Landscape' : name === 'Portraits' ? 'Portrait' : name); document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' }) }

  useEffect(() => { if (!preview) return; const clear = () => setPreview(null); window.addEventListener('scroll', clear, { once: true, passive: true }); return () => window.removeEventListener('scroll', clear) }, [preview, setPreview])
  return <main>
    <section className="hero section-pad">
      <div className="hero-blob blob-one" /><div className="hero-blob blob-two" />
      <div className="hero-copy"><p className="eyebrow"><span className="eyebrow-dot" /> A gallery for finding your feeling</p><h1>Find art that<br />feels like <em>you.</em></h1><p className="hero-sub">Thoughtful paintings, made to be lived with.<br className="desktop-break" /> Find the piece that feels like it’s always been yours.</p><div className="hero-buttons"><a className="button button-dark" href="#gallery">Explore paintings <ArrowRight size={16} /></a><a className="button button-soft" href="#collections">Discover collections <ArrowDown size={15} /></a></div><div className="hero-footnote"><span className="mini-avatars"><i>M</i><i>A</i><i>L</i></span><span>A growing home for <strong>independent art</strong></span></div></div>
      <div className="hero-art"><div className="hero-frame"><img src="https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1200&q=90" alt="Colorful sample abstract painting with layered brushwork" /><span className="frame-caption">A little color, a little calm.</span></div><div className="floating-note"><span>picked for you</span><Heart size={17} fill="currentColor" /></div><span className="hero-scribble">art that stays</span></div>
      <div className="hero-number">01 <span>—</span> 04</div>
    </section>

    <section className="collection-section section-pad" id="collections"><div className="section-heading"><div><p className="eyebrow">Find your corner</p><h2>A collection for <em>every mood.</em></h2></div><a className="text-link" href="#gallery">Browse all art <ArrowUpRight size={16} /></a></div><div className="collection-rail">{collections.map((collection, index) => <button className={`collection-card collection-${collection.color}`} key={collection.name} onClick={() => chooseCollection(collection.name)}><div className="collection-image"><img src={collection.image} alt={`${collection.name} sample artwork`} loading="lazy" /><span className="collection-index">0{index + 1}</span><span className="collection-arrow"><ArrowUpRight size={17} /></span></div><div className="collection-meta"><div><h3>{collection.name}</h3><p>{collection.note}</p></div><span className="collection-count">{paintings.filter((p) => p.category === (collection.name === 'Landscapes' ? 'Landscape' : collection.name === 'Portraits' ? 'Portrait' : collection.name)).length.toString().padStart(2, '0')} works</span></div></button>)}</div></section>

    <section id="gallery" className="gallery-section section-pad"><div className="section-heading gallery-heading"><div><p className="eyebrow">The sample catalogue</p><h2>Art to make <em>your own.</em></h2></div><p className="gallery-intro">A few works to get lost in. Every piece here is sample content while our artist catalogue takes shape.</p></div><div className="gallery-controls"><label className="search-box"><Search size={18} /><span className="sr-only">Search by title or artist</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by artist or artwork" /></label><label className="select-wrap"><span className="sr-only">Filter by category</span><select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15} /></label><label className="select-wrap sort-select"><span className="sr-only">Sort paintings</span><select value={sort} onChange={(event) => setSort(event.target.value)}>{['Featured', 'Newest', 'Price: low to high', 'Price: high to low'].map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={15} /></label><span className="result-count">{filtered.length} {filtered.length === 1 ? 'work' : 'works'}</span></div>
      <div className="painting-grid">{filtered.map((painting, index) => <PaintingCard key={painting.id} painting={painting} index={index} onOpen={() => onOpen(painting)} onPreview={() => onPreview(painting)} setPreview={setPreview} />)}</div>{filtered.length === 0 && <div className="empty-state"><span className="empty-icon"><Search size={19} /></span><h3>No paintings found just yet.</h3><p>Try another title, artist, or category.</p><button className="text-link" onClick={() => { setQuery(''); setCategory('All works') }}>Clear filters <ArrowRight size={15} /></button></div>}
      <p className="sample-disclosure">Sample catalogue for demonstration · Prices and availability are illustrative</p>{preview && <HoverPreview preview={preview} />}
    </section>

    <section className="story-section section-pad" id="story"><div className="story-image"><img src="https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1200&q=85" alt="Sample painting displayed in a softly lit art studio" loading="lazy" /><div className="story-stamp">A place<br />for art<br /><em>to belong.</em></div></div><div className="story-copy"><p className="eyebrow">A note from mChitra</p><h2>Art isn’t just<br />something you <em>see.</em></h2><p>It’s the color you notice on a Tuesday. The thing that makes a room feel a little more like yours. mChitra is a thoughtful place to discover paintings and the people who make them.</p><p>We’re building a gallery where looking comes first: curious, personal, and never in a hurry.</p><div className="signature">With care, <span>mChitra</span></div><a className="text-link" href="#faq">A few things to know <ArrowUpRight size={16} /></a></div></section>

    <section className="notes-section section-pad"><div className="section-heading"><div><p className="eyebrow">A little love note</p><h2>Good things people <em>might say.</em></h2></div><span className="placeholder-pill"><CircleHelp size={13} /> Placeholder copy</span></div><div className="notes-grid"><article className="note-card note-sage"><span className="quote-mark">“</span><p>Placeholder for a genuine note from someone who found a piece that made their space feel more like home.</p><div className="note-author"><span className="note-avatar">A</span><div><strong>Buyer note</strong><small>Sample placeholder · replace with consented quote</small></div></div><span className="note-star">✳</span></article><article className="note-card note-lilac"><span className="quote-mark">“</span><p>Placeholder for an artist’s perspective on sharing their work through a thoughtful, welcoming gallery.</p><div className="note-author"><span className="note-avatar">M</span><div><strong>Artist note</strong><small>Sample placeholder · replace with consented quote</small></div></div><span className="note-star">✳</span></article></div></section>

    <section className="cta-section section-pad"><div className="cta-spark">✳</div><div className="cta-inner"><p className="eyebrow">Make a little space for art</p><h2>Your next favorite<br />thing is <em>out there.</em></h2><p>Take a look around. No account needed to find a piece you love.</p><a href="#gallery" className="button button-light">Wander the gallery <ArrowRight size={16} /></a></div><span className="cta-orbit orbit-a" /><span className="cta-orbit orbit-b" /></section>

    <section className="faq-section section-pad" id="faq"><div className="faq-intro"><p className="eyebrow">The small print, made human</p><h2>A few things<br />you might <em>wonder.</em></h2><p>Still curious? This is a demo gallery. Business policies and support details will be added when confirmed.</p><button className="text-link" onClick={() => onAuth()}>Create an account <ArrowUpRight size={16} /></button></div><div className="faq-list">{[
      ['Can I browse without creating an account?', 'Of course. Browse the sample catalogue and open any painting without signing in. An account will be required before a real purchase flow can begin.'],
      ['Are these paintings available to buy?', 'The works and prices shown are illustrative sample records, not real inventory. No purchase can be completed from this prototype.'],
      ['How do I learn more about a painting?', 'Open a painting to see its sample description, dimensions, artist name, and availability. Real artist and provenance information will be added only when supplied and verified.'],
      ['What are the shipping and return policies?', 'Shipping, returns, and delivery details have not been provided yet, so this site does not make any policy promises.'],
      ['How does purchasing work?', 'A real purchase flow needs a connected authentication provider, order backend, and secure payment integration. None is connected in this prototype.'],
    ].map(([question, answer], index) => <div className={`faq-item ${faqOpen === index ? 'faq-expanded' : ''}`} key={question}><h3><button aria-expanded={faqOpen === index} aria-controls={`faq-panel-${index}`} onClick={() => setFaqOpen(faqOpen === index ? null : index)}>{question}<span className="faq-plus">+</span></button></h3><div className="faq-answer" id={`faq-panel-${index}`} hidden={faqOpen !== index}><p>{answer}</p></div></div>)}</div></section>
  </main>
}

function PaintingCard({ painting, index, onOpen, onPreview, setPreview }: { painting: Painting; index: number; onOpen: () => void; onPreview: () => void; setPreview: (value: { painting: Painting; x: number; y: number } | null) => void }) {
  const imageRef = useRef<HTMLButtonElement>(null)
  const showPreview = () => { const rect = imageRef.current?.getBoundingClientRect(); if (rect) setPreview({ painting, x: Math.min(window.innerWidth - 350, Math.max(16, rect.left + rect.width / 2)), y: Math.min(window.innerHeight - 330, Math.max(120, rect.top + rect.height / 2)) }) }
  return <article className="painting-card" style={{ animationDelay: `${index * 55}ms` }}><div className="painting-image-wrap"><button className="painting-image-button" ref={imageRef} onMouseEnter={showPreview} onMouseLeave={() => setPreview(null)} onFocus={showPreview} onBlur={() => setPreview(null)} onClick={onPreview} aria-label={`Preview ${painting.title} by ${painting.artist}`}><img src={painting.imageUrl} alt={`${painting.title}, sample ${painting.category.toLowerCase()} artwork by ${painting.artist}`} loading="lazy" /><span className="view-art">View artwork <ArrowUpRight size={14} /></span></button><button className="save-art" aria-label={`Save ${painting.title} to favorites`} onClick={(event) => { event.stopPropagation(); event.currentTarget.classList.toggle('saved') }}><Heart size={17} /></button>{!painting.available && <span className="unavailable-tag">Unavailable</span>}</div><button className="painting-info" onClick={onOpen}><span><strong>{painting.title}</strong><small>{painting.artist} <i>·</i> {painting.category}</small></span><b>{painting.available ? money(painting.price, painting.currency) : 'Not available'}</b></button></article>
}

function HoverPreview({ preview }: { preview: { painting: Painting; x: number; y: number } }) {
  return <div className="hover-preview" role="status" aria-live="polite" style={{ left: `${preview.x}px`, top: `${preview.y}px` }}><img src={preview.painting.imageUrl} alt="" /><div><strong>{preview.painting.title}</strong><span>{preview.painting.artist} · sample artwork</span></div></div>
}

function PaintingDetail({ painting, user, continuePurchase, onBuy, onPreview }: { painting: Painting; user: AuthUser | null; continuePurchase: boolean; onBuy: () => void; onPreview: () => void }) {
  const [checkoutMessage, setCheckoutMessage] = useState('')
  const purchase = async () => {
    if (!user) { onBuy(); return }
    setCheckoutMessage('')
    try { await checkoutService.begin(painting.id, user) }
    catch (error) { setCheckoutMessage(error instanceof Error ? error.message : 'Checkout could not be started.') }
  }
  return <main className="detail-page section-pad"><p className="eyebrow"><a href="/" onClick={(event) => { event.preventDefault(); navigate('/') }}>Gallery</a><span>/</span>{painting.category}</p><div className="detail-layout"><button className="detail-art" onClick={onPreview} aria-label={`Enlarge ${painting.title}`}><img src={painting.imageUrl} alt={`${painting.title}, sample artwork by ${painting.artist}`} /><span>Click to enlarge <ArrowUpRight size={14} /></span></button><div className="detail-copy"><p className="eyebrow">Sample painting · {painting.year}</p><h1>{painting.title}</h1><p className="detail-artist">by {painting.artist}</p><p className="detail-description">{painting.description}</p><div className="detail-facts"><div><span>Category</span><strong>{painting.category}</strong></div>{painting.dimensions && <div><span>Dimensions</span><strong>{painting.dimensions}</strong></div>}<div><span>Availability</span><strong>{painting.available ? 'Sample available' : 'Unavailable'}</strong></div></div><div className="detail-price">{painting.available ? money(painting.price, painting.currency) : 'Not available'}<small>Illustrative sample price</small></div>{!painting.available ? <button className="button button-disabled" disabled>Not available for purchase</button> : <button className="button button-dark" onClick={purchase}>{continuePurchase ? 'Continue to checkout' : user ? 'Continue to checkout' : 'Login to purchase'} <ArrowRight size={16} /></button>}{checkoutMessage && <p className="prototype-note" role="status">{checkoutMessage}</p>}<p className="prototype-note">{continuePurchase ? 'You are back at the intended painting. Checkout remains a demo and cannot place an order.' : 'Sample catalogue only. This prototype does not process orders or payments.'}</p></div></div></main>
}

function AuthPage({ onAuthenticated, onBack }: { onAuthenticated: (user: AuthUser) => void; onBack: () => void }) {
  const params = new URLSearchParams(window.location.search)
  const intent = params.get('action') === 'buy' ? paintings.find((painting) => painting.id === params.get('returnTo')?.split('/')[2]) : null
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [values, setValues] = useState({ name: '', email: '', mobile: '', address: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)
  const input = (name: keyof typeof values, label: string, autoComplete: string, type = 'text', required = true) => <label className="form-field" key={name}>{label}<input type={type} value={values[name]} autoComplete={autoComplete} required={required} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-error` : undefined} onChange={(event) => setValues({ ...values, [name]: event.target.value })} /><span id={`${name}-error`} className="field-error">{errors[name]}</span></label>
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setMessage('')
    const next: Record<string, string> = {}
    if (mode === 'signup' && !values.name.trim()) next.name = 'Please enter your name.'
    if (!values.email.trim()) next.email = 'Please enter your email.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = 'Enter a valid email address.'
    if (mode === 'signup' && !values.mobile.trim()) next.mobile = 'Please enter your mobile number.'
    else if (mode === 'signup' && !/^\+?[\d\s().-]{7,20}$/.test(values.mobile)) next.mobile = 'Enter a valid phone number (7–20 digits).'
    if (mode === 'signup' && !values.address.trim()) next.address = 'Please enter your address.'
    if (!values.password) next.password = 'Please enter your password.'
    else if (mode === 'signup' && values.password.length < 8) next.password = 'Use at least 8 characters.'
    setErrors(next); if (Object.keys(next).length) return
    setPending(true)
    try { const user = await authService.authenticate({ ...values, mode }); onAuthenticated(user) }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Authentication could not be completed.') }
    finally { setPending(false) }
  }
  return <main className="auth-page section-pad"><button className="back-link" onClick={onBack}>← Back to gallery</button><div className="auth-card"><div className="auth-aside"><div className="auth-aside-art"><img src={intent?.imageUrl || paintings[2].imageUrl} alt="Sample artwork" /></div><p className="eyebrow">A little more mChitra</p><h1>Art feels better<br />when it feels <em>like yours.</em></h1><p>Join us in making room for good art and the stories behind it.</p>{intent && <div className="intent-card"><span>After signing in, you’ll return to</span><strong>{intent.title}</strong><small>Purchase access is still a demo.</small></div>}</div><div className="auth-form-wrap"><div className="auth-tabs" role="tablist" aria-label="Account access mode"><button role="tab" aria-selected={mode === 'signin'} className={mode === 'signin' ? 'active' : ''} onClick={() => { setMode('signin'); setErrors({}); setMessage('') }}>Sign in</button><button role="tab" aria-selected={mode === 'signup'} className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setErrors({}); setMessage('') }}>Create account</button></div><p className="eyebrow">{mode === 'signin' ? 'Welcome back' : 'A good place to begin'}</p><h2>{mode === 'signin' ? 'Sign in to mChitra' : 'Create your account'}</h2><p className="auth-helper">{mode === 'signin' ? 'Your gallery is right where you left it.' : 'A few details and you’re on your way.'}</p><form onSubmit={submit} noValidate>{mode === 'signup' && input('name', 'Name', 'name')}{input('email', 'Email', 'email', 'email')}{mode === 'signup' && <>{input('mobile', 'Mobile', 'tel', 'tel')}{input('address', 'Address', 'street-address')}</>}{input('password', 'Password', mode === 'signin' ? 'current-password' : 'new-password', 'password')}<p className="password-hint">{mode === 'signup' ? 'At least 8 characters.' : 'Your password is never stored by this demo.'}</p>{message && <div className="form-message" role="status">{message}</div>}<button className="button button-dark auth-submit" type="submit" disabled={pending}>{pending ? 'Please wait…' : mode === 'signin' ? 'Login' : 'Sign up'} {!pending && <ArrowRight size={16} />}</button></form><p className="auth-boundary">Prototype only: connect a trusted authentication provider before accepting real accounts.</p></div></div></main>
}

function AccountPage({ user, onLogin, onLogout }: { user: AuthUser | null; onLogin: () => void; onLogout: () => void }) {
  return <main className="account-page section-pad"><p className="eyebrow">Your corner of mChitra</p><h1>{user ? `Hello, ${user.name || user.email}.` : 'Welcome to your account.'}</h1><p>{user ? 'Your gallery account is connected for this session.' : 'There is no signed-in account in this demo.'}</p>{user ? <button className="button button-dark" onClick={onLogout}>Log out</button> : <button className="button button-dark" onClick={onLogin}>Login <ArrowRight size={16} /></button>}</main>
}

function Lightbox({ painting, onClose }: { painting: Painting; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const trapTab = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const dialog = closeRef.current?.closest('[role="dialog"]')
      const focusable = dialog?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
      if (!focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', trapTab)
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', trapTab) }
  }, [])
  return <div className="lightbox-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="lightbox" role="dialog" aria-modal="true" aria-labelledby="lightbox-title"><button ref={closeRef} className="lightbox-close" onClick={onClose} aria-label="Close artwork preview"><X size={21} /></button><img src={painting.imageUrl} alt={`${painting.title}, sample artwork by ${painting.artist}`} /><div className="lightbox-caption"><div><h2 id="lightbox-title">{painting.title}</h2><p>{painting.artist} · {painting.category}</p></div><span>{painting.available ? money(painting.price, painting.currency) : 'Unavailable'}</span></div></section></div>
}

function Footer({ navigate: go }: { navigate: (url: string) => void }) {
  const link = (label: string, href: string) => <a href={href} onClick={(event) => { event.preventDefault(); go(href) }}>{label}</a>
  return <footer className="footer"><div className="footer-main"><div className="footer-brand"><a className="brand" href="/" onClick={(event) => { event.preventDefault(); go('/') }}><span className="brand-mark"><i /></span><span>mChitra</span></a><p>Art for the feeling<br />of home.</p><span className="footer-sign">stay a little</span></div><div className="footer-links"><div><strong>Take a look</strong>{link('Explore art', '/#gallery')}{link('Collections', '/#collections')}{link('Our story', '/#story')}</div><div><strong>mChitra</strong>{link('Login', '/login')}{link('FAQ', '/#faq')}<a href="mailto:hello@example.invalid">Contact placeholder</a></div><div><strong>Follow along</strong><span className="footer-note">Social links will appear here when supplied.</span><span className="social-placeholder"><Instagram size={16} /> Social placeholder</span></div></div></div><div className="footer-bottom"><span>© 2026 mChitra · Sample experience</span><span>Business policies and contact details not yet supplied</span><button onClick={() => go('/#gallery')}>Back to the art <ArrowUpRight size={13} /></button></div></footer>
}

