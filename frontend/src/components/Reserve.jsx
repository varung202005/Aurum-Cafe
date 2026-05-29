import { useState, useEffect, useRef } from 'react'

const API = 'http://localhost:8000'

export default function Reserve() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: '', time: '', guests: '', occasion: '', notes: '' })
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const sectionRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('visible', e.isIntersecting)),
      { threshold: 0.1 }
    )
    sectionRef.current?.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API}/api/v1/reservations/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone || null,
          date: form.date,
          time: form.time,
          guests: parseInt(form.guests),
          occasion: form.occasion || null,
          special_requests: form.notes || null,
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.detail || 'Failed to submit reservation')
      }
      setSubmitted(true)
    } catch (err) {
      setError(err.message || 'Could not reach the server. Please try calling us directly.')
    } finally {
      setLoading(false)
    }
  }

  const times = ['7:00 AM','8:00 AM','9:00 AM','10:00 AM','11:00 AM','12:00 PM','1:00 PM','2:00 PM','3:00 PM','4:00 PM','5:00 PM','6:00 PM','7:00 PM','8:00 PM','9:00 PM']

  return (
    <section id="reserve" ref={sectionRef} className="py-36 px-6 relative overflow-hidden" style={{ background: '#0d0905' }}>
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(201,168,76,0.04) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(201,168,76,0.03) 0%, transparent 50%)',
      }} />

      <div className="max-w-6xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-20">

          {/* Left info */}
          <div className="lg:col-span-2 flex flex-col justify-center reveal">
            <p className="font-body text-[10px] tracking-[0.5em] uppercase mb-6" style={{ color: '#c9a84c' }}>Reservations</p>
            <h2 className="font-display font-light leading-tight mb-8" style={{ fontSize: 'clamp(2.5rem, 4vw, 4rem)', letterSpacing: '-0.02em' }}>
              Secure your<br /><span className="italic" style={{ color: '#c9a84c' }}>rare moment</span>
            </h2>
            <p className="font-body font-light text-sm leading-relaxed mb-12" style={{ color: 'rgba(250,248,243,0.5)', lineHeight: '1.9' }}>
              We hold each table with care. Walk-ins are welcome, but reservations ensure your preferred setting is ready for you.
            </p>
            <div className="flex flex-col gap-6">
              {[
                { icon: '📍', label: 'Location', val: '14 Lodhi Colony, New Delhi 110003' },
                { icon: '📞', label: 'Phone', val: '+91 98765 43210' },
                { icon: '✉️', label: 'Email', val: 'hello@aurumcafe.in' },
                { icon: '🕐', label: 'Hours', val: 'Mon–Fri 7AM–10PM, Sat–Sun 8AM–11PM' },
              ].map((item) => (
                <div key={item.label} className="flex gap-4">
                  <span className="text-lg mt-0.5">{item.icon}</span>
                  <div>
                    <p className="font-body text-[9px] tracking-widest uppercase mb-1" style={{ color: 'rgba(201,168,76,0.5)' }}>{item.label}</p>
                    <p className="font-body text-sm" style={{ color: 'rgba(250,248,243,0.7)' }}>{item.val}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3 reveal" style={{ transitionDelay: '0.2s', background: 'rgba(26,17,8,0.7)', border: '1px solid rgba(201,168,76,0.15)', padding: '40px' }}>
            {submitted ? (
              <div className="flex flex-col items-center justify-center h-full min-h-[500px] text-center py-16">
                <div className="w-20 h-20 flex items-center justify-center border border-gold mb-8" style={{ borderColor: '#c9a84c' }}>
                  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                    <path d="M6 16L13 23L26 9" stroke="#c9a84c" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
                <h3 className="font-display text-3xl font-light mb-4" style={{ color: '#c9a84c' }}>Your table awaits</h3>
                <p className="font-body text-sm font-light" style={{ color: 'rgba(250,248,243,0.5)', lineHeight: '1.9' }}>
                  We've sent a confirmation to <strong style={{ color: 'rgba(250,248,243,0.8)' }}>{form.email}</strong>.<br />
                  Our team will reach you within 2 hours to confirm details.
                </p>
                <button className="btn-outline mt-10"
                  onClick={() => { setSubmitted(false); setForm({ name:'',email:'',phone:'',date:'',time:'',guests:'',occasion:'',notes:'' }) }}>
                  Make Another Reservation
                </button>
              </div>
            ) : (
              <>
                <h3 className="font-display text-2xl font-light mb-8" style={{ letterSpacing: '-0.01em' }}>Reserve a Table</h3>

                {error && (
                  <div className="mb-6 p-4 border" style={{ borderColor: 'rgba(226,75,74,0.4)', background: 'rgba(226,75,74,0.08)' }}>
                    <p className="font-body text-sm" style={{ color: '#E24B4A' }}>⚠ {error}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="font-body text-[9px] tracking-widest uppercase block mb-2" style={{ color: 'rgba(201,168,76,0.6)' }}>Full Name *</label>
                      <input name="name" value={form.name} onChange={handleChange} required placeholder="Your name" className="form-field" />
                    </div>
                    <div>
                      <label className="font-body text-[9px] tracking-widest uppercase block mb-2" style={{ color: 'rgba(201,168,76,0.6)' }}>Email *</label>
                      <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="your@email.com" className="form-field" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="font-body text-[9px] tracking-widest uppercase block mb-2" style={{ color: 'rgba(201,168,76,0.6)' }}>Phone</label>
                      <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 00000 00000" className="form-field" />
                    </div>
                    <div>
                      <label className="font-body text-[9px] tracking-widest uppercase block mb-2" style={{ color: 'rgba(201,168,76,0.6)' }}>Number of Guests *</label>
                      <select name="guests" value={form.guests} onChange={handleChange} required className="form-field">
                        <option value="">Select guests</option>
                        {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} {n===1?'guest':'guests'}</option>)}
                        <option value="9">9+ (private event)</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="font-body text-[9px] tracking-widest uppercase block mb-2" style={{ color: 'rgba(201,168,76,0.6)' }}>Date *</label>
                      <input name="date" type="date" value={form.date} onChange={handleChange} required className="form-field" min={new Date().toISOString().split('T')[0]} />
                    </div>
                    <div>
                      <label className="font-body text-[9px] tracking-widest uppercase block mb-2" style={{ color: 'rgba(201,168,76,0.6)' }}>Preferred Time *</label>
                      <select name="time" value={form.time} onChange={handleChange} required className="form-field">
                        <option value="">Select time</option>
                        {times.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="font-body text-[9px] tracking-widest uppercase block mb-2" style={{ color: 'rgba(201,168,76,0.6)' }}>Occasion (Optional)</label>
                    <select name="occasion" value={form.occasion} onChange={handleChange} className="form-field">
                      <option value="">Select occasion</option>
                      {['Birthday','Anniversary','Business Meeting','Date','Celebration','Cupping Session','Other'].map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="font-body text-[9px] tracking-widest uppercase block mb-2" style={{ color: 'rgba(201,168,76,0.6)' }}>Special Requests</label>
                    <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} placeholder="Dietary requirements, seating preferences, allergies..." className="form-field resize-none" />
                  </div>

                  <button type="submit" disabled={loading} className="btn-gold mt-2 flex items-center justify-center gap-3">
                    {loading ? (
                      <><svg className="animate-spin" width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <circle cx="8" cy="8" r="6" stroke="rgba(15,10,6,0.4)" strokeWidth="2"/>
                        <path d="M8 2 A6 6 0 0 1 14 8" stroke="#0f0a06" strokeWidth="2" strokeLinecap="round"/>
                      </svg>Confirming...</>
                    ) : 'Confirm Reservation'}
                  </button>
                  <p className="font-body text-[10px] text-center mt-1" style={{ color: 'rgba(250,248,243,0.25)' }}>
                    We confirm within 2 hours · Cancellation free up to 24h prior
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
