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
  Eye, // ← ADD THIS
  ChevronUp, // ← ADD THIS
  ChevronDown,
} from "lucide-react";
import { useUser } from "../components/UserContext";
import "@fontsource/manrope";
import { getImageUrl } from "../utils/getImageUrl";

const DEFAULT_AVATAR = "/petshop-default.jpg";
const USER_DEFAULT_AVATAR = "/default-avatar.jpg";
const VET_DEFAULT_AVATAR = "/vet-default.jpg";

const formatVisits = (n) =>
  n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n.toString();

const TestimonialCard = ({ image, name, date, review, rating }) => (
  <div className="testimonial-card">
    <div className="testimonial-header">
      <img src={image || DEFAULT_AVATAR} alt={name || "User"} />
      <div>
        <p className="testimonial-name">{name || "Anonymous User"}</p>
        <p className="testimonial-date">{date}</p>
      </div>
    </div>
    <p className="testimonial-review">"{review}"</p>
    <div className="testimonial-rating">
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < rating ? "filled" : ""}>
          ★
        </span>
      ))}
    </div>
  </div>
);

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
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal-content" onClick={(e) => e.stopPropagation()}>
        {adminDone ? (
          <div className="admin-modal-success">
            <div className="success-icon">{doneIcons[adminDone]}</div>
            <p>{doneLabels[adminDone]}</p>
          </div>
        ) : (
          <>
            <div className="admin-modal-header">
              <h3 style={{ color: colors[modal] }}>{labels[modal]}</h3>
              <button onClick={onClose}>
                <X size={18} />
              </button>
            </div>
            <p className="admin-modal-desc">{descs[modal]}</p>
            <label className="admin-modal-label">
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
            />
            <div className="admin-modal-actions">
              <button onClick={onClose} className="btn-cancel">
                Cancel
              </button>
              <button
                onClick={() => onConfirm(modal)}
                disabled={!adminReason.trim()}
                className="btn-confirm"
                style={{ backgroundColor: colors[modal] }}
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

const PetShopProfile = () => {
  const { user } = useUser();
  const [shop, setShop] = useState(null);
  const [pets, setPets] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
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
  const fetchedReviewerIdsRef = useRef(new Set());
  const [reviewerDetails, setReviewerDetails] = useState({});

  const { id } = useParams();
  const isOwnProfile = !id || (user && id === (user._id || user.id));
  const navigate = useNavigate();
  const isAdmin =
    user?.role === "Admin" || !!localStorage.getItem("adminToken");

  // ========== MAIN DATA LOADING ==========
  // ========== MAIN DATA LOADING ==========
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        if (id) {
          // ========== PUBLIC PROFILE ==========
          try {
            const res = await fetch(
              `http://localhost:3000/api/petshops/${id}`,
              {
                headers: { Authorization: `Bearer ${token}` },
              },
            );
            const data = await res.json();

            if (data.success) {
              setShop({
                ...data.data,
                name: data.data.shopName || data.data.name,
                profilePhoto: data.data.image || null,
                totalAdoptions: data.data.totalAdoptions || 0,
                monthlyVisits: data.data.monthlyVisits || 0,
                rating: null,
              });

              // Fetch pets
              const petsRes = await fetch(
                `http://localhost:3000/api/animals?owner=${id}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                },
              );
              const petsData = await petsRes.json();
              if (petsData.success) setPets(petsData.data);

              // Fetch reviews
              const reviewsRes = await fetch(
                `http://localhost:3000/api/petshops/${id}/reviews`,
              );
              const reviewsData = await reviewsRes.json();

              if (reviewsData.success) {
                setReviews(reviewsData.data);
                if (reviewsData.data.length > 0) {
                  const avgRating =
                    reviewsData.data.reduce((sum, r) => sum + r.rating, 0) /
                    reviewsData.data.length;
                  setShop((prev) => ({
                    ...prev,
                    rating: avgRating,
                    totalAdoptions: reviewsData.data.length,
                  }));
                }
              }
            } else {
              // Shop not found
              setShop({
                name: "Unknown Shop",
                bio: "",
                profilePhoto: null,
                totalAdoptions: 0,
                rating: null,
                monthlyVisits: 0,
              });
            }
          } catch (err) {
            console.error("Error fetching public profile:", err);
            setShop({
              name: "Shop Not Found",
              bio: "",
              profilePhoto: null,
              totalAdoptions: 0,
              rating: null,
              monthlyVisits: 0,
            });
          }
        } else {
          // ========== OWN PROFILE ==========
          if (!token) {
            navigate("/login");
            return;
          }

          try {
            // Step 1: Get current user ID from /me endpoint
            const meRes = await fetch("http://localhost:3000/api/auth/me", {
              headers: { Authorization: `Bearer ${token}` },
            });

            let userId = null;
            let basicUserData = {};

            if (meRes.ok) {
              const meData = await meRes.json();
              if (meData.success && meData.user) {
                basicUserData = meData.user;
                userId = basicUserData._id || basicUserData.id;
                localStorage.setItem("user", JSON.stringify(basicUserData));
              }
            }

            // Step 2: If we have userId, fetch PUBLIC profile data (has real stats!)
            if (userId) {
              try {
                const publicRes = await fetch(
                  `http://localhost:3000/api/petshops/${userId}`,
                  {
                    headers: { Authorization: `Bearer ${token}` },
                  },
                );

                if (publicRes.ok) {
                  const publicData = await publicRes.json();
                  if (publicData.success && publicData.data) {
                    const stats = publicData.data;
                    // Use public data (has real stats) but fallback to basic data
                    setShop({
                      name:
                        stats.shopName ||
                        stats.name ||
                        basicUserData.shopName ||
                        basicUserData.name ||
                        "My Pet Shop",
                      bio:
                        stats.bio ||
                        basicUserData.bio ||
                        "Providing premium care for furry friends.",
                      profilePhoto:
                        stats.image ||
                        stats.profilePhoto ||
                        basicUserData.image ||
                        null,
                      totalAdoptions: stats.totalAdoptions || 0, // ← NOW FROM API!
                      monthlyVisits: stats.monthlyVisits || 0, // ← NOW FROM API!
                      rating: stats.rating || null, // ← NOW FROM API!
                      telegram: stats.telegram || basicUserData.telegram || "",
                      role: stats.role || basicUserData.role,
                    });
                  } else {
                    // Fallback if public endpoint returns no data
                    setShop({
                      name:
                        basicUserData.shopName ||
                        basicUserData.name ||
                        "My Pet Shop",
                      bio:
                        basicUserData.bio ||
                        "Providing premium care for furry friends.",
                      profilePhoto: basicUserData.image || null,
                      totalAdoptions: 0,
                      monthlyVisits: basicUserData.monthlyVisits || 0,
                      rating: null,
                      telegram: basicUserData.telegram || "",
                      role: basicUserData.role,
                    });
                  }
                } else {
                  // Fallback if public endpoint fails (404, 500, etc)
                  setShop({
                    name:
                      basicUserData.shopName ||
                      basicUserData.name ||
                      "My Pet Shop",
                    bio:
                      basicUserData.bio ||
                      "Providing premium care for furry friends.",
                    profilePhoto: basicUserData.image || null,
                    totalAdoptions: 0,
                    monthlyVisits: basicUserData.monthlyVisits || 0,
                    rating: null,
                    telegram: basicUserData.telegram || "",
                    role: basicUserData.role,
                  });
                }
              } catch (publicErr) {
                console.error("Error fetching public profile:", publicErr);
                // Fallback to basic data on error
                setShop({
                  name:
                    basicUserData.shopName ||
                    basicUserData.name ||
                    "My Pet Shop",
                  bio:
                    basicUserData.bio ||
                    "Providing premium care for furry friends.",
                  profilePhoto: basicUserData.image || null,
                  totalAdoptions: 0,
                  monthlyVisits: basicUserData.monthlyVisits || 0,
                  rating: null,
                  telegram: basicUserData.telegram || "",
                  role: basicUserData.role,
                });
              }

              // Step 3: Fetch reviews (keep existing code)
              const reviewsRes = await fetch(
                `http://localhost:3000/api/petshops/${userId}/reviews`,
              );
              const reviewsData = await reviewsRes.json();

              if (reviewsData.success) {
                setReviews(reviewsData.data);
                if (reviewsData.data.length > 0) {
                  const avgRating =
                    reviewsData.data.reduce((sum, r) => sum + r.rating, 0) /
                    reviewsData.data.length;
                  setShop((prev) => ({
                    ...prev,
                    rating: avgRating,
                    totalAdoptions: reviewsData.data.length,
                  }));
                }
              }

              // Fetch pets
              const petsRes = await fetch(
                `http://localhost:3000/api/animals?owner=${userId}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                },
              );
              const petsData = await petsRes.json();
              if (petsData.success) setPets(petsData.data);

              // Fetch orders
              const ordersRes = await fetch(
                "http://localhost:3000/api/orders/shop-orders",
                {
                  headers: { Authorization: `Bearer ${token}` },
                },
              );
              console.log("Orders status:", ordersRes.status);
              const ordersData = await ordersRes.json();
              console.log("Orders data:", ordersData);
              if (ordersData.success) {
                const mapped = ordersData.data.map((order) => ({
                  id: order._id,
                  ref: `#ORD-${order._id.slice(-4).toUpperCase()}`,
                  type:
                    order.products
                      ?.map(
                        (p) => `${p.quantity}x ${p.product?.name || "Product"}`,
                      )
                      .join(", ") || "Order",
                  status:
                    order.status.charAt(0).toUpperCase() +
                    order.status.slice(1),
                  statusColor:
                    order.status === "pending"
                      ? "#D4830A"
                      : order.status === "delivered"
                        ? "#3A5A40"
                        : order.status === "cancelled"
                          ? "#888"
                          : "#2563EB",
                  statusBg:
                    order.status === "pending"
                      ? "#FFF3CD"
                      : order.status === "delivered"
                        ? "#D4EDDA"
                        : order.status === "cancelled"
                          ? "#EAE7E0"
                          : "#DBEAFE",
                  time: new Date(order.createdAt).toLocaleDateString("en-GB"),
                  read: order.status !== "pending",
                  isAdoption: false,
                }));
                setOrders(mapped);
              }
            }
          } catch (err) {
            console.error("Error fetching own profile:", err);
          }
        }
      } catch (error) {
        console.error("Error loading profile:", error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, navigate]);
  // ========== TRACK PROFILE VISIT ==========
  useEffect(() => {
    // Only track if viewing someone else's profile (public view)
    if (id && !isOwnProfile && user) {
      const trackVisit = async () => {
        try {
          const token = localStorage.getItem("token");
          await fetch(`http://localhost:3000/api/analytics/visit/${id}`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          });
        } catch (err) {
          console.error("Failed to track visit:", err);
        }
      };

      trackVisit();
    }
  }, [id, isOwnProfile, user]);
  // ========== FETCH REVIEWER DETAILS ==========
  useEffect(() => {
    const fetchReviewerDetails = async () => {
      const token = localStorage.getItem("token");
      const details = {};

      for (const review of reviews) {
        const rid = review.reviewer?._id;
        // Use ref to track fetched IDs — avoids adding reviewerDetails to deps (infinite loop)
        if (rid && !fetchedReviewerIdsRef.current.has(rid)) {
          fetchedReviewerIdsRef.current.add(rid);
          try {
            const res = await fetch(`http://localhost:3000/api/users/${rid}`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();

            if (data.success) {
              const userData = data.user || data.data || {};
              details[rid] = {
                name: userData.name || null,
                shopName: userData.shopName || null,
                image: userData.image || null,
                role: userData.role || null,
              };
            }
          } catch (err) {
            console.error("Failed to fetch reviewer:", err);
          }
        }
      }

      if (Object.keys(details).length > 0) {
        setReviewerDetails((prev) => ({ ...prev, ...details }));
      }
    };

    if (reviews.length > 0) fetchReviewerDetails();
  }, [reviews]);

  const unreadCount = orders.filter((o) => !o.read).length;
  const visibleOrders = showAllOrders ? orders : orders.slice(0, 3);

  const handleAccept = async (orderId) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setSubmitting(true);

    try {
      const res = await fetch(
        `http://localhost:3000/api/orders/${orderId}/accept`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const data = await res.json();

      if (data.success) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));

        alert("Order accepted successfully!");
      } else {
        alert(data.message || "Failed to accept order");
      }
    } catch (err) {
      console.error("Accept error:", err);
      alert("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeny = async (orderId) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const reason = window.prompt("Reason for declining (optional):") || "";

    setSubmitting(true);

    try {
      const res = await fetch(
        `http://localhost:3000/api/orders/${orderId}/decline`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ reason }),
        },
      );

      const data = await res.json();

      if (data.success) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));

        alert("Order declined successfully. Stock has been restored.");
      } else {
        alert(data.message || "Failed to decline order");
      }
    } catch (err) {
      console.error("Decline error:", err);
      alert("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };
  const handleViewOrder = (orderId) => {
    navigate(`/orders/${orderId}`);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleSubmitReview = async () => {
    if (!selectedRating || !comment.trim()) return;
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(
        `http://localhost:3000/api/petshops/${id}/reviews`,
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
      if (data.success) {
        setReviews((prev) => [data.data, ...prev]);
        setComment("");
        setSelectedRating(0);
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminConfirm = async (action) => {
    if (!adminReason.trim()) return;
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
      <div className="loading-screen">
        <p>Loading...</p>
      </div>
    );

  return (
    <div className="petshop-profile">
      <style>{`
      /* ===== ORDERS SECTION ENHANCEMENTS ===== */

.orders-section {
  composes: glass-card;
  padding: 24px;
  animation: fadeUp 0.6s ease forwards;
  animation-delay: 0.3s;
  opacity: 0;
}

.orders-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 12px;
}

.orders-title-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.orders-title {
  margin: 0;
  color: #2d3a2e;
  font-size: 16px;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: 'Manrope', sans-serif;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  background: #3A5A40;
  border-radius: 50%;
  position: relative;
}

.pulse-dot::after {
  content: '';
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  background: #3A5A40;
  animation: pulse-ring 2s ease-out infinite;
  opacity: 0;
}

@keyframes pulse-ring {
  0% { transform: scale(0.5); opacity: 1; }
  100% { transform: scale(2); opacity: 0; }
}

.orders-subtitle {
  margin: 0;
  color: #6a7a6c;
  font-size: 13px;
  font-weight: 500;
}

.unread-badge {
  background: linear-gradient(135deg, #D4830A 0%, #e69b1f 100%);
  color: white;
  font-size: 12px;
  font-weight: 700;
  padding: 8px 16px;
  border-radius: 100px;
  display: flex;
  align-items: center;
  gap: 8px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(212, 131, 10, 0.3);
}

.badge-pulse {
  width: 6px;
  height: 6px;
  background: white;
  border-radius: 50%;
  animation: blink 1.5s ease-in-out infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 48px 24px;
  animation: fadeUp 0.5s ease;
}

.empty-icon {
  width: 100px;
  height: 100px;
  background: rgba(58, 90, 64, 0.08);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #3A5A40;
  margin-bottom: 20px;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.empty-state h4 {
  margin: 0 0 8px;
  color: #2d3a2e;
  font-size: 18px;
  font-weight: 700;
}

.empty-state p {
  margin: 0 0 24px;
  color: #6a7a6c;
  font-size: 14px;
  max-width: 280px;
  line-height: 1.6;
}

.btn-browse {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: #3A5A40;
  color: white;
  padding: 12px 24px;
  border-radius: 100px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 700;
  transition: all 0.2s ease;
}

.btn-browse:hover {
  background: #2d4431;
  transform: translateX(4px);
}

/* Orders List */
.orders-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.order-row {
  border-radius: 14px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.4);
  border: 1px solid rgba(255, 255, 255, 0.5);
  transition: all 0.3s ease;
  position: relative;
  animation: slideIn 0.4s ease backwards;
}

@keyframes slideIn {
  from { 
    opacity: 0; 
    transform: translateX(-20px); 
  }
  to { 
    opacity: 1; 
    transform: translateX(0); 
  }
}

.order-row:hover {
  background: rgba(255, 255, 255, 0.6);
  transform: translateY(-2px);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.order-row.unread {
  background: rgba(255, 248, 225, 0.6);
  border-left: 4px solid #D4830A;
}

.order-row.read {
  border-left: 4px solid transparent;
}

.order-main {
  display: grid;
  grid-template-columns: 1.2fr 2fr 1fr 1fr;
  gap: 16px;
  padding: 16px 20px;
  align-items: center;
}

.order-ref-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.order-ref {
  font-size: 13px;
  color: #3A5A40;
  font-weight: 700;
  font-family: 'Monaco', monospace;
  letter-spacing: -0.3px;
}

.adoption-tag {
  font-size: 10px;
  font-weight: 800;
  color: #D4830A;
  background: rgba(212, 131, 10, 0.15);
  padding: 2px 8px;
  border-radius: 20px;
  width: fit-content;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.order-type {
  font-size: 13px;
  color: #2d3a2e;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.order-status {
  font-size: 11px;
  font-weight: 800;
  padding: 6px 12px;
  border-radius: 20px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: fit-content;
}

.status-pulse {
  width: 6px;
  height: 6px;
  background: currentColor;
  border-radius: 50%;
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.order-time {
  font-size: 12px;
  color: #6a7a6c;
  display: flex;
  align-items: center;
  gap: 6px;
}

.new-indicator {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #D4830A;
  color: white;
  font-size: 9px;
  font-weight: 900;
  padding: 3px 8px;
  border-radius: 4px;
  letter-spacing: 0.5px;
  animation: fadeIn 0.3s ease;
}

/* Order Actions */
.order-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 20px;
  background: rgba(255, 255, 255, 0.3);
  border-top: 1px solid rgba(0, 0, 0, 0.05);
}

.order-actions.completed,
.order-actions.denied {
  justify-content: flex-end;
}

.btn-accept,
.btn-deny,
.btn-view {
  display: flex;
  align-items: center;
  gap: 6px;
  border-radius: 10px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  font-family: 'Manrope', sans-serif;
  border: none;
  transition: all 0.2s ease;
}

.btn-accept {
  background: #D4EDDA;
  color: #3A5A40;
  border: 1.5px solid #3A5A40;
}

.btn-accept:hover:not(:disabled) {
  background: #3A5A40;
  color: white;
  transform: scale(1.02);
}

.btn-deny {
  background: #FFF0F0;
  color: #c0392b;
  border: 1.5px solid #c0392b;
}

.btn-deny:hover:not(:disabled) {
  background: #c0392b;
  color: white;
  transform: scale(1.02);
}

.btn-view {
  background: rgba(255, 255, 255, 0.6);
  color: #4a5a4c;
  border: 1.5px solid rgba(0, 0, 0, 0.1);
  margin-left: auto;
}

.btn-view:hover {
  background: white;
  border-color: #3A5A40;
  color: #3A5A40;
}

.btn-accept:disabled,
.btn-deny:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.completed-badge,
.denied-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  padding: 6px 14px;
  border-radius: 20px;
}

.completed-badge {
  color: #3A5A40;
  background: #D4EDDA;
}

.denied-badge {
  color: #888;
  background: #EAE7E0;
}

/* View All Button */
.view-all-btn {
  width: 100%;
  margin-top: 16px;
  padding: 14px;
  border: none;
  background: rgba(58, 90, 64, 0.08);
  color: #3A5A40;
  font-size: 14px;
  font-weight: 700;
  font-family: 'Manrope', sans-serif;
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.view-all-btn:hover {
  background: rgba(58, 90, 64, 0.15);
  transform: translateY(-1px);
}

/* Responsive */
@media (max-width: 968px) {
  .orders-table-header {
    display: none;
  }
  
  .order-main {
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  
  .order-ref-group {
    grid-column: 1;
  }
  
  .order-type {
    grid-column: 1 / -1;
    order: 3;
  }
  
  .order-status {
    grid-column: 2;
    justify-self: end;
  }
  
  .order-time {
    display: none;
  }
}

@media (max-width: 640px) {
  .orders-section {
    padding: 20px 16px;
  }
  
  .order-main {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  
  .order-ref-group,
  .order-type,
  .order-status {
    grid-column: 1;
  }
  
  .order-status {
    justify-self: start;
  }
  
  .order-actions {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  
  .btn-view {
    margin-left: 0;
    order: -1;
    margin-bottom: 4px;
  }
  
  .new-indicator {
    position: static;
    width: fit-content;
    margin-top: 8px;
  }
}
        .petshop-profile {
          min-height: 100vh;
          background-image: url('/backgroundPetShop.jpg');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          margin-top: -70px;
          padding: 110px clamp(16px, 4vw, 40px) 40px;
          box-sizing: border-box;
          font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .loading-screen {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .loading-screen p {
          color: white;
          font-family: 'Manrope', sans-serif;
        }
        .profile-container {
          max-width: 1100px;
          margin: 0 auto;
        }
        .admin-toolbar {
          border-radius: 14px;
          padding: 12px 20px;
          margin-bottom: 16px;
          background-color: #1a0a0a;
          border: 1px solid rgba(192,57,43,0.35);
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }
        .admin-toolbar span {
          font-size: 12px;
          font-weight: 700;
          color: #e74c3c;
          flex: 1;
          letter-spacing: 0.5px;
          font-family: 'Manrope', sans-serif;
        }
        .admin-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 7px 14px;
          border-radius: 100px;
          border: none;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
          font-family: 'Manrope', sans-serif;
          transition: opacity 0.15s;
        }
        .admin-btn:hover {
          opacity: 0.8;
        }
        .admin-btn.warn {
          background-color: rgba(212,131,10,0.2);
          color: #D4830A;
        }
        .admin-btn.ban {
          background-color: rgba(192,57,43,0.2);
          color: #e74c3c;
        }
        .admin-btn.delete {
          background-color: rgba(120,0,0,0.25);
          color: #c0392b;
        }
        .profile-grid {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 20px;
          align-items: start;
        }
        .glass-card {
          background-color: rgba(255,255,255,0.25);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.35);
          box-shadow: 0 4px 24px rgba(0,0,0,0.08);
        }
        .left-column {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .profile-card {
          composes: glass-card;
          padding: 28px 20px;
          text-align: center;
          animation: fadeUp 0.5s ease forwards;
        }
        .avatar-container {
          position: relative;
          width: 90px;
          height: 90px;
          margin: 0 auto 16px;
        }
        .avatar {
          width: 90px;
          height: 90px;
          border-radius: 50%;
          overflow: hidden;
          border: 3px solid rgba(255,255,255,0.6);
        }
        .avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .verified-badge {
          position: absolute;
          bottom: 2px;
          right: 2px;
          width: 22px;
          height: 22px;
          background-color: #3A5A40;
          border-radius: 50%;
          border: 2px solid white;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .shop-name {
          margin: 0 0 8px;
          color: #2d3a2e;
          font-size: 1.3rem;
          font-weight: 700;
        }
        .shop-role {
          background-color: #598158;
          color: white;
          font-size: 11px;
          font-weight: bold;
          padding: 3px 12px;
          border-radius: 20px;
          display: inline-block;
        }
        .shop-bio {
          margin: 12px 0 20px;
          color: #4a5a4c;
          font-size: 13px;
          line-height: 1.6;
        }
        .action-buttons {
          display: flex;
          gap: 10px;
        }
        .action-buttons.vertical {
          flex-direction: column;
        }
        .btn-edit, .btn-telegram {
          flex: 1;
          background-color: #598158;
          color: white;
          border: none;
          border-radius: 12px;
          padding: 10px;
          cursor: pointer;
          font-size: 13px;
          font-weight: bold;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-family: inherit;
          transition: background-color 0.2s;
          text-decoration: none;
        }
        .btn-edit:hover, .btn-telegram:hover {
          background-color: #3A5A40;
        }
        .btn-share {
          width: 40px;
          background-color: rgba(255,255,255,0.4);
          border: 1px solid rgba(255,255,255,0.5);
          border-radius: 12px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s;
        }
        .btn-share:hover {
          background-color: #D4EDDA;
          border-color: #3A5A40;
        }
        .btn-report {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 9px;
          border-radius: 12px;
          border: 1.5px solid rgba(192,57,43,0.25);
          background-color: rgba(192,57,43,0.05);
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
          font-family: 'Manrope', sans-serif;
          color: #c0392b;
          transition: all 0.2s;
        }
        .btn-report:hover {
          background-color: rgba(192,57,43,0.1);
        }
        .stats-card {
          composes: glass-card;
          padding: 20px;
          animation: fadeUp 0.5s ease forwards;
          animation-delay: 0.15s;
          opacity: 0;
        }
        .stats-title {
          margin: 0 0 14px;
          color: #2d3a2e;
          font-size: 14px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .stat-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 10px 14px;
          background-color: rgba(255,255,255,0.3);
          border-radius: 10px;
          margin-bottom: 8px;
        }
        .stat-row:last-child {
          margin-bottom: 0;
        }
        .stat-label {
          font-size: 13px;
          color: #4a5a4c;
        }
        .stat-value {
          font-size: 14px;
          font-weight: 700;
          color: #2d3a2e;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .stat-value.empty {
          color: #aaa;
        }
                  .stat-trend {
          font-size: 10px;
          font-weight: 800;
          margin-left: 8px;
          padding: 2px 8px;
          background: rgba(212, 131, 10, 0.15);
          border-radius: 20px;
          animation: pulse 2s infinite;
        }
           @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
        .right-column {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .top-cards {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        .top-card {
          composes: glass-card;
          padding: 20px;
          animation: fadeUp 0.5s ease forwards;
          opacity: 0;
          cursor: pointer;
          transition: transform 0.2s;
          text-decoration: none;
          color: inherit;
          display: block;
        }
        .top-card:hover {
          transform: translateY(-2px);
        }
        .top-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 10px;
        }
        .top-card-icon {
          width: 36px;
          height: 36px;
          background-color: rgba(58,90,64,0.15);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .top-card-title {
          margin: 0 0 6px;
          color: #2d3a2e;
          font-size: 15px;
          font-weight: 700;
        }
        .top-card-desc {
          margin: 0 0 14px;
          color: #6a7a6c;
          font-size: 12px;
          line-height: 1.5;
        }
        .pet-avatars {
          display: flex;
          align-items: center;
        }
        .pet-avatars img {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid white;
          margin-left: -8px;
        }
        .pet-avatars img:first-child {
          margin-left: 0;
        }
        .pet-count {
          margin-left: 8px;
          font-size: 12px;
          color: #3A5A40;
          font-weight: 600;
        }
        .product-tags {
          display: flex;
          gap: 6px;
          flex-wrap: wrap;
        }
        .product-tag {
          font-size: 10px;
          font-weight: 600;
          padding: 3px 8px;
          border-radius: 6px;
          background-color: rgba(58,90,64,0.12);
          color: #3A5A40;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .orders-section {
          composes: glass-card;
          padding: 20px;
          animation: fadeUp 0.5s ease forwards;
          animation-delay: 0.3s;
          opacity: 0;
        }
        .orders-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          flex-wrap: wrap;
          gap: 10px;
        }
        .orders-title {
          margin: 0 0 4px;
          color: #2d3a2e;
          font-size: 15px;
          font-weight: 700;
        }
        .orders-subtitle {
          margin: 0;
          color: #6a7a6c;
          font-size: 12px;
        }
        .unread-badge {
          background-color: #D4830A;
          color: white;
          font-size: 11px;
          font-weight: bold;
          padding: 4px 10px;
          border-radius: 20px;
        }
        .orders-table-header {
          display: grid;
          grid-template-columns: 1fr 2fr 1.5fr 1fr;
          gap: 8px;
          padding: 8px 12px;
          border-bottom: 1px solid rgba(0,0,0,0.08);
          margin-bottom: 6px;
        }
        .orders-table-header span {
          font-size: 12px;
          font-weight: 700;
          color: #4a5a4c;
        }
        .order-row {
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 6px;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .order-row:hover {
          background-color: rgba(255,255,255,0.3);
        }
        .order-row.unread {
          border-left: 3px solid #D4830A;
          background-color: rgba(255,220,150,0.15);
        }
        .order-row.read {
          border-left: 3px solid transparent;
        }
        .order-main {
          display: grid;
          grid-template-columns: 1fr 2fr 1.5fr 1fr;
          gap: 8px;
          padding: 10px 12px;
          align-items: center;
        }
        .order-ref {
          font-size: 12px;
          color: #3A5A40;
          font-weight: 600;
        }
        .order-type {
          font-size: 12px;
          color: #2d3a2e;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .order-status {
          font-size: 10px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 6px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          display: inline-block;
          text-align: center;
        }
        .order-time {
          font-size: 12px;
          color: #6a7a6c;
        }
        .order-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding: 10px 12px;
          border-top: 1px solid rgba(0,0,0,0.06);
          gap: 10px;
        }
        .btn-accept, .btn-deny {
          display: flex;
          align-items: center;
          gap: 4px;
          border-radius: 8px;
          padding: 6px 12px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          border: none;
          transition: all 0.2s;
        }
        .btn-accept {
          background-color: #D4EDDA;
          color: #3A5A40;
          border: 1px solid #3A5A40;
        }
        .btn-accept:hover {
          background-color: #3A5A40;
          color: white;
        }
        .btn-deny {
          background-color: #FFF0F0;
          color: #c0392b;
          border: 1px solid #c0392b;
        }
        .btn-deny:hover {
          background-color: #c0392b;
          color: white;
        }
        .view-all {
          text-align: center;
          color: #3A5A40;
          font-size: 13px;
          cursor: pointer;
          margin: 12px 0 0;
          font-weight: 600;
          padding: 8px;
          border-radius: 8px;
          transition: background-color 0.2s;
        }
        .view-all:hover {
          background-color: rgba(58,90,64,0.1);
        }
        .reviews-section {
          display: flex;
          flex-direction: column;
          gap: 16px;
          animation: fadeUp 0.5s ease forwards;
          animation-delay: 0.3s;
          opacity: 0;
        }
        .review-form {
          composes: glass-card;
          padding: 20px;
        }
        .review-form h3 {
          margin: 0 0 16px;
          color: #2d3a2e;
          font-size: 15px;
          font-weight: 700;
        }
        .star-rating {
          display: flex;
          gap: 4px;
          margin-bottom: 14px;
        }
        .star-rating span {
          font-size: 28px;
          cursor: pointer;
          color: #ccc;
          transition: color 0.15s;
        }
        .star-rating span.filled, .star-rating span:hover {
          color: #3A5A40;
        }
        .rating-label {
          margin-left: 8px;
          font-size: 13px;
          color: #3A5A40;
          font-weight: 600;
          align-self: center;
        }
        .review-textarea {
          width: 100%;
          padding: 12px;
          border-radius: 12px;
          border: 1px solid rgba(255,255,255,0.5);
          background-color: rgba(255,255,255,0.4);
          font-size: 13px;
          color: #2d3a2e;
          resize: none;
          font-family: 'Manrope', sans-serif;
          box-sizing: border-box;
          outline: none;
          min-height: 80px;
        }
        .review-textarea:focus {
          border-color: #3A5A40;
          background-color: rgba(255,255,255,0.6);
        }
        .btn-submit-review {
          margin-top: 10px;
          display: flex;
          align-items: center;
          gap: 6px;
          background-color: #3A5A40;
          color: white;
          border: none;
          border-radius: 12px;
          padding: 10px 18px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
          transition: background-color 0.2s;
        }
        .btn-submit-review:disabled {
          background-color: rgba(58,90,64,0.3);
          cursor: not-allowed;
        }
        .btn-submit-review:hover:not(:disabled) {
          background-color: #2d4431;
        }
        .reviews-list {
          composes: glass-card;
          padding: 20px;
        }
        .reviews-list h3 {
          margin: 0 0 16px;
          color: #2d3a2e;
          font-size: 15px;
          font-weight: 700;
        }
        .testimonial-card {
          background-color: #A3B18A;
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.08);
        }
        .testimonial-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }
        .testimonial-header img {
          width: 46px;
          height: 46px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid white;
        }
        .testimonial-name {
          margin: 0;
          font-weight: 700;
          font-size: 14px;
          color: #2d3a2e;
        }
        .testimonial-date {
          margin: 0;
          font-size: 12px;
          color: #5a6a5c;
        }
        .testimonial-review {
          margin: 0 0 12px;
          font-size: 13px;
          color: #3a4a3c;
          line-height: 1.6;
        }
        .testimonial-rating {
          display: flex;
          gap: 2px;
        }
        .testimonial-rating span {
          color: #ccc;
          font-size: 16px;
        }
        .testimonial-rating span.filled {
          color: #3A5A40;
        }
        .admin-modal-overlay {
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
        .admin-modal-content {
          background-color: white;
          border-radius: 20px;
          padding: 28px;
          width: 100%;
          max-width: 420px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
          font-family: 'Manrope', sans-serif;
          box-sizing: border-box;
        }
        .admin-modal-success {
          text-align: center;
          padding: 16px 0;
        }
        .success-icon {
          font-size: 40px;
          margin-bottom: 12px;
        }
        .admin-modal-success p {
          margin: 0;
          font-weight: 700;
          font-size: 15px;
          color: #2d3a2e;
        }
        .admin-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        .admin-modal-header h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 800;
        }
        .admin-modal-header button {
          background: none;
          border: none;
          cursor: pointer;
          color: #aaa;
          padding: 4px;
          display: flex;
        }
        .admin-modal-desc {
          margin: 0 0 14px;
          font-size: 13px;
          color: #6a7a6c;
        }
        .admin-modal-label {
          display: block;
          font-size: 12px;
          font-weight: 700;
          color: #5a6a5c;
          margin-bottom: 8px;
        }
        .admin-modal-content textarea {
          width: 100%;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1.5px solid #DAD7CD;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          resize: none;
          outline: none;
          box-sizing: border-box;
          margin-bottom: 16px;
          min-height: 80px;
        }
        .admin-modal-content textarea:focus {
          border-color: #3A5A40;
        }
        .admin-modal-actions {
          display: flex;
          gap: 10px;
        }
        .admin-modal-actions button {
          flex: 1;
          padding: 11px;
          border-radius: 100px;
          font-size: 13px;
          font-weight: 700;
          font-family: 'Manrope', sans-serif;
          cursor: pointer;
          border: none;
          transition: all 0.2s;
        }
        .btn-cancel {
          border: 1.5px solid #DAD7CD;
          background-color: transparent;
          color: #888;
        }
        .btn-cancel:hover {
          border-color: #3A5A40;
          color: #3A5A40;
        }
        .btn-confirm {
          color: white;
        }
        .btn-confirm:disabled {
          background-color: #E0DDD6;
          color: #aaa;
          cursor: not-allowed;
          opacity: 0.5;
        }
        @media (max-width: 968px) {
          .profile-grid {
            grid-template-columns: 240px 1fr;
            gap: 16px;
          }
          .orders-table-header {
            display: none;
          }
          .order-main {
            grid-template-columns: 1fr 1fr;
            gap: 8px;
          }
          .order-ref {
            grid-column: 1;
          }
          .order-type {
            grid-column: 1 / -1;
            order: 3;
            margin-top: 4px;
          }
          .order-status {
            grid-column: 2;
            justify-self: end;
          }
          .order-time {
            display: none;
          }
        }
        @media (max-width: 768px) {
          .petshop-profile {
            background-attachment: scroll;
            padding-top: 80px;
          }
          .profile-grid {
            grid-template-columns: 1fr;
          }
          .left-column {
            order: -1;
          }
          .profile-card {
            padding: 24px 16px;
          }
          .top-cards {
            grid-template-columns: 1fr;
          }
          .orders-section {
            padding: 16px;
          }
          .orders-header {
            flex-direction: column;
            align-items: flex-start;
          }
          .order-main {
            grid-template-columns: 1fr;
            gap: 6px;
          }
          .order-ref, .order-type, .order-status {
            grid-column: 1;
          }
          .order-status {
            justify-self: start;
          }
          .order-actions {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
          }
          .admin-toolbar {
            flex-direction: column;
            align-items: stretch;
          }
          .admin-toolbar span {
            text-align: center;
          }
          .admin-btn {
            width: 100%;
            justify-content: center;
          }
        }
        @media (max-width: 380px) {
          .petshop-profile {
            padding-left: 12px;
            padding-right: 12px;
          }
          .profile-card, .stats-card, .orders-section, .review-form, .reviews-list {
            border-radius: 16px;
          }
          .avatar, .avatar-container {
            width: 80px;
            height: 80px;
          }
          .shop-name {
            font-size: 1.1rem;
          }
        }
        @media (hover: none) and (pointer: coarse) {
          .top-card:hover, .order-row:hover {
            transform: none;
          }
          .btn-edit:hover, .btn-telegram:hover {
            background-color: #598158;
          }
          .btn-accept:hover {
            background-color: #D4EDDA;
            color: #3A5A40;
          }
          .btn-deny:hover {
            background-color: #FFF0F0;
            color: #c0392b;
          }
        }
      `}</style>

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

        <div className="profile-grid">
          <div className="left-column">
            <div className="glass-card profile-card">
              <div className="avatar-container">
                <div className="avatar">
                  <img
                    src={
                      getImageUrl(shop.image || shop.profilePhoto) ||
                      DEFAULT_AVATAR
                    }
                    alt="shop"
                  />
                </div>
                <div className="verified-badge">
                  <ShieldCheck size={12} color="white" />
                </div>
              </div>

              <h2 className="shop-name">{shop.name}</h2>
              <span className="shop-role">PET SHOP</span>
              <p className="shop-bio">{shop.bio}</p>

              {isOwnProfile ? (
                <div className="action-buttons">
                  <button
                    onClick={() => navigate("/edit")}
                    className="btn-edit"
                  >
                    <Pencil size={13} /> Edit Profile
                  </button>
                  <button onClick={handleShare} className="btn-share">
                    {copied ? (
                      <Check size={15} color="#3A5A40" />
                    ) : (
                      <Share2 size={15} color="#3A5A40" />
                    )}
                  </button>
                </div>
              ) : (
                <div className="action-buttons vertical">
                  <div className="action-buttons">
                    <a
                      href={`https://t.me/${shop.telegram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-telegram"
                    >
                      <Send size={13} /> Telegram
                    </a>
                    <button onClick={handleShare} className="btn-share">
                      {copied ? (
                        <Check size={15} color="#3A5A40" />
                      ) : (
                        <Share2 size={15} color="#3A5A40" />
                      )}
                    </button>
                  </div>
                  <button
                    onClick={() => setAdminModal("report")}
                    className="btn-report"
                  >
                    <Flag size={12} /> Report this shop
                  </button>
                </div>
              )}
            </div>

            {/* ✅ STATS CARD - RIGHT AFTER PROFILE CARD, INSIDE SAME LEFT-COLUMN */}
            <div className="glass-card stats-card">
              <h3 className="stats-title">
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
                  empty: !shop.rating,
                },
                {
                  label: "Monthly Visits",
                  value: formatVisits(shop.monthlyVisits),
                  trend: shop.monthlyVisits > 100 ? "↑ Hot" : null,
                  trendColor: "#D4830A",
                },
              ].map((stat, i) => (
                <div key={i} className="stat-row">
                  <span className="stat-label">{stat.label}</span>
                  <span className={`stat-value ${stat.empty ? "empty" : ""}`}>
                    {stat.value} {stat.icon}
                    {stat.trend && (
                      <span
                        className="stat-trend"
                        style={{ color: stat.trendColor }}
                      >
                        {stat.trend}
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>{" "}
          {/* ← CLOSE LEFT-COLUMN HERE */}
          <div className="right-column">
            <div className="top-cards">
              <a
                href="/pets"
                className="top-card"
                style={{ animationDelay: "0.1s" }}
              >
                <div className="top-card-header">
                  <div className="top-card-icon">
                    <PawPrint size={18} color="#3A5A40" />
                  </div>
                  <ChevronRight size={16} color="#888" />
                </div>
                <p className="top-card-desc">
                  {pets.length > 0
                    ? `${pets.length} furry friends waiting.`
                    : "No pets listed yet."}
                </p>
                <div className="pet-avatars">
                  {pets.slice(0, 3).map((p) => (
                    <img key={p._id} src={getImageUrl(p.image)} alt="" />
                  ))}
                  {pets.length > 3 && (
                    <span className="pet-count">+{pets.length - 3}</span>
                  )}
                </div>
              </a>

              <a
                href={`/shop?owner=${id || user?._id}`}
                className="top-card"
                style={{ animationDelay: "0.2s" }}
              >
                <div className="top-card-header">
                  <div className="top-card-icon">
                    <Package size={18} color="#3A5A40" />
                  </div>
                  <ChevronRight size={16} color="#888" />
                </div>
                <h3 className="top-card-title">Products Listed</h3>
                <p className="top-card-desc">
                  Manage organic treats, sustainable toys, and premium
                  accessories.
                </p>
                <div className="product-tags">
                  {["Food", "Toys", "Grooming"].map((tag) => (
                    <span key={tag} className="product-tag">
                      {tag}
                    </span>
                  ))}
                </div>
              </a>
            </div>

            {isOwnProfile && (
              <div className="glass-card orders-section">
                <div className="orders-header">
                  <div className="orders-title-group">
                    <h3 className="orders-title">
                      <span className="pulse-dot"></span>
                      Orders & Adoption Requests
                    </h3>
                    <p className="orders-subtitle">
                      Real-time tracking of pending and recent activities
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <div className="unread-badge">
                      <span className="badge-pulse"></span>
                      {unreadCount} New{" "}
                      {unreadCount === 1 ? "Action" : "Actions"}
                    </div>
                  )}
                </div>

                {orders.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">
                      <Package size={48} strokeWidth={1.2} />
                    </div>
                    <h4>No orders yet</h4>
                    <p>
                      Your orders and adoption requests will appear here once
                      customers start shopping
                    </p>
                    <a href="/pets" className="btn-browse">
                      Browse Pets <ChevronRight size={16} />
                    </a>
                  </div>
                ) : (
                  <>
                    <div className="orders-table-header">
                      {["Reference", "Type", "Status", "Date"].map((h) => (
                        <span key={h}>{h}</span>
                      ))}
                    </div>

                    <div className="orders-list">
                      {visibleOrders.map((order, index) => (
                        <div
                          key={order.id}
                          className={`order-row ${order.read ? "read" : "unread"}`}
                          style={{ animationDelay: `${index * 0.05}s` }}
                        >
                          <div className="order-main">
                            <div className="order-ref-group">
                              <span className="order-ref">{order.ref}</span>
                              {order.isAdoption && (
                                <span className="adoption-tag">Adoption</span>
                              )}
                            </div>
                            <span className="order-type" title={order.type}>
                              {order.type}
                            </span>
                            <span
                              className="order-status"
                              style={{
                                backgroundColor: order.statusBg,
                                color: order.statusColor,
                              }}
                            >
                              {order.status === "Pending" && (
                                <span className="status-pulse"></span>
                              )}
                              {order.status}
                            </span>
                            <span className="order-time">
                              <Calendar size={12} />
                              {order.time}
                            </span>
                          </div>

                          {!order.read && (
                            <div className="new-indicator">
                              <span>NEW</span>
                            </div>
                          )}

                          {order.status === "Pending" && (
                            <div className="order-actions">
                              <button
                                onClick={() => handleViewOrder(order.id)}
                                className="btn-view"
                              >
                                <Eye size={14} /> View Details
                              </button>
                              <button
                                onClick={() => handleAccept(order.id)}
                                className="btn-accept"
                                disabled={submitting}
                              >
                                <CheckCircle size={14} />
                                {submitting ? "Processing..." : "Accept"}
                              </button>
                              <button
                                onClick={() => handleDeny(order.id)}
                                className="btn-deny"
                                disabled={submitting}
                              >
                                <XCircle size={14} />
                                {submitting ? "Processing..." : "Decline"}
                              </button>
                            </div>
                          )}

                          {order.status === "Finalized" && (
                            <div className="order-actions completed">
                              <span className="completed-badge">
                                <Check size={14} /> Completed
                              </span>
                            </div>
                          )}

                          {order.status === "Denied" && (
                            <div className="order-actions denied">
                              <span className="denied-badge">
                                <X size={14} /> Declined
                              </span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {orders.length > 3 && (
                      <button
                        onClick={() => setShowAllOrders((p) => !p)}
                        className="view-all-btn"
                      >
                        {showAllOrders ? (
                          <>
                            Show Less <ChevronUp size={16} />
                          </>
                        ) : (
                          <>
                            View All {orders.length} Orders{" "}
                            <ChevronDown size={16} />
                          </>
                        )}
                      </button>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="reviews-section">
              {!isOwnProfile && (
                <div className="glass-card review-form">
                  <h3>Leave a Review</h3>
                  <div className="star-rating">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className={
                          i < (hoverRating || selectedRating) ? "filled" : ""
                        }
                        onMouseEnter={() => setHoverRating(i + 1)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setSelectedRating(i + 1)}
                      >
                        ★
                      </span>
                    ))}
                    {selectedRating > 0 && (
                      <span className="rating-label">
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
                    className="review-textarea"
                  />
                  <button
                    onClick={handleSubmitReview}
                    disabled={!selectedRating || !comment.trim() || submitting}
                    className="btn-submit-review"
                  >
                    <Send size={13} />{" "}
                    {submitting
                      ? "Submitting..."
                      : submitted
                        ? "✓ Submitted!"
                        : "Submit Review"}
                  </button>
                </div>
              )}

              <div className="glass-card reviews-list">
                <h3>Reviews ({reviews.length})</h3>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                  }}
                >
                  {reviews.length === 0 ? (
                    <p
                      style={{
                        textAlign: "center",
                        color: "#6a7a6c",
                        padding: "20px",
                      }}
                    >
                      No reviews yet
                    </p>
                  ) : (
                    reviews.map((r) => {
                      const isCurrentUser = r.reviewer?._id === user?._id;
                      const fetchedDetails =
                        reviewerDetails[r.reviewer?._id] || {};
                      const reviewer = {
                        name: fetchedDetails.name || r.reviewer?.name || null,
                        shopName:
                          fetchedDetails.shopName ||
                          r.reviewer?.shopName ||
                          null,
                        image:
                          fetchedDetails.image || r.reviewer?.image || null,
                        role: fetchedDetails.role || r.reviewer?.role || null,
                      };
                      const reviewerName = isCurrentUser
                        ? user?.name || user?.shopName || "You"
                        : reviewer.name ||
                          reviewer.shopName ||
                          "Anonymous User";
                      const rawImage = isCurrentUser
                        ? user?.image
                        : reviewer.image;
                      const getDefaultAvatar = () => {
                        if (isCurrentUser) {
                          if (user?.shopName || user?.role === "petshop")
                            return DEFAULT_AVATAR;
                          if (user?.role === "veterinarian")
                            return VET_DEFAULT_AVATAR;
                          return USER_DEFAULT_AVATAR;
                        } else {
                          if (reviewer.shopName || reviewer.role === "petshop")
                            return DEFAULT_AVATAR;
                          if (reviewer.role === "veterinarian")
                            return VET_DEFAULT_AVATAR;
                          return USER_DEFAULT_AVATAR;
                        }
                      };
                      const finalImage = rawImage?.trim()
                        ? getImageUrl(rawImage)
                        : getDefaultAvatar();

                      return (
                        <TestimonialCard
                          key={r._id}
                          image={finalImage}
                          name={reviewerName}
                          date={new Date(r.createdAt).toLocaleDateString(
                            "en-US",
                            { month: "long", year: "numeric" },
                          )}
                          review={r.comment}
                          rating={r.rating}
                        />
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AdminModal
        modal={adminModal}
        shop={shop}
        adminReason={adminReason}
        setAdminReason={setAdminReason}
        adminDone={adminDone}
        onConfirm={handleAdminConfirm}
        onClose={closeModal}
      />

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
