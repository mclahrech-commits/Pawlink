import React from 'react'
import '@fontsource/inter'
import '@fontsource/sail'
const Footer = () => {
  return (
    <div style={{ backgroundColor: '#3A5A40', padding: '40px 60px', fontFamily: 'inter' }}>
      
      {/* Top Section */}
      <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        
        {/* Left - Logo + Email + Tagline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '250px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img src='/logo.png' alt='logo' style={{ width: '30px', height: '30px', borderRadius: '50%' }} />
            <span style={{ color: 'white', fontSize: '20px', fontWeight: 'bold', fontFamily:'inter', }}>Pawlink</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type='email'
              placeholder='Enter your email'
              style={{
                padding: '10px 14px',
                borderRadius: '20px',
                border: '2px solid white',
                outline: 'none',
                fontSize: '13px',
                fontFamily:'inter',
                width: '300px',
              }}
            />
            <img src='/mail.png' style={{
              backgroundColor: '#588157',
              border: 'none',
              borderRadius: '50%',
              width: '36px',
              height: '36px',
              color: 'white',
              cursor: 'pointer',
              fontSize: '16px',
            }}></img>
          </div>
          <p style={{ color: '#DAD7CD', fontSize: '30px', fontStyle: 'italic', margin: 0,fontFamily:'sail', }}>
            Connecting hearts, one paw at a time
          </p>
        </div>

        {/* Right - Links */}
        <div style={{ display: 'flex', flexDirection: 'row', gap: '60px' }}>
          
          <div>
            <p style={{ color: 'white', fontWeight: 'bold', margin: '0 0 12px 0',fontFamily:'inter', }}>Adopt</p>
            <a href='#' style={{ display: 'block', color: '#DAD7CD', textDecoration: 'none', marginBottom: '8px', fontSize: '14px' ,fontFamily:'inter',}}>Available Pets</a>
            <a href='#' style={{ display: 'block', color: '#DAD7CD', textDecoration: 'none', marginBottom: '8px', fontSize: '14px',fontFamily:'inter', }}>Adoption Process</a>
            <a href='#' style={{ display: 'block', color: '#DAD7CD', textDecoration: 'none', fontSize: '14px',fontFamily:'inter' }}>Success Stories</a>
          </div>

          <div>
            <p style={{ color: 'white', fontWeight: 'bold', margin: '0 0 12px 0' , fontFamily:'inter',}}>Shop</p>
            <a href='#' style={{ display: 'block', color: '#DAD7CD', textDecoration: 'none', marginBottom: '8px', fontSize: '14px' , fontFamily:'inter',}}>Food & Treats</a>
            <a href='#' style={{ display: 'block', color: '#DAD7CD', textDecoration: 'none', marginBottom: '8px', fontSize: '14px' , fontFamily:'inter',}}>Toys & Accessories</a>
            <a href='#' style={{ display: 'block', color: '#DAD7CD', textDecoration: 'none', fontSize: '14px' , fontFamily:'inter',}}>Health & Wellness</a>
          </div>

          <div>
            <p style={{ color: 'white', fontWeight: 'bold', margin: '0 0 12px 0', fontFamily:'inter', }}>Resources</p>
            <a href='#' style={{ display: 'block', color: '#DAD7CD', textDecoration: 'none', marginBottom: '8px', fontSize: '14px',fontFamily:'inter', }}>Pet Care Guide</a>
            <a href='#' style={{ display: 'block', color: '#DAD7CD', textDecoration: 'none', marginBottom: '8px', fontSize: '14px', fontFamily:'inter', }}>Training Tips</a>
            <a href='#' style={{ display: 'block', color: '#DAD7CD', textDecoration: 'none', fontSize: '14px' , fontFamily:'inter',}}>Health Articles</a>
          </div>

          <div>
            <p style={{ color: 'white', fontWeight: 'bold', margin: '0 0 12px 0' , fontFamily:'inter',}}>Company</p>
            <a href='#' style={{ display: 'block', color: '#DAD7CD', textDecoration: 'none', marginBottom: '8px', fontSize: '14px' ,fontFamily:'inter', }}>About Us</a>
            <a href='#' style={{ display: 'block', color: '#DAD7CD', textDecoration: 'none', marginBottom: '8px', fontSize: '14px' , fontFamily:'inter',}}>Contact</a>
            <a href='#' style={{ display: 'block', color: '#DAD7CD', textDecoration: 'none', fontSize: '14px', fontFamily:'inter', }}>Careers</a>
          </div>

        </div>
      </div>

      {/* Divider */}
      <hr style={{ border: 'none', borderTop: '1px solid #588157', margin: '30px 0' }} />

      {/* Bottom Section */}
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
  <p style={{ color: '#DAD7CD', fontSize: '13px', margin: 0, fontFamily: 'inter' }}>© 2025 Pawlink. All rights reserved.</p>
  
  <div style={{ display: 'flex', flexDirection: 'row', gap: '10px' }}>
    <a href='https://www.instagram.com/pawlink769/' target='_blank' rel='noreferrer'>
      <img src='/instagram.png' style={{ border: '1px solid white', borderRadius: '15px', padding: '10px' }} />
    </a>
    <a href='https://www.facebook.com/profile.php?id=61588447770248' target='_blank' rel='noreferrer'>
      <img src='/facebook.png' style={{ border: '1px solid white', borderRadius: '15px', padding: '10px' }} />
    </a>
    <a href='https://x.com/OfficialPawLink' target='_blank' rel='noreferrer'>
      <img src='/x.png' style={{ border: '1px solid white', borderRadius: '15px', padding: '10px' }} />
    </a>
    <a href='https://github.com/mchaibi-tech/SMNPA-SBA' target='_blank' rel='noreferrer'>
      <img src='/github.png' style={{ border: '1px solid white', borderRadius: '15px', padding: '10px' }} />
    </a>
  </div>

  <p style={{ color: '#DAD7CD', fontSize: '13px', margin: 0, fontFamily: 'inter' }}>Powered by Paw Team</p>
</div>

    </div>
  )
}

export default Footer