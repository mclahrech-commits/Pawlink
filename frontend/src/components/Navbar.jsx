import React, { useState, useEffect } from 'react'
import '@fontsource/inter'

const Navbar = () => {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      // Decode the JWT payload (middle part) to get user info
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        setUser(payload) // expects payload to have: role, profilePhoto, etc.
      } catch (e) {
        // Invalid token, clear it
        localStorage.removeItem('token')
      }
    }
  }, [])

  const getProfileRoute = (role) => {
    if (role === 'Vet') return '/vet/profile'
    if (role === 'PetShop') return '/petshop/profile'
    return '/profile' // default User role
  }

  return (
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
    }}>
      <img src='/logo.jpg' alt='logo' style={{ height: '40px', width: '40px', margin: '5px', borderRadius: '50px' }} />

      <a href='/'
        onMouseEnter={e => e.currentTarget.style.color = '#2d4431'}
        onMouseLeave={e => e.currentTarget.style.color = '#DAD7CD'}
        style={{ fontFamily: 'inter', fontWeight: 'bold', color: '#DAD7CD', margin: '0 10px 0 0', textDecoration: 'none', transition: 'color 0.2s', cursor: 'pointer' }}
      >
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

      {/* Login or Profile Avatar */}
      <div style={{ marginLeft: 'auto' }}>
        {user ? (
          <a href={getProfileRoute(user.role)} style={{ textDecoration: 'none' }}>
            <img
              src={user.profilePhoto || '/default-avatar.jpg'}
              alt='profile'
              onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                objectFit: 'cover',
                cursor: 'pointer',
                border: '2px solid #DAD7CD',
                transition: 'opacity 0.2s',
              }}
            />
          </a>
        ) : (
          <a href='/login' style={{ textDecoration: 'none' }}>
            <button
              onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2d4431'}
              onMouseLeave={e => e.currentTarget.style.backgroundColor = '#588157'}
              style={{
                border: 'none',
                backgroundColor: '#588157',
                borderRadius: '50px',
                width: '90px',
                padding: '10px 20px',
                color: '#DAD7CD',
                height: '39px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                cursor: 'pointer',
                transition: 'background-color 0.2s',
              }}>Login</button>
          </a>
        )}
      </div>
<a href='/profile'>profile</a>
    </div>
  )
}

export default Navbar