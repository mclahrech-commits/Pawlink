// AnimalUploadForm.jsx
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
  ChevronDown,
  Check,
} from "lucide-react";
import "@fontsource/manrope";
import "@fontsource/sail";
import { getImageUrl } from "../utils/getImageUrl";

const SPECIES_OPTIONS = ["Dog", "Cat", "Bird", "Rabbit", "Hamster", "Other"];
const TRAITS = [
  'Friendly',
  'Good with kids',
  'House-trained',
  'Active',
  'Calm',
  'Independent',
  'Needs special care',
];
const GENDER_OPTIONS = [
  { value: "male", label: "Male", icon: "♂" },
  { value: "female", label: "Female", icon: "♀" },
  { value: "unknown", label: "Unknown", icon: "?" },
];
const HEALTH_STATUS_OPTIONS = [
  { value: "healthy", label: "Healthy", color: "#3A5A40" },
  { value: "under_treatment", label: "Under Treatment", color: "#D4830A" },
  { value: "sick", label: "Sick", color: "#c0392b" },
  { value: "unknown", label: "Unknown", color: "#888" },
];

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const VerificationModal = ({ onClose }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="verification-modal" onClick={(e) => e.stopPropagation()}>
        <div className="verification-icon">
          <AlertCircle size={48} color="#D4830A" />
        </div>
        <h3>Account Not Verified</h3>
        <p>
          Your account is pending verification. You'll be able to list animals
          for adoption once our team verifies your account. This usually takes
          1-2 business days.
        </p>
        <div className="verification-actions">
          <button onClick={onClose} className="btn-primary">
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

const AnimalUploadForm = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // ✅ FIXED: Added location to initial state (required by backend)
  const [form, setForm] = useState({
    name: "",
    species: "",
    customSpecies: "",
    breed: "",
    gender: "",
    age: "",
    ageUnit: "years",
    traits: [],
    customTrait: "",
    location: "",
    healthStatus: "unknown",
    healthNotes: "",
    description: "",
  });

  const [images, setImages] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [isAgeUnitOpen, setIsAgeUnitOpen] = useState(false);
  const ageUnitRef = useRef(null);

  // ✅ FIXED: Get user and check verification status
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const isVerified =
    user?.verificationStatus === "approved" || user?.verified === true;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ageUnitRef.current && !ageUnitRef.current.contains(e.target)) {
        setIsAgeUnitOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const set = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: null }));
  };

  const toggleTrait = (trait) => {
    setForm((p) => ({
      ...p,
      traits: p.traits.includes(trait)
        ? p.traits.filter((t) => t !== trait)
        : [...p.traits, trait],
    }));
    if (errors.traits) setErrors((p) => ({ ...p, traits: null }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    // ✅ FIXED: Check file size before adding (5MB limit)
    const oversizedFiles = files.filter((file) => file.size > MAX_FILE_SIZE);
    if (oversizedFiles.length > 0) {
      setErrors((p) => ({
        ...p,
        images: `Image too large. Max size is 5MB. ${oversizedFiles.map((f) => f.name).join(", ")}`,
      }));
      return;
    }

    if (files.length + images.length > MAX_IMAGES) {
      setErrors((p) => ({
        ...p,
        images: `Maximum ${MAX_IMAGES} images allowed`,
      }));
      return;
    }

    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...newImages]);
    setErrors((p) => ({ ...p, images: null }));

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (index) => {
    setImages((prev) => {
      const newImages = prev.filter((_, i) => i !== index);
      URL.revokeObjectURL(prev[index].preview);
      return newImages;
    });
    if (currentImageIndex >= images.length - 1) {
      setCurrentImageIndex(Math.max(0, images.length - 2));
    }
  };

  const getDisplayUrl = (img) => {
    return getImageUrl(img.preview) || img.preview;
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.length < 2)
      e.name = "Name must be at least 2 characters";
    if (!form.species) e.species = "Species is required";
    if (!form.gender) e.gender = "Gender is required";
    if (form.age === "" || Number(form.age) < 0 || Number.isNaN(Number(form.age)))
      e.age = "Valid age required";
    if (!form.location?.trim()) e.location = "Location is required";
    if (!form.description.trim() || form.description.length < 10)
      e.description = "Description must be at least 10 characters";
    if (images.length === 0) e.images = "At least one photo is required";

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    if (!isVerified) {
      setShowVerificationModal(true);
      return;
    }

    setLoading(true);
    setErrors((p) => ({ ...p, submit: null }));

    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("species", form.species);
      formData.append("breed", form.breed?.trim() || "Mixed/Unknown"); // Backend expects "Male"/"Female"
      formData.append(
        "gender",
        form.gender === "male"
          ? "Male"
          : form.gender === "female"
            ? "Female"
            : "Male",
      );
      // Convert provided age + unit to weeks for backend
      const ageVal = Number(form.age) || 0;
      let weeks = 0;
      if (form.ageUnit === "years") weeks = Math.round(ageVal * 52);
      else if (form.ageUnit === "months") weeks = Math.round(ageVal * 4.34812);
      else if (form.ageUnit === "weeks") weeks = Math.round(ageVal);
      else weeks = Math.round(ageVal * 52);
      formData.append("ageWeeks", weeks);
      formData.append("location", form.location); // ✅ Now properly included
      formData.append("healthInfo", form.healthNotes || "");
      formData.append("description", form.description);
      formData.append("vaccinated", "false");
      formData.append("neutered", "false");

      // Backend expects single 'image' field
      if (images.length > 0) {
        formData.append("image", images[0].file);
      }

      const token = localStorage.getItem("token");
      if (!token) throw new Error("Please login first");

      const response = await fetch("http://localhost:3000/api/animals", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      // Better error handling to see exactly what's wrong
      if (!response.ok) {
        const errorData = await response.json();
        console.error("Backend validation error:", errorData);

        // Check if it's a validation error with specific field
        if (errorData.message?.includes("required fields")) {
          throw new Error(
            `Missing fields. Required: name, species, gender, age, location, description, and image. ` +
              `You provided: name=${form.name}, species=${form.species}, gender=${form.gender}, ` +
              `age=${form.age}, location=${form.location}, hasImage=${images.length > 0}`,
          );
        }
        throw new Error(
          errorData.message || `Upload failed: ${response.status}`,
        );
      }

      images.forEach((img) => URL.revokeObjectURL(img.preview));

      setSuccess(true);
     
    } catch (err) {
      console.error("Upload error:", err);
      setErrors((p) => ({ ...p, submit: err.message }));
    } finally {
      setLoading(false);
    }
  };

    if (success) {
    return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: '#F5F2EC',
        fontFamily: 'Manrope, sans-serif',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px'
      }}>
        <div style={{
          textAlign: 'center',
          maxWidth: '440px',
          padding: '20px'
        }}>
          <div style={{ fontSize: '60px', marginBottom: '16px' }}>🐾</div>
          <h2 style={{
            margin: '0 0 10px',
            fontSize: '1.8rem',
            fontWeight: 800,
            color: '#2d3a2e',
            fontFamily: 'Sail, serif',
            fontStyle: 'italic'
          }}>Listing Created!</h2>
          <p style={{
            margin: '0 0 20px',
            fontSize: '14px',
            color: '#5a6a5c',
            lineHeight: 1.7
          }}>
            Your pet has been listed for adoption and is pending approval.
            You'll be notified once it's reviewed.
          </p>
          <button 
            onClick={() => navigate("/pets")}
            style={{
              padding: '12px 32px',
              borderRadius: '100px',
              border: 'none',
              backgroundColor: '#3A5A40',
              color: 'white',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'inherit'
            }}
          >
            View Listings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="upload-page">
      {/* ... keep all your existing styles ... */}
      <style>{`
      .remove-main-image {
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
  z-index: 10;  /* ✅ ADD THIS */
}

.image-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background-color: rgba(255,255,255,0.9);
  border: none;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #2d3a2e;
  box-shadow: 0 2px 8px rgba(0,0,0,0.15);
  transition: all 0.2s;
  z-index: 10;  /* ✅ ADD THIS */
}

.image-nav:hover {
  background-color: white;
  transform: translateY(-50%) scale(1.1);
}

.image-nav.prev {
  left: 12px;
}

.image-nav.next {
  right: 12px;
}

.image-nav:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.image-counter {
  position: absolute;
  bottom: 12px;
  right: 12px;
  background-color: rgba(0,0,0,0.6);
  color: white;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  z-index: 10;  /* ✅ ADD THIS */
}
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
        
        .images-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .main-image-container {
  position: relative;
  width: 100%;
  height: 320px;
  border-radius: 16px;
  overflow: hidden;
  border: 1.5px solid #E0DDD6;
  background-color: #faf9f7;
}

.main-image-container img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
}
  /* THUMBNAILS ROW - THIS WAS MISSING */
.thumbnails-row {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 4px;
  margin-top: 12px;
}

.thumbnail {
  width: 70px;
  height: 70px;
  border-radius: 10px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  flex-shrink: 0;
  transition: all 0.2s;
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail.active {
  border-color: #3A5A40;
}

.thumbnail:hover {
  transform: scale(1.05);
}

.add-image-btn {
  width: 70px;
  height: 70px;
  border-radius: 10px;
  border: 2px dashed #E0DDD6;
  background: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  color: #888;
  font-size: 12px;
  flex-shrink: 0;
  transition: all 0.2s;
}

.add-image-btn:hover {
  border-color: #3A5A40;
  color: #3A5A40;
  background: rgba(58,90,64,0.04);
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

        .thumbnails-row {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding: 4px;
        }

        .thumbnail {
          position: relative;
          width: 80px;
          height: 80px;
          border-radius: 10px;
          overflow: hidden;
          border: 2px solid #E0DDD6;
          cursor: pointer;
          flex-shrink: 0;
          transition: all 0.2s;
        }

        .thumbnail.active {
          border-color: #3A5A40;
          box-shadow: 0 0 0 3px rgba(58,90,64,0.1);
        }

        .thumbnail img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .add-image-btn {
          width: 80px;
          height: 80px;
          border-radius: 10px;
          border: 2px dashed #E0DDD6;
          background-color: #faf9f7;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          cursor: pointer;
          flex-shrink: 0;
          transition: all 0.2s;
          color: #888;
          font-size: 12px;
          font-weight: 600;
        }

        .add-image-btn:hover:not(:disabled) {
          border-color: #3A5A40;
          color: #3A5A40;
          background-color: rgba(58,90,64,0.04);
        }

        .image-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background-color: rgba(255,255,255,0.9);
          border: none;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #2d3a2e;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          transition: all 0.2s;
        }

        .image-nav:hover { transform: translateY(-50%) scale(1.05); }
        .image-nav.prev { left: 12px; }
        .image-nav.next { right: 12px; }
        .image-nav:disabled { opacity: 0; cursor: default; }

        .remove-main-image {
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

        .remove-main-image:hover { background-color: #e74c3c; color: white; }

        .species-container { display: flex; flex-wrap: wrap; gap: 8px; }

        .species-tag {
          padding: 8px 12px;
          border-radius: 100px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          color: #2d3a2e;
          transition: all 0.15s;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .species-tag:hover { border-color: #3A5A40; }
        .species-tag.selected { border-color: #3A5A40; background-color: #3A5A40; color: white; }

        .age-inputs { display: grid; grid-template-columns: 1fr 120px; gap: 10px; align-items: center; }

        .age-select {
          position: relative;
          appearance: none;
          width: 100%;
          padding: 11px 28px 11px 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          background-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 10px center;
          background-size: 16px;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          font-weight: 600;
          color: #2d3a2e;
          cursor: pointer;
          transition: all 0.2s;
          outline: none;
        }

        .age-select:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.02);
        }

        .age-select:focus {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.03);
          box-shadow: 0 0 0 3px rgba(58,90,64,0.08);
        }

        .age-select option {
          padding: 10px;
          color: #2d3a2e;
          background-color: white;
          font-family: 'Manrope', sans-serif;
        }

        .custom-dropdown {
          position: relative;
          width: 120px;
        }

        .dropdown-trigger {
          width: 100%;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          font-weight: 600;
          color: #2d3a2e;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: all 0.2s;
        }

        .dropdown-trigger:hover {
          border-color: #3A5A40;
        }

        .dropdown-trigger svg {
          transition: transform 0.2s;
          color: #888;
        }

        .dropdown-trigger svg.rotate {
          transform: rotate(180deg);
        }

        .dropdown-menu {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          right: 0;
          background-color: white;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          box-shadow: 0 8px 24px rgba(0,0,0,0.12);
          z-index: 100;
          overflow: hidden;
          animation: slideDown 0.2s ease;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .dropdown-item {
          width: 100%;
          padding: 10px 14px;
          border: none;
          background: none;
          font-family: 'Manrope', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #2d3a2e;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: all 0.15s;
        }

        .dropdown-item:hover {
          background-color: rgba(58,90,64,0.06);
        }

        .dropdown-item.active {
          color: #3A5A40;
          background-color: rgba(58,90,64,0.08);
        }

        .age-hint {
          font-size: 11px;
          color: #888;
          margin-top: 4px;
          font-weight: 500;
        }

        .custom-input-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .custom-input-group input {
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

        .custom-input-group input:focus {
          border-color: #3A5A40;
        }

        .custom-input-label {
          font-size: 11px;
          font-weight: 700;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.6px;
        }
        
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
        multiple
        style={{ display: "none" }}
      />

      {showVerificationModal && (
        <VerificationModal onClose={() => setShowVerificationModal(false)} />
      )}

      <div className="upload-container">
        <button onClick={() => navigate(-1)} className="back-button">
          <ArrowLeft size={15} /> Back
        </button>

        <h1 className="page-title">List Pet for Adoption</h1>
        <p className="page-subtitle">
          Add up to {MAX_IMAGES} photos and fill in the details
        </p>

        <div className="form-card">
          <h3 className="section-title">
            <Heart size={18} /> Pet Photos
            {images.length > 0 && (
              <span
                style={{
                  color: "#3A5A40",
                  marginLeft: "8px",
                  fontSize: "14px",
                }}
              >
                ({images.length}/{MAX_IMAGES})
              </span>
            )}
          </h3>

          {images.length === 0 ? (
            <div
              className="image-upload-empty"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="upload-placeholder">
                <div className="upload-icon">
                  <Upload size={24} />
                </div>
                <p className="upload-text">Click to upload photos</p>
                <p className="upload-hint">
                  Clear photos help adoption • Max {MAX_IMAGES} images • Max 5MB
                  each
                </p>
              </div>
            </div>
          ) : (
            <div className="images-section">
              <div className="main-image-container">
  <img
    src={getDisplayUrl(images[currentImageIndex])}
    alt={`Preview ${currentImageIndex + 1}`}
  />

                <button
  className="remove-main-image"
  onClick={(e) => {
    e.stopPropagation();  // ✅ ADD THIS
    removeImage(currentImageIndex);
  }}
  title="Remove photo"
>
  <X size={18} />
</button>

                {images.length > 1 && (
                  <>
                    <button
  className="image-nav prev"
  onClick={(e) => {
    e.stopPropagation();  // ✅ ADD THIS
    setCurrentImageIndex((i) => Math.max(0, i - 1));
  }}
  disabled={currentImageIndex === 0}
>
  <ChevronLeft size={20} />
</button>
<button
  className="image-nav next"
  onClick={(e) => {
    e.stopPropagation();  // ✅ ADD THIS
    setCurrentImageIndex((i) => Math.min(images.length - 1, i + 1));
  }}
  disabled={currentImageIndex === images.length - 1}
>
  <ChevronRight size={20} />
</button>
                  </>
                )}

                <div 
  className="image-counter"
  onClick={(e) => e.stopPropagation()}  // ✅ ADD THIS
>
  {currentImageIndex + 1} / {images.length}
</div>
              </div>

              <div className="thumbnails-row">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`thumbnail ${idx === currentImageIndex ? "active" : ""}`}
                    onClick={() => setCurrentImageIndex(idx)}
                  >
                    <img
                      src={getDisplayUrl(img)}
                      alt={`Thumbnail ${idx + 1}`}
                    />
                  </div>
                ))}

                {images.length < MAX_IMAGES && (
                  <button
                    className="add-image-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={20} />
                    <span>Add</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {errors.images && (
            <p className="error-text" style={{ marginTop: "8px" }}>
              <AlertCircle size={11} /> {errors.images}
            </p>
          )}
        </div>

        <div className="form-card">
          <h3 className="section-title">
            <PawPrint size={18} /> Basic Information
          </h3>

          <div className="form-fields">
            <div className="form-group">
              <label className="field-label">Pet Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g., Luna"
                className={`form-input ${errors.name ? "error" : ""}`}
              />
              {errors.name && (
                <p className="error-text">
                  <AlertCircle size={11} /> {errors.name}
                </p>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="field-label">Species <span className="required">*</span></label>
                <div className="options-grid">
                  {SPECIES_OPTIONS.map((species) => (
                    <button
                      key={species}
                      type="button"
                      className={`option-btn ${form.species === species ? "selected" : ""}`}
                      onClick={() => {
                        set("species", species);
                        if (species !== "Other") set("customSpecies", "");
                      }}
                    >
                      <PawPrint size={12} style={{ marginRight: 8 }} />
                      {species}
                    </button>
                  ))}
                </div>
                {form.species === "Other" && (
                  <div className="custom-input-group">
                    <label className="custom-input-label">Specify Species</label>
                    <input
                      type="text"
                      value={form.customSpecies}
                      onChange={(e) => set("customSpecies", e.target.value)}
                      placeholder="e.g., Guinea Pig, Ferret"
                      className="form-input"
                    />
                  </div>
                )}
                {errors.species && (
                  <p className="error-text">
                    <AlertCircle size={11} /> {errors.species}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label className="field-label">Gender <span className="required">*</span></label>
                <div className="gender-grid">
                  {GENDER_OPTIONS.map((gender) => (
                    <button
                      key={gender.value}
                      type="button"
                      className={`gender-btn ${form.gender === gender.value ? "selected" : ""}`}
                      onClick={() => set("gender", gender.value)}
                    >
                      <span className="gender-symbol">{gender.icon}</span>
                      <span className="gender-label">{gender.label}</span>
                    </button>
                  ))}
                </div>
                {errors.gender && (
                  <p className="error-text">
                    <AlertCircle size={11} /> {errors.gender}
                  </p>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="field-label">Breed (Optional)</label>
                <input
                  type="text"
                  value={form.breed}
                  onChange={(e) => set("breed", e.target.value)}
                  placeholder="e.g., Golden Retriever"
                  className={`form-input ${errors.breed ? 'error' : ''}`}
                />
                {errors.breed && <p className="error-text"><AlertCircle size={11} /> {errors.breed}</p>}
              </div>

              <div className="form-group">
                <label className="field-label">Age <span className="required">*</span></label>
                <div className="age-inputs">
                  <div className="input-with-icon">
                    <Calendar size={13} className="icon-left" />
                    <input
                      type="number"
                      value={form.age}
                      onChange={(e) => set("age", e.target.value)}
                      placeholder="0"
                      min="0"
                      step="0.5"
                      className={`form-input ${errors.age ? "error" : ""}`}
                      style={{ paddingRight: 12 }}
                    />
                  </div>
                  <div className="custom-dropdown" ref={ageUnitRef}>
                    <button 
                      type="button"
                      className="dropdown-trigger"
                      onClick={() => setIsAgeUnitOpen(!isAgeUnitOpen)}
                    >
                      <span>{form.ageUnit.charAt(0).toUpperCase() + form.ageUnit.slice(1)}</span>
                      <ChevronDown size={16} className={isAgeUnitOpen ? 'rotate' : ''} />
                    </button>
                    
                    {isAgeUnitOpen && (
                      <div className="dropdown-menu">
                        {['weeks', 'months', 'years'].map((unit) => (
                          <button
                            key={unit}
                            type="button"
                            className={`dropdown-item ${form.ageUnit === unit ? 'active' : ''}`}
                            onClick={() => {
                              set('ageUnit', unit);
                              setIsAgeUnitOpen(false);
                            }}
                          >
                            <span className="item-label">{unit.charAt(0).toUpperCase() + unit.slice(1)}</span>
                            {form.ageUnit === unit && <Check size={14} />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {errors.age && (
                  <p className="error-text">
                    <AlertCircle size={11} /> {errors.age}
                  </p>
                )}
              </div>
            </div>

            {/* ✅ ADDED: Location field (required by backend) */}
            <div className="form-group">
              <label className="field-label">Location</label>
              <div className="input-with-icon">
                <MapPin size={13} className="icon-left" />
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => set("location", e.target.value)}
                  placeholder="e.g., Algiers"
                  className={`form-input ${errors.location ? "error" : ""}`}
                />
              </div>
              {errors.location && (
                <p className="error-text">
                  <AlertCircle size={11} /> {errors.location}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="form-card">
          <h3 className="section-title">
            <PawPrint size={18} /> Traits
          </h3>

          <div className="form-fields">
            <div className="form-group">
              <label className="field-label">Select Traits</label>
              <div className="species-container">
                {TRAITS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`species-tag ${form.traits.includes(t) ? 'selected' : ''}`}
                    onClick={() => toggleTrait(t)}
                  >
                    <PawPrint size={12} /> {t}
                  </button>
                ))}
              </div>
              {form.traits.length > 0 && (
                <div className="custom-input-group" style={{ marginTop: "12px" }}>
                  <label className="custom-input-label">Add Custom Trait (Optional)</label>
                  <input
                    type="text"
                    value={form.customTrait}
                    onChange={(e) => set("customTrait", e.target.value)}
                    placeholder="e.g., Shy, Playful, Aggressive"
                    className="form-input"
                  />
                </div>
              )}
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
                {HEALTH_STATUS_OPTIONS.map((health) => (
                  <button
                    key={health.value}
                    type="button"
                    className={`health-btn ${form.healthStatus === health.value ? "selected" : ""}`}
                    onClick={() => set("healthStatus", health.value)}
                  >
                    <span
                      className="health-indicator"
                      style={{ backgroundColor: health.color }}
                    ></span>
                    {health.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="field-label">Health Notes (Optional)</label>
              <textarea
                value={form.healthNotes}
                onChange={(e) => set("healthNotes", e.target.value)}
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
              <label className="field-label">About the Pet</label>
              <textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Tell us about their personality, behavior, ideal home, and why they need adoption..."
                className={`form-textarea ${errors.description ? "error" : ""}`}
                rows={5}
              />
              {errors.description && (
                <p className="error-text">
                  <AlertCircle size={11} /> {errors.description}
                </p>
              )}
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
  );
};




export default AnimalUploadForm;
