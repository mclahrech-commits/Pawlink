import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Loader } from 'lucide-react'

const schema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['Vet', 'User', 'PetShop'], { required_error: 'Please select a role' }),
})

const images = ['/slider1.jpg', '/slider2.jpg', '/slider3.jpg']

const SignUp = () => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema)
  })
  const [showPassword, setShowPassword] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  // ✅ FIX 1: replaced alert() with a proper success message state
  const [successMessage, setSuccessMessage] = useState(null)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % images.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const onSubmit = async (data) => {
    setSubmitting(true)
    setSubmitError(null)
    setSuccessMessage(null)
    try {
      const response = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (response.ok) {
        // ✅ FIX 1: show inline success banner instead of alert()
        setSuccessMessage(result.message)
        setTimeout(() => {
          window.location.href = '/login'
        }, 2000) // give user 2s to read the message before redirect
      } else {
        setSubmitError(result.message)
      }
    } catch (_error) {
      // ✅ FIX 2: renamed error → _error (was flagged as unused by ESLint)
      setSubmitError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle = (hasError) => ({
    width: '100%', padding: '12px 16px', borderRadius: '10px',
    border: hasError ? '2px solid red' : '2px solid #DAD7CD',
    outline: 'none', fontSize: '14px', boxSizing: 'border-box',
  })

  const labelStyle = { display: 'block', color: '#3A5A40', fontWeight: 'bold', marginBottom: '8px' }

  const socialButtonStyle = {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '10px', flex: 1, padding: '11px 16px', borderRadius: '10px',
    border: '2px solid #DAD7CD', backgroundColor: 'white',
    fontSize: '14px', fontWeight: '600', cursor: 'pointer', color: '#333',
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#DAD7CD', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', flexDirection: 'row', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', width: '1100px', height: '620px' }}>

        {/* LEFT: Image Slider */}
        <div style={{ position: 'relative', flex: 1, overflow: 'hidden' }}>
          <div style={{ display: 'flex', height: '100%', transform: `translateX(-${currentIndex * 100}%)`, transition: 'transform 0.5s ease-in-out' }}>
            {images.map((src, i) => (
              <img key={i} src={src} alt={`slide-${i}`} style={{ minWidth: '100%', height: '100%', objectFit: 'cover' }} />
            ))}
          </div>
          <div style={{ position: 'absolute', bottom: '12px', width: '100%', display: 'flex', justifyContent: 'center', gap: '8px' }}>
            {images.map((_, i) => (
              <div key={i} onClick={() => setCurrentIndex(i)} style={{ width: '10px', height: '10px', borderRadius: '50%', cursor: 'pointer', backgroundColor: i === currentIndex ? '#3A5A40' : 'rgba(255,255,255,0.7)', transition: 'background-color 0.3s' }} />
            ))}
          </div>
        </div>

        {/* RIGHT: Sign Up Form */}
        <div style={{ flex: 1, backgroundColor: 'white', padding: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'center', overflowY: 'auto', scrollbarWidth: 'none' }}>
          <h1 style={{ color: '#3A5A40', margin: '0 0 8px 0', fontSize: '2rem', display: 'flex', justifyContent: 'center' }}>Create an account</h1>
          <p style={{ textAlign: 'center', marginTop: '0px', color: '#666', fontSize: '14px' }}>
            Already have an account?{' '}
            {/* ✅ FIX 3: href was '/Login' — fixed casing to '/login' to match router */}
            <a href='/login'
              onMouseEnter={e => { e.currentTarget.style.color = '#2d4431'; e.currentTarget.style.textDecoration = 'underline' }}
              onMouseLeave={e => { e.currentTarget.style.color = '#3A5A40'; e.currentTarget.style.textDecoration = 'none' }}
              style={{ color: '#3A5A40', fontWeight: 'bold', textDecoration: 'none' }}>Log in</a>
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>First Name</label>
                <input type='text' placeholder='John' {...register('firstName')} style={inputStyle(errors.firstName)} />
                {errors.firstName && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0 0' }}>{errors.firstName.message}</p>}
              </div>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>Last Name</label>
                <input type='text' placeholder='Doe' {...register('lastName')} style={inputStyle(errors.lastName)} />
                {errors.lastName && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0 0' }}>{errors.lastName.message}</p>}
              </div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Email</label>
              <input type='email' placeholder='john.doe@example.com' {...register('email')} style={inputStyle(errors.email)} />
              {errors.email && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0 0' }}>{errors.email.message}</p>}
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? 'text' : 'password'} placeholder='Enter your password' {...register('password')} style={inputStyle(errors.password)} />
                <button type='button' onClick={() => setShowPassword(prev => !prev)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', color: '#888' }}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0 0' }}>{errors.password.message}</p>}
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={labelStyle}>Role</label>
              <div style={{ display: 'flex', gap: '24px' }}>
                {['Vet', 'User', 'PetShop'].map((role) => (
                  <label key={role} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#3A5A40', fontWeight: '500', fontSize: '14px' }}>
                    <input type='radio' value={role} {...register('role')} style={{ accentColor: '#3A5A40', width: '16px', height: '16px', cursor: 'pointer' }} />
                    {role === 'PetShop' ? 'Pet Shop' : role}
                  </label>
                ))}
              </div>
              {errors.role && <p style={{ color: 'red', fontSize: '12px', margin: '4px 0 0 0' }}>{errors.role.message}</p>}
            </div>

            {/* ✅ FIX 1: success banner (green) replaces the old alert() */}
            {successMessage && (
              <p style={{ color: '#3A5A40', fontSize: '13px', textAlign: 'center', margin: '0 0 12px 0', backgroundColor: '#f0fff4', padding: '8px 12px', borderRadius: '8px', border: '1px solid #b7ebc8' }}>
                {successMessage}
              </p>
            )}

            {/* API error banner */}
            {submitError && (
              <p style={{ color: 'red', fontSize: '13px', textAlign: 'center', margin: '0 0 12px 0', backgroundColor: '#fff0f0', padding: '8px 12px', borderRadius: '8px', border: '1px solid #fcc' }}>
                {submitError}
              </p>
            )}

            <button type='submit' disabled={submitting}
              onMouseEnter={e => !submitting && (e.currentTarget.style.backgroundColor = '#2d4431')}
              onMouseLeave={e => !submitting && (e.currentTarget.style.backgroundColor = '#3A5A40')}
              style={{ width: '100%', padding: '14px', backgroundColor: submitting ? '#588157' : '#3A5A40', color: 'white', border: 'none', borderRadius: '10px', fontSize: '16px', fontWeight: 'bold', cursor: submitting ? 'not-allowed' : 'pointer', transition: 'background-color 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: submitting ? 0.8 : 1 }}>
              {submitting ? <><Loader size={18} style={{ animation: 'spin 1s linear infinite' }} /> Creating account...</> : 'Sign Up'}
            </button>

            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

            <div style={{ display: 'flex', alignItems: 'center', margin: '16px 0' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#588157' }} />
              <span style={{ padding: '0 10px', color: '#588157', fontWeight: '500' }}>Or Continue With</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#588157' }} />
            </div>

            <div style={{ display: 'flex', gap: '12px' }}>
              <button type='button' style={socialButtonStyle}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#3A5A40'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#DAD7CD'}
                onClick={() => window.location.href = 'http://localhost:3000/api/auth/google'}>
                <img src='/Google.svg' alt='Google' /> Google
              </button>
              <button type='button' style={socialButtonStyle}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#1877F2'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#DAD7CD'}
                onClick={() => window.location.href = 'http://localhost:3000/api/auth/facebook'}>
                <img src='/Facebook2.svg' alt='Facebook' /> Facebook
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default SignUp
