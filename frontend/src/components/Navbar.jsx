import { useState, useEffect } from 'react'

const links = ['Story', 'Menu', 'Experience', 'Gallery', 'Reserve']

export default function Navbar({ cartCount = 0, onCartOpen }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollTo = (id) => {
    document.getElementById(id.toLowerCase())?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'nav-glass' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between">
        {/* Logo */}
        <div className="flex flex-col leading-none">
          <span className="font-display text-2xl font-light tracking-[0.15em]" style={{ color: '#c9a84c' }}>AURUM</span>
          <span className="font-body text-[9px] tracking-[0.45em] uppercase mt-0.5" style={{ color: 'rgba(201,168,76,0.6)' }}>Café & Reserve</span>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-10">
          {links.map((link) => (
            <button key={link} onClick={() => scrollTo(link)} className="nav-link bg-transparent border-none p-0">{link}</button>
          ))}
        </nav>

        {/* Right controls */}
        <div className="hidden md:flex items-center gap-4">
          {/* Cart button */}
          <button
            onClick={onCartOpen}
            className="relative flex items-center gap-2 font-body text-xs tracking-widest uppercase px-4 py-2 border transition-all duration-300"
            style={{ borderColor: 'rgba(201,168,76,0.3)', color: 'rgba(201,168,76,0.7)' }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#c9a84c'; e.currentTarget.style.color = '#c9a84c' }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(201,168,76,0.3)'; e.currentTarget.style.color = 'rgba(201,168,76,0.7)' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            Order
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center font-body text-[10px] font-medium"
                style={{ background: '#c9a84c', color: '#0f0a06' }}>
                {cartCount}
              </span>
            )}
          </button>
          <button onClick={() => scrollTo('Reserve')} className="btn-gold text-xs">Reserve a Table</button>
        </div>

        {/* Mobile hamburger */}
        <button className="md:hidden flex flex-col gap-1.5 p-2" onClick={() => setMenuOpen(!menuOpen)}>
          <span className={`block w-6 h-px transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} style={{ background: '#c9a84c' }} />
          <span className={`block w-6 h-px transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} style={{ background: '#c9a84c' }} />
          <span className={`block w-6 h-px transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} style={{ background: '#c9a84c' }} />
        </button>
      </div>

      {/* Mobile menu */}
      <div className={`md:hidden transition-all duration-500 overflow-hidden ${menuOpen ? 'max-h-96' : 'max-h-0'}`} style={{ background: 'rgba(15,10,6,0.97)' }}>
        <nav className="flex flex-col px-8 py-6 gap-6">
          {links.map((link) => (
            <button key={link} onClick={() => scrollTo(link)} className="nav-link text-left bg-transparent border-none p-0">{link}</button>
          ))}
          <button onClick={() => { onCartOpen(); setMenuOpen(false) }} className="btn-outline self-start">
            View Order {cartCount > 0 && `(${cartCount})`}
          </button>
          <button onClick={() => scrollTo('Reserve')} className="btn-gold self-start">Reserve a Table</button>
        </nav>
      </div>
    </header>
  )
}
