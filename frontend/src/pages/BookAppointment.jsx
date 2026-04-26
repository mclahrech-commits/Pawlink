import React, { useState, useRef, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Calendar, Camera, ChevronRight, Clock, AlertCircle, Check } from 'lucide-react'
import '@fontsource/manrope'
import '@fontsource/sail'
import CustomDropdown from "../components/CustomDropdown";

const BookAppointment = () => {
  const { vetId } = useParams()
  const navigate = useNavigate()
  const fileInputRef = useRef()

  // Get user from localStorage for phone auto-fill
  const [user, setUser] = useState(null)

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      try {
        const parsed = JSON.parse(userStr)
        setUser(parsed)
      } catch {
        setUser(null)
      }
    }
  }, [])

  const [form, setForm] = useState({
    species: 'dog',
    age: '',
    reason: '',
    urgency: 'regular',
    date: null,
    photo: null,
    phone: ''
  })

  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(null)

  // Auto-fill phone when user loads
  useEffect(() => {
    if (user?.phone) {
      setForm(prev => ({ ...prev, phone: user.phone }))
    }
  }, [user])

  const generateCalendar = () => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstDay = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()

    const days = []
    for (let i = 0; i < firstDay; i++) {
      days.push(null)
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i)
    }
    return days
  }

  const formatMonth = (date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  }

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
    setSelectedDate(null)
  }

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
    setSelectedDate(null)
  }

  const handleDateClick = (day) => {
    if (!day) return
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
    if (date < new Date().setHours(0,0,0,0)) return
    setSelectedDate(date)
    setForm(prev => ({ ...prev, date }))
  }

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setForm(prev => ({ ...prev, photo: e.target.result }))
      }
      reader.readAsDataURL(file)
    }
  }

  const validatePhone = (phone) => {
    const cleaned = phone.replace(/\D/g, '')
    return cleaned.length === 10
  }

  const handlePhoneChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10)
    setForm(prev => ({ ...prev, phone: value }))
  }

  const handleSubmit = async () => {
    if (!selectedDate || !form.reason || !form.phone) {
      setError('Please select a date, describe your reason, and provide a phone number.')
      return
    }

    if (!validatePhone(form.phone)) {
      setError('Phone number must be exactly 10 digits.')
      return
    }

    if (!user?._id) {
      setError('You must be logged in to book an appointment.')
      return
    }

    setLoading(true)
    setError(null)
    const token = localStorage.getItem('token')

    try {
      const payload = {
        type: form.urgency === 'emergency' ? 'emergency' : 'regular',
        date: selectedDate.toISOString(),
        duration: 30,
        reason: form.reason,
        phone: form.phone,
        notes: `Species: ${form.species}, Age: ${form.age || 'Unknown'}. Reason: ${form.reason}. Phone: ${form.phone}`,
        animal: {
          name: form.species.charAt(0).toUpperCase() + form.species.slice(1),
          species: form.species,
          age: form.age || 'Unknown',
          image: form.photo || null,
        },
      }

      const res = await fetch(`http://localhost:3000/api/veterinarians/${vetId}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (!res.ok) {
        console.error('Booking failed:', JSON.stringify(data, null, 2))
        setError(data.message || data.error || JSON.stringify(data))
        setLoading(false)
        return
      }

      setSuccess(true)
    } catch (err) {
      console.error('Booking error:', err)
      setError('Booking failed. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }
    if (success) {
    return (
      <div style={{
        marginTop: '-70px',
        minHeight: '100vh',
        backgroundImage: 'url(/background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        position: 'relative',
        boxSizing: 'border-box'
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(245, 242, 236, 0.7)',
          backdropFilter: 'blur(5px)'
        }} />

        <div style={{
          position: 'relative',
          backgroundColor: 'white',
          padding: '48px',
          borderRadius: '24px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.1)',
          textAlign: 'center',
          maxWidth: '400px',
          width: '90%',
          boxSizing: 'border-box',
          animation: 'fadeUp 0.6s ease'
        }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: '#D4EDDA',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
            animation: 'scaleIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)'
          }}>
            <Check size={32} color='#3A5A40' />
          </div>

          <h2 style={{
            fontFamily: "'Sail', serif",
            fontSize: '2rem',
            color: '#2d3a2e',
            margin: '0 0 12px',
            fontStyle: 'italic',
            animation: 'slideUp 0.5s ease 0.2s both'
          }}>
            Booking Confirmed!
          </h2>

          <p style={{
            color: '#666',
            margin: '0 0 24px',
            fontSize: '14px',
            lineHeight: 1.6,
            animation: 'slideUp 0.5s ease 0.3s both'
          }}>
            Your appointment has been scheduled. Check your email for confirmation details.
          </p>

          <button 
            onClick={() => navigate('/vets')}
            style={{
              backgroundColor: '#3A5A40',
              color: 'white',
              border: 'none',
              borderRadius: '100px',
              padding: '14px 32px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
              transition: 'all 0.2s',
              animation: 'slideUp 0.5s ease 0.4s both',
              transform: 'translateY(0)',
              boxShadow: '0 4px 16px rgba(58,90,64,0.3)'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#2d4431';
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 8px 24px rgba(58,90,64,0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#3A5A40';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 16px rgba(58,90,64,0.3)';
            }}
          >
            Back to Vets
          </button>
        </div>

        <style>{`\n          @keyframes fadeUp {\n            from { opacity: 0; transform: translateY(20px); }\n            to { opacity: 1; transform: translateY(0); }\n          }\n          @keyframes scaleIn {\n            0% { transform: scale(0); opacity: 0; }\n            50% { transform: scale(1.1); }\n            100% { transform: scale(1); opacity: 1; }\n          }\n          @keyframes slideUp {\n            from { opacity: 0; transform: translateY(20px); }\n            to { opacity: 1; transform: translateY(0); }\n          }\n        `}</style>
      </div>
    )
  }

  const calendarDays = generateCalendar()
  const weekDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

  return (
    <div className="booking-page" style={{marginTop:"-70px"}}>
      <style>{`\n        .booking-page {\n          margin-top: -70px;\n          min-height: 100vh;\n          background-image: url(/background.png);\n          background-size: cover;\n          background-position: center;\n          background-attachment: fixed;\n          padding: 40px clamp(16px, 4vw, 20px);\n          font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;\n          position: relative;\n          box-sizing: border-box;\n        }\n        \n        .booking-page.success {\n          display: flex;\n          align-items: center;\n          justify-content: center;\n        }\n        \n        .booking-overlay {\n          position: absolute;\n          inset: 0;\n          background-color: rgba(245, 242, 236, 0.7);\n          backdrop-filter: blur(5px);\n        }\n        \n        .booking-container {\n          position: relative;\n          max-width: 1000px;\n          margin: 0 auto;\n        }\n        \n        .back-button {\n          display: flex;\n          align-items: center;\n          gap: 8px;\n          background: none;\n          border: none;\n          color: #666;\n          font-size: 14px;\n          cursor: pointer;\n          margin-bottom: 32px;\n          font-family: inherit;\n          font-weight: 600;\n          padding: 8px 0;\n          transition: color 0.2s;\n        }\n        \n        .back-button:hover {\n          color: #3A5A40;\n        }\n        \n        .booking-grid {\n          display: grid;\n          grid-template-columns: 1fr 1fr;\n          gap: 48px;\n          align-items: start;\n        }\n        \n        .page-title {\n          font-family: 'Sail', serif;\n          font-size: clamp(2rem, 5vw, 2.5rem);\n          color: #2d3a2e;\n          margin: 0 0 8px;\n          font-style: italic;\n        }\n        \n        .page-subtitle {\n          color: #888;\n          margin: 0 0 32px;\n          font-size: 14px;\n        }\n        \n        .section-title {\n          font-family: 'Sail', serif;\n          font-size: 1.2rem;\n          color: #2d3a2e;\n          margin: 0 0 16px;\n          font-style: italic;\n        }\n        \n        .form-row {\n          display: grid;\n          grid-template-columns: 1fr 1fr;\n          gap: 16px;\n          margin-bottom: 16px;\n        }\n        \n        .form-group {\n          margin-bottom: 16px;\n        }\n        \n        .field-label {\n          display: block;\n          font-size: 11px;\n          font-weight: 700;\n          color: #888;\n          margin-bottom: 6px;\n          text-transform: uppercase;\n          letter-spacing: 0.6px;\n        }\n        \n        .form-select,\n        .form-input,\n        .form-textarea {\n          width: 100%;\n          padding: 12px 16px;\n          border-radius: 12px;\n          border: 1.5px solid #E0DDD6;\n          background-color: white;\n          font-size: 13px;\n          font-family: inherit;\n          color: #2d3a2e;\n          box-sizing: border-box;\n          outline: none;\n          transition: border-color 0.2s;\n        }\n        \n        .form-select:focus,\n        .form-input:focus,\n        .form-textarea:focus {\n          border-color: #3A5A40;\n        }\n        \n        .form-select {\n          cursor: pointer;\n          appearance: none;\n          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");\n          background-repeat: no-repeat;\n          background-position: right 12px center;\n          padding-right: 36px;\n        }\n        \n        .form-textarea {\n          resize: none;\n          line-height: 1.5;\n          min-height: 100px;\n        }\n        \n        .urgency-buttons {\n          display: flex;\n          gap: 12px;\n        }\n        \n        .urgency-btn {\n          flex: 1;\n          padding: 12px;\n          border-radius: 100px;\n          border: none;\n          font-size: 13px;\n          font-weight: 700;\n          cursor: pointer;\n          font-family: inherit;\n          transition: all 0.2s;\n          display: flex;\n          align-items: center;\n          justify-content: center;\n          gap: 6px;\n        }\n        \n        .urgency-btn.regular {\n          background-color: #E0DDD6;\n          color: #666;\n        }\n        \n        .urgency-btn.regular.active {\n          background-color: #3A5A40;\n          color: white;\n        }\n        \n        .urgency-btn.emergency {\n          background-color: #E0DDD6;\n          color: #666;\n        }\n        \n        .urgency-btn.emergency.active {\n          background-color: #c0392b;\n          color: white;\n        }\n        \n        /* Calendar */\n        .calendar-card {\n          background-color: white;\n          border-radius: 20px;\n          padding: 24px;\n          box-shadow: 0 4px 20px rgba(0,0,0,0.08);\n          margin-bottom: 24px;\n        }\n        \n        .calendar-header {\n          display: flex;\n          justify-content: space-between;\n          align-items: center;\n          margin-bottom: 20px;\n        }\n        \n        .calendar-nav {\n          background: none;\n          border: none;\n          cursor: pointer;\n          padding: 8px;\n          color: #666;\n          display: flex;\n          align-items: center;\n          justify-content: center;\n          border-radius: 50%;\n          transition: background-color 0.2s;\n        }\n        \n        .calendar-nav:hover {\n          background-color: #F5F2EC;\n        }\n        \n        .calendar-month {\n          font-size: 14px;\n          font-weight: 700;\n          color: #2d3a2e;\n        }\n        \n        .weekdays-grid {\n          display: grid;\n          grid-template-columns: repeat(7, 1fr);\n          gap: 8px;\n          margin-bottom: 8px;\n        }\n        \n        .weekday-label {\n          text-align: center;\n          font-size: 10px;\n          font-weight: 700;\n          color: #aaa;\n          padding: 8px 0;\n        }\n        \n        .days-grid {\n          display: grid;\n          grid-template-columns: repeat(7, 1fr);\n          gap: 8px;\n        }\n        \n        .day-btn {\n          aspect-ratio: 1;\n          border-radius: 50%;\n          border: none;\n          background-color: transparent;\n          color: #2d3a2e;\n          font-size: 13px;\n          font-weight: 500;\n          cursor: pointer;\n          font-family: inherit;\n          transition: all 0.2s;\n          display: flex;\n          align-items: center;\n          justify-content: center;\n          min-height: 36px;\n        }\n        \n        .day-btn:hover:not(:disabled) {\n          background-color: #F5F2EC;\n        }\n        \n        .day-btn.selected {\n          background-color: #3A5A40;\n          color: white;\n          font-weight: 700;\n        }\n        \n        .day-btn:disabled {\n          color: #ccc;\n          cursor: not-allowed;\n          opacity: 0.4;\n        }\n        \n        .day-btn.empty {\n          pointer-events: none;\n        }\n        \n        /* Photo Upload */\n        .photo-card {\n          background-color: white;\n          border-radius: 20px;\n          padding: 24px;\n          box-shadow: 0 4px 20px rgba(0,0,0,0.08);\n          margin-bottom: 24px;\n        }\n        \n        .upload-area {\n          border: 2px dashed #E0DDD6;\n          border-radius: 12px;\n          padding: 32px;\n          text-align: center;\n          cursor: pointer;\n          transition: all 0.2s;\n          background-color: white;\n        }\n        \n        .upload-area:hover {\n          border-color: #3A5A40;\n          background-color: #FAFAF8;\n        }\n        \n        .upload-area.has-photo {\n          border-style: solid;\n          border-color: #3A5A40;\n          background-color: #F5F2EC;\n          padding: 16px;\n        }\n        \n        .upload-preview {\n          width: 100%;\n          max-height: 150px;\n          object-fit: cover;\n          border-radius: 8px;\n        }\n        \n        .upload-icon {\n          margin-bottom: 8px;\n        }\n        \n        .upload-text {\n          margin: 0 0 4px;\n          font-size: 13px;\n          color: #666;\n          font-weight: 600;\n        }\n        \n        .upload-hint {\n          margin: 0;\n          font-size: 11px;\n          color: #aaa;\n        }\n        \n        /* Submit */\n        .submit-btn {\n          width: 100%;\n          padding: 16px;\n          border-radius: 100px;\n          border: none;\n          font-size: 15px;\n          font-weight: 700;\n          cursor: pointer;\n          font-family: inherit;\n          display: flex;\n          align-items: center;\n          justify-content: center;\n          gap: 8px;\n          transition: all 0.2s;\n        }\n        \n        .submit-btn:disabled {\n          background-color: #E0DDD6;\n          color: #888;\n          cursor: not-allowed;\n        }\n        \n        .submit-btn:not(:disabled) {\n          background-color: #3A5A40;\n          color: white;\n          box-shadow: 0 4px 20px rgba(58,90,64,0.3);\n        }\n        \n        .submit-btn:not(:disabled):hover {\n          background-color: #2d4431;\n          transform: translateY(-1px);\n        }\n        \n        .submit-note {\n          text-align: center;\n          margin-top: 16px;\n          font-size: 12px;\n          color: #aaa;\n        }\n        \n        .phone-hint {\n          font-size: 11px;\n          color: #aaa;\n          margin-top: 4px;\n        }\n        \n        .phone-error {\n          font-size: 11px;\n          color: #c0392b;\n          margin-top: 4px;\n        }\n        \n        /* Success Card */\n        .success-card {\n          position: relative;\n          background-color: white;\n          padding: 48px;\n          border-radius: 24px;\n          box-shadow: 0 20px 60px rgba(0,0,0,0.1);\n          text-align: center;\n          max-width: 400px;\n          width: 90%;\n          box-sizing: border-box;\n        }\n        \n        .success-icon {\n          width: 64px;\n          height: 64px;\n          border-radius: 50%;\n          background-color: #D4EDDA;\n          display: flex;\n          align-items: center;\n          justify-content: center;\n          margin: 0 auto 24px;\n        }\n        \n        .success-card h2 {\n          font-family: 'Sail', serif;\n          font-size: 2rem;\n          color: #2d3a2e;\n          margin: 0 0 12px;\n        }\n        \n        .success-card p {\n          color: #666;\n          margin: 0 0 24px;\n          font-size: 14px;\n          line-height: 1.6;\n        }\n        \n        .btn-primary {\n          background-color: #3A5A40;\n          color: white;\n          border: none;\n          border-radius: 100px;\n          padding: 14px 32px;\n          font-size: 14px;\n          font-weight: 700;\n          cursor: pointer;\n          font-family: inherit;\n          transition: background-color 0.2s;\n        }\n        \n        .btn-primary:hover {\n          background-color: #2d4431;\n        }\n        \n        /* Tablet Breakpoint */\n        @media (max-width: 968px) {\n          .booking-grid {\n            gap: 32px;\n          }\n          \n          .form-row {\n            gap: 12px;\n          }\n          \n          .calendar-card,\n          .photo-card {\n            padding: 20px;\n          }\n        }\n        \n        /* Mobile Breakpoint */\n        @media (max-width: 768px) {\n          .booking-page {\n            padding-top: 80px;\n            background-attachment: scroll;\n          }\n          \n          .booking-grid {\n            grid-template-columns: 1fr;\n            gap: 24px;\n          }\n          \n          .page-title {\n            font-size: 1.75rem;\n          }\n          \n          .form-row {\n            grid-template-columns: 1fr;\n            gap: 0;\n          }\n          \n          .urgency-buttons {\n            flex-direction: column;\n          }\n          \n          .urgency-btn {\n            width: 100%;\n          }\n          \n          .calendar-card {\n            padding: 20px 16px;\n          }\n          \n          .weekday-label {\n            font-size: 9px;\n            padding: 6px 0;\n          }\n          \n          .day-btn {\n            font-size: 12px;\n            min-height: 32px;\n          }\n          \n          .days-grid,\n          .weekdays-grid {\n            gap: 4px;\n          }\n          \n          .success-card {\n            padding: 32px 24px;\n          }\n          \n          .success-card h2 {\n            font-size: 1.75rem;\n          }\n        }\n        \n        /* Small Mobile */\n        @media (max-width: 380px) {\n          .calendar-card,\n          .photo-card {\n            padding: 16px;\n            border-radius: 16px;\n          }\n          \n          .day-btn {\n            min-height: 28px;\n            font-size: 11px;\n          }\n          \n          .weekday-label {\n            font-size: 8px;\n          }\n          \n          .upload-area {\n            padding: 24px 16px;\n          }\n          \n          .page-title {\n            font-size: 1.5rem;\n          }\n        }\n        \n        /* Touch devices */\n        @media (hover: none) and (pointer: coarse) {\n          .form-select,\n          .form-input,\n          .form-textarea,\n          .urgency-btn,\n          .day-btn,\n          .submit-btn {\n            font-size: 16px; /* Prevent zoom on iOS */\n          }\n          \n          .upload-area:hover {\n            border-color: #E0DDD6;\n            background-color: white;\n          }\n          \n          .upload-area.has-photo:hover {\n            background-color: #F5F2EC;\n          }\n        }\n        \n        /* Reduced motion */\n        @media (prefers-reduced-motion: reduce) {\n          .day-btn,\n          .urgency-btn,\n          .submit-btn,\n          .upload-area {\n            transition: none;\n          }\n        }\n      `}</style>

      <div className="booking-overlay" />

      <div className="booking-container">
        <button onClick={() => navigate('/vets')} className="back-button">
          <ArrowLeft size={18} /> Back to Vets
        </button>

        <div className="booking-grid">
          {/* LEFT COLUMN */}
          <div>
            <h1 className="page-title">Schedule a Visit</h1>
            <p className="page-subtitle">
              Safe, calm, and premium care for your pet.
            </p>

            {/* Pet Information */}
            <div style={{ marginBottom: '32px' }}>
              <h3 className="section-title">Pet Information</h3>

              <div className="form-row">
                <div className="form-group">
                  <label className="field-label">Species</label>
                  <CustomDropdown
                    value={form.species}
                    onChange={(val) => setForm(prev => ({ ...prev, species: val }))}
                    options={[
                      { value: "dog", label: "Dog" },
                      { value: "cat", label: "Cat" },
                      { value: "bird", label: "Bird" },
                      { value: "rabbit", label: "Rabbit" },
                      { value: "other", label: "Other" }
                    ]}
                  />
                </div>
                <div className="form-group">
                  <label className="field-label">Pet's Age</label>
                  <input
                    type="text"
                    placeholder="e.g. 3 years"
                    value={form.age}
                    onChange={(e) => setForm(prev => ({ ...prev, age: e.target.value }))}
                    className="form-input"
                  />
                </div>
              </div>
            </div>

            {/* Visit Context */}
            <div style={{ marginBottom: '32px' }}>
              <h3 className="section-title">Visit Context</h3>

              <div className="form-group">
                <label className="field-label">Reason for Visit</label>
                <textarea
                  placeholder="Describe symptoms or check-up needs..."
                  value={form.reason}
                  onChange={(e) => setForm(prev => ({ ...prev, reason: e.target.value }))}
                  rows={4}
                  className="form-textarea"
                />
              </div>

              <div className="form-group">
                <label className="field-label">Urgency Level</label>
                <div className="urgency-buttons">
                  <button
                    onClick={() => setForm(prev => ({ ...prev, urgency: 'regular' }))}
                    className={`urgency-btn regular ${form.urgency === 'regular' ? 'active' : ''}`}
                  >
                    Regular
                  </button>
                  <button
                    onClick={() => setForm(prev => ({ ...prev, urgency: 'emergency' }))}
                    className={`urgency-btn emergency ${form.urgency === 'emergency' ? 'active' : ''}`}
                  >
                    {form.urgency === 'emergency' && <AlertCircle size={14} />}
                    Emergency
                  </button>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div style={{ marginBottom: '32px' }}>
              <h3 className="section-title">Contact Information</h3>

              <div className="form-group">
                <label className="field-label">Phone Number *</label>
                <input
                  type="tel"
                  placeholder="Enter 10-digit phone number"
                  value={form.phone}
                  onChange={handlePhoneChange}
                  className="form-input"
                  maxLength={10}
                />
                <p className={form.phone && !validatePhone(form.phone) ? 'phone-error' : 'phone-hint'}>
                  {form.phone && !validatePhone(form.phone) 
                    ? 'Phone must be exactly 10 digits (numbers only)' 
                    : '10 digits required, numbers only'}
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div>
            {/* Calendar */}
            <div className="calendar-card">
              <h3 className="section-title">Select Date</h3>

              <div className="calendar-header">
                <button onClick={handlePrevMonth} className="calendar-nav">
                  <ChevronRight size={20} style={{ transform: 'rotate(180deg)' }} />
                </button>
                <span className="calendar-month">{formatMonth(currentMonth)}</span>
                <button onClick={handleNextMonth} className="calendar-nav">
                  <ChevronRight size={20} />
                </button>
              </div>

              <div className="weekdays-grid">
                {weekDays.map(day => (
                  <div key={day} className="weekday-label">
                    {day}
                  </div>
                ))}
              </div>

              <div className="days-grid">
                {calendarDays.map((day, idx) => {
                  if (!day) return <div key={idx} className="day-btn empty" />
                  const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day)
                  const isPast = date < new Date().setHours(0,0,0,0)
                  const isSelected = selectedDate && selectedDate.getDate() === day && 
                                    selectedDate.getMonth() === currentMonth.getMonth()

                  return (
                    <button
                      key={idx}
                      onClick={() => handleDateClick(day)}
                      disabled={isPast}
                      className={`day-btn ${isSelected ? 'selected' : ''}`}
                    >
                      {day}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Photo Upload */}
            <div className="photo-card">
              <h3 className="section-title">Pet Photo</h3>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePhotoUpload}
                accept="image/*"
                style={{ display: 'none' }}
              />

              <div
                onClick={() => fileInputRef.current.click()}
                className={`upload-area ${form.photo ? 'has-photo' : ''}`}
              >
                {form.photo ? (
                  <img
                    src={form.photo}
                    alt="Pet preview"
                    className="upload-preview"
                  />
                ) : (
                  <>
                    <Camera size={32} color='#3A5A40' className="upload-icon" />
                    <p className="upload-text">Upload Image</p>
                    <p className="upload-hint">PNG, JPG up to 5MB</p>
                  </>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={!selectedDate || !form.reason || !form.phone || !validatePhone(form.phone) || loading}
              className="submit-btn"
            >
              {loading ? 'Booking...' : 'Book Appointment'}
              {!loading && <ChevronRight size={18} />}
            </button>
            {error ? (
              <p className="submit-note" style={{ color: '#d23232' }}>
                {error}
              </p>
            ) : (
              <p className="submit-note">
                Confirmation will be sent to your registered email
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BookAppointment