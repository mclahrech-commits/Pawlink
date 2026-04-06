import React, { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import '@fontsource/inter'
import { Pencil, MapPin, Calendar, Heart, ShieldCheck, ShoppingBag, Bookmark, PawPrint, ChevronRight, Plus, Clock, Scissors, Stethoscope, X, UserX, Send, Flag, ShieldAlert, AlertTriangle, Trash2, Ban } from 'lucide-react'
import { useUser } from '../components/UserContext'
import { getImageUrl } from '../utils/getImageUrl'


const yearJoined = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).getFullYear()
}



const MOCK_PETS = [
  { id: 1, name: 'Cooper', breed: 'Golden Retriever', age: '3 yrs', image: '/dog1.jpg', status: 'Healthy'          },
  { id: 2, name: 'Luna',   breed: 'Persian Cat',      age: '5 yrs', image: '/dog2.jpg', status: 'Vaccination Due'  },
  { id: 3, name: 'Rocky',  breed: 'Labrador',         age: '2 yrs', image: '/dog3.jpg', status: 'Healthy'          },
]

const MOCK_APPOINTMENTS = [
  { id: 1, type: 'Checkup',  title: 'Regular Checkup - Cooper',  clinic: 'Paws & Claws Veterinary Clinic', scheduledAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 2, type: 'Grooming', title: 'Grooming Session - Luna',   clinic: 'Gentle Groomers Boutique',       scheduledAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 3, type: 'Checkup',  title: 'Vaccination - Rocky',       clinic: 'City Pet Hospital',               scheduledAt: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString() },
]


const statusStyle = (s) => {
  if (s === 'Delivered')  return { color: '#3A5A40', fontWeight: 'bold' }
  if (s === 'In Transit') return { color: '#D4830A', fontWeight: 'bold' }
  if (s === 'Processing') return { color: '#888',    fontWeight: 'bold' }
  return {}
}

const petBadgeStyle = (s) => {
  if (s === 'Healthy')          return { backgroundColor: '#D4EDDA', color: '#3A5A40' }
  if (s === 'Vaccination Due')  return { backgroundColor: '#FFF3CD', color: '#D4830A' }
  return { backgroundColor: '#EAE7E0', color: '#888' }
}

const formatAppointmentDate = (iso) => new Date(iso).toLocaleDateString('en-GB',  { day: 'numeric', month: 'short', year: 'numeric' })
const formatAppointmentTime = (iso) => new Date(iso).toLocaleTimeString('en-US',  { hour: '2-digit', minute: '2-digit' })
const isUpcoming = (iso) => new Date(iso) > new Date()

const AppointmentIcon = ({ type }) => (
  <div style={{ width:'36px', height:'36px', borderRadius:'10px', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', backgroundColor: type === 'Grooming' ? '#FFF3CD' : '#D4EDDA' }}>
    {type === 'Grooming' ? <Scissors size={16} color='#D4830A' /> : <Stethoscope size={16} color='#3A5A40' />}
  </div>
)

// ── Admin / Report Modal ───────────────────────────────────────────────────────
const AdminModal = ({ modal, targetName, adminReason, setAdminReason, adminDone, onConfirm, onClose }) => {
  if (!modal) return null
  const colors     = { ban: '#c0392b', delete: '#c0392b', warn: '#D4830A', report: '#3A5A40' }
  const labels     = { ban: '🚫 Ban User', warn: '⚠️ Send Warning', delete: '🗑️ Delete Account', report: '🚩 Report User' }
  const descs      = {
    ban:    `This will prevent ${targetName} from accessing the platform.`,
    warn:   `A warning message will be sent to ${targetName}.`,
    delete: `This permanently deletes ${targetName}'s account. Cannot be undone.`,
    report: 'Your report will be reviewed by the admin team.',
  }
  const doneLabels = { ban: 'Account banned', warn: 'Warning sent', delete: 'Account deleted', report: 'Report submitted' }
  const doneIcons  = { ban: '🚫', warn: '⚠️', delete: '🗑️', report: '🚩' }

  return (
    <div style={{ position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.5)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}>
      <div style={{ backgroundColor:'white', borderRadius:'20px', padding:'28px', width:'100%', maxWidth:'420px', boxShadow:'0 20px 60px rgba(0,0,0,0.3)', fontFamily:'Inter, sans-serif' }}>
        {adminDone ? (
          <div style={{ textAlign:'center', padding:'16px 0' }}>
            <div style={{ fontSize:'40px', marginBottom:'12px' }}>{doneIcons[adminDone]}</div>
            <p style={{ margin:0, fontWeight:'700', fontSize:'15px', color:'#2d3a2e' }}>{doneLabels[adminDone]}</p>
          </div>
        ) : (
          <>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
              <h3 style={{ margin:0, fontSize:'16px', fontWeight:'800', color:colors[modal] }}>{labels[modal]}</h3>
              <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', padding:'4px' }}><X size={18} color='#aaa' /></button>
            </div>
            <p style={{ margin:'0 0 14px', fontSize:'13px', color:'#6a7a6c' }}>{descs[modal]}</p>
            <label style={{ display:'block', fontSize:'12px', fontWeight:'700', color:'#5a6a5c', marginBottom:'8px' }}>
              {modal === 'warn' ? 'Warning message' : 'Reason'}
            </label>
            <textarea
              value={adminReason} onChange={e => setAdminReason(e.target.value)}
              placeholder={modal === 'warn' ? 'Write the warning message...' : 'Describe the reason...'}
              rows={3}
              style={{ width:'100%', padding:'11px 14px', borderRadius:'12px', border:'1.5px solid #DAD7CD', fontSize:'13px', fontFamily:'Inter, sans-serif', resize:'none', outline:'none', boxSizing:'border-box' }}
            />
            <div style={{ display:'flex', gap:'10px', marginTop:'16px' }}>
              <button onClick={onClose} style={{ flex:1, padding:'11px', borderRadius:'100px', border:'1.5px solid #DAD7CD', backgroundColor:'transparent', cursor:'pointer', fontSize:'13px', fontWeight:'700', color:'#888' }}>
                Cancel
              </button>
              <button onClick={() => onConfirm(modal)} disabled={!adminReason.trim()}
                style={{ flex:1, padding:'11px', borderRadius:'100px', border:'none', cursor: adminReason.trim() ? 'pointer' : 'not-allowed', fontSize:'13px', fontWeight:'700', color:'white', backgroundColor:colors[modal], opacity: adminReason.trim() ? 1 : 0.5 }}>
                Confirm
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────────
const UserProfile = () => {
  const { user: contextUser, updateUser } = useUser()
  const [profileUser, setProfileUser]               = useState(null)
  const [orders, setOrders]                         = useState([])
  const [pets, setPets]                             = useState([])
  const [appointments, setAppointments]             = useState([])
  const [wishlist, setWishlist]                     = useState([])
  const [showAllOrders, setShowAllOrders]           = useState(false)
  const [showAllAppointments, setShowAllAppointments] = useState(false)
  const [showAllWishlist, setShowAllWishlist]       = useState(false)
  const [loading, setLoading]                       = useState(true)
  const [adminModal, setAdminModal]                 = useState(null)
  const [adminReason, setAdminReason]               = useState('')
  const [adminDone, setAdminDone]                   = useState(null)

  const { id } = useParams()
  const isOwnProfile = !id
  const navigate = useNavigate()

  const savedUser = JSON.parse(localStorage.getItem('user') || '{}')
  const isAdmin = savedUser?.role === 'admin' || contextUser?.role === 'admin'



useEffect(() => {
  const loadProfile = async () => {
    setLoading(true)
    try {
      // Get token from localStorage — saved during login
      const token = localStorage.getItem('token')

      // ── SECURITY: if no token and viewing own profile → redirect to login ──
      if (!token && !id) {
        navigate('/login')
        return
      }

      if (id) {
        // ── PUBLIC PROFILE VIEW (viewing someone else's profile) ──
        // Fetch the target user's public info from backend
        const res = await fetch(`http://localhost:3000/api/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })

        // ── SECURITY: if token expired or invalid → redirect to login ──
        if (res.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          navigate('/login')
          return
        }

        const data = await res.json()
        if (data.success) {
          setProfileUser(data.data)
          // TODO: fetch this user's public pets when pet ownership is implemented
          // GET /api/animals?owner=id
          setPets([]) // no pets for public view yet
        }
      } else {
        // ── OWN PROFILE VIEW (viewing your own profile) ──
        // Get user info from localStorage (saved during login)
        const savedUser = JSON.parse(localStorage.getItem('user') || '{}')

        // ── SECURITY: if no saved user → redirect to login ──
        const userId = savedUser?._id || savedUser?.id
        if (!userId) {
          navigate('/login')
          return
        }

        setProfileUser(savedUser)

        // Fetch real orders from backend
        const ordersRes = await fetch('http://localhost:3000/api/orders/my-orders', {
          headers: { Authorization: `Bearer ${token}` }
        })

        // ── SECURITY: if token expired → clear storage and redirect ──
        if (ordersRes.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          navigate('/login')
          return
        }

        const ordersData = await ordersRes.json()
        if (ordersData.success) setOrders(ordersData.data)

        // Fetch real wishlist from backend
        const wishlistRes = await fetch(`http://localhost:3000/api/wishlist`, {
         headers: { Authorization: `Bearer ${token}` }
        })
        const wishlistData = await wishlistRes.json()
        if (wishlistData.success) setWishlist(wishlistData.data)

      const apptRes = await fetch('http://localhost:3000/api/veterinarians/appointments/mine', {
              headers: { Authorization: `Bearer ${token}` }
            })
      if (apptRes.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
      return
  }
    const apptData = await apptRes.json()
      if (apptData.success) {
  // Only show upcoming appointments (same filter as before)
  setAppointments(apptData.data.filter(a => isUpcoming(a.date)))
}

        // TODO: fetch real pets when animal ownership is connected
        // GET /api/animals?owner=savedUser.id
        setPets(MOCK_PETS)

        const petsRes = await fetch(`http://localhost:3000/api/animals?owner=${userId}`, {
            headers: { Authorization: `Bearer ${token}` }
                })
        const petsData = await petsRes.json()
        if (petsData.success) setPets(petsData.data)
      }
    } catch (err) {
      console.error('Failed to load profile:', err)
    } finally {
      setLoading(false)
    }
  }

  loadProfile()
}, [navigate, id])

 const removeFromWishlist = async (itemId) => {
  const token = localStorage.getItem('token')
  const savedUser = JSON.parse(localStorage.getItem('user') || '{}')
  const userId = savedUser?._id || savedUser?.id
  // ── SECURITY: no token or user → redirect to login ──
  if (!token || !userId) {
    navigate('/login')
    return
  }

  try {
    const res = await fetch(`http://localhost:3000/api/wishlist/${itemId}`, {
    method: 'DELETE',
     headers: { Authorization: `Bearer ${token}` }
     })

    // ── SECURITY: token expired → clear and redirect ──
    if (res.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      navigate('/login')
      return
    }

    // Update UI only after successful backend delete
    if (res.ok) {
     setWishlist(prev => prev.filter(item => (item.product?._id || item._id) !== itemId))
     const current = contextUser?.productWishlist || []
     updateUser({ productWishlist: current.filter(id => id !== itemId) })
     }
  } catch (err) {
    console.error('Failed to remove from wishlist:', err)
  }
}

  const visibleOrders       = showAllOrders       ? orders       : orders.slice(0, 2)
  const visibleAppointments = showAllAppointments ? appointments : appointments.slice(0, 2)
  const visibleWishlist     = showAllWishlist     ? wishlist     : wishlist.slice(0, 4)

const handleAdminConfirm = async (action) => {
  if (!adminReason.trim()) return

  const token = localStorage.getItem('token')
  const targetId = id

  // ── SECURITY: no token → redirect to login ──
  if (!token) {
    navigate('/login')
    return
  }

  try {
    if (action === 'ban') {
      const res = await fetch(`http://localhost:3000/api/admin/users/${targetId}/ban`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ reason: adminReason })
      })
      // ── SECURITY: if not admin or token expired ──
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
        return
      }
    } else if (action === 'delete') {
      const res = await fetch(`http://localhost:3000/api/admin/users/${targetId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      // ── SECURITY: if not admin or token expired ──
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
        return
      }
    } else if (action === 'warn') {
      // TODO: warning system not built yet on backend
      // POST /api/admin/users/:id/warn { message: adminReason }
      console.log('warn not implemented yet')
    } else if (action === 'report') {
      // TODO: reports system not built yet on backend
      // POST /api/reports { targetId, targetType: 'user', reason: adminReason }
      console.log('report not implemented yet')
    }

    setAdminDone(action)
    setTimeout(() => {
      setAdminModal(null)
      setAdminReason('')
      setAdminDone(null)
    }, 1800)
  } catch (err) {
    console.error('Admin action failed:', err)
  }
}

  const closeModal = () => { setAdminModal(null); setAdminReason('') }

  const user = profileUser

  if (!user) return (
    <div style={{ minHeight:'100vh', backgroundColor:'#DAD7CD', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <p style={{ color:'#3A5A40', fontFamily:'Inter, sans-serif' }}>Loading...</p>
    </div>
  )

  const displayName = user.firstName
    ? `${user.firstName} ${user.lastName || ''}`.trim()
    : user.name || 'Unknown'

  return (
    <div style={{ minHeight:'100vh', backgroundColor:'#DAD7CD', padding:'30px 60px', boxSizing:'border-box', fontFamily:'Inter, sans-serif' }}>
      <style>{`
        @keyframes shimmer { 0% { background-position:-400px 0; } 100% { background-position:400px 0; } }
        .skeleton { background: linear-gradient(90deg,#e0ddd6 25%,#f0ede8 50%,#e0ddd6 75%); background-size:800px 100%; animation:shimmer 1.5s infinite; border-radius:8px; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        .admin-action-user:hover { opacity: 0.8; }
      `}</style>

      {/* ── MODAL ── */}
      <AdminModal modal={adminModal} targetName={displayName} adminReason={adminReason} setAdminReason={setAdminReason} adminDone={adminDone} onConfirm={handleAdminConfirm} onClose={closeModal} />

      {/* ── ADMIN TOOLBAR ── */}
      {isAdmin && !isOwnProfile && (
        <div style={{ borderRadius:'14px', padding:'12px 20px', marginBottom:'16px', backgroundColor:'#1a0a0a', border:'1px solid rgba(192,57,43,0.35)', display:'flex', alignItems:'center', gap:'10px', flexWrap:'wrap', maxWidth:'1120px' }}>
          <ShieldAlert size={15} color='#e74c3c' />
          <span style={{ fontSize:'12px', fontWeight:'700', color:'#e74c3c', flex:1, letterSpacing:'0.5px' }}>ADMIN VIEW — {displayName}</span>
          <button className='admin-action-user' onClick={() => setAdminModal('warn')}
            style={{ display:'flex', alignItems:'center', gap:'6px', padding:'7px 14px', borderRadius:'100px', border:'none', cursor:'pointer', fontSize:'12px', fontWeight:'700', fontFamily:'Inter, sans-serif', backgroundColor:'rgba(212,131,10,0.2)', color:'#D4830A', transition:'opacity 0.15s' }}>
            <AlertTriangle size={12} /> Warn
          </button>
          <button className='admin-action-user' onClick={() => setAdminModal('ban')}
            style={{ display:'flex', alignItems:'center', gap:'6px', padding:'7px 14px', borderRadius:'100px', border:'none', cursor:'pointer', fontSize:'12px', fontWeight:'700', fontFamily:'Inter, sans-serif', backgroundColor:'rgba(192,57,43,0.2)', color:'#e74c3c', transition:'opacity 0.15s' }}>
            <Ban size={12} /> Ban
          </button>
          <button className='admin-action-user' onClick={() => setAdminModal('delete')}
            style={{ display:'flex', alignItems:'center', gap:'6px', padding:'7px 14px', borderRadius:'100px', border:'none', cursor:'pointer', fontSize:'12px', fontWeight:'700', fontFamily:'Inter, sans-serif', backgroundColor:'rgba(120,0,0,0.25)', color:'#c0392b', transition:'opacity 0.15s' }}>
            <Trash2 size={12} /> Delete Account
          </button>
        </div>
      )}

      {/* ── PROFILE CARD ── */}
      <div style={{ minHeight:'318px', maxWidth:'1120px', boxShadow:'0 8px 30px rgba(0,0,0,0.25)', backgroundColor:'#F5F2EC', borderRadius:'16px', border:'1px solid #E0DDD6', padding:'24px', marginBottom:'24px', display:'flex', alignItems:'center', gap:'24px', animation:'fadeUp 0.5s ease forwards', animationDelay:'0s', opacity:0 }}>
        <div style={{ position:'relative', width:'90px', height:'90px', flexShrink:0 }}>
          <div style={{ width:'90px', height:'90px', borderRadius:'50%', backgroundColor:'#DAD7CD', border:'3px solid white', overflow:'hidden' }}>
            <img src={getImageUrl(user.image || user.profilePhoto) || '/default-avatar.jpg'} alt='profile'
              onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              style={{ width:'100%', height:'100%', objectFit:'cover', transition:'opacity 0.2s' }} />
          </div>
          <div style={{ position:'absolute', bottom:'2px', right:'2px', width:'22px', height:'22px', backgroundColor:'#3A5A40', borderRadius:'50%', border:'2px solid white', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <ShieldCheck size={12} color='white' />
          </div>
        </div>

        <div style={{ flex:1 }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'8px' }}>
            <h2 style={{ margin:0, color:'#3A5A40', fontSize:'1.6rem' }}>{displayName}</h2>
            <span style={{ backgroundColor:'#588157', color:'#E8F0E9', fontSize:'11px', fontWeight:'bold', padding:'3px 10px', borderRadius:'20px' }}>
              {user.role?.toUpperCase() || 'USER'}
            </span>
          </div>
          <p style={{ margin:'0 0 12px', color:'#666', fontSize:'14px', lineHeight:'1.6' }}>{user.bio || 'No bio yet.'}</p>
          <div style={{ display:'flex', gap:'20px', color:'#888', fontSize:'13px', marginBottom:'16px' }}>
            <span style={{ display:'flex', alignItems:'center', gap:'5px' }}><Calendar size={14} /> Member since {yearJoined(user.createdAt || user.memberSince)}</span>
            <span style={{ display:'flex', alignItems:'center', gap:'5px' }}><MapPin size={14} /> {user.location || 'Location'}</span>
            {isOwnProfile && <span style={{ display:'flex', alignItems:'center', gap:'5px' }}><Heart size={14} /> {wishlist.length} Saved Items</span>}
          </div>

          {isOwnProfile ? (
            <button onClick={() => navigate('/edit')} style={{ backgroundColor:'#588157', color:'white', border:'none', borderRadius:'20px', padding:'10px 20px', cursor:'pointer', fontSize:'14px', fontWeight:'bold', display:'flex', alignItems:'center', gap:'6px' }}>
              <Pencil size={14} /> Edit Profile
            </button>
          ) : (
            <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
              <button onClick={() => window.open(`https://t.me/${user.telegram}`, '_blank')}
                style={{ backgroundColor:'#598158', color:'white', border:'none', borderRadius:'12px', padding:'10px 20px', cursor:'pointer', fontSize:'13px', fontWeight:'bold', display:'flex', alignItems:'center', gap:'6px' }}>
                <Send size={13} /> Telegram
              </button>
              <button style={{ backgroundColor:'transparent', color:'#888', border:'1px solid #ddd', borderRadius:'20px', padding:'10px 20px', cursor:'pointer', fontSize:'14px', fontWeight:'bold', display:'flex', alignItems:'center', gap:'6px' }}>
                <UserX size={14} /> Block
              </button>
              {/* Report — visible to everyone on public view */}
              <button onClick={() => setAdminModal('report')}
                style={{ display:'flex', alignItems:'center', gap:'7px', padding:'10px 20px', borderRadius:'20px', border:'1.5px solid rgba(192,57,43,0.25)', backgroundColor:'rgba(192,57,43,0.05)', cursor:'pointer', fontSize:'13px', fontWeight:'700', color:'#c0392b' }}>
                <Flag size={13} /> Report
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── BOTTOM GRID ── */}
      <div style={{ display:'grid', gridTemplateColumns: isOwnProfile ? '1fr 1fr' : '1fr', gap:'24px', alignItems:'start', maxWidth:'1120px' }}>

        {/* LEFT */}
        <div style={{ display:'flex', flexDirection:'column', gap:'24px' }}>

          {/* Pets */}
          <div style={{ backgroundColor:'#F5F2EC', borderRadius:'16px', border:'1px solid #E0DDD6', padding:'20px', animation:'fadeUp 0.5s ease forwards', animationDelay:'0.15s', opacity:0 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
              <h3 style={{ margin:0, color:'#3A5A40', fontSize:'1rem', display:'flex', alignItems:'center', gap:'5px' }}><PawPrint size={16} /> My Furry Friends</h3>
              {isOwnProfile && <button style={{ backgroundColor:'transparent', border:'1px solid #3A5A40', color:'#3A5A40', borderRadius:'20px', padding:'4px 12px', cursor:'pointer', fontSize:'12px', display:'flex', alignItems:'center', gap:'4px' }}><Plus size={12} /> Add Pet</button>}
            </div>
            {loading ? [...Array(3)].map((_, i) => (
              <div key={i} style={{ display:'flex', gap:'12px', padding:'10px 14px', backgroundColor:'#EAE7E0', borderRadius:'12px', alignItems:'center', marginBottom:'10px' }}>
                <div className="skeleton" style={{ width:'44px', height:'44px', borderRadius:'50%', flexShrink:0 }} />
                <div style={{ flex:1, display:'flex', flexDirection:'column', gap:'6px' }}>
                  <div className="skeleton" style={{ width:'120px', height:'13px' }} />
                  <div className="skeleton" style={{ width:'80px',  height:'11px' }} />
                </div>
                <div className="skeleton" style={{ width:'60px', height:'20px', borderRadius:'20px' }} />
              </div>
            )) : pets.length === 0 ? (
              <p style={{ color:'#888', fontSize:'13px', textAlign:'center', margin:'20px 0' }}>No pets added yet.</p>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                {pets.map(pet => (
                  <div key={pet.id} style={{ display:'flex', alignItems:'center', gap:'12px', backgroundColor:'#EAE7E0', borderRadius:'12px', padding:'10px 14px' }}>
                    <img src={getImageUrl(pet.image)} alt={pet.name} style={{ width:'44px', height:'44px', borderRadius:'50%', objectFit:'cover', flexShrink:0, border:'2px solid white' }} />
                    <div style={{ flex:1 }}>
                      <p style={{ margin:0, fontWeight:'600', fontSize:'13px', color:'#3A5A40' }}>{pet.name}</p>
                      <p style={{ margin:0, fontSize:'11px', color:'#888' }}>{pet.breed} • {pet.age}</p>
                    </div>
                    <span style={{ fontSize:'10px', fontWeight:'bold', padding:'3px 8px', borderRadius:'20px', ...petBadgeStyle(pet.status) }}>{pet.status.toUpperCase()}</span>
                    <ChevronRight size={14} color='#888' />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Appointments */}
          {isOwnProfile && (
            <div style={{ backgroundColor:'#F5F2EC', borderRadius:'16px', border:'1px solid #E0DDD6', padding:'20px', animation:'fadeUp 0.5s ease forwards', animationDelay:'0.25s', opacity:0 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'16px' }}>
                <h3 style={{ margin:0, color:'#3A5A40', fontSize:'1rem', display:'flex', alignItems:'center', gap:'5px' }}><Calendar size={16} /> Upcoming Appointments</h3>
                <button style={{ backgroundColor:'transparent', border:'1px solid #3A5A40', color:'#3A5A40', borderRadius:'20px', padding:'4px 12px', cursor:'pointer', fontSize:'12px', display:'flex', alignItems:'center', gap:'4px' }}><Plus size={12} /> Book</button>
              </div>
              {appointments.length === 0 ? (
                <p style={{ color:'#888', fontSize:'13px', textAlign:'center', margin:'20px 0' }}>No upcoming appointments.</p>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
                  {visibleAppointments.map(appt => (
                    <div key={appt.id} style={{ display:'flex', alignItems:'center', gap:'12px', backgroundColor:'#EAE7E0', borderRadius:'12px', padding:'10px 14px' }}>
                      <AppointmentIcon type={appt.type} />
                      <div style={{ flex:1 }}>
                      <p style={{ margin:0, fontWeight:'600', fontSize:'13px', color:'#3A5A40' }}> {appt.type} — {appt.animal?.name || 'General'}</p>
                      <p style={{ margin:0, fontSize:'11px', color:'#888' }}>{appt.vet?.name || 'Unknown Vet'}</p>                      </div>
                      <div style={{ textAlign:'right', flexShrink:0 }}>
                        <p style={{ margin:0, fontSize:'12px', fontWeight:'600', color:'#3A5A40' }}>{formatAppointmentDate(appt.date)}</p>
                        <p style={{ margin:0, fontSize:'11px', color:'#888', display:'flex', alignItems:'center', gap:'3px', justifyContent:'flex-end' }}>
                          <Clock size={10} /> {formatAppointmentTime(appt.date)}
                        </p>
                      </div>
                      <ChevronRight size={14} color='#888' />
                    </div>
                  ))}
                </div>
              )}
              {appointments.length > 2 && (
                <p onClick={() => setShowAllAppointments(p => !p)} style={{ textAlign:'center', color:'#3A5A40', fontSize:'13px', cursor:'pointer', margin:'12px 0 0' }}>
                  {showAllAppointments ? 'Show Less ↑' : `View All (${appointments.length}) ↓`}
                </p>
              )}
            </div>
          )}
        </div>

        {/* RIGHT — own profile only */}
        {isOwnProfile && (
          <div style={{ display:'flex', flexDirection:'column', gap:'24px' }}>

            {/* Orders */}
            <div style={{ backgroundColor:'#F5F2EC', borderRadius:'16px', border:'1px solid #E0DDD6', padding:'20px', animation:'fadeUp 0.5s ease forwards', animationDelay:'0.2s', opacity:0 }}>
              <h3 style={{ margin:'0 0 16px', color:'#3A5A40', fontSize:'1rem', display:'flex', alignItems:'center', gap:'5px' }}><ShoppingBag size={16} /> Recent Orders</h3>
              <div style={{ display:'flex', flexDirection:'column', gap:'10px' }}>
  {visibleOrders.map(order => (
   <div key={order._id} onClick={() => navigate(`/orders/${order._id}`)} style={{ display:'flex', alignItems:'center', gap:'12px', backgroundColor:'#EAE7E0', borderRadius:'12px', padding:'10px 14px', cursor:'pointer' }}>
    {/* Show first product image or fallback */}
    <img 
      src={getImageUrl(order.products[0]?.product?.image) || '/dogfood.jpg'}
      alt='order' 
      style={{ width:'40px', height:'40px', borderRadius:'8px', objectFit:'cover', flexShrink:0 }} 
    />
    <div style={{ flex:1 }}>
      {/* Show first product name or number of items */}
      <p style={{ margin:0, fontWeight:'600', fontSize:'13px', color:'#3A5A40' }}>
        {order.products[0]?.product?.name || `Order #${order._id?.slice(-6) || 'N/A'}`}
      </p>
      {/* Show formatted date */}
      <p style={{ margin:0, fontSize:'11px', color:'#888' }}>
        {new Date(order.createdAt).toLocaleDateString('en-GB', { day:'numeric', month:'short' })}
      </p>
    </div>
    <span style={{ fontSize:'11px', ...statusStyle(order.status) }}>{order.status}</span>
    <span style={{ fontSize:'13px', fontWeight:'bold', color:'#3A5A40', marginLeft:'8px' }}>
      {order.totalPrice} DA
    </span>
    <ChevronRight size={14} color='#888' />
  </div>
))}
              </div>
              {orders.length > 2 && (
                <p onClick={() => setShowAllOrders(p => !p)} style={{ textAlign:'center', color:'#3A5A40', fontSize:'13px', cursor:'pointer', margin:'12px 0 0' }}>
                  {showAllOrders ? 'Show Less ↑' : `View All Orders (${orders.length}) ↓`}
                </p>
              )}
            </div>

            {/* Wishlist */}
            <div style={{ backgroundColor:'#F5F2EC', borderRadius:'16px', border:'1px solid #E0DDD6', padding:'20px', animation:'fadeUp 0.5s ease forwards', animationDelay:'0.3s', opacity:0 }}>
              <h3 style={{ margin:'0 0 16px', color:'#3A5A40', fontSize:'1rem', display:'flex', alignItems:'center', gap:'5px' }}><Bookmark size={16} /> My Wishlist</h3>
              {wishlist.length === 0 ? (
                <p style={{ color:'#888', fontSize:'13px', textAlign:'center', margin:'20px 0' }}>Your wishlist is empty.</p>
              ) : (
                <>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
                    {visibleWishlist.map(item => (
                      <div key={item._id || item.id} style={{ position:'relative', backgroundColor:'#EAE7E0', borderRadius:'12px', overflow:'hidden' }}>
                        <button onClick={() => removeFromWishlist(item.product?._id || item._id ||item.id)} style={{ position:'absolute', top:'6px', right:'6px', width:'20px', height:'20px', borderRadius:'50%', backgroundColor:'rgba(0,0,0,0.3)', border:'none', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', zIndex:1 }}>
                          <X size={10} color='white' />
                        </button>
                        <img src={getImageUrl(item.product?.image || item.image)} alt={item.product?.name || item.name} style={{ width:'100%', height:'100px', objectFit:'cover' }} />
                        <div style={{ padding:'8px 10px' }}>
                          <p style={{ margin:0, fontSize:'12px', fontWeight:'600', color:'#3A5A40' }}>{item.product?.name || item.name}</p>
                          <p style={{ margin:0, fontSize:'12px', color:'#588157', fontWeight:'bold' }}>{(item.product?.price || item.price || 0).toLocaleString()} DA</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {wishlist.length > 4 && (
                    <p onClick={() => setShowAllWishlist(p => !p)} style={{ textAlign:'center', color:'#3A5A40', fontSize:'13px', cursor:'pointer', margin:'12px 0 0' }}>
                      {showAllWishlist ? 'Show Less ↑' : `View All (${wishlist.length}) ↓`}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default UserProfile