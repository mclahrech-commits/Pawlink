import React, { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, MapPin, Phone, Truck, Building2, CreditCard, Banknote, Plus, Minus, ShoppingCart, Star, Package, CheckCircle, ChevronRight, ChevronDown, X } from 'lucide-react'
import '@fontsource/manrope'
import '@fontsource/sail'
import { useUser } from '../components/UserContext'
import CartDrawer from '../components/CartDrawer'

// TODO: replace with GET /api/products/:id
const MOCK_PRODUCTS = {
  1:  { id: 1,  name: 'Premium Salmon Kibble',    price: 2800, discount: 15, tag: 'Food',       species: ['Dog','Cat'],  rating: 4.8, reviews: 124, image: '/dogfood.jpg',       description: 'High-protein salmon recipe for shiny coat and healthy joints.', details: 'Made from wild-caught Atlantic salmon. No artificial preservatives, colors or flavors. Rich in Omega-3 and Omega-6 fatty acids for a healthy, shiny coat. Suitable for adult dogs and cats. Available in 2kg, 5kg and 10kg bags.', shop: { id: '1', name: 'Pawlink Pet Shop' } },
  2:  { id: 2,  name: 'Squeaky Plush Elephant',   price: 950,  discount: 0,  tag: 'Toys',       species: ['Dog'],        rating: 4.5, reviews: 87,  image: '/toys.jpg',           description: 'Super soft plush toy with a squeaker inside. Hours of fun.', details: 'Made from pet-safe materials. Double-stitched seams for durability. Interior squeaker keeps dogs engaged. Machine washable. Suitable for small to medium dogs.', shop: { id: '1', name: 'Pawlink Pet Shop' } },
  3:  { id: 3,  name: 'Self-Cleaning Litter Box', price: 6500, discount: 10, tag: 'Essentials',  species: ['Cat'],        rating: 4.7, reviews: 203, image: '/litterbox.jpg',      description: 'Automatic rake system keeps the box clean after every use.', details: 'Automatic raking mechanism triggers 20 minutes after use. Carbon filter controls odors. Compatible with clumping litter only. Easy-clean removable tray. Quiet motor under 40dB.', shop: { id: '1', name: 'Pawlink Pet Shop' } },
  5:  { id: 5,  name: 'Vitamin & Probiotic Mix',  price: 1799, discount: 20, tag: 'Health',      species: ['Dog','Cat'],  rating: 4.9, reviews: 312, image: '/vitamins.jpg',       description: 'Daily supplement for digestion, immunity and coat health.', details: 'Veterinarian formulated. Contains Lactobacillus, Vitamin E, Biotin and Zinc. Sprinkle over food once daily. 90-day supply per container. Suitable for pets over 6 months.', shop: { id: '1', name: 'Pawlink Pet Shop' } },
  7:  { id: 7,  name: 'Orthopedic Dog Bed',       price: 8000, discount: 5,  tag: 'Essentials',  species: ['Dog'],        rating: 4.8, reviews: 178, image: '/carrier.jpg',        description: 'Memory foam base with waterproof cover. Joint-support design.', details: '4-inch memory foam base with orthopedic support. Removable, machine-washable cover. Non-slip bottom. Waterproof inner liner. Available in S/M/L/XL.', shop: { id: '1', name: 'Pawlink Pet Shop' } },
}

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

const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: '12px',
  border: '1.5px solid #E0DDD6', backgroundColor: 'white',
  fontSize: '13px', fontFamily: 'Manrope, sans-serif', color: '#2d3a2e',
  outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
}

const finalPrice = (price, discount) =>
  discount > 0 ? price * (1 - discount / 100) : price

const fmt = (n) => Math.round(n).toLocaleString('fr-DZ') + ' DZD'

// ── Card Payment Simulation Modal ─────────────────────────────────────────────
const CardPaymentModal = ({ total, onSuccess, onClose }) => {
  const [step, setStep] = useState('form') // form | processing | done
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' })

  const formatCardNumber = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
  const formatExpiry = (v) => {
    const digits = v.replace(/\D/g, '').slice(0, 4)
    return digits.length > 2 ? digits.slice(0,2) + '/' + digits.slice(2) : digits
  }

  const canPay = card.number.replace(/\s/g,'').length === 16 && card.expiry.length === 5 && card.cvv.length >= 3 && card.name.trim().length > 2

  const handlePay = () => {
    setStep('processing')
    setTimeout(() => { setStep('done'); setTimeout(onSuccess, 1500) }, 2000)
  }

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div onClick={e => e.stopPropagation()} style={{ backgroundColor: 'white', borderRadius: '24px', width: '100%', maxWidth: '400px', padding: '28px', boxShadow: '0 24px 60px rgba(0,0,0,0.2)', fontFamily: 'Manrope, sans-serif' }}>
        {step === 'processing' && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>💳</div>
            <p style={{ margin: 0, fontWeight: '700', fontSize: '15px', color: '#2d3a2e' }}>Processing payment…</p>
            <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#888' }}>Please wait</p>
          </div>
        )}
        {step === 'done' && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <CheckCircle size={48} color='#3A5A40' style={{ marginBottom: '16px' }} />
            <p style={{ margin: 0, fontWeight: '700', fontSize: '15px', color: '#2d3a2e' }}>Payment successful!</p>
          </div>
        )}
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


// ── Custom Wilaya Dropdown ─────────────────────────────────────────────────────
const WilayaDropdown = ({ value, onChange, error }) => {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setSearch('') } }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filtered = WILAYAS.filter(w => w.toLowerCase().includes(search.toLowerCase()))

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      {/* Trigger */}
      <button
        type='button'
        onClick={() => { setOpen(o => !o); setTimeout(() => inputRef.current?.focus(), 50) }}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: '8px',
          padding: '11px 14px', borderRadius: '12px',
          border: `1.5px solid ${error ? '#e74c3c' : open ? '#3A5A40' : '#E0DDD6'}`,
          backgroundColor: 'white', cursor: 'pointer', fontFamily: 'Manrope, sans-serif',
          fontSize: '13px', color: value ? '#2d3a2e' : '#aaa', fontWeight: value ? '600' : '400',
          textAlign: 'left', transition: 'border-color 0.2s',
        }}>
        <MapPin size={13} color='#aaa' style={{ flexShrink: 0 }} />
        <span style={{ flex: 1 }}>{value || 'Select wilaya…'}</span>
        <ChevronDown size={13} color='#aaa' style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s', flexShrink: 0 }} />
      </button>

      {/* Dropdown panel */}
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0,
          backgroundColor: 'white', borderRadius: '14px',
          border: '1.5px solid #E0DDD6', boxShadow: '0 8px 28px rgba(0,0,0,0.12)',
          zIndex: 200, overflow: 'hidden',
        }}>
          {/* Search inside dropdown */}
          <div style={{ padding: '8px 8px 4px', borderBottom: '1px solid #F0EDE8' }}>
            <input
              ref={inputRef}
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder='Search wilaya…'
              style={{ width: '100%', padding: '7px 10px', borderRadius: '8px', border: '1.5px solid #E0DDD6', fontSize: '12px', fontFamily: 'Manrope, sans-serif', color: '#2d3a2e', outline: 'none', boxSizing: 'border-box' }}
            />
          </div>
          {/* Options */}
          <div style={{ maxHeight: '200px', overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: '#E0DDD6 transparent' }}>
            {filtered.length === 0 ? (
              <p style={{ margin: 0, padding: '12px 14px', fontSize: '12px', color: '#aaa', textAlign: 'center' }}>No results</p>
            ) : filtered.map(w => (
              <button
                key={w}
                type='button'
                onMouseDown={() => { onChange(w); setOpen(false); setSearch('') }}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  width: '100%', textAlign: 'left', padding: '9px 14px',
                  border: 'none', cursor: 'pointer', fontSize: '13px',
                  fontFamily: 'Manrope, sans-serif',
                  fontWeight: w === value ? '700' : '500',
                  backgroundColor: w === value ? 'rgba(58,90,64,0.08)' : 'transparent',
                  color: w === value ? '#3A5A40' : '#444',
                  transition: 'background 0.1s',
                }}
                onMouseEnter={e => { if (w !== value) e.currentTarget.style.backgroundColor = '#F5F2EC' }}
                onMouseLeave={e => { if (w !== value) e.currentTarget.style.backgroundColor = 'transparent' }}
              >
                {w}
                {w === value && <span style={{ color: '#3A5A40', fontSize: '12px' }}>✓</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────────
const ProductPage = () => {
  const { addToCart, setCartOpen } = useUser()
  const { id } = useParams()
  const navigate = useNavigate()
  const product = MOCK_PRODUCTS[id]

  const [qty, setQty] = useState(1)
  const [form, setForm] = useState({
    name: '', phone: '', wilaya: '', delivery: 'desk', address: '', payment: 'cash',
  })
  const [showCardModal, setShowCardModal] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [errors, setErrors] = useState({})

  if (!product) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F2EC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Manrope, sans-serif' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '40px' }}>🛍️</p>
        <p style={{ color: '#888' }}>Product not found.</p>
        <Link to='/shop' style={{ color: '#3A5A40', fontWeight: '700' }}>Back to Shop</Link>
      </div>
    </div>
  )

  const fp = finalPrice(product.price, product.discount)
  const hasDiscount = product.discount > 0
  const deliveryFee = form.delivery === 'home' ? 500 : 200
  const total = fp * qty + deliveryFee
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const validate = () => {
    const e = {}
    if (!form.name.trim())   e.name   = 'Required'
    if (form.phone.length !== 10) e.phone = 'Must be 10 digits'
    if (!form.wilaya)        e.wilaya = 'Required'
    if (form.delivery === 'home' && !form.address.trim()) e.address = 'Required for home delivery'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleBuy = () => {
    if (!validate()) return
    if (form.payment === 'card') {
      setShowCardModal(true)
    } else {
      placeOrder()
    }
  }

  const placeOrder = () => {
    // TODO: POST /api/orders {
    //   productId: product.id, productName: product.name,
    //   shopId: product.shop.id, qty, total,
    //   customerName: form.name, phone: form.phone,
    //   wilaya: form.wilaya, delivery: form.delivery,
    //   address: form.address, payment: form.payment
    // }
    // TODO: POST /api/notifications/shop/:shopId {
    //   type: 'new_order', message: `New order: ${qty}x ${product.name} from ${form.name}`,
    //   details: { ...form, qty, total }
    // }
    setSubmitted(true)
  }

  if (submitted) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F2EC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Manrope, sans-serif', padding: '40px' }}>
      <div style={{ textAlign: 'center', maxWidth: '440px' }}>
        <div style={{ fontSize: '60px', marginBottom: '16px' }}>🎉</div>
        <h2 style={{ margin: '0 0 10px', fontSize: '1.8rem', fontWeight: '800', color: '#2d3a2e', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>Order Placed!</h2>
        <p style={{ margin: '0 0 8px', fontSize: '14px', color: '#5a6a5c', lineHeight: '1.7' }}>
          Your order of <strong style={{ color: '#3A5A40' }}>{qty}x {product.name}</strong> has been sent to <strong style={{ color: '#3A5A40' }}>{product.shop.name}</strong>.
        </p>
        <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '16px', margin: '20px 0', border: '1px solid #E0DDD6', textAlign: 'left' }}>
          {[
            ['Delivery',  form.delivery === 'home' ? `Home — ${form.wilaya}` : `Desk — ${form.wilaya}`],
            ['Payment',   form.payment === 'card' ? 'Paid by card' : 'Cash on delivery'],
            ['Total',     fmt(total)],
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
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F2EC', fontFamily: 'Manrope, sans-serif', padding: '40px 48px', boxSizing: 'border-box' ,  marginTop:'-70px'}}>
      <style>{`
        input:focus, select:focus, textarea:focus { outline: none; border-color: #3A5A40 !important; }
        .option-btn:hover { border-color: #3A5A40 !important; background-color: rgba(58,90,64,0.04) !important; }
      `}</style>

      {showCardModal && (
        <CardPaymentModal total={total} onClose={() => setShowCardModal(false)} onSuccess={() => { setShowCardModal(false); placeOrder() }} />
      )}

      <div style={{ maxWidth: '1020px', margin: '0 auto' }}>

        {/* Back */}
        <button onClick={() => navigate('/shop')} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: '#888', fontSize: '13px', fontWeight: '600', cursor: 'pointer', marginBottom: '28px', fontFamily: 'Manrope, sans-serif', padding: 0 }}>
          <ArrowLeft size={15} /> Back to Shop
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: '28px', alignItems: 'start' }}>

          {/* LEFT — Product details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* Image + basic info */}
            <div style={{ backgroundColor: 'white', borderRadius: '24px', overflow: 'hidden', border: '1px solid #E0DDD6', boxShadow: '0 2px 16px rgba(58,90,64,0.07)' }}>
              <div style={{ position: 'relative', height: '280px', overflow: 'hidden', backgroundColor: '#F5F2EC' }}>
                <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                {hasDiscount && (
                  <span style={{ position: 'absolute', top: '16px', left: '16px', backgroundColor: '#c0392b', color: 'white', fontSize: '12px', fontWeight: '800', padding: '4px 12px', borderRadius: '100px' }}>-{product.discount}%</span>
                )}
              </div>
              <div style={{ padding: '24px' }}>
                <span style={{ display: 'inline-block', backgroundColor: 'rgba(58,90,64,0.09)', color: '#3A5A40', fontSize: '11px', fontWeight: '700', padding: '3px 12px', borderRadius: '100px', marginBottom: '10px', letterSpacing: '0.3px' }}>{product.tag}</span>
                <h1 style={{ margin: '0 0 8px', fontSize: '1.6rem', fontWeight: '800', color: '#2d3a2e', letterSpacing: '-0.3px' }}>{product.name}</h1>
                <p style={{ margin: '0 0 14px', fontSize: '14px', color: '#5a6a5c', lineHeight: '1.7' }}>{product.description}</p>

                {/* Rating */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '14px' }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={14} fill={i < Math.floor(product.rating) ? '#D4830A' : 'none'} color='#D4830A' />
                  ))}
                  <span style={{ fontSize: '13px', fontWeight: '700', color: '#2d3a2e' }}>{product.rating}</span>
                  <span style={{ fontSize: '13px', color: '#aaa' }}>({product.reviews} reviews)</span>
                </div>

                {/* Price */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {hasDiscount && <span style={{ fontSize: '14px', color: '#bbb', textDecoration: 'line-through' }}>{fmt(product.price)}</span>}
                  <span style={{ fontSize: '24px', fontWeight: '800', color: '#3A5A40' }}>{fmt(fp)}</span>
                  {hasDiscount && <span style={{ fontSize: '12px', fontWeight: '700', color: '#c0392b', backgroundColor: 'rgba(192,57,43,0.08)', padding: '3px 10px', borderRadius: '100px' }}>Save {fmt(product.price - fp)}</span>}
                </div>
              </div>
            </div>

            {/* Product details */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '22px', border: '1px solid #E0DDD6', boxShadow: '0 2px 12px rgba(58,90,64,0.05)' }}>
              <h3 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: '800', color: '#2d3a2e', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Package size={15} color='#3A5A40' /> Product Details
              </h3>
              <p style={{ margin: 0, fontSize: '13px', color: '#5a6a5c', lineHeight: '1.8' }}>{product.details}</p>
            </div>

            {/* Shop info */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '18px 22px', border: '1px solid #E0DDD6', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ margin: '0 0 2px', fontSize: '11px', color: '#aaa', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Sold by</p>
                <p style={{ margin: 0, fontSize: '14px', fontWeight: '700', color: '#3A5A40' }}>{product.shop.name}</p>
              </div>
              <Link to={`/petshop/${product.shop.id}`} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', fontWeight: '700', color: '#3A5A40', textDecoration: 'none' }}>
                Visit Shop <ChevronRight size={14} />
              </Link>
            </div>
          </div>

          {/* RIGHT — Order form */}
          <div style={{ position: 'sticky', top: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* Quantity + price summary */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '22px', border: '1px solid #E0DDD6', boxShadow: '0 2px 16px rgba(58,90,64,0.07)' }}>
              <h3 style={{ margin: '0 0 16px', fontSize: '15px', fontWeight: '800', color: '#2d3a2e' }}>Your Order</h3>

              {/* Quantity selector */}
              <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Quantity</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0', marginBottom: '18px', width: 'fit-content', border: '1.5px solid #E0DDD6', borderRadius: '12px', overflow: 'hidden' }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ width: '40px', height: '40px', border: 'none', backgroundColor: '#F5F2EC', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Minus size={14} color='#3A5A40' />
                </button>
                <span style={{ width: '48px', textAlign: 'center', fontSize: '15px', fontWeight: '800', color: '#2d3a2e' }}>{qty}</span>
                <button onClick={() => setQty(q => q + 1)} style={{ width: '40px', height: '40px', border: 'none', backgroundColor: '#F5F2EC', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Plus size={14} color='#3A5A40' />
                </button>
              </div>

              {/* Price breakdown */}
              <div style={{ backgroundColor: '#F5F2EC', borderRadius: '14px', padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  ['Unit price',    fmt(fp)],
                  ['Quantity',      `× ${qty}`],
                  ['Delivery fee',  fmt(deliveryFee)],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                    <span style={{ color: '#888', fontWeight: '600' }}>{label}</span>
                    <span style={{ color: '#2d3a2e', fontWeight: '700' }}>{value}</span>
                  </div>
                ))}
                <div style={{ borderTop: '1px solid #E0DDD6', paddingTop: '8px', display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '13px', fontWeight: '800', color: '#2d3a2e' }}>Total</span>
                  <span style={{ fontSize: '16px', fontWeight: '800', color: '#3A5A40' }}>{fmt(total)}</span>
                </div>
              </div>
            </div>

            {/* Order form */}
            <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '22px', border: '1px solid #E0DDD6', boxShadow: '0 2px 16px rgba(58,90,64,0.07)' }}>
              <h3 style={{ margin: '0 0 18px', fontSize: '15px', fontWeight: '800', color: '#2d3a2e' }}>Delivery Info</h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

                {/* Name */}
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Full Name</label>
                  <input value={form.name} onChange={e => set('name', e.target.value)} placeholder='Your full name' style={{ ...inputStyle, borderColor: errors.name ? '#e74c3c' : '#E0DDD6' }} />
                  {errors.name && <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#e74c3c', fontWeight: '600' }}>{errors.name}</p>}
                </div>

                {/* Phone */}
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Phone Number</label>
                  <div style={{ position: 'relative' }}>
                    <Phone size={13} color='#aaa' style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      value={form.phone}
                      onChange={e => set('phone', e.target.value.replace(/\D/g,'').slice(0,10))}
                      placeholder='0xxxxxxxxx' inputMode='numeric'
                      style={{ ...inputStyle, paddingLeft: '34px', borderColor: errors.phone ? '#e74c3c' : '#E0DDD6' }}
                    />
                  </div>
                  {errors.phone && <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#e74c3c', fontWeight: '600' }}>{errors.phone}</p>}
                  {form.phone.length > 0 && form.phone.length < 10 && <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#D4830A', fontWeight: '600' }}>{form.phone.length}/10 digits</p>}
                </div>

                {/* Wilaya */}
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Wilaya</label>
                  <WilayaDropdown value={form.wilaya} onChange={v => set('wilaya', v)} error={errors.wilaya} />
                  {errors.wilaya && <p style={{ margin: '4px 0 0', fontSize: '11px', color: '#e74c3c', fontWeight: '600' }}>{errors.wilaya}</p>}
                </div>

                {/* Delivery type */}
                <div>
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Delivery Method</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {[
                      { value: 'desk', icon: <Building2 size={15} />, label: 'Desk', sub: 'Pickup point' },
                      { value: 'home', icon: <Truck size={15} />,     label: 'Home', sub: 'Door delivery' },
                    ].map(opt => (
                      <button key={opt.value} className='option-btn' onClick={() => set('delivery', opt.value)}
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px', padding: '12px', borderRadius: '12px', border: `1.5px solid ${form.delivery === opt.value ? '#3A5A40' : '#E0DDD6'}`, backgroundColor: form.delivery === opt.value ? 'rgba(58,90,64,0.07)' : 'white', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', transition: 'all 0.15s' }}>
                        <div style={{ color: form.delivery === opt.value ? '#3A5A40' : '#888' }}>{opt.icon}</div>
                        <span style={{ fontSize: '13px', fontWeight: '700', color: form.delivery === opt.value ? '#3A5A40' : '#2d3a2e' }}>{opt.label}</span>
                        <span style={{ fontSize: '11px', color: '#aaa' }}>{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Home address — only if home delivery */}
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
                  <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: '#888', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.6px' }}>Payment</label>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    {[
                      { value: 'cash', icon: <Banknote size={15} />,    label: 'Cash',   sub: 'Pay on delivery' },
                      { value: 'card', icon: <CreditCard size={15} />,  label: 'Card',   sub: 'Pay now' },
                    ].map(opt => (
                      <button key={opt.value} className='option-btn' onClick={() => set('payment', opt.value)}
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '4px', padding: '12px', borderRadius: '12px', border: `1.5px solid ${form.payment === opt.value ? '#3A5A40' : '#E0DDD6'}`, backgroundColor: form.payment === opt.value ? 'rgba(58,90,64,0.07)' : 'white', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', transition: 'all 0.15s' }}>
                        <div style={{ color: form.payment === opt.value ? '#3A5A40' : '#888' }}>{opt.icon}</div>
                        <span style={{ fontSize: '13px', fontWeight: '700', color: form.payment === opt.value ? '#3A5A40' : '#2d3a2e' }}>{opt.label}</span>
                        <span style={{ fontSize: '11px', color: '#aaa' }}>{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Buy button */}
                <button onClick={handleBuy}
                  style={{ width: '100%', padding: '14px', borderRadius: '100px', border: 'none', backgroundColor: '#3A5A40', color: 'white', fontSize: '14px', fontWeight: '800', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '4px', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2d4431'}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#3A5A40'}>
                  {form.payment === 'card' ? <><CreditCard size={16} /> Pay {fmt(total)}</> : <><ShoppingCart size={16} /> Place Order — {fmt(total)}</>}
                </button>

              </div>
            </div>
          </div>
        </div>
      </div>
      <CartDrawer />
    </div>
  )
}

export default ProductPage