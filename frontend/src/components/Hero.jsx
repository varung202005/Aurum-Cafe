import HeroCanvas from './HeroCanvas'

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: '#0f0a06' }}
    >
      <HeroCanvas />

      {/* Dark vignette overlay */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 50% 55%, transparent 0%, rgba(15,10,6,0.3) 50%, rgba(15,10,6,0.85) 100%)',
        }}
      />

      {/* Content */}
      <div className="relative z-20 text-center px-6 max-w-5xl mx-auto">
        {/* Eyebrow */}
        <p
          className="font-body text-[10px] tracking-[0.5em] uppercase mb-8 animate-fade-in"
          style={{ color: '#c9a84c', animationDelay: '0.2s', opacity: 0 }}
        >
          Est. 2019 &nbsp;·&nbsp; New Delhi
        </p>

        {/* Main headline */}
        <h1
          className="font-display font-light leading-none mb-6 animate-fade-up"
          style={{
            fontSize: 'clamp(3.5rem, 10vw, 9rem)',
            letterSpacing: '-0.02em',
            animationDelay: '0.4s',
            opacity: 0,
          }}
        >
          Where Every Cup
          <br />
          <span
            className="italic"
            style={{ color: '#c9a84c' }}
          >
            Tells a Story
          </span>
        </h1>

        {/* Subtitle */}
        <p
          className="font-body font-light text-lg max-w-xl mx-auto mb-12 animate-fade-up"
          style={{
            color: 'rgba(250,248,243,0.55)',
            lineHeight: '1.8',
            animationDelay: '0.7s',
            opacity: 0,
          }}
        >
          A sanctuary of rare single-origin coffees, artisanal pastries,
          and quiet conversations in the heart of New Delhi.
        </p>

        {/* CTAs */}
        <div
          className="flex items-center justify-center gap-4 flex-wrap animate-fade-up"
          style={{ animationDelay: '1s', opacity: 0 }}
        >
          <button
            className="btn-gold"
            onClick={() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Explore Menu
          </button>
          <button
            className="btn-outline"
            onClick={() => document.getElementById('reserve')?.scrollIntoView({ behavior: 'smooth' })}
          >
            Reserve a Table
          </button>
        </div>

        {/* Scroll indicator */}
        <div
          className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 animate-fade-in"
          style={{ animationDelay: '1.5s', opacity: 0 }}
        >
          <span className="font-body text-[9px] tracking-[0.4em] uppercase" style={{ color: 'rgba(201,168,76,0.5)' }}>
            Scroll
          </span>
          <div className="scroll-bounce" style={{ color: '#c9a84c' }}>
            <svg width="16" height="24" viewBox="0 0 16 24" fill="none">
              <rect x="1" y="1" width="14" height="22" rx="7" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
              <rect x="6.5" y="5" width="3" height="6" rx="1.5" fill="currentColor" />
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom gradient */}
      <div
        className="absolute bottom-0 left-0 right-0 h-40 z-10"
        style={{ background: 'linear-gradient(to top, #0f0a06, transparent)' }}
      />
    </section>
  )
}
