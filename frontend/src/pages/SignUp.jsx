import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff, Loader } from 'lucide-react'

const IMAGES = ['/slider1.jpg', '/slider2.jpg', '/slider3.jpg']

const ROLES = [
  { value: 'user', label: 'User' },
  { value: 'veterinarian', label: 'Veterinarian' },
  { value: 'petshop', label: 'Pet Shop' },
]

const oauthErrorMessage = (code) => {
  const map = {
    google_auth_failed: 'Google sign-up failed. Please try again.',
    facebook_auth_failed: 'Facebook sign-up failed. Please try again.',
    google_not_configured: 'Google sign-up is not configured on server.',
    facebook_not_configured: 'Facebook sign-up is not configured on server.',
    account_banned: 'Your account has been banned. Contact support.',
  }
  if (!code) return null
  return map[code] || 'Social sign-up failed. If you use an ad blocker, allow Google domains and try again.'
}

// ── Styles ────────────────────────────────────────────────────────────────────

const s = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#DAD7CD',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxSizing: 'border-box',
  },
  card: (tall) => ({
    display: 'flex',
    borderRadius: '20px',
    overflow: 'hidden',
    boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
    width: '1100px',
    height: tall ? '720px' : '680px',
  }),
  slider: { position: 'relative', flex: 1, overflow: 'hidden' },
  sliderTrack: (index) => ({
    display: 'flex',
    height: '100%',
    transform: `translateX(-${index * 100}%)`,
    transition: 'transform 0.5s ease-in-out',
  }),
  sliderImg: { minWidth: '100%', height: '100%', objectFit: 'cover' },
  dots: {
    position: 'absolute',
    bottom: '12px',
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    gap: '8px',
  },
  dot: (active) => ({
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    cursor: 'pointer',
    backgroundColor: active ? '#3A5A40' : 'rgba(255,255,255,0.7)',
    transition: 'background-color 0.3s',
  }),
  formPanel: {
    flex: 1,
    backgroundColor: 'white',
    padding: '40px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    overflowY: 'auto',
    scrollbarWidth: 'none',
  },
  heading: {
    color: '#3A5A40',
    margin: '0 0 8px 0',
    fontSize: '2rem',
    display: 'flex',
    justifyContent: 'center',
  },
  subtext: { textAlign: 'center', marginTop: 0, color: '#666', fontSize: '14px' },
  link: { color: '#3A5A40', fontWeight: 'bold', textDecoration: 'none' },
  label: {
    display: 'block',
    color: '#3A5A40',
    fontWeight: 'bold',
    marginBottom: '8px',
  },
  input: (hasError) => ({
    width: '100%',
    padding: '12px 16px',
    borderRadius: '10px',
    border: `2px solid ${hasError ? 'red' : '#DAD7CD'}`,
    outline: 'none',
    fontSize: '14px',
    boxSizing: 'border-box',
  }),
  fieldError: { color: 'red', fontSize: '12px', margin: '4px 0 0 0' },
  fieldGroup: { marginBottom: '16px' },
  row: { display: 'flex', gap: '12px', marginBottom: '16px' },
  passwordWrap: { position: 'relative' },
  eyeBtn: {
    position: 'absolute',
    right: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    display: 'flex',
    alignItems: 'center',
    color: '#888',
  },
  submitBtn: (submitting) => ({
    width: '100%',
    padding: '14px',
    backgroundColor: submitting ? '#588157' : '#3A5A40',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: submitting ? 'not-allowed' : 'pointer',
    transition: 'background-color 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    opacity: submitting ? 0.8 : 1,
  }),
  divider: { display: 'flex', alignItems: 'center', margin: '16px 0' },
  dividerLine: { flex: 1, height: '1px', backgroundColor: '#588157' },
  dividerText: { padding: '0 10px', color: '#588157', fontWeight: '500' },
  socialRow: { display: 'flex', gap: '12px' },
  socialBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    flex: 1,
    padding: '11px 16px',
    borderRadius: '10px',
    border: '2px solid #DAD7CD',
    backgroundColor: 'white',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    color: '#333',
  },
  alert: (type) => ({
    fontSize: '13px',
    textAlign: 'center',
    margin: '0 0 12px 0',
    padding: '8px 12px',
    borderRadius: '8px',
    ...(type === 'success'
      ? { color: '#3A5A40', backgroundColor: '#f0fff4', border: '1px solid #b7ebc8' }
      : { color: 'red', backgroundColor: '#fff0f0', border: '1px solid #fcc' }),
  }),
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const buildPayload = (data) => {
  const fullName = `${data.firstName} ${data.lastName}`
  if (data.role === 'petshop') {
    return {
      role: 'petshop',
      name: data.shopName,
      email: data.email,
      password: data.password,
      shopName: data.shopName,
    }
  }
  return {
    role: data.role,
    name: fullName,
    email: data.email,
    password: data.password,
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

const SignUp = () => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ mode: 'onSubmit' })

  const selectedRole = watch('role')
  const [showPassword, setShowPassword] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)

  useEffect(() => {
    const interval = setInterval(
      () => setCurrentIndex((prev) => (prev + 1) % IMAGES.length),
      3000
    )
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const errorCode = params.get('error')
    if (errorCode) {
      setSubmitError(oauthErrorMessage(errorCode))
    }
  }, [])

  const onSubmit = async (data) => {
    setSubmitting(true)
    setSubmitError(null)
    setSuccessMessage(null)

    try {
      const response = await fetch('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildPayload(data)),
      })
      const result = await response.json()

      if (response.ok) {
        setSuccessMessage(result.message || 'Account created successfully!')
        setTimeout(() => (window.location.href = '/login'), 2000)
      } else {
        setSubmitError(result.message || result.error || JSON.stringify(result))
      }
    } catch {
      setSubmitError('Network error. Is the server running?')
    } finally {
      setSubmitting(false)
    }
  }

  const onError = (validationErrors) => {
    const msg = Object.entries(validationErrors)
      .map(([field, err]) => `${field}: ${err.message}`)
      .join(', ')
    setSubmitError(`Please fix: ${msg}`)
  }

  return (
    <div style={s.page}>
      <div style={s.card(selectedRole === 'petshop')}>

        {/* Image Slider */}
        <div style={s.slider}>
          <div style={s.sliderTrack(currentIndex)}>
            {IMAGES.map((src, i) => (
              <img key={i} src={src} alt={`slide-${i}`} style={s.sliderImg} />
            ))}
          </div>
          <div style={s.dots}>
            {IMAGES.map((_, i) => (
              <div key={i} onClick={() => setCurrentIndex(i)} style={s.dot(i === currentIndex)} />
            ))}
          </div>
        </div>

        {/* Sign Up Form */}
        <div style={s.formPanel}>
          <h1 style={s.heading}>Create an account</h1>
          <p style={s.subtext}>
            Already have an account?{' '}
            <a href="/login" style={s.link}>Log in</a>
          </p>

          <form onSubmit={handleSubmit(onSubmit, onError)}>

            {/* Role */}
            <div style={s.fieldGroup}>
              <label style={s.label}>Account Type</label>
              <div style={{ display: 'flex', gap: '16px' }}>
                {ROLES.map(({ value, label }) => (
                  <label key={value} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#3A5A40', fontWeight: '500', fontSize: '14px' }}>
                    <input
                      type="radio"
                      value={value}
                      {...register('role', { required: 'Please select a role' })}
                      style={{ accentColor: '#3A5A40', width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                    {label}
                  </label>
                ))}
              </div>
              {errors.role && <p style={s.fieldError}>{errors.role.message}</p>}
            </div>

            {/* Conditional name fields */}
            {selectedRole === 'petshop' ? (
              <>
                <div style={s.fieldGroup}>
                  <label style={s.label}>Shop Name</label>
                  <input
                    type="text"
                    placeholder="Enter your shop name"
                    {...register('shopName', { required: 'Shop name is required' })}
                    style={s.input(errors.shopName)}
                  />
                  {errors.shopName && <p style={s.fieldError}>{errors.shopName.message}</p>}
                </div>
              </>
            ) : selectedRole ? (
              <div style={s.row}>
                {['firstName', 'lastName'].map((field) => (
                  <div key={field} style={{ flex: 1 }}>
                    <label style={s.label}>{field === 'firstName' ? 'First' : 'Last'} Name</label>
                    <input
                      type="text"
                      placeholder={field === 'firstName' ? 'John' : 'Doe'}
                      {...register(field, { required: `${field === 'firstName' ? 'First' : 'Last'} name is required` })}
                      style={s.input(errors[field])}
                    />
                    {errors[field] && <p style={s.fieldError}>{errors[field].message}</p>}
                  </div>
                ))}
              </div>
            ) : null}

            {/* Email */}
            <div style={s.fieldGroup}>
              <label style={s.label}>Email</label>
              <input
                type="email"
                placeholder="john.doe@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: 'Invalid email address' },
                })}
                style={s.input(errors.email)}
              />
              {errors.email && <p style={s.fieldError}>{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div style={{ marginBottom: '24px' }}>
              <label style={s.label}>Password</label>
              <div style={s.passwordWrap}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 8, message: 'Password must be at least 8 characters' },
                  })}
                  style={s.input(errors.password)}
                />
                <button type="button" onClick={() => setShowPassword((p) => !p)} style={s.eyeBtn}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p style={s.fieldError}>{errors.password.message}</p>}
            </div>

            {/* Feedback */}
            {successMessage && <p style={s.alert('success')}>{successMessage}</p>}
            {submitError   && <p style={s.alert('error')}>{submitError}</p>}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || !selectedRole}
              onMouseEnter={(e) => { if (!submitting) e.currentTarget.style.backgroundColor = '#2d4431' }}
              onMouseLeave={(e) => { if (!submitting) e.currentTarget.style.backgroundColor = '#3A5A40' }}
              style={s.submitBtn(submitting)}
            >
              {submitting
                ? <><Loader size={18} style={{ animation: 'spin 1s linear infinite' }} /> Creating account...</>
                : 'Sign Up'}
            </button>

            <style>{`@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }`}</style>

            {/* Divider */}
            <div style={s.divider}>
              <div style={s.dividerLine} />
              <span style={s.dividerText}>Or Continue With</span>
              <div style={s.dividerLine} />
            </div>

            {/* Social */}
            <div style={s.socialRow}>
              <button
                type="button"
                style={s.socialBtn}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#3A5A40')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#DAD7CD')}
                onClick={() => window.location.assign('http://localhost:3000/api/auth/google')}
              >
                <img src="/Google.svg" alt="Google" /> Google
              </button>
              <button
                type="button"
                style={s.socialBtn}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#1877F2')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#DAD7CD')}
                onClick={() => window.location.assign('http://localhost:3000/api/auth/facebook')}
              >
                <img src="/Facebook2.svg" alt="Facebook" /> Facebook
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  )
}

export default SignUp