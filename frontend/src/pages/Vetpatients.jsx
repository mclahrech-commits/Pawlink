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

const statusConfig = {
  pending:   { label: 'Pending',   color: '#D4830A', bg: '#FFF3CD', icon: <AlertCircle size={12} /> },
  accepted:  { label: 'Accepted',  color: '#2563EB', bg: '#DBEAFE', icon: <CheckCircle size={12} /> },
  declined:  { label: 'Declined',  color: '#c0392b', bg: '#F8D7DA', icon: <XCircle size={12} /> },
  cancelled: { label: 'Cancelled', color: '#888',    bg: '#EAE7E0', icon: <XCircle size={12} /> },
}

const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const formatTime = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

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
    <div className="vet-patients-page">
      <style>{`
        .vet-patients-page {
          min-height: 100vh;
          background-image: url('/backgroundVet.jpg');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          margin-top: -70px;
          padding: 110px clamp(16px, 4vw, 48px) 48px;
          box-sizing: border-box;
          font-family: 'Manrope', sans-serif;
        }

        .vet-container {
          max-width: 1050px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .vet-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          animation: fadeUp 0.5s ease forwards;
          opacity: 0;
          flex-wrap: wrap;
          gap: 16px;
        }

        .vet-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .vet-back-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          background-color: rgba(255,255,255,0.7);
          border-radius: 50%;
          text-decoration: none;
          color: #3A5A40;
          transition: background-color 0.2s;
        }

        .vet-back-btn:hover {
          background-color: rgba(255,255,255,0.9);
        }

        .vet-header-title h1 {
          margin: 0;
          font-size: clamp(1.3rem, 3vw, 1.6rem);
          font-weight: 700;
          color: #2d3a2e;
        }

        .vet-header-title p {
          margin: 0;
          font-size: 13px;
          color: #6a7a6c;
        }

        .vet-stats {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .vet-stat-pill {
          background-color: rgba(255,255,255,0.7);
          border-radius: 12px;
          padding: 8px 16px;
          text-align: center;
          backdrop-filter: blur(8px);
        }

        .vet-stat-value {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
        }

        .vet-stat-label {
          margin: 0;
          font-size: 11px;
          color: #6a7a6c;
        }

        .vet-controls {
          background-color: rgba(255,255,255,0.82);
          backdrop-filter: blur(8px);
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.9);
          box-shadow: 0 2px 16px rgba(58,90,64,0.07);
          padding: 16px 20px;
          display: flex;
          gap: 12px;
          align-items: center;
          animation: fadeUp 0.5s ease forwards;
          animation-delay: 0.1s;
          opacity: 0;
          flex-wrap: wrap;
        }

        .vet-search {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 10px;
          background-color: rgba(88,129,87,0.06);
          border-radius: 12px;
          padding: 10px 14px;
          min-width: 200px;
        }

        .vet-search input {
          border: none;
          background: transparent;
          font-size: 13px;
          color: #2d3a2e;
          width: 100%;
          font-family: 'Manrope', sans-serif;
          outline: none;
        }

        .vet-filter-tabs {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .vet-filter-tab {
          padding: 8px 16px;
          border-radius: 100px;
          border: none;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          font-family: 'Manrope', sans-serif;
          background-color: rgba(88,129,87,0.1);
          color: #588157;
          transition: all 0.2s;
        }

        .vet-filter-tab:hover {
          background-color: rgba(88,129,87,0.2);
        }

        .vet-filter-tab.active {
          background-color: #588157;
          color: white;
        }

        .vet-table-container {
          background-color: rgba(255,255,255,0.82);
          backdrop-filter: blur(8px);
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.9);
          box-shadow: 0 2px 16px rgba(58,90,64,0.07);
          padding: 24px;
          animation: fadeUp 0.5s ease forwards;
          animation-delay: 0.2s;
          opacity: 0;
          overflow-x: auto;
        }

        .vet-table-header {
          display: grid;
          grid-template-columns: 2fr 2fr 1.5fr 1fr 1fr;
          gap: 12px;
          padding: 0 12px 12px;
          border-bottom: 1px solid rgba(0,0,0,0.06);
          margin-bottom: 8px;
          min-width: 600px;
        }

        .vet-table-header span {
          font-size: 11px;
          font-weight: 700;
          color: #8a9a8c;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .vet-table-row {
          display: grid;
          grid-template-columns: 2fr 2fr 1.5fr 1fr 1fr;
          gap: 12px;
          padding: 14px 12px;
          border-radius: 12px;
          align-items: center;
          min-width: 600px;
          transition: background-color 0.15s;
        }

        .vet-table-row:nth-child(even) {
          background-color: rgba(88,129,87,0.04);
        }

        .vet-table-row:hover {
          background-color: rgba(88,129,87,0.08);
        }

        .vet-patient-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .vet-patient-cell img {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          object-fit: cover;
        }

        .vet-patient-info p:first-child {
          margin: 0;
          font-weight: 700;
          font-size: 14px;
          color: #2d3a2e;
        }

        .vet-patient-info p:last-child {
          margin: 0;
          font-size: 11px;
          color: #8a9a8c;
        }

        .vet-owner-cell {
          font-size: 13px;
          color: #2d3a2e;
          font-weight: 500;
        }

        .vet-date-cell p {
          margin: 0;
          font-size: 13px;
          color: #2d3a2e;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .vet-date-cell p:last-child {
          margin-top: 2px;
          font-size: 12px;
          color: #8a9a8c;
        }

        .vet-duration-cell {
          font-size: 13px;
          color: #2d3a2e;
          font-weight: 500;
        }

        .vet-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 20px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          width: fit-content;
        }

        .vet-empty {
          text-align: center;
          color: #aaa;
          padding: 32px 0;
          font-size: 14px;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 968px) {
          .vet-table-header,
          .vet-table-row {
            grid-template-columns: 2fr 2fr 1.5fr 1fr;
          }

          .vet-table-header span:last-child,
          .vet-table-row > *:last-child {
            display: none;
          }
        }

        @media (max-width: 768px) {
          .vet-patients-page {
            padding: 80px 16px 24px;
            margin-top: -60px;
          }

          .vet-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .vet-controls {
            flex-direction: column;
            align-items: stretch;
          }

          .vet-search {
            width: 100%;
          }

          .vet-filter-tabs {
            width: 100%;
            overflow-x: auto;
            flex-wrap: nowrap;
            padding-bottom: 4px;
          }

          .vet-table-container {
            padding: 16px;
            border-radius: 16px;
          }
        }

        @media (max-width: 640px) {
          .vet-table-header,
          .vet-table-row {
            grid-template-columns: 2fr 1.5fr 1fr;
            min-width: 400px;
          }

          .vet-table-header span:nth-child(2),
          .vet-table-row > *:nth-child(2) {
            display: none;
          }
        }

        @media (max-width: 480px) {
          .vet-table-header,
          .vet-table-row {
            grid-template-columns: 2fr 1fr 0.8fr;
            min-width: 320px;
            gap: 8px;
            padding: 12px 8px;
          }

          .vet-patient-cell img {
            width: 32px;
            height: 32px;
          }

          .vet-patient-info p:first-child {
            font-size: 13px;
          }

          .vet-status-badge {
            font-size: 10px;
            padding: 3px 8px;
          }
        }

        @media (hover: none) and (pointer: coarse) {
          .vet-filter-tab,
          .vet-back-btn {
            min-height: 44px;
          }

          .vet-table-row:hover {
            background-color: transparent;
          }

          .vet-table-row:nth-child(even):hover {
            background-color: rgba(88,129,87,0.04);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .vet-header,
          .vet-controls,
          .vet-table-container {
            animation: none;
            opacity: 1;
          }

          .vet-table-row {
            transition: none;
          }
        }
      `}</style>

      <div className="vet-container">
        <div className="vet-header">
          <div className="vet-header-left">
            <Link to='/vet/profile' className="vet-back-btn">
              <ArrowLeft size={18} />
            </Link>
            <div className="vet-header-title">
              <h1>Patient List</h1>
              <p>{MOCK_PATIENTS.filter(p => p.status !== 'canceled').length} active bookings</p>
            </div>
          </div>

          <div className="vet-stats">
            {[
              { label: 'Total', value: MOCK_PATIENTS.length, color: '#2d3a2e' },
              { label: 'Confirmed', value: MOCK_PATIENTS.filter(p => p.status === 'confirmed').length, color: '#2563EB' },
              { label: 'Completed', value: MOCK_PATIENTS.filter(p => p.status === 'completed').length, color: '#3A5A40' },
            ].map((s, i) => (
              <div key={i} className="vet-stat-pill">
                <p className="vet-stat-value" style={{ color: s.color }}>{s.value}</p>
                <p className="vet-stat-label">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="vet-controls">
          <div className="vet-search">
            <Search size={15} color='#888' />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder='Search by pet name, owner, or breed...'
            />
          </div>
          <div className="vet-filter-tabs">
            {['all', 'pending', 'accepted', 'declined', 'cancelled'].map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`vet-filter-tab ${filter === f ? 'active' : ''}`}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="vet-table-container">
          <div className="vet-table-header">
            {['Patient', 'Owner', 'Date & Time', 'Duration', 'Status'].map(h => (
              <span key={h}>{h}</span>
            ))}
          </div>

          {filtered.length === 0 ? (
            <p className="vet-empty">No patients found.</p>
          ) : (
            filtered.map((p) => {
              const status = statusConfig[p.status]
              return (
                <div key={p.id} className="vet-table-row">
                  <div className="vet-patient-cell">
                    <img src={DEFAULT_AVATAR} alt={p.petName} />
                    <div className="vet-patient-info">
                      <p>{p.petName}</p>
                      <p>{p.petType}</p>
                    </div>
                  </div>

                  <div className="vet-owner-cell">{p.ownerName}</div>

                  <div className="vet-date-cell">
                    <p><Calendar size={11} color='#588157' /> {formatDate(p.date)}</p>
                    <p><Clock size={11} color='#8a9a8c' /> {formatTime(p.date)}</p>
                  </div>

                  <div className="vet-duration-cell">{p.duration} min</div>

                  <span className="vet-status-badge" style={{ backgroundColor: status.bg, color: status.color }}>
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