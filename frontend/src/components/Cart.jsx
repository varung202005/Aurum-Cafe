import { useEffect, useRef, useState } from 'react'

function ConfirmationModal({ cart, total, onDone }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // tiny delay so the fade-in triggers after mount
    const t = setTimeout(() => setVisible(true), 10)
    return () => clearTimeout(t)
  }, [])

  return (
    <div
      className="absolute inset-0 z-10 flex items-center justify-center p-8"
      style={{
        background: 'rgba(15,10,6,0.92)',
        backdropFilter: 'blur(6px)',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.4s ease',
      }}
    >
      <div
        className="w-full max-w-sm flex flex-col items-center text-center"
        style={{
          transform: visible ? 'translateY(0)' : 'translateY(16px)',
          transition: 'transform 0.4s ease',
        }}
      >
        {/* Icon */}
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mb-6"
          style={{ border: '1px solid rgba(201,168,76,0.4)', background: 'rgba(201,168,76,0.06)' }}
        >
          <span style={{ fontSize: 28 }}>☕</span>
        </div>

        {/* Title */}
        <h3 className="font-display text-2xl font-light mb-2">Order Received</h3>
        <div className="mb-6" style={{ width: 40, height: 1, background: 'rgba(201,168,76,0.4)', margin: '0 auto 1.5rem' }} />

        {/* Items summary */}
        <div className="w-full mb-6 flex flex-col gap-2">
          {cart.map((item) => (
            <div key={item.id} className="flex justify-between items-baseline">
              <span className="font-body text-sm font-light" style={{ color: 'rgba(250,248,243,0.55)' }}>
                {item.name}
                <span className="ml-2 text-xs" style={{ color: 'rgba(201,168,76,0.5)' }}>×{item.qty}</span>
              </span>
              <span className="font-display text-sm font-light" style={{ color: 'rgba(250,248,243,0.55)' }}>
                ₹{(item.price * item.qty).toLocaleString()}
              </span>
            </div>
          ))}
          <div
            className="flex justify-between items-baseline pt-3 mt-1"
            style={{ borderTop: '1px solid rgba(201,168,76,0.12)' }}
          >
            <span className="font-body text-xs tracking-widest uppercase" style={{ color: 'rgba(250,248,243,0.4)' }}>Total</span>
            <span className="font-display text-xl font-light" style={{ color: '#c9a84c' }}>₹{total.toLocaleString()}</span>
          </div>
        </div>

        {/* Pay at counter message */}
        <div
          className="w-full rounded px-5 py-4 mb-6"
          style={{ background: 'rgba(201,168,76,0.06)', border: '1px solid rgba(201,168,76,0.18)' }}
        >
          <p className="font-body text-xs tracking-widest uppercase mb-1" style={{ color: '#c9a84c' }}>
            Payment
          </p>
          <p className="font-body text-sm font-light leading-relaxed" style={{ color: 'rgba(250,248,243,0.65)' }}>
            Please pay at the counter when your order is ready. Our team will call your name shortly.
          </p>
        </div>

        {/* Done button */}
        <button
          onClick={onDone}
          className="btn-gold w-full"
        >
          Done
        </button>
      </div>
    </div>
  )
}

export default function Cart({ cart, onRemove, onClose, onClear }) {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const panelRef = useRef(null)
  const [ordered, setOrdered] = useState(false)
  const [frozenCart, setFrozenCart] = useState([])
  const [frozenTotal, setFrozenTotal] = useState(0)

  // close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  const handlePlaceOrder = () => {
    // Freeze a snapshot before clearing
    setFrozenCart([...cart])
    setFrozenTotal(total)
    setOrdered(true)
    onClear()
  }

  const handleDone = () => {
    setOrdered(false)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-[200] flex justify-end"
      style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
    >
      <div
        ref={panelRef}
        className="flex flex-col w-full max-w-md h-full relative"
        style={{ background: '#0f0a06', borderLeft: '1px solid rgba(201,168,76,0.2)' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-8 py-6"
          style={{ borderBottom: '1px solid rgba(201,168,76,0.1)' }}
        >
          <div>
            <h2 className="font-display text-2xl font-light">Your Order</h2>
            <p
              className="font-body text-xs tracking-widest uppercase mt-1"
              style={{ color: 'rgba(201,168,76,0.5)' }}
            >
              {cart.length} {cart.length === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center border transition-colors duration-200"
            style={{ borderColor: 'rgba(201,168,76,0.25)', color: 'rgba(250,248,243,0.5)' }}
          >
            ✕
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-8 py-6 flex flex-col gap-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="text-5xl mb-6">☕</div>
              <p
                className="font-display italic text-xl font-light mb-2"
                style={{ color: 'rgba(250,248,243,0.4)' }}
              >
                Your order is empty
              </p>
              <p className="font-body text-xs" style={{ color: 'rgba(250,248,243,0.25)' }}>
                Add items from the menu to begin
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-4 pb-4"
                style={{ borderBottom: '1px solid rgba(201,168,76,0.08)' }}
              >
                <div className="flex-1">
                  <p className="font-display text-base font-light">{item.name}</p>
                  {item.origin && (
                    <p
                      className="font-body text-[10px] tracking-widest uppercase mt-0.5"
                      style={{ color: 'rgba(201,168,76,0.4)' }}
                    >
                      {item.origin}
                    </p>
                  )}
                  <div className="flex items-center gap-3 mt-2">
                    <button
                      onClick={() => onRemove(item.id, -1)}
                      className="w-6 h-6 flex items-center justify-center border text-sm"
                      style={{ borderColor: 'rgba(201,168,76,0.3)', color: '#c9a84c' }}
                    >−</button>
                    <span className="font-body text-sm w-4 text-center">{item.qty}</span>
                    <button
                      onClick={() => onRemove(item.id, 1)}
                      className="w-6 h-6 flex items-center justify-center border text-sm"
                      style={{ borderColor: 'rgba(201,168,76,0.3)', color: '#c9a84c' }}
                    >+</button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-display text-lg font-light" style={{ color: '#c9a84c' }}>
                    ₹{(item.price * item.qty).toLocaleString()}
                  </p>
                  <button
                    onClick={() => onRemove(item.id, -99)}
                    className="font-body text-[9px] tracking-widest uppercase mt-1"
                    style={{ color: 'rgba(250,248,243,0.25)' }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="px-8 py-6" style={{ borderTop: '1px solid rgba(201,168,76,0.1)' }}>
            <div className="flex justify-between items-baseline mb-6">
              <span
                className="font-body text-xs tracking-widest uppercase"
                style={{ color: 'rgba(250,248,243,0.5)' }}
              >
                Total
              </span>
              <span className="font-display text-3xl font-light" style={{ color: '#c9a84c' }}>
                ₹{total.toLocaleString()}
              </span>
            </div>
            <button className="btn-gold w-full mb-3" onClick={handlePlaceOrder}>
              Place Order
            </button>
            <button
              onClick={onClear}
              className="font-body text-[10px] tracking-widest uppercase w-full text-center py-2 transition-colors"
              style={{ color: 'rgba(250,248,243,0.25)' }}
            >
              Clear Order
            </button>
          </div>
        )}

        {/* In-UI confirmation overlay — slides in over the panel */}
        {ordered && (
          <ConfirmationModal
            cart={frozenCart}
            total={frozenTotal}
            onDone={handleDone}
          />
        )}
      </div>
    </div>
  )
}