import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, MapPin, ChevronRight, ChevronDown, Star, SlidersHorizontal, Clock, ShieldCheck } from 'lucide-react'
import '@fontsource/manrope'
import { useUser } from '../components/UserContext'
import { getImageUrl } from '../utils/getImageUrl'

const MOCK_VETS = [
  { _id: 1, name: 'Dr. Sarah Chen', specialty: 'Small Animal Medicine', rating: 4.9, totalReviews: 128, address: 'Algiers', image: '/vet1.jpg', verificationStatus: 'approved' },
  { _id: 2, name: 'Dr. Ahmed Benali', specialty: 'Surgery', rating: 4.7, totalReviews: 89, address: 'Oran', image: '/vet2.jpg', verificationStatus: 'approved' },
  { _id: 3, name: 'Dr. Maria Santos', specialty: 'Dermatology', rating: 4.8, totalReviews: 156, address: 'Algiers', image: '/vet3.jpg', verificationStatus: 'approved' },
]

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

const SPECIALTIES = [
  'All', 'General Practice', 'Surgery', 'Dermatology', 'Cardiology', 
  'Orthopedics', 'Emergency Care', 'Exotic Animals', 'Small Animal Medicine'
]

const RATING_OPTIONS = [
  { label: 'All Ratings', value: 0 },
  { label: '4.5+ Stars', value: 4.5 },
  { label: '4.0+ Stars', value: 4.0 },
  { label: '3.5+ Stars', value: 3.5 },
]

const FilterSection = ({ label, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="filter-section">
      <button onClick={() => setOpen(o => !o)} className="filter-section-toggle">
        <span className="filter-section-label">{label}</span>
        <ChevronDown size={14} color='#aaa' className={`filter-section-chevron ${open ? 'open' : ''}`} />
      </button>
      {open && <div className="filter-section-content">{children}</div>}
    </div>
  )
}

const WilayaDropdown = ({ value, onChange }) => {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) { setOpen(false); setSearch('') } }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filtered = WILAYAS.filter(w => w.toLowerCase().includes(search.toLowerCase()))

  return (
    <div ref={ref} className="wilaya-dropdown">
      <button type='button' onClick={() => setOpen(o => !o)} className={`wilaya-dropdown-toggle ${open ? 'open' : ''}`}>
        <MapPin size={13} color='#aaa' />
        <span className="wilaya-dropdown-value">{value || 'Select wilaya…'}</span>
        <ChevronDown size={13} color='#aaa' className={`wilaya-dropdown-chevron ${open ? 'open' : ''}`} />
      </button>
      {open && (
        <div className="wilaya-dropdown-menu">
          <div className="wilaya-dropdown-search">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder='Search wilaya…' />
          </div>
          <div className="wilaya-dropdown-options">
            <button onClick={() => { onChange(''); setOpen(false); setSearch('') }} className={`wilaya-dropdown-option ${!value ? 'active' : ''}`}>
              All Wilayas {!value && <span>✓</span>}
            </button>
            {filtered.map(w => (
              <button key={w} onClick={() => { onChange(w); setOpen(false); setSearch('') }} className={`wilaya-dropdown-option ${w === value ? 'active' : ''}`}>
                {w} {w === value && <span>✓</span>}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const StarRating = ({ rating, totalReviews }) => (
  <div className="star-rating-display">
    <div className="star-rating-stars">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={12} fill={star <= Math.round(rating) ? '#D4830A' : 'none'} color={star <= Math.round(rating) ? '#D4830A' : '#ddd'} />
      ))}
    </div>
    <span className="star-rating-value">{rating.toFixed(1)}</span>
    <span className="star-rating-count">({totalReviews} reviews)</span>
  </div>
)

const VetCard = ({ vet }) => {
  const navigate = useNavigate()
  const isApproved = vet.verificationStatus === 'approved'

  return (
    <div onClick={() => navigate(`/vet/${vet._id}`)} className="vet-card">
      {!isApproved ? (
        <div className="vet-badge pending"><Clock size={10} /> Pending</div>
      ) : (
        <div className="vet-badge verified"><ShieldCheck size={10} /> Verified</div>
      )}

      <div className="vet-card-image-container">
        <img src={getImageUrl(vet.image)} alt={vet.name} className="vet-card-image" />
        <div className="vet-card-gradient" />
        <div className="vet-card-info">
          <h3>{vet.name}</h3>
          <p>{vet.specialty}</p>
        </div>
      </div>

      <div className="vet-card-content">
        <StarRating rating={vet.rating || 0} totalReviews={vet.totalReviews || 0} />
        <div className="vet-card-meta">
          <div><MapPin size={13} color='#888' /> <span>{vet.address || 'Location not set'}</span></div>
          {vet.totalPatients > 0 && <div><ShieldCheck size={13} color='#888' /> <span>{vet.totalPatients} patients treated</span></div>}
        </div>
        <button onClick={(e) => { e.stopPropagation(); navigate(`/book/${vet._id}`) }} disabled={!isApproved} className={`vet-card-btn ${isApproved ? '' : 'disabled'}`}>
          Book Appointment {!isApproved && <span>(Pending)</span>}
          {isApproved && <ChevronRight size={14} />}
        </button>
      </div>
    </div>
  )
}

const VetsPage = () => {
  const [vets, setVets] = useState([])
  const [loading, setLoading] = useState(true)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedWilaya, setSelectedWilaya] = useState('')
  const [selectedSpecialty, setSelectedSpecialty] = useState('All')
  const [minRating, setMinRating] = useState(0)

  useEffect(() => {
    const fetchVets = async () => {
      try {
        const token = localStorage.getItem('token')
        const res = await fetch('http://localhost:3000/api/veterinarians', {
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        })
        const data = await res.json()
        if (data.success) setVets(data.data)
      } catch (err) {
        console.error('Failed to fetch veterinarians:', err)
        setVets(MOCK_VETS)
      } finally {
        setLoading(false)
      }
    }
    fetchVets()
  }, [])

  const filtered = vets.filter(vet => {
    const matchSearch = !searchQuery || 
      vet.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vet.specialty?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchWilaya = !selectedWilaya || vet.address === selectedWilaya
    const matchSpecialty = selectedSpecialty === 'All' || vet.specialty === selectedSpecialty
    const matchRating = (vet.rating || 0) >= minRating
    return matchSearch && matchWilaya && matchSpecialty && matchRating
  })

  const hasActiveFilters = selectedWilaya || selectedSpecialty !== 'All' || minRating > 0 || searchQuery

  const clearAll = () => {
    setSearchQuery('')
    setSelectedWilaya('')
    setSelectedSpecialty('All')
    setMinRating(0)
  }

  return (
    <div className="vets-page">
      <style>{`
        .vets-page {
          min-height: 100vh;
          background-color: #F5F2EC;
          font-family: 'Manrope', sans-serif;
          padding: 40px clamp(16px, 4vw, 48px);
          box-sizing: border-box;
          margin-top: -70px;
        }

        .vets-container {
          max-width: 1120px;
          margin: 0 auto;
        }

        .vets-header {
          margin-bottom: 24px;
        }

        .vets-header-subtitle {
          margin: 0 0 4px;
          font-size: 12px;
          font-weight: 700;
          color: #588157;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .vets-header h1 {
          margin: 0 0 4px;
          font-size: clamp(1.6rem, 4vw, 2.2rem);
          font-weight: 800;
          color: #2d3a2e;
          letter-spacing: -0.5px;
        }

        .vets-header-count {
          margin: 0;
          font-size: 14px;
          color: #888;
        }

        .vets-search-container {
          margin-bottom: 24px;
          position: relative;
        }

        .vets-search-wrapper {
          position: relative;
          max-width: 600px;
        }

        .vets-search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          pointer-events: none;
        }

        .vets-search-input {
          width: 100%;
          padding: 12px 40px 12px 44px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          font-size: 14px;
          font-family: 'Manrope', sans-serif;
          color: #2d3a2e;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .vets-search-input:focus {
          border-color: #3A5A40;
          box-shadow: 0 0 0 3px rgba(58,90,64,0.1);
        }

        .vets-search-clear {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
          font-size: 18px;
          color: #aaa;
          line-height: 1;
        }

        .mobile-filter-toggle {
          display: none;
          width: 100%;
          padding: 12px;
          background-color: white;
          border: 1.5px solid #E0DDD6;
          border-radius: 12px;
          margin-bottom: 16px;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #3A5A40;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .vets-layout {
          display: grid;
          grid-template-columns: 260px 1fr;
          gap: 24px;
          align-items: start;
        }

        .filters-sidebar {
          background-color: white;
          border-radius: 20px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 2px 12px rgba(58,90,64,0.07);
          position: sticky;
          top: 16px;
          max-height: calc(100vh - 100px);
          display: flex;
          flex-direction: column;
        }

        .filters-header {
          padding: 18px 18px 0;
          flex-shrink: 0;
        }

        .filters-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .filters-title {
          display: flex;
          align-items: center;
          gap: 7px;
          margin: 0;
          font-size: 14px;
          font-weight: 800;
          color: #2d3a2e;
        }

        .filters-clear-btn {
          font-size: 11px;
          font-weight: 700;
          color: #c0392b;
          background: none;
          border: none;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          padding: 0;
        }

        .filters-close-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          background: none;
          border: none;
          cursor: pointer;
          color: #666;
        }

        .filters-content {
          overflow-y: auto;
          padding: 0 18px 18px;
          flex: 1;
          scrollbar-width: thin;
          scrollbar-color: #E0DDD6 transparent;
        }

        .filter-section {
          border-bottom: 1px solid #F0EDE8;
          padding-bottom: 16px;
          margin-bottom: 16px;
        }

        .filter-section-toggle {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0 0 10px;
          font-family: 'Manrope', sans-serif;
        }

        .filter-section-label {
          font-size: 11px;
          font-weight: 700;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }

        .filter-section-chevron {
          transition: transform 0.2s;
        }

        .filter-section-chevron.open {
          transform: rotate(180deg);
        }

        .filter-section-content {
          animation: fadeIn 0.2s ease;
        }

        .filter-options-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .filter-option-btn {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          text-align: left;
          padding: 8px 12px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          font-size: 12px;
          font-weight: 500;
          font-family: 'Manrope', sans-serif;
          background-color: transparent;
          color: #666;
          transition: all 0.12s;
        }

        .filter-option-btn:hover {
          background-color: rgba(58,90,64,0.05);
        }

        .filter-option-btn.active {
          background-color: rgba(58,90,64,0.1);
          color: #3A5A40;
          font-weight: 700;
        }

        .filter-option-btn span {
          color: #3A5A40;
          font-size: 12px;
        }

        .wilaya-dropdown {
          position: relative;
        }

        .wilaya-dropdown-toggle {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          font-size: 13px;
          color: #2d3a2e;
          font-weight: 600;
          text-align: left;
          transition: all 0.15s;
        }

        .wilaya-dropdown-toggle.open {
          border-color: #3A5A40;
        }

        .wilaya-dropdown-value {
          flex: 1;
        }

        .wilaya-dropdown-value:empty {
          color: #aaa;
          font-weight: 400;
        }

        .wilaya-dropdown-chevron {
          transition: transform 0.2s;
          flex-shrink: 0;
        }

        .wilaya-dropdown-chevron.open {
          transform: rotate(180deg);
        }

        .wilaya-dropdown-menu {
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
          max-height: 280px;
          display: flex;
          flex-direction: column;
        }

        .wilaya-dropdown-search {
          padding: 8px;
          border-bottom: 1px solid #F0EDE8;
          flex-shrink: 0;
        }

        .wilaya-dropdown-search input {
          width: 100%;
          padding: 8px 12px;
          border-radius: 8px;
          border: 1.5px solid #E0DDD6;
          font-size: 12px;
          font-family: 'Manrope', sans-serif;
          color: #2d3a2e;
          outline: none;
          box-sizing: border-box;
        }

        .wilaya-dropdown-search input:focus {
          border-color: #3A5A40;
        }

        .wilaya-dropdown-options {
          overflow-y: auto;
          flex: 1;
          scrollbar-width: thin;
          scrollbar-color: #E0DDD6 transparent;
        }

        .wilaya-dropdown-option {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          text-align: left;
          padding: 9px 14px;
          border: none;
          cursor: pointer;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          font-weight: 500;
          background-color: transparent;
          color: #444;
          transition: background-color 0.1s;
        }

        .wilaya-dropdown-option:hover {
          background-color: #F5F2EC;
        }

        .wilaya-dropdown-option.active {
          background-color: rgba(58,90,64,0.08);
          color: #3A5A40;
          font-weight: 700;
        }

        .wilaya-dropdown-option span {
          color: #3A5A40;
        }

        .quick-tags-title {
          font-size: 11px;
          font-weight: 600;
          color: #aaa;
          margin-bottom: 8px;
        }

        .quick-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .quick-tag {
          padding: 5px 10px;
          border-radius: 100px;
          border: 1.5px solid #E0DDD6;
          background-color: transparent;
          color: #666;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          transition: all 0.12s;
        }

        .quick-tag:hover {
          border-color: #3A5A40;
          color: #3A5A40;
        }

        .vets-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 20px;
        }

        .vets-grid.loading {
          opacity: 0.7;
        }

        .vet-skeleton {
          background-color: white;
          border-radius: 20px;
          overflow: hidden;
          height: 320px;
          border: 1px solid #E0DDD6;
        }

        .vet-skeleton-image {
          height: 200px;
          background-color: #E0DDD6;
          animation: pulse 1.5s infinite;
        }

        .vet-skeleton-content {
          padding: 16px;
        }

        .vet-skeleton-line {
          height: 16px;
          background-color: #E0DDD6;
          border-radius: 4px;
          margin-bottom: 8px;
          animation: pulse 1.5s infinite;
        }

        .vet-skeleton-line.short {
          width: 70%;
        }

        .vet-skeleton-line.shorter {
          width: 50%;
        }

        .empty-state {
          grid-column: 1/-1;
          text-align: center;
          padding: 60px 0;
          color: #aaa;
        }

        .empty-state-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }

        .empty-state-title {
          font-size: 16px;
          font-weight: 600;
          margin: 0 0 8px;
          color: #2d3a2e;
        }

        .empty-state-text {
          font-size: 14px;
          margin: 0 0 20px;
        }

        .empty-state-btn {
          padding: 10px 24px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background: white;
          color: #3A5A40;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          transition: all 0.2s;
        }

        .empty-state-btn:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.05);
        }

        .vet-card {
          background-color: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 2px 16px rgba(58,90,64,0.09);
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
          border: 1px solid #E0DDD6;
          font-family: 'Manrope', sans-serif;
          position: relative;
        }

        .vet-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 32px rgba(58,90,64,0.15);
        }

        .vet-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          font-size: 10px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 100px;
          z-index: 2;
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .vet-badge.pending {
          background-color: rgba(212,131,10,0.9);
          color: white;
        }

        .vet-badge.verified {
          background-color: rgba(58,90,64,0.9);
          color: white;
        }

        .vet-card-image-container {
          position: relative;
          height: 200px;
          overflow: hidden;
        }

        .vet-card-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s;
        }

        .vet-card:hover .vet-card-image {
          transform: scale(1.05);
        }

        .vet-card-gradient {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(30,45,30,0.75) 0%, transparent 55%);
        }

        .vet-card-info {
          position: absolute;
          bottom: 14px;
          left: 16px;
          right: 16px;
        }

        .vet-card-info h3 {
          margin: 0;
          font-size: 1.2rem;
          font-weight: 800;
          color: white;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .vet-card-info p {
          margin: 4px 0 0;
          font-size: 12px;
          color: rgba(255,255,255,0.85);
        }

        .vet-card-content {
          padding: 16px;
        }

        .star-rating-display {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 12px;
        }

        .star-rating-stars {
          display: flex;
          align-items: center;
          gap: 2px;
        }

        .star-rating-value {
          font-size: 12px;
          font-weight: 700;
          color: #2d3a2e;
        }

        .star-rating-count {
          font-size: 11px;
          color: #aaa;
        }

        .vet-card-meta {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 14px;
        }

        .vet-card-meta div {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #666;
        }

        .vet-card-btn {
          width: 100%;
          border: none;
          border-radius: 12px;
          padding: 11px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-family: 'Manrope', sans-serif;
          transition: background-color 0.15s;
          background-color: #3A5A40;
          color: white;
        }

        .vet-card-btn:hover:not(.disabled) {
          background-color: #2d4431;
        }

        .vet-card-btn.disabled {
          background-color: #EAE7E0;
          color: #888;
          cursor: not-allowed;
        }

        .vet-card-btn span {
          font-size: 11px;
        }

        .filters-overlay {
          display: none;
          position: fixed;
          inset: 0;
          background-color: rgba(0,0,0,0.5);
          z-index: 99;
          opacity: 0;
          visibility: hidden;
          transition: opacity 0.3s, visibility 0.3s;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        @media (max-width: 968px) {
          .vets-layout {
            grid-template-columns: 220px 1fr;
            gap: 20px;
          }

          .vets-grid {
            grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
            gap: 16px;
          }
        }

        @media (max-width: 768px) {
          .vets-page {
            padding: 24px 16px;
            margin-top: -60px;
          }

          .mobile-filter-toggle {
            display: flex;
          }

          .vets-layout {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .filters-sidebar {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 100;
            border-radius: 0;
            max-height: 100vh;
            transform: translateX(-100%);
            transition: transform 0.3s ease;
            overflow-y: auto;
          }

          .filters-sidebar.open {
            transform: translateX(0);
          }

          .filters-overlay.open {
            display: block;
            opacity: 1;
            visibility: visible;
          }

          .filters-close-btn {
            display: flex;
          }

          .vets-grid {
            grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
            gap: 14px;
          }

          .vet-card-image-container {
            height: 180px;
          }
        }

        @media (max-width: 480px) {
          .vets-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }

          .vet-card-image-container {
            height: 200px;
          }

          .vets-search-input {
            font-size: 16px; /* Prevent zoom on iOS */
          }
        }

        @media (max-width: 380px) {
          .vets-grid {
            gap: 12px;
          }

          .vet-card {
            border-radius: 16px;
          }

          .vet-card-image-container {
            height: 180px;
          }
        }

        @media (hover: none) and (pointer: coarse) {
          .vet-card:hover {
            transform: none;
            box-shadow: 0 2px 16px rgba(58,90,64,0.09);
          }

          .vet-card:hover .vet-card-image {
            transform: none;
          }

          .filter-option-btn,
          .wilaya-dropdown-option,
          .quick-tag,
          .vet-card-btn {
            min-height: 44px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .vet-card,
          .vet-card-image,
          .filters-sidebar,
          .filter-section-content,
          .vet-skeleton-image,
          .vet-skeleton-line {
            transition: none;
            animation: none;
          }
        }
      `}</style>

      <div className="vets-container">
        <div className="vets-header">
          <p className="vets-header-subtitle">Professional Care</p>
          <h1>Veterinarians</h1>
          <p className="vets-header-count">
            {loading ? 'Loading specialists...' : `${filtered.length} specialist${filtered.length !== 1 ? 's' : ''} available`}
          </p>
        </div>

        <div className="vets-search-container">
          <div className="vets-search-wrapper">
            <Search size={16} color='#aaa' className="vets-search-icon" />
            <input
              type='text'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search by vet name or specialty…'
              className="vets-search-input"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="vets-search-clear">
                ×
              </button>
            )}
          </div>
        </div>

        <button className="mobile-filter-toggle" onClick={() => setMobileFiltersOpen(true)}>
          <SlidersHorizontal size={16} />
          Filters {hasActiveFilters && <span style={{ color: '#D4830A' }}>•</span>}
        </button>

        <div className={`filters-overlay ${mobileFiltersOpen ? 'open' : ''}`} onClick={() => setMobileFiltersOpen(false)} />

        <div className="vets-layout">
          <div className={`filters-sidebar ${mobileFiltersOpen ? 'open' : ''}`}>
            <div className="filters-header">
              <div className="filters-header-row">
                <h3 className="filters-title">
                  <SlidersHorizontal size={14} color='#3A5A40' />
                  Filters
                </h3>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {hasActiveFilters && (
                    <button onClick={() => { clearAll(); setMobileFiltersOpen(false); }} className="filters-clear-btn">
                      Clear all
                    </button>
                  )}
                  <button className="filters-close-btn" onClick={() => setMobileFiltersOpen(false)}>
                    <ChevronDown size={20} style={{ transform: 'rotate(90deg)' }} />
                  </button>
                </div>
              </div>
            </div>

            <div className="filters-content">
              <FilterSection label='Location (Wilaya)'>
                <WilayaDropdown value={selectedWilaya} onChange={setSelectedWilaya} />
              </FilterSection>

              <FilterSection label='Specialty'>
                <div className="filter-options-list">
                  {SPECIALTIES.map(s => (
                    <button key={s} onClick={() => setSelectedSpecialty(s)} className={`filter-option-btn ${selectedSpecialty === s ? 'active' : ''}`}>
                      {s}
                      {selectedSpecialty === s && <span>✓</span>}
                    </button>
                  ))}
                </div>
              </FilterSection>

              <FilterSection label='Minimum Rating'>
                <div className="filter-options-list">
                  {RATING_OPTIONS.map(option => (
                    <button key={option.value} onClick={() => setMinRating(option.value)} className={`filter-option-btn ${minRating === option.value ? 'active' : ''}`}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {option.value > 0 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1px' }}>
                            <Star size={10} fill='#D4830A' color='#D4830A' />
                            <span style={{ fontSize: '11px', marginLeft: '2px' }}>{option.value}+</span>
                          </div>
                        )}
                        <span>{option.label}</span>
                      </div>
                      {minRating === option.value && <span>✓</span>}
                    </button>
                  ))}
                </div>
              </FilterSection>

              {!selectedWilaya && (
                <div style={{ marginTop: '8px' }}>
                  <p className="quick-tags-title">Popular Locations</p>
                  <div className="quick-tags">
                    {['Algiers', 'Oran', 'Constantine', 'Blida'].map(w => (
                      <button key={w} onClick={() => setSelectedWilaya(w)} className="quick-tag">
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className={`vets-grid ${loading ? 'loading' : ''}`}>
            {loading ? (
              [1, 2, 3, 4].map(i => (
                <div key={i} className="vet-skeleton">
                  <div className="vet-skeleton-image" />
                  <div className="vet-skeleton-content">
                    <div className="vet-skeleton-line short" />
                    <div className="vet-skeleton-line shorter" />
                  </div>
                </div>
              ))
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🩺</div>
                <p className="empty-state-title">No veterinarians found</p>
                <p className="empty-state-text">Try adjusting your filters or search query</p>
                <button onClick={clearAll} className="empty-state-btn">Clear all filters</button>
              </div>
            ) : filtered.map(vet => (
              <VetCard key={vet._id} vet={vet} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default VetsPage