import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Heart, CheckCircle, ChevronRight, ChevronLeft, Home, PawPrint, MessageSquare, User, Clock, X } from 'lucide-react'
import '@fontsource/manrope'
import '@fontsource/sail'
import { getRequestForPet, saveRequest, cancelRequest } from '../components/adoptionReuests'

const MOCK_PETS = {
  1: { id: 1, name: 'Buddy',  ageWeeks: 104, breed: 'Golden Retriever', gender: 'Male',   location: 'Algiers',    image: '/dog1.jpg', traits: ['Friendly','Energetic','Kid-friendly','House-trained','Vaccinated'], bio: 'Buddy is a cheerful and energetic Golden Retriever who loves long walks, playing fetch, and snuggling on the couch. He gets along great with kids and other dogs, and is fully vaccinated and house-trained.', shop: { name: 'Pawlink Pet Shop', id: '1' } },
  2: { id: 2, name: 'Luna',   ageWeeks: 52,  breed: 'Persian Cat',      gender: 'Female', location: 'Oran',       image: '/dog2.jpg', traits: ['Calm','Indoor','House-trained','Vaccinated','Introverted'],         bio: 'Luna is a gentle and affectionate Persian cat who enjoys quiet indoor spaces. She loves being brushed and curling up by the window.', shop: { name: 'Happy Paws Store', id: '1' } },
  3: { id: 3, name: 'Rocky',  ageWeeks: 156, breed: 'Labrador',         gender: 'Male',   location: 'Algiers',    image: '/dog3.jpg', traits: ['Playful','Loyal','Kid-friendly','House-trained'],                   bio: 'Rocky is a loyal and playful Labrador who thrives with an active family. He loves swimming, hiking, and learning new tricks.', shop: { name: 'Pawlink Pet Shop', id: '1' } },
  4: { id: 4, name: 'Milo',   ageWeeks: 6,   breed: 'Siamese Cat',      gender: 'Male',   location: 'Blida',      image: '/dog1.jpg', traits: ['Curious','Vocal','Affectionate'],                                   bio: 'Milo is a curious and vocal kitten with bright blue eyes. He loves exploring and chatting with his humans.', shop: { name: 'Pawlink Pet Shop', id: '1' }, status: 'Pending' },
  5: { id: 5, name: 'Bella',  ageWeeks: 208, breed: 'Beagle',           gender: 'Female', location: 'Tizi Ouzou', image: '/dog2.jpg', traits: ['Gentle','Calm','Good with cats','Vaccinated'],                     bio: 'Bella is a sweet and gentle Beagle who gets along with everyone, including cats. She is calm, loving, and great for apartment living.', shop: { name: 'Happy Paws Store', id: '1' } },
}

const formatAge = (weeks) => {
  if (!weeks) return ''
  if (weeks < 4)  return `${Math.round(weeks * 7)} days`
  if (weeks < 52) return `${Math.round(weeks / 4.33)} months`
  const y = weeks / 52
  return `${y % 1 === 0 ? y : y.toFixed(1)} year${y >= 2 ? 's' : ''}`
}

const STEPS = [
  { id: 1, icon: <Home size={16} />,          label: 'Living Situation' },
  { id: 2, icon: <PawPrint size={16} />,      label: 'Your Pets'        },
  { id: 3, icon: <User size={16} />,          label: 'About You'        },
  { id: 4, icon: <MessageSquare size={16} />, label: 'Your Message'     },
]

const inputStyle = {
  width: '100%', padding: '12px 14px', borderRadius: '12px',
  border: '1.5px solid #E0DDD6', backgroundColor: 'white',
  fontSize: '13px', fontFamily: 'Manrope, sans-serif', color: '#2d3a2e',
  outline: 'none', boxSizing: 'border-box',
}

const OptionButton = ({ label, selected, onClick }) => (
  <button onClick={onClick} style={{
    padding: '10px 18px', borderRadius: '12px',
    border: `1.5px solid ${selected ? '#3A5A40' : '#E0DDD6'}`,
    backgroundColor: selected ? 'rgba(58,90,64,0.08)' : 'white',
    color: selected ? '#3A5A40' : '#888',
    fontSize: '13px', fontWeight: '600', fontFamily: 'Manrope, sans-serif',
    cursor: 'pointer', transition: 'all 0.15s',
  }}>
    {label}
  </button>
)

const AdoptPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const pet = MOCK_PETS[id]

  const [step, setStep]           = useState(1)
  const [submitted, setSubmitted] = useState(false)
  const [existingReq, setExistingReq] = useState(null) // pending request if any
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)

  const [form, setForm] = useState({
    housing: '', hasGarden: '', hasPets: '', petDetails: '',
    experience: '', name: '', phone: '', message: '',
  })

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  // Check localStorage for existing pending request on mount
  useEffect(() => {
    if (id) setExistingReq(getRequestForPet(id))
  }, [id])

  const canNext = () => {
    if (step === 1) return !!form.housing && !!form.hasGarden
    if (step === 2) return !!form.hasPets
    if (step === 3) return !!form.name && form.phone.length === 10 && !!form.experience
    if (step === 4) return form.message.trim().length > 10
    return true
  }

  const handleSubmit = () => {
    saveRequest(pet.id, pet.name, pet.shop.name)
    // TODO: POST /api/adoptions { petId: id, ...form }
    setSubmitted(true)
  }

  const handleCancel = () => {
    cancelRequest(pet.id)
    // TODO: DELETE /api/adoptions/:requestId
    setExistingReq(null)
    setShowCancelConfirm(false)
  }

  if (!pet) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F2EC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Manrope, sans-serif' }}>
      <p style={{ color: '#888' }}>Pet not found.</p>
    </div>
  )

  // ── SUCCESS SCREEN ────────────────────────────────────────────────────────────
  if (submitted) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F2EC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Manrope, sans-serif', padding: '40px' }}>
      <div style={{ textAlign: 'center', maxWidth: '420px' }}>
        <div style={{ fontSize: '60px', marginBottom: '16px' }}>🐾</div>
        <h2 style={{ margin: '0 0 10px', fontSize: '1.8rem', fontWeight: '800', color: '#2d3a2e', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>Request Sent!</h2>
        <p style={{ margin: '0 0 24px', color: '#888', fontSize: '14px', lineHeight: '1.7' }}>
          Your adoption request for <strong style={{ color: '#3A5A40' }}>{pet.name}</strong> has been submitted to <strong style={{ color: '#3A5A40' }}>{pet.shop.name}</strong>. They'll review your application and get back to you soon.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button onClick={() => navigate('/pets')} style={{ padding: '12px 24px', borderRadius: '12px', border: '1.5px solid #E0DDD6', backgroundColor: 'white', color: '#3A5A40', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>
            Browse More Pets
          </button>
          <button onClick={() => navigate(`/petshop/${pet.shop.id}`)} style={{ padding: '12px 24px', borderRadius: '12px', border: 'none', backgroundColor: '#3A5A40', color: 'white', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>
            Visit {pet.shop.name}
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F2EC', fontFamily: 'Manrope, sans-serif', padding: '40px 48px', boxSizing: 'border-box', marginTop:'-70px' }}>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        input:focus, textarea:focus, select:focus { outline: none; border-color: #3A5A40 !important; }
      `}</style>

      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>

        <button onClick={() => navigate('/pets')} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: '#888', fontSize: '13px', fontWeight: '600', cursor: 'pointer', marginBottom: '28px', fontFamily: 'Manrope, sans-serif', padding: 0 }}>
          <ArrowLeft size={15} /> Back to Pets
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: '28px', alignItems: 'start' }}>

          {/* ── LEFT — Pet Card (sticky) ── */}
          <div style={{ position: 'sticky', top: '24px' }}>
            <div style={{ backgroundColor: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 2px 20px rgba(58,90,64,0.1)', border: '1px solid #E0DDD6', animation: 'fadeUp 0.4s ease forwards' }}>
              <div style={{ position: 'relative', height: '220px', overflow: 'hidden' }}>
                <img src={pet.image} alt={pet.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(20,35,20,0.7) 0%, transparent 55%)' }} />
                <div style={{ position: 'absolute', bottom: '14px', left: '16px' }}>
                  <h2 style={{ margin: 0, fontSize: '1.6rem', fontWeight: '400', color: 'white', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>{pet.name}</h2>
                  <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.85)' }}>{formatAge(pet.ageWeeks)} • {pet.breed}</p>
                </div>
              </div>
              <div style={{ padding: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#888' }}><MapPin size={12} /> {pet.location}</span>
                  <span style={{ fontSize: '11px', fontWeight: '700', padding: '2px 10px', borderRadius: '100px', backgroundColor: pet.gender === 'Male' ? 'rgba(37,99,235,0.08)' : 'rgba(219,39,119,0.08)', color: pet.gender === 'Male' ? '#2563EB' : '#db2777' }}>{pet.gender}</span>
                </div>
                <p style={{ margin: '0 0 14px', fontSize: '13px', color: '#5a6a5c', lineHeight: '1.7' }}>{pet.bio}</p>
                <p style={{ margin: '0 0 8px', fontSize: '11px', fontWeight: '700', color: '#3A5A40', textTransform: 'uppercase', letterSpacing: '1px' }}>Traits</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {pet.traits.map(t => (
                    <span key={t} style={{ padding: '5px 12px', borderRadius: '100px', backgroundColor: 'rgba(88,129,87,0.1)', color: '#3A5A40', fontSize: '11px', fontWeight: '600', border: '1px solid rgba(88,129,87,0.2)' }}>{t}</span>
                  ))}
                </div>
                <div style={{ marginTop: '14px', padding: '12px', backgroundColor: '#F5F2EC', borderRadius: '12px' }}>
                  <p style={{ margin: 0, fontSize: '12px', color: '#888' }}>Listed by</p>
                  <p style={{ margin: 0, fontSize: '13px', fontWeight: '700', color: '#3A5A40' }}>{pet.shop.name}</p>
                </div>
              </div>
            </div>
          </div>

          {/* ── RIGHT — Form OR Pending Banner ── */}
          <div style={{ animation: 'fadeUp 0.4s ease forwards', animationDelay: '0.1s', opacity: 0 }}>

            {existingReq ? (
              /* ── PENDING REQUEST BANNER ── */
              <div>
                {/* Cancel confirmation modal */}
                {showCancelConfirm && (
                  <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '28px', maxWidth: '400px', width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
                      <h3 style={{ margin: '0 0 10px', fontSize: '16px', fontWeight: '800', color: '#c0392b' }}>Cancel your request?</h3>
                      <p style={{ margin: '0 0 22px', fontSize: '13px', color: '#888', lineHeight: '1.6' }}>
                        This will withdraw your adoption request for <strong style={{ color: '#2d3a2e' }}>{pet.name}</strong>. You can reapply anytime.
                      </p>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <button onClick={() => setShowCancelConfirm(false)} style={{ flex: 1, padding: '11px', borderRadius: '12px', border: '1.5px solid #E0DDD6', backgroundColor: 'transparent', color: '#888', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>
                          Keep Request
                        </button>
                        <button onClick={handleCancel} style={{ flex: 1, padding: '11px', borderRadius: '12px', border: 'none', backgroundColor: '#c0392b', color: 'white', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>
                          Yes, Cancel It
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Pending info card */}
                <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '32px', border: '1.5px solid rgba(212,131,10,0.3)', boxShadow: '0 2px 20px rgba(212,131,10,0.08)', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                    <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: 'rgba(212,131,10,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Clock size={22} color='#D4830A' />
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '800', color: '#2d3a2e' }}>Request Pending Review</h3>
                      <p style={{ margin: 0, fontSize: '12px', color: '#D4830A', fontWeight: '600' }}>
                        Submitted {new Date(existingReq.submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </p>
                    </div>
                  </div>

                  <p style={{ margin: '0 0 20px', fontSize: '14px', color: '#5a6a5c', lineHeight: '1.7' }}>
                    You've already submitted an adoption request for <strong style={{ color: '#2d3a2e' }}>{pet.name}</strong>. The shop <strong style={{ color: '#3A5A40' }}>{existingReq.shopName}</strong> is reviewing your application — you'll hear back soon.
                  </p>

                  <div style={{ backgroundColor: '#FFF9F0', borderRadius: '12px', padding: '14px 16px', marginBottom: '24px', border: '1px solid rgba(212,131,10,0.15)' }}>
                    <p style={{ margin: 0, fontSize: '12px', color: '#888', lineHeight: '1.6' }}>
                      ℹ️ Only one pending request per pet is allowed. You can cancel this request and reapply if needed.
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => navigate('/pets')} style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1.5px solid #E0DDD6', backgroundColor: 'transparent', color: '#3A5A40', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>
                      Browse More Pets
                    </button>
                    <button onClick={() => setShowCancelConfirm(true)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '12px 20px', borderRadius: '12px', border: '1.5px solid rgba(192,57,43,0.3)', backgroundColor: 'rgba(192,57,43,0.05)', color: '#c0392b', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>
                      <X size={14} /> Cancel Request
                    </button>
                  </div>
                </div>
              </div>

            ) : (
              /* ── MULTI-STEP FORM ── */
              <>
                {/* Step indicator */}
                <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '20px 24px', marginBottom: '20px', border: '1px solid #E0DDD6', boxShadow: '0 1px 8px rgba(58,90,64,0.06)' }}>
                  <p style={{ margin: '0 0 14px', fontSize: '12px', fontWeight: '700', color: '#888', letterSpacing: '1px', textTransform: 'uppercase' }}>Adoption Application · Step {step} of {STEPS.length}</p>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    {STEPS.map((s, i) => (
                      <React.Fragment key={s.id}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', flex: 1 }}>
                          <div style={{ width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: step > s.id ? '#3A5A40' : step === s.id ? '#3A5A40' : '#E0DDD6', color: step >= s.id ? 'white' : '#aaa', transition: 'all 0.2s' }}>
                            {step > s.id ? <CheckCircle size={16} /> : s.icon}
                          </div>
                          <span style={{ fontSize: '10px', fontWeight: '600', color: step >= s.id ? '#3A5A40' : '#aaa', textAlign: 'center' }}>{s.label}</span>
                        </div>
                        {i < STEPS.length - 1 && (
                          <div style={{ flex: 1, height: '2px', backgroundColor: step > s.id ? '#3A5A40' : '#E0DDD6', marginBottom: '22px', transition: 'background 0.3s' }} />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Form card */}
                <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '28px', border: '1px solid #E0DDD6', boxShadow: '0 2px 16px rgba(58,90,64,0.07)' }}>

                  {step === 1 && (
                    <div>
                      <h3 style={{ margin: '0 0 6px', fontSize: '1.2rem', fontWeight: '800', color: '#2d3a2e' }}>Your Living Situation</h3>
                      <p style={{ margin: '0 0 24px', fontSize: '13px', color: '#888' }}>Help us understand your home environment.</p>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#5a6a5c', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Type of housing</label>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '22px' }}>
                        {['House', 'Apartment', 'Villa', 'Other'].map(h => <OptionButton key={h} label={h} selected={form.housing === h} onClick={() => set('housing', h)} />)}
                      </div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#5a6a5c', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Do you have a garden or outdoor space?</label>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        {['Yes', 'No'].map(h => <OptionButton key={h} label={h} selected={form.hasGarden === h} onClick={() => set('hasGarden', h)} />)}
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div>
                      <h3 style={{ margin: '0 0 6px', fontSize: '1.2rem', fontWeight: '800', color: '#2d3a2e' }}>Other Pets at Home</h3>
                      <p style={{ margin: '0 0 24px', fontSize: '13px', color: '#888' }}>Helps us ensure {pet.name} will feel comfortable.</p>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#5a6a5c', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Do you currently have pets?</label>
                      <div style={{ display: 'flex', gap: '10px', marginBottom: form.hasPets === 'Yes' ? '22px' : 0 }}>
                        {['Yes', 'No'].map(h => <OptionButton key={h} label={h} selected={form.hasPets === h} onClick={() => set('hasPets', h)} />)}
                      </div>
                      {form.hasPets === 'Yes' && (
                        <div style={{ marginTop: '22px' }}>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#5a6a5c', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Tell us about them</label>
                          <textarea value={form.petDetails} onChange={e => set('petDetails', e.target.value)} placeholder='e.g. "I have a 3yr Labrador and a tabby cat."' rows={3} style={{ ...inputStyle, resize: 'none' }} />
                        </div>
                      )}
                    </div>
                  )}

                  {step === 3 && (
                    <div>
                      <h3 style={{ margin: '0 0 6px', fontSize: '1.2rem', fontWeight: '800', color: '#2d3a2e' }}>About You</h3>
                      <p style={{ margin: '0 0 24px', fontSize: '13px', color: '#888' }}>Basic contact information and experience level.</p>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '22px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#5a6a5c', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Full Name</label>
                          <input value={form.name} onChange={e => set('name', e.target.value)} placeholder='Your name' style={inputStyle} />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#5a6a5c', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Phone Number</label>
                          <input
                            value={form.phone}
                            onChange={e => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                            placeholder='0xxxxxxxxx' maxLength={10} inputMode='numeric'
                            style={{ ...inputStyle, borderColor: form.phone.length > 0 && form.phone.length < 10 ? '#e74c3c' : '#E0DDD6' }}
                          />
                          {form.phone.length > 0 && form.phone.length < 10 && (
                            <p style={{ margin: '5px 0 0', fontSize: '11px', color: '#e74c3c', fontWeight: '600' }}>{form.phone.length}/10 digits</p>
                          )}
                        </div>
                      </div>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#5a6a5c', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Experience with pets</label>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {['None', 'Some experience', 'Very experienced'].map(h => <OptionButton key={h} label={h} selected={form.experience === h} onClick={() => set('experience', h)} />)}
                      </div>
                    </div>
                  )}

                  {step === 4 && (
                    <div>
                      <h3 style={{ margin: '0 0 6px', fontSize: '1.2rem', fontWeight: '800', color: '#2d3a2e' }}>Your Message</h3>
                      <p style={{ margin: '0 0 24px', fontSize: '13px', color: '#888' }}>Tell {pet.shop.name} why {pet.name} would be a great fit.</p>
                      <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: '#5a6a5c', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Personal message to the shop</label>
                      <textarea value={form.message} onChange={e => set('message', e.target.value)} placeholder={`Tell us about your daily routine, why you want to adopt ${pet.name}...`} rows={6} style={{ ...inputStyle, resize: 'none', marginBottom: '8px' }} />
                      <p style={{ margin: 0, fontSize: '11px', color: form.message.trim().length < 10 ? '#e74c3c' : '#aaa' }}>{form.message.trim().length}/10 characters minimum</p>
                    </div>
                  )}

                  {/* Nav buttons */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '32px', gap: '12px' }}>
                    {step > 1 ? (
                      <button onClick={() => setStep(s => s - 1)} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '12px 22px', borderRadius: '12px', border: '1.5px solid #E0DDD6', backgroundColor: 'transparent', color: '#888', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>
                        <ChevronLeft size={15} /> Back
                      </button>
                    ) : <div />}
                    {step < 4 ? (
                      <button onClick={() => setStep(s => s + 1)} disabled={!canNext()}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '12px 28px', borderRadius: '12px', border: 'none', backgroundColor: canNext() ? '#3A5A40' : '#E0DDD6', color: canNext() ? 'white' : '#aaa', fontSize: '13px', fontWeight: '700', cursor: canNext() ? 'pointer' : 'not-allowed', fontFamily: 'Manrope, sans-serif', marginLeft: 'auto' }}>
                        Continue <ChevronRight size={15} />
                      </button>
                    ) : (
                      <button onClick={handleSubmit} disabled={!canNext()}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 28px', borderRadius: '12px', border: 'none', backgroundColor: canNext() ? '#3A5A40' : '#E0DDD6', color: canNext() ? 'white' : '#aaa', fontSize: '13px', fontWeight: '700', cursor: canNext() ? 'pointer' : 'not-allowed', fontFamily: 'Manrope, sans-serif', marginLeft: 'auto' }}>
                        <Heart size={14} /> Submit Adoption Request
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdoptPage