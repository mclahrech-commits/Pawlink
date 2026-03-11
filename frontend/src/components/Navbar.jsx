import React, { useState, useEffect, useRef } from 'react'
import '@fontsource/inter'
import { Bell, X, CheckCircle, Clock, XCircle } from 'lucide-react'

const timeAgo = (dateString) => {
  const now = new Date()
  const date = new Date(dateString)
  const seconds = Math.floor((now - date) / 1000)
  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hrs ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`
  return date.toLocaleDateString()
}

const MOCK_NOTIFICATIONS = [
  { id: 1, type: 'accepted', message: 'Your adoption request for Luna has been accepted!', createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), read: false },
  { id: 2, type: 'denied', message: 'Your adoption request for Max was denied.', createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), read: false },
  { id: 3, type: 'pending', message: 'Your adoption request for Bella is pending review.', createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), read: true },
  { id: 4, type: 'order', message: 'Your order "Premium Kibble 10kg" has been delivered.', createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), read: true },
]

const notifIcon = (type) => {
  if (type === 'accepted') return <CheckCircle size={16} color='#3A5A40' />
  if (type === 'denied') return <XCircle size={16} color='#D4830A' />
  if (type === 'pending') return <Clock size={16} color='#888' />
  return <Bell size={16} color='#588157' />
}

const Navbar = () => {
  const [user, setUser] = useState(null)
  const [showNotifs, setShowNotifs] = useState(false)
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS)
  const bellRef = useRef(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setUser(payload)
      } catch (e) {
        localStorage.removeItem('token')
        setUser({ role: 'User', profilePhoto: null }) // TEMP: mock for testing
      }
    } else {
      setUser({ role: 'User', profilePhoto: null }) // TEMP: mock for testing
    }

    // Close dropdown when clicking outside
    const handleClickOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setShowNotifs(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const unreadCount = notifications.filter(n => !n.read).length

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const removeNotif = (id) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const getProfileRoute = (role) => {
    if (role === 'Vet') return '/vet/profile'
    if (role === 'PetShop') return '/petshop/profile'
    return '/profile'
  }

  return (
    <>
    <style>{`
  @keyframes dropDown {
    from { opacity: 0; transform: translateY(-40px); }
    to   { opacity: 1; transform: translateY(0); }
  }
`}</style>

    <div style={{
      display: 'flex',
      backgroundColor: '#3A5A40',
      width: '550px',
      maxWidth: '750px',
      height: '50px',
      borderRadius: '100px',
      alignSelf: 'center',
      padding: '0 20px',
      margin: '10px auto',
      position: 'sticky',
      top: '50px',
      opacity: '80%',
      zIndex: 1000,
      alignItems: 'center',
      gap: '4px',
      animation: 'dropDown 1s ease forwards',
    }}>
      <img src='/logo.jpg' alt='logo' style={{ height: '40px', width: '40px', margin: '5px', borderRadius: '50px' }} />

      <a href='/'
        onMouseEnter={e => e.currentTarget.style.color = '#2d4431'}
        onMouseLeave={e => e.currentTarget.style.color = '#DAD7CD'}
        style={{ fontFamily: 'inter', fontWeight: 'bold', color: '#DAD7CD', margin: '0 10px 0 0', textDecoration: 'none', transition: 'color 0.2s', cursor: 'pointer' }}>
        Pawlink
      </a>

      <a href='/Pets'
        onMouseEnter={e => e.currentTarget.style.color = '#2d4431'}
        onMouseLeave={e => e.currentTarget.style.color = '#DAD7CD'}
        style={{ fontFamily: 'inter', color: '#DAD7CD', textDecoration: 'none', padding: '10px' }}>Pets</a>
      <a href='/Vets'
        onMouseEnter={e => e.currentTarget.style.color = '#2d4431'}
        onMouseLeave={e => e.currentTarget.style.color = '#DAD7CD'}
        style={{ fontFamily: 'inter', color: '#DAD7CD', textDecoration: 'none', padding: '10px' }}>Vets</a>
      <a href='/shop'
        onMouseEnter={e => e.currentTarget.style.color = '#2d4431'}
        onMouseLeave={e => e.currentTarget.style.color = '#DAD7CD'}
        style={{ fontFamily: 'inter', color: '#DAD7CD', textDecoration: 'none', padding: '10px' }}>Shop</a>
      <a href='/about'
        onMouseEnter={e => e.currentTarget.style.color = '#2d4431'}
        onMouseLeave={e => e.currentTarget.style.color = '#DAD7CD'}
        style={{ fontFamily: 'inter', color: '#DAD7CD', textDecoration: 'none', padding: '10px' }}>About</a>
      {/* Right side */}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '12px' }}>
<a href='/admin'>admin</a>
        {/* Bell — visible when logged in */}
        {user && (
          <div ref={bellRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setShowNotifs(prev => !prev)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: '#DAD7CD', display: 'flex', alignItems: 'center',
                justifyContent: 'center', padding: '4px', position: 'relative',
              }}>
              <Bell size={20} />
              {unreadCount > 0 && (
                <span style={{
                  position: 'absolute', top: '-2px', right: '-2px',
                  backgroundColor: '#D4830A', color: 'white',
                  borderRadius: '50%', width: '14px', height: '14px',
                  fontSize: '9px', fontWeight: 'bold',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'Inter, sans-serif',
                }}>
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifs && (
              <div style={{
                position: 'absolute', top: '36px', right: '-10px',
                width: '320px', backgroundColor: '#F5F2EC',
                borderRadius: '16px', border: '1px solid #E0DDD6',
                boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
                zIndex: 2000, overflow: 'hidden',
                fontFamily: 'Inter, sans-serif',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderBottom: '1px solid #E0DDD6' }}>
                  <span style={{ fontWeight: 'bold', color: '#3A5A40', fontSize: '14px' }}>Notifications</span>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} style={{ background: 'none', border: 'none', color: '#588157', fontSize: '12px', cursor: 'pointer', fontFamily: 'Inter, sans-serif' }}>
                      Mark all as read
                    </button>
                  )}
                </div>
                <div style={{ maxHeight: '300px', overflowY: 'auto', scrollbarWidth: 'none' }}>
                  {notifications.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#888', fontSize: '13px', padding: '24px' }}>No notifications yet.</p>
                  ) : (
                    notifications.map(notif => (
                      <div key={notif.id} style={{
                        display: 'flex', alignItems: 'flex-start', gap: '10px',
                        padding: '12px 16px',
                        backgroundColor: notif.read ? 'transparent' : '#EAF2EB',
                        borderBottom: '1px solid #E0DDD6',
                      }}>
                        <div style={{ marginTop: '2px', flexShrink: 0 }}>{notifIcon(notif.type)}</div>
                        <div style={{ flex: 1 }}>
                          <p style={{ margin: 0, fontSize: '12px', color: '#3A5A40', lineHeight: '1.5', fontWeight: notif.read ? 'normal' : '600' }}>
                            {notif.message}
                          </p>
                          <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: '#888' }}>{timeAgo(notif.createdAt)}</p>
                        </div>
                        <button onClick={() => removeNotif(notif.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#aaa', padding: 0, flexShrink: 0 }}>
                          <X size={12} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Avatar or Login */}
        {user ? (
          <a href={getProfileRoute(user.role)} style={{ textDecoration: 'none' }}>
            <img
              src={user.profilePhoto || '/default-avatar.jpg'}
              alt='profile'
              onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', cursor: 'pointer', border: '2px solid #DAD7CD', transition: 'opacity 0.2s' }}
            />
          </a>
        ) : (
          <a href='/login' style={{ textDecoration: 'none' }}>
            <button
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2d4431'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#588157'}
              style={{ border: 'none', backgroundColor: '#588157', borderRadius: '50px', width: '90px', padding: '10px 20px', color: '#DAD7CD', height: '39px', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer', transition: 'background-color 0.2s' }}>
              Login
            </button>
          </a>
        )}
      </div>

    </div>
    </>
  )
}

export default Navbar