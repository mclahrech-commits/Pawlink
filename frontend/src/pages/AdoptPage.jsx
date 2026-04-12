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
  useEffect(() => {
    const fetchExistingRequest = async () => {
      if (!user) return;
      try {
        const response = await fetch(`${API_URL}/animals/my-requests`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        const data = await response.json();
        if (data.success) {
          const pending = data.data.find(
            (req) => req.pet._id === id && req.status === "pending",
          );
          if (pending) {
            setExistingReq({
              ...pending,
              submittedAt: pending.submittedAt || pending.createdAt,
              shopName: pending.shopName || shopName,
            });
          }
        }
      } catch (err) {
        console.error("Error fetching requests:", err);
      }
    };

    if (user && id) {
      fetchExistingRequest();
    }
  }, [user, id, shopName]);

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
      console.error("Adoption request failed:", err);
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

  const handleCancel = () => {
    setExistingReq(null);
    setShowCancelConfirm(false);
  };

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
      <div className="adopt-page success-page">
        <div className="success-content">
          <div className="success-icon">🐾</div>
          <h2>Request Sent!</h2>
          <p>
            Your adoption request for <strong>{pet.name}</strong> has been
            submitted to <strong>{shopName}</strong>. They'll review your
            application and get back to you soon.
          </p>
          <div className="success-buttons">
            <button onClick={() => navigate("/pets")} className="btn-secondary">
              Browse More Pets
            </button>
            <button onClick={() => navigate(`/pets/`)} className="btn-primary">
              Visit Pet Page
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <div className="adopt-page">
      <style>{`
        .adopt-page {
          min-height: 100vh;
          background-color: #F5F2EC;
          font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
          padding: 40px clamp(16px, 4vw, 48px);
          box-sizing: border-box;
          margin-top: -70px;
          padding-top: 110px;
        }
        
        .adopt-page.not-found,
        .adopt-page.success-page {
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 0;
          padding-top: 40px;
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
          opacity: 0;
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
          margin-bottom: 22px;
        }
        
        .form-group:last-child {
          margin-bottom: 0;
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
        
        .pending-info {
          background-color: #FFF9F0;
          border-radius: 12px;
          padding: 14px 16px;
          margin-bottom: 24px;
          border: 1px solid rgba(212,131,10,0.15);
        }
        
        .pending-info p {
          margin: 0;
          font-size: 12px;
          color: #888;
          line-height: 1.6;
        }
        
        .pending-actions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }
        
        .btn-browse {
          flex: 1;
          min-width: 140px;
          padding: 12px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: transparent;
          color: #3A5A40;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s;
        }
        
        .btn-browse:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.05);
        }
        
        .btn-cancel {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 12px 20px;
          border-radius: 12px;
          border: 1.5px solid rgba(192,57,43,0.3);
          background-color: rgba(192,57,43,0.05);
          color: #c0392b;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s;
        }
        
        .btn-cancel:hover {
          background-color: rgba(192,57,43,0.1);
        }
        
        /* Modal */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(0,0,0,0.45);
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          box-sizing: border-box;
        }
        
        .modal-content {
          background-color: white;
          border-radius: 20px;
          padding: 28px;
          max-width: 400px;
          width: 100%;
          box-shadow: 0 20px 60px rgba(0,0,0,0.2);
          box-sizing: border-box;
        }
        
        .modal-title {
          margin: 0 0 10px;
          font-size: 16px;
          font-weight: 800;
          color: #c0392b;
        }
        
        .modal-text {
          margin: 0 0 22px;
          font-size: 13px;
          color: #888;
          line-height: 1.6;
        }
        
        .modal-text strong {
          color: #2d3a2e;
        }
        
        .modal-actions {
          display: flex;
          gap: 10px;
        }
        
        .btn-keep {
          flex: 1;
          padding: 11px;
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
        
        .btn-keep:hover {
          border-color: #3A5A40;
          color: #3A5A40;
        }
        
        .btn-confirm-cancel {
          flex: 1;
          padding: 11px;
          border-radius: 12px;
          border: none;
          background-color: #c0392b;
          color: white;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: background-color 0.2s;
        }
        
        .btn-confirm-cancel:hover {
          background-color: #a93226;
        }
        
        /* Success Page */
        .success-content {
          text-align: center;
          max-width: 420px;
          padding: 20px;
        }
        
        .success-icon {
          font-size: 60px;
          margin-bottom: 16px;
        }
        
        .success-content h2 {
          margin: 0 0 10px;
          font-size: clamp(1.5rem, 4vw, 1.8rem);
          font-weight: 800;
          color: #2d3a2e;
          font-family: 'Sail', serif;
          font-style: italic;
        }
        
        .success-content p {
          margin: 0 0 24px;
          color: #888;
          font-size: 14px;
          line-height: 1.7;
        }
        
        .success-content strong {
          color: #3A5A40;
        }
        
        .success-buttons {
          display: flex;
          gap: 12px;
          justify-content: center;
          flex-wrap: wrap;
        }
        
        .btn-primary,
        .btn-secondary {
          padding: 12px 24px;
          border-radius: 12px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.2s;
          border: none;
        }
        
        .btn-primary {
          background-color: #3A5A40;
          color: white;
        }
        
        .btn-primary:hover {
          background-color: #2d4431;
        }
        
        .btn-secondary {
          border: 1.5px solid #E0DDD6;
          background-color: white;
          color: #3A5A40;
        }
        
        .btn-secondary:hover {
          border-color: #3A5A40;
        }
        
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        /* Tablet Breakpoint */
        @media (max-width: 968px) {
          .adopt-grid {
            grid-template-columns: 280px 1fr;
            gap: 20px;
          }
          
          .pet-image-container {
            height: 180px;
          }
          
          .form-card {
            padding: 24px;
          }
          
          .step-indicator {
            padding: 16px;
          }
          
          .step-title {
            font-size: 9px;
          }
        }
        
        /* Mobile Breakpoint */
        @media (max-width: 768px) {
          .adopt-page {
            margin-top: 0;
            padding-top: 80px;
          }
          
          .adopt-grid {
            grid-template-columns: 1fr;
          }
          
          .pet-sidebar {
            position: relative;
            top: 0;
            order: -1;
          }
          
          .pet-card {
            max-width: 100%;
          }
          
          .pet-image-container {
            height: 200px;
          }
          
          .form-row {
            grid-template-columns: 1fr;
          }
          
          .options-row {
            gap: 8px;
          }
          
          .option-btn {
            padding: 10px 14px;
            font-size: 12px;
            flex: 1;
            min-width: calc(50% - 4px);
          }
          
          .step-circle {
            width: 32px;
            height: 32px;
          }
          
          .step-title {
            display: none;
          }
          
          .form-nav {
            flex-direction: column-reverse;
            gap: 12px;
          }
          
          .btn-back,
          .btn-continue,
          .btn-submit {
            width: 100%;
            justify-content: center;
            margin-left: 0;
          }
          
          .pending-actions {
            flex-direction: column;
          }
          
          .btn-browse,
          .btn-cancel {
            width: 100%;
          }
          
          .modal-actions {
            flex-direction: column;
          }
          
          .success-buttons {
            flex-direction: column;
          }
          
          .btn-primary,
          .btn-secondary {
            width: 100%;
          }
        }
        
        /* Small Mobile */
        @media (max-width: 380px) {
          .form-card {
            padding: 20px 16px;
          }
          
          .pending-card {
            padding: 24px 16px;
          }
          
          .option-btn {
            min-width: 100%;
          }
        }
        
        /* Touch devices */
        @media (hover: none) and (pointer: coarse) {
          .option-btn:hover {
            border-color: #E0DDD6;
            color: #888;
          }
          
          .option-btn.selected:hover {
            border-color: #3A5A40;
            color: #3A5A40;
          }
        }
        
        /* Reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .pet-card,
          .form-section {
            animation: none;
            opacity: 1;
          }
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
                                e.target.value.replace(/\\D/g, "").slice(0, 10),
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
