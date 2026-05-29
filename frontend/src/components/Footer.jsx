export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="py-20 px-6" style={{ background: '#080604', borderTop: '1px solid rgba(201,168,76,0.1)' }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="mb-5">
              <div className="font-display text-2xl font-light tracking-[0.15em]" style={{ color: '#c9a84c' }}>AURUM</div>
              <div className="font-body text-[9px] tracking-[0.45em] uppercase mt-1" style={{ color: 'rgba(201,168,76,0.4)' }}>
                Café & Reserve
              </div>
            </div>
            <p className="font-body text-xs font-light leading-relaxed" style={{ color: 'rgba(250,248,243,0.35)', lineHeight: '1.8' }}>
              A sanctuary of rare coffees and quiet conversations in Lodhi Colony, New Delhi.
            </p>
            {/* Social */}
            <div className="flex gap-4 mt-6">
              {['IG', 'FB', 'TW', 'YT'].map((s) => (
                <button
                  key={s}
                  className="font-body text-[9px] tracking-widest w-9 h-9 flex items-center justify-center border transition-all duration-300"
                  style={{ borderColor: 'rgba(201,168,76,0.2)', color: 'rgba(201,168,76,0.5)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#c9a84c'; e.currentTarget.style.color = '#c9a84c' }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'rgba(201,168,76,0.2)'; e.currentTarget.style.color = 'rgba(201,168,76,0.5)' }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Visit */}
          <div>
            <p className="font-body text-[9px] tracking-[0.4em] uppercase mb-5" style={{ color: 'rgba(201,168,76,0.5)' }}>Visit</p>
            <div className="flex flex-col gap-2">
              {['14 Lodhi Colony', 'New Delhi 110003', 'Near Lodhi Art District', '+91 98765 43210', 'hello@aurumcafe.in'].map((l) => (
                <p key={l} className="font-body text-sm" style={{ color: 'rgba(250,248,243,0.4)', lineHeight: '1.7' }}>{l}</p>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <p className="font-body text-[9px] tracking-[0.4em] uppercase mb-5" style={{ color: 'rgba(201,168,76,0.5)' }}>Explore</p>
            <div className="flex flex-col gap-3">
              {['Our Story', 'The Menu', 'Experiences', 'Gallery', 'Reserve a Table', 'Gift Cards', 'Careers'].map((l) => (
                <button
                  key={l}
                  className="font-body text-sm text-left transition-colors duration-200"
                  style={{ color: 'rgba(250,248,243,0.4)', background: 'none', border: 'none', padding: 0 }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = '#c9a84c' }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(250,248,243,0.4)' }}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <p className="font-body text-[9px] tracking-[0.4em] uppercase mb-5" style={{ color: 'rgba(201,168,76,0.5)' }}>Stay Connected</p>
            <p className="font-body text-xs font-light mb-5" style={{ color: 'rgba(250,248,243,0.35)', lineHeight: '1.8' }}>
              Monthly dispatches — new origins, seasonal menus, and private events.
            </p>
            <div className="flex">
              <input
                type="email"
                placeholder="your@email.com"
                className="form-field text-xs flex-1"
                style={{ padding: '12px 14px' }}
              />
              <button
                className="btn-gold text-xs px-5"
                style={{ padding: '12px 16px', whiteSpace: 'nowrap' }}
              >
                Join
              </button>
            </div>
          </div>
        </div>

        <div className="gold-line mb-8" />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-body text-[10px] tracking-widest" style={{ color: 'rgba(250,248,243,0.2)' }}>
            © {year} Aurum Café & Reserve. All rights reserved.
          </p>
          <div className="flex gap-6">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((l) => (
              <button key={l} className="font-body text-[10px] tracking-wide transition-colors"
                style={{ color: 'rgba(250,248,243,0.2)', background: 'none', border: 'none' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#c9a84c' }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(250,248,243,0.2)' }}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
