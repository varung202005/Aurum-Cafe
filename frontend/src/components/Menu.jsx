import { useState, useEffect, useRef } from 'react'

const categories = ['All', 'Coffee', 'Teas & Infusions', 'Pastries', 'Brunch']

const items = [
  { id: 1, cat: 'Coffee', name: 'Ethiopian Yirgacheffe', origin: 'Ethiopia', desc: 'Jasmine, bergamot & dark stone fruit — a floral washed process gem.', price: 680, badge: 'Signature' },
  { id: 2, cat: 'Coffee', name: 'Panama Geisha Pour Over', origin: 'Panama', desc: 'Rare Geisha varietal with delicate peach blossom and white tea notes.', price: 980, badge: 'Rare' },
  { id: 3, cat: 'Coffee', name: 'Aurum Espresso Blend', origin: 'Colombia & Yunnan', desc: 'Dark chocolate, brown sugar, and a silky full-bodied finish.', price: 520, badge: null },
  { id: 4, cat: 'Coffee', name: 'Cold Brew Reserve', origin: 'Guatemala', desc: '18-hour steep — smooth, chocolatey, almost wine-like.', price: 620, badge: 'Popular' },
  { id: 5, cat: 'Coffee', name: 'Malabar Gold', origin: 'India', desc: 'Monsoon-processed Karnataka beans — earthy, full & deeply satisfying.', price: 480, badge: null },
  { id: 6, cat: 'Coffee', name: 'Cortado Dorado', origin: 'Brazil', desc: 'Perfect milk-to-espresso ratio — velvety smooth with a caramel sweetness.', price: 560, badge: null },
  { id: 7, cat: 'Teas & Infusions', name: 'First Flush Darjeeling', origin: 'West Bengal', desc: 'Champagne of teas — light, muscatel and unforgettably fragrant.', price: 580, badge: 'Seasonal' },
  { id: 8, cat: 'Teas & Infusions', name: 'Kashmiri Kahwa', origin: 'Kashmir', desc: 'Green tea with saffron, cardamom, cinnamon and rose petals.', price: 420, badge: null },
  { id: 9, cat: 'Teas & Infusions', name: 'White Peony Silver', origin: 'Fujian, China', desc: 'Rare hand-processed white tea — subtle sweetness, pure and clean.', price: 650, badge: 'Rare' },
  { id: 10, cat: 'Pastries', name: 'Saffron Kouign-Amann', origin: 'House Recipe', desc: 'Caramelised, layered, kissed with Kashmiri saffron butter.', price: 380, badge: 'Bestseller' },
  { id: 11, cat: 'Pastries', name: 'Rose & Pistachio Financier', origin: 'House Recipe', desc: 'Brown butter almond cake with Iranian rose water and pistachio.', price: 340, badge: null },
  { id: 12, cat: 'Pastries', name: 'Cardamom Croissant', origin: 'House Recipe', desc: '72-hour laminated dough filled with cardamom frangipane.', price: 360, badge: 'Popular' },
  { id: 13, cat: 'Brunch', name: 'Avocado & Dukkah Toast', origin: null, desc: 'Sourdough, smashed avocado, house dukkah, soft egg & chilli oil.', price: 780, badge: null },
  { id: 14, cat: 'Brunch', name: 'The Aurum Eggs Benedict', origin: null, desc: 'Free-range poached eggs, truffle hollandaise & prosciutto on brioche.', price: 950, badge: 'Signature' },
  { id: 15, cat: 'Brunch', name: 'Ricotta & Berry Hotcakes', origin: null, desc: 'Light ricotta-whipped pancakes, seasonal compote & crème fraîche.', price: 720, badge: null },
]

const badgeColor = {
  Signature: { bg: 'rgba(201,168,76,0.15)', border: 'rgba(201,168,76,0.5)', color: '#c9a84c' },
  Rare:      { bg: 'rgba(160,124,48,0.15)', border: 'rgba(160,124,48,0.5)', color: '#e4c97a' },
  Popular:   { bg: 'rgba(92,64,37,0.3)',    border: 'rgba(92,64,37,0.6)',   color: 'rgba(250,248,243,0.7)' },
  Bestseller:{ bg: 'rgba(201,168,76,0.2)',  border: 'rgba(201,168,76,0.6)', color: '#c9a84c' },
  Seasonal:  { bg: 'rgba(61,43,24,0.5)',    border: 'rgba(92,64,37,0.5)',   color: 'rgba(250,248,243,0.6)' },
}

export default function Menu({ onAddToCart }) {
  const [active, setActive] = useState('All')
  const [added, setAdded] = useState({})
  const sectionRef = useRef(null)
  const filtered = active === 'All' ? items : items.filter((i) => i.cat === active)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('visible', e.isIntersecting)),
      { threshold: 0.1 }
    )
    sectionRef.current?.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  const handleAdd = (item) => {
    onAddToCart(item)
    setAdded((prev) => ({ ...prev, [item.id]: true }))
    setTimeout(() => setAdded((prev) => ({ ...prev, [item.id]: false })), 1500)
  }

  return (
    <section id="menu" ref={sectionRef} className="py-36 px-6 relative"
      style={{ background: 'linear-gradient(180deg, #0f0a06 0%, #130d07 50%, #0f0a06 100%)' }}>
      <div className="gold-line mb-24 max-w-7xl mx-auto" />
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-20 reveal">
          <p className="font-body text-[10px] tracking-[0.5em] uppercase mb-5" style={{ color: '#c9a84c' }}>Our Menu</p>
          <h2 className="font-display font-light" style={{ fontSize: 'clamp(2.5rem, 6vw, 5rem)', letterSpacing: '-0.02em' }}>
            Crafted with<span className="italic" style={{ color: '#c9a84c' }}> intention</span>
          </h2>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-3 mb-16 reveal" style={{ transitionDelay: '0.1s' }}>
          {categories.map((cat) => (
            <button key={cat} onClick={() => setActive(cat)}
              className="font-body text-xs tracking-[0.2em] uppercase px-6 py-3 transition-all duration-300 border"
              style={{
                background: active === cat ? '#c9a84c' : 'transparent',
                color: active === cat ? '#0f0a06' : 'rgba(250,248,243,0.5)',
                borderColor: active === cat ? '#c9a84c' : 'rgba(201,168,76,0.2)',
              }}>
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-px" style={{ background: 'rgba(201,168,76,0.08)' }}>
          {filtered.map((item, idx) => (
            <div key={item.id} className="menu-card p-8 reveal flex flex-col" style={{ transitionDelay: `${(idx % 6) * 0.07}s` }}>
              <div className="flex items-center justify-between mb-5">
                <span className="font-body text-[9px] tracking-[0.3em] uppercase" style={{ color: 'rgba(201,168,76,0.45)' }}>{item.cat}</span>
                {item.badge && (
                  <span className="font-body text-[9px] tracking-widest uppercase px-3 py-1 border" style={badgeColor[item.badge]}>{item.badge}</span>
                )}
              </div>

              <h3 className="font-display text-xl font-light mb-1" style={{ letterSpacing: '-0.01em' }}>{item.name}</h3>
              {item.origin && (
                <p className="font-body text-[10px] tracking-widest uppercase mb-3" style={{ color: 'rgba(201,168,76,0.5)' }}>{item.origin}</p>
              )}
              <p className="font-body text-sm font-light leading-relaxed mb-6 flex-1" style={{ color: 'rgba(250,248,243,0.45)', lineHeight: '1.7' }}>{item.desc}</p>

              <div className="flex items-center justify-between mt-auto">
                <div className="flex items-baseline gap-1">
                  <span className="font-body text-[10px] tracking-wider" style={{ color: 'rgba(201,168,76,0.5)' }}>₹</span>
                  <span className="font-display text-2xl font-light" style={{ color: '#c9a84c' }}>{item.price}</span>
                </div>
                <button
                  onClick={() => handleAdd(item)}
                  className="font-body text-[9px] tracking-[0.2em] uppercase px-4 py-2 transition-all duration-300 border flex items-center gap-2"
                  style={{
                    borderColor: added[item.id] ? '#5DC99A' : 'rgba(201,168,76,0.25)',
                    color: added[item.id] ? '#5DC99A' : 'rgba(250,248,243,0.4)',
                    background: added[item.id] ? 'rgba(93,201,154,0.08)' : 'transparent',
                  }}
                >
                  {added[item.id] ? (
                    <><span>✓</span> Added</>
                  ) : (
                    <>+ Add to Order</>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-16 reveal">
          <button className="btn-outline">View Full Menu & Seasonal Specials</button>
        </div>
      </div>
    </section>
  )
}
