// CheckoutPage.jsx
import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, MapPin, Phone, Truck, Building2, CreditCard, Banknote, ChevronDown, X, CheckCircle, Trash2 } from 'lucide-react'
import '@fontsource/manrope'
import '@fontsource/sail'
import { useUser } from '../components/UserContext'
import { getImageUrl } from '../utils/getImageUrl'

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

const WilayaDropdown = ({ value, onChange, error }) => {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = React.useRef(null)
  const inputRef = React.useRef(null)

  React.useEffect(() => {
    const handler = (e) => { 
      if (ref.current && !ref.current.contains(e.target)) { 
        setOpen(false); 
        setSearch('') 
      } 
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filtered = WILAYAS.filter(w => w.toLowerCase().includes(search.toLowerCase()))

  return (
    <div ref={ref} className="wilaya-dropdown">
      <button 
        type='button' 
        onClick={() => { setOpen(o => !o); setTimeout(() => inputRef.current?.focus(), 50) }}
        className={`wilaya-btn ${error ? 'error' : ''} ${open ? 'open' : ''}`}
      >
        <MapPin size={13} color='#aaa' />
        <span className="wilaya-text">{value || 'Select wilaya…'}</span>
        <ChevronDown size={13} color='#aaa' className={open ? 'rotate' : ''} />
      </button>
      {open && (
        <div className="wilaya-menu">
          <div className="wilaya-search">
            <input 
              ref={inputRef} 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder='Search wilaya…'
            />
          </div>
          <div className="wilaya-list">
            {filtered.map(w => (
              <button 
                key={w} 
                type='button' 
                onMouseDown={() => { onChange(w); setOpen(false); setSearch('') }}
                className={`wilaya-option ${w === value ? 'selected' : ''}`}
              >
                {w} {w === value && <span>✓</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const CardPaymentModal = ({ total, onSuccess, onClose }) => {
  const [step, setStep] = useState('form')
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' })

  const formatCardNumber = (v) => v.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim()
  const formatExpiry = (v) => { 
    const d = v.replace(/\D/g,'').slice(0,4); 
    return d.length > 2 ? d.slice(0,2)+'/'+d.slice(2) : d 
  }
  const canPay = card.number.replace(/\s/g,'').length === 16 && card.expiry.length === 5 && card.cvv.length >= 3 && card.name.trim().length > 2

  const handlePay = () => {
    setStep('processing')
    setTimeout(() => { setStep('done'); setTimeout(onSuccess, 1500) }, 2000)
  }

  return (
    <div onClick={onClose} className="modal-overlay">
      <div onClick={e => e.stopPropagation()} className="modal-content card-modal">
        {step === 'processing' && (
          <div className="modal-processing">
            <div className="processing-icon">💳</div>
            <p>Processing payment…</p>
          </div>
        )}
        {step === 'done' && (
          <div className="modal-success">
            <CheckCircle size={48} color='#3A5A40' />
            <p>Payment successful!</p>
          </div>
        )}
        {step === 'form' && (
          <>
            <div className="modal-header">
              <h3>Card Payment</h3>
              <button onClick={onClose}><X size={18} /></button>
            </div>
            <div className="payment-total">
              <span>Total to pay</span>
              <span>{fmt(total)}</span>
            </div>
            <div className="card-form">
              <div className="form-group">
                <label>Card Number</label>
                <input 
                  value={card.number} 
                  onChange={e => setCard(p => ({ ...p, number: formatCardNumber(e.target.value) }))} 
                  placeholder='0000 0000 0000 0000' 
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Expiry</label>
                  <input 
                    value={card.expiry} 
                    onChange={e => setCard(p => ({ ...p, expiry: formatExpiry(e.target.value) }))} 
                    placeholder='MM/YY' 
                  />
                </div>
                <div className="form-group">
                  <label>CVV</label>
                  <input 
                    value={card.cvv} 
                    onChange={e => setCard(p => ({ ...p, cvv: e.target.value.replace(/\D/g,'').slice(0,4) }))} 
                    placeholder='•••' 
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Cardholder Name</label>
                <input 
                  value={card.name} 
                  onChange={e => setCard(p => ({ ...p, name: e.target.value }))} 
                  placeholder='Name on card' 
                />
              </div>
            </div>
            <button onClick={handlePay} disabled={!canPay} className="pay-btn">
              Pay {fmt(total)}
            </button>
          </>
        )}
      </div>
    </div>
  )
}

const CheckoutPage = () => {
  console.log("📄 CheckoutPage component rendering");
  const { cart, cartTotal, clearCart, removeFromCart } = useUser()
  const navigate = useNavigate()

  const [form, setForm] = useState({ 
    name: '', 
    phone: '', 
    wilaya: '', 
    delivery: 'desk', 
    address: '', 
    payment: 'cash' 
  })
  const [errors, setErrors] = useState({})
  const [showCardModal, setShowCardModal] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const deliveryFee = form.delivery === 'home' ? 500 : 200
  const total = cartTotal + deliveryFee

  const validate = () => {
    console.log("🔍 Validating form:", { name: form.name, phone: form.phone, wilaya: form.wilaya, delivery: form.delivery, address: form.address });
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    if (form.phone.length !== 10) e.phone = 'Must be 10 digits'
    if (!form.wilaya) e.wilaya = 'Required'
    if (form.delivery === 'home' && !form.address.trim()) e.address = 'Required for home delivery'
    console.log("❌ Validation errors:", e);
    setErrors(e)
    const isValid = Object.keys(e).length === 0
    console.log("✅ Form valid:", isValid);
    return isValid
  }

  const handleBuy = () => {
    console.log("🛍️ handleBuy called, payment method:", form.payment);
    if (!validate()) return
    if (form.payment === 'card') { 
      console.log("💳 Opening card modal");
      setShowCardModal(true) 
    }
    else {
      console.log("💵 Cash payment - placing order directly");
      placeOrder()
    }
  }

  const placeOrder = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        navigate('/login')
        return
      }

      const shippingAddress =
        form.delivery === 'home'
          ? `${form.address}, ${form.wilaya}`
          : `Desk pickup - ${form.wilaya}`

      const res = await fetch("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ shippingAddress }),
      })

      const data = await res.json()
      if (!data.success) {
        alert(data.message || "Could not place order")
        return
      }

      await clearCart()
      setSubmitted(true)
    } catch (err) {
      console.error("Failed to place checkout order:", err)
      alert("Something went wrong while placing your order")
    }
  }

  if (cart.length === 0 && !submitted) return (
    <div className="checkout-page empty">
      <div className="empty-content">
        <p className="empty-icon">🛒</p>
        <p className="empty-title">Your cart is empty</p>
        <Link to='/shop'>Browse the shop →</Link>
      </div>
    </div>
  )

  if (submitted) {
    console.log("✅ SUCCESS PAGE RENDERING - Order placed successfully");
    console.log("Form data:", { delivery: form.delivery, wilaya: form.wilaya, payment: form.payment, total });
    
    return (
      <div className="min-h-screen bg-[#F5F2EC] flex items-center justify-center p-5 -mt-[70px]">
        <div className="w-full max-w-md bg-white rounded-3xl p-14 border border-[#E0DDD6] shadow-xl text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-[#3A5A40] via-[#588157] to-[#3A5A40]"></div>
          
          <div className="text-6xl mb-4 block drop-shadow-lg">🎉</div>
          
          <h2 className="text-3xl font-bold text-[#2d3a2e] mb-2 font-serif italic">
            Order Placed!
          </h2>
          
          <p className="text-sm text-[#5a6a5c] leading-relaxed mb-5">
            Your order has been sent to the shop. You will receive a confirmation soon.
          </p>

          <div className="bg-white rounded-2xl p-4 mb-5 border border-[#E0DDD6] text-left">
            <div className="flex justify-between py-1 border-b border-[#F5F2EC] text-sm">
              <span className="font-semibold text-[#888]">Delivery</span>
              <span className="font-bold text-[#2d3a2e]">
                {form.delivery === "home" ? `Home — ${form.wilaya}` : `Desk — ${form.wilaya}`}
              </span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#F5F2EC] text-sm">
              <span className="font-semibold text-[#888]">Payment</span>
              <span className="font-bold text-[#2d3a2e]">
                {form.payment === "card" ? "Paid by card" : "Cash on delivery"}
              </span>
            </div>
            <div className="flex justify-between py-1 text-sm">
              <span className="font-semibold text-[#888]">Total</span>
              <span className="font-bold text-[#2d3a2e]">{fmt(total)}</span>
            </div>
          </div>

          <div className="flex gap-3 justify-center flex-wrap">
            <button 
              onClick={() => {
                console.log("Navigating to /shop");
                navigate("/shop");
              }}
              className="px-6 py-3 rounded-xl text-sm font-bold border-2 border-[#E0DDD6] bg-white text-[#3A5A40] hover:bg-[#E8E5DF] hover:border-[#3A5A40] transition-all"
            >
              Continue Shopping
            </button>
            <button 
              onClick={() => {
                console.log("Navigating to /profile");
                navigate("/profile");
              }}
              className="px-6 py-3 rounded-xl text-sm font-bold bg-[#3A5A40] text-white shadow-lg hover:bg-[#2d4431] transition-all"
            >
              My Orders
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="checkout-page">
      <style>{`
        .checkout-page {
          min-height: 100vh;
          background-color: #F5F2EC;
          font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
          padding: 40px clamp(16px, 4vw, 48px);
          box-sizing: border-box;
          margin-top: -70px;
          padding-top: 110px;
        }
        
        .checkout-page.empty,
        
        
        .checkout-container {
          max-width: 1020px;
          margin: 0 auto;
        }
        
        .back-button {
          display: flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          color: #888;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          margin-bottom: 28px;
          font-family: inherit;
          padding: 8px 0;
          transition: color 0.2s;
        }
        
        .back-button:hover {
          color: #3A5A40;
        }
        
        .page-title {
          margin: 0 0 24px;
          font-size: clamp(1.5rem, 4vw, 2rem);
          font-weight: 800;
          color: #2d3a2e;
          letter-spacing: -0.5px;
        }
        
        .checkout-grid {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 28px;
          align-items: start;
        }
        
        /* Form Section */
        .form-section {
          background-color: white;
          border-radius: 24px;
          padding: 28px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 2px 16px rgba(58,90,64,0.07);
        }
        
        .section-title {
          margin: 0 0 22px;
          font-size: 16px;
          font-weight: 800;
          color: #2d3a2e;
        }
        
        .form-fields {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }
        
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        
        .field-label {
          font-size: 11px;
          font-weight: 700;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.6px;
        }
        
        .form-input {
          width: 100%;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          font-size: 13px;
          font-family: inherit;
          color: #2d3a2e;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s;
        }
        
        .form-input:focus {
          border-color: #3A5A40;
        }
        
        .form-input.error {
          border-color: #e74c3c;
        }
        
        .input-with-icon {
          position: relative;
        }
        
        .input-with-icon .icon-left {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #aaa;
        }
        
        .input-with-icon input {
          padding-left: 34px;
        }
        
        .error-text {
          margin: 0;
          font-size: 11px;
          color: #e74c3c;
          font-weight: 600;
        }
        
        .hint-text {
          margin: 0;
          font-size: 11px;
          color: #D4830A;
          font-weight: 600;
        }
        
        /* Wilaya Dropdown */
        .wilaya-dropdown {
          position: relative;
        }
        
        .wilaya-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          text-align: left;
          transition: all 0.2s;
        }
        
        .wilaya-btn.error {
          border-color: #e74c3c;
        }
        
        .wilaya-btn.open {
          border-color: #3A5A40;
        }
        
        .wilaya-text {
          flex: 1;
          color: #2d3a2e;
          font-weight: 600;
        }
        
        .wilaya-text:empty,
        .wilaya-text:not(:empty)[data-placeholder="true"] {
          color: #aaa;
          font-weight: 400;
        }
        
        .wilaya-btn svg.rotate {
          transform: rotate(180deg);
        }
        
        .wilaya-menu {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          right: 0;
          background-color: white;
          border-radius: 14px;
          border: 1.5px solid #E0DDD6;
          box-shadow: 0 8px 28px rgba(0,0,0,0.12);
          z-index: 200;
          overflow: hidden;
        }
        
        .wilaya-search {
          padding: 8px 8px 4px;
          border-bottom: 1px solid #F0EDE8;
        }
        
        .wilaya-search input {
          width: 100%;
          padding: 7px 10px;
          border-radius: 8px;
          border: 1.5px solid #E0DDD6;
          font-size: 12px;
          font-family: inherit;
          color: #2d3a2e;
          outline: none;
          box-sizing: border-box;
        }
        
        .wilaya-list {
          max-height: 200px;
          overflow-y: auto;
        }
        
        .wilaya-option {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          text-align: left;
          padding: 9px 14px;
          border: none;
          cursor: pointer;
          font-size: 13px;
          font-family: inherit;
          background-color: transparent;
          color: #444;
          transition: background-color 0.15s;
        }
        
        .wilaya-option:hover {
          background-color: #F5F2EC;
        }
        
        .wilaya-option.selected {
          background-color: rgba(58,90,64,0.08);
          color: #3A5A40;
          font-weight: 700;
        }
        
        /* Option Buttons */
        .options-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        
        .option-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px;
          border-radius: 14px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-family: inherit;
          text-align: left;
          transition: all 0.15s;
        }
        
        .option-btn:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.04);
        }
        
        .option-btn.selected {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.07);
        }
        
        .option-btn .icon {
          color: #aaa;
          flex-shrink: 0;
        }
        
        .option-btn.selected .icon {
          color: #3A5A40;
        }
        
        .option-btn .label {
          margin: 0;
          font-size: 13px;
          font-weight: 700;
          color: #2d3a2e;
        }
        
        .option-btn.selected .label {
          color: #3A5A40;
        }
        
        .option-btn .sub {
          margin: 0;
          font-size: 11px;
          color: #aaa;
        }
        
        textarea.form-input {
          resize: none;
          min-height: 80px;
        }
        
        /* Order Summary */
        .summary-section {
          position: sticky;
          top: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        .summary-card {
          background-color: white;
          border-radius: 20px;
          padding: 20px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 2px 12px rgba(58,90,64,0.06);
        }
        
        .summary-title {
          margin: 0 0 16px;
          font-size: 14px;
          font-weight: 800;
          color: #2d3a2e;
        }
        
        .cart-items {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        
        .cart-item {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        
        .item-image {
          width: 48px;
          height: 48px;
          border-radius: 10px;
          overflow: hidden;
          flex-shrink: 0;
          background-color: #F5F2EC;
        }
        
        .item-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .item-details {
          flex: 1;
          min-width: 0;
        }
        
        .item-name {
          margin: 0;
          font-size: 12px;
          font-weight: 700;
          color: #2d3a2e;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .item-meta {
          margin: 0;
          font-size: 11px;
          color: #aaa;
        }
        
        .item-price {
          font-size: 13px;
          font-weight: 800;
          color: #3A5A40;
          flex-shrink: 0;
        }
        
        .item-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        
        .remove-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #ddd;
          padding: 4px;
          display: flex;
          transition: color 0.2s;
        }
        
        .remove-btn:hover {
          color: #e74c3c;
        }
        
        .price-breakdown {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
        }
        
        .price-row {
          display: flex;
          justify-content: space-between;
          font-size: 13px;
        }
        
        .price-row span:first-child {
          color: #888;
          font-weight: 600;
        }
        
        .price-row span:last-child {
          color: #2d3a2e;
          font-weight: 700;
        }
        
        .price-row.total {
          border-top: 1px solid #E0DDD6;
          padding-top: 10px;
          margin-top: 2px;
        }
        
        .price-row.total span:first-child {
          font-size: 15px;
          font-weight: 800;
          color: #2d3a2e;
        }
        
        .price-row.total span:last-child {
          font-size: 18px;
          font-weight: 800;
          color: #3A5A40;
        }
        
        .checkout-btn {
          width: 100%;
          padding: 14px;
          border-radius: 100px;
          border: none;
          background-color: #3A5A40;
          color: white;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          font-family: inherit;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: background-color 0.15s;
        }
        
        .checkout-btn:hover {
          background-color: #2d4431;
        }
        
        /* Empty State */
        .empty-content {
          text-align: center;
        }
        
        .empty-icon {
          font-size: 40px;
          margin: 0 0 8px;
        }
        
        .empty-title {
          font-size: 15px;
          font-weight: 700;
          color: #2d3a2e;
          margin: 0 0 8px;
        }
        
        .empty-content a {
          color: #3A5A40;
          font-weight: 700;
          font-size: 13px;
          text-decoration: none;
        }
        
        /* Success State */
        .success-content {
          text-align: center;
          max-width: 440px;
          padding: 20px;
        }
        
        .success-icon {
          font-size: 60px;
          margin-bottom: 16px;
        }
        
        .success-content h2 {
          margin: 0 0 10px;
          font-size: 1.8rem;
          font-weight: 800;
          color: #2d3a2e;
          font-family: 'Sail', serif;
          font-style: italic;
        }
        
        .success-content > p {
          margin: 0 0 20px;
          font-size: 14px;
          color: #5a6a5c;
          line-height: 1.7;
        }
        
        .success-details {
          background-color: white;
          border-radius: 16px;
          padding: 16px;
          margin-bottom: 20px;
          border: 1px solid #E0DDD6;
          text-align: left;
        }
        
        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 6px 0;
          border-bottom: 1px solid #F5F2EC;
          font-size: 13px;
        }
        
        .detail-row:last-child {
          border-bottom: none;
        }
        
        .detail-row span:first-child {
          color: #888;
          font-weight: 600;
        }
        
        .detail-row span:last-child {
          color: #2d3a2e;
          font-weight: 700;
        }
        
        .success-buttons {
          display: flex;
          gap: 12px;
          justify-content: center;
          flex-wrap: wrap;
        }
        
        .btn-primary,
        .btn-secondary {
          padding: 12px 24px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s;
          border: none;
        }
        
        .btn-primary {
          background-color: #3A5A40;
          color: white;
        }
        
        .btn-primary:hover {
          background-color: #2d4431;
        }
        
        .btn-secondary {
          border: 1.5px solid #E0DDD6;
          background-color: white;
          color: #3A5A40;
        }
        
        .btn-secondary:hover {
          border-color: #3A5A40;
        }
        
        /* Modal */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(0,0,0,0.5);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          box-sizing: border-box;
        }
        
        .modal-content {
          background-color: white;
          border-radius: 24px;
          width: 100%;
          max-width: 400px;
          padding: 28px;
          box-shadow: 0 24px 60px rgba(0,0,0,0.2);
          font-family: 'Manrope', sans-serif;
          box-sizing: border-box;
        }
        
        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        
        .modal-header h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 800;
          color: #2d3a2e;
        }
        
        .modal-header button {
          background: none;
          border: none;
          cursor: pointer;
          color: #aaa;
          padding: 4px;
          display: flex;
        }
        
        .payment-total {
          background-color: #f0f8f4;
          border-radius: 14px;
          padding: 14px;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .payment-total span:first-child {
          font-size: 13px;
          color: #3A5A40;
          font-weight: 600;
        }
        
        .payment-total span:last-child {
          font-size: 18px;
          font-weight: 800;
          color: #3A5A40;
        }
        
        .card-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .card-form .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        
        .card-form label {
          font-size: 11px;
          font-weight: 700;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.6px;
        }
        
        .card-form input {
          width: 100%;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          font-size: 13px;
          font-family: inherit;
          color: #2d3a2e;
          outline: none;
          box-sizing: border-box;
        }
        
        .card-form input:focus {
          border-color: #3A5A40;
        }
        
        .pay-btn {
          width: 100%;
          margin-top: 20px;
          padding: 13px;
          border-radius: 100px;
          border: none;
          background-color: #3A5A40;
          color: white;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: background-color 0.2s;
        }
        
        .pay-btn:disabled {
          background-color: #E0DDD6;
          color: #aaa;
          cursor: not-allowed;
        }
        
        .pay-btn:not(:disabled):hover {
          background-color: #2d4431;
        }
        
        .modal-processing,
        .modal-success {
          text-align: center;
          padding: 20px 0;
        }
        
        .modal-processing .processing-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }
        
        .modal-processing p,
        .modal-success p {
          margin: 0;
          font-weight: 700;
          font-size: 15px;
          color: #2d3a2e;
        }
        
        /* Tablet Breakpoint */
        @media (max-width: 968px) {
          .checkout-grid {
            grid-template-columns: 1fr 320px;
            gap: 20px;
          }
          
          .form-section {
            padding: 24px;
          }
          
          .form-row {
            gap: 12px;
          }
        }
        
        /* Mobile Breakpoint */
        @media (max-width: 768px) {
          .checkout-page {
            padding-top: 80px;
          }
          
          .checkout-grid {
            grid-template-columns: 1fr;
          }
          
          .summary-section {
            position: relative;
            top: 0;
            order: -1;
          }
          
          .form-row {
            grid-template-columns: 1fr;
          }
          
          .options-grid {
            grid-template-columns: 1fr;
          }
          
          .page-title {
            margin-bottom: 16px;
          }
          
          .form-section {
            padding: 20px;
            border-radius: 20px;
          }
          
          .summary-card {
            padding: 16px;
          }
          
          .modal-content {
            padding: 24px 20px;
          }
          
          .success-buttons {
            flex-direction: column;
          }
          
          .btn-primary,
          .btn-secondary {
            width: 100%;
          }
        }
        
        /* Touch devices */
        @media (hover: none) and (pointer: coarse) {
          .form-input,
          .option-btn,
          .checkout-btn,
          .pay-btn {
            font-size: 16px; /* Prevent zoom on iOS */
          }
          
          .option-btn:hover {
            border-color: #E0DDD6;
            background-color: white;
          }
          
          .option-btn.selected:hover {
            border-color: #3A5A40;
            background-color: rgba(58,90,64,0.07);
          }
        }
      `}</style>

      {showCardModal && (
        <CardPaymentModal 
          total={total} 
          onClose={() => setShowCardModal(false)} 
          onSuccess={() => { setShowCardModal(false); placeOrder() }} 
        />
      )}

      <div className="checkout-container">
        <button onClick={() => navigate('/shop')} className="back-button">
          <ArrowLeft size={15} /> Back to Shop
        </button>

        <h1 className="page-title">Checkout</h1>

        <div className="checkout-grid">
          {/* LEFT — Delivery form */}
          <div className="form-section">
            <h3 className="section-title">Delivery Information</h3>

            <div className="form-fields">
              <div className="form-row">
                <div className="form-group">
                  <label className="field-label">Full Name</label>
                  <input 
                    value={form.name} 
                    onChange={e => set('name', e.target.value)} 
                    placeholder='Your full name' 
                    className={`form-input ${errors.name ? 'error' : ''}`}
                  />
                  {errors.name && <p className="error-text">{errors.name}</p>}
                </div>
                <div className="form-group">
                  <label className="field-label">Phone Number</label>
                  <div className="input-with-icon">
                    <Phone size={13} className="icon-left" />
                    <input 
                      value={form.phone} 
                      onChange={e => set('phone', e.target.value.replace(/\D/g,'').slice(0,10))} 
                      placeholder='0xxxxxxxxx' 
                      inputMode='numeric'
                      className={`form-input ${errors.phone ? 'error' : ''}`}
                    />
                  </div>
                  {errors.phone && <p className="error-text">{errors.phone}</p>}
                  {form.phone.length > 0 && form.phone.length < 10 && (
                    <p className="hint-text">{form.phone.length}/10 digits</p>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label className="field-label">Wilaya</label>
                <WilayaDropdown 
                  value={form.wilaya} 
                  onChange={v => set('wilaya', v)} 
                  error={errors.wilaya} 
                />
                {errors.wilaya && <p className="error-text">{errors.wilaya}</p>}
              </div>

              <div className="form-group">
                <label className="field-label">Delivery Method</label>
                <div className="options-grid">
                  {[
                    { value: 'desk', icon: <Building2 size={16} />, label: 'Desk Pickup', sub: '200 DZD' },
                    { value: 'home', icon: <Truck size={16} />, label: 'Home Delivery', sub: '500 DZD' },
                  ].map(opt => (
                    <button 
                      key={opt.value} 
                      className={`option-btn ${form.delivery === opt.value ? 'selected' : ''}`}
                      onClick={() => set('delivery', opt.value)}
                    >
                      <div className="icon">{opt.icon}</div>
                      <div>
                        <p className="label">{opt.label}</p>
                        <p className="sub">{opt.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {form.delivery === 'home' && (
                <div className="form-group">
                  <label className="field-label">Street Address</label>
                  <textarea 
                    value={form.address} 
                    onChange={e => set('address', e.target.value)} 
                    rows={2} 
                    placeholder='Street, building, apartment…'
                    className={`form-input ${errors.address ? 'error' : ''}`}
                  />
                  {errors.address && <p className="error-text">{errors.address}</p>}
                </div>
              )}

              <div className="form-group">
                <label className="field-label">Payment Method</label>
                <div className="options-grid">
                  {[
                    { value: 'cash', icon: <Banknote size={16} />, label: 'Cash', sub: 'Pay on delivery' },
                    { value: 'card', icon: <CreditCard size={16} />, label: 'Card', sub: 'Pay now online' },
                  ].map(opt => (
                    <button 
                      key={opt.value} 
                      className={`option-btn ${form.payment === opt.value ? 'selected' : ''}`}
                      onClick={() => set('payment', opt.value)}
                    >
                      <div className="icon">{opt.icon}</div>
                      <div>
                        <p className="label">{opt.label}</p>
                        <p className="sub">{opt.sub}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — Order summary */}
          <div className="summary-section">
            <div className="summary-card">
              <h3 className="summary-title">
                Order Summary ({cart.reduce((s,i) => s+i.qty,0)} items)
              </h3>
              <div className="cart-items">
                {cart.map(item => {
                  const fp = itemFinalPrice(item)
                  return (
                    <div key={item.id} className="cart-item">
                      <div className="item-image">
                        <img src={getImageUrl(item.image) || '/placeholder.jpg'} alt={item.name} />
                      </div>
                      <div className="item-details">
                        <p className="item-name">{item.name}</p>
                        <p className="item-meta">×{item.qty} · {fmt(fp)} each</p>
                      </div>
                      <div className="item-actions">
                        <span className="item-price">{fmt(fp * item.qty)}</span>
                        <button 
                          onClick={() => removeFromCart(item.id)} 
                          className="remove-btn"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="summary-card">
              <div className="price-breakdown">
                <div className="price-row">
                  <span>Subtotal</span>
                  <span>{fmt(cartTotal)}</span>
                </div>
                <div className="price-row">
                  <span>Delivery fee</span>
                  <span>{fmt(deliveryFee)}</span>
                </div>
                <div className="price-row total">
                  <span>Total</span>
                  <span>{fmt(total)}</span>
                </div>
              </div>

              <button onClick={handleBuy} className="checkout-btn">
                {form.payment === 'card' ? (
                  <><CreditCard size={16} /> Pay {fmt(total)}</>
                ) : (
                  <>Place Order — {fmt(total)}</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage