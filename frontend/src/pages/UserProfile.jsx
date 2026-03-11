import React, { useState, useEffect } from 'react'
import '@fontsource/inter'
import { Pencil, MapPin, Calendar, Heart, ShieldCheck,ShoppingBag,Bookmark,PawPrint} from 'lucide-react'

// TEMP: fake user for UI development — replace with JWT decode when backend is ready
const MOCK_USER = {
  firstName: 'Nasro',
  lastName: 'Ben',
  role: 'User',
  bio: 'Passionate pet advocate and dedicated parent to two energetic Golden Retrievers. Always exploring the best organic treats and local walking trails.',
  memberSince: '2023',
  location: 'Djelfa',
  savedItems: 12,
  profilePhoto: '/default-avatar.jpg',
}

const UserProfile = () => {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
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
  }, [])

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

      {/* Profile Card */}
      <div style={{
        minHeight: '318px',
        maxWidth: '1120px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.25)',
        backgroundColor: '#F5F2EC',
        borderRadius: '16px',
        border: '1px solid #E0DDD6',
        padding: '24px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '24px',
      }}>

        {/* Avatar — outer wrapper is position:relative, inner div clips to circle */}
        <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0 }}>

          <div style={{
            width: '90px', height: '90px', borderRadius: '50%',
            backgroundColor: '#DAD7CD',
            border: '3px solid white',
            overflow: 'hidden',
          }}>
            <img
              src={user.profilePhoto || '/default-avatar.jpg'}
              alt='profile'
              onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transition: 'opacity 0.2s',
              }}
            />
          </div>

          {/* Badge */}
          <div style={{
            position: 'absolute',
            bottom: '2px', right: '2px',
            width: '22px', height: '22px',
            backgroundColor: '#3A5A40',
            borderRadius: '50%',
            border: '2px solid white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <ShieldCheck size={12} color='white' />
          </div>

        </div>

        {/* Info */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <h2 style={{ margin: 0, color: '#3A5A40', fontSize: '1.6rem' }}>{user.firstName} {user.lastName}</h2>
            <span style={{
              backgroundColor: '#588157', color: '#E8F0E9',
              fontSize: '11px', fontWeight: 'bold', padding: '3px 10px',
              borderRadius: '20px',
            }}>{user.role?.toUpperCase() || 'USER'}</span>
          </div>
          <p style={{ margin: '0 0 12px 0', color: '#666', fontSize: '14px', lineHeight: '1.6' }}>
            {user.bio || 'No bio yet.'}
          </p>
          <div style={{ display: 'flex', gap: '20px', color: '#888', fontSize: '13px', marginBottom: '16px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Calendar size={14} /> Member since {user.memberSince || '2026'}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><MapPin size={14} /> {user.location || 'Location'}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}><Heart size={14} /> {user.savedItems || 0} Saved Items</span>
          </div>

          {/* Edit Button */}
          <button style={{
            backgroundColor: '#588157', color: 'white',
            border: 'none', borderRadius: '20px',
            padding: '10px 20px', cursor: 'pointer',
            fontSize: '14px', fontWeight: 'bold',
            display: 'flex', alignItems: 'center', gap: '6px',
          }}>
            <Pencil size={14} /> Edit Profile
          </button>
        </div>

      </div>
      {/* END Profile Card */}

      {/* Bottom Two-Column Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '24px',
        alignItems: 'start',
      }}>

        {/* LEFT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* My Furry Friends */}
          <div style={{
            backgroundColor: '#F5F2EC',
            borderRadius: '16px',
            border: '1px solid #E0DDD6',
            padding: '20px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, color: '#3A5A40', fontSize: '1rem',display: 'flex', alignItems: 'center', gap: '5px' }}><PawPrint/> My Furry Friends</h3>
              <button style={{ backgroundColor: 'transparent', border: '1px solid #3A5A40', color: '#3A5A40', borderRadius: '20px', padding: '4px 12px', cursor: 'pointer', fontSize: '12px' }}>
                + Add Pet
              </button>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ flex: 1, backgroundColor: '#EAE7E0', borderRadius: '12px', height: '80px' }} />
              <div style={{ flex: 1, backgroundColor: '#EAE7E0', borderRadius: '12px', height: '80px' }} />
            </div>
          </div>

          {/* Upcoming Appointments */}
          <div style={{
            backgroundColor: '#F5F2EC',
            borderRadius: '16px',
            border: '1px solid #E0DDD6',
            padding: '20px',
          }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#3A5A40', fontSize: '1rem',display: 'flex', alignItems: 'center', gap: '5px' }}><Calendar/> Upcoming Appointments</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ backgroundColor: '#EAE7E0', borderRadius: '12px', height: '60px' }} />
              <div style={{ backgroundColor: '#EAE7E0', borderRadius: '12px', height: '60px' }} />
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Recent Orders */}
          <div style={{
            backgroundColor: '#F5F2EC',
            borderRadius: '16px',
            border: '1px solid #E0DDD6',
            padding: '20px',
          }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#3A5A40', fontSize: '1rem',display: 'flex', alignItems: 'center', gap: '5px' }}><ShoppingBag/> Recent Orders</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ backgroundColor: '#EAE7E0', borderRadius: '12px', height: '50px' }} />
              <div style={{ backgroundColor: '#EAE7E0', borderRadius: '12px', height: '50px' }} />
            </div>
            <p style={{ textAlign: 'center', color: '#3A5A40', fontSize: '13px', cursor: 'pointer', marginBottom: 0 }}>
              View All Orders ↓
            </p>
          </div>

          {/* My Wishlist */}
          <div style={{
            backgroundColor: '#F5F2EC',
            borderRadius: '16px',
            border: '1px solid #E0DDD6',
            padding: '20px',
          }}>
            <h3 style={{ margin: '0 0 16px 0', color: '#3A5A40', fontSize: '1rem',display: 'flex', alignItems: 'center', gap: '5px' }}><Bookmark/> My Wishlist</h3>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ flex: 1, backgroundColor: '#EAE7E0', borderRadius: '12px', height: '120px' }} />
              <div style={{ flex: 1, backgroundColor: '#EAE7E0', borderRadius: '12px', height: '120px' }} />
            </div>
          </div>

        </div>
      </div>
      {/* END Two-Column Grid */}

    </div>
  )
}

export default UserProfile