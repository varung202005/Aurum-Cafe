import { useEffect, useRef } from 'react'

const details = {
  '01': {
    title: 'The Cupping Room',
    tag: 'By Appointment',
    duration: '90 minutes',
    capacity: 'Up to 6 guests',
    price: '₹2,500 per person',
    about: 'A private, guided sensory journey through five single-origin coffees chosen by our Head Barista. You will taste, compare, and learn to identify tasting notes — from the floral brightness of a washed Ethiopian to the syrupy depth of a natural Brazilian. No prior knowledge required. Just curiosity.',
    includes: ['5 curated single-origin coffees', 'Tasting cards & flavour wheel', 'Cold brew and espresso variants', 'Paired bite — house chocolate & salt flake'],
    bookingNote: 'Call +91 98765 43210 or email hello@aurumcafe.in to book. We recommend booking 5+ days in advance.',
  },
  '02': {
    title: 'Barista Masterclass',
    tag: 'Weekly · Saturdays 10 AM',
    duration: '2.5 hours',
    capacity: 'Max 8 guests',
    price: '₹3,500 per person',
    about: 'From green bean to the perfect cup — our barista masterclass takes you through the full journey. You will roast a small batch, dial in an espresso recipe, practise latte art, and leave with a bag of freshly roasted beans and a new vocabulary for coffee.',
    includes: ['Hands-on roasting session', 'Espresso calibration exercise', 'Latte art basics', '100g fresh roast to take home', 'Digital brew recipe card'],
    bookingNote: 'Book via our website reservation form or call us. Classes run every Saturday at 10 AM sharp.',
  },
  '03': {
    title: 'The Quiet Corner',
    tag: 'Daily · No booking needed',
    duration: 'Stay as long as you like',
    capacity: '4 seats only',
    price: 'Menu prices apply',
    about: 'A no-laptop, no-call, no-hurry zone. Four seats near the east window, softly lit, with a curated selection of newspapers and design books. Background jazz chosen daily by our team. The best espresso you\'ve ever had, served in a hand-thrown ceramic. Come alone. Think. Breathe.',
    includes: ['Reserved seating area', 'Curated print selection', 'Daily jazz playlist', 'Complimentary filtered water'],
    bookingNote: 'No reservation needed — first-come, first-served. If all four seats are taken, our team will let you know your wait time.',
  },
  '04': {
    title: 'Private Reserve Dining',
    tag: 'Weekends · By Appointment',
    duration: '2–3 hours',
    capacity: 'Up to 8 guests',
    price: '₹4,500 per person',
    about: 'Our intimate chef\'s table seats eight for an exclusive coffee-paired brunch or evening dining experience. Each course is designed to complement a specific coffee — from a light pour over with cured salmon to a dark espresso reduction alongside dark chocolate terrine. An evening unlike anything else in Delhi.',
    includes: ['6-course chef\'s menu', 'Coffee pairing at each course', 'Welcome Kahwa cocktail', 'Private sommelier-style service', 'Take-home spice blend'],
    bookingNote: 'Available Saturday and Sunday evenings. Minimum 4 guests. Book at least 1 week ahead.',
  },
}

export default function ExperienceModal({ expNum, onClose }) {
  const data = details[expNum]
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', handler)
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', handler); document.removeEventListener('keydown', onKey) }
  }, [onClose])

  if (!data) return null

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center px-4" style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}>
      <div
        ref={ref}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        style={{ background: '#0f0a06', border: '1px solid rgba(201,168,76,0.2)' }}
      >
        {/* Top gold bar */}
        <div className="h-px w-full" style={{ background: 'linear-gradient(90deg, transparent, #c9a84c, transparent)' }} />

        <div className="p-10">
          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 w-9 h-9 flex items-center justify-center border transition-colors"
            style={{ borderColor: 'rgba(201,168,76,0.25)', color: 'rgba(250,248,243,0.4)' }}
          >✕</button>

          {/* Number */}
          <div className="font-display text-7xl font-light mb-4" style={{ color: 'rgba(201,168,76,0.12)', lineHeight: 1 }}>
            {expNum}
          </div>

          {/* Tag */}
          <span className="font-body text-[9px] tracking-[0.35em] uppercase px-3 py-1 border mb-5 inline-block" style={{ borderColor: 'rgba(201,168,76,0.3)', color: 'rgba(201,168,76,0.6)' }}>
            {data.tag}
          </span>

          {/* Title */}
          <h2 className="font-display text-4xl font-light mb-6" style={{ letterSpacing: '-0.02em' }}>{data.title}</h2>

          {/* Meta row */}
          <div className="grid grid-cols-3 gap-4 mb-8 pb-8" style={{ borderBottom: '1px solid rgba(201,168,76,0.1)' }}>
            {[
              { label: 'Duration', val: data.duration },
              { label: 'Capacity', val: data.capacity },
              { label: 'Price', val: data.price },
            ].map((m) => (
              <div key={m.label}>
                <p className="font-body text-[9px] tracking-widest uppercase mb-1" style={{ color: 'rgba(201,168,76,0.5)' }}>{m.label}</p>
                <p className="font-body text-sm" style={{ color: 'rgba(250,248,243,0.8)' }}>{m.val}</p>
              </div>
            ))}
          </div>

          {/* About */}
          <p className="font-body text-sm font-light leading-relaxed mb-8" style={{ color: 'rgba(250,248,243,0.55)', lineHeight: '1.9' }}>
            {data.about}
          </p>

          {/* Includes */}
          <div className="mb-8">
            <p className="font-body text-[9px] tracking-[0.4em] uppercase mb-4" style={{ color: '#c9a84c' }}>What's Included</p>
            <div className="flex flex-col gap-2">
              {data.includes.map((inc) => (
                <div key={inc} className="flex items-start gap-3">
                  <span style={{ color: '#c9a84c', marginTop: '2px' }}>—</span>
                  <p className="font-body text-sm" style={{ color: 'rgba(250,248,243,0.6)' }}>{inc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Booking note */}
          <div className="p-5 mb-8" style={{ background: 'rgba(201,168,76,0.05)', border: '1px solid rgba(201,168,76,0.12)' }}>
            <p className="font-body text-[9px] tracking-widest uppercase mb-2" style={{ color: 'rgba(201,168,76,0.5)' }}>How to Book</p>
            <p className="font-body text-sm" style={{ color: 'rgba(250,248,243,0.5)', lineHeight: '1.8' }}>{data.bookingNote}</p>
          </div>

          {/* CTA */}
          <button
            className="btn-gold w-full"
            onClick={() => { onClose(); document.getElementById('reserve')?.scrollIntoView({ behavior: 'smooth' }) }}
          >
            Reserve a Table
          </button>
        </div>
      </div>
    </div>
  )
}
