import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Plus, LogOut, Camera, MapPin, Briefcase, FileText, CreditCard, Save, Phone, MessageCircle,ArrowLeft } from 'lucide-react'
import '@fontsource/manrope'
import '@fontsource/sail'
import { useUser } from "../components/UserContext";
import { getImageUrl } from "../utils/getImageUrl";

const cardStyle = {
  backgroundColor: 'rgba(255,255,255,0.75)',
  backdropFilter: 'blur(10px)',
  borderRadius: '20px',
  border: '1px solid rgba(255,255,255,0.9)',
  boxShadow: '0 2px 20px rgba(58,90,64,0.08)',
}

const inputStyle = {
  width: '100%',
  padding: '11px 14px',
  borderRadius: '12px',
  border: '1px solid rgba(58,90,64,0.2)',
  backgroundColor: 'rgba(255,255,255,0.8)',
  fontSize: '13px',
  color: '#2d3a2e',
  fontFamily: 'Manrope, sans-serif',
  boxSizing: 'border-box',
  outline: 'none',
  transition: 'border-color 0.2s',
}

const roleLabel = {
  user: "User",
  veterinarian: "Vet",
  petshop: "Pet Shop",
  admin: "Admin",
};

const formatCardNumber = (v) => v.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim()
const formatExpiry = (v) => { 
  const d = v.replace(/\D/g,'').slice(0,4); 
  return d.length > 2 ? d.slice(0,2)+'/'+d.slice(2) : d 
}

const EditProfile = () => {
  const { user, updateUser, logout } = useUser()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      const storedUser = JSON.parse(localStorage.getItem("user") || "null");
      if (storedUser) {
        updateUser(storedUser);
      } else if (!localStorage.getItem("token")) {
        navigate("/login");
      }
    }
  }, [user, navigate, updateUser]);

  const [form, setForm] = useState({
    displayName: "",
    location: "",
    jobTitle: "",
    bio: "",
    cardNumber: "",
    cardExpiry: "",
    cardCvv: "",
    cardHolderName: "",
    phone: "",
    telegram: "",
    licenseNumber: "",
  });

  const [photo, setPhoto] = useState(null);
  const [activeNav, setActiveNav] = useState("Personal Info");
  const [licenseCertFile, setLicenseCertFile] = useState(null);
  const [idDocFile, setIdDocFile] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const photoRef = useRef();
  const licenseCertRef = useRef();
  const idDocRef = useRef();

  const userId = user?._id || user?.id

  useEffect(() => {
    if (!user && !localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    if (user) {
      setForm({
        displayName: user.name || "",
        location: user.location || user.address || "",
        jobTitle: user.specialty || user.shopName || "",
        bio: user.bio || "",
        cardNumber: user.cardNumber || "",
        cardExpiry: user.cardExpiry || "",
        cardCvv: user.cardCvv || "",
        cardHolderName: user.cardHolderName || "",
        phone: user.phone || "",
        telegram: user.telegram || "",
        licenseNumber: user.licenseNumber || "",
      });
      setPhoto(user.image || null);
    }
  }, [user, navigate]);

  const handleChange = (field) => (e) => {
    let value = e.target.value
    
    if (field === 'cardNumber') {
      value = formatCardNumber(value)
    } else if (field === 'cardExpiry') {
      value = formatExpiry(value)
    } else if (field === 'cardCvv') {
      value = value.replace(/\D/g,'').slice(0,4)
    }
    
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) setPhoto(URL.createObjectURL(file))
  }
const handleBack = () => {
    if (!user) return;
    
    switch (user.role) {
      case 'veterinarian':
        navigate('/vet/profile');
        break;
      case 'petshop':
        navigate('/petshop/profile');
        break;
      case 'admin':
        navigate('/admin');
        break;
      default:
        navigate('/profile');
    }
  };

  const handleSave = async () => {
    setError("");
    const token = localStorage.getItem("token");
    const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
    const userId = savedUser?._id || savedUser?.id;
    if (!token || !userId) return;

    const name = form.displayName.trim();
    const payload = { name, bio: form.bio };

    if (user.role === "veterinarian") {
      payload.specialty = form.jobTitle;
      payload.address = form.location;
      payload.licenseNumber = form.licenseNumber;
    } else if (user.role === "petshop") {
      payload.shopName = form.jobTitle;
      payload.address = form.location;
      payload.cardNumber = form.cardNumber.replace(/\s/g, '');
      payload.cardExpiry = form.cardExpiry;
      payload.cardCvv = form.cardCvv;
      payload.cardHolderName = form.cardHolderName;
    } else {
      payload.location = form.location;
    }

    // Phone & telegram for EVERYONE
    payload.phone = form.phone;
    payload.telegram = form.telegram;

    const endpoints = {
      veterinarian: `http://localhost:3000/api/veterinarians/${userId}`,
      petshop: `http://localhost:3000/api/petshops/${userId}`,
      user: `http://localhost:3000/api/users/${userId}`,
    };
    const endpoint = endpoints[user.role] || endpoints.user;

    try {
      const formData = new FormData();
      Object.keys(payload).forEach(key => {
        if (payload[key] != null) formData.append(key, payload[key]);
      });
      
      if (photoRef.current?.files[0]) formData.append("image", photoRef.current.files[0]);
      if (licenseCertRef.current?.files[0]) formData.append("licenseCertificate", licenseCertRef.current.files[0]);
      if (idDocRef.current?.files[0]) formData.append("identificationDocument", idDocRef.current.files[0]);

      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (res.status === 401) {
        logout();
        navigate("/login");
        return;
      }

      if (res.status === 403) {
        setError("Permission denied — you can only edit your own profile.");
        return;
      }

      const data = await res.json();

      if (data.success) {
        const updated = data.data || {};
        updateUser({
          name: updated.name || payload.name,
          bio: updated.bio || payload.bio,
          location: updated.location || form.location,
          address: updated.address || form.location,
          specialty: updated.specialty || form.jobTitle,
          shopName: updated.shopName || form.jobTitle,
          image: updated.image || user.image,
          cardNumber: updated.cardNumber || form.cardNumber,
          cardExpiry: updated.cardExpiry || form.cardExpiry,
          cardCvv: updated.cardCvv || form.cardCvv,
          cardHolderName: updated.cardHolderName || form.cardHolderName,
          phone: updated.phone ?? form.phone,
          telegram: updated.telegram ?? form.telegram,
          licenseNumber: updated.licenseNumber ?? form.licenseNumber,
        });
        setPhoto(updated.image || user.image); 
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      } else {
        setError(data.message || "Save failed. Please try again.");
      }
    } catch (err) {
      console.error("Failed to save profile:", err);
      setError("Network error — could not reach the server.");
    }
  };

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const sideNavItems = [
    { icon: <User size={16} />, label: 'Personal Info' },
    
    { icon: <LogOut size={16} />, label: 'Log Out', danger: true },
  ]

  const handleNavClick = (item) => {
    if (item.danger) {
      handleLogout()
    } else if (item.label === 'Add Profile') {
      navigate('/register?mode=add')
    } else {
      setActiveNav(item.label)
    }
  }

  if (!user) {
    return (
      <div className="loading-screen">
        Loading...
      </div>
    )
  }

  const avatarSrc = getImageUrl(photo || user?.image || user?.profilePhoto) ||
    (user?.role === "veterinarian"
      ? "/vet-default.jpg"
      : user?.role === "petshop"
      ? "/petshop-default.jpg"
      : "/default-avatar.jpg");
  return (
    <div className="edit-profile-page" style={{marginTop:"-70px"}}>
      <style>{`
        .edit-profile-page {
          min-height: 100vh;
          background-color: #F5F2EC;
          background-image: radial-gradient(circle at 20% 50%, rgba(88,129,87,0.08) 0%, transparent 60%), 
                            radial-gradient(circle at 80% 20%, rgba(163,177,138,0.1) 0%, transparent 50%);
          padding: 40px clamp(16px, 4vw, 32px);
          box-sizing: border-box;
          font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .edit-container {
          max-width: 860px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 200px 1fr;
          gap: 20px;
          animation: fadeUp 0.5s ease forwards;
        }
        
        .loading-screen {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Manrope', sans-serif;
          color: #5a6a5c;
        }
        
        /* Sidebar */
        .sidebar {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .sidebar-card {
          background-color: rgba(255,255,255,0.75);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.9);
          box-shadow: 0 2px 20px rgba(58,90,64,0.08);
          padding: 20px;
          overflow: visible;
        }
        
        .sidebar-title {
          margin: 0 0 20px;
          font-size: 1.5rem;
          font-weight: 400;
          color: #2d3a2e;
          font-family: 'Sail', serif;
          font-style: italic;
        }
        
        .user-badge {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border-radius: 12px;
          border: 1px solid rgba(88,129,87,0.2);
          background-color: rgba(88,129,87,0.05);
          margin-bottom: 16px;
        }
        
        .user-badge img {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid rgba(88,129,87,0.3);
          flex-shrink: 0;
        }
        
        .user-info {
          flex: 1;
          min-width: 0;
        }
        
        .user-name {
          margin: 0;
          font-size: 12px;
          font-weight: 700;
          color: #2d3a2e;
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .user-role {
          margin: 0;
          font-size: 10px;
          color: #888;
        }
        
        .divider {
          height: 1px;
          background-color: rgba(88,129,87,0.1);
          margin-bottom: 12px;
        }
        
        .nav-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        
        .nav-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 14px;
          border-radius: 12px;
          border: none;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          text-align: left;
          transition: all 0.2s;
          background-color: transparent;
          color: #2d3a2e;
          width: 100%;
        }
        
        .nav-item:hover {
          background-color: rgba(88,129,87,0.08);
        }
        
        .nav-item.active {
          background-color: #3A5A40;
          color: white;
        }
        
        .nav-item.danger {
          color: #c0392b;
        }
        
        .nav-item.danger:hover {
          background-color: rgba(192,57,43,0.08);
        }
        
        /* Main Content */
        .main-content {
          background-color: rgba(255,255,255,0.75);
          backdrop-filter: blur(10px);
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.9);
          box-shadow: 0 2px 20px rgba(58,90,64,0.08);
          padding: 32px;
        }
        
        .page-header {
          margin-bottom: 28px;
        }
        
        .page-title {
          margin: 0 0 4px;
          font-size: 2rem;
          font-weight: 400;
          color: #2d3a2e;
          font-family: 'Sail', serif;
          font-style: italic;
        }
        
        .page-subtitle {
          margin: 0;
          font-size: 13px;
          color: #8a9a8c;
        }
        
        .error-banner {
          padding: 12px 16px;
          border-radius: 12px;
          background-color: rgba(192,57,43,0.08);
          border: 1px solid rgba(192,57,43,0.25);
          color: #c0392b;
          font-size: 13px;
          margin-bottom: 20px;
        }
        
        /* Avatar Upload */
        .avatar-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 28px;
        }
        
        .avatar-upload {
          position: relative;
          cursor: pointer;
        }
        
        .avatar-preview {
          width: 90px;
          height: 90px;
          border-radius: 50%;
          border: 3px solid rgba(88,129,87,0.4);
          overflow: hidden;
          background-color: #e8e5de;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .avatar-preview img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .avatar-placeholder {
          color: #aaa;
        }
        
        .camera-icon {
          position: absolute;
          bottom: 2px;
          right: 2px;
          width: 26px;
          height: 26px;
          background-color: #588157;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid white;
        }
        
        .avatar-hint {
          margin: 8px 0 0;
          font-size: 11px;
          color: #aaa;
        }
        
        /* Verification Banner */
        .verification-banner {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          padding: 14px 16px;
          border-radius: 14px;
          margin-bottom: 24px;
        }
        
        .verification-banner.approved {
          background-color: rgba(88,129,87,0.1);
          border: 1px solid rgba(88,129,87,0.3);
        }
        
        .verification-banner.rejected {
          background-color: rgba(192,57,43,0.08);
          border: 1px solid rgba(192,57,43,0.25);
        }
        
        .verification-banner.pending {
          background-color: rgba(212,131,10,0.08);
          border: 1px solid rgba(212,131,10,0.25);
        }
        
        .verification-icon {
          font-size: 18px;
          flex-shrink: 0;
        }
        
        .verification-content h4 {
          margin: 0 0 2px;
          font-size: 13px;
          font-weight: 700;
          color: #2d3a2e;
        }
        
        .verification-content p {
          margin: 0;
          font-size: 12px;
          color: #6a7a6c;
          line-height: 1.5;
        }
        
        /* Form */
        .form-grid {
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
        
        .form-label {
          font-size: 12px;
          font-weight: 600;
          color: #5a6a5c;
        }
        
        .input-wrapper {
          position: relative;
        }
        
        .input-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #aaa;
        }
        
        .form-input {
          width: 100%;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1px solid rgba(58,90,64,0.2);
          background-color: rgba(255,255,255,0.8);
          font-size: 13px;
          color: #2d3a2e;
          font-family: inherit;
          box-sizing: border-box;
          outline: none;
          transition: border-color 0.2s;
        }
        
        .form-input:focus {
          border-color: #588157;
        }
        
        .input-wrapper .form-input {
          padding-left: 36px;
        }
        
        textarea.form-input {
          resize: none;
          line-height: 1.6;
          min-height: 100px;
        }
        
        /* Card Section (PetShop) */
        .card-section {
          margin-top: 8px;
          padding: 20px;
          background-color: rgba(58,90,64,0.04);
          border-radius: 16px;
          border: 1.5px solid rgba(58,90,64,0.15);
          animation: fadeUp 0.4s ease;
        }
        
        .card-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 16px;
        }
        
        .card-header h3 {
          margin: 0;
          font-size: 14px;
          font-weight: 700;
          color: #3A5A40;
        }
        
        .card-hint {
          margin: 0 0 16px;
          font-size: 12px;
          color: #6a7a6c;
          line-height: 1.5;
        }
        
        /* Form Actions */
        .form-actions {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          padding-top: 8px;
          gap: 16px;
        }
        
        .id-upload {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        
        .id-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background-color: rgba(88,129,87,0.08);
          border: 1.5px dashed rgba(88,129,87,0.35);
          border-radius: 12px;
          padding: 10px 16px;
          cursor: pointer;
          font-size: 12px;
          color: #588157;
          font-weight: 600;
          font-family: inherit;
          transition: background-color 0.2s;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .id-btn:hover {
          background-color: rgba(88,129,87,0.12);
        }
        
        .id-hint {
          margin: 6px 0 0 2px;
          font-size: 11px;
          color: #aaa;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        
        .save-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background-color: #588157;
          color: white;
          border: none;
          border-radius: 100px;
          padding: 12px 28px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: background-color 0.2s;
          white-space: nowrap;
        }
        
        .save-btn:hover {
          background-color: #3A5A40;
        }
        
        /* Tablet Breakpoint */
        @media (max-width: 968px) {
          .edit-container {
            grid-template-columns: 180px 1fr;
            gap: 16px;
          }
          
          .main-content {
            padding: 24px;
          }
          
          .page-title {
            font-size: 1.75rem;
          }
        }
        
        /* Mobile Breakpoint */
        @media (max-width: 768px) {
          .edit-profile-page {
            padding: 20px 16px;
          }
          
          .edit-container {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          
          .sidebar {
            order: -1;
          }
          
          .sidebar-card {
            padding: 16px;
          }
          
          .sidebar-title {
            display: none;
          }
          
          .user-badge {
            margin-bottom: 12px;
          }
          
          .nav-list {
            flex-direction: row;
            flex-wrap: wrap;
            gap: 8px;
          }
          
          .nav-item {
            flex: 1;
            min-width: calc(50% - 4px);
            justify-content: center;
            padding: 12px;
          }
          
          .nav-item span {
            display: none;
          }
          
          .main-content {
            padding: 24px 20px;
          }
          
          .page-title {
            font-size: 1.5rem;
          }
          
          .form-row {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          
          .form-actions {
            flex-direction: column-reverse;
            align-items: stretch;
            gap: 12px;
          }
          
          .save-btn {
            width: 100%;
            justify-content: center;
          }
          
          .id-upload {
            width: 100%;
          }
          
          .id-btn {
            width: 100%;
            justify-content: center;
          }
          
          .card-section {
            padding: 16px;
          }
        }
        
        /* Small Mobile */
        @media (max-width: 380px) {
          .main-content {
            padding: 20px 16px;
          }
          
          .avatar-preview {
            width: 80px;
            height: 80px;
          }
          
          .page-title {
            font-size: 1.35rem;
          }
        }
          .back-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          color: #588157;
          font-family: 'Manrope', sans-serif;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          padding: 6px 0;
          margin-bottom: 12px;
          transition: color 0.2s;
        }
        
        .back-btn:hover {
          color: #3A5A40;
        }
        
        .page-header-with-back {
          margin-bottom: 28px;
        }
        
        /* Touch devices */
        @media (hover: none) and (pointer: coarse) {
          .form-input {
            font-size: 16px; /* Prevent zoom on iOS */
          }
        }
      `}</style>

      <div className="edit-container">
        {/* SIDEBAR */}
        <div className="sidebar">
          <div className="sidebar-card">
            <h2 className="sidebar-title">Settings</h2>

            <div className="user-badge">
              <img
                src={avatarSrc}
                alt=""
              />
              <div className="user-info">
                <p className="user-name">{user.name}</p>
                <p className="user-role">{roleLabel[user.role] || user.role}</p>
              </div>
            </div>

            <div className="divider" />

            <div className="nav-list">
              {sideNavItems.map((item) => (
                <button
                  key={item.label}
                  className={`nav-item ${activeNav === item.label ? 'active' : ''} ${item.danger ? 'danger' : ''}`}
                  onClick={() => handleNavClick(item)}
                >
                  {item.icon} <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="main-content">
          <div className="page-header-with-back">
            <button className="back-btn" onClick={handleBack}>
              <ArrowLeft size={16} />
              Back to Profile
            </button>
            
            <div className="page-header">
              <h1 className="page-title">Edit Profile</h1>
              <p className="page-subtitle">Update your information and how you appear on the platform.</p>
            </div>
          </div>

          {error && (
            <div className="error-banner">
              {error}
            </div>
          )}

          <div className="avatar-section">
            <div className="avatar-upload" onClick={() => photoRef.current.click()}>
              <div className="avatar-preview">
                <img src={avatarSrc} alt="profile" />
              </div>
              <div className="camera-icon">
                <Camera size={12} color="white" />
              </div>
            </div>
            <input ref={photoRef} type="file" accept="image/*" onChange={handlePhotoChange} style={{ display: "none" }} />
            <p className="avatar-hint">JPG, GIF or PNG. Max size of 5MB</p>
          </div>

          {(user.role === 'veterinarian' || user.role === 'petshop') && (
            <div className={`verification-banner ${user.verificationStatus || 'pending'}`}>
              <span className="verification-icon">
                {user.verificationStatus === 'approved' ? '✅' : user.verificationStatus === 'rejected' ? '❌' : '⏳'}
              </span>
              <div className="verification-content">
                <h4>
                  {user.verificationStatus === 'approved' ? 'Account Verified' : 
                   user.verificationStatus === 'rejected' ? 'Verification Rejected' : 
                   'Pending Verification'}
                </h4>
                <p>
                  {user.verificationStatus === 'approved' ? 
                    'Your account is fully verified. All features are unlocked.' :
                    user.verificationStatus === 'rejected' ? 
                    'Your documents were rejected. Please re-upload valid documents below.' :
                    'Your documents are under review. Booking and posting will be unlocked once approved.'}
                </p>
              </div>
            </div>
          )}

          <div className="form-grid">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Display Name</label>
                <input 
                  value={form.displayName} 
                  onChange={handleChange('displayName')} 
                  className="form-input" 
                  placeholder='Your name' 
                />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <div className="input-wrapper">
                  <input 
                    value={form.location} 
                    onChange={handleChange('location')} 
                    className="form-input" 
                    placeholder='Your city' 
                  />
                  <MapPin size={14} className="input-icon" />
                </div>
              </div>
            </div>

            {/* Phone & Telegram — EVERYONE */}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div className="input-wrapper">
                  <input 
                    value={form.phone} 
                    onChange={handleChange('phone')} 
                    className="form-input" 
                    placeholder='+1 234 567 890' 
                  />
                  <Phone size={14} className="input-icon" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Telegram</label>
                <div className="input-wrapper">
                  <input 
                    value={form.telegram} 
                    onChange={handleChange('telegram')} 
                    className="form-input" 
                    placeholder='@username' 
                  />
                  <MessageCircle size={14} className="input-icon" />
                </div>
              </div>
            </div>

            {/* Vet / PetShop specific */}
            {(user.role === "veterinarian" || user.role === "petshop") && (
              <div className="form-group">
                <label className="form-label">
                  {user.role === "veterinarian" ? "Specialty" : "Shop Name"}
                </label>
                <div className="input-wrapper">
                  <input
                    value={form.jobTitle}
                    onChange={handleChange("jobTitle")}
                    className="form-input"
                    placeholder={user.role === "veterinarian" ? "e.g. Small Animal Medicine" : "Your shop name"}
                  />
                  <Briefcase size={14} className="input-icon" />
                </div>
              </div>
            )}

            {/* Vet License Number */}
            {user.role === "veterinarian" && (
              <div className="form-group">
                <label className="form-label">License Number</label>
                <div className="input-wrapper">
                  <input
                    value={form.licenseNumber}
                    onChange={handleChange("licenseNumber")}
                    className="form-input"
                    placeholder="Veterinary License Number"
                  />
                  <FileText size={14} className="input-icon" />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea
                value={form.bio}
                onChange={handleChange("bio")}
                placeholder="Tell pet owners about yourself..."
                className="form-input"
                rows={4}
              />
            </div>

            {user.role === "petshop" && (
              <div className="card-section">
                <div className="card-header">
                  <CreditCard size={18} color="#3A5A40" />
                  <h3>Payout Card Details</h3>
                </div>
                <p className="card-hint">
                  Enter your bank card details for receiving payouts from sales. This information is encrypted and stored securely.
                </p>

                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Card Number</label>
                    <input 
                      value={form.cardNumber} 
                      onChange={handleChange('cardNumber')} 
                      placeholder='0000 0000 0000 0000' 
                      className="form-input"
                      maxLength={19}
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Expiry Date</label>
                      <input 
                        value={form.cardExpiry} 
                        onChange={handleChange('cardExpiry')} 
                        placeholder='MM/YY' 
                        className="form-input"
                        maxLength={5}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">CVV</label>
                      <input 
                        value={form.cardCvv} 
                        onChange={handleChange('cardCvv')} 
                        placeholder='•••' 
                        type="password"
                        className="form-input"
                        maxLength={4}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Cardholder Name</label>
                    <input 
                      value={form.cardHolderName} 
                      onChange={handleChange('cardHolderName')} 
                      placeholder='Name on card' 
                      className="form-input"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="form-actions">
              {(user.role === "veterinarian" || user.role === "petshop") ? (
                <div className="id-upload">
                  {user.role === "veterinarian" && (
                    <>
                      <input
                        ref={licenseCertRef}
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => setLicenseCertFile(e.target.files[0])}
                        style={{ display: "none" }}
                      />
                      <button
                        className="id-btn"
                        onClick={() => licenseCertRef.current.click()}
                      >
                        <FileText size={14} />
                        {licenseCertFile ? licenseCertFile.name : "Upload License Certificate"}
                      </button>
                    </>
                  )}

                  <input
                    ref={idDocRef}
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setIdDocFile(e.target.files[0])}
                    style={{ display: "none" }}
                  />
                  <button
                    className="id-btn"
                    onClick={() => idDocRef.current.click()}
                  >
                    <FileText size={14} />
                    {idDocFile ? idDocFile.name : (user.role === "veterinarian" ? "Upload National ID" : "Upload National Identity Card")}
                  </button>

                  <p className="id-hint">
                    <CreditCard size={21} />
                    {user.role === "veterinarian" 
                      ? "License Certificate + National ID required for verification must be jpeg, jpg, png, gif, webp (photos)  " 
                      : "National Identity Card required for verification must be jpeg, jpg, png, gif, webp (photos)"}
                  </p>
                </div>
              ) : (
                <div />
              )}

              <button
                className="save-btn"
                onClick={handleSave}
              >
                <Save size={14} /> {saved ? "Saved ✓" : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EditProfile