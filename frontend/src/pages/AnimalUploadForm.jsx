// AnimalUploadForm.jsx
import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  ArrowLeft, 
  Upload, 
  X, 
  PawPrint, 
  Heart, 
  Activity, 
  Calendar, 
  FileText,
  CheckCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Syringe,
  Scissors
} from 'lucide-react'
import '@fontsource/manrope'
import '@fontsource/sail'
import { getImageUrl } from '../utils/getImageUrl'

const API_URL = 'http://localhost:3000/api';

// Match backend enum exactly
const SPECIES_OPTIONS = ['Dog', 'Cat', 'Bird', 'Rabbit', 'Hamster', 'Rodent', 'Other']
const GENDER_OPTIONS = [
  { value: 'Male', label: 'Male', icon: '♂' },      // Capitalized for backend
  { value: 'Female', label: 'Female', icon: '♀' }
]
const HEALTH_STATUS_OPTIONS = [
  { value: 'healthy', label: 'Healthy', color: '#3A5A40', vaccinated: true, neutered: true },
  { value: 'under_treatment', label: 'Under Treatment', color: '#D4830A', vaccinated: false, neutered: false },
  { value: 'sick', label: 'Sick', color: '#c0392b', vaccinated: false, neutered: false },
  { value: 'unknown', label: 'Unknown', color: '#888', vaccinated: false, neutered: false }
]

const MAX_IMAGES = 1 // Backend only accepts single image (req.file)

const VerificationModal = ({ onClose }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="verification-modal" onClick={e => e.stopPropagation()}>
        <div className="verification-icon">
          <AlertCircle size={48} color="#D4830A" />
        </div>
        <h3>Account Not Verified</h3>
        <p>Your account is pending verification. You'll be able to list animals for adoption once our team verifies your account.</p>
        <div className="verification-actions">
          <button onClick={onClose} className="btn-primary">Got it</button>
        </div>
      </div>
    </div>
  )
}

const AnimalUploadForm = () => {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  
  const [form, setForm] = useState({
    name: '',
    species: '',
    breed: '',
    gender: '',
    age: '', // Years (will convert to weeks)
    location: '', // REQUIRED - was missing!
    healthStatus: 'unknown',
    healthNotes: '',
    description: '',
  })
  
  const [image, setImage] = useState(null) // Single image only
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [showVerificationModal, setShowVerificationModal] = useState(false)

  const user = JSON.parse(localStorage.getItem('user')) || {}
  const isVerified = user?.isVerified || false

  const set = (k, v) => {
    setForm(p => ({ ...p, [k]: v }))
    if (errors[k]) setErrors(p => ({ ...p, [k]: null }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0] // Only take first file
    if (!file) return
    
    if (image) {
      URL.revokeObjectURL(image.preview) // Clean up old preview
    }

    setImage({
      file,
      preview: URL.createObjectURL(file)
    })
    setErrors(p => ({ ...p, image: null }))
    
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const removeImage = () => {
    if (image) {
      URL.revokeObjectURL(image.preview)
      setImage(null)
    }
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim() || form.name.length < 2) e.name = 'Name must be at least 2 characters'
    if (!form.species) e.species = 'Species is required'
    if (!form.gender) e.gender = 'Gender is required'
    if (!form.location.trim()) e.location = 'Location is required' // NEW required field
    if (!form.age || Number(form.age) < 0) e.age = 'Valid age required'
    if (!form.description.trim() || form.description.length < 10) e.description = 'Description must be at least 10 characters'
    if (!image) e.image = 'A photo is required' // Changed from images to image
    
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return

    // Check role (backend only allows veterinarian or admin)
    if (user.role !== 'veterinarian' && user.role !== 'admin') {
      setErrors(p => ({ ...p, submit: 'Only veterinarians and admins can add animals' }))
      return
    }

    setLoading(true)
    
    try {
      const formData = new FormData()
      
      // Text fields matching backend expectations exactly
      formData.append('name', form.name.trim())
      formData.append('species', form.species)
      formData.append('breed', form.breed || 'Unknown')
      formData.append('gender', form.gender) // Already capitalized ("Male"/"Female")
      formData.append('location', form.location.trim()) // NEW required field
      
      // Convert years to weeks for backend
      const ageInWeeks = Math.round(Number(form.age) * 52)
      formData.append('ageWeeks', ageInWeeks)
      
      // Map health status to backend boolean fields
      const selectedHealth = HEALTH_STATUS_OPTIONS.find(h => h.value === form.healthStatus)
      formData.append('vaccinated', selectedHealth?.vaccinated || false)
      formData.append('neutered', selectedHealth?.neutered || false)
      formData.append('healthInfo', form.healthNotes || '') // Maps healthNotes to healthInfo
      
      // Traits (optional, send as comma-separated or empty array)
      formData.append('traits', '') // Empty for now, or add a traits input
      
      formData.append('description', form.description.trim())
      
      // SINGLE image upload with field name 'image' (not 'images')
      if (image) {
        formData.append('image', image.file)
      }

      // Debug log
      for (let [key, value] of formData.entries()) {
        console.log(key, value)
      }

      const response = await fetch(`${API_URL}/animals`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        console.error('Server error:', errorData)
        throw new Error(errorData.message || `Server error: ${response.status}`)
      }

      const result = await response.json()
      console.log('Success:', result)
      
      if (image) URL.revokeObjectURL(image.preview)
      setSuccess(true)
      
     
      
    } catch (err) {
      console.error('Submit error:', err)
      setErrors(p => ({ ...p, submit: err.message }))
    } finally {
      setLoading(false)
    }
  }

  if (success) {
  return (
    <div className="upload-page success">
      <style>{`
        .upload-page.success {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
          background-color: #F5F2EC;
          font-family: 'Manrope', sans-serif;
          padding: 40px 20px;
          box-sizing: border-box;
          margin-top: -70px;
          padding-top: 110px;
        }
        
        .success-card {
          background-color: white;
          border-radius: 24px;
          padding: 60px 40px;
          text-align: center;
          max-width: 480px;
          width: 100%;
          border: 1px solid #E0DDD6;
          box-shadow: 0 4px 24px rgba(58,90,64,0.12);
          animation: fadeUp 0.5s ease;
        }
        
        .success-icon-wrapper {
          width: 100px;
          height: 100px;
          background-color: rgba(58,90,64,0.1);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          font-size: 48px;
        }
        
        .success-card h2 {
          margin: 0 0 12px;
          font-size: 1.8rem;
          font-weight: 800;
          color: #2d3a2e;
          font-family: 'Sail', serif;
          font-style: italic;
        }
        
        .success-card p {
          margin: 0 0 32px;
          font-size: 15px;
          color: #5a6a5c;
          line-height: 1.6;
        }
        
        .success-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 14px 32px;
          border-radius: 100px;
          border: none;
          background-color: #3A5A40;
          color: white;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          transition: all 0.2s;
          text-decoration: none;
        }
        
        .success-btn:hover {
          background-color: #2d4431;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(58,90,64,0.3);
        }
        
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @media (max-width: 768px) {
          .success-card {
            padding: 40px 24px;
            margin: 0 16px;
          }
          
          .success-icon-wrapper {
            width: 80px;
            height: 80px;
            font-size: 40px;
          }
          
          .success-card h2 {
            font-size: 1.5rem;
          }
        }
      `}</style>
      
      <div className="success-card">
        <div className="success-icon-wrapper">🐾</div>
        <h2>Listing Created!</h2>
        <p>Your pet has been listed for adoption and is pending approval. You'll be notified once it's live.</p>
        <button onClick={() => navigate('/pets')} className="success-btn">
          View Listings <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}

  return (
    <div className="upload-page">
      <style>{`
        .upload-page {
          min-height: 100vh;
          background-color: #F5F2EC;
          font-family: 'Manrope', sans-serif;
          padding: 40px clamp(16px, 4vw, 48px);
          box-sizing: border-box;
          margin-top: -70px;
          padding-top: 110px;
        }
        
        .upload-page.success {
          display: flex;
          align-items: center;
          justify-content: center;
          padding-top: 40px;
          margin-top: 0;
        }
        
        .upload-container {
          max-width: 800px;
          margin: 0 auto;
        }
        
        .back-button {
          display: flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          color: #888;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          margin-bottom: 28px;
          font-family: inherit;
          padding: 8px 0;
          transition: color 0.2s;
        }
        
        .back-button:hover {
          color: #3A5A40;
        }
        
        .page-title {
          margin: 0 0 8px;
          font-size: clamp(1.5rem, 4vw, 2rem);
          font-weight: 800;
          color: #2d3a2e;
          letter-spacing: -0.5px;
        }
        
        .page-subtitle {
          margin: 0 0 24px;
          font-size: 14px;
          color: #888;
          font-weight: 600;
        }
        
        .form-card {
          background-color: white;
          border-radius: 24px;
          padding: 28px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 2px 16px rgba(58,90,64,0.07);
          margin-bottom: 20px;
        }
        
        .section-title {
          margin: 0 0 20px;
          font-size: 16px;
          font-weight: 800;
          color: #2d3a2e;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .form-fields {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }
        
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        
        .field-label {
          font-size: 11px;
          font-weight: 700;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .required {
          color: #e74c3c;
        }
        
        .form-input, .form-textarea {
          width: 100%;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          font-size: 13px;
          font-family: inherit;
          color: #2d3a2e;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s;
        }
        
        .form-input:focus, .form-textarea:focus {
          border-color: #3A5A40;
        }
        
        .form-input.error, .form-textarea.error {
          border-color: #e74c3c;
        }
        
        .form-textarea {
          resize: none;
          min-height: 100px;
        }
        
        .input-with-icon {
          position: relative;
        }
        
        .input-with-icon .icon-left {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #aaa;
          pointer-events: none;
        }
        
        .input-with-icon input {
          padding-left: 34px;
        }
        
        .error-text {
          margin: 0;
          font-size: 11px;
          color: #e74c3c;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        
        /* Single Image Upload */
        .image-upload-container {
          position: relative;
          width: 100%;
          height: 300px;
          border-radius: 16px;
          overflow: hidden;
          border: 1.5px solid #E0DDD6;
          background-color: #faf9f7;
        }
        
        .image-upload-container img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .remove-image {
          position: absolute;
          top: 12px;
          right: 12px;
          background-color: rgba(255,255,255,0.9);
          border: none;
          border-radius: 8px;
          padding: 8px;
          cursor: pointer;
          color: #e74c3c;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          transition: all 0.2s;
        }
        
        .remove-image:hover {
          background-color: #e74c3c;
          color: white;
        }
        
        .image-upload-empty {
          border: 2px dashed #E0DDD6;
          border-radius: 16px;
          padding: 60px 40px;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s;
          background-color: #faf9f7;
        }
        
        .image-upload-empty:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.04);
        }
        
        .upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          color: #888;
        }
        
        .upload-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background-color: rgba(58,90,64,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #3A5A40;
        }
        
        .upload-text {
          margin: 0;
          font-size: 14px;
          font-weight: 700;
          color: #2d3a2e;
        }
        
        .upload-hint {
          margin: 0;
          font-size: 12px;
          color: #aaa;
        }
        
        /* Option Buttons */
        .options-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }
        
        .option-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 12px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          color: #2d3a2e;
          transition: all 0.15s;
        }
        
        .option-btn:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.04);
        }
        
        .option-btn.selected {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.07);
          color: #3A5A40;
        }
        
        .gender-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }
        
        .gender-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          padding: 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.15s;
        }
        
        .gender-btn:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.04);
        }
        
        .gender-btn.selected {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.07);
        }
        
        .gender-symbol {
          font-size: 20px;
          font-weight: 700;
          color: #888;
        }
        
        .gender-btn.selected .gender-symbol {
          color: #3A5A40;
        }
        
        .gender-label {
          font-size: 12px;
          font-weight: 600;
          color: #2d3a2e;
        }
        
        /* Health Status */
        .health-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }
        
        .health-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          color: #2d3a2e;
          transition: all 0.15s;
          text-align: left;
        }
        
        .health-btn:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.04);
        }
        
        .health-btn.selected {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.07);
        }
        
        .health-indicator {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        
        /* Submit Section */
        .submit-section {
          margin-top: 8px;
        }
        
        .submit-error {
          background-color: #fdf2f2;
          border: 1px solid #fee2e2;
          border-radius: 12px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #e74c3c;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 12px;
        }
        
        .submit-btn {
          width: 100%;
          padding: 14px;
          border-radius: 100px;
          border: none;
          background-color: #3A5A40;
          color: white;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          font-family: inherit;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: background-color 0.15s;
        }
        
        .submit-btn:hover:not(:disabled) {
          background-color: #2d4431;
        }
        
        .submit-btn:disabled {
          background-color: #E0DDD6;
          color: #aaa;
          cursor: not-allowed;
        }
        
        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        /* Success State */
        .success-content {
          text-align: center;
          max-width: 440px;
          padding: 20px;
        }
        
        .success-icon {
          font-size: 60px;
          margin-bottom: 16px;
        }
        
        .success-content h2 {
          margin: 0 0 10px;
          font-size: 1.8rem;
          font-weight: 800;
          color: #2d3a2e;
          font-family: 'Sail', serif;
          font-style: italic;
        }
        
        .success-content > p {
          margin: 0 0 20px;
          font-size: 14px;
          color: #5a6a5c;
          line-height: 1.7;
        }
        
        .btn-primary {
          padding: 12px 32px;
          border-radius: 100px;
          border: none;
          background-color: #3A5A40;
          color: white;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: background-color 0.2s;
        }
        
        .btn-primary:hover {
          background-color: #2d4431;
        }
        
        /* Verification Modal */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(0,0,0,0.5);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          box-sizing: border-box;
        }

        .verification-modal {
          background-color: #F5F2EC;
          border-radius: 24px;
          padding: 40px;
          max-width: 400px;
          width: 100%;
          text-align: center;
          box-shadow: 0 24px 60px rgba(0,0,0,0.2);
          font-family: 'Manrope', sans-serif;
        }

        .verification-icon {
          width: 80px;
          height: 80px;
          background-color: rgba(212, 131, 10, 0.1);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
        }

        .verification-modal h3 {
          margin: 0 0 12px;
          font-size: 20px;
          font-weight: 800;
          color: #2d3a2e;
        }

        .verification-modal p {
          margin: 0 0 24px;
          font-size: 14px;
          color: #666;
          line-height: 1.6;
        }

        .verification-actions {
          display: flex;
          justify-content: center;
        }
        
        @media (max-width: 768px) {
          .upload-page {
            padding-top: 80px;
          }
          
          .form-row, .options-grid, .gender-grid {
            grid-template-columns: 1fr;
          }
          
          .health-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <input 
        type="file"
        ref={fileInputRef}
        onChange={handleImageChange}
        accept="image/*"
        style={{ display: 'none' }}
      />

      {showVerificationModal && (
        <VerificationModal onClose={() => setShowVerificationModal(false)} />
      )}

      <div className="upload-container">
        <button onClick={() => navigate(-1)} className="back-button">
          <ArrowLeft size={15} /> Back
        </button>

        <h1 className="page-title">List Pet for Adoption</h1>
        <p className="page-subtitle">Add a photo and fill in the details</p>

        <div className="form-card">
          <h3 className="section-title">
            <Heart size={18} /> Pet Photo <span className="required">*</span>
          </h3>
          
          {!image ? (
            <div 
              className="image-upload-empty"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="upload-placeholder">
                <div className="upload-icon">
                  <Upload size={24} />
                </div>
                <p className="upload-text">Click to upload photo</p>
                <p className="upload-hint">Clear photos help adoption</p>
              </div>
            </div>
          ) : (
            <div className="image-upload-container">
              <img src={image.preview} alt="Preview" />
              <button 
                className="remove-image"
                onClick={removeImage}
                title="Remove photo"
              >
                <X size={18} />
              </button>
            </div>
          )}
          
          {errors.image && <p className="error-text" style={{ marginTop: '8px' }}><AlertCircle size={11} /> {errors.image}</p>}
        </div>

        <div className="form-card">
          <h3 className="section-title">
            <PawPrint size={18} /> Basic Information
          </h3>
          
          <div className="form-fields">
            <div className="form-group">
              <label className="field-label">Pet Name <span className="required">*</span></label>
              <input 
                type="text"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="e.g., Luna"
                className={`form-input ${errors.name ? 'error' : ''}`}
              />
              {errors.name && <p className="error-text"><AlertCircle size={11} /> {errors.name}</p>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="field-label">Species <span className="required">*</span></label>
                <div className="options-grid">
                  {SPECIES_OPTIONS.map(species => (
                    <button
                      key={species}
                      type="button"
                      className={`option-btn ${form.species === species ? 'selected' : ''}`}
                      onClick={() => set('species', species)}
                    >
                      {species}
                    </button>
                  ))}
                </div>
                {errors.species && <p className="error-text"><AlertCircle size={11} /> {errors.species}</p>}
              </div>

              <div className="form-group">
                <label className="field-label">Gender <span className="required">*</span></label>
                <div className="gender-grid">
                  {GENDER_OPTIONS.map(gender => (
                    <button
                      key={gender.value}
                      type="button"
                      className={`gender-btn ${form.gender === gender.value ? 'selected' : ''}`}
                      onClick={() => set('gender', gender.value)}
                    >
                      <span className="gender-symbol">{gender.icon}</span>
                      <span className="gender-label">{gender.label}</span>
                    </button>
                  ))}
                </div>
                {errors.gender && <p className="error-text"><AlertCircle size={11} /> {errors.gender}</p>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="field-label">Breed <span className="required">*</span></label>
                <input 
                  type="text"
                  value={form.breed}
                  onChange={e => set('breed', e.target.value)}
                  placeholder="e.g., Golden Retriever"
                  className={`form-input ${errors.breed ? 'error' : ''}`}
                />
                {errors.breed && <p className="error-text"><AlertCircle size={11} /> {errors.breed}</p>}
              </div>

              <div className="form-group">
                <label className="field-label">Age (Years) <span className="required">*</span></label>
                <div className="input-with-icon">
                  <Calendar size={13} className="icon-left" />
                  <input 
                    type="number"
                    value={form.age}
                    onChange={e => set('age', e.target.value)}
                    placeholder="0"
                    min="0"
                    step="0.5"
                    className={`form-input ${errors.age ? 'error' : ''}`}
                  />
                </div>
                {errors.age && <p className="error-text"><AlertCircle size={11} /> {errors.age}</p>}
              </div>
            </div>

            {/* NEW REQUIRED FIELD - Location */}
            <div className="form-group">
              <label className="field-label">Location <span className="required">*</span></label>
              <div className="input-with-icon">
                <MapPin size={13} className="icon-left" />
                <input 
                  type="text"
                  value={form.location}
                  onChange={e => set('location', e.target.value)}
                  placeholder="e.g., Algiers, Algeria"
                  className={`form-input ${errors.location ? 'error' : ''}`}
                />
              </div>
              {errors.location && <p className="error-text"><AlertCircle size={11} /> {errors.location}</p>}
            </div>
          </div>
        </div>

        <div className="form-card">
          <h3 className="section-title">
            <Activity size={18} /> Health Information
          </h3>
          
          <div className="form-fields">
            <div className="form-group">
              <label className="field-label">Health Status</label>
              <div className="health-grid">
                {HEALTH_STATUS_OPTIONS.map(health => (
                  <button
                    key={health.value}
                    type="button"
                    className={`health-btn ${form.healthStatus === health.value ? 'selected' : ''}`}
                    onClick={() => set('healthStatus', health.value)}
                  >
                    <span className="health-indicator" style={{ backgroundColor: health.color }}></span>
                    {health.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="field-label">Health Notes</label>
              <textarea 
                value={form.healthNotes}
                onChange={e => set('healthNotes', e.target.value)}
                placeholder="Any medical conditions, medications, or special care needs..."
                className="form-textarea"
                rows={3}
              />
            </div>
          </div>
        </div>

        <div className="form-card">
          <h3 className="section-title">
            <FileText size={18} /> Description
          </h3>
          
          <div className="form-fields">
            <div className="form-group">
              <label className="field-label">About the Pet <span className="required">*</span></label>
              <textarea 
                value={form.description}
                onChange={e => set('description', e.target.value)}
                placeholder="Tell us about their personality, behavior, ideal home..."
                className={`form-textarea ${errors.description ? 'error' : ''}`}
                rows={5}
              />
              {errors.description && <p className="error-text"><AlertCircle size={11} /> {errors.description}</p>}
            </div>
          </div>
        </div>

        <div className="submit-section">
          {errors.submit && (
            <div className="submit-error">
              <AlertCircle size={16} />
              {errors.submit}
            </div>
          )}
          
          <button 
            onClick={handleSubmit} 
            disabled={loading}
            className="submit-btn"
          >
            {loading ? (
              <>
                <div className="spinner" />
                Creating Listing...
              </>
            ) : (
              <>
                <CheckCircle size={18} />
                List for Adoption
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AnimalUploadForm