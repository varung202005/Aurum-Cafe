import { useState, useEffect, useRef } from 'react'

const testimonials = [
  {
    id: 1,
    quote: 'The Panama Geisha changed the way I think about coffee entirely. Aurum isn\'t a café — it is a destination.',
    name: 'Priya Sharma',
    title: 'Food Writer, Bon Appétit India',
    stars: 5,
  },
  {
    id: 2,
    quote: 'Every detail — the ceramic, the temperature, the precise 4-minute steep — tells you that someone here is obsessed with perfection.',
    name: 'Rohan Malhotra',
    title: 'Chef, Varq at The Taj',
    stars: 5,
  },
  {
    id: 3,
    quote: 'I have been to specialty cafés in Tokyo, Melbourne and Copenhagen. Aurum belongs in that conversation without question.',
    name: 'Ananya Bose',
    title: 'Travel & Lifestyle Blogger',
    stars: 5,
  },
  {
    id: 4,
    quote: 'The Cupping Room experience is transformative. Our entire team left with a completely new vocabulary for flavour.',
    name: 'Vikram Nair',
    title: 'Creative Director, TBWA India',
    stars: 5,
  },
]

const logos = [
  'Condé Nast Traveller',
  'Vogue India',
  'Times Food',
  'GQ India',
  'Architectural Digest',
  'Outlook Traveller',
]

export default function Testimonials() {
  const [active, setActive] = useState(0)
  const sectionRef = useRef(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setActive((a) => (a + 1) % testimonials.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('visible', e.isIntersecting)),
      { threshold: 0.1 }
    )
    sectionRef.current?.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const t = testimonials[active]

  return (
    <section
      ref={sectionRef}
      className="py-36 px-6"
      style={{ background: 'linear-gradient(180deg, #0f0a06 0%, #130d07 100%)' }}
    >
      <div className="max-w-5xl mx-auto">
        {/* Press logos */}
        <div className="reveal mb-24">
          <p className="font-body text-[9px] tracking-[0.5em] uppercase text-center mb-10" style={{ color: 'rgba(201,168,76,0.4)' }}>
            As featured in
          </p>
          <div className="flex flex-wrap justify-center items-center gap-x-10 gap-y-4">
            {logos.map((logo) => (
              <span key={logo} className="font-display italic text-lg font-light" style={{ color: 'rgba(250,248,243,0.2)' }}>
                {logo}
              </span>
            ))}
          </div>
        </div>

        <div className="gold-line mb-24 reveal" />

        {/* Testimonial */}
        <div className="reveal">
          <p className="font-body text-[10px] tracking-[0.5em] uppercase mb-12 text-center" style={{ color: '#c9a84c' }}>
            What Our Guests Say
          </p>

          {/* Stars */}
          <div className="flex justify-center gap-1 mb-10">
            {[...Array(t.stars)].map((_, i) => (
              <svg key={i} width="14" height="14" viewBox="0 0 14 14" fill="#c9a84c">
                <path d="M7 1l1.6 3.3L12 4.9l-2.5 2.4.6 3.4L7 9.1l-3.1 1.6.6-3.4L2 4.9l3.4-.6L7 1z" />
              </svg>
            ))}
          </div>

          {/* Quote */}
          <blockquote
            className="font-display font-light text-center mb-10 transition-all duration-700"
            style={{ fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', letterSpacing: '-0.01em', lineHeight: '1.4', fontStyle: 'italic' }}
            key={active}
          >
            "{t.quote}"
          </blockquote>

          {/* Attribution */}
          <div className="text-center">
            <p className="font-body font-medium text-sm" style={{ color: 'rgba(250,248,243,0.8)' }}>{t.name}</p>
            <p className="font-body text-xs tracking-widest uppercase mt-1" style={{ color: 'rgba(201,168,76,0.5)' }}>{t.title}</p>
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-3 mt-10">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className="transition-all duration-300"
                style={{
                  width: i === active ? '32px' : '8px',
                  height: '2px',
                  background: i === active ? '#c9a84c' : 'rgba(201,168,76,0.25)',
                  border: 'none',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
