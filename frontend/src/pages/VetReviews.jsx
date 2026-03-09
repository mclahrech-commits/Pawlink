import React from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Star } from 'lucide-react'
import '@fontsource/manrope'
import '@fontsource/sail'

const MOCK_VET = {
  name: 'Dr. Mosfa',
  specialty: 'Small mammals, internal medicine & preventive wellness',
  profilePhoto: null,
  isOnline: true,
  rating: 4.9,
  totalReviews: 120,
}

const MOCK_REVIEWS = [
  { id: 1, name: 'Sara Meziane',  photo: '/dog2.jpg', date: 'March 2025',    review: 'Dr. Mosfa is incredibly caring and thorough. My cat recovered so quickly!',    rating: 5 },
  { id: 2, name: 'Yacine Bouri',  photo: '/dog3.jpg', date: 'February 2025', review: 'Very professional and knowledgeable. Explained everything clearly.',             rating: 5 },
  { id: 3, name: 'Amira Khelif',  photo: '/dog1.jpg', date: 'January 2025',  review: 'Wonderful vet, my dog loves coming here. Highly recommend.',                    rating: 4 },
  { id: 4, name: 'Karim Ouali',   photo: '/dog2.jpg', date: 'January 2025',  review: 'Very attentive and patient. Answered all my questions without rushing.',         rating: 5 },
  { id: 5, name: 'Nadia Hamdi',   photo: '/dog3.jpg', date: 'December 2024', review: 'Great experience, my Persian cat felt comfortable the whole time.',              rating: 4 },
  { id: 6, name: 'Sofiane Merabet', photo: '/dog1.jpg', date: 'December 2024', review: 'Affordable and professional. Will definitely come back.',                      rating: 4 },
]

const DEFAULT_AVATAR = '/vet-default.jpg'

const cardStyle = {
  backgroundColor: 'rgba(255,255,255,0.82)',
  backdropFilter: 'blur(8px)',
  borderRadius: '20px',
  border: '1px solid rgba(255,255,255,0.9)',
  boxShadow: '0 2px 16px rgba(58,90,64,0.07)',
}

const ratingBreakdown = [5, 4, 3, 2, 1].map(star => ({
  star,
  count: MOCK_REVIEWS.filter(r => r.rating === star).length,
}))

const VetReviews = () => {
  const { id } = useParams()
  const backTo = id ? `/vet/${id}` : '/vet/profile'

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
      `}</style>

      <div style={{ maxWidth: '1050px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Back */}
        <div style={{ animation: 'fadeUp 0.4s ease forwards', opacity: 0 }}>
          <Link to={backTo} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: '#2d3a2e', fontSize: '13px', fontWeight: '600', backgroundColor: 'rgba(255,255,255,0.7)', padding: '8px 16px', borderRadius: '100px' }}>
            <ArrowLeft size={15} /> Back to Profile
          </Link>
        </div>

        {/* Vet Info Card */}
        <div style={{ ...cardStyle, padding: '28px', display: 'flex', gap: '20px', alignItems: 'center', animation: 'fadeUp 0.4s ease forwards', animationDelay: '0.05s', opacity: 0 }}>
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', overflow: 'hidden', border: '3px solid rgba(88,129,87,0.3)' }}>
              <img src={MOCK_VET.profilePhoto || DEFAULT_AVATAR} alt={MOCK_VET.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            {MOCK_VET.isOnline && (
              <div style={{ position: 'absolute', bottom: '4px', right: '4px', width: '12px', height: '12px', backgroundColor: '#4CAF50', borderRadius: '50%', border: '2px solid white' }} />
            )}
          </div>
          <div style={{ flex: 1 }}>
            <span style={{ display: 'inline-block', backgroundColor: '#588157', color: 'white', fontSize: '10px', fontWeight: '700', padding: '2px 10px', borderRadius: '20px', letterSpacing: '1px', marginBottom: '8px' }}>VETERINARIAN</span>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.8rem', fontWeight: '400', color: '#2d3a2e', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>{MOCK_VET.name}</h2>
            <p style={{ margin: 0, fontSize: '13px', color: '#6a7a6c' }}>{MOCK_VET.specialty}</p>
          </div>
          {/* Overall rating */}
          <div style={{ textAlign: 'center', flexShrink: 0 }}>
            <p style={{ margin: '0 0 4px', fontSize: '48px', fontWeight: '700', color: '#588157', lineHeight: 1 }}>{MOCK_VET.rating}</p>
            <div style={{ display: 'flex', gap: '2px', justifyContent: 'center', marginBottom: '4px' }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} style={{ fontSize: '18px', color: i < Math.round(MOCK_VET.rating) ? '#588157' : '#ccc' }}>★</span>
              ))}
            </div>
            <p style={{ margin: 0, fontSize: '12px', color: '#8a9a8c' }}>{MOCK_VET.totalReviews} reviews</p>
          </div>
        </div>

        {/* Rating Breakdown + Reviews Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '20px', animation: 'fadeUp 0.4s ease forwards', animationDelay: '0.1s', opacity: 0 }}>

          {/* Breakdown */}
          <div style={{ ...cardStyle, padding: '24px', alignSelf: 'start' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '15px', fontWeight: '600', color: '#2d3a2e' }}>Rating Breakdown</h3>
            {ratingBreakdown.map(({ star, count }) => (
              <div key={star} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <span style={{ fontSize: '13px', color: '#2d3a2e', fontWeight: '600', width: '12px' }}>{star}</span>
                <Star size={13} color='#588157' fill='#588157' />
                <div style={{ flex: 1, height: '8px', backgroundColor: 'rgba(88,129,87,0.12)', borderRadius: '100px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${(count / MOCK_REVIEWS.length) * 100}%`, backgroundColor: '#588157', borderRadius: '100px' }} />
                </div>
                <span style={{ fontSize: '12px', color: '#8a9a8c', width: '16px', textAlign: 'right' }}>{count}</span>
              </div>
            ))}
          </div>

          {/* Reviews list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {MOCK_REVIEWS.map(r => (
              <div key={r.id} style={{ ...cardStyle, padding: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <img src={r.photo || DEFAULT_AVATAR} alt={r.name} style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(88,129,87,0.2)' }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontWeight: '700', fontSize: '14px', color: '#2d3a2e' }}>{r.name}</p>
                    <p style={{ margin: 0, fontSize: '12px', color: '#8a9a8c' }}>{r.date}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '2px' }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i} style={{ color: i < r.rating ? '#588157' : '#ddd', fontSize: '15px' }}>★</span>
                    ))}
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: '13px', color: '#4a5a4c', lineHeight: '1.7' }}>"{r.review}"</p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  )
}

export default VetReviews