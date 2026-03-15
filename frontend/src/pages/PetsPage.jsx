import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Heart, MapPin, ChevronRight, ChevronDown, X, SlidersHorizontal, Clock } from 'lucide-react'
import '@fontsource/manrope'
import { useUser } from '../components/UserContext'
import { getRequests } from '../components/adoptionReuests'

// TODO: replace with GET /api/pets
const MOCK_PETS = [
  { id: 1,  name: 'Buddy',  ageWeeks: 104, breed: 'Golden Retriever', species: 'Dog',     gender: 'Male',   location: 'Algiers',    image: '/dog1.jpg',  traits: ['Friendly','Energetic','Kid-friendly','House-trained','Vaccinated'],  status: 'Available' },
  { id: 2,  name: 'Luna',   ageWeeks: 52,  breed: 'Persian Cat',      species: 'Cat',     gender: 'Female', location: 'Oran',       image: '/dog2.jpg',  traits: ['Calm','Indoor','House-trained','Vaccinated','Introverted'],          status: 'Available' },
  { id: 3,  name: 'Rocky',  ageWeeks: 156, breed: 'Labrador',         species: 'Dog',     gender: 'Male',   location: 'Algiers',    image: '/dog3.jpg',  traits: ['Playful','Loyal','Kid-friendly','House-trained'],                    status: 'Available' },
  { id: 4,  name: 'Milo',   ageWeeks: 6,   breed: 'Siamese Cat',      species: 'Cat',     gender: 'Male',   location: 'Blida',      image: '/dog1.jpg',  traits: ['Curious','Vocal','Affectionate','Playful'],                          status: 'Pending'   },
  { id: 5,  name: 'Bella',  ageWeeks: 208, breed: 'Beagle',           species: 'Dog',     gender: 'Female', location: 'Tizi Ouzou', image: '/dog2.jpg',  traits: ['Gentle','Calm','Good with cats','Vaccinated'],                       status: 'Available' },
  { id: 6,  name: 'Max',    ageWeeks: 104, breed: 'German Shepherd',  species: 'Dog',     gender: 'Male',   location: 'Algiers',    image: '/dog3.jpg',  traits: ['Protective','Loyal','Energetic','House-trained'],                    status: 'Available' },
  { id: 7,  name: 'Cleo',   ageWeeks: 52,  breed: 'Tabby Cat',        species: 'Cat',     gender: 'Female', location: 'Annaba',     image: '/dog1.jpg',  traits: ['Independent','Clean','Quiet','Vaccinated','Introverted'],           status: 'Available' },
  { id: 8,  name: 'Cooper', ageWeeks: 260, breed: 'Cocker Spaniel',   species: 'Dog',     gender: 'Male',   location: 'Algiers',    image: '/dog2.jpg',  traits: ['Friendly','Gentle','Kid-friendly','Good with cats','Affectionate'], status: 'Available' },
  { id: 9,  name: 'Nala',   ageWeeks: 3,   breed: 'Rabbit',           species: 'Rabbit',  gender: 'Female', location: 'Sétif',      image: '/dog3.jpg',  traits: ['Gentle','Quiet','Curious'],                                          status: 'Available' },
  { id: 10, name: 'Pico',   ageWeeks: 8,   breed: 'Parrot',           species: 'Bird',    gender: 'Male',   location: 'Algiers',    image: '/dog1.jpg',  traits: ['Vocal','Smart','Playful','Energetic'],                               status: 'Available' },
  { id: 11, name: 'Hamza',  ageWeeks: 12,  breed: 'Syrian Hamster',   species: 'Hamster', gender: 'Male',   location: 'Blida',      image: '/dog2.jpg',  traits: ['Nocturnal','Small','Low-maintenance','Introverted'],                 status: 'Available' },
  { id: 12, name: 'Zara',   ageWeeks: 78,  breed: 'Chinchilla',       species: 'Rodent',  gender: 'Female', location: 'Oran',       image: '/dog3.jpg',  traits: ['Soft','Quiet','Curious','Low-maintenance'],                          status: 'Available' },
]

// All possible trait tags — in production derive from backend
const ALL_TRAITS = [
  'Friendly','Playful','Calm','Energetic','Gentle','Loyal','Affectionate',
  'Curious','Introverted','Protective','Vocal','Independent','Kid-friendly',
  'Good with cats','Vaccinated','House-trained','Indoor','Low-maintenance',
  'Nocturnal','Smart','Quiet','Clean','Small',
]

const UNITS = ['days', 'weeks', 'months', 'years']

// Convert user input to weeks
const toWeeks = (val, unit) => {
  if (!val || isNaN(val) || val <= 0) return null
  const n = parseFloat(val)
  if (unit === 'days')   return n / 7
  if (unit === 'weeks')  return n
  if (unit === 'months') return n * 4.33
  if (unit === 'years')  return n * 52
  return n
}

const formatAge = (weeks) => {
  if (weeks < 4)  return `${Math.round(weeks * 7)}d`
  if (weeks < 52) return `${Math.round(weeks / 4.33)}mo`
  const yrs = (weeks / 52)
  return yrs % 1 === 0 ? `${yrs}yr` : `${yrs.toFixed(1)}yr`
}

// ── Collapsible section ─────────────────────────────────────────────────────────
const FilterSection = ({ label, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div style={{ borderBottom: '1px solid #F0EDE8', paddingBottom: open ? '16px' : '0', marginBottom: '16px' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', padding: '0 0 10px', fontFamily: 'Manrope, sans-serif' }}>
        <span style={{ fontSize: '11px', fontWeight: '700', color: '#888', textTransform: 'uppercase', letterSpacing: '0.8px' }}>{label}</span>
        <ChevronDown size={14} color='#aaa' style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
      </button>
      {open && children}
    </div>
  )
}

// ── Search bar with tag chips ───────────────────────────────────────────────────
const TagSearchBar = ({ tags, onAdd, onRemove, inputValue, onInputChange, allTraits }) => {
  const [showSuggestions, setShowSuggestions] = useState(false)
  const inputRef = useRef(null)

  const suggestions = allTraits.filter(t =>
    !tags.includes(t) && t.toLowerCase().includes(inputValue.toLowerCase()) && inputValue.length > 0
  )

  return (
    <div style={{ position: 'relative' }}>
      <div
        onClick={() => inputRef.current?.focus()}
        style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '8px 10px 8px 36px', borderRadius: '12px', border: '1.5px solid #E0DDD6', backgroundColor: 'white', cursor: 'text', minHeight: '42px', alignItems: 'center', boxSizing: 'border-box' }}>
        <Search size={14} color='#aaa' style={{ position: 'absolute', left: '12px', top: '13px' }} />
        {tags.map(tag => (
          <span key={tag} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', backgroundColor: '#3A5A40', color: 'white', fontSize: '11px', fontWeight: '600', padding: '3px 8px 3px 10px', borderRadius: '100px', whiteSpace: 'nowrap' }}>
            {tag}
            <button onClick={e => { e.stopPropagation(); onRemove(tag) }} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'rgba(255,255,255,0.7)', lineHeight: 1 }}>
              <X size={11} />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={inputValue}
          onChange={e => { onInputChange(e.target.value); setShowSuggestions(true) }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          onKeyDown={e => {
            if (e.key === 'Enter' && inputValue.trim()) {
              onAdd(inputValue.trim()); onInputChange(''); setShowSuggestions(false)
            }
            if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
              onRemove(tags[tags.length - 1])
            }
          }}
          placeholder={tags.length === 0 ? 'Search name, breed, or trait…' : ''}
          style={{ border: 'none', outline: 'none', fontSize: '13px', fontFamily: 'Manrope, sans-serif', color: '#2d3a2e', flex: 1, minWidth: '80px', backgroundColor: 'transparent', padding: 0 }}
        />
      </div>

      {/* Suggestions dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: 'white', borderRadius: '12px', border: '1.5px solid #E0DDD6', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', zIndex: 50, marginTop: '4px', overflow: 'hidden' }}>
          {suggestions.slice(0, 6).map(s => (
            <button key={s} onMouseDown={() => { onAdd(s); onInputChange('') }}
              style={{ width: '100%', textAlign: 'left', padding: '9px 14px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '13px', fontFamily: 'Manrope, sans-serif', color: '#2d3a2e', fontWeight: '500' }}
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F5F2EC'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>
              🏷️ {s}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Custom unit dropdown ────────────────────────────────────────────────────────
const UnitDropdown = ({ value, onChange, options }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} style={{ position: 'relative', flexShrink: 0 }}>
      <button
        type='button'
        onClick={() => setOpen(o => !o)}
        style={{
          display: 'flex', alignItems: 'center', gap: '4px',
          padding: '8px 10px', borderRadius: '10px',
          border: `1.5px solid ${open ? '#3A5A40' : '#E0DDD6'}`,
          backgroundColor: open ? 'rgba(58,90,64,0.05)' : 'white',
          fontSize: '12px', fontWeight: '700', fontFamily: 'Manrope, sans-serif',
          color: '#3A5A40', cursor: 'pointer', whiteSpace: 'nowrap',
          transition: 'all 0.15s', minWidth: '80px', justifyContent: 'space-between',
        }}>
        {value}
        <ChevronDown size={12} color='#3A5A40' style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s', flexShrink: 0 }} />
      </button>
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', right: 0,
          backgroundColor: 'white', borderRadius: '12px',
          border: '1.5px solid #E0DDD6', boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
          zIndex: 100, overflow: 'hidden', minWidth: '100%',
        }}>
          {options.map(opt => (
            <button
              key={opt}
              type='button'
              onMouseDown={() => { onChange(opt); setOpen(false) }}
              style={{
                display: 'block', width: '100%', textAlign: 'left',
                padding: '9px 14px', border: 'none', cursor: 'pointer',
                fontSize: '12px', fontWeight: opt === value ? '700' : '500',
                fontFamily: 'Manrope, sans-serif',
                backgroundColor: opt === value ? 'rgba(58,90,64,0.08)' : 'transparent',
                color: opt === value ? '#3A5A40' : '#444',
              }}
              onMouseEnter={e => { if (opt !== value) e.currentTarget.style.backgroundColor = '#F5F2EC' }}
              onMouseLeave={e => { if (opt !== value) e.currentTarget.style.backgroundColor = 'transparent' }}
            >
              {opt} {opt === value && <span style={{ float: 'right', color: '#3A5A40' }}>✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Age input with unit selector ────────────────────────────────────────────────
const AgeInput = ({ label, value, unit, onValueChange, onUnitChange, placeholder }) => (
  <div>
    <label style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#aaa', marginBottom: '5px' }}>{label}</label>
    <div style={{ display: 'flex', gap: '6px' }}>
      <input
        type='number' min='0' value={value} onChange={e => onValueChange(e.target.value)} placeholder={placeholder}
        style={{ flex: 1, padding: '8px 10px', borderRadius: '10px', border: '1.5px solid #E0DDD6', fontSize: '13px', fontFamily: 'Manrope, sans-serif', color: '#2d3a2e', outline: 'none', width: '100%', boxSizing: 'border-box' }}
        onFocus={e => e.target.style.borderColor = '#3A5A40'}
        onBlur={e => e.target.style.borderColor = '#E0DDD6'}
      />
      <UnitDropdown value={unit} onChange={onUnitChange} options={UNITS} />
    </div>
  </div>
)

// ── Pet Card ────────────────────────────────────────────────────────────────────
const PetCard = ({ pet, wishlisted, onWishlist, myRequest }) => {
  const navigate = useNavigate()
  const isPending = pet.status === 'Pending'

  return (
    <div
      onClick={() => navigate(`/adopt/${pet.id}`)}
      style={{ backgroundColor: 'white', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 2px 16px rgba(58,90,64,0.09)', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s', border: '1px solid #E0DDD6', fontFamily: 'Manrope, sans-serif' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(58,90,64,0.15)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)';    e.currentTarget.style.boxShadow = '0 2px 16px rgba(58,90,64,0.09)' }}
    >
      <div style={{ position: 'relative', height: '200px', overflow: 'hidden' }}>
        <img src={pet.image} alt={pet.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(30,45,30,0.75) 0%, transparent 55%)' }} />
        <button onClick={e => { e.stopPropagation(); onWishlist(pet.id) }}
          style={{ position: 'absolute', top: '12px', right: '12px', width: '34px', height: '34px', borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.9)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
          <Heart size={16} fill={wishlisted ? '#e74c3c' : 'none'} color={wishlisted ? '#e74c3c' : '#888'} />
        </button>
        {isPending && <span style={{ position: 'absolute', top: '12px', left: '12px', backgroundColor: '#D4830A', color: 'white', fontSize: '10px', fontWeight: '700', padding: '3px 10px', borderRadius: '100px' }}>PENDING</span>}
        {myRequest && !isPending && <span style={{ position: 'absolute', top: '12px', left: '12px', display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: 'rgba(20,20,20,0.75)', color: 'white', fontSize: '10px', fontWeight: '700', padding: '3px 10px', borderRadius: '100px', backdropFilter: 'blur(4px)' }}><Clock size={10} /> Your Request Pending</span>}
        <div style={{ position: 'absolute', bottom: '14px', left: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '1.3rem', fontWeight: '800', color: 'white' }}>{pet.name}</h3>
          <p style={{ margin: 0, fontSize: '12px', color: 'rgba(255,255,255,0.85)' }}>{formatAge(pet.ageWeeks)} • {pet.breed}</p>
        </div>
      </div>
      <div style={{ padding: '14px 16px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: '#888' }}><MapPin size={12} /> {pet.location}</span>
          <span style={{ fontSize: '11px', fontWeight: '700', padding: '2px 10px', borderRadius: '100px', backgroundColor: pet.gender === 'Male' ? 'rgba(37,99,235,0.08)' : 'rgba(219,39,119,0.08)', color: pet.gender === 'Male' ? '#2563EB' : '#db2777' }}>{pet.gender}</span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '14px' }}>
          {pet.traits.slice(0, 3).map(t => (
            <span key={t} style={{ padding: '4px 10px', borderRadius: '100px', backgroundColor: 'rgba(88,129,87,0.1)', color: '#3A5A40', fontSize: '10px', fontWeight: '600', border: '1px solid rgba(88,129,87,0.2)' }}>{t}</span>
          ))}
          {pet.traits.length > 3 && <span style={{ padding: '4px 10px', borderRadius: '100px', backgroundColor: '#F5F2EC', color: '#888', fontSize: '10px', fontWeight: '600' }}>+{pet.traits.length - 3}</span>}
        </div>
        <button style={{ width: '100%', backgroundColor: myRequest ? 'rgba(212,131,10,0.1)' : isPending ? '#EAE7E0' : '#3A5A40', color: myRequest ? '#D4830A' : isPending ? '#888' : 'white', border: myRequest ? '1.5px solid rgba(212,131,10,0.3)' : 'none', borderRadius: '12px', padding: '11px', fontSize: '13px', fontWeight: '700', cursor: isPending ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontFamily: 'Manrope, sans-serif' }}>
          {myRequest ? 'View Your Request' : isPending ? 'Adoption Pending' : 'Adopt Me'} {!isPending && !myRequest && <ChevronRight size={14} />}
        </button>
      </div>
    </div>
  )
}

// ── Main Page ───────────────────────────────────────────────────────────────────
const PetsPage = () => {
  const { user, updateUser } = useUser()
  const [pets] = useState(MOCK_PETS)

  // Search bar state — text + tag chips
  const [inputValue, setInputValue] = useState('')
  const [searchTags, setSearchTags] = useState([]) // tags added from dropdown or Enter

  // Sidebar filters
  const [species,    setSpecies]    = useState('All')
  const [statusF,    setStatusF]    = useState('All')
  const [gender,     setGender]     = useState('All')
  const [traitTags,  setTraitTags]  = useState([])  // trait filter chips in sidebar
  const [minAgeVal,  setMinAgeVal]  = useState('')
  const [minAgeUnit, setMinAgeUnit] = useState('weeks')
  const [maxAgeVal,  setMaxAgeVal]  = useState('')
  const [maxAgeUnit, setMaxAgeUnit] = useState('years')

  // Dynamic species list from data
  // TODO: replace with GET /api/pets/meta
  const speciesList = ['All', ...Array.from(new Set(pets.map(p => p.species))).sort()]

  // Wishlist from context
  // TODO: POST/DELETE /api/wishlist/:petId
  const wishlistSet = new Set(user?.wishlist || [])

  // Requests from localStorage — re-read on every render so updates are reflected
  // TODO: replace with GET /api/adoptions?userId=me
  const myRequestedPetIds = new Set(getRequests().filter(r => r.status === 'pending').map(r => r.petId))
  const toggleWishlist = (petId) => {
    const current = user?.wishlist || []
    const next = current.includes(petId) ? current.filter(id => id !== petId) : [...current, petId]
    updateUser({ wishlist: next })
  }

  const addSearchTag = (tag) => {
    const clean = tag.trim()
    if (clean && !searchTags.includes(clean)) setSearchTags(p => [...p, clean])
  }
  const removeSearchTag = (tag) => setSearchTags(p => p.filter(t => t !== tag))
  const toggleTraitTag  = (tag) => setTraitTags(p => p.includes(tag) ? p.filter(t => t !== tag) : [...p, tag])

  const minAgeWeeks = toWeeks(minAgeVal, minAgeUnit)
  const maxAgeWeeks = toWeeks(maxAgeVal, maxAgeUnit)

  const filtered = pets.filter(p => {
    // Search tags: match name, breed, OR any trait
    const matchSearch = searchTags.length === 0 || searchTags.every(tag => {
      const t = tag.toLowerCase()
      return p.name.toLowerCase().includes(t) || p.breed.toLowerCase().includes(t) || p.traits.some(tr => tr.toLowerCase().includes(t))
    })
    // Free text in input (before pressing Enter)
    const matchText = !inputValue || p.name.toLowerCase().includes(inputValue.toLowerCase()) || p.breed.toLowerCase().includes(inputValue.toLowerCase()) || p.traits.some(tr => tr.toLowerCase().includes(inputValue.toLowerCase()))
    const matchSpecies = species === 'All' || p.species === species
    const matchStatus  = statusF === 'All' || p.status === statusF
    const matchGender  = gender === 'All' || p.gender === gender
    const matchTraits  = traitTags.length === 0 || traitTags.every(tag => p.traits.includes(tag))
    const matchMinAge  = !minAgeWeeks || p.ageWeeks >= minAgeWeeks
    const matchMaxAge  = !maxAgeWeeks || p.ageWeeks <= maxAgeWeeks
    return matchSearch && matchText && matchSpecies && matchStatus && matchGender && matchTraits && matchMinAge && matchMaxAge
  })

  const hasActiveFilters = searchTags.length > 0 || species !== 'All' || statusF !== 'All' || gender !== 'All' || traitTags.length > 0 || minAgeVal || maxAgeVal

  const clearAll = () => {
    setSearchTags([]); setInputValue(''); setSpecies('All'); setStatusF('All'); setGender('All')
    setTraitTags([]); setMinAgeVal(''); setMaxAgeVal('')
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F5F2EC', fontFamily: 'Manrope, sans-serif', padding: '40px 48px', boxSizing: 'border-box',marginTop:'-70px' }}>

      <div style={{ maxWidth: '1120px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: '24px' }}>
          <p style={{ margin: '0 0 4px', fontSize: '12px', fontWeight: '700', color: '#588157', letterSpacing: '1.5px', textTransform: 'uppercase' }}>Find Your Companion</p>
          <h1 style={{ margin: '0 0 4px', fontSize: '2.2rem', fontWeight: '800', color: '#2d3a2e', letterSpacing: '-0.5px' }}>Pets for Adoption</h1>
          <p style={{ margin: 0, fontSize: '14px', color: '#888' }}>{filtered.length} pet{filtered.length !== 1 ? 's' : ''} looking for a forever home</p>
        </div>

        {/* Search bar — full width above grid */}
        <div style={{ marginBottom: '20px' }}>
          <TagSearchBar
            tags={searchTags}
            onAdd={addSearchTag}
            onRemove={removeSearchTag}
            inputValue={inputValue}
            onInputChange={setInputValue}
            allTraits={ALL_TRAITS}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '24px', alignItems: 'start' }}>

          {/* ── FILTERS SIDEBAR (scrollable) ── */}
          <div style={{
            backgroundColor: 'white', borderRadius: '20px', border: '1px solid #E0DDD6',
            boxShadow: '0 2px 12px rgba(58,90,64,0.07)', position: 'sticky', top: '16px',
            maxHeight: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column',
          }}>
            {/* Sticky header inside sidebar */}
            <div style={{ padding: '18px 18px 0', flexShrink: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <SlidersHorizontal size={14} color='#3A5A40' />
                  <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '800', color: '#2d3a2e' }}>Filters</h3>
                </div>
                {hasActiveFilters && (
                  <button onClick={clearAll} style={{ fontSize: '11px', fontWeight: '700', color: '#c0392b', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', padding: 0 }}>
                    Clear all
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable body */}
            <div style={{ overflowY: 'auto', padding: '0 18px 18px', flex: 1, scrollbarWidth: 'thin', scrollbarColor: '#E0DDD6 transparent' }}>

              {/* Species */}
              <FilterSection label='Species'>
                {speciesList.map(s => (
                  <button key={s} onClick={() => setSpecies(s)}
                    style={{ display: 'block', width: '100%', textAlign: 'left', padding: '7px 10px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600', fontFamily: 'Manrope, sans-serif', backgroundColor: species === s ? 'rgba(58,90,64,0.1)' : 'transparent', color: species === s ? '#3A5A40' : '#666', transition: 'all 0.12s' }}>
                    {s}
                  </button>
                ))}
              </FilterSection>

              {/* Status */}
              <FilterSection label='Status'>
                {['All', 'Available', 'Pending'].map(s => (
                  <button key={s} onClick={() => setStatusF(s)}
                    style={{ display: 'block', width: '100%', textAlign: 'left', padding: '7px 10px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600', fontFamily: 'Manrope, sans-serif', backgroundColor: statusF === s ? 'rgba(58,90,64,0.1)' : 'transparent', color: statusF === s ? '#3A5A40' : '#666', transition: 'all 0.12s' }}>
                    {s}
                  </button>
                ))}
              </FilterSection>

              {/* Gender */}
              <FilterSection label='Gender'>
                {['All', 'Male', 'Female'].map(g => (
                  <button key={g} onClick={() => setGender(g)}
                    style={{ display: 'block', width: '100%', textAlign: 'left', padding: '7px 10px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '600', fontFamily: 'Manrope, sans-serif', backgroundColor: gender === g ? 'rgba(58,90,64,0.1)' : 'transparent', color: gender === g ? '#3A5A40' : '#666', transition: 'all 0.12s' }}>
                    {g === 'All' ? 'All' : g === 'Male' ? 'Male' : 'Female'}
                  </button>
                ))}
              </FilterSection>

              {/* Age range — number inputs with unit combos */}
              <FilterSection label='Age Range'>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <AgeInput label='Minimum' value={minAgeVal} unit={minAgeUnit} onValueChange={setMinAgeVal} onUnitChange={setMinAgeUnit} placeholder='e.g. 2' />
                  <AgeInput label='Maximum' value={maxAgeVal} unit={maxAgeUnit} onValueChange={setMaxAgeVal} onUnitChange={setMaxAgeUnit} placeholder='e.g. 5' />
                </div>
              </FilterSection>

              {/* Traits */}
              <FilterSection label='Temperament & Traits'>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {ALL_TRAITS.map(t => {
                    const active = traitTags.includes(t)
                    return (
                      <button key={t} onClick={() => toggleTraitTag(t)}
                        style={{ padding: '5px 11px', borderRadius: '100px', border: `1.5px solid ${active ? '#3A5A40' : '#E0DDD6'}`, backgroundColor: active ? '#3A5A40' : 'transparent', color: active ? 'white' : '#666', fontSize: '11px', fontWeight: '600', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', transition: 'all 0.12s' }}>
                        {t}
                      </button>
                    )
                  })}
                </div>
              </FilterSection>

            </div>
          </div>

          {/* ── PET GRID ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '18px' }}>
            {filtered.length === 0 ? (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 0', color: '#aaa' }}>
                <p style={{ fontSize: '40px', margin: '0 0 12px' }}>🐾</p>
                <p style={{ fontSize: '15px', fontWeight: '600', margin: 0 }}>No pets match your filters.</p>
                <button onClick={clearAll} style={{ marginTop: '12px', padding: '8px 20px', borderRadius: '10px', border: '1.5px solid #E0DDD6', background: 'white', color: '#3A5A40', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>Clear filters</button>
              </div>
            ) : filtered.map(pet => (
              <PetCard key={pet.id} pet={pet} wishlisted={wishlistSet.has(pet.id)} onWishlist={toggleWishlist} myRequest={myRequestedPetIds.has(pet.id)} />
            ))}
          </div>

        </div>
      </div>
    </div>
  )
}

export default PetsPage