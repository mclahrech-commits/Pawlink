import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, ShieldCheck, AlertCircle } from 'lucide-react'
import { useUser } from "../components/UserContext"; 
import '@fontsource/manrope'
import '@fontsource/sail'

const AdminLogin = () => {
  const navigate = useNavigate()
   const { setUser } = useUser()  
  const [showPass, setShowPass] = useState(false)
  const [serverError, setServerError] = useState('')
  const [mounted, setMounted] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { username: '', password: '' } })

  useEffect(() => {
    const token = localStorage.getItem('token')
    const savedUser = JSON.parse(localStorage.getItem('user') || '{}')
    if (token && savedUser.role === 'admin') navigate('/admin')
    setTimeout(() => setMounted(true), 50)
  }, [])

  const onSubmit = async (data) => {
    setServerError('')
    
    try {
      const res = await fetch('http://localhost:3000/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.username, password: data.password }),
      })
      const result = await res.json()
      
      if (!res.ok) { 
        setServerError(result.message || 'Invalid email or password.')
        return 
      }
      
      localStorage.setItem('token', result.token)
      if (result.user) {
        localStorage.setItem('user', JSON.stringify(result.user))
        setUser(result.user)
      }
     
      navigate('/admin')
    } catch (err) {
      setServerError('Network error. Please try again.')
    }
  }

  const inputBase = {
    width: '100%', padding: '13px 16px', borderRadius: '14px',
    border: '1px solid rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.05)',
    color: 'white', fontSize: '14px',
    fontFamily: 'Manrope, sans-serif',
    outline: 'none', transition: 'border-color 0.2s, background-color 0.2s',
  }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f1a10', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Manrope, sans-serif', position: 'relative', overflow: 'hidden' }}>
      <style>{`
        @keyframes pulse { 0%,100%{opacity:.15;transform:scale(1)} 50%{opacity:.25;transform:scale(1.05)} }
        @keyframes spin  { to { transform: rotate(360deg); } }
        .admin-input:focus { border-color: #588157 !important; background-color: rgba(88,129,87,0.08) !important; }
        .submit-btn:hover:not(:disabled) { background-color: #3A5A40 !important; transform: translateY(-1px); box-shadow: 0 8px 24px rgba(88,129,87,0.35) !important; }
        .submit-btn { transition: all 0.2s; }
        * { box-sizing: border-box; }
      `}</style>

      {/* Background */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(88,129,87,0.25) 0%, transparent 70%)', animation: 'pulse 6s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '-15%', right: '-10%', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(58,90,64,0.2) 0%, transparent 70%)', animation: 'pulse 8s ease-in-out infinite reverse' }} />
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(88,129,87,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(88,129,87,0.04) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      </div>

      {/* Card */}
      <div style={{ width: '100%', maxWidth: '420px', margin: '0 20px', opacity: mounted ? 1 : 0, transform: mounted ? 'translateY(0)' : 'translateY(24px)', transition: 'opacity 0.5s ease, transform 0.5s ease' }}>

        {/* Header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '32px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '20px', background: 'linear-gradient(135deg, #3A5A40, #588157)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 32px rgba(88,129,87,0.4)', marginBottom: '20px' }}>
            <ShieldCheck size={30} color='white' />
          </div>
          <h1 style={{ margin: '0 0 6px', fontSize: '2rem', fontWeight: '400', color: 'white', fontFamily: 'Sail, serif', fontStyle: 'italic', textAlign: 'center' }}>Admin Portal</h1>
          <p style={{ margin: 0, fontSize: '13px', color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>Restricted access · Pawlink administration</p>
        </div>

        {/* Form */}
        <div style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '24px', padding: '32px', backdropFilter: 'blur(20px)' }}>

          {/* Server error */}
          {serverError && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 14px', borderRadius: '12px', backgroundColor: 'rgba(192,57,43,0.1)', border: '1px solid rgba(192,57,43,0.25)', marginBottom: '20px' }}>
              <AlertCircle size={14} color='#e74c3c' />
              <p style={{ margin: 0, fontSize: '13px', color: '#e74c3c', fontWeight: '600' }}>{serverError}</p>
            </div>
          )}

          {/* Username field */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.4)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' }}>
              Username
            </label>
            <input
              className='admin-input'
              placeholder='Enter admin username'
              autoComplete='username'
              style={{ ...inputBase, borderColor: errors.username ? 'rgba(231,76,60,0.5)' : 'rgba(255,255,255,0.1)' }}
              {...register('username', {
                required: 'Username is required',
                minLength: { value: 3, message: 'At least 3 characters' },
              })}
            />
            {errors.username && (
              <p style={{ margin: '6px 0 0 4px', fontSize: '11px', color: '#e74c3c', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <AlertCircle size={10} /> {errors.username.message}
              </p>
            )}
          </div>

          {/* Password field */}
          <div style={{ marginBottom: '28px' }}>
            <label style={{ display: 'block', fontSize: '11px', fontWeight: '700', color: 'rgba(255,255,255,0.4)', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                className='admin-input'
                type={showPass ? 'text' : 'password'}
                placeholder='Enter admin password'
                autoComplete='current-password'
                style={{ ...inputBase, paddingRight: '44px', borderColor: errors.password ? 'rgba(231,76,60,0.5)' : 'rgba(255,255,255,0.1)' }}
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 6, message: 'At least 6 characters' },
                })}
              />
              <button type='button' onClick={() => setShowPass(p => !p)}
                style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: '2px', display: 'flex', color: 'rgba(255,255,255,0.35)' }}>
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <p style={{ margin: '6px 0 0 4px', fontSize: '11px', color: '#e74c3c', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <AlertCircle size={10} /> {errors.password.message}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            className='submit-btn'
            onClick={handleSubmit(onSubmit)}
            disabled={isSubmitting}
            style={{ width: '100%', padding: '14px', borderRadius: '14px', border: 'none', cursor: isSubmitting ? 'not-allowed' : 'pointer', background: 'linear-gradient(135deg, #588157, #3A5A40)', color: 'white', fontSize: '14px', fontWeight: '700', fontFamily: 'Manrope, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxShadow: '0 4px 16px rgba(88,129,87,0.25)', opacity: isSubmitting ? 0.7 : 1 }}>
            {isSubmitting ? (
              <>
                <div style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
                Authenticating...
              </>
            ) : (
              <><ShieldCheck size={15} /> Sign in to Dashboard</>
            )}
          </button>
        </div>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '11px', color: 'rgba(255,255,255,0.2)' }}>
          This page is not publicly linked. Unauthorized access is prohibited.
        </p>
      </div>
    </div>
  )
}

export default AdminLogin