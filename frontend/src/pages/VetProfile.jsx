import React, { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useAppModal } from "../components/AppModalProvider";
import {
  Pencil,
  Share2,
  Check,
  Calendar,
  Users,
  FileText,
  Star,
  ArrowRight,
  MessageSquare,
  ClipboardList,
  Flag,
  ShieldAlert,
  AlertTriangle,
  Trash2,
  Ban,
  X,
  Heart,
  ShoppingBag,
  ShieldCheck,
  Package,
  ChevronRight,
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

const DEFAULT_AVATAR = "/vet-default.jpg";
const USER_DEFAULT_AVATAR = "/default-avatar.jpg";

// Enhanced glassmorphism style - matches PetShopProfile
const glassCardStyle = {
  backgroundColor: "rgba(255,255,255,0.25)",
  backdropFilter: "blur(12px)",
  WebkitBackdropFilter: "blur(12px)",
  borderRadius: "20px",
  border: "1px solid rgba(255,255,255,0.35)",
  boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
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
        src={
          getImageUrl(
            r.reviewer?.image || r.reviewer?.profilePhoto || r.photo,
          ) || USER_DEFAULT_AVATAR
        }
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
  const { showAlert } = useAppModal();

  // New state for orders and wishlist
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [showAllWishlist, setShowAllWishlist] = useState(false);

  const { id } = useParams();
  const isOwnProfile = !id || id === "profile";

  // Admin: real token in prod, mock role check in dev
  const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const ownId = savedUser?.id || savedUser?._id;
  const isAdmin = savedUser?.role === "admin" || user?.role === "admin";

  // Helper functions for wishlist
  const getWishlistItem = (item) => item.product || item.animal || item;
  const getWishlistId = (item) =>
    item.product?._id || item.animal?._id || item._id || item.id;
  const getWishlistLink = (item) =>
    item.type === "animal"
      ? `/adopt/${getWishlistId(item)}`
      : `/product/${getWishlistId(item)}`;
  const wishlistSet = new Set(
    (wishlist || []).map(
      (item) => item.product?._id || item.animal?._id || item._id || item.id,
    ),
  );

  const refreshWishlist = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await fetch(`http://localhost:3000/api/wishlist`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) setWishlist(data.data);
      }
    } catch (err) {
      console.error("Failed to refresh wishlist:", err);
    }
  };

  const removeFromWishlist = async (itemId, type = "product") => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    try {
      const url =
        type === "animal"
          ? `http://localhost:3000/api/wishlist/animal/${itemId}`
          : `http://localhost:3000/api/wishlist/product/${itemId}`;
      const res = await fetch(url, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }
      if (res.ok) {
        setWishlist((prev) =>
          prev.filter((item) => getWishlistId(item) !== itemId),
        );
      }
    } catch (err) {
      console.error("Failed to remove from wishlist:", err);
    }
  };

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
          const reviewsRes = await fetch(
            `http://localhost:3000/api/veterinarians/${id}/reviews`,
          );
          const reviewsData = await reviewsRes.json();
          if (reviewsData.success) setReviews(reviewsData.data);

          // Fetch personal orders and wishlist for logged in user viewing public profile
          if (token) {
            const ordersRes = await fetch(
              "http://localhost:3000/api/orders/my-orders",
              {
                headers: { Authorization: `Bearer ${token}` },
              },
            );
            if (ordersRes.ok) {
              const ordersData = await ordersRes.json();
              if (ordersData.success) setOrders(ordersData.data);
            }
            await refreshWishlist();
          }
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

          const reviewsRes = await fetch(
            `http://localhost:3000/api/veterinarians/${userId}/reviews`,
            { headers: { Authorization: `Bearer ${token}` } },
          );
          const reviewsData = await reviewsRes.json();
          if (reviewsData.success) setReviews(reviewsData.data);

          // Fetch personal orders and wishlist
          const ordersRes = await fetch(
            "http://localhost:3000/api/orders/my-orders",
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (ordersRes.ok) {
            const ordersData = await ordersRes.json();
            if (ordersData.success) setOrders(ordersData.data);
          }
          await refreshWishlist();
        }
      } catch (err) {
        console.error("Failed to load vet profile:", err);
      } finally {
        setLoading(false);
      }
    };

    loadVet();
  }, [id, navigate]);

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
        await showAlert("You have already reviewed this veterinarian.", {
          title: "Already Reviewed",
          variant: "warning",
        });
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
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }
      } else if (action === "warn") {
        const res = await fetch(
          `http://localhost:3000/api/admin/users/${id}/warn`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ message: adminReason }),
          },
        );
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }
      } else if (action === "report") {
        const reportedUserId = id;
        const res = await fetch("http://localhost:3000/api/reports", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            reportedUserId,
            category: "user",
            reason: adminReason,
            targetType: "veterinarian",
            targetId: reportedUserId,
            targetName: vet?.name || "Vet",
          }),
        });

        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body?.message || "Failed to submit report");
        }
        await showAlert(
          "Report submitted successfully. Admin team will review it.",
          { title: "Report Sent", variant: "success" },
        );
      }

      setAdminDone(action);
      setTimeout(() => {
        setAdminModal(null);
        setAdminReason("");
        setAdminDone(null);
      }, 1800);
    } catch (err) {
      console.error("Admin action failed:", err);
      await showAlert(err.message || "Action failed. Please try again.", {
        title: "Error",
        variant: "error",
      });
    }
  };
  const closeModal = () => {
    setAdminModal(null);
    setAdminReason("");
  };

  const visibleOrders = showAllOrders ? orders : orders.slice(0, 3);
  const visibleWishlist = showAllWishlist ? wishlist : wishlist.slice(0, 4);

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
        .user-section-card { animation: fadeUp 0.5s ease forwards; animation-delay: 0.4s; opacity: 0; }
        .order-card-personal { 
          display: flex; 
          align-items: center; 
          gap: 12px; 
          background-color: rgba(255,255,255,0.3); 
          border-radius: 12px; 
          padding: 10px 14px; 
          cursor: pointer; 
          transition: background-color 0.2s; 
          margin-bottom: 8px; 
          text-decoration: none; 
          color: inherit; 
        }
        .order-card-personal:hover { background-color: rgba(255,255,255,0.45); }
        .wishlist-grid-personal { 
          display: grid; 
          grid-template-columns: 1fr 1fr; 
          gap: 12px; 
        }
        .wishlist-card-personal { 
          position: relative; 
          background-color: rgba(255,255,255,0.3); 
          border-radius: 12px; 
          overflow: hidden; 
          cursor: pointer; 
          transition: transform 0.2s; 
          text-decoration: none; 
          color: inherit; 
        }
        .wishlist-card-personal:hover { transform: translateY(-2px); }
        .wishlist-card-personal img { 
          width: 100%; 
          height: 100px; 
          object-fit: cover; 
          display: block; 
        }
        .wishlist-card-info { padding: 8px 10px; }
        .wishlist-card-info p { 
          margin: 0; 
          font-size: 12px; 
          font-weight: 600; 
          color: #2d3a2e; 
          white-space: nowrap; 
          overflow: hidden; 
          text-overflow: ellipsis; 
        }
        .wishlist-card-info span { font-size: 11px; color: #6a7a6c; }
        .wishlist-remove-btn { 
          position: absolute; 
          top: 6px; 
          right: 6px; 
          width: 26px; 
          height: 26px; 
          border-radius: 50%; 
          background-color: rgba(255,255,255,0.9); 
          border: none; 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          cursor: pointer; 
          color: #c0392b; 
          box-shadow: 0 2px 6px rgba(0,0,0,0.15); 
          transition: transform 0.15s; 
        }
        .wishlist-remove-btn:hover { transform: scale(1.1); }
        .view-all { 
          text-align: center; 
          color: #588157; 
          font-size: 13px; 
          cursor: pointer; 
          margin: 12px 0 0; 
          font-weight: 600; 
          padding: 8px; 
          border-radius: 8px; 
          transition: background-color 0.2s; 
        }
        .view-all:hover { background-color: rgba(88,129,87,0.1); }
        .empty-state { 
          text-align: center; 
          padding: 20px; 
          color: #6a7a6c; 
          font-size: 13px; 
        }
        .user-section-header { 
          display: flex; 
          justify-content: space-between; 
          align-items: center; 
          margin-bottom: 14px; 
        }
        .user-section-title { 
          margin: 0; 
          color: #2d3a2e; 
          font-size: 15px; 
          font-weight: 700; 
          display: flex; 
          align-items: center; 
          gap: 8px; 
        }
        .user-section-count { 
          font-size: 11px; 
          font-weight: 700; 
          color: #588157; 
          background-color: rgba(88,129,87,0.12); 
          padding: 2px 8px; 
          border-radius: 10px; 
        }
        .order-card-icon { 
          width: 36px; 
          height: 36px; 
          border-radius: 10px; 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          background-color: rgba(88,129,87,0.15); 
          flex-shrink: 0; 
        }
        .order-card-info { flex: 1; min-width: 0; }
        .order-card-info p { 
          margin: 0; 
          font-size: 13px; 
          font-weight: 600; 
          color: #2d3a2e; 
          white-space: nowrap; 
          overflow: hidden; 
          text-overflow: ellipsis; 
        }
        .order-card-info span { font-size: 11px; color: #6a7a6c; }
        .order-card-arrow { color: #888; flex-shrink: 0; }

        @media (max-width: 968px) {
          .user-sections-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 768px) {
          .wishlist-grid-personal { grid-template-columns: 1fr 1fr; }
        }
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
            ...glassCardStyle,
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
                src={
                  getImageUrl(vet.image || vet.profilePhoto) || DEFAULT_AVATAR
                }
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
                    onClick={() => navigate("/reset-password")}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      backgroundColor: "#D4830A",
                      color: "white",
                      border: "none",
                      borderRadius: "100px",
                      padding: "10px 22px",
                      fontSize: "13px",
                      fontWeight: "600",
                      cursor: "pointer",
                    }}
                  >
                    <ShieldCheck size={13} /> Reset Password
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
                    <MessageSquare size={13} /> Message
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
              <ClipboardList size={16} color="#588157" /> Professional Overview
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
                      ...glassCardStyle,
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
                style={{
                  ...glassCardStyle,
                  padding: "20px",
                  textAlign: "center",
                }}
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

        {/* ── BOTTOM SECTION: My Orders + Wishlist for own profile ── */}
        {isOwnProfile && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "20px",
              animation: "fadeUp 0.5s ease forwards",
              animationDelay: "0.2s",
              opacity: 0,
            }}
          >
            {/* My Orders */}
            <div
              style={{ ...glassCardStyle, padding: "24px" }}
              className="user-section-card"
            >
              <div className="user-section-header">
                <h3 className="user-section-title">
                  <ShoppingBag size={16} color="#588157" /> My Orders
                </h3>
                {orders.length > 0 && (
                  <span className="user-section-count">{orders.length}</span>
                )}
              </div>

              {orders.length === 0 ? (
                <div className="empty-state">No orders yet</div>
              ) : (
                <>
                  {visibleOrders.map((order, i) => (
                    <a
                      key={i}
                      href={`/order/${order._id || order.id}`}
                      className="order-card-personal"
                    >
                      <div className="order-card-icon">
                        <Package size={16} color="#588157" />
                      </div>
                      <div className="order-card-info">
                        <p>
                          {order.type ||
                            order.name ||
                            `Order #${order._id?.slice(-4) || order.id}`}
                        </p>
                        <span>{order.status || "Processing"}</span>
                      </div>
                      <ChevronRight size={14} className="order-card-arrow" />
                    </a>
                  ))}
                  {orders.length > 3 && (
                    <p
                      onClick={() => setShowAllOrders((p) => !p)}
                      className="view-all"
                    >
                      {showAllOrders
                        ? "Show Less ↑"
                        : `View All (${orders.length}) ↓`}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Wishlist */}
            <div
              style={{ ...glassCardStyle, padding: "24px" }}
              className="user-section-card"
            >
              <div className="user-section-header">
                <h3 className="user-section-title">
                  <Heart size={16} color="#c0392b" /> Wishlist
                </h3>
                {wishlist.length > 0 && (
                  <span className="user-section-count">{wishlist.length}</span>
                )}
              </div>

              {wishlist.length === 0 ? (
                <div className="empty-state">Your wishlist is empty</div>
              ) : (
                <>
                  <div className="wishlist-grid-personal">
                    {visibleWishlist.map((item, i) => {
                      const wlItem = getWishlistItem(item);
                      const wlId = getWishlistId(item);
                      return (
                        <div key={i} className="wishlist-card-personal">
                          <a href={getWishlistLink(item)}>
                            <img
                              src={getImageUrl(
                                wlItem.image || wlItem.photo || DEFAULT_AVATAR,
                              )}
                              alt={wlItem.name || "Item"}
                            />
                            <div className="wishlist-card-info">
                              <p>{wlItem.name || "Unnamed"}</p>
                              <span>
                                {item.type === "animal" ? "Pet" : "Product"}
                              </span>
                            </div>
                          </a>
                          <button
                            className="wishlist-remove-btn"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              removeFromWishlist(
                                wlId,
                                item.type === "animal" ? "animal" : "product",
                              );
                            }}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  {wishlist.length > 4 && (
                    <p
                      onClick={() => setShowAllWishlist((p) => !p)}
                      className="view-all"
                    >
                      {showAllWishlist
                        ? "Show Less ↑"
                        : `View All (${wishlist.length}) ↓`}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* ── PUBLIC PROFILE: Reviews Section ── */}
        {!isOwnProfile && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "16px",
              animation: "fadeUp 0.5s ease forwards",
              animationDelay: "0.2s",
              opacity: 0,
            }}
          >
            {/* Review Form */}
            <div style={{ ...glassCardStyle, padding: "24px" }}>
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

            {/* Reviews List */}
            <div style={{ ...glassCardStyle, padding: "24px" }}>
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
      </div>
    </div>
  );
};

export default VetProfile;
