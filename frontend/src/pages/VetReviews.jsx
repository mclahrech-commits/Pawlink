import React, { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Star } from 'lucide-react'
import '@fontsource/manrope'
import '@fontsource/sail'

//!!!!!!! RAFIK I WILL FUCK AROUND HERE FOR A LITTLE BIT TO FIX SOME BS
//!!!!!! FIX IT LATER IF YOU FEEL LIKE IT IS WRING OR NOR CLEAN WORK
// SA3F SA7BK 🤣🤣🤣

const DEFAULT_AVATAR = '/vet-default.jpg'

const cardStyle = {
  backgroundColor: 'rgba(255,255,255,0.82)',
  backdropFilter: 'blur(8px)',
  borderRadius: '20px',
  border: '1px solid rgba(255,255,255,0.9)',
  boxShadow: '0 2px 16px rgba(58,90,64,0.07)',
}

const VetReviews = () => {
  const { id } = useParams()
  const backTo = id ? `/vet/${id}` : '/vet/profile'

  // ── State — replaces MOCK_VET and MOCK_REVIEWS ──
  const [vet, setVet]         = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      if (!id) { setLoading(false); return }
      try {
        // Fetch vet info from backend
        const vetRes = await fetch(`http://localhost:3000/api/veterinarians/${id}`) 
        //********************************************** */
          // FROM NOW ON PLEASE CHECK WHAT ROUTES WE HAVE IN THE BACKEND FOLDER 
          // SO I DONT NEED TO CREAT NEW STUFF I DONT KNOW ABOUT THEM
          // AND IF YOU NEEDED TO ADD ANYTHING JUST TELL ME SO I ADD IT TO THE TO-DO 
        // **********************************************************************/
        const vetData = await vetRes.json()
        if (vetData.success) setVet(vetData.data)

        // TODO: fetch real reviews when review system is connected
        // GET /api/veterinarians/:id/reviews
        setReviews([]) // empty until reviews backend is connected
      } catch (err) {
        console.error('Failed to load vet reviews:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  // ── Calculate breakdown from real reviews ──
  const ratingBreakdown = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }))

  // ── Calculate average rating from real reviews ──
  const avgRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#588157', fontFamily: 'Manrope, sans-serif' }}>Loading...</p>
    </div>
  )

  if (!vet) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#588157', fontFamily: 'Manrope, sans-serif' }}>Vet not found.</p>
    </div>
  )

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
              {/* ── Use real vet image ── */}
              <img src={vet.image || vet.profilePhoto || DEFAULT_AVATAR} alt={vet.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            {vet.isOnline && (
              <div style={{ position: 'absolute', bottom: '4px', right: '4px', width: '12px', height: '12px', backgroundColor: '#4CAF50', borderRadius: '50%', border: '2px solid white' }} />
            )}
          </div>
          <div style={{ flex: 1 }}>
            <span style={{ display: 'inline-block', backgroundColor: '#588157', color: 'white', fontSize: '10px', fontWeight: '700', padding: '2px 10px', borderRadius: '20px', letterSpacing: '1px', marginBottom: '8px' }}>VETERINARIAN</span>
            {/* ── Use real vet name ── */}
            <h2 style={{ margin: '0 0 4px', fontSize: '1.8rem', fontWeight: '400', color: '#2d3a2e', fontFamily: 'Sail, serif', fontStyle: 'italic' }}>{vet.name}</h2>
            {/* ── Use real vet specialty ── */}
            <p style={{ margin: 0, fontSize: '13px', color: '#6a7a6c' }}>{vet.specialty || vet.bio || 'Veterinarian'}</p>
          </div>
          {/* Overall rating — from real reviews or vet model */}
          <div style={{ textAlign: 'center', flexShrink: 0 }}>
            <p style={{ margin: '0 0 4px', fontSize: '48px', fontWeight: '700', color: '#588157', lineHeight: 1 }}>
              {avgRating || vet.rating || 'N/A'}
            </p>
            <div style={{ display: 'flex', gap: '2px', justifyContent: 'center', marginBottom: '4px' }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <span key={i} style={{ fontSize: '18px', color: i < Math.round(avgRating || vet.rating || 0) ? '#588157' : '#ccc' }}>★</span>
              ))}
            </div>
            <p style={{ margin: 0, fontSize: '12px', color: '#8a9a8c' }}>
              {reviews.length || vet.totalReviews || 0} reviews
            </p>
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
                  <div style={{ height: '100%', width: `${reviews.length > 0 ? (count / reviews.length) * 100 : 0}%`, backgroundColor: '#588157', borderRadius: '100px' }} />
                </div>
                <span style={{ fontSize: '12px', color: '#8a9a8c', width: '16px', textAlign: 'right' }}>{count}</span>
              </div>
            ))}
          </div>

          {/* Reviews list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {reviews.length === 0 ? (
              <div style={{ ...cardStyle, padding: '40px', textAlign: 'center' }}>
                <p style={{ margin: 0, color: '#888', fontSize: '14px' }}>No reviews yet.</p>
              </div>
            ) : (
              reviews.map(r => (
                <div key={r._id || r.id} style={{ ...cardStyle, padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                    {/* ── reviewer image from populated author field ── */}
                    <img src={r.author?.image || r.photo || DEFAULT_AVATAR} alt={r.author?.name || r.name} style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(88,129,87,0.2)' }} />
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontWeight: '700', fontSize: '14px', color: '#2d3a2e' }}>{r.author?.name || r.name}</p>
                      {/* ── format real createdAt date ── */}
                      <p style={{ margin: 0, fontSize: '12px', color: '#8a9a8c' }}>
                        {r.createdAt
                          ? new Date(r.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
                          : r.date}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '2px' }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} style={{ color: i < r.rating ? '#588157' : '#ddd', fontSize: '15px' }}>★</span>
                      ))}
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: '13px', color: '#4a5a4c', lineHeight: '1.7' }}>"{r.comment || r.review}"</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default VetReviews