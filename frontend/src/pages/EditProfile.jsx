import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Plus, LogOut, Camera, MapPin, Briefcase, FileText, CreditCard, Save, ChevronDown, Check } from 'lucide-react'
import '@fontsource/manrope'
import '@fontsource/sail'
import { useUser, MOCK_USERS } from '../components/UserContext'

const cardStyle = {
  backgroundColor: 'rgba(255,255,255,0.75)',
  backdropFilter: 'blur(10px)',
  borderRadius: '20px',
  border: '1px solid rgba(255,255,255,0.9)',
  boxShadow: '0 2px 20px rgba(58,90,64,0.08)',
}

const inputStyle = {
  width: '100%',
  padding: '11px 14px',
  borderRadius: '12px',
  border: '1px solid rgba(58,90,64,0.2)',
  backgroundColor: 'rgba(255,255,255,0.8)',
  fontSize: '13px',
  color: '#2d3a2e',
  fontFamily: 'Manrope, sans-serif',
  boxSizing: 'border-box',
  outline: 'none',
  transition: 'border-color 0.2s',
}

const roleBadgeColor = { User: '#588157', Vet: '#3A5A40', PetShop: '#D4830A' }
const roleRoute = { User: '/profile', Vet: '/vet/profile', PetShop: '/petshop/profile', Admin: '/admin' }

const EditProfile = () => {
  const { user, updateUser, logout, switchUser } = useUser()
  const navigate = useNavigate()

  const getDisplayName = (u) => u.firstName
    ? u.firstName + (u.lastName ? ' ' + u.lastName : '')
    : u.name || ''

  const [form, setForm] = useState({
    displayName: getDisplayName(user),
    location: user.location || '',
    jobTitle: user.jobTitle || user.specialty || '',
    bio: user.bio || '',
  })
  const [photo, setPhoto]           = useState(user.profilePhoto || null)
  const [activeNav, setActiveNav]   = useState('Personal Info')
  const [idFile, setIdFile]         = useState(null)
  const [saved, setSaved]           = useState(false)
  const [showSwitcher, setShowSwitcher] = useState(false)
  const photoRef   = useRef()
  const idRef      = useRef()
  const switcherRef = useRef()

  useEffect(() => {
    setForm({
      displayName: getDisplayName(user),
      location: user.location || '',
      jobTitle: user.jobTitle || user.specialty || '',
      bio: user.bio || '',
    })
    setPhoto(user.profilePhoto || null)
  }, [user.id])

  // Close switcher on outside click
  useEffect(() => {
    const handler = (e) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target)) setShowSwitcher(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleChange = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }))

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) setPhoto(URL.createObjectURL(file))
  }

  const handleSave = () => {
    const [firstName, ...rest] = form.displayName.trim().split(' ')
    updateUser({
      firstName: firstName || '',
      lastName: rest.join(' ') || '',
      location: form.location,
      jobTitle: form.jobTitle,
      bio: form.bio,
      profilePhoto: photo,
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleLogout = () => {
    logout()
    localStorage.removeItem('token')
    navigate('/')
  }

  const switchProfile = (profile) => {
    switchUser(profile.id)
    setShowSwitcher(false)
    navigate(roleRoute[profile.role] || '/profile')
  }

  const sideNavItems = [
    { icon: <User size={16} />,   label: 'Personal Info' },
    { icon: <Plus size={16} />,   label: 'Add Profile' },
    { icon: <LogOut size={16} />, label: 'Log Out', danger: true },
  ]

  const handleNavClick = (item) => {
    if (item.danger) {
      handleLogout()
    } else if (item.label === 'Add Profile') {
      navigate('/register?mode=add')
    } else {
      setActiveNav(item.label)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#F5F2EC',
      backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(88,129,87,0.08) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgba(163,177,138,0.1) 0%, transparent 50%)',
      padding: '40px 32px',
      boxSizing: 'border-box',
      fontFamily: 'Manrope, sans-serif',
    }}>
      <style>{`
        @keyframes fadeUp   { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideDown { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
        input:focus, textarea:focus { border-color: #588157 !important; }
        .nav-item:hover  { background-color: rgba(88,129,87,0.08) !important; }
        .save-btn:hover  { background-color: #3A5A40 !important; }
        .id-btn:hover    { background-color: rgba(88,129,87,0.12) !important; }
        .profile-row:hover { background-color: rgba(88,129,87,0.08) !important; }
      `}</style>

      <div style={{ maxWidth: '860px', margin: '0 auto', display: 'grid', gridTemplateColumns: '200px 1fr', gap: '20px', animation: 'fadeUp 0.5s ease forwards' }}>

        {/* SIDEBAR — overflow visible so dropdown can escape */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

          <div style={{ ...cardStyle, padding: '20px', overflow: 'visible' }}>
            <h2 style={{ margin: '0 0 20px', fontSize: '1.5rem', fontWeight: '400', color: '#2d3a2e', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>Settings</h2>

            {/* Profile Switcher — rendered via portal-like fixed positioning trick */}
            <div ref={switcherRef} style={{ position: 'relative', marginBottom: '16px' }}>
              <button onClick={() => setShowSwitcher(p => !p)}
                style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', borderRadius: '12px', border: '1px solid rgba(88,129,87,0.2)', backgroundColor: 'rgba(88,129,87,0.05)', cursor: 'pointer', fontFamily: 'Manrope, sans-serif' }}>
                <img src={user.profilePhoto || '/default-avatar.jpg'} alt='' style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(88,129,87,0.3)', flexShrink: 0 }} />
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <p style={{ margin: 0, fontSize: '12px', fontWeight: '700', color: '#2d3a2e', lineHeight: 1.2 }}>{getDisplayName(user)}</p>
                  <p style={{ margin: 0, fontSize: '10px', color: '#888' }}>{user.role}</p>
                </div>
                <ChevronDown size={14} color='#888' style={{ transform: showSwitcher ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s', flexShrink: 0 }} />
              </button>

              {showSwitcher && (
                <div style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  left: 0, right: 0,
                  backgroundColor: 'white',
                  borderRadius: '14px',
                  border: '1px solid rgba(88,129,87,0.15)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                  zIndex: 9999,
                  overflow: 'hidden',
                  animation: 'slideDown 0.2s ease forwards',
                }}>
                  {MOCK_USERS.map(profile => (
                    <button key={profile.id} className='profile-row' onClick={() => switchProfile(profile)}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', transition: 'background-color 0.15s' }}>
                      <div style={{ position: 'relative', flexShrink: 0 }}>
                        <img src={profile.profilePhoto || '/default-avatar.jpg'} alt='' style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} />
                        {user.id === profile.id && (
                          <div style={{ position: 'absolute', bottom: '-1px', right: '-1px', width: '12px', height: '12px', backgroundColor: '#588157', borderRadius: '50%', border: '2px solid white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Check size={7} color='white' />
                          </div>
                        )}
                      </div>
                      <div style={{ flex: 1, textAlign: 'left' }}>
                        <p style={{ margin: 0, fontSize: '12px', fontWeight: user.id === profile.id ? '700' : '500', color: '#2d3a2e', lineHeight: 1.2 }}>
                          {profile.firstName ? profile.firstName + ' ' + (profile.lastName || '') : profile.name}
                        </p>
                        <span style={{ fontSize: '9px', fontWeight: '700', padding: '1px 6px', borderRadius: '20px', backgroundColor: roleBadgeColor[profile.role] || '#888', color: 'white', letterSpacing: '0.5px' }}>
                          {profile.role.toUpperCase()}
                        </span>
                      </div>
                    </button>
                  ))}
                  <div style={{ borderTop: '1px solid rgba(88,129,87,0.1)', padding: '8px' }}>
                    <button onClick={() => { setShowSwitcher(false); navigate('/register?mode=add') }}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', borderRadius: '10px', border: 'none', backgroundColor: 'transparent', cursor: 'pointer', fontSize: '12px', color: '#588157', fontWeight: '600', fontFamily: 'Manrope, sans-serif' }}>
                      <Plus size={13} /> Add new profile
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div style={{ height: '1px', backgroundColor: 'rgba(88,129,87,0.1)', marginBottom: '12px' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {sideNavItems.map((item) => (
                <button key={item.label} className='nav-item' onClick={() => handleNavClick(item)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '10px 14px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                    fontFamily: 'Manrope, sans-serif', fontSize: '13px', fontWeight: '600',
                    textAlign: 'left', transition: 'background-color 0.2s',
                    backgroundColor: activeNav === item.label ? '#3A5A40' : 'transparent',
                    color: item.danger ? '#c0392b' : activeNav === item.label ? 'white' : '#2d3a2e',
                  }}>
                  {item.icon} {item.label}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* MAIN CONTENT */}
        <div style={{ ...cardStyle, padding: '32px' }}>
          <h1 style={{ margin: '0 0 4px', fontSize: '2rem', fontWeight: '400', color: '#2d3a2e', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>Edit Profile</h1>
          <p style={{ margin: '0 0 28px', fontSize: '13px', color: '#8a9a8c' }}>Update your information and how you appear on the platform.</p>

          {/* Avatar */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '28px' }}>
            <div style={{ position: 'relative', cursor: 'pointer' }} onClick={() => photoRef.current.click()}>
              <div style={{ width: '90px', height: '90px', borderRadius: '50%', border: '3px solid rgba(88,129,87,0.4)', overflow: 'hidden', backgroundColor: '#e8e5de', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {photo ? <img src={photo} alt='profile' style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <User size={36} color='#aaa' />}
              </div>
              <div style={{ position: 'absolute', bottom: '2px', right: '2px', width: '26px', height: '26px', backgroundColor: '#588157', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid white' }}>
                <Camera size={12} color='white' />
              </div>
            </div>
            <input ref={photoRef} type='file' accept='image/*' onChange={handlePhotoChange} style={{ display: 'none' }} />
            <p style={{ margin: '8px 0 0', fontSize: '11px', color: '#aaa' }}>JPG, GIF or PNG. Max size of 2MB</p>
          </div>

          {/* Verification banner — Vet/PetShop only */}
          {(user.role === 'Vet' || user.role === 'PetShop') && (
            <div style={{
              display: 'flex', alignItems: 'flex-start', gap: '12px',
              padding: '14px 16px', borderRadius: '14px', marginBottom: '24px',
              backgroundColor: user.verificationStatus === 'approved' ? 'rgba(88,129,87,0.1)' : user.verificationStatus === 'rejected' ? 'rgba(192,57,43,0.08)' : 'rgba(212,131,10,0.08)',
              border: `1px solid ${user.verificationStatus === 'approved' ? 'rgba(88,129,87,0.3)' : user.verificationStatus === 'rejected' ? 'rgba(192,57,43,0.25)' : 'rgba(212,131,10,0.25)'}`,
            }}>
              <span style={{ fontSize: '18px', flexShrink: 0 }}>
                {user.verificationStatus === 'approved' ? '✅' : user.verificationStatus === 'rejected' ? '❌' : '⏳'}
              </span>
              <div>
                <p style={{ margin: '0 0 2px', fontSize: '13px', fontWeight: '700', color: '#2d3a2e' }}>
                  {user.verificationStatus === 'approved' ? 'Account Verified' : user.verificationStatus === 'rejected' ? 'Verification Rejected' : 'Pending Verification'}
                </p>
                <p style={{ margin: 0, fontSize: '12px', color: '#6a7a6c', lineHeight: '1.5' }}>
                  {user.verificationStatus === 'approved' ? 'Your account is fully verified. All features are unlocked.'
                    : user.verificationStatus === 'rejected' ? 'Your documents were rejected. Please re-upload valid documents below.'
                    : 'Your documents are under review. Booking and posting will be unlocked once approved.'}
                </p>
              </div>
            </div>
          )}

          {/* Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#5a6a5c', marginBottom: '6px' }}>Display Name</label>
                <input value={form.displayName} onChange={handleChange('displayName')} style={inputStyle} placeholder='Your name' />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#5a6a5c', marginBottom: '6px' }}>Location</label>
                <div style={{ position: 'relative' }}>
                  <input value={form.location} onChange={handleChange('location')} style={{ ...inputStyle, paddingRight: '36px' }} placeholder='Your city' />
                  <MapPin size={14} color='#aaa' style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                </div>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#5a6a5c', marginBottom: '6px' }}>Job Title</label>
              <div style={{ position: 'relative' }}>
                <input value={form.jobTitle} onChange={handleChange('jobTitle')} style={{ ...inputStyle, paddingLeft: '36px' }} placeholder='e.g. Veterinarian, Pet Groomer' />
                <Briefcase size={14} color='#aaa' style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#5a6a5c', marginBottom: '6px' }}>Bio</label>
              <textarea value={form.bio} onChange={handleChange('bio')} rows={4} placeholder='Tell pet owners about yourself...'
                style={{ ...inputStyle, resize: 'none', lineHeight: '1.6' }} />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '8px' }}>
              {(user.role === 'Vet' || user.role === 'PetShop') ? (
                <div>
                  <input ref={idRef} type='file' accept='image/*,.pdf' onChange={e => setIdFile(e.target.files[0])} style={{ display: 'none' }} />
                  <button className='id-btn' onClick={() => idRef.current.click()}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(88,129,87,0.08)', border: '1.5px dashed rgba(88,129,87,0.35)', borderRadius: '12px', padding: '10px 16px', cursor: 'pointer', fontSize: '12px', color: '#588157', fontWeight: '600', fontFamily: 'Manrope, sans-serif', transition: 'background-color 0.2s' }}>
                    <FileText size={14} />
                    {idFile ? idFile.name : 'Choose File'}
                  </button>
                  <p style={{ margin: '6px 0 0 2px', fontSize: '11px', color: '#aaa', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CreditCard size={11} />
                    {user.role === 'Vet' ? 'Upload National ID + Vet License' : 'Upload National Identity Card'}
                  </p>
                </div>
              ) : <div />}

              <button className='save-btn' onClick={handleSave}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: saved ? '#3A5A40' : '#588157', color: 'white', border: 'none', borderRadius: '100px', padding: '12px 28px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', fontFamily: 'Manrope, sans-serif', transition: 'background-color 0.2s' }}>
                <Save size={14} /> {saved ? 'Saved!' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EditProfile