import React, { useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Calendar, Camera, ChevronRight, Clock, AlertCircle, Check } from 'lucide-react'
import '@fontsource/manrope'
import '@fontsource/sail'
import CustomDropdown from "../components/CustomDropdown";

const BookAppointment = () => {
  const { vetId } = useParams()
  const navigate = useNavigate()
  const fileInputRef = useRef()
  
  const [form, setForm] = useState({
    species: 'dog',
    age: '',
    reason: '',
    urgency: 'regular',
    date: null,
    photo: null
  })
  
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(null)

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

  const handleSubmit = async () => {
    if (!selectedDate || !form.species || !form.reason) {
      setError('Please select a date and describe your reason for booking.')
      return
    }

    setLoading(true)
    setError(null)
    const token = localStorage.getItem('token')

    try {
      const res = await fetch(`http://localhost:3000/api/veterinarians/${vetId}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          type: form.urgency === 'emergency' ? 'checkup' : 'regular',
          date: selectedDate.toISOString(),
          notes: `Species: ${form.species}, Age: ${form.age || 'Unknown'}. Reason: ${form.reason}`,
        })
      })

      const data = await res.json()
      if (res.ok) {
        setSuccess(true)
      } else {
        setError(data.message || 'Failed to book appointment. Please try again.')
        console.error('Booking failed:', data)
      }
    } catch (err) {
      console.error('Booking failed:', err)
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
        
        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes scaleIn {
            0% { transform: scale(0); opacity: 0; }
            50% { transform: scale(1.1); }
            100% { transform: scale(1); opacity: 1; }
          }
          @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </div>
    )
  }

  const calendarDays = generateCalendar()
  const weekDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

  return (
    <div className="booking-page" style={{marginTop:"-70px"}}>
      <style>{`
        .booking-page {
          margin-top: -70px;
          min-height: 100vh;
          background-image: url(/background.png);
          background-size: cover;
          background-position: center;
          background-attachment: fixed;
          padding: 40px clamp(16px, 4vw, 20px);
          font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
          position: relative;
          box-sizing: border-box;
        }
        
        .booking-page.success {
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .booking-overlay {
          position: absolute;
          inset: 0;
          background-color: rgba(245, 242, 236, 0.7);
          backdrop-filter: blur(5px);
        }
        
        .booking-container {
          position: relative;
          max-width: 1000px;
          margin: 0 auto;
        }
        
        .back-button {
          display: flex;
          align-items: center;
          gap: 8px;
          background: none;
          border: none;
          color: #666;
          font-size: 14px;
          cursor: pointer;
          margin-bottom: 32px;
          font-family: inherit;
          font-weight: 600;
          padding: 8px 0;
          transition: color 0.2s;
        }
        
        .back-button:hover {
          color: #3A5A40;
        }
        
        .booking-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 48px;
          align-items: start;
        }
        
        .page-title {
          font-family: 'Sail', serif;
          font-size: clamp(2rem, 5vw, 2.5rem);
          color: #2d3a2e;
          margin: 0 0 8px;
          font-style: italic;
        }
        
        .page-subtitle {
          color: #888;
          margin: 0 0 32px;
          font-size: 14px;
        }
        
        .section-title {
          font-family: 'Sail', serif;
          font-size: 1.2rem;
          color: #2d3a2e;
          margin: 0 0 16px;
          font-style: italic;
        }
        
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 16px;
        }
        
        .form-group {
          margin-bottom: 16px;
        }
        
        .field-label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: #888;
          margin-bottom: 6px;
          text-transform: uppercase;
          letter-spacing: 0.6px;
        }
        
        .form-select,
        .form-input,
        .form-textarea {
          width: 100%;
          padding: 12px 16px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          font-size: 13px;
          font-family: inherit;
          color: #2d3a2e;
          box-sizing: border-box;
          outline: none;
          transition: border-color 0.2s;
        }
        
        .form-select:focus,
        .form-input:focus,
        .form-textarea:focus {
          border-color: #3A5A40;
        }
        
        .form-select {
          cursor: pointer;
          appearance: none;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 12px center;
          padding-right: 36px;
        }
        
        .form-textarea {
          resize: none;
          line-height: 1.5;
          min-height: 100px;
        }
        
        .urgency-buttons {
          display: flex;
          gap: 12px;
        }
        
        .urgency-btn {
          flex: 1;
          padding: 12px;
          border-radius: 100px;
          border: none;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
        
        .urgency-btn.regular {
          background-color: #E0DDD6;
          color: #666;
        }
        
        .urgency-btn.regular.active {
          background-color: #3A5A40;
          color: white;
        }
        
        .urgency-btn.emergency {
          background-color: #E0DDD6;
          color: #666;
        }
        
        .urgency-btn.emergency.active {
          background-color: #c0392b;
          color: white;
        }
        
        /* Calendar */
        .calendar-card {
          background-color: white;
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
          margin-bottom: 24px;
        }
        
        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        
        .calendar-nav {
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          color: #666;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: background-color 0.2s;
        }
        
        .calendar-nav:hover {
          background-color: #F5F2EC;
        }
        
        .calendar-month {
          font-size: 14px;
          font-weight: 700;
          color: #2d3a2e;
        }
        
        .weekdays-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 8px;
          margin-bottom: 8px;
        }
        
        .weekday-label {
          text-align: center;
          font-size: 10px;
          font-weight: 700;
          color: #aaa;
          padding: 8px 0;
        }
        
        .days-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 8px;
        }
        
        .day-btn {
          aspect-ratio: 1;
          border-radius: 50%;
          border: none;
          background-color: transparent;
          color: #2d3a2e;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 36px;
        }
        
        .day-btn:hover:not(:disabled) {
          background-color: #F5F2EC;
        }
        
        .day-btn.selected {
          background-color: #3A5A40;
          color: white;
          font-weight: 700;
        }
        
        .day-btn:disabled {
          color: #ccc;
          cursor: not-allowed;
          opacity: 0.4;
        }
        
        .day-btn.empty {
          pointer-events: none;
        }
        
        /* Photo Upload */
        .photo-card {
          background-color: white;
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.08);
          margin-bottom: 24px;
        }
        
        .upload-area {
          border: 2px dashed #E0DDD6;
          border-radius: 12px;
          padding: 32px;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s;
          background-color: white;
        }
        
        .upload-area:hover {
          border-color: #3A5A40;
          background-color: #FAFAF8;
        }
        
        .upload-area.has-photo {
          border-style: solid;
          border-color: #3A5A40;
          background-color: #F5F2EC;
          padding: 16px;
        }
        
        .upload-preview {
          width: 100%;
          max-height: 150px;
          object-fit: cover;
          border-radius: 8px;
        }
        
        .upload-icon {
          margin-bottom: 8px;
        }
        
        .upload-text {
          margin: 0 0 4px;
          font-size: 13px;
          color: #666;
          font-weight: 600;
        }
        
        .upload-hint {
          margin: 0;
          font-size: 11px;
          color: #aaa;
        }
        
        /* Submit */
        .submit-btn {
          width: 100%;
          padding: 16px;
          border-radius: 100px;
          border: none;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.2s;
        }
        
        .submit-btn:disabled {
          background-color: #E0DDD6;
          color: #888;
          cursor: not-allowed;
        }
        
        .submit-btn:not(:disabled) {
          background-color: #3A5A40;
          color: white;
          box-shadow: 0 4px 20px rgba(58,90,64,0.3);
        }
        
        .submit-btn:not(:disabled):hover {
          background-color: #2d4431;
          transform: translateY(-1px);
        }
        
        .submit-note {
          text-align: center;
          margin-top: 16px;
          font-size: 12px;
          color: #aaa;
        }
        
        /* Success Card */
        .success-card {
          position: relative;
          background-color: white;
          padding: 48px;
          border-radius: 24px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.1);
          text-align: center;
          max-width: 400px;
          width: 90%;
          box-sizing: border-box;
        }
        
        .success-icon {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          background-color: #D4EDDA;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
        }
        
        .success-card h2 {
          font-family: 'Sail', serif;
          font-size: 2rem;
          color: #2d3a2e;
          margin: 0 0 12px;
        }
        
        .success-card p {
          color: #666;
          margin: 0 0 24px;
          font-size: 14px;
          line-height: 1.6;
        }
        
        .btn-primary {
          background-color: #3A5A40;
          color: white;
          border: none;
          border-radius: 100px;
          padding: 14px 32px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: background-color 0.2s;
        }
        
        .btn-primary:hover {
          background-color: #2d4431;
        }
        
        /* Tablet Breakpoint */
        @media (max-width: 968px) {
          .booking-grid {
            gap: 32px;
          }
          
          .form-row {
            gap: 12px;
          }
          
          .calendar-card,
          .photo-card {
            padding: 20px;
          }
        }
        
        /* Mobile Breakpoint */
        @media (max-width: 768px) {
          .booking-page {
            padding-top: 80px;
            background-attachment: scroll;
          }
          
          .booking-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          
          .page-title {
            font-size: 1.75rem;
          }
          
          .form-row {
            grid-template-columns: 1fr;
            gap: 0;
          }
          
          .urgency-buttons {
            flex-direction: column;
          }
          
          .urgency-btn {
            width: 100%;
          }
          
          .calendar-card {
            padding: 20px 16px;
          }
          
          .weekday-label {
            font-size: 9px;
            padding: 6px 0;
          }
          
          .day-btn {
            font-size: 12px;
            min-height: 32px;
          }
          
          .days-grid,
          .weekdays-grid {
            gap: 4px;
          }
          
          .success-card {
            padding: 32px 24px;
          }
          
          .success-card h2 {
            font-size: 1.75rem;
          }
        }
        
        /* Small Mobile */
        @media (max-width: 380px) {
          .calendar-card,
          .photo-card {
            padding: 16px;
            border-radius: 16px;
          }
          
          .day-btn {
            min-height: 28px;
            font-size: 11px;
          }
          
          .weekday-label {
            font-size: 8px;
          }
          
          .upload-area {
            padding: 24px 16px;
          }
          
          .page-title {
            font-size: 1.5rem;
          }
        }
        
        /* Touch devices */
        @media (hover: none) and (pointer: coarse) {
          .form-select,
          .form-input,
          .form-textarea,
          .urgency-btn,
          .day-btn,
          .submit-btn {
            font-size: 16px; /* Prevent zoom on iOS */
          }
          
          .upload-area:hover {
            border-color: #E0DDD6;
            background-color: white;
          }
          
          .upload-area.has-photo:hover {
            background-color: #F5F2EC;
          }
        }
        
        /* Reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .day-btn,
          .urgency-btn,
          .submit-btn,
          .upload-area {
            transition: none;
          }
        }
      `}</style>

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
              disabled={!selectedDate || !form.reason || loading}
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