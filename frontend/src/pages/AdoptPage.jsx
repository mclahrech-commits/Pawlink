import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Heart,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  Home,
  PawPrint,
  MessageSquare,
  User,
  Clock,
  X,
  AlertCircle,
  Syringe,
  Scissors,
} from "lucide-react";
import "@fontsource/manrope";
import "@fontsource/sail";
import { useUser } from "../components/UserContext";
import { getImageUrl } from "../utils/getImageUrl";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const STEPS = [
  { id: 1, icon: <Home size={16} />, label: "Living Situation" },
  { id: 2, icon: <PawPrint size={16} />, label: "Your Pets" },
  { id: 3, icon: <User size={16} />, label: "About You" },
  { id: 4, icon: <MessageSquare size={16} />, label: "Your Message" },
];

const HOUSING_OPTIONS = [
  { label: "House", value: "house" },
  { label: "Apartment", value: "apartment" },
  { label: "Farm", value: "farm" },
  { label: "Other", value: "other" },
];

const EXPERIENCE_OPTIONS = [
  { label: "None", value: "none" },
  { label: "Some experience", value: "intermediate" },
  { label: "Very experienced", value: "experienced" },
];

const normalizeHomeType = (value) => {
  const normalized = String(value || "").trim().toLowerCase();
  if (["house", "apartment", "farm", "other"].includes(normalized)) {
    return normalized;
  }
  if (normalized.includes("house")) return "house";
  if (normalized.includes("apart")) return "apartment";
  if (normalized.includes("farm")) return "farm";
  return "other";
};

const normalizeExperience = (value) => {
  const normalized = String(value || "").trim().toLowerCase();
  if (["none", "beginner", "intermediate", "experienced"].includes(normalized)) {
    return normalized;
  }
  if (normalized.includes("very")) return "experienced";
  if (normalized.includes("some")) return "intermediate";
  if (normalized.includes("beginner")) return "beginner";
  return "none";
};

const formatAge = (weeks) => {
  if (!weeks || isNaN(weeks) || weeks <= 0) return "Unknown";
  if (weeks < 4) return `${Math.round(weeks * 7)}d`;
  if (weeks < 52) return `${Math.round(weeks / 4.33)}mo`;
  const yrs = weeks / 52;
  return yrs % 1 === 0 ? `${yrs}yr` : `${yrs.toFixed(1)}yr`;
};

const AdoptPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();

  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [existingReq, setExistingReq] = useState(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [petImageIndex, setPetImageIndex] = useState(0);

  const [form, setForm] = useState({
    housing: "",
    hasGarden: "",
    hasPets: "",
    petDetails: "",
    experience: "",
    name: "",
    phone: "",
    message: "",
  });

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  const shopName = pet?.owner?.name || "the shop";

  useEffect(() => {
    const fetchPet = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/animals/${id}`);
        const data = await response.json();

        if (data.success) {
          console.log(data.data)
          setPet(data.data);
        } else {
          setError(data.message || "Pet not found");
        }
      } catch (err) {
        console.error("Error fetching pet:", err);
        setError("Failed to load pet details");
      } finally {
        setLoading(false);
      }
    };

    fetchPet();
  }, [id]);

  // Check for existing adoption request
  // Check for existing adoption request
useEffect(() => {
  const fetchExistingRequest = async () => {
    if (!user || !id) return;
    try {
      const response = await fetch(`${API_URL}/animals/my-requests`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await response.json();

      if (data.success) {
        const pending = data.data.find((req) => {
          const petId = req.pet?._id || req.pet;
          return petId === id && req.status === "pending";
        });
        if (pending) {
          setExistingReq({
            ...pending,
            submittedAt: pending.submittedAt || pending.createdAt,
          });
        }
      }
    } catch (err) {
      console.error("Error fetching requests:", err);
    }
  };
  fetchExistingRequest();
}, [user, id]);

  const canNext = () => {
    if (step === 1) return !!form.housing && !!form.hasGarden;
    if (step === 2) return !!form.hasPets;
    if (step === 3)
      return !!form.name && form.phone.length === 10 && !!form.experience;
    if (step === 4) return form.message.trim().length > 10;
    return true;
  };

  const saveRequest = async (petId) => {
    try {
      const token = localStorage.getItem("token");
      const requestBody = {
        homeType: normalizeHomeType(form.housing),
        contactPhone: form.phone,
        address: form.housing,
        message: form.message,
        reason: form.petDetails,
        experience: normalizeExperience(form.experience),
        hasOtherPets: String(form.hasPets).toLowerCase() === "yes",
      };

      console.log("Adoption request payload:", requestBody);

      const response = await fetch(`${API_URL}/animals/${petId}/adopt`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(requestBody),
      });
      const data = await response.json();
      console.log("Response data:", data);
      
      if (!response.ok) {
        throw new Error(data.message || "Failed to submit request");
      }

      const normalizedRequest = {
        ...data.data,
        submittedAt: data.data.submittedAt || data.data.createdAt,
        shopName: data.data.shopName || shopName,
      };

      setExistingReq(normalizedRequest);
      return normalizedRequest;
    } catch (err) {
      console.error("❌ Adoption request failed:", err);
      return null;
    }
  };

  const handleSubmit = async () => {
    if (!pet?._id) return;
    const result = await saveRequest(pet._id);
    if (result) {
      setSubmitted(true);
    }
  };

   const handleCancel = async () => {
  if (!existingReq?._id) return;

  try {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/animals/requests/${existingReq._id}/status`, {
      method: "PATCH",
      headers: { 
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status: "cancelled" })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to cancel");
    }

    setExistingReq(null);
    setShowCancelConfirm(false);

  } catch (err) {
    console.error("Cancel request failed:", err);
    alert(err.message || "Failed to cancel request. Please try again.");
  }
};
  if (loading) return (
  <div className="adopt-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <p style={{ color: '#888', fontFamily: 'Manrope, sans-serif' }}>Loading...</p>
  </div>
)

  if (loading)
    return (
      <div className="adopt-page loading-state">
        <p>Loading pet details…</p>
      </div>
    );

  if (error)
    return (
      <div className="adopt-page error-state">
        <p>{error}</p>
      </div>
    );

  if (!pet)
    return (
      <div className="adopt-page not-found">
        <p>Pet not found.</p>
      </div>
    );

  if (submitted)
    return (
      <div style={{
        marginTop:"-70px",
        minHeight: '100vh',
        backgroundColor: '#F5F2EC',
        fontFamily: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
        padding: '40px 20px',
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: '110px'
      }}>
        <div style={{
          backgroundColor: 'white',
          borderRadius: '24px',
          padding: '56px 48px',
          border: '1px solid #E0DDD6',
          boxShadow: '0 20px 60px rgba(58,90,64,0.15), 0 8px 24px rgba(58,90,64,0.08)',
          textAlign: 'center',
          maxWidth: '520px',
          width: '100%',
          position: 'relative',
          overflow: 'hidden',
          animation: 'fadeUp 0.6s ease'
        }}>
          {/* Top gradient line */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: 'linear-gradient(90deg, #3A5A40, #588157, #3A5A40)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 2s infinite'
          }} />
          
          {/* Icon */}
          <div style={{
            fontSize: '72px',
            marginBottom: '24px',
            display: 'block',
            animation: 'bounceIn 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
            filter: 'drop-shadow(0 4px 12px rgba(58,90,64,0.2))'
          }}>
            🐾
          </div>
          
          {/* Title */}
          <h2 style={{
            margin: '0 0 16px',
            fontSize: '2rem',
            fontWeight: 800,
            color: '#2d3a2e',
            fontFamily: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
            animation: 'slideUp 0.5s ease 0.2s both'
          }}>
            Request Sent!
          </h2>
          
          {/* Description */}
          <p style={{
            margin: '0 0 32px',
            fontSize: '16px',
            color: '#5a6a5c',
            lineHeight: 1.7,
            fontFamily: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
            animation: 'slideUp 0.5s ease 0.3s both'
          }}>
            Your adoption request for <strong style={{ color: '#3A5A40', fontWeight: 700 }}>{pet.name}</strong> has been submitted to <strong style={{ color: '#3A5A40', fontWeight: 700 }}>{pet.shop?.name || "the shop"}</strong>. They'll review your application and get back to you soon.
          </p>
          
          {/* Buttons */}
          <div style={{
  display: 'flex',
  gap: '16px',
  justifyContent: 'center',
  flexWrap: 'wrap',
  animation: 'slideUp 0.5s ease 0.4s both'
}}>
  <button 
    onClick={() => navigate("/pets")}
    style={{
      padding: '14px 32px',
      borderRadius: '14px',
      border: '2px solid #E0DDD6',
      fontSize: '14px',
      fontWeight: 700,
      cursor: 'pointer',
      fontFamily: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      backgroundColor: '#F5F2EC',
      color: '#3A5A40',
      textDecoration: 'none',
      position: 'relative',
      overflow: 'hidden',
      transform: 'translateY(0)',
      boxShadow: 'none'
    }}
    onMouseEnter={(e) => {
      e.target.style.backgroundColor = '#E8E5DF';
      e.target.style.borderColor = '#3A5A40';
      e.target.style.transform = 'translateY(-3px)';
      e.target.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)';
    }}
    onMouseLeave={(e) => {
      e.target.style.backgroundColor = '#F5F2EC';
      e.target.style.borderColor = '#E0DDD6';
      e.target.style.transform = 'translateY(0)';
      e.target.style.boxShadow = 'none';
    }}
    onMouseDown={(e) => {
      e.target.style.transform = 'translateY(-1px)';
    }}
    onMouseUp={(e) => {
      e.target.style.transform = 'translateY(-3px)';
    }}
  >
    Browse More Pets
  </button>
</div>
        </div>
        {/* Inject keyframes */}
        <style>{`
          .adopt-page.success-page {
            margin-top: -70px;
            min-height: 100vh;
            background-color: #F5F2EC;
            font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
            padding: 40px 20px;
            box-sizing: border-box;
            display: flex;
            align-items: center;
            justify-content: center;
            padding-top: 110px;
          }

          .success-page .success-content {
            background-color: white;
            border-radius: 24px;
            padding: 56px 48px;
            border: 1px solid #E0DDD6;
            box-shadow: 0 20px 60px rgba(58,90,64,0.15), 0 8px 24px rgba(58,90,64,0.08);
            text-align: center;
            max-width: 520px;
            width: 100%;
            position: relative;
            overflow: hidden;
            animation: fadeUp 0.6s ease forwards;
          }

          .success-page .success-content::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 4px;
            background: linear-gradient(90deg, #3A5A40, #588157, #3A5A40);
            background-size: 200% 100%;
            animation: shimmer 2s infinite;
          }

          .success-page .success-icon {
            font-size: 72px;
            margin-bottom: 24px;
            display: block;
            animation: bounceIn 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);
            filter: drop-shadow(0 4px 12px rgba(58,90,64,0.2));
            position: relative;
            z-index: 1;
          }

          .success-page .success-content h2 {
            margin: 0 0 16px;
            font-size: 2rem;
            font-weight: 800;
            color: #2d3a2e;
            font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
            animation: slideUp 0.5s ease 0.2s both;
          }

          .success-page .success-content p {
            margin: 0 0 32px;
            font-size: 16px;
            color: #5a6a5c;
            line-height: 1.7;
            font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
            animation: slideUp 0.5s ease 0.3s both;
          }

          .success-page .success-content strong {
            color: #3A5A40;
            font-weight: 700;
          }

          .success-page .success-buttons {
            display: flex;
            gap: 16px;
            justify-content: center;
            flex-wrap: wrap;
            animation: slideUp 0.5s ease 0.4s both;
          }

          .success-page .btn-primary,
          .success-page .btn-secondary {
            padding: 14px 32px;
            border-radius: 14px;
            border: none;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;
            font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            display: inline-flex;
            align-items: center;
            gap: 8px;
            text-decoration: none;
            position: relative;
            overflow: hidden;
          }

          .success-page .btn-primary {
            background-color: #3A5A40;
            color: white;
            box-shadow: 0 4px 16px rgba(58,90,64,0.3);
          }

          .success-page .btn-primary:hover {
            background-color: #2d4431;
            transform: translateY(-3px);
            box-shadow: 0 8px 24px rgba(58,90,64,0.4);
          }

          .success-page .btn-primary:active {
            transform: translateY(-1px);
          }

          .success-page .btn-secondary {
            background-color: #F5F2EC;
            color: #3A5A40;
            border: 2px solid #E0DDD6;
          }

          .success-page .btn-secondary:hover {
            background-color: #E8E5DF;
            border-color: #3A5A40;
            transform: translateY(-3px);
            box-shadow: 0 4px 16px rgba(0,0,0,0.08);
          }

          .success-page .btn-secondary:active {
            transform: translateY(-1px);
          }

          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }

          @keyframes shimmer {
            0% { background-position: -200% 0; }
            100% { background-position: 200% 0; }
          }

          @keyframes bounceIn {
            0% { opacity: 0; transform: scale(0.3) translateY(-30px); }
            50% { transform: scale(1.05) translateY(0); }
            70% { transform: scale(0.9); }
            100% { opacity: 1; transform: scale(1); }
          }

          @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }

          @media (max-width: 600px) {
            .success-page .success-content {
              padding: 40px 24px;
              margin: 20px;
            }
            
            .success-page .success-content h2 {
              font-size: 1.6rem;
            }
            
            .success-page .success-buttons {
              flex-direction: column;
              width: 100%;
            }
            
            .success-page .btn-primary,
            .success-page .btn-secondary {
              width: 100%;
              justify-content: center;
            }
          }
        `}</style>

        <div className="success-content">
          <div className="success-icon">🐾</div>
          
          <h2>Request Sent!</h2>
          
          <p>
            Your adoption request for <strong>{pet.name}</strong> has been submitted to <strong>{pet.shop?.name || "the shop"}</strong>. They'll review your application and get back to you soon.
          </p>
          
          <div className="success-buttons">
            <button onClick={() => navigate("/pets")} className="btn-secondary">
              Browse More Pets
            </button>
            <button onClick={() => navigate(`/pets/${pet._id}`)} className="btn-primary">
              Visit Pet Page
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <div className="adopt-page" style={{marginTop:"-70px"}}>
      <style>{`
      
        .adopt-page {
          min-height: 100vh;
          background-color: #F5F2EC;
          font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
          padding: 40px clamp(16px, 4vw, 48px);
          box-sizing: border-box;
          padding-top: 110px;
        }
        
        .adopt-page.not-found,
        .adopt-page.success-page {
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 0;
          padding-top: 40px;
          min-height: calc(100vh - 110px);
        }

        .adopt-page.success-page {
          flex-direction: column;
        }
        
        .adopt-container {
          max-width: 1000px;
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
        
        .adopt-grid {
          display: grid;
          grid-template-columns: 340px 1fr;
          gap: 28px;
          align-items: start;
        }
        
        /* Pet Card Sidebar */
        .pet-sidebar {
          position: sticky;
          top: 24px;
        }
        
        .pet-card {
          background-color: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 2px 20px rgba(58,90,64,0.1);
          border: 1px solid #E0DDD6;
          animation: fadeUp 0.4s ease forwards;
        }
        
        .pet-image-container {
          position: relative;
          height: 220px;
          overflow: hidden;
        }
        
        .pet-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .pet-image-nav {
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          display: flex;
          justify-content: space-between;
          transform: translateY(-50%);
          padding: 0 12px;
          pointer-events: none;
        }

        .pet-image-nav button {
          pointer-events: auto;
          border: none;
          background: rgba(255,255,255,0.9);
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 10px rgba(0,0,0,0.14);
        }

        .pet-image-nav button:disabled {
          opacity: 0.5;
          cursor: default;
        }

        .pet-image-counter {
          position: absolute;
          bottom: 12px;
          right: 14px;
          background: rgba(0,0,0,0.55);
          color: white;
          font-size: 12px;
          padding: 6px 10px;
          border-radius: 999px;
        }
        
        .pet-image-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.1) 100%);
          pointer-events: none;
        }

        .pet-image-content {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 24px 18px;
          background: linear-gradient(to top, rgba(0,0,0,0.7), transparent);
          color: white;
          z-index: 10;
        }
        
        .pet-name {
          margin: 0;
          font-size: 1.6rem;
          font-weight: 400;
          color: white;
          font-family: 'Sail', serif;
          font-style: italic;
        }
        
        .pet-meta {
          margin: 4px 0 0;
          font-size: 12px;
          color: rgba(255,255,255,0.85);
        }
        
        .pet-details {
          padding: 18px;
        }
        
        .pet-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 14px;
          flex-wrap: wrap;
          gap: 8px;
        }
        
        .pet-location {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          color: #888;
        }
        
        .pet-gender {
          font-size: 11px;
          font-weight: 700;
          padding: 2px 10px;
          border-radius: 100px;
        }
        
        .pet-gender.male {
          background-color: rgba(37,99,235,0.08);
          color: #2563EB;
        }
        
        .pet-gender.female {
          background-color: rgba(219,39,119,0.08);
          color: #db2777;
        }
        
        .pet-bio {
          margin: 0 0 14px;
          font-size: 13px;
          color: #5a6a5c;
          line-height: 1.7;
        }
        
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-content {
          background: white;
          border-radius: 16px;
          padding: 32px;
          max-width: 420px;
          box-shadow: 0 8px 32px rgba(0,0,0,0.2);
        }

        .modal-title {
          margin: 0 0 12px;
          font-size: 1.1rem;
          font-weight: 700;
          color: #2d3a2e;
        }

        .modal-text {
          margin: 0 0 24px;
          font-size: 14px;
          color: #5a6a5c;
          line-height: 1.6;
        }

        .modal-actions {
          display: flex;
          gap: 12px;
        }

        .btn-keep,
        .btn-confirm-cancel {
          flex: 1;
          padding: 12px 16px;
          border: none;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-keep {
          background: #E0DDD6;
          color: #888;
        }

        .btn-keep:hover {
          background: #d4d0c8;
        }

        .btn-confirm-cancel {
          background: #e74c3c;
          color: white;
        }

        .btn-confirm-cancel:hover {
          background: #c0392b;
        }
        
        .traits-label {
          margin: 0 0 8px;
          font-size: 11px;
          font-weight: 700;
          color: #3A5A40;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        
        .traits-container {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        
        .trait-tag {
          padding: 5px 12px;
          border-radius: 100px;
          background-color: rgba(88,129,87,0.1);
          color: #3A5A40;
          font-size: 11px;
          font-weight: 600;
          border: 1px solid rgba(88,129,87,0.2);
        }
        
        .shop-info {
          margin-top: 14px;
          padding: 12px;
          background-color: #F5F2EC;
          border-radius: 12px;
        }
        
        .shop-label {
          margin: 0;
          font-size: 12px;
          color: #888;
        }
        
        .shop-name {
          margin: 4px 0 0;
          font-size: 13px;
          font-weight: 700;
          color: #3A5A40;
        }
        
        /* Form Section */
        .form-section {
          animation: fadeUp 0.4s ease forwards;
          animation-delay: 0.1s;
        }

        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        /* Step Indicator */
        .step-indicator {
          background-color: white;
          border-radius: 16px;
          padding: 20px 24px;
          margin-bottom: 20px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 1px 8px rgba(58,90,64,0.06);
        }
        
        .step-label {
          margin: 0 0 14px;
          font-size: 12px;
          font-weight: 700;
          color: #888;
          letter-spacing: 1px;
          text-transform: uppercase;
        }
        
        .steps-row {
          display: flex;
          align-items: center;
        }
        
        .step-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          flex: 1;
          min-width: 0;
        }
        
        .step-circle {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
          flex-shrink: 0;
        }
        
        .step-circle.completed {
          background-color: #3A5A40;
          color: white;
        }
        
        .step-circle.active {
          background-color: #3A5A40;
          color: white;
        }
        
        .step-circle.pending {
          background-color: #E0DDD6;
          color: #aaa;
        }
        
        .step-title {
          font-size: 10px;
          font-weight: 600;
          text-align: center;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          width: 100%;
          padding: 0 4px;
        }
        
        .step-title.completed,
        .step-title.active {
          color: #3A5A40;
        }
        
        .step-title.pending {
          color: #aaa;
        }
        
        .step-connector {
          flex: 1;
          height: 2px;
          margin-bottom: 22px;
          transition: background 0.3s;
        }
        
        .step-connector.completed {
          background-color: #3A5A40;
        }
        
        .step-connector.pending {
          background-color: #E0DDD6;
        }
        
        /* Form Card */
        .form-card {
          background-color: white;
          border-radius: 20px;
          padding: 28px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 2px 16px rgba(58,90,64,0.07);
        }
        
        .form-title {
          margin: 0 0 6px;
          font-size: 1.2rem;
          font-weight: 800;
          color: #2d3a2e;
        }
        
        .form-subtitle {
          margin: 0 0 24px;
          font-size: 13px;
          color: #888;
        }

        .form-group {
          margin-bottom: 20px;
        }

        .success-content {
          background-color: white;
          border-radius: 20px;
          padding: 48px 40px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 2px 16px rgba(58,90,64,0.07);
          text-align: center;
          max-width: 520px;
          animation: fadeUp 0.5s ease forwards;
        }

        .success-icon {
          font-size: 64px;
          margin-bottom: 24px;
          display: block;
          animation: slideDown 0.6s ease;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

               /* Success Page Styles */
        .success-content {
          background-color: white;
          border-radius: 24px;
          padding: 56px 48px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 20px 60px rgba(58,90,64,0.15), 0 8px 24px rgba(58,90,64,0.08);
          text-align: center;
          max-width: 520px;
          width: 100%;
          animation: fadeUp 0.6s ease forwards;
          position: relative;
          overflow: hidden;
        }

        .success-content::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #3A5A40, #588157, #3A5A40);
          background-size: 200% 100%;
          animation: shimmer 2s infinite;
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        .success-icon {
          font-size: 72px;
          margin-bottom: 24px;
          display: block;
          animation: bounceIn 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          filter: drop-shadow(0 4px 12px rgba(58,90,64,0.2));
        }

        @keyframes bounceIn {
          0% {
            opacity: 0;
            transform: scale(0.3) translateY(-30px);
          }
          50% {
            transform: scale(1.05) translateY(0);
          }
          70% {
            transform: scale(0.9);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        .success-content h2 {
          margin: 0 0 16px;
          font-size: 2rem;
          font-weight: 800;
          color: #2d3a2e;
          font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
          animation: slideUp 0.5s ease 0.2s both;
        }

        .success-content p {
          margin: 0 0 32px;
          font-size: 16px;
          color: #5a6a5c;
          line-height: 1.7;
          font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
          animation: slideUp 0.5s ease 0.3s both;
        }

        .success-content strong {
          color: #3A5A40;
          font-weight: 700;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .success-buttons {
          display: flex;
          gap: 16px;
          justify-content: center;
          flex-wrap: wrap;
          animation: slideUp 0.5s ease 0.4s both;
        }

        .btn-primary,
        .btn-secondary {
          padding: 14px 32px;
          border-radius: 14px;
          border: none;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          position: relative;
          overflow: hidden;
        }

        .btn-primary {
          background-color: #3A5A40;
          color: white;
          box-shadow: 0 4px 16px rgba(58,90,64,0.3);
        }

        .btn-primary:hover {
          background-color: #2d4431;
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(58,90,64,0.4);
        }

        .btn-primary:active {
          transform: translateY(-1px);
        }

        .btn-secondary {
          background-color: #F5F2EC;
          color: #3A5A40;
          border: 2px solid #E0DDD6;
        }

        .btn-secondary:hover {
          background-color: #E8E5DF;
          border-color: #3A5A40;
          transform: translateY(-3px);
          box-shadow: 0 4px 16px rgba(0,0,0,0.08);
        }

        .btn-secondary:active {
          transform: translateY(-1px);
        }

        /* Checkmark animation alternative */
        .success-checkmark {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: linear-gradient(135deg, #3A5A40, #588157);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 24px;
          box-shadow: 0 8px 24px rgba(58,90,64,0.3);
          animation: scaleIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
        }

        .success-checkmark svg {
          width: 40px;
          height: 40px;
          color: white;
          stroke-width: 3;
        }

        @keyframes scaleIn {
          0% { transform: scale(0); opacity: 0; }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); opacity: 1; }
        }

        @media (max-width: 600px) {
          .success-content {
            padding: 40px 24px;
            margin: 20px;
          }
          
          .success-content h2 {
            font-size: 1.6rem;
          }
          
          .success-buttons {
            flex-direction: column;
            width: 100%;
          }
          
          .btn-primary,
          .btn-secondary {
            width: 100%;
            justify-content: center;
          }
        }

        .btn-primary {
          background-color: #3A5A40;
          color: white;
        }

        .btn-primary:hover {
          background-color: #2d4431;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(58,90,64,0.2);
        }

        .btn-secondary {
          background-color: #E0DDD6;
          color: #3A5A40;
          border: 1.5px solid #D4D0C8;
        }

        .btn-secondary:hover {
          background-color: #D4D0C8;
          border-color: #C8C4BC;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.08);
        }

        * { box-sizing: border-box; }

        .ap-page {
          min-height: 100vh;
          background: var(--ap-cream);
          font-family: 'DM Sans', sans-serif;
          padding: 88px 20px 60px;
        }
        
        .field-label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          color: #5a6a5c;
          margin-bottom: 10px;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }
        
        .options-row {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        
        .option-btn {
          padding: 10px 18px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          color: #888;
          font-size: 13px;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
          transition: all 0.15s;
        }
        
        .option-btn:hover {
          border-color: #3A5A40;
          color: #3A5A40;
        }
        
        .option-btn.selected {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.08);
          color: #3A5A40;
        }
        
        .form-input,
        .form-textarea {
          width: 100%;
          padding: 12px 14px;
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
        
        .form-input:focus,
        .form-textarea:focus {
          border-color: #3A5A40;
        }
        
        .form-input.error {
          border-color: #e74c3c;
        }
        
        .form-textarea {
          resize: none;
          min-height: 80px;
        }
        
        .char-count {
          margin: 8px 0 0;
          font-size: 11px;
        }
        
        .char-count.error {
          color: #e74c3c;
        }
        
        .char-count.valid {
          color: #aaa;
        }
        
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        
        .field-hint {
          margin: 5px 0 0;
          font-size: 11px;
          color: #e74c3c;
          font-weight: 600;
        }
        
        /* Form Navigation */
        .form-nav {
          display: flex;
          justify-content: space-between;
          margin-top: 32px;
          gap: 12px;
        }
        
        .btn-back {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 12px 22px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: transparent;
          color: #888;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s;
        }
        
        .btn-back:hover {
          border-color: #3A5A40;
          color: #3A5A40;
        }
        
        .btn-continue,
        .btn-submit {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 12px 28px;
          border-radius: 12px;
          border: none;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          margin-left: auto;
          transition: all 0.2s;
        }
        
        .btn-continue:disabled,
        .btn-submit:disabled {
          background-color: #E0DDD6;
          color: #aaa;
          cursor: not-allowed;
        }
        
        .btn-continue:not(:disabled),
        .btn-submit:not(:disabled) {
          background-color: #3A5A40;
          color: white;
        }
        
        .btn-continue:not(:disabled):hover,
        .btn-submit:not(:disabled):hover {
          background-color: #2d4431;
        }
        
        /* Pending Request State */
        .pending-card {
          background-color: white;
          border-radius: 20px;
          padding: 32px;
          border: 1.5px solid rgba(212,131,10,0.3);
          box-shadow: 0 2px 20px rgba(212,131,10,0.08);
          margin-bottom: 16px;
        }
        
        .pending-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }
        
        .pending-icon {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background-color: rgba(212,131,10,0.12);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        
        .pending-title {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 800;
          color: #2d3a2e;
        }
        
        .pending-date {
          margin: 4px 0 0;
          font-size: 12px;
          color: #D4830A;
          font-weight: 600;
        }
        
        .pending-text {
          margin: 0 0 20px;
          font-size: 14px;
          color: #5a6a5c;
          line-height: 1.7;
        }
        
        .pending-text strong {
          color: #2d3a2e;
        }
        
        .pending-text .shop {
          color: #3A5A40;
        }
        
        .pending-actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .btn-browse,
        .btn-cancel {
          padding: 12px 20px;
          border-radius: 10px;
          border: none;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .btn-browse {
          background: #3A5A40;
          color: white;
          flex: 1;
          justify-content: center;
        }

        .btn-browse:hover {
          background: #2d4431;
        }

        .btn-cancel {
          background: transparent;
          color: #e74c3c;
          border: 1.5px solid #e74c3c;
        }

        .btn-cancel:hover {
          background: rgba(231,76,60,0.08);
        }
        
        .pending-info {
          background-color: #FFF9F0;
          border-radius: 12px;
          padding: 14px 16px;
          margin-bottom: 24px;
        }

        /* ── Gallery ── */
        .ap-gallery-card {
          background: white;
          border-radius: var(--ap-radius);
          border: 1.5px solid var(--ap-border);
          overflow: hidden;
          padding: 20px;
        }

        .ap-gallery-empty {
          background: var(--ap-cream-dark);
          border-radius: var(--ap-radius);
          height: 360px;
          display: flex; align-items: center; justify-content: center;
          color: var(--ap-muted); font-size: 15px;
        }

        .ap-gallery { width: 100%; }

        .ap-main-img-wrap {
          position: relative;
          border-radius: var(--ap-radius-sm);
          overflow: hidden;
          background: var(--ap-cream-dark);
          aspect-ratio: 4/3;
        }

        .ap-main-img {
          width: 100%; height: 100%; object-fit: cover;
          transition: transform .4s ease;
        }
        .ap-main-img-wrap:hover .ap-main-img { transform: scale(1.02); }

        .ap-img-nav {
          position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%);
          display: flex; align-items: center; gap: 10px;
          background: rgba(0,0,0,.55);
          backdrop-filter: blur(8px);
          padding: 6px 14px; border-radius: 100px;
          color: white; font-size: 13px; font-weight: 500;
        }
        .ap-nav-btn {
          width: 26px; height: 26px; border-radius: 50%;
          background: rgba(255,255,255,.2); border: none;
          color: white; font-size: 18px; line-height: 1;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          transition: background .2s;
        }
        .ap-nav-btn:hover { background: rgba(255,255,255,.35); }
        .ap-nav-count { min-width: 40px; text-align: center; }

        .ap-thumbs {
          display: flex; gap: 8px; margin-top: 12px; overflow-x: auto; padding-bottom: 2px;
        }
        .ap-thumb {
          width: 64px; height: 64px; flex-shrink: 0;
          border-radius: 8px; overflow: hidden;
          border: 2px solid transparent;
          background: none; cursor: pointer; padding: 0;
          opacity: .65; transition: all .2s;
        }
        .ap-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .ap-thumb.active { border-color: var(--ap-green); opacity: 1; }
        .ap-thumb:hover { opacity: .9; }

        /* ── Pet identity (within gallery card) ── */
        .ap-pet-identity {
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1.5px solid var(--ap-cream-dark);
          display: flex; justify-content: space-between; align-items: flex-start;
        }

        .ap-pet-name {
          font-family: 'DM Serif Display', serif;
          font-size: 32px; font-weight: 400;
          color: var(--ap-text); margin: 0 0 4px;
          line-height: 1.1;
        }
        .ap-pet-breed { color: var(--ap-muted); font-size: 15px; margin: 0; }

        .ap-pet-status {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 6px 14px; border-radius: 100px;
          font-size: 12px; font-weight: 600; letter-spacing: .03em;
          white-space: nowrap; margin-top: 4px;
        }

        .ap-action-row {
          display: flex; gap: 8px; align-items: center;
        }
        .ap-icon-btn {
          width: 44px; height: 44px; border-radius: 12px;
          border: 1.5px solid var(--ap-border); background: white;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          color: var(--ap-text); transition: all .2s;
        }
        .ap-icon-btn:hover { border-color: var(--ap-green); background: var(--ap-green-light); }
        .ap-icon-btn.heart-active { background: #ffeaea; border-color: #e74c3c; color: #e74c3c; }

        /* ── Form Card ── */
        .ap-form-card {
          background: white;
          border-radius: var(--ap-radius);
          border: 1.5px solid var(--ap-border);
          overflow: hidden;
          display: flex; flex-direction: column;
        }

        .ap-action-error {
          margin: 16px 20px 0;
          padding: 12px 14px;
          background: #fff0f0; border: 1px solid #f7bcbc;
          border-radius: var(--ap-radius-sm);
          color: #c0392b; font-size: 13px;
          display: flex; align-items: center; gap: 8px;
        }

        /* ── State banners ── */
        .ap-banner {
          flex: 1; display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          text-align: center; padding: 48px 32px;
        }
        .ap-banner-icon { font-size: 48px; margin-bottom: 16px; }
        .ap-banner h3 { font-family: 'DM Serif Display', serif; font-size: 24px; font-weight: 400; margin: 0 0 8px; color: var(--ap-text); }
        .ap-banner p { color: var(--ap-muted); margin: 0; line-height: 1.6; }

        /* ── Adoption Form ── */
        .ap-form-wrap {
          flex: 1; display: flex; flex-direction: column; height: 100%;
        }

        .ap-form-wrap.ap-login-gate {
          align-items: center; justify-content: center;
          text-align: center; padding: 48px 32px;
        }
        .ap-login-gate .ap-lock-icon { font-size: 44px; margin-bottom: 16px; }
        .ap-login-gate h2 { font-family: 'DM Serif Display', serif; font-size: 26px; font-weight: 400; margin: 0 0 8px; }
        .ap-login-gate p { color: var(--ap-muted); margin: 0; }

        .ap-form-top {
          padding: 24px 24px 0;
        }
        .ap-form-title {
          font-family: 'DM Serif Display', serif;
          font-size: 26px; font-weight: 400;
          color: var(--ap-text); margin: 0 0 16px;
        }

        .ap-steps-nav {
          display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 20px;
        }
        .ap-step-chip {
          display: flex; align-items: center; gap: 6px;
          padding: 5px 12px; border-radius: 100px;
          font-size: 12px; font-weight: 500;
          border: 1.5px solid var(--ap-border);
          color: var(--ap-muted);
          transition: all .2s;
        }
        .ap-step-chip.active {
          background: var(--ap-green); border-color: var(--ap-green); color: white;
        }
        .ap-step-chip.done {
          background: var(--ap-green-light); border-color: var(--ap-green); color: var(--ap-green);
        }
        .ap-step-chip-label { font-size: 12px; }

        .ap-form { flex: 1; display: flex; flex-direction: column; }
        .ap-form-body { flex: 1; padding: 0 24px 16px; }

        .ap-step { animation: apFadeUp .25s ease; }
        @keyframes apFadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .ap-step-hint { color: var(--ap-muted); font-size: 14px; margin: 0 0 20px; }

        .ap-field { margin-bottom: 18px; }
        .ap-label {
          display: block; font-size: 13px; font-weight: 600;
          color: var(--ap-text); margin-bottom: 7px;
        }
        .ap-req { color: var(--ap-green); }
        .ap-optional { color: var(--ap-muted); font-weight: 400; }

        .ap-input {
          width: 100%; padding: 11px 14px;
          border: 1.5px solid var(--ap-border); border-radius: var(--ap-radius-sm);
          font-family: 'DM Sans', sans-serif; font-size: 15px; color: var(--ap-text);
          background: white; transition: border-color .2s, box-shadow .2s;
          outline: none;
        }
        .ap-input:focus { border-color: var(--ap-green); box-shadow: 0 0 0 3px rgba(58,90,64,.1); }
        .ap-input.err { border-color: #e74c3c; }
        .ap-textarea { resize: vertical; min-height: 80px; }
        .ap-err-msg { display: block; color: #e74c3c; font-size: 12px; margin-top: 5px; }
        .ap-char { display: block; text-align: right; font-size: 12px; color: var(--ap-muted); margin-top: 5px; }

        .ap-option-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 10px;
        }
        .ap-opt-btn {
          display: flex; flex-direction: column; align-items: center; gap: 6px;
          padding: 16px 12px; border-radius: var(--ap-radius-sm);
          border: 1.5px solid var(--ap-border); background: white;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: all .2s;
        }
        .ap-opt-btn:hover { border-color: var(--ap-green); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(58,90,64,.08); }
        .ap-opt-btn.selected { border-color: var(--ap-green); background: var(--ap-green-light); box-shadow: 0 4px 12px rgba(58,90,64,.1); }
        .ap-opt-icon { font-size: 24px; }
        .ap-opt-label { font-size: 13px; font-weight: 600; color: var(--ap-text); }

        .ap-toggle {
          display: flex; align-items: center; gap: 12px;
          padding: 14px 16px; margin-bottom: 14px;
          border: 1.5px solid var(--ap-border); border-radius: var(--ap-radius-sm);
          background: white; cursor: pointer; font-size: 14px; font-weight: 500;
          color: var(--ap-text); transition: all .2s; user-select: none;
        }
        .ap-toggle:hover { border-color: var(--ap-green); }
        .ap-toggle.on { border-color: var(--ap-green); background: var(--ap-green-light); }
        .ap-toggle-knob {
          width: 22px; height: 22px; border-radius: 50%; flex-shrink: 0;
          border: 1.5px solid var(--ap-border); background: white;
          display: flex; align-items: center; justify-content: center;
          color: var(--ap-green); transition: all .2s;
        }
        .ap-toggle.on .ap-toggle-knob { background: var(--ap-green); border-color: var(--ap-green); color: white; }

        .ap-slide-in { animation: apSlideDown .25s ease; }
        @keyframes apSlideDown {
          from { opacity: 0; max-height: 0; overflow: hidden; }
          to { opacity: 1; max-height: 200px; }
        }

        .ap-radio-list { display: flex; flex-direction: column; gap: 10px; }
        .ap-radio-card {
          display: flex; align-items: center; gap: 14px;
          padding: 16px; border: 1.5px solid var(--ap-border); border-radius: var(--ap-radius-sm);
          background: white; cursor: pointer; transition: all .2s; user-select: none;
        }
        .ap-radio-card:hover { border-color: var(--ap-green); }
        .ap-radio-card.selected { border-color: var(--ap-green); background: var(--ap-green-light); }
        .ap-radio-card strong { display: block; font-size: 14px; font-weight: 600; color: var(--ap-text); }
        .ap-radio-card span { font-size: 13px; color: var(--ap-muted); }
        .ap-radio-dot {
          width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0;
          border: 1.5px solid var(--ap-border); background: white;
          display: flex; align-items: center; justify-content: center;
          transition: border-color .2s;
        }
        .ap-radio-card.selected .ap-radio-dot { border-color: var(--ap-green); }
        .ap-radio-dot-inner { width: 10px; height: 10px; border-radius: 50%; background: var(--ap-green); }

        /* ── Form footer ── */
        .ap-form-foot {
          padding: 16px 24px 24px;
          border-top: 1.5px solid var(--ap-cream-dark);
        }
        .ap-progress {
          height: 3px; background: var(--ap-cream-dark); border-radius: 2px; margin-bottom: 16px; overflow: hidden;
        }
        .ap-progress-fill {
          height: 100%; background: var(--ap-green); transition: width .35s ease; border-radius: 2px;
        }
        .ap-form-actions { display: flex; justify-content: space-between; align-items: center; gap: 12px; }

        /* ── Buttons ── */
        .ap-btn-primary, .ap-btn-ghost {
          padding: 11px 22px; border-radius: var(--ap-radius-sm);
          font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600;
          cursor: pointer; transition: all .2s; border: none;
          display: inline-flex; align-items: center; gap: 7px; text-decoration: none;
        }
        .ap-btn-primary {
          background: var(--ap-green); color: white;
        }
        .ap-btn-primary:hover:not(:disabled) { background: #2d4431; transform: translateY(-1px); box-shadow: 0 4px 14px rgba(58,90,64,.25); }
        .ap-btn-primary:disabled { opacity: .45; cursor: not-allowed; }
        .ap-btn-submit { background: var(--ap-green-mid) !important; }
        .ap-btn-ghost {
          background: var(--ap-cream); color: var(--ap-muted);
          border: 1.5px solid var(--ap-border);
        }
        .ap-btn-ghost:hover:not(:disabled) { background: var(--ap-cream-dark); color: var(--ap-text); }

        /* ── Bottom detail section ── */
        .ap-detail {
          background: white;
          border-radius: var(--ap-radius);
          border: 1.5px solid var(--ap-border);
          padding: 36px 36px;
        }

        .ap-info-row {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 36px;
        }
        .ap-info-tile {
          background: var(--ap-cream); border-radius: var(--ap-radius-sm);
          padding: 18px 16px;
          display: flex; align-items: center; gap: 12px;
          border: 1.5px solid var(--ap-cream-dark); transition: all .2s;
        }
        .ap-info-tile:hover { border-color: var(--ap-green); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,.05); }
        .ap-info-tile-icon {
          width: 38px; height: 38px; border-radius: 10px; background: white;
          border: 1.5px solid var(--ap-border);
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
          color: var(--ap-green);
        }
        .ap-info-tile-lbl { font-size: 11px; font-weight: 600; color: var(--ap-muted); text-transform: uppercase; letter-spacing: .04em; }
        .ap-info-tile-val { font-size: 16px; font-weight: 600; color: var(--ap-text); margin-top: 2px; }

        .ap-section-title {
          font-family: 'DM Serif Display', serif;
          font-size: 20px; font-weight: 400;
          color: var(--ap-text); margin: 0 0 14px;
        }
        .ap-description {
          font-size: 15px; line-height: 1.8; color: #555;
          max-width: 820px; margin: 0 0 32px;
        }

        .ap-traits {
          display: flex; flex-wrap: wrap; gap: 8px;
        }
        .ap-trait {
          padding: 7px 16px; border-radius: 100px;
          font-size: 13px; font-weight: 500;
          background: var(--ap-green-light); color: var(--ap-green);
          border: 1.5px solid rgba(58,90,64,.2);
          transition: all .2s;
        }
        .ap-trait:hover { background: var(--ap-green); color: white; transform: translateY(-1px); }

        /* ── Spin ── */
        .ap-spin { animation: apSpin 1s linear infinite; }
        @keyframes apSpin { to { transform: rotate(360deg); } }

        /* ── Responsive ── */
        @media (max-width: 900px) {
          .ap-top-grid { grid-template-columns: 1fr; }
          .ap-info-row { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 560px) {
          .ap-page { padding: 72px 12px 40px; }
          .ap-detail { padding: 24px 20px; }
          .ap-info-row { grid-template-columns: 1fr; }
          .ap-pet-name { font-size: 26px; }
          .ap-option-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="adopt-container">
        <button onClick={() => navigate("/pets")} className="back-button">
          <ArrowLeft size={15} /> Back to Pets
        </button>

        <div className="adopt-grid">
          {/* LEFT — Pet Card */}
          <div className="pet-sidebar">
            <div className="pet-card">
              <div className="pet-image-container">
                <img
                  src={
                    getImageUrl(
                      [
                        ...(Array.isArray(pet.images) ? pet.images : []),
                        pet.image,
                      ]
                        .flat()
                        .filter(Boolean)[petImageIndex],
                    ) || "/default-avatar.jpg"
                  }
                  alt={pet.name}
                  className="pet-image"
                />
                {(pet.images?.length || 0) + (pet.image ? 1 : 0) > 1 && (
                  <div className="pet-image-nav">
                    <button
                      type="button"
                      disabled={petImageIndex === 0}
                      onClick={() =>
                        setPetImageIndex((i) => Math.max(i - 1, 0))
                      }
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      disabled={
                        petImageIndex >=
                        (pet.images?.length || 0) + (pet.image ? 1 : 0) - 1
                      }
                      onClick={() =>
                        setPetImageIndex((i) =>
                          Math.min(
                            i + 1,
                            (pet.images?.length || 0) + (pet.image ? 1 : 0) - 1,
                          ),
                        )
                      }
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
                {(pet.images?.length || 0) + (pet.image ? 1 : 0) > 1 && (
                  <div className="pet-image-counter">
                    {petImageIndex + 1} /{" "}
                    {
                      [
                        ...new Set(
                          [
                            ...(Array.isArray(pet.images) ? pet.images : []),
                            pet.image,
                          ].filter(Boolean),
                        ),
                      ].length
                    }
                  </div>
                )}
                <div className="pet-image-overlay" />
                <div className="pet-image-content">
                  <h2 className="pet-name">{pet.name}</h2>
                  <p className="pet-meta">
                    {formatAge(pet.ageWeeks)} • {pet.breed}
                  </p>
                </div>
              </div>
              <div className="pet-details">
                <div className="pet-header-row">
                  <span className="pet-location">
                    <MapPin size={12} /> {pet.location}
                  </span>
                  <span
                    className={`pet-gender ${pet.gender === "Male" ? "male" : "female"}`}
                  >
                    {pet.gender}
                  </span>
                </div>
                <p className="pet-bio">{pet.bio}</p>
                <p className="traits-label">Traits</p>
                <div className="traits-container">
                  {pet.traits?.length > 0 ? (
                    pet.traits.map((t) => (
                      <span key={t} className="trait-tag">
                        {t}
                      </span>
                    ))
                  ) : (
                    <span className="trait-tag muted">No traits available</span>
                  )}
                </div>
                <div className="shop-info">
                  <p className="shop-label">Listed by</p>
                  <p className="shop-name">{shopName}</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — Form or Pending Banner */}
          <div className="form-section">
            {existingReq ? (
              /* PENDING REQUEST STATE */
              <div>
                {showCancelConfirm && (
                  <div
                    className="modal-overlay"
                    onClick={() => setShowCancelConfirm(false)}
                  >
                    <div
                      className="modal-content"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <h3 className="modal-title">Cancel your request?</h3>
                      <p className="modal-text">
                        This will withdraw your adoption request for{" "}
                        <strong>{pet.name}</strong>. You can reapply anytime.
                      </p>
                      <div className="modal-actions">
                        <button
                          onClick={() => setShowCancelConfirm(false)}
                          className="btn-keep"
                        >
                          Keep Request
                        </button>
                        <button
                          onClick={handleCancel}
                          className="btn-confirm-cancel"
                        >
                          Yes, Cancel It
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="pending-card">
                  <div className="pending-header">
                    <div className="pending-icon">
                      <Clock size={22} color="#D4830A" />
                    </div>
                    <div>
                      <h3 className="pending-title">Request Pending Review</h3>
                      <p className="pending-date">
                        Submitted{" "}
                        {new Date(
                          existingReq.submittedAt ||
                            existingReq.createdAt ||
                            existingReq.updatedAt,
                        ).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <p className="pending-text">
                    You've already submitted an adoption request for{" "}
                    <strong>{pet.name}</strong>. The shop{" "}
                    <strong className="shop">
                      {existingReq.shopName || shopName}
                    </strong>{" "}
                    is reviewing your application — you'll hear back soon.
                  </p>

                  <div className="pending-info">
                    <p>
                      ℹ️ Only one pending request per pet is allowed. You can
                      cancel this request and reapply if needed.
                    </p>
                  </div>

                  <div className="pending-actions">
                    <button
                      onClick={() => navigate("/pets")}
                      className="btn-browse"
                    >
                      Browse More Pets
                    </button>
                    <button
                      onClick={() => setShowCancelConfirm(true)}
                      className="btn-cancel"
                    >
                      <X size={14} /> Cancel Request
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* MULTI-STEP FORM */
              <>
                <div className="step-indicator">
                  <p className="step-label">
                    Adoption Application · Step {step} of {STEPS.length}
                  </p>
                  <div className="steps-row">
                    {STEPS.map((s, i) => (
                      <React.Fragment key={s.id}>
                        <div className="step-item">
                          <div
                            className={`step-circle ${step > s.id ? "completed" : step === s.id ? "active" : "pending"}`}
                          >
                            {step > s.id ? <CheckCircle size={16} /> : s.icon}
                          </div>
                          <span
                            className={`step-title ${step >= s.id ? "completed" : "pending"}`}
                          >
                            {s.label}
                          </span>
                        </div>
                        {i < STEPS.length - 1 && (
                          <div
                            className={`step-connector ${step > s.id ? "completed" : "pending"}`}
                          />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <div className="form-card">
                  {step === 1 && (
                    <div>
                      <h3 className="form-title">Your Living Situation</h3>
                      <p className="form-subtitle">
                        Help us understand your home environment.
                      </p>

                      <div className="form-group">
                        <label className="field-label">Type of housing</label>
                        <div className="options-row">
                          {HOUSING_OPTIONS.map((option) => (
                            <button
                              key={option.value}
                              className={`option-btn ${form.housing === option.value ? "selected" : ""}`}
                              onClick={() => set("housing", option.value)}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="field-label">
                          Do you have a garden or outdoor space?
                        </label>
                        <div className="options-row">
                          {["Yes", "No"].map((h) => (
                            <button
                              key={h}
                              className={`option-btn ${form.hasGarden === h ? "selected" : ""}`}
                              onClick={() => set("hasGarden", h)}
                            >
                              {h}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div>
                      <h3 className="form-title">Other Pets at Home</h3>
                      <p className="form-subtitle">
                        Helps us ensure {pet.name} will feel comfortable.
                      </p>

                      <div className="form-group">
                        <label className="field-label">
                          Do you currently have pets?
                        </label>
                        <div className="options-row">
                          {["Yes", "No"].map((h) => (
                            <button
                              key={h}
                              className={`option-btn ${form.hasPets === h ? "selected" : ""}`}
                              onClick={() => set("hasPets", h)}
                            >
                              {h}
                            </button>
                          ))}
                        </div>
                      </div>

                      {form.hasPets === "Yes" && (
                        <div className="form-group">
                          <label className="field-label">
                            Tell us about them
                          </label>
                          <textarea
                            value={form.petDetails}
                            onChange={(e) => set("petDetails", e.target.value)}
                            placeholder='e.g. "I have a 3yr Labrador and a tabby cat."'
                            rows={3}
                            className="form-textarea"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {step === 3 && (
                    <div>
                      <h3 className="form-title">About You</h3>
                      <p className="form-subtitle">
                        Basic contact information and experience level.
                      </p>

                      <div className="form-row">
                        <div className="form-group">
                          <label className="field-label">Full Name</label>
                          <input
                            value={form.name}
                            onChange={(e) => set("name", e.target.value)}
                            placeholder="Your name"
                            className="form-input"
                          />
                        </div>
                        <div className="form-group">
                          <label className="field-label">Phone Number</label>
                          <input
                            value={form.phone}
                            onChange={(e) =>
                              set(
                                "phone",
                                e.target.value.replace(/[^0-9]/g, "").slice(0, 10),
                              )
                            }
                            placeholder="0xxxxxxxxx"
                            maxLength={10}
                            inputMode="numeric"
                            className={`form-input ${form.phone.length > 0 && form.phone.length < 10 ? "error" : ""}`}
                          />
                          {form.phone.length > 0 && form.phone.length < 10 && (
                            <p className="field-hint">
                              {form.phone.length}/10 digits
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="form-group">
                        <label className="field-label">
                          Experience with pets
                        </label>
                        <div className="options-row">
                          {EXPERIENCE_OPTIONS.map((option) => (
                            <button
                              key={option.value}
                              className={`option-btn ${form.experience === option.value ? "selected" : ""}`}
                              onClick={() => set("experience", option.value)}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 4 && (
                    <div>
                      <h3 className="form-title">Your Message</h3>
                      <p className="form-subtitle">
                        Tell {shopName} why {pet.name} would be a great fit.
                      </p>

                      <div className="form-group">
                        <label className="field-label">
                          Personal message to the shop
                        </label>
                        <textarea
                          value={form.message}
                          onChange={(e) => set("message", e.target.value)}
                          placeholder={`Tell us about your daily routine, why you want to adopt ${pet.name}...`}
                          rows={6}
                          className="form-textarea"
                        />
                        <p
                          className={`char-count ${form.message.trim().length < 10 ? "error" : "valid"}`}
                        >
                          {form.message.trim().length}/10 characters minimum
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="form-nav">
                    {step > 1 ? (
                      <button
                        onClick={() => setStep((s) => s - 1)}
                        className="btn-back"
                      >
                        <ChevronLeft size={15} /> Back
                      </button>
                    ) : (
                      <div />
                    )}

                    {step < 4 ? (
                      <button
                        onClick={() => setStep((s) => s + 1)}
                        disabled={!canNext()}
                        className="btn-continue"
                      >
                        Continue <ChevronRight size={15} />
                      </button>
                    ) : (
                      <button
                        onClick={handleSubmit}
                        disabled={!canNext()}
                        className="btn-submit"
                      >
                        <Heart size={14} /> Submit Adoption Request
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdoptPage;
