import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useUser } from '../components/UserContext'
import { 
  Search, ArrowLeft, Calendar, Clock, CheckCircle, XCircle, 
  AlertCircle, Loader2, Check, X, Send, Eye, Pencil, Save, 
  User, PawPrint, Stethoscope, FileText, X as CloseIcon
} from 'lucide-react'
import '@fontsource/manrope'

const BASE_URL = "http://localhost:3000/api"
const DEFAULT_AVATAR = "/default-avatar.jpg"

const statusConfig = {
  pending:   { label: 'Pending',   color: '#D4830A', bg: '#FFF3CD', icon: <AlertCircle size={12} /> },
  accepted:  { label: 'Accepted',  color: '#2563EB', bg: '#DBEAFE', icon: <CheckCircle size={12} /> },
  declined:  { label: 'Declined',  color: '#c0392b', bg: '#F8D7DA', icon: <XCircle size={12} /> },
  cancelled: { label: 'Cancelled', color: '#888',    bg: '#EAE7E0', icon: <XCircle size={12} /> },
}

const formatDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const formatTime = (iso) => new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
const formatDateTime = (iso) => `${formatDate(iso)} at ${formatTime(iso)}`

const resolveImageUrl = (raw) => {
  if (!raw) return DEFAULT_AVATAR
  if (raw.startsWith('data:')) return raw
  if (raw.startsWith('http')) return raw
  if (raw.startsWith('/')) return `http://localhost:3000${raw}`
  return `http://localhost:3000/${raw}`
}

const getPetData = (appt) => {
  const pet = appt.animal || appt.pet || appt.patient || {}
  
  // Calculate age string if formattedAge is missing but ageWeeks exists
  let ageDisplay = pet.formattedAge || pet.age || pet.petAge || null
  if (!ageDisplay && pet.ageWeeks !== undefined) {
    const weeks = pet.ageWeeks
    if (weeks < 4) ageDisplay = `${Math.round(weeks * 7)} days`
    else if (weeks < 52) ageDisplay = `${Math.round(weeks / 4.33)} months`
    else {
      const years = weeks / 52
      ageDisplay = years % 1 === 0 ? `${years} year${years > 1 ? "s" : ""}` : `${years.toFixed(1)} years`
    }
  }

  return {
    name: pet.name || pet.petName || 'Unknown Pet',
    species: pet.species || pet.breed || pet.type || pet.petType || 'Unknown',
    image: resolveImageUrl(pet.image || pet.photo || pet.picture || pet.avatar || pet.petImage),
    age: ageDisplay,
    gender: pet.gender || pet.sex || null,
    weight: pet.weight || pet.petWeight || null,
    notes: pet.notes || pet.petNotes || pet.description || pet.healthInfo || null,
  }
}

const getOwnerData = (appt) => {
  const owner = appt.bookedBy || appt.owner || appt.user || appt.client || {}
  
  return {
    name: owner.name || owner.fullName || owner.username || owner.email || 'Unknown Owner',
    email: owner.email || null,
    phone: appt.phone || owner.contact || owner.phone || owner.phoneNumber || null,
    address: owner.location || owner.address || owner.street || null,
    avatar: resolveImageUrl(owner.image || owner.avatar || owner.photo || owner.profileImage || owner.profilePhoto || owner.picture || owner.icon),
  }
}

const apiCall = async (url, options = {}) => {
  const token = localStorage.getItem("token")
  
  if (token) {
    console.log('Token length:', token.length)
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    })

    const text = await res.text()

    if (text.trim().startsWith('<') || text.trim().startsWith('<!DOCTYPE')) {
      throw new Error(
        `Server returned HTML instead of JSON.\n` +
        `URL: ${url}\n` +
        `Status: ${res.status} ${res.statusText}\n` +
        `Hint: The endpoint may not exist on your backend.`
      )
    }

    let data
    try {
      data = JSON.parse(text)
    } catch {
      throw new Error(
        `Invalid JSON response.\n` +
        `URL: ${url}\n` +
        `Status: ${res.status}\n` +
        `Body preview: ${text.slice(0, 200)}`
      )
    }

    if (!res.ok) {
      throw new Error(data.message || data.error || `Request failed (${res.status})`)
    }

    return data
  } catch (error) {
    if (error.message.includes('Failed to fetch') || error.message.includes('ERR_CONNECTION_RESET')) {
      console.error('Connection error:', error)
      throw new Error(`Connection error. Server may be down or blocking the request.`)
    }
    throw error
  }
}

const VetPatients = () => {
  const { user } = useUser()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [selectedAppt, setSelectedAppt] = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [rejectLoading, setRejectLoading] = useState(false)

  const [editDuration, setEditDuration] = useState('')
  const [isEditingDuration, setIsEditingDuration] = useState(false)
  const [durationLoading, setDurationLoading] = useState(false)

  const [editTime, setEditTime] = useState('')
  const [isEditingTime, setIsEditingTime] = useState(false)
  const [timeLoading, setTimeLoading] = useState(false)
  const [previewImage, setPreviewImage] = useState(null)

  const [actionLoading, setActionLoading] = useState({})

  useEffect(() => {
    if (!user?._id) {
      setLoading(false)
      return
    }

    const fetchAppointments = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await apiCall(`${BASE_URL}/veterinarians/${user._id}/appointments`)
        setAppointments(data.data || data.appointments || data || [])
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchAppointments()
  }, [user?._id])

  const handleAccept = async (apptId) => {
    setActionLoading(prev => ({ ...prev, [apptId]: 'accept' }))
    try {
      await apiCall(`${BASE_URL}/veterinarians/${user._id}/appointments/${apptId}/accept`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
      })
      setAppointments(prev => prev.map(a => 
        a._id === apptId ? { ...a, status: 'accepted' } : a
      ))
    } catch (err) {
      alert(err.message)
    } finally {
      setActionLoading(prev => ({ ...prev, [apptId]: null }))
    }
  }

  const openRejectModal = (appt) => {
    setSelectedAppt(appt)
    setRejectionReason('')
    setRejectModalOpen(true)
  }

  const closeRejectModal = () => {
    setRejectModalOpen(false)
    setSelectedAppt(null)
    setRejectionReason('')
  }

  const handleRejectSubmit = async () => {
    if (!rejectionReason.trim() || !selectedAppt) return

    setRejectLoading(true)
    try {
      await apiCall(`${BASE_URL}/veterinarians/${user._id}/appointments/${selectedAppt._id}/decline`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          rejectionReason: rejectionReason.trim() 
        })
      })
      setAppointments(prev => prev.map(a => 
        a._id === selectedAppt._id 
          ? { ...a, status: 'declined', rejectionReason: rejectionReason.trim() } 
          : a
      ))
      closeRejectModal()
    } catch (err) {
      alert(err.message)
    } finally {
      setRejectLoading(false)
    }
  }

  const openDetailModal = (appt) => {
    setSelectedAppt(appt)
    setEditDuration(appt.duration || 30)
    setIsEditingDuration(false)
    const dateObj = new Date(appt.date)
    const hours = String(dateObj.getHours()).padStart(2, '0')
    const minutes = String(dateObj.getMinutes()).padStart(2, '0')
    setEditTime(`${hours}:${minutes}`)
    setIsEditingTime(false)
    setDetailModalOpen(true)
  }

  const closeDetailModal = () => {
    setDetailModalOpen(false)
    setSelectedAppt(null)
    setIsEditingDuration(false)
    setIsEditingTime(false)
  }

  const handleDurationSave = async () => {
    if (!selectedAppt) return
    const newDuration = parseInt(editDuration, 10)
    if (isNaN(newDuration) || newDuration < 5) {
      alert('Duration must be at least 5 minutes')
      return
    }

    setDurationLoading(true)
    try {
      await apiCall(`${BASE_URL}/veterinarians/${user._id}/appointments/${selectedAppt._id}/duration`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ duration: newDuration })
      })
      setAppointments(prev => prev.map(a => 
        a._id === selectedAppt._id ? { ...a, duration: newDuration } : a
      ))
      setSelectedAppt(prev => ({ ...prev, duration: newDuration }))
      setIsEditingDuration(false)
    } catch (err) {
      alert(err.message)
    } finally {
      setDurationLoading(false)
    }
  }

  const handleTimeSave = async () => {
    if (!selectedAppt || !editTime) return

    const [hours, minutes] = editTime.split(':').map(Number)
    if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
      alert('Please enter a valid time (HH:MM)')
      return
    }

    setTimeLoading(true)
    try {
      const currentDate = new Date(selectedAppt.date)
      currentDate.setHours(hours, minutes, 0, 0)

      await apiCall(`${BASE_URL}/veterinarians/${user._id}/appointments/${selectedAppt._id}/time`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: currentDate.toISOString() })
      })
      setAppointments(prev => prev.map(a => 
        a._id === selectedAppt._id ? { ...a, date: currentDate.toISOString() } : a
      ))
      setSelectedAppt(prev => ({ ...prev, date: currentDate.toISOString() }))
      setIsEditingTime(false)
    } catch (err) {
      alert(err.message)
    } finally {
      setTimeLoading(false)
    }
  }

  const filtered = appointments.filter(a => {
    const pet = getPetData(a)
    const owner = getOwnerData(a)
    const matchesSearch =
      pet.name.toLowerCase().includes(search.toLowerCase()) ||
      owner.name.toLowerCase().includes(search.toLowerCase()) ||
      pet.species.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'all' || a.status === filter
    return matchesSearch && matchesFilter
  })

  const activeCount = appointments.filter(a => a.status === 'pending' || a.status === 'accepted').length

  const selectedPet = selectedAppt ? getPetData(selectedAppt) : null
  const selectedOwner = selectedAppt ? getOwnerData(selectedAppt) : null
  const selectedStatus = selectedAppt ? (statusConfig[selectedAppt.status] || statusConfig.pending) : null

  return (
    <div className="vet-patients-page">
      <style>{`
        .vet-patients-page {
          min-height: 100vh;
          background-image: url('/backgroundVet.jpg');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          margin-top: -70px;
          padding: 110px clamp(16px, 4vw, 48px) 48px;
          box-sizing: border-box;
          font-family: 'Manrope', sans-serif;
        }

        .vet-container {
          max-width: 1050px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .vet-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          animation: fadeUp 0.5s ease forwards;
          opacity: 0;
          flex-wrap: wrap;
          gap: 16px;
        }

        .vet-header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .vet-back-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          background-color: rgba(255,255,255,0.7);
          border-radius: 50%;
          text-decoration: none;
          color: #3A5A40;
          transition: background-color 0.2s;
        }

        .vet-back-btn:hover {
          background-color: rgba(255,255,255,0.9);
        }

        .vet-header-title h1 {
          margin: 0;
          font-size: clamp(1.3rem, 3vw, 1.6rem);
          font-weight: 700;
          color: #2d3a2e;
        }

        .vet-header-title p {
          margin: 0;
          font-size: 13px;
          color: #6a7a6c;
        }

        .vet-stats {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .vet-stat-pill {
          background-color: rgba(255,255,255,0.7);
          border-radius: 12px;
          padding: 8px 16px;
          text-align: center;
          backdrop-filter: blur(8px);
        }

        .vet-stat-value {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
        }

        .vet-stat-label {
          margin: 0;
          font-size: 11px;
          color: #6a7a6c;
        }

        .vet-controls {
          background-color: rgba(255,255,255,0.82);
          backdrop-filter: blur(8px);
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.9);
          box-shadow: 0 2px 16px rgba(58,90,64,0.07);
          padding: 16px 20px;
          display: flex;
          gap: 12px;
          align-items: center;
          animation: fadeUp 0.5s ease forwards;
          animation-delay: 0.1s;
          opacity: 0;
          flex-wrap: wrap;
        }

        .vet-search {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 10px;
          background-color: rgba(88,129,87,0.06);
          border-radius: 12px;
          padding: 10px 14px;
          min-width: 200px;
        }

        .vet-search input {
          border: none;
          background: transparent;
          font-size: 13px;
          color: #2d3a2e;
          width: 100%;
          font-family: 'Manrope', sans-serif;
          outline: none;
        }

        .vet-filter-tabs {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .vet-filter-tab {
          padding: 8px 16px;
          border-radius: 100px;
          border: none;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          font-family: 'Manrope', sans-serif;
          background-color: rgba(88,129,87,0.1);
          color: #588157;
          transition: all 0.2s;
        }

        .vet-filter-tab:hover {
          background-color: rgba(88,129,87,0.2);
        }

        .vet-filter-tab.active {
          background-color: #588157;
          color: white;
        }

        .vet-table-container {
          background-color: rgba(255,255,255,0.82);
          backdrop-filter: blur(8px);
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.9);
          box-shadow: 0 2px 16px rgba(58,90,64,0.07);
          padding: 24px;
          animation: fadeUp 0.5s ease forwards;
          animation-delay: 0.2s;
          opacity: 0;
          overflow-x: auto;
        }

        .vet-table-header {
          display: grid;
          grid-template-columns: 2fr 2fr 1.5fr 1fr 1fr 1.2fr;
          gap: 12px;
          padding: 0 12px 12px;
          border-bottom: 1px solid rgba(0,0,0,0.06);
          margin-bottom: 8px;
          min-width: 700px;
        }

        .vet-table-header span {
          font-size: 11px;
          font-weight: 700;
          color: #8a9a8c;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .vet-table-row {
          display: grid;
          grid-template-columns: 2fr 2fr 1.5fr 1fr 1fr 1.2fr;
          gap: 12px;
          padding: 14px 12px;
          border-radius: 12px;
          align-items: center;
          min-width: 700px;
          transition: background-color 0.15s;
          cursor: pointer;
        }

        .vet-table-row:nth-child(even) {
          background-color: rgba(88,129,87,0.04);
        }

        .vet-table-row:hover {
          background-color: rgba(88,129,87,0.08);
        }

        .vet-patient-cell {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .vet-patient-cell img {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid rgba(88,129,87,0.15);
        }

        .vet-patient-info p:first-child {
          margin: 0;
          font-weight: 700;
          font-size: 14px;
          color: #2d3a2e;
        }

        .vet-patient-info p:last-child {
          margin: 0;
          font-size: 11px;
          color: #8a9a8c;
        }

        .vet-owner-cell {
          font-size: 13px;
          color: #2d3a2e;
          font-weight: 500;
        }

        .vet-date-cell p {
          margin: 0;
          font-size: 13px;
          color: #2d3a2e;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .vet-date-cell p:last-child {
          margin-top: 2px;
          font-size: 12px;
          color: #8a9a8c;
        }

        .vet-duration-cell {
          font-size: 13px;
          color: #2d3a2e;
          font-weight: 500;
        }

        .vet-status-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 20px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          width: fit-content;
        }

        .vet-actions-cell {
          display: flex;
          gap: 6px;
          align-items: center;
        }

        .vet-action-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 6px 12px;
          border-radius: 8px;
          border: none;
          font-size: 12px;
          font-weight: 600;
          font-family: 'Manrope', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
        }

        .vet-action-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .vet-accept-btn {
          background-color: #588157;
          color: white;
        }

        .vet-accept-btn:hover:not(:disabled) {
          background-color: #3A5A40;
        }

        .vet-reject-btn {
          background-color: rgba(192, 57, 43, 0.1);
          color: #c0392b;
        }

        .vet-reject-btn:hover:not(:disabled) {
          background-color: rgba(192, 57, 43, 0.2);
        }

        .vet-view-btn {
          background-color: rgba(88,129,87,0.1);
          color: #588157;
          padding: 6px;
          border-radius: 8px;
        }

        .vet-view-btn:hover:not(:disabled) {
          background-color: rgba(88,129,87,0.2);
        }

        .vet-empty {
          text-align: center;
          color: #888;
          padding: 32px 0;
          font-size: 14px;
        }

        .vet-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 40px 0;
          color: #6a7a6c;
          font-size: 14px;
        }

        .vet-error {
          text-align: center;
          color: #c0392b;
          padding: 32px 0;
          font-size: 14px;
          white-space: pre-wrap;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(0,0,0,0.45);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 16px;
          animation: fadeIn 0.2s ease;
        }

        .detail-modal {
          background-color: rgba(255,255,255,0.95);
          backdrop-filter: blur(20px);
          border-radius: 24px;
          border: 1px solid rgba(255,255,255,0.9);
          box-shadow: 0 20px 60px rgba(0,0,0,0.15);
          width: 100%;
          max-width: 560px;
          max-height: 90vh;
          overflow-y: auto;
          animation: slideUp 0.3s ease;
          position: relative;
        }

        .detail-modal-close {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 34px;
          height: 34px;
          border-radius: 10px;
          border: none;
          background-color: rgba(0,0,0,0.05);
          color: #555;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 0.2s;
        }

        .detail-modal-close:hover {
          background-color: rgba(0,0,0,0.1);
        }

        .detail-modal-header {
          padding: 28px 28px 20px;
          border-bottom: 1px solid rgba(0,0,0,0.06);
        }

        .detail-modal-pet-row {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .detail-modal-pet-img {
          width: 64px;
          height: 64px;
          border-radius: 18px;
          object-fit: cover;
          border: 3px solid rgba(88,129,87,0.15);
        }

        .detail-modal-pet-title h2 {
          margin: 0 0 4px;
          font-size: 20px;
          font-weight: 700;
          color: #2d3a2e;
        }

        .detail-modal-pet-title p {
          margin: 0;
          font-size: 13px;
          color: #6a7a6c;
        }

        .detail-modal-body {
          padding: 20px 28px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .detail-section {
          background-color: rgba(88,129,87,0.04);
          border-radius: 16px;
          padding: 16px 18px;
        }

        .detail-section-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 700;
          color: #588157;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin: 0 0 12px;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .detail-item {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .detail-item-label {
          font-size: 11px;
          color: #8a9a8c;
          font-weight: 500;
        }

        .detail-item-value {
          font-size: 14px;
          color: #2d3a2e;
          font-weight: 600;
        }

        .detail-edit-row {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .detail-input {
          width: 70px;
          padding: 6px 10px;
          border: 1.5px solid rgba(88,129,87,0.2);
          border-radius: 8px;
          font-family: 'Manrope', sans-serif;
          font-size: 14px;
          font-weight: 600;
          color: #2d3a2e;
          text-align: center;
          outline: none;
        }

        .detail-input:focus {
          border-color: #588157;
        }

        .detail-input.time {
          width: 90px;
        }

        .detail-actions {
          display: flex;
          gap: 6px;
        }

        .detail-action-btn {
          padding: 6px 10px;
          border-radius: 8px;
          border: none;
          font-size: 12px;
          font-weight: 600;
          font-family: 'Manrope', sans-serif;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }

        .detail-save {
          background-color: #588157;
          color: white;
        }

        .detail-save:hover {
          background-color: #3A5A40;
        }

        .detail-cancel {
          background-color: rgba(0,0,0,0.05);
          color: #555;
        }

        .detail-cancel:hover {
          background-color: rgba(0,0,0,0.08);
        }

        .detail-edit-icon {
          background: none;
          border: none;
          color: #588157;
          cursor: pointer;
          padding: 4px;
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          margin-left: 6px;
        }

        .detail-edit-icon:hover {
          background-color: rgba(88,129,87,0.1);
        }

        .detail-notes {
          font-size: 13px;
          color: #2d3a2e;
          line-height: 1.6;
          margin: 0;
          white-space: pre-wrap;
        }

        .detail-modal-actions {
          padding: 0 28px 28px;
          display: flex;
          gap: 10px;
        }

        .detail-modal-btn {
          flex: 1;
          padding: 12px;
          border-radius: 12px;
          border: none;
          font-size: 14px;
          font-weight: 600;
          font-family: 'Manrope', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }

        .detail-modal-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .detail-accept-btn {
          background-color: #588157;
          color: white;
        }

        .detail-accept-btn:hover:not(:disabled) {
          background-color: #3A5A40;
        }

        .detail-reject-btn {
          background-color: rgba(192, 57, 43, 0.1);
          color: #c0392b;
        }

        .detail-reject-btn:hover:not(:disabled) {
          background-color: rgba(192, 57, 43, 0.2);
        }

        .reject-modal {
          background-color: rgba(255,255,255,0.95);
          backdrop-filter: blur(16px);
          border-radius: 24px;
          border: 1px solid rgba(255,255,255,0.9);
          box-shadow: 0 20px 60px rgba(0,0,0,0.15);
          width: 100%;
          max-width: 420px;
          padding: 28px;
          animation: slideUp 0.3s ease;
        }

        .reject-modal-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }

        .reject-modal-icon {
          width: 44px;
          height: 44px;
          border-radius: 14px;
          background-color: rgba(192, 57, 43, 0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #c0392b;
        }

        .reject-modal-header h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
          color: #2d3a2e;
        }

        .reject-modal-subtitle {
          margin: 0 0 20px 56px;
          font-size: 13px;
          color: #6a7a6c;
        }

        .reject-modal-pet {
          background-color: rgba(88,129,87,0.06);
          border-radius: 12px;
          padding: 12px 16px;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .reject-modal-pet img {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid rgba(88,129,87,0.15);
        }

        .reject-modal-pet-info p {
          margin: 0;
        }

        .reject-modal-pet-info p:first-child {
          font-weight: 700;
          font-size: 14px;
          color: #2d3a2e;
        }

        .reject-modal-pet-info p:last-child {
          font-size: 12px;
          color: #8a9a8c;
        }

        .reject-modal-label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          color: #2d3a2e;
          margin-bottom: 8px;
        }

        .reject-modal-textarea {
          width: 100%;
          min-height: 100px;
          padding: 12px 14px;
          border: 1.5px solid rgba(88,129,87,0.15);
          border-radius: 12px;
          font-family: 'Manrope', sans-serif;
          font-size: 13px;
          color: #2d3a2e;
          background-color: rgba(88,129,87,0.03);
          resize: vertical;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s;
        }

        .reject-modal-textarea:focus {
          border-color: #588157;
          background-color: white;
        }

        .reject-modal-textarea::placeholder {
          color: #aaa;
        }

        .reject-modal-actions {
          display: flex;
          gap: 10px;
          margin-top: 20px;
        }

        .reject-modal-btn {
          flex: 1;
          padding: 12px;
          border-radius: 12px;
          border: none;
          font-size: 14px;
          font-weight: 600;
          font-family: 'Manrope', sans-serif;
          cursor: pointer;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }

        .reject-modal-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .reject-modal-cancel {
          background-color: rgba(0,0,0,0.05);
          color: #555;
        }

        .reject-modal-cancel:hover:not(:disabled) {
          background-color: rgba(0,0,0,0.08);
        }

        .reject-modal-submit {
          background-color: #c0392b;
          color: white;
        }

        .reject-modal-submit:hover:not(:disabled) {
          background-color: #a93226;
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .animate-spin {
          animation: spin 1s linear infinite;
        }

        @media (max-width: 968px) {
          .vet-table-header,
          .vet-table-row {
            grid-template-columns: 2fr 2fr 1.5fr 1fr 1fr;
          }

          .vet-table-header span:last-child,
          .vet-table-row > *:last-child {
            display: none;
          }
        }

        @media (max-width: 768px) {
          .vet-patients-page {
            padding: 80px 16px 24px;
            margin-top: -60px;
          }

          .vet-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .vet-controls {
            flex-direction: column;
            align-items: stretch;
          }

          .vet-search {
            width: 100%;
          }

          .vet-filter-tabs {
            width: 100%;
            overflow-x: auto;
            flex-wrap: nowrap;
            padding-bottom: 4px;
          }

          .vet-table-container {
            padding: 16px;
            border-radius: 16px;
          }

          .detail-modal {
            max-width: 100%;
            border-radius: 20px 20px 0 0;
            max-height: 85vh;
            align-self: flex-end;
          }

          .detail-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 640px) {
          .vet-table-header,
          .vet-table-row {
            grid-template-columns: 2fr 1.5fr 1fr;
            min-width: 400px;
          }

          .vet-table-header span:nth-child(2),
          .vet-table-row > *:nth-child(2) {
            display: none;
          }
        }

        @media (max-width: 480px) {
          .vet-table-header,
          .vet-table-row {
            grid-template-columns: 2fr 1fr 0.8fr;
            min-width: 320px;
            gap: 8px;
            padding: 12px 8px;
          }

          .vet-patient-cell img {
            width: 32px;
            height: 32px;
          }

          .vet-patient-info p:first-child {
            font-size: 13px;
          }

          .vet-status-badge {
            font-size: 10px;
            padding: 3px 8px;
          }
        }

        @media (hover: none) and (pointer: coarse) {
          .vet-filter-tab,
          .vet-back-btn,
          .vet-action-btn,
          .reject-modal-btn,
          .detail-modal-btn,
          .detail-action-btn {
            min-height: 44px;
          }

          .vet-table-row:hover {
            background-color: transparent;
          }

          .vet-table-row:nth-child(even):hover {
            background-color: rgba(88,129,87,0.04);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .vet-header,
          .vet-controls,
          .vet-table-container,
          .modal-overlay,
          .reject-modal,
          .detail-modal {
            animation: none;
            opacity: 1;
          }

          .vet-table-row {
            transition: none;
          }
        }

        .preview-container {
          position: relative;
          max-width: 90vw;
          max-height: 90vh;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: slideUp 0.3s ease;
        }

        .preview-img {
          max-width: 100%;
          max-height: 90vh;
          object-fit: contain;
          border-radius: 12px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        }

        .clickable-img {
          cursor: zoom-in;
          transition: transform 0.2s, opacity 0.2s;
        }

        .clickable-img:hover {
          transform: scale(1.02);
          opacity: 0.9;
        }
      `}</style>

      <div className="vet-container">
        <div className="vet-header">
          <div className="vet-header-left">
            <Link to='/vet/profile' className="vet-back-btn">
              <ArrowLeft size={18} />
            </Link>
            <div className="vet-header-title">
              <h1>Patient List</h1>
              <p>{activeCount} active bookings</p>
            </div>
          </div>

          <div className="vet-stats">
            {[
              { label: 'Total', value: appointments.length, color: '#2d3a2e' },
              { label: 'Accepted', value: appointments.filter(p => p.status === 'accepted').length, color: '#2563EB' },
              { label: 'Pending', value: appointments.filter(p => p.status === 'pending').length, color: '#D4830A' },
            ].map((s, i) => (
              <div key={i} className="vet-stat-pill">
                <p className="vet-stat-value" style={{ color: s.color }}>{s.value}</p>
                <p className="vet-stat-label">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="vet-controls">
          <div className="vet-search">
            <Search size={15} color='#888' />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder='Search by pet name, owner, or breed...'
            />
          </div>
          <div className="vet-filter-tabs">
            {['all', 'pending', 'accepted', 'declined', 'cancelled'].map(f => (
              <button key={f} onClick={() => setFilter(f)} className={`vet-filter-tab ${filter === f ? 'active' : ''}`}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="vet-table-container">
          {loading ? (
            <div className="vet-loading">
              <Loader2 size={18} className="animate-spin" />
              <span>Loading appointments...</span>
            </div>
          ) : error ? (
            <div className="vet-error">
              <p>{error}</p>
            </div>
          ) : (
            <>
              <div className="vet-table-header">
                {['Patient', 'Owner', 'Date & Time', 'Duration', 'Status', 'Actions'].map(h => (
                  <span key={h}>{h}</span>
                ))}
              </div>

              {filtered.length === 0 ? (
                <p className="vet-empty">No patients found.</p>
              ) : (
                filtered.map((appt) => {
                  const cfg = statusConfig[appt.status] || statusConfig.pending
                  const pet = getPetData(appt)
                  const owner = getOwnerData(appt)

                  return (
                    <div key={appt._id} className="vet-table-row" onClick={() => openDetailModal(appt)}>
                      <div className="vet-patient-cell">
                        <img src={pet.image} alt={pet.name} onError={(e) => { e.target.src = DEFAULT_AVATAR }} />
                        <div className="vet-patient-info">
                          <p>{pet.name}</p>
                          <p>{pet.species}</p>
                        </div>
                      </div>

                      <div className="vet-owner-cell">{owner.name}</div>

                      <div className="vet-date-cell">
                        <p><Calendar size={11} color='#588157' /> {formatDate(appt.date)}</p>
                        <p><Clock size={11} color='#8a9a8c' /> {formatTime(appt.date)}</p>
                      </div>

                      <div className="vet-duration-cell">{appt.duration || 30} min</div>

                      <span className="vet-status-badge" style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                        {cfg.icon} {cfg.label}
                      </span>

                      <div className="vet-actions-cell" onClick={e => e.stopPropagation()}>
                        {appt.status === 'pending' ? (
                          <>
                            <button 
                              className="vet-action-btn vet-accept-btn"
                              onClick={() => handleAccept(appt._id)}
                              disabled={actionLoading[appt._id] === 'accept'}
                            >
                              {actionLoading[appt._id] === 'accept' ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <Check size={14} />
                              )}
                              Accept
                            </button>
                            <button 
                              className="vet-action-btn vet-reject-btn"
                              onClick={() => openRejectModal(appt)}
                            >
                              <X size={14} />
                              Reject
                            </button>
                          </>
                        ) : (
                          <button 
                            className="vet-action-btn vet-view-btn"
                            onClick={() => openDetailModal(appt)}
                          >
                            <Eye size={14} />
                            View
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {detailModalOpen && selectedAppt && selectedPet && selectedOwner && (
        <div className="modal-overlay" onClick={(e) => {
          if (e.target === e.currentTarget) closeDetailModal()
        }}>
          <div className="detail-modal">
            <button className="detail-modal-close" onClick={closeDetailModal}>
              <CloseIcon size={18} />
            </button>

            <div className="detail-modal-header">
              <div className="detail-modal-pet-row">
                <img 
                  className="detail-modal-pet-img clickable-img" 
                  src={selectedPet.image} 
                  alt={selectedPet.name}
                  onClick={() => setPreviewImage(selectedPet.image)}
                  onError={(e) => { e.target.src = DEFAULT_AVATAR }}
                  title="Click to view full size"
                />
                <div className="detail-modal-pet-title">
                  <h2>{selectedPet.name}</h2>
                  <p>{selectedPet.species} {selectedPet.age ? `· ${selectedPet.age}` : ''} {selectedPet.gender ? `· ${selectedPet.gender}` : ''}</p>
                </div>
              </div>
            </div>

            <div className="detail-modal-body">
              <div className="detail-section">
                <p className="detail-section-title">
                  <Stethoscope size={14} /> Appointment Status
                </p>
                <span className="vet-status-badge" style={{ backgroundColor: selectedStatus.bg, color: selectedStatus.color }}>
                  {selectedStatus.icon} {selectedStatus.label}
                </span>
                {selectedAppt.status === 'declined' && (selectedAppt.rejectionReason || selectedAppt.reason) && (
                  <p style={{ margin: '10px 0 0', fontSize: '13px', color: '#c0392b', background: 'rgba(192,57,43,0.06)', padding: '10px 12px', borderRadius: '10px' }}>
                    <strong>Rejection Reason:</strong> {selectedAppt.rejectionReason || selectedAppt.reason}
                  </p>
                )}
                {selectedAppt.status !== 'declined' && (selectedAppt.reason || selectedAppt.type) && (
                  <p style={{ margin: '10px 0 0', fontSize: '13px', color: '#2d3a2e', background: 'rgba(88,129,87,0.06)', padding: '10px 12px', borderRadius: '10px' }}>
                    <strong>{selectedAppt.type ? `Type: ${selectedAppt.type.charAt(0).toUpperCase() + selectedAppt.type.slice(1)}` : 'Note'}:</strong> {selectedAppt.reason || 'No additional details'}
                  </p>
                )}
              </div>

              <div className="detail-section">
                <p className="detail-section-title">
                  <Calendar size={14} /> Schedule
                </p>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-item-label">Date & Time</span>
                    <span className="detail-item-value" style={{ display: 'flex', alignItems: 'center' }}>
                      {isEditingTime ? (
                        <div className="detail-edit-row">
                          <input
                            type="time"
                            className="detail-input time"
                            value={editTime}
                            onChange={e => setEditTime(e.target.value)}
                            autoFocus
                          />
                          <div className="detail-actions">
                            <button 
                              className="detail-action-btn detail-save"
                              onClick={handleTimeSave}
                              disabled={timeLoading}
                            >
                              {timeLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                            </button>
                            <button 
                              className="detail-action-btn detail-cancel"
                              onClick={() => { 
                                setIsEditingTime(false)
                                const dateObj = new Date(selectedAppt.date)
                                const hours = String(dateObj.getHours()).padStart(2, '0')
                                const minutes = String(dateObj.getMinutes()).padStart(2, '0')
                                setEditTime(`${hours}:${minutes}`)
                              }}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {formatDateTime(selectedAppt.date)}
                          <button 
                            className="detail-edit-icon"
                            onClick={() => setIsEditingTime(true)}
                            title="Edit time"
                          >
                            <Pencil size={14} />
                          </button>
                        </>
                      )}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-item-label">Duration</span>
                    <span className="detail-item-value" style={{ display: 'flex', alignItems: 'center' }}>
                      {isEditingDuration ? (
                        <div className="detail-edit-row">
                          <input
                            type="number"
                            className="detail-input"
                            value={editDuration}
                            onChange={e => setEditDuration(e.target.value)}
                            min={5}
                            step={5}
                            autoFocus
                          />
                          <span style={{ fontSize: '13px', color: '#6a7a6c' }}>min</span>
                          <div className="detail-actions">
                            <button 
                              className="detail-action-btn detail-save"
                              onClick={handleDurationSave}
                              disabled={durationLoading}
                            >
                              {durationLoading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                            </button>
                            <button 
                              className="detail-action-btn detail-cancel"
                              onClick={() => { setIsEditingDuration(false); setEditDuration(selectedAppt.duration || 30) }}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          {selectedAppt.duration || 30} minutes
                          <button 
                            className="detail-edit-icon"
                            onClick={() => setIsEditingDuration(true)}
                            title="Edit duration"
                          >
                            <Pencil size={14} />
                          </button>
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {(selectedPet.age || selectedPet.gender || selectedPet.weight) && (
                <div className="detail-section">
                  <p className="detail-section-title">
                    <PawPrint size={14} /> Pet Details
                  </p>
                  <div className="detail-grid">
                    {selectedPet.age && (
                      <div className="detail-item">
                        <span className="detail-item-label">Age</span>
                        <span className="detail-item-value">{selectedPet.age}</span>
                      </div>
                    )}
                    {selectedPet.gender && (
                      <div className="detail-item">
                        <span className="detail-item-label">Gender</span>
                        <span className="detail-item-value">{selectedPet.gender}</span>
                      </div>
                    )}
                    {selectedPet.weight && (
                      <div className="detail-item">
                        <span className="detail-item-label">Weight</span>
                        <span className="detail-item-value">{selectedPet.weight} kg</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="detail-section">
                <p className="detail-section-title">
                  <User size={14} /> Owner Information
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
                  <img 
                    src={selectedOwner.avatar} 
                    alt={selectedOwner.name}
                    className="clickable-img"
                    onClick={() => setPreviewImage(selectedOwner.avatar)}
                    style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(88,129,87,0.15)' }}
                    onError={(e) => { e.target.src = DEFAULT_AVATAR }}
                  />
                  <div>
                    <p style={{ margin: 0, fontWeight: 700, fontSize: '15px', color: '#2d3a2e' }}>{selectedOwner.name}</p>
                    <p style={{ margin: 0, fontSize: '12px', color: '#8a9a8c' }}>{selectedOwner.email}</p>
                  </div>
                </div>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-item-label">Name</span>
                    <span className="detail-item-value">{selectedOwner.name}</span>
                  </div>
                  {selectedOwner.phone && (
                    <div className="detail-item">
                      <span className="detail-item-label">Phone</span>
                      <span className="detail-item-value">{selectedOwner.phone}</span>
                    </div>
                  )}
                  {selectedOwner.address && (
                    <div className="detail-item" style={{ gridColumn: '1 / -1' }}>
                      <span className="detail-item-label">Address</span>
                      <span className="detail-item-value">{selectedOwner.address}</span>
                    </div>
                  )}
                </div>
              </div>

              {(selectedPet.notes || selectedAppt.notes || selectedAppt.description) && (
                <div className="detail-section">
                  <p className="detail-section-title">
                    <FileText size={14} /> Notes
                  </p>
                  {selectedAppt.notes && (
                    <p className="detail-notes" style={{ marginBottom: (selectedAppt.description || selectedPet.notes) ? 10 : 0 }}>
                      <strong>Appointment Notes:</strong> {selectedAppt.notes}
                    </p>
                  )}
                  {selectedAppt.description && (
                    <p className="detail-notes" style={{ marginBottom: selectedPet.notes ? 10 : 0 }}>
                      <strong>Description:</strong> {selectedAppt.description}
                    </p>
                  )}
                  {selectedPet.notes && (
                    <p className="detail-notes">
                      <strong>Pet History:</strong> {selectedPet.notes}
                    </p>
                  )}
                </div>
              )}
            </div>

            {selectedAppt.status === 'pending' && (
              <div className="detail-modal-actions">
                <button 
                  className="detail-modal-btn detail-accept-btn"
                  onClick={() => { handleAccept(selectedAppt._id); closeDetailModal() }}
                  disabled={actionLoading[selectedAppt._id] === 'accept'}
                >
                  {actionLoading[selectedAppt._id] === 'accept' ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Check size={16} />
                  )}
                  Accept Appointment
                </button>
                <button 
                  className="detail-modal-btn detail-reject-btn"
                  onClick={() => { closeDetailModal(); openRejectModal(selectedAppt) }}
                >
                  <X size={16} />
                  Decline
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectModalOpen && selectedAppt && (
        <div className="modal-overlay" onClick={(e) => {
          if (e.target === e.currentTarget) closeRejectModal()
        }}>
          <div className="reject-modal">
            <div className="reject-modal-header">
              <div className="reject-modal-icon">
                <XCircle size={22} />
              </div>
              <h3>Decline Appointment</h3>
            </div>
            <p className="reject-modal-subtitle">Please provide a reason for the rejection</p>
            
            <div className="reject-modal-pet">
              <img 
                src={getPetData(selectedAppt).image} 
                alt={getPetData(selectedAppt).name} 
                onError={(e) => { e.target.src = DEFAULT_AVATAR }}
              />
              <div className="reject-modal-pet-info">
                <p>{getPetData(selectedAppt).name}</p>
                <p>{getOwnerData(selectedAppt).name} · {formatDate(selectedAppt.date)}</p>
              </div>
            </div>

            <label className="reject-modal-label">Reason for rejection</label>
            <textarea
              className="reject-modal-textarea"
              placeholder="e.g., Schedule conflict, not accepting new patients, etc."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              autoFocus
            />

            <div className="reject-modal-actions">
              <button 
                className="reject-modal-btn reject-modal-cancel"
                onClick={closeRejectModal}
                disabled={rejectLoading}
              >
                Cancel
              </button>
              <button 
                className="reject-modal-btn reject-modal-submit"
                onClick={handleRejectSubmit}
                disabled={!rejectionReason.trim() || rejectLoading}
              >
                {rejectLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Send size={16} />
                )}
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview Modal */}
      {previewImage && (
        <div className="modal-overlay" style={{ zIndex: 1100 }} onClick={() => setPreviewImage(null)}>
          <div className="preview-container" onClick={e => e.stopPropagation()}>
            <button className="detail-modal-close" onClick={() => setPreviewImage(null)} style={{ top: -10, right: -10, backgroundColor: 'white', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
              <CloseIcon size={20} />
            </button>
            <img src={previewImage} alt="Preview" className="preview-img" />
          </div>
        </div>
      )}
    </div>
  )
}

export default VetPatients