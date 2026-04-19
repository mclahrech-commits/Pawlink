import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, Store, Stethoscope, BarChart2, LogOut, ChevronRight, CheckCircle, XCircle, Flag, User, PawPrint, Search, Bell, Settings, ExternalLink, ShieldCheck } from 'lucide-react'
import '@fontsource/manrope'
import '@fontsource/sail'

const NAV_ITEMS = [
  { icon: <LayoutDashboard size={17} />, label: 'Overview',        route: '/admin'         },
  { icon: <Users size={17} />,           label: 'User Management', route: '/admin/users'   },
  { icon: <Store size={17} />,           label: 'Shops',           route: '/admin/shops'   },
  { icon: <Stethoscope size={17} />,     label: 'Vets',            route: '/admin/vets'    },
  { icon: <ShieldCheck size={17} />,     label: 'Verification',    route: '/admin/verification' },
  { icon: <User size={17} />,            label: 'Profile',         route: '/admin/profile' },
  { icon: <Flag size={17} />,            label: 'Flagged Reports', route: '/admin/reports' },
]

const MOCK_REPORTS = [
  { id: 1,  type: 'user',    name: 'Karim Bel',         reason: 'Harassment and inappropriate messages',    reportedBy: 'Nadia S.',   date: '2026-03-10', photo: '/dog1.jpg',  status: 'pending',  route: '/profile/karim-bel'        },
  { id: 2,  type: 'pet',     name: 'Rex (Husky)',        reason: 'Suspected animal abuse by owner',          reportedBy: 'Djamel M.',  date: '2026-03-09', photo: '/dog2.jpg',  status: 'pending',  route: '/pets/2'                   },
  { id: 3,  type: 'petshop', name: 'Furry Pals Store',   reason: 'Selling counterfeit pet products',         reportedBy: 'Amira K.',   date: '2026-03-08', photo: '/dog3.jpg',  status: 'reviewed', route: '/petshop/furry-pals'        },
  { id: 4,  type: 'user',    name: 'Yacine D.',          reason: 'Fake adoption listings to scam users',     reportedBy: 'Rania B.',   date: '2026-03-07', photo: '/dog1.jpg',  status: 'pending',  route: '/profile/yacine-d'         },
  { id: 5,  type: 'petshop', name: 'PawMart Algiers',    reason: 'Overcharging and misleading pricing',      reportedBy: 'Omar F.',    date: '2026-03-06', photo: '/dog2.jpg',  status: 'pending',  route: '/petshop/pawmart-algiers'   },
  { id: 6,  type: 'pet',     name: 'Mimi (Persian Cat)', reason: 'Listing appears to be stolen animal',      reportedBy: 'Sara N.',    date: '2026-03-05', photo: '/dog3.jpg',  status: 'reviewed', route: '/pets/6'                   },
]

const typeConfig = {
  user:    { label: 'User',    icon: <User size={13} />,     bg: 'rgba(88,129,87,0.12)',   color: '#3A5A40' },
  pet:     { label: 'Pet',     icon: <PawPrint size={13} />, bg: 'rgba(212,131,10,0.1)',   color: '#B8860B' },
  petshop: { label: 'PetShop', icon: <Store size={13} />,   bg: 'rgba(58,90,64,0.1)',     color: '#3A5A40' },
}

const FILTERS = ['All', 'Users', 'Pets', 'PetShops', 'Pending', 'Reviewed']

const AdminReports = () => {
  const navigate = useNavigate()
  const [activeNav, setActiveNav] = useState('Flagged Reports')
  const [reports, setReports] = useState([])
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [admin, setAdmin] = useState({ name: 'Admin', role: 'Super Admin', photo: '/vet-default.jpg' })

  // Load admin data — identical to ReportsManagement
  useEffect(() => {
    const loadAdmin = () => {
      try {
        const cached = localStorage.getItem('user')
        if (cached) {
          const parsed = JSON.parse(cached)
          const rawPhoto = parsed.photo || parsed.avatar || parsed.profilePicture || parsed.profileImage || parsed.image || parsed.picture || parsed.img || parsed.userPhoto || ''
          const photoUrl = rawPhoto 
            ? (rawPhoto.startsWith('http') ? rawPhoto : `http://localhost:3000/${rawPhoto.replace(/^\//, '')}`)
            : '/vet-default.jpg'
          setAdmin({
            name: parsed.name || parsed.username || parsed.email || parsed.fullName || 'Admin',
            role: parsed.role || parsed.type || parsed.userType || 'Super Admin',
            photo: photoUrl
          })
          return
        }
        const token = localStorage.getItem('token')
        if (token) {
          try {
            const base64Url = token.split('.')[1]
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
            const payload = JSON.parse(window.atob(base64))
            const rawPhoto = payload.photo || payload.avatar || payload.profilePicture || payload.profileImage || payload.image || ''
            const photoUrl = rawPhoto
              ? (rawPhoto.startsWith('http') ? rawPhoto : `http://localhost:3000/${rawPhoto.replace(/^\//, '')}`)
              : '/vet-default.jpg'
            setAdmin({
              name: payload.name || payload.username || payload.email || payload.fullName || 'Admin',
              role: payload.role || payload.type || 'Super Admin',
              photo: photoUrl
            })
          } catch (e) { console.log('Token decode failed', e) }
        }
      } catch (err) { console.error('Error loading admin:', err) }
    }
    loadAdmin()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/admin/login')
  }

  // Fetch reports on mount
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true)
        console.log("🔍 Fetching admin reports...")
        
        const fetchWithErrorHandling = async (url) => {
          const token = localStorage.getItem('token')
          console.log(`🔑 Token exists: ${!!token}`)
          const res = await fetch(url, {
            headers: {
              'Authorization': token ? `Bearer ${token}` : '',
              'Content-Type': 'application/json'
            }
          })
          console.log(`📍 ${url} - Status: ${res.status}`)
          
          const text = await res.text()
          console.log(`📄 Response text (first 200 chars): ${text.substring(0, 200)}`)
          
          if (!res.ok) {
            console.error(`Error from ${url}:`, res.statusText, text.substring(0, 200))
            return { success: false, data: [] }
          }
          
          try { return JSON.parse(text) } 
          catch (e) { return { success: false, data: [] } }
        }
        
        const [listingsRes, vetsRes, petsRes] = await Promise.all([
          fetchWithErrorHandling('http://localhost:3000/api/admin/listings/pending'),
          fetchWithErrorHandling('http://localhost:3000/api/admin/vets/pending'),
          fetchWithErrorHandling('http://localhost:3000/api/admin/petshops/pending')
        ])
        
        const transformedReports = []
        if (listingsRes.success && listingsRes.data) {
          transformedReports.push(...listingsRes.data.map(item => ({
            id: item._id,
            type: 'pet',
            name: item.name,
            reason: 'Pending listing approval',
            reportedBy: 'System',
            date: new Date(item.createdAt).toISOString().split('T')[0],
            status: 'pending',
            route: `/pets/${item._id}`
          })))
        }
        if (vetsRes.success && vetsRes.data) {
          transformedReports.push(...vetsRes.data.map(item => ({
            id: item._id,
            type: 'user',
            name: item.name,
            reason: 'Veterinarian verification pending',
            reportedBy: 'System',
            date: new Date(item.createdAt).toISOString().split('T')[0],
            status: 'pending',
            route: `/profile/${item._id}`
          })))
        }
        if (petsRes.success && petsRes.data) {
          transformedReports.push(...petsRes.data.map(item => ({
            id: item._id,
            type: 'petshop',
            name: item.shopName || item.name,
            reason: 'Pet shop verification pending',
            reportedBy: 'System',
            date: new Date(item.createdAt).toISOString().split('T')[0],
            status: 'pending',
            route: `/petshop/${item._id}`
          })))
        }
        
        setReports(transformedReports)
        setError(null)
      } catch (err) {
        console.error('❌ Error fetching reports:', err)
        setError(err.message)
        setReports([])
      } finally {
        setLoading(false)
      }
    }
    fetchReports()
  }, [])

  const filtered = reports.filter(r => {
    const matchFilter =
      filter === 'All'      ? true :
      filter === 'Users'    ? r.type === 'user' :
      filter === 'Pets'     ? r.type === 'pet' :
      filter === 'PetShops' ? r.type === 'petshop' :
      filter === 'Pending'  ? r.status === 'pending' :
      filter === 'Reviewed' ? r.status === 'reviewed' : true
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) || r.reason.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  const handleDismiss = async (id) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) { navigate('/admin/login'); return }
      const report = reports.find(r => r.id === id)
      if (report.type === 'pet') {
        const res = await fetch(`http://localhost:3000/api/admin/listings/${id}/approve`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        })
        if (!res.ok) throw new Error((await res.json()).message || 'Failed to approve listing')
      }
      setReports(prev => prev.map(r => r.id === id ? { ...r, status: 'reviewed' } : r))
    } catch (err) {
      console.error('Error dismissing report:', err)
      alert('Failed to dismiss report')
    }
  }

  const handleRemove = async (id) => {
    try {
      const token = localStorage.getItem('token')
      if (!token) { navigate('/admin/login'); return }
      const report = reports.find(r => r.id === id)
      let res
      if (report.type === 'pet') {
        res = await fetch(`http://localhost:3000/api/admin/listings/${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        })
      } else if (report.type === 'user') {
        res = await fetch(`http://localhost:3000/api/admin/vets/${id}/reject`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        })
      } else if (report.type === 'petshop') {
        res = await fetch(`http://localhost:3000/api/admin/petshops/${id}/reject`, {
          method: 'PUT',
          headers: { Authorization: `Bearer ${token}` }
        })
      }
      if (res && !res.ok) throw new Error((await res.json()).message || 'Failed to remove report')
      setReports(prev => prev.filter(r => r.id !== id))
    } catch (err) {
      console.error('Error removing report:', err)
      alert('Failed to remove report')
    }
  }

  const counts = {
    pending:  reports.filter(r => r.status === 'pending').length,
    users:    reports.filter(r => r.type === 'user').length,
    pets:     reports.filter(r => r.type === 'pet').length,
    petshops: reports.filter(r => r.type === 'petshop').length,
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'Manrope, sans-serif', backgroundColor: '#F0EDE6' }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        .nav-btn:hover { background-color: rgba(88,129,87,0.12) !important; }
        .report-row:hover { background-color: rgba(255,255,255,0.55) !important; }
        .filter-btn:hover { background-color: rgba(88,129,87,0.1) !important; }
        .action-btn:hover { opacity: 0.7; }
        * { box-sizing: border-box; }
        input:focus { outline: none; }
      `}</style>

      {/* SIDEBAR */}
      <aside style={{ width: '240px', flexShrink: 0, background: 'linear-gradient(160deg, #3A5A40 0%, #588157 60%, #A3B18A 100%)', display: 'flex', flexDirection: 'column', padding: '28px 16px', gap: '6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 8px', marginBottom: '28px' }}>
          <div style={{ width: '38px', height: '38px', borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.4)', flexShrink: 0 }}>
            <img src='/logo.jpg' alt='logo' style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '400', color: 'white', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>Pawlink</h1>
        </div>

        {NAV_ITEMS.map(item => (
          <button key={item.label} className='nav-btn' onClick={() => { setActiveNav(item.label); if (item.route) navigate(item.route) }}
            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '11px 14px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', fontSize: '13px', fontWeight: '600', textAlign: 'left', transition: 'background-color 0.2s', backgroundColor: activeNav === item.label ? 'rgba(255,255,255,0.22)' : 'transparent', color: 'white' }}>
            {item.icon} {item.label}
          </button>
        ))}

        <div style={{ flex: 1, minHeight: '24px' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 10px', borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          <img 
            src={admin.photo} 
            alt='admin' 
            onError={(e) => { e.target.src = '/vet-default.jpg' }}
            style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(255,255,255,0.4)' }} 
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: '13px', fontWeight: '700', color: 'white', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{admin.name}</p>
            <p style={{ margin: 0, fontSize: '11px', color: 'rgba(255,255,255,0.6)' }}>{admin.role}</p>
          </div>
          <button onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.6)', padding: '4px', transition: 'color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.color = 'white'}
            onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}>
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main style={{ flex: 1, padding: '32px 36px', overflowY: 'auto' }}>
        {/* Topbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: '100px', padding: '10px 18px', backdropFilter: 'blur(8px)' }}>
            <Search size={15} color='#aaa' />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder='Search reports...'
              style={{ border: 'none', background: 'transparent', fontSize: '13px', color: '#2d3a2e', width: '100%', fontFamily: 'Manrope, sans-serif' }} />
          </div>
          <button style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.7)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bell size={18} color='#3A5A40' /></button>
          <button onClick={() => navigate('/admin/profile')} style={{ width: '42px', height: '42px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.7)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Settings size={18} color='#3A5A40' /></button>
        </div>

        {/* Heading */}
        <div style={{ marginBottom: '24px', animation: 'fadeUp 0.4s ease forwards', opacity: 0 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: '2rem', fontWeight: '400', color: '#2d3a2e', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>Flagged Reports</h2>
          <p style={{ margin: 0, fontSize: '13px', color: '#8a9a8c' }}>Review flagged users, pets, and pet shops submitted by the community.</p>
        </div>

        {/* Summary pills */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap', animation: 'fadeUp 0.4s ease forwards', animationDelay: '0.05s', opacity: 0 }}>
          {[
            { label: 'Pending Review', value: counts.pending, color: '#c0392b',  bg: 'rgba(192,57,43,0.08)'  },
            { label: 'Users',          value: counts.users,   color: '#3A5A40',  bg: 'rgba(88,129,87,0.1)'   },
            { label: 'Pets',           value: counts.pets,    color: '#B8860B',  bg: 'rgba(212,131,10,0.1)'  },
            { label: 'PetShops',       value: counts.petshops,color: '#3A5A40',  bg: 'rgba(58,90,64,0.1)'    },
          ].map(p => (
            <div key={p.label} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', borderRadius: '100px', backgroundColor: p.bg, border: `1px solid ${p.color}22` }}>
              <span style={{ fontSize: '18px', fontWeight: '800', color: p.color }}>{p.value}</span>
              <span style={{ fontSize: '12px', fontWeight: '600', color: p.color }}>{p.label}</span>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', animation: 'fadeUp 0.4s ease forwards', animationDelay: '0.1s', opacity: 0 }}>
          {FILTERS.map(f => (
            <button key={f} className='filter-btn' onClick={() => setFilter(f)}
              style={{ padding: '7px 16px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '700', fontFamily: 'Manrope, sans-serif', transition: 'all 0.15s', backgroundColor: filter === f ? '#3A5A40' : 'rgba(255,255,255,0.7)', color: filter === f ? 'white' : '#5a6a5c' }}>
              {f}
            </button>
          ))}
        </div>

        {/* Reports list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', animation: 'fadeUp 0.4s ease forwards', animationDelay: '0.15s', opacity: 0 }}>
          {loading && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#aaa', fontSize: '14px' }}>
              <p style={{ margin: 0 }}>Loading reports...</p>
            </div>
          )}
          {error && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#e74c3c', fontSize: '14px' }}>
              <p style={{ margin: 0 }}>{error}</p>
              {error.includes('No token') && (
                <p style={{ margin: '10px 0 0', fontSize: '12px' }}>
                  <a href="/admin/login" style={{ color: '#3A5A40', fontWeight: 'bold' }}>Please log in as admin</a>
                </p>
              )}
            </div>
          )}
          {!loading && filtered.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px 0', color: '#aaa', fontSize: '14px' }}>
              <Flag size={32} style={{ marginBottom: '12px', opacity: 0.3 }} />
              <p style={{ margin: 0 }}>No reports found.</p>
            </div>
          )}

          {filtered.map(report => {
            const tc = typeConfig[report.type]
            const isExpanded = expanded === report.id
            return (
              <div key={report.id} style={{ backgroundColor: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(8px)', borderRadius: '16px', border: `1px solid ${report.status === 'pending' ? 'rgba(192,57,43,0.15)' : 'rgba(255,255,255,0.9)'}`, boxShadow: '0 2px 12px rgba(58,90,64,0.06)', overflow: 'hidden' }}>

                {/* Row */}
                <div className='report-row' onClick={() => setExpanded(isExpanded ? null : report.id)}
                  style={{ display: 'grid', gridTemplateColumns: '2.5fr 2fr 1fr 100px', gap: '12px', padding: '16px 20px', alignItems: 'center', cursor: 'pointer', transition: 'background-color 0.15s' }}>

                  {/* Subject */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src={report.photo} alt='' style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(88,129,87,0.2)', flexShrink: 0 }} />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                        <p style={{ margin: 0, fontWeight: '700', fontSize: '13px', color: '#2d3a2e' }}>{report.name}</p>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '10px', fontWeight: '700', padding: '2px 8px', borderRadius: '20px', backgroundColor: tc.bg, color: tc.color }}>
                          {tc.icon} {tc.label}
                        </span>
                      </div>
                      <p style={{ margin: 0, fontSize: '11px', color: '#8a9a8c' }}>Reported by {report.reportedBy} · {report.date}</p>
                    </div>
                  </div>

                  {/* Reason preview */}
                  <p style={{ margin: 0, fontSize: '12px', color: '#6a7a6c', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{report.reason}</p>

                  {/* Status */}
                  <span style={{ display: 'inline-block', fontSize: '10px', fontWeight: '700', padding: '4px 10px', borderRadius: '20px', letterSpacing: '0.5px', backgroundColor: report.status === 'pending' ? 'rgba(192,57,43,0.1)' : 'rgba(88,129,87,0.1)', color: report.status === 'pending' ? '#c0392b' : '#3A5A40' }}>
                    {report.status === 'pending' ? 'PENDING' : 'REVIEWED'}
                  </span>

                  {/* Expand arrow */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <ChevronRight size={16} color='#aaa' style={{ transform: isExpanded ? 'rotate(90deg)' : 'rotate(0)', transition: 'transform 0.2s' }} />
                  </div>
                </div>

                {/* Expanded detail */}
                {isExpanded && (
                  <div style={{ padding: '0 20px 20px', borderTop: '1px solid rgba(0,0,0,0.05)' }}>
                    <div style={{ backgroundColor: 'rgba(255,248,240,0.8)', borderRadius: '12px', padding: '14px 16px', marginTop: '12px', marginBottom: '16px', border: '1px solid rgba(212,131,10,0.15)' }}>
                      <p style={{ margin: '0 0 4px', fontSize: '11px', fontWeight: '700', color: '#B8860B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Attached Reason</p>
                      <p style={{ margin: 0, fontSize: '13px', color: '#4a3a2a', lineHeight: '1.6' }}>{report.reason}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                      <button className='action-btn' onClick={() => navigate(report.route)}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 18px', borderRadius: '100px', border: '1.5px solid rgba(58,90,64,0.25)', cursor: 'pointer', fontSize: '12px', fontWeight: '700', fontFamily: 'Manrope, sans-serif', backgroundColor: 'transparent', color: '#3A5A40', transition: 'opacity 0.15s' }}>
                        <ExternalLink size={13} /> View {report.type === 'user' ? 'Profile' : report.type === 'pet' ? 'Pet Listing' : 'Shop Page'}
                      </button>
                      {report.status === 'pending' && (
                        <button className='action-btn' onClick={() => handleDismiss(report.id)}
                          style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 18px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '700', fontFamily: 'Manrope, sans-serif', backgroundColor: 'rgba(88,129,87,0.12)', color: '#3A5A40', transition: 'opacity 0.15s' }}>
                          <CheckCircle size={13} /> Mark Reviewed
                        </button>
                      )}
                      <button className='action-btn' onClick={() => handleRemove(report.id)}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 18px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '700', fontFamily: 'Manrope, sans-serif', backgroundColor: 'rgba(192,57,43,0.08)', color: '#c0392b', transition: 'opacity 0.15s' }}>
                        <XCircle size={13} /> Remove Report
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </main>
    </div>
  )
}

export default AdminReports