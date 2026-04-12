import React from 'react'
import { useNavigate } from 'react-router-dom'
import { X, Plus, Minus, ShoppingCart, Trash2, ArrowRight } from 'lucide-react'
import { useUser } from './UserContext'
import { getImageUrl } from '../utils/getImageUrl'

const fmt = (n) => Math.round(n).toLocaleString('fr-DZ') + ' DZD'

const CartDrawer = () => {
  const { cart, cartOpen, setCartOpen, cartTotal, removeFromCart, updateCartQty, clearCart } = useUser()
  const navigate = useNavigate()

  const handleProceed = () => {
    setCartOpen(false)
    navigate('/checkout')
    // TODO: /checkout page uses cart from context — no state passing needed
  }

  return (
    <>
      {/* Backdrop */}
      {cartOpen && (
        <div
          onClick={() => setCartOpen(false)}
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.35)', zIndex: 900, backdropFilter: 'blur(2px)', transition: 'opacity 0.3s' }}
        />
      )}

      {/* Drawer */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: '380px', backgroundColor: '#F5F2EC',
        boxShadow: '-8px 0 40px rgba(0,0,0,0.15)',
        zIndex: 1000, display: 'flex', flexDirection: 'column',
        fontFamily: 'Manrope, sans-serif',
        transform: cartOpen ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.35s cubic-bezier(0.4,0,0.2,1)',
      }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '22px 22px 18px', borderBottom: '1px solid #E0DDD6', backgroundColor: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingCart size={18} color='#3A5A40' />
            <h2 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#2d3a2e' }}>Your Cart</h2>
            {cart.length > 0 && (
              <span style={{ backgroundColor: '#3A5A40', color: 'white', borderRadius: '100px', padding: '2px 8px', fontSize: '11px', fontWeight: '700' }}>
                {cart.reduce((s, i) => s + i.qty, 0)}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {cart.length > 0 && (
              <button onClick={clearCart} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '11px', fontWeight: '700', color: '#c0392b', fontFamily: 'Manrope, sans-serif', padding: 0 }}>
                Clear all
              </button>
            )}
            <button onClick={() => setCartOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: '4px' }}>
              <X size={18} color='#888' />
            </button>
          </div>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px', scrollbarWidth: 'thin', scrollbarColor: '#E0DDD6 transparent' }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#aaa' }}>
              <ShoppingCart size={40} color='#E0DDD6' style={{ marginBottom: '12px' }} />
              <p style={{ margin: 0, fontSize: '14px', fontWeight: '600' }}>Your cart is empty</p>
              <p style={{ margin: '6px 0 0', fontSize: '12px' }}>Add some products from the shop</p>
              <button onClick={() => { setCartOpen(false); navigate('/shop') }}
                style={{ marginTop: '16px', padding: '9px 20px', borderRadius: '100px', border: 'none', backgroundColor: '#3A5A40', color: 'white', fontSize: '12px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>
                Browse Shop
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {cart.map(item => {
                const fp = item.discount > 0 ? item.price * (1 - item.discount / 100) : item.price
                const hasDiscount = item.discount > 0
                return (
                  <div key={item.id} style={{ backgroundColor: 'white', borderRadius: '16px', padding: '14px', display: 'flex', gap: '12px', border: '1px solid #E0DDD6', alignItems: 'center' }}>
                    {/* Image */}
                    <div style={{ width: '60px', height: '60px', borderRadius: '12px', overflow: 'hidden', flexShrink: 0, backgroundColor: '#F5F2EC' }}>
                      <img src={getImageUrl(item.image) || '/placeholder.jpg'} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: '0 0 2px', fontSize: '13px', fontWeight: '700', color: '#2d3a2e', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</p>
                      <span style={{ fontSize: '10px', fontWeight: '700', color: '#3A5A40', backgroundColor: 'rgba(58,90,64,0.09)', padding: '2px 7px', borderRadius: '100px' }}>{item.tag}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                        {hasDiscount && <span style={{ fontSize: '11px', color: '#bbb', textDecoration: 'line-through' }}>{fmt(item.price)}</span>}
                        <span style={{ fontSize: '13px', fontWeight: '800', color: '#3A5A40' }}>{fmt(fp)}</span>
                      </div>
                    </div>

                    {/* Qty + remove */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
                      <button onClick={() => removeFromCart(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: '#e74c3c', display: 'flex' }}>
                        <Trash2 size={13} />
                      </button>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0', border: '1.5px solid #E0DDD6', borderRadius: '8px', overflow: 'hidden' }}>
                        <button onClick={() => updateCartQty(item.id, item.qty - 1)}
                          style={{ width: '28px', height: '28px', border: 'none', backgroundColor: '#F5F2EC', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Minus size={11} color='#3A5A40' />
                        </button>
                        <span style={{ width: '28px', textAlign: 'center', fontSize: '13px', fontWeight: '700', color: '#2d3a2e' }}>{item.qty}</span>
                        <button onClick={() => updateCartQty(item.id, item.qty + 1)}
                          style={{ width: '28px', height: '28px', border: 'none', backgroundColor: '#F5F2EC', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Plus size={11} color='#3A5A40' />
                        </button>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: '700', color: '#888' }}>{fmt(fp * item.qty)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Footer — total + checkout */}
        {cart.length > 0 && (
          <div style={{ padding: '16px 22px 22px', borderTop: '1px solid #E0DDD6', backgroundColor: 'white' }}>
            {/* Breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: '#888', fontWeight: '600' }}>Subtotal ({cart.reduce((s,i) => s+i.qty, 0)} items)</span>
                <span style={{ color: '#2d3a2e', fontWeight: '700' }}>{fmt(cartTotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: '#888', fontWeight: '600' }}>Delivery</span>
                <span style={{ color: '#888', fontWeight: '600' }}>Calculated at checkout</span>
              </div>
              <div style={{ borderTop: '1px solid #E0DDD6', paddingTop: '8px', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '14px', fontWeight: '800', color: '#2d3a2e' }}>Estimated Total</span>
                <span style={{ fontSize: '17px', fontWeight: '800', color: '#3A5A40' }}>{fmt(cartTotal)}</span>
              </div>
            </div>

            <button
              onClick={handleProceed}
              style={{ width: '100%', padding: '14px', borderRadius: '100px', border: 'none', backgroundColor: '#3A5A40', color: 'white', fontSize: '14px', fontWeight: '800', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'background 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2d4431'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#3A5A40'}>
              Proceed to Purchase <ArrowRight size={16} />
            </button>

            <button onClick={() => setCartOpen(false)}
              style={{ width: '100%', marginTop: '8px', padding: '11px', borderRadius: '100px', border: '1.5px solid #E0DDD6', backgroundColor: 'transparent', color: '#888', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  )
}

export default CartDrawer