import React, { useState, useEffect } from "react";
import AdoptionRequestModal from "../components/AdoptionRequestModal";
import { useParams, useNavigate } from "react-router-dom";
import {
  Pencil,
  Share2,
  PawPrint,
  Package,
  BarChart2,
  Star,
  ChevronRight,
  ShieldCheck,
  Check,
  CheckCircle,
  XCircle,
  MapPin,
  Calendar,
  Send,
  Flag,
  ShieldAlert,
  AlertTriangle,
  Trash2,
  Ban,
  X,
} from "lucide-react";
import { useUser } from "../components/UserContext";
import "@fontsource/manrope";
import { getImageUrl } from "../utils/getImageUrl";

const MOCK_SHOP = {
  name: "Pawlink Pet Shop",
  role: "PetShop",
  bio: "Providing premium care, organic treats, and finding forever homes for our furry friends since 2015.",
  profilePhoto: null,
  totalAdoptions: 12,
  rating: 4.3,
  monthlyVisits: 843,
};

const MOCK_PETS = [
  { id: 1, image: "/dog1.jpg" },
  { id: 2, image: "/dog2.jpg" },
  { id: 3, image: "/dog3.jpg" },
];

const MOCK_ORDERS = [
  {
    id: 1,
    ref: "#REQ-8291",
    type: "Adoption: Bella (Golden)",
    status: "Pending",
    statusColor: "#D4830A",
    statusBg: "#FFF3CD",
    time: "2h ago",
    read: false,
    isAdoption: true,
    requester: {
      id: "12",
      name: "Nasro Ben",
      photo: "/dog1.jpg",
      location: "Djelfa",
      memberSince: "2023",
    },
    details: {
      phone: "0540856949",
      housing: "House",
      hasGarden: "Yes",
      experience: "Some experience",
      hasPets: "No",
      message:
        "We recently lost our senior Golden and our home feels empty. We have a large fenced backyard and live near a park. My partner and I work from home most days and are looking for a companion for our daily walks.",
    },
  },
  {
    id: 2,
    ref: "#ORD-1022",
    type: "Premium Kibble x3",
    status: "Processing",
    statusColor: "#2563EB",
    statusBg: "#DBEAFE",
    time: "5h ago",
    read: false,
    isAdoption: false,
  },
  {
    id: 3,
    ref: "#REQ-8288",
    type: "Adoption: Luna (Calico)",
    status: "Finalized",
    statusColor: "#3A5A40",
    statusBg: "#D4EDDA",
    time: "Yesterday",
    read: true,
    isAdoption: true,
    requester: {
      id: "7",
      name: "Sara Meziane",
      photo: "/dog2.jpg",
      location: "Oran",
      memberSince: "2022",
    },
    details: {
      phone: "0550123456",
      housing: "Apartment",
      hasGarden: "No",
      experience: "Very experienced",
      hasPets: "Yes",
      petDetails: "One tabby cat, 4 years old",
      message:
        "I have been a cat lover my whole life. Luna would have a calm loving home with lots of attention.",
    },
  },
  {
    id: 4,
    ref: "#ORD-1019",
    type: "Cat Litter Box x2",
    status: "Delivered",
    statusColor: "#3A5A40",
    statusBg: "#D4EDDA",
    time: "2 days ago",
    read: true,
    isAdoption: false,
  },
  {
    id: 5,
    ref: "#REQ-8271",
    type: "Adoption: Milo (Siamese)",
    status: "Finalized",
    statusColor: "#3A5A40",
    statusBg: "#D4EDDA",
    time: "3 days ago",
    read: true,
    isAdoption: true,
    requester: {
      id: "3",
      name: "Yacine Bouri",
      photo: "/dog3.jpg",
      location: "Algiers",
      memberSince: "2024",
    },
    details: {
      phone: "0661234567",
      housing: "Villa",
      hasGarden: "Yes",
      experience: "Very experienced",
      hasPets: "No",
      message:
        "Big fan of Siamese cats. I have a spacious villa and work from home full time so Milo will never be alone.",
    },
  },
];

const MOCK_REVIEWS = [
  {
    id: 1,
    name: "Sara Meziane",
    photo: "/dog2.jpg",
    date: "March 2025",
    review:
      "Amazing shop! The adoption process was smooth and the staff was super helpful.",
    rating: 5,
  },
  {
    id: 2,
    name: "Yacine Bouri",
    photo: "/dog3.jpg",
    date: "February 2025",
    review: "Bella settled in perfectly. Very professional and caring team.",
    rating: 4,
  },
  {
    id: 3,
    name: "Amira Khelif",
    photo: "/dog1.jpg",
    date: "January 2025",
    review:
      "Great experience overall. Would definitely recommend to anyone looking to adopt.",
    rating: 4,
  },
];

const MOCK_PUBLIC_SHOPS = {
  1: {
    id: 1,
    name: "Happy Paws Store",
    role: "PetShop",
    bio: "A cozy pet shop in the heart of Algiers, dedicated to matching pets with loving homes since 2018.",
    profilePhoto: null,
    totalAdoptions: 34,
    rating: 4.7,
    monthlyVisits: 1200,
    telegram: "happypawsstore",
  },
};

const DEFAULT_AVATAR = "/public/petshop-default.jpg";

const glassStyle = {
  backgroundColor: "rgba(255,255,255,0.25)",
  backdropFilter: "blur(12px)",
  WebkitBackdropFilter: "blur(12px)",
  borderRadius: "20px",
  border: "1px solid rgba(255,255,255,0.35)",
  boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
};

const formatVisits = (n) =>
  n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n.toString();

const TestimonialCard = ({ image, name, date, review, rating }) => (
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
        src={getImageUrl(image)}
        alt={name}
        style={{
          width: "46px",
          height: "46px",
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
          {name}
        </p>
        <p style={{ margin: 0, fontSize: "12px", color: "#5a6a5c" }}>{date}</p>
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
      "{review}"
    </p>
    <div style={{ display: "flex", gap: "2px" }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span
          key={i}
          style={{ color: i < rating ? "#3A5A40" : "#ccc", fontSize: "16px" }}
        >
          ★
        </span>
      ))}
    </div>
  </div>
);

// ── Admin / Report Modal ───────────────────────────────────────────────────────
const AdminModal = ({
  modal,
  shop,
  adminReason,
  setAdminReason,
  adminDone,
  onConfirm,
  onClose,
}) => {
  if (!modal) return null;
  const colors = {
    ban: "#c0392b",
    delete: "#c0392b",
    warn: "#D4830A",
    report: "#3A5A40",
  };
  const labels = {
    ban: "🚫 Ban Pet Shop",
    warn: "⚠️ Send Warning",
    delete: "🗑️ Delete Account",
    report: "🚩 Report Pet Shop",
  };
  const descs = {
    ban: `This will prevent ${shop?.name} from appearing in listings.`,
    warn: `A warning will be sent to ${shop?.name}.`,
    delete: `This permanently deletes ${shop?.name}'s account. Cannot be undone.`,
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
          fontFamily: "Manrope, sans-serif",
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
const PetShopProfile = () => {
  const { user } = useUser();
  const [shop, setShop] = useState(null);
  const [pets, setPets] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState(MOCK_REVIEWS);
  const [loading, setLoading] = useState(true);
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [copied, setCopied] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [adminModal, setAdminModal] = useState(null);
  const [adminReason, setAdminReason] = useState("");
  const [adminDone, setAdminDone] = useState(null);

  const { id } = useParams();
  const isOwnProfile = !id;
  const navigate = useNavigate();

  // Works with mock context (role:'Admin') or real token
  const isAdmin =
    user?.role === "Admin" || !!localStorage.getItem("adminToken");

  useEffect(() => {
  const load = async () => {
    if (id) {
       // ✅ NEW
const token = localStorage.getItem('token')
const res = await fetch(`http://localhost:3000/api/petshops/${id}`, {
  headers: { Authorization: `Bearer ${token}` }
})
const data = await res.json()
 setShop(data.success ? {
  ...data.data,
  name: data.data.shopName || data.data.name,
  profilePhoto: data.data.image || null,
  totalAdoptions: data.data.totalAdoptions || 0,
  monthlyVisits: data.data.monthlyVisits || 0,
  rating: data.data.rating || null,
} : { 
  name: "Unknown Shop", 
  bio: "", 
  profilePhoto: null, 
  totalAdoptions: 0, 
  rating: null, 
  monthlyVisits: 0 
})
      setPets(MOCK_PETS)
      setReviews(MOCK_REVIEWS)
    } else {
      setShop(MOCK_SHOP)
      setPets(MOCK_PETS)
      setOrders(MOCK_ORDERS)
    }
    setLoading(false)
  }
  load()
}, [id])

  const unreadCount = orders.filter((o) => !o.read).length;
  const visibleOrders = showAllOrders ? orders : orders.slice(0, 3);

  const handleAccept = (orderId) =>
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "Finalized",
              statusColor: "#3A5A40",
              statusBg: "#D4EDDA",
              read: true,
            }
          : o,
      ),
    );
  const handleDeny = (orderId) =>
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: "Denied",
              statusColor: "#888",
              statusBg: "#EAE7E0",
              read: true,
            }
          : o,
      ),
    );

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleSubmitReview = () => {
    if (!selectedRating || !comment.trim()) return;
    setSubmitting(true);
    setTimeout(() => {
      setReviews((prev) => [
        {
          id: Date.now(),
          name: "You",
          photo: DEFAULT_AVATAR,
          date: new Date().toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          }),
          review: comment.trim(),
          rating: selectedRating,
        },
        ...prev,
      ]);
      setComment("");
      setSelectedRating(0);
      setSubmitting(false);
      setSubmitted(true);
      setTimeout(() => setSubmitted(false), 3000);
    }, 600);
  };

  const handleAdminConfirm = async (action) => {
    if (!adminReason.trim()) return;
    // TODO:
    // ban:    PATCH  /api/admin/shops/:id/ban  { reason }
    // warn:   POST   /api/admin/shops/:id/warn { message }
    // delete: DELETE /api/admin/shops/:id
    // report: POST   /api/reports { targetId: id, targetType: 'shop', reason }
    await new Promise((r) => setTimeout(r, 700));
    setAdminDone(action);
    setTimeout(() => {
      setAdminModal(null);
      setAdminReason("");
      setAdminDone(null);
    }, 1800);
  };

  const closeModal = () => {
    setAdminModal(null);
    setAdminReason("");
  };

  if (loading || !shop)
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <p style={{ color: "white", fontFamily: "Manrope, sans-serif" }}>
          Loading...
        </p>
      </div>
    );

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundImage: "url('/backgroundPetShop.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        marginTop: "-70px",
        padding: "110px 40px 40px 40px",
        boxSizing: "border-box",
        fontFamily: "Manrope, sans-serif",
      }}
    >
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
        textarea:focus { outline: none; }
        .admin-action-shop:hover { opacity: 0.8; }
      `}</style>

      {/* ── MODAL ── */}
      <AdminModal
        modal={adminModal}
        shop={shop}
        adminReason={adminReason}
        setAdminReason={setAdminReason}
        adminDone={adminDone}
        onConfirm={handleAdminConfirm}
        onClose={closeModal}
      />

      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        {/* ── ADMIN TOOLBAR ── */}
        {isAdmin && !isOwnProfile && (
          <div
            style={{
              borderRadius: "14px",
              padding: "12px 20px",
              marginBottom: "16px",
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
                fontFamily: "Manrope, sans-serif",
              }}
            >
              ADMIN VIEW — {shop.name}
            </span>
            <button
              className="admin-action-shop"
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
              className="admin-action-shop"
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
              className="admin-action-shop"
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

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "280px 1fr",
            gap: "20px",
            alignItems: "start",
          }}
        >
          {/* LEFT COLUMN */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {/* Profile Card */}
            <div
              style={{
                ...glassStyle,
                padding: "28px 20px",
                textAlign: "center",
                animation: "fadeUp 0.5s ease forwards",
                opacity: 0,
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "90px",
                  height: "90px",
                  margin: "0 auto 16px",
                }}
              >
                <div
                  style={{
                    width: "90px",
                    height: "90px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    border: "3px solid rgba(255,255,255,0.6)",
                  }}
                >
                  <img
                    src={getImageUrl(shop.profilePhoto || DEFAULT_AVATAR)}
                    alt="shop"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                </div>
                <div
                  style={{
                    position: "absolute",
                    bottom: "2px",
                    right: "2px",
                    width: "22px",
                    height: "22px",
                    backgroundColor: "#3A5A40",
                    borderRadius: "50%",
                    border: "2px solid white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <ShieldCheck size={12} color="white" />
                </div>
              </div>

              <h2
                style={{
                  margin: "0 0 8px",
                  color: "#2d3a2e",
                  fontSize: "1.3rem",
                  fontWeight: "700",
                }}
              >
                {shop.name}
              </h2>
              <span
                style={{
                  backgroundColor: "#598158",
                  color: "white",
                  fontSize: "11px",
                  fontWeight: "bold",
                  padding: "3px 12px",
                  borderRadius: "20px",
                }}
              >
                PET SHOP
              </span>
              <p
                style={{
                  margin: "12px 0 20px",
                  color: "#4a5a4c",
                  fontSize: "13px",
                  lineHeight: "1.6",
                }}
              >
                {shop.bio}
              </p>

              {isOwnProfile ? (
                <div style={{ display: "flex", gap: "10px" }}>
                  <button
                    onClick={() => navigate("/edit")}
                    style={{
                      flex: 1,
                      backgroundColor: "#598158",
                      color: "white",
                      border: "none",
                      borderRadius: "12px",
                      padding: "10px",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "bold",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                    }}
                  >
                    <Pencil size={13} /> Edit Profile
                  </button>
                  <button
                    onClick={handleShare}
                    style={{
                      width: "40px",
                      backgroundColor: copied
                        ? "#D4EDDA"
                        : "rgba(255,255,255,0.4)",
                      border: `1px solid ${copied ? "#3A5A40" : "rgba(255,255,255,0.5)"}`,
                      borderRadius: "12px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {copied ? (
                      <Check size={15} color="#3A5A40" />
                    ) : (
                      <Share2 size={15} color="#3A5A40" />
                    )}
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      onClick={() =>
                        window.open(`https://t.me/${shop.telegram}`, "_blank")
                      }
                      style={{
                        flex: 1,
                        backgroundColor: "#598158",
                        color: "white",
                        border: "none",
                        borderRadius: "12px",
                        padding: "10px",
                        cursor: "pointer",
                        fontSize: "13px",
                        fontWeight: "bold",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                      }}
                    >
                      <Send size={13} /> Telegram
                    </button>
                    <button
                      onClick={handleShare}
                      style={{
                        width: "40px",
                        backgroundColor: copied
                          ? "#D4EDDA"
                          : "rgba(255,255,255,0.4)",
                        border: `1px solid ${copied ? "#3A5A40" : "rgba(255,255,255,0.5)"}`,
                        borderRadius: "12px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {copied ? (
                        <Check size={15} color="#3A5A40" />
                      ) : (
                        <Share2 size={15} color="#3A5A40" />
                      )}
                    </button>
                  </div>
                  {/* Report button — public view, everyone can report */}
                  <button
                    onClick={() => setAdminModal("report")}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "7px",
                      padding: "9px",
                      borderRadius: "12px",
                      border: "1.5px solid rgba(192,57,43,0.25)",
                      backgroundColor: "rgba(192,57,43,0.05)",
                      cursor: "pointer",
                      fontSize: "12px",
                      fontWeight: "700",
                      fontFamily: "Manrope, sans-serif",
                      color: "#c0392b",
                    }}
                  >
                    <Flag size={12} /> Report this shop
                  </button>
                </div>
              )}
            </div>

            {/* Statistics */}
            <div
              style={{
                ...glassStyle,
                padding: "20px",
                animation: "fadeUp 0.5s ease forwards",
                animationDelay: "0.15s",
                opacity: 0,
              }}
            >
              <h3
                style={{
                  margin: "0 0 14px",
                  color: "#2d3a2e",
                  fontSize: "14px",
                  fontWeight: "700",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <BarChart2 size={15} /> Statistics
              </h3>
              {[
                {
                  label: "Total Adoptions",
                  value: shop.totalAdoptions.toLocaleString(),
                },
                {
                  label: "Customer Rating",
                  value: shop.rating
                    ? shop.rating.toFixed(1)
                    : "No ratings yet",
                  icon: shop.rating ? (
                    <Star size={12} color="#D4830A" fill="#D4830A" />
                  ) : null,
                },
                {
                  label: "Monthly Visits",
                  value: formatVisits(shop.monthlyVisits),
                },
              ].map((stat, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 14px",
                    backgroundColor: "rgba(255,255,255,0.3)",
                    borderRadius: "10px",
                    marginBottom: i < 2 ? "8px" : 0,
                  }}
                >
                  <span style={{ fontSize: "13px", color: "#4a5a4c" }}>
                    {stat.label}
                  </span>
                  <span
                    style={{
                      fontSize: "14px",
                      fontWeight: "700",
                      color:
                        stat.value === "No ratings yet" ? "#aaa" : "#2d3a2e",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    {stat.value} {stat.icon}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {/* Top cards */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
              }}
            >
              {[
                {
                  href: "/pets",
                  icon: <PawPrint size={18} color="#3A5A40" />,
                  title: "Available Pets",
                  desc: "14 furry friends waiting for their new families and forever homes.",
                  delay: "0.1s",
                  footer: (
                    <div style={{ display: "flex", alignItems: "center" }}>
                      {MOCK_PETS.slice(0, 3).map((p, i) => (
                        <img
                          key={p.id}
                          src={getImageUrl(p.image)}
                          alt=""
                          style={{
                            width: "28px",
                            height: "28px",
                            borderRadius: "50%",
                            objectFit: "cover",
                            border: "2px solid white",
                            marginLeft: i > 0 ? "-8px" : 0,
                          }}
                        />
                      ))}
                      <span
                        style={{
                          marginLeft: "8px",
                          fontSize: "12px",
                          color: "#3A5A40",
                          fontWeight: "600",
                        }}
                      >
                        +11
                      </span>
                    </div>
                  ),
                },
                {
                  href: `/shop?owner=${id || user?._id}`,
                  icon: <Package size={18} color="#3A5A40" />,
                  title: "Products Listed",
                  desc: "Manage 142 organic treats, sustainable toys, and premium accessories.",
                  delay: "0.2s",
                  footer: (
                    <div
                      style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}
                    >
                      {["Food", "Toys", "Grooming"].map((tag) => (
                        <span
                          key={tag}
                          style={{
                            fontSize: "10px",
                            fontWeight: "600",
                            padding: "3px 8px",
                            borderRadius: "6px",
                            backgroundColor: "rgba(58,90,64,0.12)",
                            color: "#3A5A40",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  ),
                },
              ].map((card) => (
                <a
                  key={card.href}
                  href={card.href}
                  style={{ textDecoration: "none" }}
                >
                  <div
                    style={{
                      ...glassStyle,
                      padding: "20px",
                      animation: `fadeUp 0.5s ease forwards`,
                      animationDelay: card.delay,
                      opacity: 0,
                      cursor: "pointer",
                      transition: "transform 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.transform = "translateY(-2px)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.transform = "translateY(0)")
                    }
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        marginBottom: "10px",
                      }}
                    >
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          backgroundColor: "rgba(58,90,64,0.15)",
                          borderRadius: "10px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {card.icon}
                      </div>
                      <ChevronRight size={16} color="#888" />
                    </div>
                    <h3
                      style={{
                        margin: "0 0 6px",
                        color: "#2d3a2e",
                        fontSize: "15px",
                        fontWeight: "700",
                      }}
                    >
                      {card.title}
                    </h3>
                    <p
                      style={{
                        margin: "0 0 14px",
                        color: "#6a7a6c",
                        fontSize: "12px",
                        lineHeight: "1.5",
                      }}
                    >
                      {card.desc}
                    </p>
                    {card.footer}
                  </div>
                </a>
              ))}
            </div>

            {/* Own profile: Orders */}
            {isOwnProfile && (
              <div
                style={{
                  ...glassStyle,
                  padding: "20px",
                  animation: "fadeUp 0.5s ease forwards",
                  animationDelay: "0.3s",
                  opacity: 0,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "16px",
                  }}
                >
                  <div>
                    <h3
                      style={{
                        margin: "0 0 4px",
                        color: "#2d3a2e",
                        fontSize: "15px",
                        fontWeight: "700",
                      }}
                    >
                      Orders & Adoption Requests
                    </h3>
                    <p
                      style={{ margin: 0, color: "#6a7a6c", fontSize: "12px" }}
                    >
                      Real-time tracking of pending and recent activities.
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <span
                      style={{
                        backgroundColor: "#D4830A",
                        color: "white",
                        fontSize: "11px",
                        fontWeight: "bold",
                        padding: "4px 10px",
                        borderRadius: "20px",
                      }}
                    >
                      {unreadCount} New{" "}
                      {unreadCount === 1 ? "Action" : "Actions"}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 2fr 1.5fr 1fr",
                    gap: "8px",
                    padding: "8px 12px",
                    borderBottom: "1px solid rgba(0,0,0,0.08)",
                    marginBottom: "6px",
                  }}
                >
                  {["Reference", "Type", "Status", "Date"].map((h) => (
                    <span
                      key={h}
                      style={{
                        fontSize: "12px",
                        fontWeight: "700",
                        color: "#4a5a4c",
                      }}
                    >
                      {h}
                    </span>
                  ))}
                </div>
                {visibleOrders.map((order, i) => (
                  <div
                    key={i}
                    onClick={() =>
                      order.isAdoption && setSelectedRequest(order)
                    }
                    style={{
                      borderRadius: "12px",
                      overflow: "hidden",
                      marginBottom: "6px",
                      borderLeft: !order.read
                        ? "3px solid #D4830A"
                        : "3px solid transparent",
                      backgroundColor: !order.read
                        ? "rgba(255,220,150,0.15)"
                        : i % 2 === 0
                          ? "rgba(255,255,255,0.2)"
                          : "transparent",
                      cursor: order.isAdoption ? "pointer" : "default",
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 2fr 1.5fr 1fr",
                        gap: "8px",
                        padding: "10px 12px",
                        alignItems: "center",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#3A5A40",
                          fontWeight: "600",
                        }}
                      >
                        {order.ref}
                      </span>
                      <span style={{ fontSize: "12px", color: "#2d3a2e" }}>
                        {order.type}
                      </span>
                      <span
                        style={{
                          fontSize: "10px",
                          fontWeight: "700",
                          padding: "3px 8px",
                          borderRadius: "6px",
                          backgroundColor: order.statusBg,
                          color: order.statusColor,
                          textTransform: "uppercase",
                          letterSpacing: "0.5px",
                          display: "inline-block",
                        }}
                      >
                        {order.status}
                      </span>
                      <span style={{ fontSize: "12px", color: "#6a7a6c" }}>
                        {order.time}
                      </span>
                    </div>
                    {order.isAdoption &&
                      order.status === "Pending" &&
                      order.requester && (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "10px 12px 12px",
                            borderTop: "1px solid rgba(0,0,0,0.06)",
                            gap: "12px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "10px",
                            }}
                          >
                            <img
                              src={getImageUrl(order.requester.photo)}
                              alt={order.requester.name}
                              style={{
                                width: "36px",
                                height: "36px",
                                borderRadius: "50%",
                                objectFit: "cover",
                                border: "2px solid white",
                                flexShrink: 0,
                              }}
                            />
                            <div>
                              <a
                                href={`/profile/${order.requester.id}`}
                                style={{
                                  fontSize: "13px",
                                  fontWeight: "600",
                                  color: "#3A5A40",
                                  textDecoration: "none",
                                  display: "block",
                                }}
                                onMouseEnter={(e) =>
                                  (e.currentTarget.style.textDecoration =
                                    "underline")
                                }
                                onMouseLeave={(e) =>
                                  (e.currentTarget.style.textDecoration =
                                    "none")
                                }
                              >
                                {order.requester.name}
                              </a>
                              <div
                                style={{
                                  display: "flex",
                                  gap: "10px",
                                  marginTop: "2px",
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: "11px",
                                    color: "#888",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "3px",
                                  }}
                                >
                                  <MapPin size={10} />{" "}
                                  {order.requester.location}
                                </span>
                                <span
                                  style={{
                                    fontSize: "11px",
                                    color: "#888",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "3px",
                                  }}
                                >
                                  <Calendar size={10} /> Since{" "}
                                  {order.requester.memberSince}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              gap: "8px",
                              flexShrink: 0,
                            }}
                          >
                            <button
                              onClick={() => handleAccept(order.id)}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                backgroundColor: "#D4EDDA",
                                color: "#3A5A40",
                                border: "1px solid #3A5A40",
                                borderRadius: "8px",
                                padding: "6px 12px",
                                fontSize: "12px",
                                fontWeight: "700",
                                cursor: "pointer",
                              }}
                            >
                              <CheckCircle size={13} /> Accept
                            </button>
                            <button
                              onClick={() => handleDeny(order.id)}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                backgroundColor: "#FFF0F0",
                                color: "#c0392b",
                                border: "1px solid #c0392b",
                                borderRadius: "8px",
                                padding: "6px 12px",
                                fontSize: "12px",
                                fontWeight: "700",
                                cursor: "pointer",
                              }}
                            >
                              <XCircle size={13} /> Deny
                            </button>
                          </div>
                        </div>
                      )}
                  </div>
                ))}
                {orders.length > 3 && (
                  <p
                    onClick={() => setShowAllOrders((p) => !p)}
                    style={{
                      textAlign: "center",
                      color: "#3A5A40",
                      fontSize: "13px",
                      cursor: "pointer",
                      margin: "12px 0 0",
                      fontWeight: "600",
                    }}
                  >
                    {showAllOrders
                      ? "Show Less ↑"
                      : `View All (${orders.length}) ↓`}
                  </p>
                )}
              </div>
            )}

            {/* Public profile: Reviews */}
            {!isOwnProfile && (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                  animation: "fadeUp 0.5s ease forwards",
                  animationDelay: "0.3s",
                  opacity: 0,
                }}
              >
                <div style={{ ...glassStyle, padding: "20px" }}>
                  <h3
                    style={{
                      margin: "0 0 16px",
                      color: "#2d3a2e",
                      fontSize: "15px",
                      fontWeight: "700",
                    }}
                  >
                    Leave a Review
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      gap: "4px",
                      marginBottom: "14px",
                    }}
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
                              ? "#3A5A40"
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
                          color: "#3A5A40",
                          fontWeight: "600",
                          alignSelf: "center",
                        }}
                      >
                        {
                          [
                            "",
                            "Poor",
                            "Fair",
                            "Good",
                            "Very Good",
                            "Excellent",
                          ][selectedRating]
                        }
                      </span>
                    )}
                  </div>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience with this shop..."
                    rows={3}
                    style={{
                      width: "100%",
                      padding: "12px",
                      borderRadius: "12px",
                      border: "1px solid rgba(255,255,255,0.5)",
                      backgroundColor: "rgba(255,255,255,0.4)",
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
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      backgroundColor:
                        !selectedRating || !comment.trim()
                          ? "rgba(58,90,64,0.3)"
                          : "#3A5A40",
                      color: "white",
                      border: "none",
                      borderRadius: "12px",
                      padding: "10px 18px",
                      fontSize: "13px",
                      fontWeight: "700",
                      cursor:
                        !selectedRating || !comment.trim()
                          ? "not-allowed"
                          : "pointer",
                    }}
                  >
                    <Send size={13} />{" "}
                    {submitting
                      ? "Submitting..."
                      : submitted
                        ? "✓ Submitted!"
                        : "Submit Review"}
                  </button>
                </div>
                <div style={{ ...glassStyle, padding: "20px" }}>
                  <h3
                    style={{
                      margin: "0 0 16px",
                      color: "#2d3a2e",
                      fontSize: "15px",
                      fontWeight: "700",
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
                      <TestimonialCard
                        key={r.id}
                        image={r.photo}
                        name={r.name}
                        date={r.date}
                        review={r.review}
                        rating={r.rating}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Adoption Request Modal */}
      <AdoptionRequestModal
        request={selectedRequest}
        onClose={() => setSelectedRequest(null)}
        onAccept={(id) => {
          handleAccept(id);
          setSelectedRequest(null);
        }}
        onDeny={(id) => {
          handleDeny(id);
          setSelectedRequest(null);
        }}
      />
    </div>
  );
};

export default PetShopProfile;
