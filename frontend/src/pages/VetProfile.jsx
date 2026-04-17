import React, { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  Pencil,
  Share2,
  Check,
  Calendar,
  Users,
  FileText,
  Star,
  ArrowRight,
  Activity,
  MessageSquare,
  ClipboardList,
  TrendingUp,
  TrendingDown,
  MessageCircle,
  Flag,
  ShieldAlert,
  AlertTriangle,
  Trash2,
  Ban,
  X,
} from "lucide-react";
import "@fontsource/manrope";
import "@fontsource/sail";
import { useUser } from "../components/UserContext";
import { getImageUrl } from "../utils/getImageUrl";

const MOCK_VET = {
  name: "Dr. Mosfa",
  role: "Vet",
  specialty: "Small mammals, internal medicine & preventive wellness",
  bio: "Compassionate care for your furry family members. Specializing in small mammals, internal medicine, and preventive wellness for pets.",
  profilePhoto: null,
  isOnline: true,
  telegram: "drmosfa",
  todayAppointments: 8,
  totalPatients: 120,
  rating: 4.9,
  totalReviews: 120,
  patientsServed: 42,
  avgConsultation: "24m",
  patientsChange: "+12%",
  consultationChange: "-5%",
};

const MOCK_PUBLIC_VETS = {
  1: {
    name: "Dr. Mosfa",
    role: "Vet",
    specialty: "Small mammals, internal medicine & preventive wellness",
    bio: "Compassionate care for your furry family members. Specializing in small mammals, internal medicine, and preventive wellness for pets.",
    profilePhoto: null,
    isOnline: true,
    telegram: "drmosfa",
    totalPatients: 120,
    rating: 4.9,
    totalReviews: 120,
  },
};

const MOCK_ACTIVITY = [
  {
    id: 1,
    icon: "record",
    title: "Updated Luna's vaccination record",
    subtitle: "Domestic Short Hair • Today, 10:45 AM",
  },
  {
    id: 2,
    icon: "appointment",
    title: "New appointment booked: Cooper",
    subtitle: "Golden Retriever • Tomorrow, 02:00 PM",
  },
  {
    id: 3,
    icon: "message",
    title: "Message from Mrs. Higgins",
    subtitle: "Regarding dietary follow-up • Yesterday, 04:30 PM",
  },
];

const DEFAULT_AVATAR = "/vet-default.jpg";
const USER_DEFAULT_AVATAR = "/default-avatar.jpg";

const cardStyle = {
  backgroundColor: "rgba(255,255,255,0.82)",
  backdropFilter: "blur(8px)",
  borderRadius: "20px",
  border: "1px solid rgba(255,255,255,0.9)",
  boxShadow: "0 2px 16px rgba(58,90,64,0.07)",
};

const darkCardStyle = {
  backgroundColor: "#588157",
  borderRadius: "20px",
  boxShadow: "0 2px 16px rgba(58,90,64,0.25)",
};

const OVERVIEW_CARDS = (vet, ownId) => [
  {
    icon: <Calendar size={20} color="#588157" />,
    title: "Schedule",
    desc: `You have ${vet.todayAppointments} appointments scheduled for today.`,
    link: "Manage Calendar",
    href: "/vet/schedule",
    disabled: false,
  },
  {
    icon: <Users size={20} color="#588157" />,
    title: "Patients",
    desc: `Manage ${vet.totalPatients}+ registered pets and their owners.`,
    link: "View Patient List",
    href: "/vet/patients",
    disabled: false,
  },
  {
    icon: <FileText size={20} color="#588157" />,
    title: "Medical Records",
    desc: "Secure digital health histories and prescriptions.",
    link: "Coming Soon",
    href: null,
    disabled: true,
  },
  {
    icon: <Star size={20} color="#588157" />,
    title: "Reviews",
    desc: `${vet.totalReviews}+ happy clients shared their experiences.`,
    link: "Read Feedback",
    href: `/vet/${ownId}/reviews`,
    disabled: false,
  },
];

const ActivityIcon = ({ type }) => {
  const icons = {
    record: <ClipboardList size={16} color="#588157" />,
    appointment: <Calendar size={16} color="#588157" />,
    message: <MessageSquare size={16} color="#588157" />,
  };
  return (
    <div
      style={{
        width: "36px",
        height: "36px",
        borderRadius: "10px",
        backgroundColor: "rgba(88,129,87,0.12)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {icons[type]}
    </div>
  );
};

const TestimonialCard = ({ review: r }) => (
  <div
    style={{
      backgroundColor: "#A3B18A",
      borderRadius: "16px",
      padding: "20px",
      boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
    }}
  >
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        marginBottom: "12px",
      }}
    >
      <img
        src={getImageUrl(r.reviewer?.image || r.reviewer?.profilePhoto || r.photo) || USER_DEFAULT_AVATAR}
        alt={r.reviewer?.name || "Reviewer"}
        style={{
          width: "42px",
          height: "42px",
          borderRadius: "50%",
          objectFit: "cover",
          border: "2px solid white",
        }}
      />
      <div>
        <p
          style={{
            margin: 0,
            fontWeight: "700",
            fontSize: "14px",
            color: "#2d3a2e",
          }}
        >
          {r.reviewer?.name || "Anonymous"}
        </p>
        <p style={{ margin: 0, fontSize: "12px", color: "#5a6a5c" }}>
          {r.createdAt
            ? new Date(r.createdAt).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })
            : ""}
        </p>
      </div>
    </div>
    <p
      style={{
        margin: "0 0 12px",
        fontSize: "13px",
        color: "#3a4a3c",
        lineHeight: "1.6",
      }}
    >
      "{r.comment}"
    </p>
    <div style={{ display: "flex", gap: "2px" }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          style={{ color: i < r.rating ? "#588157" : "#ccc", fontSize: "15px" }}
        >
          ★
        </span>
      ))}
    </div>
  </div>
);

// ── Admin Action Modal (reusable) ─────────────────────────────────────────────
const AdminModal = ({
  modal,
  vet,
  adminReason,
  setAdminReason,
  adminDone,
  onConfirm,
  onClose,
}) => {
  if (!modal) return null;
  const isReport = modal === "report";
  const colors = {
    ban: "#c0392b",
    delete: "#c0392b",
    warn: "#D4830A",
    report: "#3A5A40",
  };
  const labels = {
    ban: "🚫 Ban Vet",
    warn: "⚠️ Send Warning",
    delete: "🗑️ Delete Account",
    report: "🚩 Report Vet",
  };
  const descs = {
    ban: `This will prevent ${vet?.name} from being booked or appearing in listings.`,
    warn: `A warning message will be sent to ${vet?.name}.`,
    delete: `This will permanently delete ${vet?.name}'s account. This cannot be undone.`,
    report: "Your report will be reviewed by the admin team.",
  };
  const doneLabels = {
    ban: "Account banned",
    warn: "Warning sent",
    delete: "Account deleted",
    report: "Report submitted",
  };
  const doneIcons = { ban: "🚫", warn: "⚠️", delete: "🗑️", report: "🚩" };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "20px",
          padding: "28px",
          width: "100%",
          maxWidth: "420px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
      >
        {adminDone ? (
          <div style={{ textAlign: "center", padding: "16px 0" }}>
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>
              {doneIcons[adminDone]}
            </div>
            <p
              style={{
                margin: 0,
                fontWeight: "700",
                fontSize: "15px",
                color: "#2d3a2e",
              }}
            >
              {doneLabels[adminDone]}
            </p>
          </div>
        ) : (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "16px",
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: "16px",
                  fontWeight: "800",
                  color: colors[modal],
                }}
              >
                {labels[modal]}
              </h3>
              <button
                onClick={onClose}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px",
                }}
              >
                <X size={18} color="#aaa" />
              </button>
            </div>
            <p
              style={{ margin: "0 0 14px", fontSize: "13px", color: "#6a7a6c" }}
            >
              {descs[modal]}
            </p>
            <label
              style={{
                display: "block",
                fontSize: "12px",
                fontWeight: "700",
                color: "#5a6a5c",
                marginBottom: "8px",
              }}
            >
              {modal === "warn" ? "Warning message" : "Reason"}
            </label>
            <textarea
              value={adminReason}
              onChange={(e) => setAdminReason(e.target.value)}
              placeholder={
                modal === "warn"
                  ? "Write the warning message..."
                  : "Describe the reason..."
              }
              rows={3}
              style={{
                width: "100%",
                padding: "11px 14px",
                borderRadius: "12px",
                border: "1.5px solid #DAD7CD",
                fontSize: "13px",
                fontFamily: "Manrope, sans-serif",
                resize: "none",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
            <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
              <button
                onClick={onClose}
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: "100px",
                  border: "1.5px solid #DAD7CD",
                  backgroundColor: "transparent",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: "700",
                  fontFamily: "Manrope, sans-serif",
                  color: "#888",
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => onConfirm(modal)}
                disabled={!adminReason.trim()}
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: "100px",
                  border: "none",
                  cursor: adminReason.trim() ? "pointer" : "not-allowed",
                  fontSize: "13px",
                  fontWeight: "700",
                  fontFamily: "Manrope, sans-serif",
                  color: "white",
                  backgroundColor: colors[modal],
                  opacity: adminReason.trim() ? 1 : 0.5,
                }}
              >
                Confirm
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ── Main Component ─────────────────────────────────────────────────────────────
const VetProfile = () => {
  const { user } = useUser();
  const navigate = useNavigate();
  const [vet, setVet] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [adminModal, setAdminModal] = useState(null);
  const [adminReason, setAdminReason] = useState("");
  const [adminDone, setAdminDone] = useState(null);

  const { id } = useParams();
  const isOwnProfile = !id || id === "profile";

  // Admin: real token in prod, mock role check in dev
  // TODO: in production, replace with: !!localStorage.getItem('adminToken')
  const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const ownId = savedUser?.id || savedUser?._id;
  const isAdmin = savedUser?.role === "admin" || user?.role === "admin";

  useEffect(() => {
    const loadVet = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");

        // ── SECURITY: own profile requires login ──
        if (!token && !id) {
          navigate("/login");
          return;
        }

        if (id) {
          // ── PUBLIC PROFILE VIEW ──
          const res = await fetch(
            `http://localhost:3000/api/veterinarians/${id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );

          // ── SECURITY: token expired ──
          if (res.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
            return;
          }

          const data = await res.json();
          if (data.success) setVet(data.data);

          // Fetch reviews for this vet
          // TODO: reviews system not built yet on backend  DONE YA 7ABIBI BY MAHDI
          // GET /api/veterinarians/:id/reviews
          const reviewsRes = await fetch(
            `http://localhost:3000/api/veterinarians/${id}/reviews`,
          );
          const reviewsData = await reviewsRes.json();
          if (reviewsData.success) setReviews(reviewsData.data);
        } else {
          // ── OWN PROFILE VIEW ──
          const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
          const userId = savedUser?.id || savedUser?._id;
          // ── SECURITY: no saved user ──
          if (!userId) {
            navigate("/login");
            return;
          }

          const res = await fetch(
            `http://localhost:3000/api/veterinarians/${userId}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );

          // ── SECURITY: token expired ──
          if (res.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
            return;
          }

          const data = await res.json();
          if (data.success) setVet(data.data);

          // TODO: fetch real appointments count
          // GET /api/veterinarians/:id/appointments
          // TODO: fetch real patients count
          // GET /api/veterinarians/:id/patients

          const reviewsRes = await fetch(
            `http://localhost:3000/api/veterinarians/${userId}/reviews`,
            { headers: { Authorization: `Bearer ${token}` } },
          );
          const reviewsData = await reviewsRes.json();
          if (reviewsData.success) setReviews(reviewsData.data);
        }
      } catch (err) {
        console.error("Failed to load vet profile:", err);
      } finally {
        setLoading(false);
      }
    };

    loadVet();
  }, [id]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // for later when real reviews are implemented
  const handleSubmitReview = async () => {
    if (!selectedRating || !comment.trim()) return;
    setSubmitting(true);

    const token = localStorage.getItem("token");

    // ── SECURITY: must be logged in to review ──
    if (!token) {
      navigate("/login");
      setSubmitting(false);
      return;
    }

    // can't review your own profile
    if (isOwnProfile) {
      setSubmitting(false);
      return;
    }

    try {
      const res = await fetch(
        `http://localhost:3000/api/veterinarians/${id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ rating: selectedRating, comment }),
        },
      );

      const data = await res.json();

      if (res.status === 401) {
        // token expired
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }

      if (res.status === 400 && data.message?.includes("already reviewed")) {
        // user already reviewed this vet
        alert("You have already reviewed this veterinarian.");
        return;
      }

      if (res.ok && data.success) {
        setReviews((prev) => [data.data, ...prev]);
        setComment("");
        setSelectedRating(0);
      }
    } catch (err) {
      console.error("Failed to submit review:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminConfirm = async (action) => {
    if (!adminReason.trim()) return;

    const token = localStorage.getItem("token");

    // ── SECURITY: no token ──
    if (!token) {
      navigate("/login");
      return;
    }

    try {
      if (action === "ban") {
        const res = await fetch(
          `http://localhost:3000/api/admin/users/${id}/ban`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ reason: adminReason }),
          },
        );
        // ── SECURITY: not admin or token expired ──
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }
      } else if (action === "delete") {
        const res = await fetch(`http://localhost:3000/api/admin/users/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        // ── SECURITY: not admin or token expired ──
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }
      } else if (action === "warn") {
        // TODO: warning system not built yet
        // POST /api/admin/users/:id/warn { message: adminReason }
        console.log("warn not implemented yet");
      } else if (action === "report") {
        // TODO: reports system not built yet
        // POST /api/reports { targetId: id, targetType: 'vet', reason: adminReason }
        console.log("report not implemented yet");
      }

      setAdminDone(action);
      setTimeout(() => {
        setAdminModal(null);
        setAdminReason("");
        setAdminDone(null);
      }, 1800);
    } catch (err) {
      console.error("Admin action failed:", err);
    }
  };

  const closeModal = () => {
    setAdminModal(null);
    setAdminReason("");
  };

  if (loading || !vet)
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <p style={{ color: "#588157", fontFamily: "Manrope, sans-serif" }}>
          Loading...
        </p>
      </div>
    );

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundImage: "url('/backgroundVet.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        marginTop: "-70px",
        padding: "110px 48px 48px 48px",
        boxSizing: "border-box",
        fontFamily: "Manrope, sans-serif",
      }}
    >
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        textarea:focus { outline: none; }
        .overview-card { transition: transform 0.2s, box-shadow 0.2s; }
        .overview-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(58,90,64,0.13) !important; }
        .admin-action:hover { opacity: 0.8; }
      `}</style>

      <div
        style={{
          maxWidth: "1050px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        {/* ── ADMIN TOOLBAR ── */}
        {isAdmin && !isOwnProfile && (
          <div
            style={{
              borderRadius: "14px",
              padding: "12px 20px",
              backgroundColor: "#1a0a0a",
              border: "1px solid rgba(192,57,43,0.35)",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <ShieldAlert size={15} color="#e74c3c" />
            <span
              style={{
                fontSize: "12px",
                fontWeight: "700",
                color: "#e74c3c",
                flex: 1,
                letterSpacing: "0.5px",
              }}
            >
              ADMIN VIEW — {vet.name}
            </span>
            <button
              className="admin-action"
              onClick={() => setAdminModal("warn")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 14px",
                borderRadius: "100px",
                border: "none",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "700",
                fontFamily: "Manrope, sans-serif",
                backgroundColor: "rgba(212,131,10,0.2)",
                color: "#D4830A",
                transition: "opacity 0.15s",
              }}
            >
              <AlertTriangle size={12} /> Warn
            </button>
            <button
              className="admin-action"
              onClick={() => setAdminModal("ban")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 14px",
                borderRadius: "100px",
                border: "none",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "700",
                fontFamily: "Manrope, sans-serif",
                backgroundColor: "rgba(192,57,43,0.2)",
                color: "#e74c3c",
                transition: "opacity 0.15s",
              }}
            >
              <Ban size={12} /> Ban
            </button>
            <button
              className="admin-action"
              onClick={() => setAdminModal("delete")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "7px 14px",
                borderRadius: "100px",
                border: "none",
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: "700",
                fontFamily: "Manrope, sans-serif",
                backgroundColor: "rgba(120,0,0,0.25)",
                color: "#c0392b",
                transition: "opacity 0.15s",
              }}
            >
              <Trash2 size={12} /> Delete Account
            </button>
          </div>
        )}

        {/* ── MODAL ── */}
        <AdminModal
          modal={adminModal}
          vet={vet}
          adminReason={adminReason}
          setAdminReason={setAdminReason}
          adminDone={adminDone}
          onConfirm={handleAdminConfirm}
          onClose={closeModal}
        />

        {/* ── PROFILE CARD ── */}
        <div
          style={{
            ...cardStyle,
            padding: "32px",
            display: "flex",
            gap: "28px",
            alignItems: "center",
            animation: "fadeUp 0.5s ease forwards",
            opacity: 0,
          }}
        >
          <div style={{ position: "relative", flexShrink: 0 }}>
            <div
              style={{
                width: "110px",
                height: "110px",
                borderRadius: "50%",
                overflow: "hidden",
                border: "4px solid rgba(88,129,87,0.3)",
              }}
            >
              <img
                src={getImageUrl(vet.image || vet.profilePhoto) || DEFAULT_AVATAR}
                alt={vet.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            {vet.isOnline && (
              <div
                style={{
                  position: "absolute",
                  bottom: "6px",
                  right: "6px",
                  width: "14px",
                  height: "14px",
                  backgroundColor: "#4CAF50",
                  borderRadius: "50%",
                  border: "2px solid white",
                }}
              />
            )}
          </div>

          <div style={{ flex: 1 }}>
            <span
              style={{
                display: "inline-block",
                backgroundColor: "#588157",
                color: "white",
                fontSize: "10px",
                fontWeight: "700",
                padding: "3px 12px",
                borderRadius: "20px",
                letterSpacing: "1px",
                marginBottom: "10px",
              }}
            >
              VETERINARIAN
            </span>
            <h1
              style={{
                margin: "0 0 8px",
                fontSize: "2.4rem",
                fontWeight: "400",
                color: "#2d3a2e",
                fontFamily: "Sail, serif",
                fontStyle: "italic",
                letterSpacing: "-0.5px",
              }}
            >
              {vet.name}
            </h1>
            <p
              style={{
                margin: "0 0 20px",
                color: "#5a6a5c",
                fontSize: "14px",
                lineHeight: "1.6",
                maxWidth: "500px",
              }}
            >
              {vet.bio}
            </p>

            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              {isOwnProfile ? (
                <>
                  <button
                    onClick={() => navigate("/edit")}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      backgroundColor: "#588157",
                      color: "white",
                      border: "none",
                      borderRadius: "100px",
                      padding: "10px 22px",
                      fontSize: "13px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    <Pencil size={13} /> Edit Profile
                  </button>
                  <button
                    onClick={handleShare}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      backgroundColor: "transparent",
                      color: "#588157",
                      border: "1.5px solid #588157",
                      borderRadius: "100px",
                      padding: "10px 22px",
                      fontSize: "13px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    {copied ? (
                      <>
                        <Check size={13} /> Copied!
                      </>
                    ) : (
                      <>
                        <Share2 size={13} /> Share Profile
                      </>
                    )}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() =>
                      window.open(`https://t.me/${vet.telegram}`, "_blank")
                    }
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      backgroundColor: "#588157",
                      color: "white",
                      border: "none",
                      borderRadius: "100px",
                      padding: "10px 22px",
                      fontSize: "13px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    <MessageCircle size={13} /> Message
                  </button>
                  <button
                    onClick={handleShare}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      backgroundColor: "transparent",
                      color: "#588157",
                      border: "1.5px solid #588157",
                      borderRadius: "100px",
                      padding: "10px 22px",
                      fontSize: "13px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    {copied ? (
                      <>
                        <Check size={13} /> Copied!
                      </>
                    ) : (
                      <>
                        <Share2 size={13} /> Share Profile
                      </>
                    )}
                  </button>
                  {/* Report — visible to everyone on public view including admin */}
                  <button
                    onClick={() => setAdminModal("report")}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      backgroundColor: "transparent",
                      color: "#c0392b",
                      border: "1.5px solid rgba(192,57,43,0.3)",
                      borderRadius: "100px",
                      padding: "10px 22px",
                      fontSize: "13px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    <Flag size={13} /> Report
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ── PROFESSIONAL OVERVIEW — own profile only ── */}
        {isOwnProfile && (
          <div
            style={{
              animation: "fadeUp 0.5s ease forwards",
              animationDelay: "0.1s",
              opacity: 0,
            }}
          >
            <p
              style={{
                margin: "0 0 14px",
                fontSize: "15px",
                fontWeight: "600",
                color: "#2d3a2e",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <Activity size={16} color="#588157" /> Professional Overview
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "14px",
              }}
            >
              {OVERVIEW_CARDS(vet, ownId).map((item, i) => {
                const inner = (
                  <div
                    className={item.disabled ? "" : "overview-card"}
                    style={{
                      ...cardStyle,
                      padding: "20px",
                      cursor: item.disabled ? "default" : "pointer",
                      opacity: item.disabled ? 0.6 : 1,
                    }}
                  >
                    <div style={{ marginBottom: "14px" }}>{item.icon}</div>
                    <h3
                      style={{
                        margin: "0 0 8px",
                        fontSize: "15px",
                        fontWeight: "600",
                        color: "#2d3a2e",
                      }}
                    >
                      {item.title}
                    </h3>
                    <p
                      style={{
                        margin: "0 0 14px",
                        fontSize: "12px",
                        color: "#6a7a6c",
                        lineHeight: "1.6",
                      }}
                    >
                      {item.desc}
                    </p>
                    <span
                      style={{
                        fontSize: "12px",
                        color: item.disabled ? "#aaa" : "#588157",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      {item.link} {!item.disabled && <ArrowRight size={12} />}
                    </span>
                  </div>
                );
                return item.disabled ? (
                  <div key={i}>{inner}</div>
                ) : (
                  <Link
                    key={i}
                    to={item.href}
                    style={{ textDecoration: "none" }}
                  >
                    {inner}
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* ── PUBLIC STATS ── */}
        {!isOwnProfile && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "14px",
              animation: "fadeUp 0.5s ease forwards",
              animationDelay: "0.1s",
              opacity: 0,
            }}
          >
            {[
              { label: "Total Patients", value: `${vet.totalPatients}+` },
              {
                label: "Rating",
                value: vet.rating ? `${vet.rating} ★` : "No ratings yet",
              },
              { label: "Reviews", value: `${vet.totalReviews}+` },
            ].map((s, i) => (
              <div
                key={i}
                style={{ ...cardStyle, padding: "20px", textAlign: "center" }}
              >
                <p
                  style={{
                    margin: "0 0 4px",
                    fontSize: "28px",
                    fontWeight: "700",
                    color: "#588157",
                  }}
                >
                  {s.value}
                </p>
                <p style={{ margin: 0, fontSize: "12px", color: "#6a7a6c" }}>
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* ── BOTTOM SECTION ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isOwnProfile ? "2fr 1fr" : "1fr",
            gap: "20px",
            animation: "fadeUp 0.5s ease forwards",
            animationDelay: "0.2s",
            opacity: 0,
          }}
        >
          {isOwnProfile ? (
            <div style={{ ...cardStyle, padding: "28px" }}>
              <h3
                style={{
                  margin: "0 0 20px",
                  fontSize: "17px",
                  fontWeight: "600",
                  color: "#2d3a2e",
                }}
              >
                Recent Activity
              </h3>
              <div style={{ display: "flex", flexDirection: "column" }}>
                {MOCK_ACTIVITY.map((item, i) => (
                  <div
                    key={item.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "14px",
                      padding: "14px 0",
                      borderBottom:
                        i < MOCK_ACTIVITY.length - 1
                          ? "1px solid rgba(0,0,0,0.06)"
                          : "none",
                    }}
                  >
                    <ActivityIcon type={item.icon} />
                    <div>
                      <p
                        style={{
                          margin: "0 0 2px",
                          fontSize: "14px",
                          fontWeight: "600",
                          color: "#2d3a2e",
                        }}
                      >
                        {item.title}
                      </p>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "12px",
                          color: "#8a9a8c",
                        }}
                      >
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            >
              <div style={{ ...cardStyle, padding: "24px" }}>
                <h3
                  style={{
                    margin: "0 0 16px",
                    fontSize: "16px",
                    fontWeight: "600",
                    color: "#2d3a2e",
                  }}
                >
                  Leave a Review
                </h3>
                <div
                  style={{ display: "flex", gap: "4px", marginBottom: "14px" }}
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span
                      key={i}
                      onMouseEnter={() => setHoverRating(i + 1)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setSelectedRating(i + 1)}
                      style={{
                        fontSize: "28px",
                        cursor: "pointer",
                        color:
                          i < (hoverRating || selectedRating)
                            ? "#588157"
                            : "#ccc",
                        transition: "color 0.15s",
                      }}
                    >
                      ★
                    </span>
                  ))}
                  {selectedRating > 0 && (
                    <span
                      style={{
                        marginLeft: "8px",
                        fontSize: "13px",
                        color: "#588157",
                        fontWeight: "600",
                        alignSelf: "center",
                      }}
                    >
                      {
                        ["", "Poor", "Fair", "Good", "Very Good", "Excellent"][
                          selectedRating
                        ]
                      }
                    </span>
                  )}
                </div>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with this vet..."
                  rows={3}
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: "12px",
                    border: "1px solid rgba(88,129,87,0.3)",
                    backgroundColor: "rgba(88,129,87,0.05)",
                    fontSize: "13px",
                    color: "#2d3a2e",
                    resize: "none",
                    fontFamily: "Manrope, sans-serif",
                    boxSizing: "border-box",
                  }}
                />
                <button
                  onClick={handleSubmitReview}
                  disabled={!selectedRating || !comment.trim() || submitting}
                  style={{
                    marginTop: "10px",
                    backgroundColor:
                      !selectedRating || !comment.trim()
                        ? "rgba(88,129,87,0.3)"
                        : "#588157",
                    color: "white",
                    border: "none",
                    borderRadius: "100px",
                    padding: "10px 22px",
                    fontSize: "13px",
                    fontWeight: "600",
                    cursor:
                      !selectedRating || !comment.trim()
                        ? "not-allowed"
                        : "pointer",
                  }}
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </div>
              <div style={{ ...cardStyle, padding: "24px" }}>
                <h3
                  style={{
                    margin: "0 0 16px",
                    fontSize: "16px",
                    fontWeight: "600",
                    color: "#2d3a2e",
                  }}
                >
                  Reviews ({reviews.length})
                </h3>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                  }}
                >
                  {reviews.map((r) => (
                    <TestimonialCard key={r._id} review={r} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {isOwnProfile && (
            <div
              style={{
                ...darkCardStyle,
                padding: "28px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <h3
                  style={{
                    margin: "0 0 6px",
                    fontSize: "17px",
                    fontWeight: "600",
                    color: "white",
                  }}
                >
                  Practice Performance
                </h3>
                <p
                  style={{
                    margin: "0 0 28px",
                    fontSize: "12px",
                    color: "rgba(255,255,255,0.6)",
                  }}
                >
                  Your weekly highlights overview
                </p>
                <div style={{ marginBottom: "24px" }}>
                  <p
                    style={{
                      margin: "0 0 4px",
                      fontSize: "11px",
                      fontWeight: "700",
                      color: "rgba(255,255,255,0.5)",
                      letterSpacing: "1px",
                      textTransform: "uppercase",
                    }}
                  >
                    Patients Served
                  </p>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "space-between",
                    }}
                  >
                    <p
                      style={{
                        margin: 0,
                        fontSize: "42px",
                        fontWeight: "700",
                        color: "white",
                        lineHeight: 1,
                      }}
                    >
                      {vet.patientsServed}
                    </p>
                    <span
                      style={{
                        fontSize: "13px",
                        color: "#A3B18A",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <TrendingUp size={13} /> {vet.patientsChange}
                    </span>
                  </div>
                </div>
                <div style={{ marginBottom: "28px" }}>
                  <p
                    style={{
                      margin: "0 0 4px",
                      fontSize: "11px",
                      fontWeight: "700",
                      color: "rgba(255,255,255,0.5)",
                      letterSpacing: "1px",
                      textTransform: "uppercase",
                    }}
                  >
                    Avg. Consultation
                  </p>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-end",
                      justifyContent: "space-between",
                    }}
                  >
                    <p
                      style={{
                        margin: 0,
                        fontSize: "42px",
                        fontWeight: "700",
                        color: "white",
                        lineHeight: 1,
                      }}
                    >
                      {vet.avgConsultation}
                    </p>
                    <span
                      style={{
                        fontSize: "13px",
                        color: "#e07070",
                        fontWeight: "600",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <TrendingDown size={13} /> {vet.consultationChange}
                    </span>
                  </div>
                </div>
              </div>
              <button
                style={{
                  width: "100%",
                  backgroundColor: "white",
                  color: "#588157",
                  border: "none",
                  borderRadius: "100px",
                  padding: "12px",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                View Detailed Reports
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VetProfile;
