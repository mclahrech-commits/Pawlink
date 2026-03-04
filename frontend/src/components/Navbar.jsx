import React from 'react'
import '@fontsource/inter'

const Navbar = () => {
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
  style={{
    fontFamily: 'inter',
    fontWeight: 'bold',
    color: '#DAD7CD',
    margin: '0 10px 0 0',
    textDecoration: 'none',
    transition: 'color 0.2s',
    cursor: 'pointer',
  }}
>
  Pawlink
</a>

      <a href='/Pets' onMouseEnter={e => e.currentTarget.style.color = '#2d4431'}
  onMouseLeave={e => e.currentTarget.style.color = '#DAD7CD'} 
  style={{ fontFamily: 'inter', color: '#DAD7CD', textDecoration: 'none', padding: '10px' }}>Pets</a>
      <a href='/Vets'onMouseEnter={e => e.currentTarget.style.color = '#2d4431'}
  onMouseLeave={e => e.currentTarget.style.color = '#DAD7CD'}  style={{ fontFamily: 'inter', color: '#DAD7CD', textDecoration: 'none', padding: '10px' }}>Vets</a>
      <a href='/shop' onMouseEnter={e => e.currentTarget.style.color = '#2d4431'}
  onMouseLeave={e => e.currentTarget.style.color = '#DAD7CD'}  style={{ fontFamily: 'inter', color: '#DAD7CD', textDecoration: 'none', padding: '10px' }}>Shop</a>
      <a href='/about' onMouseEnter={e => e.currentTarget.style.color = '#2d4431'}
  onMouseLeave={e => e.currentTarget.style.color = '#DAD7CD'}  style={{ fontFamily: 'inter', color: '#DAD7CD', textDecoration: 'none', padding: '10px' }}>About</a>

      <a href='/login' style={{ textDecoration: 'none', marginLeft: 'auto' }}>
        <button  onMouseEnter={e => e.currentTarget.style.backgroundColor = '#2d4431'}
  onMouseLeave={e => e.currentTarget.style.backgroundColor = '#588157'}style={{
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
        }}>Login</button>
      </a>
    </div>
  )
}

export default Navbar