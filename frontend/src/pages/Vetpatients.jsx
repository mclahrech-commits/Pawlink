import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, ArrowLeft, Calendar, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import '@fontsource/manrope'

const MOCK_PATIENTS = [
  { id: 1, petName: 'Luna', petType: 'Domestic Short Hair', ownerName: 'Sara Meziane', ownerPhoto: null, date: '2026-03-10T10:00:00Z', duration: 20, status: 'confirmed' },
  { id: 2, petName: 'Cooper', petType: 'Golden Retriever', ownerName: 'Yacine Bouri', ownerPhoto: null, date: '2026-03-10T14:00:00Z', duration: 30, status: 'confirmed' },
  { id: 3, petName: 'Milo', petType: 'Siamese Cat', ownerName: 'Amira Khelif', ownerPhoto: null, date: '2026-03-09T09:30:00Z', duration: 25, status: 'completed' },
  { id: 4, petName: 'Bella', petType: 'Golden Retriever', ownerName: 'Nasro Ben', ownerPhoto: null, date: '2026-03-09T11:00:00Z', duration: 20, status: 'completed' },
  { id: 5, petName: 'Max', petType: 'German Shepherd', ownerName: 'Karim Ouali', ownerPhoto: null, date: '2026-03-08T15:00:00Z', duration: 40, status: 'completed' },
  { id: 6, petName: 'Cleo', petType: 'Persian Cat', ownerName: 'Nadia Hamdi', ownerPhoto: null, date: '2026-03-11T10:30:00Z', duration: 20, status: 'confirmed' },
  { id: 7, petName: 'Rocky', petType: 'Labrador', ownerName: 'Sofiane Merabet', ownerPhoto: null, date: '2026-03-07T13:00:00Z', duration: 30, status: 'canceled' },
]

const DEFAULT_AVATAR = "/default-avatar.jpg"


// RAFIK SEE YOU WORK WITH THE COLORS !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
const statusConfig = {
  pending:   { label: 'Pending',   color: '#D4830A', bg: '#FFF3CD', icon: <AlertCircle size={12} /> },
  accepted:  { label: 'Accepted',  color: '#2563EB', bg: '#DBEAFE', icon: <CheckCircle size={12} /> },
  declined:  { label: 'Declined',  color: '#c0392b', bg: '#F8D7DA', icon: <XCircle size={12} /> },
  cancelled: { label: 'Cancelled', color: '#888',    bg: '#EAE7E0', icon: <XCircle size={12} /> },
}
//!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const formatTime = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

const cardStyle = {
  backgroundColor: 'rgba(255,255,255,0.82)',
  backdropFilter: 'blur(8px)',
  borderRadius: '20px',
  border: '1px solid rgba(255,255,255,0.9)',
  boxShadow: '0 2px 16px rgba(58,90,64,0.07)',
}

const VetPatients = () => {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const filtered = MOCK_PATIENTS.filter(p => {
    const matchesSearch = p.petName.toLowerCase().includes(search.toLowerCase()) ||
      p.ownerName.toLowerCase().includes(search.toLowerCase()) ||
      p.petType.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'all' || p.status === filter
    return matchesSearch && matchesFilter
  })

  return (
    <div style={{
      minHeight: '100vh',
      backgroundImage: "url('/backgroundVet.jpg')",
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      marginTop: '-70px',
      padding: '110px 48px 48px 48px',
      boxSizing: 'border-box',
      fontFamily: 'Manrope, sans-serif',
    }}>
      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        input:focus { outline: none; }
      `}</style>

      <div style={{ maxWidth: '1050px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', animation: 'fadeUp 0.5s ease forwards', opacity: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <Link to='/vet/profile' style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '38px', height: '38px', backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: '50%', textDecoration: 'none', color: '#3A5A40' }}>
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.6rem', fontWeight: '700', color: '#2d3a2e' }}>Patient List</h1>
              <p style={{ margin: 0, fontSize: '13px', color: '#6a7a6c' }}>{MOCK_PATIENTS.filter(p => p.status !== 'canceled').length} active bookings</p>
            </div>
          </div>

          {/* Stats pills */}
          <div style={{ display: 'flex', gap: '10px' }}>
            {[
              { label: 'Total', value: MOCK_PATIENTS.length, color: '#2d3a2e' },
              { label: 'Confirmed', value: MOCK_PATIENTS.filter(p => p.status === 'confirmed').length, color: '#2563EB' },
              { label: 'Completed', value: MOCK_PATIENTS.filter(p => p.status === 'completed').length, color: '#3A5A40' },
            ].map((s, i) => (
              <div key={i} style={{ backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: '12px', padding: '8px 16px', textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: s.color }}>{s.value}</p>
                <p style={{ margin: 0, fontSize: '11px', color: '#6a7a6c' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Search + Filter */}
        <div style={{ ...cardStyle, padding: '16px 20px', display: 'flex', gap: '12px', alignItems: 'center', animation: 'fadeUp 0.5s ease forwards', animationDelay: '0.1s', opacity: 0 }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'rgba(88,129,87,0.06)', borderRadius: '12px', padding: '10px 14px' }}>
            <Search size={15} color='#888' />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder='Search by pet name, owner, or breed...'
              style={{ border: 'none', background: 'transparent', fontSize: '13px', color: '#2d3a2e', width: '100%', fontFamily: 'Manrope, sans-serif' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {['all', 'pending', 'accepted', 'declined', 'cancelled'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                style={{ padding: '8px 16px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '600', fontFamily: 'Manrope, sans-serif', backgroundColor: filter === f ? '#588157' : 'rgba(88,129,87,0.1)', color: filter === f ? 'white' : '#588157', transition: 'all 0.2s' }}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Patients Table */}
        <div style={{ ...cardStyle, padding: '24px', animation: 'fadeUp 0.5s ease forwards', animationDelay: '0.2s', opacity: 0 }}>

          {/* Table Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1.5fr 1fr 1fr', gap: '12px', padding: '0 12px 12px', borderBottom: '1px solid rgba(0,0,0,0.06)', marginBottom: '8px' }}>
            {['Patient', 'Owner', 'Date & Time', 'Duration', 'Status'].map(h => (
              <span key={h} style={{ fontSize: '11px', fontWeight: '700', color: '#8a9a8c', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</span>
            ))}
          </div>

          {/* Rows */}
          {filtered.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#aaa', padding: '32px 0', fontSize: '14px' }}>No patients found.</p>
          ) : (
            filtered.map((p, i) => {
              const status = statusConfig[p.status]
              return (
                <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1.5fr 1fr 1fr', gap: '12px', padding: '14px 12px', borderRadius: '12px', backgroundColor: i % 2 === 0 ? 'rgba(88,129,87,0.04)' : 'transparent', alignItems: 'center' }}>

                  {/* Pet */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img src={DEFAULT_AVATAR} alt={p.petName} style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover' }} />
                    <div>
                      <p style={{ margin: 0, fontWeight: '700', fontSize: '14px', color: '#2d3a2e' }}>{p.petName}</p>
                      <p style={{ margin: 0, fontSize: '11px', color: '#8a9a8c' }}>{p.petType}</p>
                    </div>
                  </div>

                  {/* Owner */}
                  <div>
                    <p style={{ margin: 0, fontSize: '13px', color: '#2d3a2e', fontWeight: '500' }}>{p.ownerName}</p>
                  </div>

                  {/* Date & Time */}
                  <div>
                    <p style={{ margin: 0, fontSize: '13px', color: '#2d3a2e', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Calendar size={11} color='#588157' /> {formatDate(p.date)}
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#8a9a8c', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={11} color='#8a9a8c' /> {formatTime(p.date)}
                    </p>
                  </div>

                  {/* Duration */}
                  <p style={{ margin: 0, fontSize: '13px', color: '#2d3a2e', fontWeight: '500' }}>{p.duration} min</p>

                  {/* Status */}
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: '700', padding: '4px 10px', borderRadius: '20px', backgroundColor: status.bg, color: status.color, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {status.icon} {status.label}
                  </span>

                </div>
              )
            })
          )}
        </div>

      </div>
    </div>
  )
}

export default VetPatients