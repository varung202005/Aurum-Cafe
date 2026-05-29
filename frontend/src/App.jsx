import { useState } from 'react'
import './index.css'
import Cursor from './components/Cursor'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Story from './components/Story'
import Menu from './components/Menu'
import Experience from './components/Experience'
import Gallery from './components/Gallery'
import Testimonials from './components/Testimonials'
import Reserve from './components/Reserve'
import Footer from './components/Footer'
import Cart from './components/Cart'

export default function App() {
  const [cart, setCart] = useState([])
  const [cartOpen, setCartOpen] = useState(false)

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id)
      if (existing) return prev.map((i) => i.id === item.id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { ...item, qty: 1 }]
    })
    setCartOpen(true)
  }

  const updateQty = (id, delta) => {
    setCart((prev) => {
      if (delta <= -99) return prev.filter((i) => i.id !== id)
      const updated = prev.map((i) => i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i)
      return updated.filter((i) => i.qty > 0)
    })
  }

  const totalItems = cart.reduce((s, i) => s + i.qty, 0)

  return (
    <div className="relative">
      <div className="grain" />
      <Cursor />
      <Navbar cartCount={totalItems} onCartOpen={() => setCartOpen(true)} />
      <main>
        <Hero />
        <Story />
        <Menu onAddToCart={addToCart} />
        <Experience />
        <Gallery />
        <Testimonials />
        <Reserve />
      </main>
      <Footer />
      {cartOpen && (
        <Cart
          cart={cart}
          onRemove={updateQty}
          onClose={() => setCartOpen(false)}
          onClear={() => setCart([])}
        />
      )}
    </div>
  )
}
