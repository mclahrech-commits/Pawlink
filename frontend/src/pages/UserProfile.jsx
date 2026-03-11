import React, { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import '@fontsource/inter'
import { Pencil, MapPin, Calendar, Heart, ShieldCheck, ShoppingBag, Bookmark, PawPrint, ChevronRight, Plus, Clock, Scissors, Stethoscope, X, UserX ,Send} from 'lucide-react'
import { useNavigate } from 'react-router-dom'



const yearJoined = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).getFullYear()
}
const MOCK_USER = {
  firstName: 'Nasro',
  lastName: 'Ben',
  role: 'User',
  bio: 'Passionate pet advocate and dedicated parent to two energetic Golden Retrievers. Always exploring the best organic treats and local walking trails.',
  memberSince: '2023-04-12T00:00:00Z',
  location: 'Djelfa',
  savedItems: 12,
  profilePhoto: '/default-avatar.jpg',
}

const MOCK_ORDERS = [
  { id: 1, name: 'Premium Kibble 10kg', date: 'Oct 28', price: 500, status: 'Delivered', image: '/dogfood.jpg' },
  { id: 2, name: 'Squeaky Plush Toy', date: 'Oct 30', price: 300, status: 'In Transit', image: '/toys.jpg' },
  { id: 3, name: 'Cat Litter Box', date: 'Nov 1', price: 350, status: 'Processing', image: '/litterbox.jpg' },
  { id: 4, name: 'Pet Carrier Bag', date: 'Nov 5', price: 400, status: 'Delivered', image: '/carrier.jpg' },
  { id: 5, name: 'Dog Collar & Leash', date: 'Nov 8', price: 250, status: 'Delivered', image: '/collar.jpg' },
]

const MOCK_PETS = [
  { id: 1, name: 'Cooper', breed: 'Golden Retriever', age: '3 yrs', image: '/dog1.jpg', status: 'Healthy' },
  { id: 2, name: 'Luna', breed: 'Persian Cat', age: '5 yrs', image: '/dog2.jpg', status: 'Vaccination Due' },
  { id: 3, name: 'Rocky', breed: 'Labrador', age: '2 yrs', image: '/dog3.jpg', status: 'Healthy' },
]

const MOCK_APPOINTMENTS = [
  { id: 1, type: 'Checkup', title: 'Regular Checkup - Cooper', clinic: 'Paws & Claws Veterinary Clinic', scheduledAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 2, type: 'Grooming', title: 'Grooming Session - Luna', clinic: 'Gentle Groomers Boutique', scheduledAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 3, type: 'Checkup', title: 'Vaccination - Rocky', clinic: 'City Pet Hospital', scheduledAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString() },
]

const MOCK_WISHLIST = [
  { id: 1, name: 'Orthopedic Dog Bed', price: 8000, image: '/carrier.jpg' },
  { id: 2, name: 'Modern Cat Tree', price: 5000, image: '/scratchingpost.jpg' },
  { id: 3, name: 'Pet Grooming Kit', price: 4500, image: '/grooming.jpg' },
  { id: 4, name: 'Vitamin Supplements', price: 1799, image: '/vitamins.jpg' },
]

const statusStyle = (status) => {
  if (status === 'Delivered') return { color: '#3A5A40', fontWeight: 'bold' }
  if (status === 'In Transit') return { color: '#D4830A', fontWeight: 'bold' }
  if (status === 'Processing') return { color: '#888', fontWeight: 'bold' }
  return {}
}

const petBadgeStyle = (status) => {
  if (status === 'Healthy') return { backgroundColor: '#D4EDDA', color: '#3A5A40' }
  if (status === 'Vaccination Due') return { backgroundColor: '#FFF3CD', color: '#D4830A' }
  return { backgroundColor: '#EAE7E0', color: '#888' }
}


const formatAppointmentDate = (isoString) => {
  const date = new Date(isoString)
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

const formatAppointmentTime = (isoString) => {
  const date = new Date(isoString)
  return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

const isUpcoming = (isoString) => new Date(isoString) > new Date()
const AppointmentIcon = ({ type }) => (
  <div style={{
    width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    backgroundColor: type === 'Grooming' ? '#FFF3CD' : '#D4EDDA',
  }}>
    {type === 'Grooming' ? <Scissors size={16} color='#D4830A' /> : <Stethoscope size={16} color='#3A5A40' />}
  </div>
)

const UserProfile = () => {
  const [user, setUser] = useState(null)
  const [orders, setOrders] = useState([])
  const [pets, setPets] = useState([])
  const [appointments, setAppointments] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [showAllOrders, setShowAllOrders] = useState(false)
  const [showAllAppointments, setShowAllAppointments] = useState(false)
  const [showAllWishlist, setShowAllWishlist] = useState(false)
  const [loading, setLoading] = useState(true)
  const { id } = useParams()
  const isOwnProfile = !id
   const navigate = useNavigate()

  useEffect(() => {
    const token = localStorage.getItem('token')
   

    if (id) {
      // Viewing someone else's profile — fetch their public data
      // TODO: fetch(`/api/users/${id}/public`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(data => { setUser(data); setPets(data.pets || []); setLoading(false) })
      setUser({ ...MOCK_USER, firstName: 'sea', lastName: 'salt', bio: 'viltrumite lover from gda.', location: 'gda' })
      setPets(MOCK_PETS)
      setLoading(false)
    } else {
      // Viewing your own profile
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]))
          setUser(payload)
        } catch (e) {
          localStorage.removeItem('token')
          setUser(MOCK_USER)
        }
      } else {
        setUser(MOCK_USER)
      }

      // TODO: replace with real fetches when backend is ready
      // fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(setOrders)
      // fetch('/api/pets', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(setPets)
      // fetch('/api/appointments', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(setAppointments)
      // fetch('/api/wishlist', { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()).then(setWishlist)
      setOrders(MOCK_ORDERS)
      setPets(MOCK_PETS)
      setAppointments(MOCK_APPOINTMENTS.filter(a => isUpcoming(a.scheduledAt)))
      setWishlist(MOCK_WISHLIST)
      setLoading(false)
    }
  }, [id])

  const removeFromWishlist = (id) => {
    setWishlist(prev => prev.filter(item => item.id !== id))
    // TODO: fetch(`/api/wishlist/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
  }

  const visibleOrders = showAllOrders ? orders : orders.slice(0, 2)
  const visibleAppointments = showAllAppointments ? appointments : appointments.slice(0, 2)
  const visibleWishlist = showAllWishlist ? wishlist : wishlist.slice(0, 4)

  if (!user) return (
    <div style={{ minHeight: '100vh', backgroundColor: '#DAD7CD', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#3A5A40', fontFamily: 'Inter, sans-serif' }}>Loading...</p>
    </div>
  )

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#DAD7CD',
      padding: '30px 60px',
      boxSizing: 'border-box',
      fontFamily: 'Inter, sans-serif',
    }}>
      <style>{`
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .skeleton {
          background: linear-gradient(90deg, #e0ddd6 25%, #f0ede8 50%, #e0ddd6 75%);
          background-size: 800px 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 8px;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Profile Card */}
      <div style={{
        minHeight: '318px', maxWidth: '1120px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.25)',
        backgroundColor: '#F5F2EC', borderRadius: '16px',
        border: '1px solid #E0DDD6', padding: '24px',
        marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '24px',
        animation: 'fadeUp 0.5s ease forwards',
        animationDelay: '0s', opacity: 0,
      }}>
        <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0 }}>
          <div style={{ width: '90px', height: '90px', borderRadius: '50%', backgroundColor: '#DAD7CD', border: '3px solid white', overflow: 'hidden' }}>
            <img src={user.profilePhoto || '/default-avatar.jpg'} alt='profile'
              onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'opacity 0.2s' }} />
          </div>
          <div style={{ position: 'absolute', bottom: '2px', right: '2px', width: '22px', height: '22px', backgroundColor: '#3A5A40', borderRadius: '50%', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldCheck size={12} color='white' />
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <h2 style={{ margin: 0, color: '#3A5A40', fontSize: '1.6rem' }}>{user.firstName} {user.lastName}</h2>
            <span style={{ backgroundColor: '#588157', color: '#E8F0E9', fontSize: '11px', fontWeight: 'bold', padding: '3px 10px', borderRadius: '20px' }}>
              {user.role?.toUpperCase() || 'USER'}
            </span>
          </div>
          <p style={{ margin: '0 0 12px 0', color: '#666', fontSize: '14px', lineHeight: '1.6' }}>{user.bio || 'No bio yet.'}</p>
          <div style={{ display: 'flex', gap: '20px', color: '#888', fontSize: '13px', marginBottom: '16px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Calendar size={14} /> Member since {yearJoined(user.memberSince)}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><MapPin size={14} /> {user.location || 'Location'}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Heart size={14} /> {wishlist.length} Saved Items</span>
          </div>
          {isOwnProfile ? (
            
            <button style={{ backgroundColor: '#588157', color: 'white', border: 'none', borderRadius: '20px', padding: '10px 20px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }} onClick={()=> navigate('/edit')}>
              <Pencil size={14} /> Edit Profile
            </button>
            
          ) : (
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                  onClick={() => window.open(`https://t.me/${shop.telegram}`, '_blank')}
                  style={{ flex: 1, backgroundColor: '#598158', color: 'white', border: 'none', borderRadius: '12px', padding: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                 <Send size={13} /> Telegram
                </button>
              <button style={{ backgroundColor: 'transparent', color: '#888', border: '1px solid #ddd', borderRadius: '20px', padding: '10px 20px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <UserX size={14} /> Block
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Two-Column Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: isOwnProfile ? '1fr 1fr' : '1fr', gap: '24px', alignItems: 'start' }}>

        {/* LEFT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* My Furry Friends */}
          <div style={{ backgroundColor: '#F5F2EC', borderRadius: '16px', border: '1px solid #E0DDD6', padding: '20px', animation: 'fadeUp 0.5s ease forwards', animationDelay: '0.15s', opacity: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, color: '#3A5A40', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '5px' }}><PawPrint size={16} /> My Furry Friends</h3>
              <button style={{ backgroundColor: 'transparent', border: '1px solid #3A5A40', color: '#3A5A40', borderRadius: '20px', padding: '4px 12px', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Plus size={12} /> Add Pet
              </button>
            </div>
            {loading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} style={{ display: 'flex', gap: '12px', padding: '10px 14px', backgroundColor: '#EAE7E0', borderRadius: '12px', alignItems: 'center', marginBottom: '10px' }}>
                  <div className="skeleton" style={{ width: '44px', height: '44px', borderRadius: '50%', flexShrink: 0 }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div className="skeleton" style={{ width: '120px', height: '13px' }} />
                    <div className="skeleton" style={{ width: '80px', height: '11px' }} />
                  </div>
                  <div className="skeleton" style={{ width: '60px', height: '20px', borderRadius: '20px' }} />
                </div>
              ))
            ) : pets.length === 0 ? (
              <p style={{ color: '#888', fontSize: '13px', textAlign: 'center', margin: '20px 0' }}>No pets added yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {pets.map(pet => (
                  <div key={pet.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: '#EAE7E0', borderRadius: '12px', padding: '10px 14px' }}>
                    <img src={pet.image} alt={pet.name} style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0, border: '2px solid white' }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: '600', fontSize: '13px', color: '#3A5A40' }}>{pet.name}</p>
                      <p style={{ margin: 0, fontSize: '11px', color: '#888' }}>{pet.breed} • {pet.age}</p>
                    </div>
                    <span style={{ fontSize: '10px', fontWeight: 'bold', padding: '3px 8px', borderRadius: '20px', ...petBadgeStyle(pet.status) }}>
                      {pet.status.toUpperCase()}
                    </span>
                    <ChevronRight size={14} color='#888' />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Appointments — only on own profile */}
          {isOwnProfile && <div style={{ backgroundColor: '#F5F2EC', borderRadius: '16px', border: '1px solid #E0DDD6', padding: '20px', animation: 'fadeUp 0.5s ease forwards', animationDelay: '0.25s', opacity: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, color: '#3A5A40', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '5px' }}><Calendar size={16} /> Upcoming Appointments</h3>
              <button style={{ backgroundColor: 'transparent', border: '1px solid #3A5A40', color: '#3A5A40', borderRadius: '20px', padding: '4px 12px', cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Plus size={12} /> Book
              </button>
            </div>
            {loading ? (
              [...Array(2)].map((_, i) => (
                <div key={i} style={{ display: 'flex', gap: '12px', padding: '10px 14px', backgroundColor: '#EAE7E0', borderRadius: '12px', alignItems: 'center', marginBottom: '10px' }}>
                  <div className="skeleton" style={{ width: '36px', height: '36px', borderRadius: '10px', flexShrink: 0 }} />
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div className="skeleton" style={{ width: '150px', height: '13px' }} />
                    <div className="skeleton" style={{ width: '100px', height: '11px' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
                    <div className="skeleton" style={{ width: '80px', height: '12px' }} />
                    <div className="skeleton" style={{ width: '60px', height: '11px' }} />
                  </div>
                </div>
              ))
            ) : appointments.length === 0 ? (
              <p style={{ color: '#888', fontSize: '13px', textAlign: 'center', margin: '20px 0' }}>No upcoming appointments.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {visibleAppointments.map(appt => (
                  <div key={appt.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: '#EAE7E0', borderRadius: '12px', padding: '10px 14px' }}>
                    <AppointmentIcon type={appt.type} />
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: '600', fontSize: '13px', color: '#3A5A40' }}>{appt.title}</p>
                      <p style={{ margin: 0, fontSize: '11px', color: '#888' }}>{appt.clinic}</p>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <p style={{ margin: 0, fontSize: '12px', fontWeight: '600', color: '#3A5A40' }}>{formatAppointmentDate(appt.scheduledAt)}</p>
                      <p style={{ margin: 0, fontSize: '11px', color: '#888', display: 'flex', alignItems: 'center', gap: '3px', justifyContent: 'flex-end' }}>
                        <Clock size={10} /> {formatAppointmentTime(appt.scheduledAt)}
                      </p>
                    </div>
                    <ChevronRight size={14} color='#888' />
                  </div>
                ))}
              </div>
            )}
            {appointments.length > 2 && (
              <p onClick={() => setShowAllAppointments(prev => !prev)} style={{ textAlign: 'center', color: '#3A5A40', fontSize: '13px', cursor: 'pointer', marginBottom: 0, marginTop: '12px' }}>
                {showAllAppointments ? 'Show Less ↑' : `View All (${appointments.length}) ↓`}
              </p>
            )}
          </div>}

        </div>

        {/* RIGHT COLUMN — only shown on own profile */}
        {isOwnProfile && <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Recent Orders */}
          <div style={{ backgroundColor: '#F5F2EC', borderRadius: '16px', border: '1px solid #E0DDD6', padding: '20px', animation: 'fadeUp 0.5s ease forwards', animationDelay: '0.2s', opacity: 0 }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#3A5A40', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <ShoppingBag size={16} /> Recent Orders
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {loading ? (
                [...Array(2)].map((_, i) => (
                  <div key={i} style={{ display: 'flex', gap: '12px', padding: '10px 14px', backgroundColor: '#EAE7E0', borderRadius: '12px', alignItems: 'center' }}>
                    <div className="skeleton" style={{ width: '40px', height: '40px', borderRadius: '8px', flexShrink: 0 }} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div className="skeleton" style={{ width: '140px', height: '13px' }} />
                      <div className="skeleton" style={{ width: '60px', height: '11px' }} />
                    </div>
                    <div className="skeleton" style={{ width: '60px', height: '13px' }} />
                    <div className="skeleton" style={{ width: '50px', height: '13px' }} />
                  </div>
                ))
              ) : visibleOrders.map(order => (
                <div key={order.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', backgroundColor: '#EAE7E0', borderRadius: '12px', padding: '10px 14px' }}>
                  <img src={order.image} alt={order.name} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontWeight: '600', fontSize: '13px', color: '#3A5A40' }}>{order.name}</p>
                    <p style={{ margin: 0, fontSize: '11px', color: '#888' }}>{order.date}</p>
                  </div>
                  <span style={{ fontSize: '11px', ...statusStyle(order.status) }}>{order.status}</span>
                  <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#3A5A40', marginLeft: '8px' }}>{order.price} DA</span>
                  <ChevronRight size={14} color='#888' />
                </div>
              ))}
            </div>
            {orders.length > 2 && (
              <p onClick={() => setShowAllOrders(prev => !prev)} style={{ textAlign: 'center', color: '#3A5A40', fontSize: '13px', cursor: 'pointer', marginBottom: 0, marginTop: '12px' }}>
                {showAllOrders ? 'Show Less ↑' : `View All Orders (${orders.length}) ↓`}
              </p>
            )}
          </div>

          {/* My Wishlist */}
          <div style={{ backgroundColor: '#F5F2EC', borderRadius: '16px', border: '1px solid #E0DDD6', padding: '20px', animation: 'fadeUp 0.5s ease forwards', animationDelay: '0.3s', opacity: 0 }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#3A5A40', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Bookmark size={16} /> My Wishlist
            </h3>

            {loading ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {[...Array(4)].map((_, i) => (
                  <div key={i} style={{ backgroundColor: '#EAE7E0', borderRadius: '12px', overflow: 'hidden' }}>
                    <div className="skeleton" style={{ width: '100%', height: '100px', borderRadius: 0 }} />
                    <div style={{ padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div className="skeleton" style={{ width: '90%', height: '12px' }} />
                      <div className="skeleton" style={{ width: '50%', height: '12px' }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : wishlist.length === 0 ? (
              <p style={{ color: '#888', fontSize: '13px', textAlign: 'center', margin: '20px 0' }}>Your wishlist is empty.</p>
            ) : (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {visibleWishlist.map(item => (
                    <div key={item.id} style={{ position: 'relative', backgroundColor: '#EAE7E0', borderRadius: '12px', overflow: 'hidden' }}>
                      {/* Remove button */}
                      <button
                        onClick={() => removeFromWishlist(item.id)}
                        style={{ position: 'absolute', top: '6px', right: '6px', width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'rgba(0,0,0,0.3)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1 }}>
                        <X size={10} color='white' />
                      </button>
                      {/* Image */}
                      <img src={item.image} alt={item.name} style={{ width: '100%', height: '100px', objectFit: 'cover' }} />
                      {/* Name + price */}
                      <div style={{ padding: '8px 10px' }}>
                        <p style={{ margin: 0, fontSize: '12px', fontWeight: '600', color: '#3A5A40' }}>{item.name}</p>
                        <p style={{ margin: 0, fontSize: '12px', color: '#588157', fontWeight: 'bold' }}>{item.price.toLocaleString()} DA</p>
                      </div>
                    </div>
                  ))}
                </div>

                {wishlist.length > 4 && (
                  <p onClick={() => setShowAllWishlist(prev => !prev)} style={{ textAlign: 'center', color: '#3A5A40', fontSize: '13px', cursor: 'pointer', marginBottom: 0, marginTop: '12px' }}>
                    {showAllWishlist ? 'Show Less ↑' : `View All (${wishlist.length}) ↓`}
                  </p>
                )}
              </>
            )}
          </div>

        </div>}
      </div>
    </div>
  )
}

export default UserProfile