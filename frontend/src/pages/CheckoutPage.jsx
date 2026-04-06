import React, { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, MapPin, Phone, Truck, Building2, CreditCard, Banknote, ChevronDown, X, CheckCircle, Trash2 } from 'lucide-react'
import '@fontsource/manrope'
import '@fontsource/sail'
import { useUser } from '../components/UserContext'

const WILAYAS = [
  'Adrar','Chlef','Laghouat','Oum El Bouaghi','Batna','Béjaïa','Biskra','Béchar',
  'Blida','Bouira','Tamanrasset','Tébessa','Tlemcen','Tiaret','Tizi Ouzou','Alger',
  'Djelfa','Jijel','Sétif','Saïda','Skikda','Sidi Bel Abbès','Annaba','Guelma',
  'Constantine','Médéa','Mostaganem','M\'Sila','Mascara','Ouargla','Oran','El Bayadh',
  'Illizi','Bordj Bou Arréridj','Boumerdès','El Tarf','Tindouf','Tissemsilt',
  'El Oued','Khenchela','Souk Ahras','Tipaza','Mila','Aïn Defla','Naâma',
  'Aïn Témouchent','Ghardaïa','Relizane','Timimoun','Bordj Badji Mokhtar',
  'Ouled Djellal','Béni Abbès','In Salah','In Guezzam','Touggourt','Djanet',
  'El M\'Ghair','El Meniaa',
]

const fmt = (n) => Math.round(n).toLocaleString('fr-DZ') + ' DZD'
const itemFinalPrice = (item) => item.discount > 0 ? item.price * (1 - item.discount / 100) : item.price

const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: '12px',
  border: '1.5px solid #E0DDD6', backgroundColor: 'white',
  fontSize: '13px', fontFamily: 'Manrope, sans-serif', color: '#2d3a2e',
  outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
}

// ── Wilaya Dropdown (same as ProductPage) ─────────────────────────────────────
const WilayaDropdown = ({ value, onChange, error }) => {
  const [open, setOpen]     = useState(false)
  const [search, setSearch] = useState('')
  const ref      = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setSearch('') } }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filtered = WILAYAS.filter(w => w.toLowerCase().includes(search.toLowerCase()))

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button type='button' onClick={() => { setOpen(o => !o); setTimeout(() => inputRef.current?.focus(), 50) }}
        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '11px 14px', borderRadius: '12px', border: `1.5px solid ${error ? '#e74c3c' : open ? '#3A5A40' : '#E0DDD6'}`, backgroundColor: 'white', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', fontSize: '13px', color: value ? '#2d3a2e' : '#aaa', fontWeight: value ? '600' : '400', textAlign: 'left' }}>
        <MapPin size={13} color='#aaa' style={{ flexShrink: 0 }} />
        <span style={{ flex: 1 }}>{value || 'Select wilaya…'}</span>
        <ChevronDown size={13} color='#aaa' style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s', flexShrink: 0 }} />
      </button>
      {open && (
        <div style={{ position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, backgroundColor: 'white', borderRadius: '14px', border: '1.5px solid #E0DDD6', boxShadow: '0 8px 28px rgba(0,0,0,0.12)', zIndex: 200, overflow: 'hidden' }}>
          <div style={{ padding: '8px 8px 4px', borderBottom: '1px solid #F0EDE8' }}>
            <input ref={inputRef} value={search} onChange={e => setSearch(e.target.value)} placeholder='Search wilaya…'
              style={{ width: '100%', padding: '7px 10px', borderRadius: '8px', border: '1.5px solid #E0DDD6', fontSize: '12px', fontFamily: 'Manrope, sans-serif', color: '#2d3a2e', outline: 'none', boxSizing: 'border-box' }} />
          </div>
          <div style={{ maxHeight: '200px', overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: '#E0DDD6 transparent' }}>
            {filtered.map(w => (
              <button key={w} type='button' onMouseDown={() => { onChange(w); setOpen(false); setSearch('') }}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', textAlign: 'left', padding: '9px 14px', border: 'none', cursor: 'pointer', fontSize: '13px', fontFamily: 'Manrope, sans-serif', fontWeight: w === value ? '700' : '500', backgroundColor: w === value ? 'rgba(58,90,64,0.08)' : 'transparent', color: w === value ? '#3A5A40' : '#444' }}
                onMouseEnter={e => { if (w !== value) e.currentTarget.style.backgroundColor = '#F5F2EC' }}
                onMouseLeave={e => { if (w !== value) e.currentTarget.style.backgroundColor = 'transparent' }}>
                {w} {w === value && <span style={{ color: '#3A5A40' }}>✓</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Card Payment Modal ─────────────────────────────────────────────────────────
const CardPaymentModal = ({ total, onSuccess, onClose }) => {
  const [step, setStep] = useState('form')
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' })

  const formatCardNumber = (v) => v.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim()
  const formatExpiry     = (v) => { const d = v.replace(/\D/g,'').slice(0,4); return d.length > 2 ? d.slice(0,2)+'/'+d.slice(2) : d }
  const canPay = card.number.replace(/\s/g,'').length === 16 && card.expiry.length === 5 && card.cvv.length >= 3 && card.name.trim().length > 2

  const handlePay = () => {
    setStep('processing')
    setTimeout(() => { setStep('done'); setTimeout(onSuccess, 1500) }, 2000)
  }

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div onClick={e => e.stopPropagation()} style={{ backgroundColor: 'white', borderRadius: '24px', width: '100%', maxWidth: '400px', padding: '28px', boxShadow: '0 24px 60px rgba(0,0,0,0.2)', fontFamily: 'Manrope, sans-serif' }}>
        {step === 'processing' && <div style={{ textAlign: 'center', padding: '20px 0' }}><div style={{ fontSize: '48px', marginBottom: '16px' }}>💳</div><p style={{ margin: 0, fontWeight: '700', fontSize: '15px', color: '#2d3a2e' }}>Processing payment…</p></div>}
        {step === 'done'       && <div style={{ textAlign: 'center', padding: '20px 0' }}><CheckCircle size={48} color='#3A5A40' style={{ marginBottom: '16px' }} /><p style={{ margin: 0, fontWeight: '700', fontSize: '15px', color: '#2d3a2e' }}>Payment successful!</p></div>}
        {step === 'form' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#2d3a2e' }}>Card Payment</h3>
              <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={18} color='#aaa' /></button>
            </div>
            <div style={{ backgroundColor: '#f0f8f4', borderRadius: '14px', padding: '14px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '13px', color: '#3A5A40', fontWeight: '600' }}>Total to pay</span>
              <span style={{ fontSize: '18px', fontWeight: '800', color: '#3A5A40' }}>{fmt(total)}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Card Number</label>
                <input value={card.number} onChange={e => setCard(p => ({ ...p, number: formatCardNumber(e.target.value) }))} placeholder='0000 0000 0000 0000' style={inputStyle} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Expiry</label>
                  <input value={card.expiry} onChange={e => setCard(p => ({ ...p, expiry: formatExpiry(e.target.value) }))} placeholder='MM/YY' style={inputStyle} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>CVV</label>
                  <input value={card.cvv} onChange={e => setCard(p => ({ ...p, cvv: e.target.value.replace(/\D/g,'').slice(0,4) }))} placeholder='•••' style={inputStyle} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Cardholder Name</label>
                <input value={card.name} onChange={e => setCard(p => ({ ...p, name: e.target.value }))} placeholder='Name on card' style={inputStyle} />
              </div>
            </div>
            <button onClick={handlePay} disabled={!canPay}
              style={{ width: '100%', marginTop: '20px', padding: '13px', borderRadius: '100px', border: 'none', backgroundColor: canPay ? '#3A5A40' : '#E0DDD6', color: canPay ? 'white' : '#aaa', fontSize: '14px', fontWeight: '700', cursor: canPay ? 'pointer' : 'not-allowed', fontFamily: 'Manrope, sans-serif' }}>
              Pay {fmt(total)}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────
const CheckoutPage = () => {
  const { cart, cartTotal, clearCart, removeFromCart } = useUser()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', phone: '', wilaya: '', delivery: 'desk', address: '', payment: 'cash' })
  const [errors, setErrors]         = useState({})
  const [showCardModal, setShowCardModal] = useState(false)
  const [submitted, setSubmitted]   = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const deliveryFee = form.delivery === 'home' ? 500 : 200
  const total = cartTotal + deliveryFee

  const validate = () => {
    const e = {}
    if (!form.name.trim())        e.name    = 'Required'
    if (form.phone.length !== 10) e.phone   = 'Must be 10 digits'
    if (!form.wilaya)             e.wilaya  = 'Required'
    if (form.delivery === 'home' && !form.address.trim()) e.address = 'Required for home delivery'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleBuy = () => {
    if (!validate()) return
    if (form.payment === 'card') { setShowCardModal(true) }
    else placeOrder()
  }

  const placeOrder = () => {
    // TODO: POST /api/orders/bulk {
    //   items: cart.map(i => ({ productId: i.id, qty: i.qty })),
    //   customerName: form.name, phone: form.phone,
    //   wilaya: form.wilaya, delivery: form.delivery,
    //   address: form.address, payment: form.payment, total
    // }
    // TODO: POST /api/notifications/shops — notify each unique shop in cart
    clearCart()
    setSubmitted(true)
  }

  // Redirect if cart is empty and not submitted
  if (cart.length === 0 && !submitted) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F2EC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Manrope, sans-serif' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '40px' }}>🛒</p>
        <p style={{ fontSize: '15px', fontWeight: '700', color: '#2d3a2e', margin: '0 0 8px' }}>Your cart is empty</p>
        <Link to='/shop' style={{ color: '#3A5A40', fontWeight: '700', fontSize: '13px' }}>Browse the shop →</Link>
      </div>
    </div>
  )

  // ── Success screen ────────────────────────────────────────────────────────
  if (submitted) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F2EC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Manrope, sans-serif', padding: '40px' }}>
      <div style={{ textAlign: 'center', maxWidth: '440px' }}>
        <div style={{ fontSize: '60px', marginBottom: '16px' }}>🎉</div>
        <h2 style={{ margin: '0 0 10px', fontSize: '1.8rem', fontWeight: '800', color: '#2d3a2e', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>Order Placed!</h2>
        <p style={{ margin: '0 0 20px', fontSize: '14px', color: '#5a6a5c', lineHeight: '1.7' }}>
          Your order has been sent to the shop{cart.length > 0 ? 's' : ''}. You'll receive a confirmation soon.
        </p>
        <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '16px', marginBottom: '20px', border: '1px solid #E0DDD6', textAlign: 'left' }}>
          {[
            ['Delivery', form.delivery === 'home' ? `Home — ${form.wilaya}` : `Desk — ${form.wilaya}`],
            ['Payment',  form.payment === 'card' ? 'Paid by card' : 'Cash on delivery'],
            ['Total',    fmt(total)],
          ].map(([label, value]) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #F5F2EC', fontSize: '13px' }}>
              <span style={{ color: '#888', fontWeight: '600' }}>{label}</span>
              <span style={{ color: '#2d3a2e', fontWeight: '700' }}>{value}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button onClick={() => navigate('/shop')} style={{ padding: '12px 24px', borderRadius: '12px', border: '1.5px solid #E0DDD6', backgroundColor: 'white', color: '#3A5A40', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>
            Continue Shopping
          </button>
          <button onClick={() => navigate('/profile')} style={{ padding: '12px 24px', borderRadius: '12px', border: 'none', backgroundColor: '#3A5A40', color: 'white', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>
            My Orders
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F2EC', fontFamily: 'Manrope, sans-serif', padding: '40px 48px', boxSizing: 'border-box' , marginTop:'-70px'}}>
      <style>{`input:focus,select:focus,textarea:focus{outline:none;border-color:#3A5A40!important;} .opt-btn:hover{border-color:#3A5A40!important;background:rgba(58,90,64,0.04)!important;}`}</style>

      {showCardModal && <CardPaymentModal total={total} onClose={() => setShowCardModal(false)} onSuccess={() => { setShowCardModal(false); placeOrder() }} />}

      <div style={{ maxWidth: '1020px', margin: '0 auto' }}>

        <button onClick={() => navigate('/shop')} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: '#888', fontSize: '13px', fontWeight: '600', cursor: 'pointer', marginBottom: '28px', fontFamily: 'Manrope, sans-serif', padding: 0 }}>
          <ArrowLeft size={15} /> Back to Shop
        </button>

        <h1 style={{ margin: '0 0 24px', fontSize: '2rem', fontWeight: '800', color: '#2d3a2e', letterSpacing: '-0.5px' }}>Checkout</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '28px', alignItems: 'start' }}>

          {/* LEFT — Delivery form */}
          <div style={{ backgroundColor: 'white', borderRadius: '24px', padding: '28px', border: '1px solid #E0DDD6', boxShadow: '0 2px 16px rgba(58,90,64,0.07)' }}>
            <h3 style={{ margin: '0 0 22px', fontSize: '16px', fontWeight: '800', color: '#2d3a2e' }}>Delivery Information</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

              {/* Name + Phone */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Full Name</label>
                  <input value={form.name} onChange={e => set('name', e.target.value)} placeholder='Your full name' style={{ ...inputStyle, borderColor: errors.name ? '#e74c3c' : '#E0DDD6' }} />
                  {errors.name && <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#e74c3c', fontWeight: '600' }}>{errors.name}</p>}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Phone Number</label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={13} color='#aaa' style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input value={form.phone} onChange={e => set('phone', e.target.value.replace(/\D/g,'').slice(0,10))} placeholder='0xxxxxxxxx' inputMode='numeric'
                      style={{ ...inputStyle, paddingLeft: '34px', borderColor: errors.phone ? '#e74c3c' : '#E0DDD6' }} />
                  </div>
                  {errors.phone   && <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#e74c3c', fontWeight: '600' }}>{errors.phone}</p>}
                  {form.phone.length > 0 && form.phone.length < 10 && <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#D4830A', fontWeight: '600' }}>{form.phone.length}/10 digits</p>}
                </div>
              </div>

              {/* Wilaya */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Wilaya</label>
                <WilayaDropdown value={form.wilaya} onChange={v => set('wilaya', v)} error={errors.wilaya} />
                {errors.wilaya && <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#e74c3c', fontWeight: '600' }}>{errors.wilaya}</p>}
              </div>

              {/* Delivery method */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Delivery Method</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {[
                    { value: 'desk', icon: <Building2 size={16} />, label: 'Desk Pickup', sub: '200 DZD' },
                    { value: 'home', icon: <Truck      size={16} />, label: 'Home Delivery', sub: '500 DZD' },
                  ].map(opt => (
                    <button key={opt.value} className='opt-btn' onClick={() => set('delivery', opt.value)}
                      style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px', borderRadius: '14px', border: `1.5px solid ${form.delivery === opt.value ? '#3A5A40' : '#E0DDD6'}`, backgroundColor: form.delivery === opt.value ? 'rgba(58,90,64,0.07)' : 'white', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', transition: 'all 0.15s', textAlign: 'left' }}>
                      <div style={{ color: form.delivery === opt.value ? '#3A5A40' : '#aaa', flexShrink: 0 }}>{opt.icon}</div>
                      <div>
                        <p style={{ margin: 0, fontSize: '13px', fontWeight: '700', color: form.delivery === opt.value ? '#3A5A40' : '#2d3a2e' }}>{opt.label}</p>
                        <p style={{ margin: 0, fontSize: '11px', color: '#aaa' }}>{opt.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Home address */}
              {form.delivery === 'home' && (
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Street Address</label>
                  <textarea value={form.address} onChange={e => set('address', e.target.value)} rows={2} placeholder='Street, building, apartment…'
                    style={{ ...inputStyle, resize: 'none', borderColor: errors.address ? '#e74c3c' : '#E0DDD6' }} />
                  {errors.address && <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#e74c3c', fontWeight: '600' }}>{errors.address}</p>}
                </div>
              )}

              {/* Payment method */}
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Payment Method</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {[
                    { value: 'cash', icon: <Banknote    size={16} />, label: 'Cash', sub: 'Pay on delivery' },
                    { value: 'card', icon: <CreditCard  size={16} />, label: 'Card', sub: 'Pay now online'  },
                  ].map(opt => (
                    <button key={opt.value} className='opt-btn' onClick={() => set('payment', opt.value)}
                      style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px', borderRadius: '14px', border: `1.5px solid ${form.payment === opt.value ? '#3A5A40' : '#E0DDD6'}`, backgroundColor: form.payment === opt.value ? 'rgba(58,90,64,0.07)' : 'white', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', transition: 'all 0.15s', textAlign: 'left' }}>
                      <div style={{ color: form.payment === opt.value ? '#3A5A40' : '#aaa', flexShrink: 0 }}>{opt.icon}</div>
                      <div>
                        <p style={{ margin: 0, fontSize: '13px', fontWeight: '700', color: form.payment === opt.value ? '#3A5A40' : '#2d3a2e' }}>{opt.label}</p>
                        <p style={{ margin: 0, fontSize: '11px', color: '#aaa' }}>{opt.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — Order summary */}
          <div style={{ position: 'sticky', top: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Items */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '20px', border: '1px solid #E0DDD6', boxShadow: '0 2px 12px rgba(58,90,64,0.06)' }}>
              <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: '800', color: '#2d3a2e' }}>Order Summary ({cart.reduce((s,i) => s+i.qty,0)} items)</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {cart.map(item => {
                  const fp = itemFinalPrice(item)
                  return (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '10px', overflow: 'hidden', flexShrink: 0, backgroundColor: '#F5F2EC' }}>
                        <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: '12px', fontWeight: '700', color: '#2d3a2e', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</p>
                        <p style={{ margin: 0, fontSize: '11px', color: '#aaa' }}>×{item.qty} · {fmt(fp)} each</p>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                        <span style={{ fontSize: '13px', fontWeight: '800', color: '#3A5A40' }}>{fmt(fp * item.qty)}</span>
                        <button onClick={() => removeFromCart(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ddd', display: 'flex', padding: 0 }}
                          onMouseEnter={e => e.currentTarget.style.color = '#e74c3c'}
                          onMouseLeave={e => e.currentTarget.style.color = '#ddd'}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Price breakdown + buy */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '20px', border: '1px solid #E0DDD6', boxShadow: '0 2px 12px rgba(58,90,64,0.06)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                {[
                  ['Subtotal',     fmt(cartTotal)],
                  ['Delivery fee', fmt(deliveryFee)],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span style={{ color: '#888', fontWeight: '600' }}>{label}</span>
                    <span style={{ color: '#2d3a2e', fontWeight: '700' }}>{value}</span>
                  </div>
                ))}
                <div style={{ borderTop: '1px solid #E0DDD6', paddingTop: '10px', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '15px', fontWeight: '800', color: '#2d3a2e' }}>Total</span>
                  <span style={{ fontSize: '18px', fontWeight: '800', color: '#3A5A40' }}>{fmt(total)}</span>
                </div>
              </div>

              <button onClick={handleBuy}
                style={{ width: '100%', padding: '14px', borderRadius: '100px', border: 'none', backgroundColor: '#3A5A40', color: 'white', fontSize: '14px', fontWeight: '800', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2d4431'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = '#3A5A40'}>
                {form.payment === 'card' ? <><CreditCard size={16} /> Pay {fmt(total)}</> : <>Place Order — {fmt(total)}</>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage