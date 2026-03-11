import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { Pencil, Share2, PawPrint, Package, BarChart2, Star, ChevronRight, ShieldCheck, Check, CheckCircle, XCircle, MapPin, Calendar, MessageCircle, Send } from 'lucide-react'
import { id } from 'zod/v4/locales'
import { useNavigate } from 'react-router-dom'
const MOCK_SHOP = {
  name: 'Pawlink Pet Shop',
  role: 'PetShop',
  bio: 'Providing premium care, organic treats, and finding forever homes for our furry friends since 2015.',
  profilePhoto: null,
  totalAdoptions: 12,
  rating: 4.3,
  monthlyVisits: 843,
}

const MOCK_PETS = [
  { id: 1, image: '/dog1.jpg' },
  { id: 2, image: '/dog2.jpg' },
  { id: 3, image: '/dog3.jpg' },
]

const MOCK_ORDERS = [
  { id: 1, ref: '#REQ-8291', type: 'Adoption: Bella (Golden)', status: 'Pending', statusColor: '#D4830A', statusBg: '#FFF3CD', time: '2h ago', read: false, isAdoption: true, requester: { id: '12', name: 'Nasro Ben', photo: '/dog1.jpg', location: 'Djelfa', memberSince: '2023' } },
  { id: 2, ref: '#ORD-1022', type: 'Premium Kibble x3', status: 'Processing', statusColor: '#2563EB', statusBg: '#DBEAFE', time: '5h ago', read: false, isAdoption: false },
  { id: 3, ref: '#REQ-8288', type: 'Adoption: Luna (Calico)', status: 'Finalized', statusColor: '#3A5A40', statusBg: '#D4EDDA', time: 'Yesterday', read: true, isAdoption: true, requester: { id: '7', name: 'Sara Meziane', photo: '/dog2.jpg', location: 'Oran', memberSince: '2022' } },
  { id: 4, ref: '#ORD-1019', type: 'Cat Litter Box x2', status: 'Delivered', statusColor: '#3A5A40', statusBg: '#D4EDDA', time: '2 days ago', read: true, isAdoption: false },
  { id: 5, ref: '#REQ-8271', type: 'Adoption: Milo (Siamese)', status: 'Finalized', statusColor: '#3A5A40', statusBg: '#D4EDDA', time: '3 days ago', read: true, isAdoption: true, requester: { id: '3', name: 'Yacine Bouri', photo: '/dog3.jpg', location: 'Algiers', memberSince: '2024' } },
]

const MOCK_REVIEWS = [
  { id: 1, name: 'Sara Meziane', photo: '/dog2.jpg', date: 'March 2025', review: 'Amazing shop! The adoption process was smooth and the staff was super helpful.', rating: 5 },
  { id: 2, name: 'Yacine Bouri', photo: '/dog3.jpg', date: 'February 2025', review: 'Bella settled in perfectly. Very professional and caring team.', rating: 4 },
  { id: 3, name: 'Amira Khelif', photo: '/dog1.jpg', date: 'January 2025', review: 'Great experience overall. Would definitely recommend to anyone looking to adopt.', rating: 4 },
]

const MOCK_PUBLIC_SHOPS = {
  '1': {
    id: 1,
    name: 'Happy Paws Store',
    role: 'PetShop',
    bio: 'A cozy pet shop in the heart of Algiers, dedicated to matching pets with loving homes since 2018.',
    profilePhoto: null,
    totalAdoptions: 34,
    rating: 4.7,
    monthlyVisits: 1200,
    telegram: 'happypawsstore',
  },
}

const DEFAULT_AVATAR = "/petshop-default.jpg"

const glassStyle = {
  backgroundColor: 'rgba(255,255,255,0.25)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  borderRadius: '20px',
  border: '1px solid rgba(255,255,255,0.35)',
  boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
}

const formatVisits = (n) => {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return n.toString()
}

const TestimonialCard = ({ image, name, date, review, rating }) => (
  <div style={{ backgroundColor: '#A3B18A', borderRadius: '16px', padding: '20px', minWidth: '260px', flex: '0 0 auto', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
      <img src={image} alt={name} style={{ width: '46px', height: '46px', borderRadius: '50%', objectFit: 'cover', border: '2px solid white' }} />
      <div>
        <p style={{ margin: 0, fontWeight: '700', fontSize: '14px', color: '#2d3a2e' }}>{name}</p>
        <p style={{ margin: 0, fontSize: '12px', color: '#5a6a5c' }}>{date}</p>
      </div>
    </div>
    <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#3a4a3c', lineHeight: '1.6' }}>"{review}"</p>
    <div style={{ display: 'flex', gap: '2px'}}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} style={{ color: i < rating ? '#3A5A40' : '#ccc', fontSize: '16px' }}>★</span>
      ))}
    </div>
  </div>
)

const PetShopProfile = () => {
  const [shop, setShop] = useState(null)
  const [pets, setPets] = useState([])
  const [orders, setOrders] = useState([])
  const [reviews, setReviews] = useState(MOCK_REVIEWS)
  const [loading, setLoading] = useState(true)
  const [showAllOrders, setShowAllOrders] = useState(false)
  const [copied, setCopied] = useState(false)
  const [hoverRating, setHoverRating] = useState(0)
  const [selectedRating, setSelectedRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const { id } = useParams()
  const isOwnProfile = !id
  const navigate = useNavigate()

  useEffect(() => {
    if (id) {
      // TODO: fetch(`/api/shops/${id}`)
      const publicShop = MOCK_PUBLIC_SHOPS[id]
      if (publicShop) {
        setShop(publicShop)
      } else {
        setShop({ name: 'Unknown Shop', bio: '', profilePhoto: null, totalAdoptions: 0, rating: null, monthlyVisits: 0 })
      }
      setPets(MOCK_PETS)
      setReviews(MOCK_REVIEWS)
    } else {
      setShop(MOCK_SHOP)
      setPets(MOCK_PETS)
      setOrders(MOCK_ORDERS)
    }
    setLoading(false)
  }, [id])

  const unreadCount = orders.filter(o => !o.read).length
  const visibleOrders = showAllOrders ? orders : orders.slice(0, 3)

  const handleAccept = (orderId) => {
    setOrders(prev => prev.map(o =>
      o.id === orderId ? { ...o, status: 'Finalized', statusColor: '#3A5A40', statusBg: '#D4EDDA', read: true } : o
    ))
  }

  const handleDeny = (orderId) => {
    setOrders(prev => prev.map(o =>
      o.id === orderId ? { ...o, status: 'Denied', statusColor: '#888', statusBg: '#EAE7E0', read: true } : o
    ))
  }

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  const handleSubmitReview = () => {
    if (!selectedRating || !comment.trim()) return
    setSubmitting(true)
    // TODO: POST /api/shops/:id/reviews { rating: selectedRating, comment }
    setTimeout(() => {
      const newReview = {
        id: Date.now(),
        name: 'You',
        photo: DEFAULT_AVATAR,
        date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        review: comment.trim(),
        rating: selectedRating,
      }
      setReviews(prev => [newReview, ...prev])
      setComment('')
      setSelectedRating(0)
      setSubmitting(false)
      setSubmitted(true)
      setTimeout(() => setSubmitted(false), 3000)
    }, 600)
  }

  if (loading || !shop) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: 'white', fontFamily: 'Inter, sans-serif' }}>Loading...</p>
    </div>
  )

  return (
    <div style={{
      minHeight: '100vh',
      backgroundImage: "url('/backgroundPetShop.jpg')",
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      marginTop: '-70px',
      padding: '110px 40px 40px 40px',
      boxSizing: 'border-box',
      fontFamily: 'Inter, sans-serif',
    }}>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        textarea:focus { outline: none; }
      `}</style>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '20px', maxWidth: '1100px', margin: '0 auto', alignItems: 'start' }}>

        {/* LEFT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Profile Card */}
          <div style={{ ...glassStyle, padding: '28px 20px', textAlign: 'center', animation: 'fadeUp 0.5s ease forwards', opacity: 0 }}>
            <div style={{ position: 'relative', width: '90px', height: '90px', margin: '0 auto 16px' }}>
              <div style={{ width: '90px', height: '90px', borderRadius: '50%', overflow: 'hidden', border: '3px solid rgba(255,255,255,0.6)' }}>
                <img src={shop.profilePhoto || DEFAULT_AVATAR} alt='shop' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ position: 'absolute', bottom: '2px', right: '2px', width: '22px', height: '22px', backgroundColor: '#3A5A40', borderRadius: '50%', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldCheck size={12} color='white' />
              </div>
            </div>

            <h2 style={{ margin: '0 0 8px', color: '#2d3a2e', fontSize: '1.3rem', fontWeight: '700' }}>{shop.name}</h2>
            <span style={{ backgroundColor: '#598158', color: 'white', fontSize: '11px', fontWeight: 'bold', padding: '3px 12px', borderRadius: '20px' }}>PET SHOP</span>
            <p style={{ margin: '12px 0 20px', color: '#4a5a4c', fontSize: '13px', lineHeight: '1.6' }}>{shop.bio}</p>

            {isOwnProfile ? (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button style={{ flex: 1, backgroundColor: '#598158', color: 'white', border: 'none', borderRadius: '12px', padding: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }} onClick={()=>navigate('/edit')}>
                  <Pencil size={13} /> Edit Profile
                </button>
                <button onClick={handleShare} title='Copy profile link' style={{ width: '40px', backgroundColor: copied ? '#D4EDDA' : 'rgba(255,255,255,0.4)', border: `1px solid ${copied ? '#3A5A40' : 'rgba(255,255,255,0.5)'}`, borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                  {copied ? <Check size={15} color='#3A5A40' /> : <Share2 size={15} color='#3A5A40' />}
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={() => window.open(`https://t.me/${shop.telegram}`, '_blank')}
                  style={{ flex: 1, backgroundColor: '#598158', color: 'white', border: 'none', borderRadius: '12px', padding: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                 <Send size={13} /> Telegram
                </button>
                <button onClick={handleShare} title='Copy profile link' style={{ width: '40px', backgroundColor: copied ? '#D4EDDA' : 'rgba(255,255,255,0.4)', border: `1px solid ${copied ? '#3A5A40' : 'rgba(255,255,255,0.5)'}`, borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                  {copied ? <Check size={15} color='#3A5A40' /> : <Share2 size={15} color='#3A5A40' />}
                </button>
              </div>
            )}
          </div>

          {/* Statistics */}
          <div style={{ ...glassStyle, padding: '20px', animation: 'fadeUp 0.5s ease forwards', animationDelay: '0.15s', opacity: 0 }}>
            <h3 style={{ margin: '0 0 14px', color: '#2d3a2e', fontSize: '14px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <BarChart2 size={15} /> Statistics
            </h3>
            {[
              { label: 'Total Adoptions', value: shop.totalAdoptions.toLocaleString() },
              { label: 'Customer Rating', value: shop.rating ? shop.rating.toFixed(1) : 'No ratings yet', icon: shop.rating ? <Star size={12} color='#D4830A' fill='#D4830A' /> : null },
              { label: 'Monthly Visits', value: formatVisits(shop.monthlyVisits) },
            ].map((stat, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: '10px', marginBottom: i < 2 ? '8px' : 0 }}>
                <span style={{ fontSize: '13px', color: '#4a5a4c' }}>{stat.label}</span>
                <span style={{ fontSize: '14px', fontWeight: '700', color: stat.value === 'No ratings yet' ? '#aaa' : '#2d3a2e', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {stat.value} {stat.icon}
                </span>
              </div>
            ))}
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Top row cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <a href='/pets' style={{ textDecoration: 'none' }}>
              <div style={{ ...glassStyle, padding: '20px', animation: 'fadeUp 0.5s ease forwards', animationDelay: '0.1s', opacity: 0, cursor: 'pointer', transition: 'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div style={{ width: '36px', height: '36px', backgroundColor: 'rgba(58,90,64,0.15)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <PawPrint size={18} color='#3A5A40' />
                  </div>
                  <ChevronRight size={16} color='#888' />
                </div>
                <h3 style={{ margin: '0 0 6px', color: '#2d3a2e', fontSize: '15px', fontWeight: '700' }}>Available Pets</h3>
                <p style={{ margin: '0 0 14px', color: '#6a7a6c', fontSize: '12px', lineHeight: '1.5' }}>14 furry friends waiting for their new families and forever homes.</p>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  {pets.slice(0, 3).map((pet, i) => (
                    <img key={pet.id} src={pet.image} alt='' style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', border: '2px solid white', marginLeft: i > 0 ? '-8px' : 0 }} />
                  ))}
                  <span style={{ marginLeft: '8px', fontSize: '12px', color: '#3A5A40', fontWeight: '600' }}>+11</span>
                </div>
              </div>
            </a>

            <a href='/shop' style={{ textDecoration: 'none' }}>
              <div style={{ ...glassStyle, padding: '20px', animation: 'fadeUp 0.5s ease forwards', animationDelay: '0.2s', opacity: 0, cursor: 'pointer', transition: 'transform 0.2s' }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div style={{ width: '36px', height: '36px', backgroundColor: 'rgba(58,90,64,0.15)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Package size={18} color='#3A5A40' />
                  </div>
                  <ChevronRight size={16} color='#888' />
                </div>
                <h3 style={{ margin: '0 0 6px', color: '#2d3a2e', fontSize: '15px', fontWeight: '700' }}>Products Listed</h3>
                <p style={{ margin: '0 0 14px', color: '#6a7a6c', fontSize: '12px', lineHeight: '1.5' }}>Manage 142 organic treats, sustainable toys, and premium accessories.</p>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {['Food', 'Toys', 'Grooming'].map(tag => (
                    <span key={tag} style={{ fontSize: '10px', fontWeight: '600', padding: '3px 8px', borderRadius: '6px', backgroundColor: 'rgba(58,90,64,0.12)', color: '#3A5A40', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{tag}</span>
                  ))}
                </div>
              </div>
            </a>
          </div>

          {/* OWN PROFILE: Orders & Adoption Requests */}
          {isOwnProfile && (
            <div style={{ ...glassStyle, padding: '20px', animation: 'fadeUp 0.5s ease forwards', animationDelay: '0.3s', opacity: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div>
                  <h3 style={{ margin: '0 0 4px', color: '#2d3a2e', fontSize: '15px', fontWeight: '700' }}>Orders & Adoption Requests</h3>
                  <p style={{ margin: 0, color: '#6a7a6c', fontSize: '12px' }}>Real-time tracking of pending and recent activities.</p>
                </div>
                {unreadCount > 0 && (
                  <span style={{ backgroundColor: '#D4830A', color: 'white', fontSize: '11px', fontWeight: 'bold', padding: '4px 10px', borderRadius: '20px' }}>
                    {unreadCount} New {unreadCount === 1 ? 'Action' : 'Actions'}
                  </span>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1.5fr 1fr', gap: '8px', padding: '8px 12px', borderBottom: '1px solid rgba(0,0,0,0.08)', marginBottom: '6px' }}>
                {['Reference', 'Type', 'Status', 'Date'].map(h => (
                  <span key={h} style={{ fontSize: '12px', fontWeight: '700', color: '#4a5a4c' }}>{h}</span>
                ))}
              </div>

              {visibleOrders.map((order, i) => (
                <div key={i} style={{ borderRadius: '12px', overflow: 'hidden', marginBottom: '6px', borderLeft: !order.read ? '3px solid #D4830A' : '3px solid transparent', backgroundColor: !order.read ? 'rgba(255,220,150,0.15)' : i % 2 === 0 ? 'rgba(255,255,255,0.2)' : 'transparent' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1.5fr 1fr', gap: '8px', padding: '10px 12px', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: '#3A5A40', fontWeight: '600' }}>{order.ref}</span>
                    <span style={{ fontSize: '12px', color: '#2d3a2e' }}>{order.type}</span>
                    <span style={{ fontSize: '10px', fontWeight: '700', padding: '3px 8px', borderRadius: '6px', backgroundColor: order.statusBg, color: order.statusColor, textTransform: 'uppercase', letterSpacing: '0.5px', display: 'inline-block' }}>
                      {order.status}
                    </span>
                    <span style={{ fontSize: '12px', color: '#6a7a6c' }}>{order.time}</span>
                  </div>

                  {order.isAdoption && order.status === 'Pending' && order.requester && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px 12px', borderTop: '1px solid rgba(0,0,0,0.06)', gap: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img src={order.requester.photo} alt={order.requester.name} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '2px solid white', flexShrink: 0 }} />
                        <div>
                          <a href={`/profile/${order.requester.id}`} style={{ fontSize: '13px', fontWeight: '600', color: '#3A5A40', textDecoration: 'none', display: 'block' }}
                            onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
                            onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}>
                            {order.requester.name}
                          </a>
                          <div style={{ display: 'flex', gap: '10px', marginTop: '2px' }}>
                            <span style={{ fontSize: '11px', color: '#888', display: 'flex', alignItems: 'center', gap: '3px' }}><MapPin size={10} /> {order.requester.location}</span>
                            <span style={{ fontSize: '11px', color: '#888', display: 'flex', alignItems: 'center', gap: '3px' }}><Calendar size={10} /> Since {order.requester.memberSince}</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                        <button onClick={() => handleAccept(order.id)}
                          style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#D4EDDA', color: '#3A5A40', border: '1px solid #3A5A40', borderRadius: '8px', padding: '6px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                          onMouseEnter={e => e.currentTarget.style.color = '#2a7a3a'}
                          onMouseLeave={e => e.currentTarget.style.color = '#3A5A40'}>
                          <CheckCircle size={13} /> Accept
                        </button>
                        <button onClick={() => handleDeny(order.id)}
                          style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#FFF0F0', color: '#c0392b', border: '1px solid #c0392b', borderRadius: '8px', padding: '6px 12px', fontSize: '12px', fontWeight: '700', cursor: 'pointer' }}
                          onMouseEnter={e => e.currentTarget.style.color = '#a93226'}
                          onMouseLeave={e => e.currentTarget.style.color = '#c0392b'}>
                          <XCircle size={13} /> Deny
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {orders.length > 3 && (
                <p onClick={() => setShowAllOrders(prev => !prev)} style={{ textAlign: 'center', color: '#3A5A40', fontSize: '13px', cursor: 'pointer', margin: '12px 0 0 0', fontWeight: '600' }}>
                  {showAllOrders ? 'Show Less ↑' : `View All (${orders.length}) ↓`}
                </p>
              )}
            </div>
          )}

          {/* PUBLIC PROFILE: Rating input + Reviews */}
          {!isOwnProfile && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeUp 0.5s ease forwards', animationDelay: '0.3s', opacity: 0 }}>

              {/* Leave a review */}
              <div style={{ ...glassStyle, padding: '20px' }}>
                <h3 style={{ margin: '0 0 16px', color: '#2d3a2e', fontSize: '15px', fontWeight: '700' }}>Leave a Review</h3>

                {/* Star selector */}
                <div style={{ display: 'flex', gap: '4px', marginBottom: '14px' }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i}
                      onMouseEnter={() => setHoverRating(i + 1)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setSelectedRating(i + 1)}
                      style={{ fontSize: '28px', cursor: 'pointer', color: i < (hoverRating || selectedRating) ? '#3A5A40' : '#ccc', transition: 'color 0.15s' }}>
                      ★
                    </span>
                  ))}
                  {selectedRating > 0 && (
                    <span style={{ marginLeft: '8px', fontSize: '13px', color: '#3A5A40', fontWeight: '600', alignSelf: 'center' }}>
                      {['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][selectedRating]}
                    </span>
                  )}
                </div>

                {/* Comment box */}
                <textarea
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder='Share your experience with this shop...'
                  rows={3}
                  style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.5)', backgroundColor: 'rgba(255,255,255,0.4)', fontSize: '13px', color: '#2d3a2e', resize: 'none', fontFamily: 'Inter, sans-serif', boxSizing: 'border-box' }}
                />

                <button
                  onClick={handleSubmitReview}
                  disabled={!selectedRating || !comment.trim() || submitting}
                  style={{ marginTop: '10px', display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: (!selectedRating || !comment.trim()) ? 'rgba(58,90,64,0.3)' : '#3A5A40', color: 'white', border: 'none', borderRadius: '12px', padding: '10px 18px', fontSize: '13px', fontWeight: '700', cursor: (!selectedRating || !comment.trim()) ? 'not-allowed' : 'pointer', transition: 'background 0.2s' }}>
                  <Send size={13} /> {submitting ? 'Submitting...' : submitted ? '✓ Submitted!' : 'Submit Review'}
                </button>
              </div>

              {/* Existing reviews */}
              <div style={{ ...glassStyle, padding: '20px' }}>
                <h3 style={{ margin: '0 0 16px', color: '#2d3a2e', fontSize: '15px', fontWeight: '700' }}>
                  Reviews ({reviews.length})
                </h3>
                <div style={{ display: 'flex', gap: '14px', overflowX: 'auto', paddingBottom: '8px',  scrollbarWidth:'none', flexDirection:'column' }}>
                  {reviews.map(r => (
                    <TestimonialCard key={r.id} image={r.photo} name={r.name} date={r.date} review={r.review} rating={r.rating} />
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>
      </div>
    </div>
  )
}

export default PetShopProfile