import React, { useState, useEffect } from "react";
import AdoptionRequestModal from "../components/AdoptionRequestModal";
import { useParams, useNavigate } from "react-router-dom";
import {
  Pencil, Share2, PawPrint, Package, BarChart2, Star,
  ChevronRight, ShieldCheck, Check, CheckCircle, XCircle,
  MapPin, Calendar, Send, Flag, ShieldAlert, AlertTriangle,
  Trash2, Ban, X, Heart, ShoppingBag,
} from 'lucide-react'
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

const formatVisits = (n) =>
  n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n.toString();

const TestimonialCard = ({ image, name, date, review, rating }) => (
  <div className="testimonial-card">
    <div className="testimonial-header">
      <img src={getImageUrl(image)} alt={name} />
      <div>
        <p className="testimonial-name">{name}</p>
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
  const [reviews, setReviews] = useState(MOCK_REVIEWS);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [adminModal, setAdminModal] = useState(null)
  const [adminReason, setAdminReason] = useState("")
  const [adminDone, setAdminDone] = useState(null)
  const [orders, setOrders] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [showAllOrders, setShowAllOrders] = useState(false)
  const [showAllWishlist, setShowAllWishlist] = useState(false)
  const [userOrders, setUserOrders] = useState([])

  const { id } = useParams()
  const isOwnProfile = !id;
  const navigate = useNavigate();
  const getWishlistItem = (item) => item.product || item.animal || item
  const getWishlistId = (item) => item.product?._id || item.animal?._id || item._id || item.id
  const getWishlistLink = (item) => item.type === 'animal' ? `/adopt/${getWishlistId(item)}` : `/product/${getWishlistId(item)}`
  const wishlistSet = new Set((wishlist || []).map(item => item.product?._id || item.animal?._id || item._id || item.id))

  const refreshWishlist = async () => {
    const token = localStorage.getItem('token')
    if (!token) return
    try {
      const res = await fetch(`http://localhost:3000/api/wishlist`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        if (data.success) setWishlist(data.data)
      }
    } catch (err) {
      console.error('Failed to refresh wishlist:', err)
    }
  }

  const removeFromWishlist = async (itemId, type = 'product') => {
    const token = localStorage.getItem('token')
    if (!token) { navigate('/login'); return }
    try {
      const url = type === 'animal' 
        ? `http://localhost:3000/api/wishlist/animal/${itemId}`
        : `http://localhost:3000/api/wishlist/product/${itemId}`
      const res = await fetch(url, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.status === 401) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        navigate('/login')
        return
      }
      if (res.ok) {
        setWishlist(prev => prev.filter(item => getWishlistId(item) !== itemId))
      }
    } catch (err) {
      console.error('Failed to remove from wishlist:', err)
    }
  }

  const toggleWishlist = async (petId) => {
    const token = localStorage.getItem('token')
    if (!token) { navigate('/login'); return }
    const isWishlisted = wishlistSet.has(petId)
    try {
      if (isWishlisted) {
        const res = await fetch(`http://localhost:3000/api/wishlist/animal/${petId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        })
        if (res.status === 401) {
          localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/login'); return
        }
        if (res.ok) await refreshWishlist()
      } else {
        const res = await fetch(`http://localhost:3000/api/wishlist/animal`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ animalId: petId })
        })
        if (res.status === 401) {
          localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/login'); return
        }
        if (res.ok) await refreshWishlist()
      }
    } catch (err) {
      console.error('Failed to toggle wishlist:', err)
    }
  }

  const isAdmin =
    user?.role === "Admin" || !!localStorage.getItem("adminToken");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");

        if (id) {
          // Public profile view - fetch specific shop by ID
          const res = await fetch(`http://localhost:3000/api/petshops/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const data = await res.json();
          setShop(
            data.success
              ? {
                  ...data.data,
                  name: data.data.shopName || data.data.name,
                  profilePhoto: data.data.image || null,
                  totalAdoptions: data.data.totalAdoptions || 0,
                  monthlyVisits: data.data.monthlyVisits || 0,
                  rating: data.data.rating || null,
                }
              : {
                  name: "Unknown Shop",
                  bio: "",
                  profilePhoto: null,
                  totalAdoptions: 0,
                  rating: null,
                  monthlyVisits: 0,
                },
          );
          setPets(MOCK_PETS)
          setOrders(MOCK_ORDERS)

          // Fetch personal orders & wishlist
          const ordersRes = await fetch('http://localhost:3000/api/orders/my-orders', {
            headers: { Authorization: `Bearer ${token}` }
          })
          if (ordersRes.ok) {
            const ordersData = await ordersRes.json()
            if (ordersData.success) setUserOrders(ordersData.data)
          }

          const wishlistRes = await fetch(`http://localhost:3000/api/wishlist`, {
            headers: { Authorization: `Bearer ${token}` }
          })
          if (wishlistRes.ok) {
            const wishlistData = await wishlistRes.json()
            if (wishlistData.success) setWishlist(wishlistData.data)
          }
        } else {
          // OWN PROFILE - Fetch current user data from API instead of MOCK_SHOP
          if (!token) {
            navigate("/login");
            return;
          }

          // Fetch fresh user data from auth endpoint
          const res = await fetch("http://localhost:3000/api/auth/me", {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (res.ok) {
            const data = await res.json();
            if (data.success && data.user) {
              const userData = data.user;
              setShop({
                name: userData.shopName || userData.name || "My Pet Shop",
                bio:
                  userData.bio || "Providing premium care for furry friends.",
                profilePhoto: userData.image || null,
                totalAdoptions: userData.totalAdoptions || 0,
                monthlyVisits: userData.monthlyVisits || 843,
                rating: userData.rating || 4.3,
                telegram: userData.telegram || "",
                role: userData.role,
              });
              // Update localStorage with fresh data
              localStorage.setItem("user", JSON.stringify(userData));
            }
          } else {
            // Fallback to localStorage if API fails
            const stored = JSON.parse(localStorage.getItem("user") || "{}");
            setShop({
              name: stored.shopName || stored.name || "My Pet Shop",
              bio: stored.bio || "Providing premium care for furry friends.",
              profilePhoto: stored.image || null,
              totalAdoptions: stored.totalAdoptions || 0,
              monthlyVisits: stored.monthlyVisits || 0,
              rating: stored.rating || 0,
            });
          }

          setPets(MOCK_PETS);
          setOrders(MOCK_ORDERS);

          // Fetch personal orders & wishlist for own profile
          const ordersRes = await fetch('http://localhost:3000/api/orders/my-orders', {
            headers: { Authorization: `Bearer ${token}` }
          })
          if (ordersRes.ok) {
            const ordersData = await ordersRes.json()
            if (ordersData.success) setUserOrders(ordersData.data)
          }

          const wishlistRes = await fetch(`http://localhost:3000/api/wishlist`, {
            headers: { Authorization: `Bearer ${token}` }
          })
          if (wishlistRes.ok) {
            const wishlistData = await wishlistRes.json()
            if (wishlistData.success) setWishlist(wishlistData.data)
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

  const unreadCount = orders.filter((o) => !o.read).length;
  const visibleOrders = showAllOrders ? orders : orders.slice(0, 3);
  const visibleUserOrders = showAllOrders ? userOrders : userOrders.slice(0, 3);
  const visibleWishlist = showAllWishlist ? wishlist : wishlist.slice(0, 4);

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

        /* Admin Toolbar */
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

        /* Grid Layout */
        .profile-grid {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 20px;
          align-items: start;
        }

        /* Glass Card Base */
        .glass-card {
          background-color: rgba(255,255,255,0.25);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.35);
          box-shadow: 0 4px 24px rgba(0,0,0,0.08);
        }

        /* Left Column */
        .left-column {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        /* Profile Card */
        .profile-card {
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

        /* Statistics Card */
        .stats-card {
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

        /* Right Column */
        .right-column {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        /* Top Cards Grid */
        .top-cards {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .top-card {
          background-color: rgba(255,255,255,0.25);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.35);
          box-shadow: 0 4px 24px rgba(0,0,0,0.08);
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

        /* Orders Section */
        .orders-section {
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

        /* Orders Table */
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
          justify-content: space-between;
          padding: 10px 12px 12px;
          border-top: 1px solid rgba(0,0,0,0.06);
          gap: 12px;
        }

        .requester-info {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }

        .requester-info img {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid white;
          flex-shrink: 0;
        }

        .requester-details {
          min-width: 0;
        }

        .requester-name {
          font-size: 13px;
          font-weight: 600;
          color: #3A5A40;
          text-decoration: none;
          display: block;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .requester-meta {
          display: flex;
          gap: 10px;
          margin-top: 2px;
          flex-wrap: wrap;
        }

        .requester-meta span {
          font-size: 11px;
          color: #888;
          display: flex;
          align-items: center;
          gap: 3px;
        }

        .action-buttons-row {
          display: flex;
          gap: 8px;
          flex-shrink: 0;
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

        /* Reviews Section */
        .reviews-section {
          display: flex;
          flex-direction: column;
          gap: 16px;
          animation: fadeUp 0.5s ease forwards;
          animation-delay: 0.3s;
          opacity: 0;
        }

        .review-form {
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
          padding: 20px;
        }

        .reviews-list h3 {
          margin: 0 0 16px;
          color: #2d3a2e;
          font-size: 15px;
          font-weight: 700;
        }

        /* Testimonial Card Styles */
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

        /* Admin Modal */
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

        /* User Sections Grid (Orders + Wishlist) */
        .user-sections-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-top: 16px;
        }

        .user-section-card {
          background-color: rgba(255,255,255,0.25);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.35);
          box-shadow: 0 4px 24px rgba(0,0,0,0.08);
          padding: 20px;
          animation: fadeUp 0.5s ease forwards;
          animation-delay: 0.4s;
          opacity: 0;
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
          color: #3A5A40;
          background-color: rgba(58,90,64,0.12);
          padding: 2px 8px;
          border-radius: 10px;
        }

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

        .order-card-personal:hover {
          background-color: rgba(255,255,255,0.45);
        }

        .order-card-personal:last-child {
          margin-bottom: 0;
        }

        .order-card-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: rgba(58,90,64,0.15);
          flex-shrink: 0;
        }

        .order-card-info {
          flex: 1;
          min-width: 0;
        }

        .order-card-info p {
          margin: 0;
          font-size: 13px;
          font-weight: 600;
          color: #2d3a2e;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .order-card-info span {
          font-size: 11px;
          color: #6a7a6c;
        }

        .order-card-arrow {
          color: #888;
          flex-shrink: 0;
        }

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

        .wishlist-card-personal:hover {
          transform: translateY(-2px);
        }

        .wishlist-card-personal img {
          width: 100%;
          height: 100px;
          object-fit: cover;
          display: block;
        }

        .wishlist-card-info {
          padding: 8px 10px;
        }

        .wishlist-card-info p {
          margin: 0;
          font-size: 12px;
          font-weight: 600;
          color: #2d3a2e;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .wishlist-card-info span {
          font-size: 11px;
          color: #6a7a6c;
        }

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

        .wishlist-remove-btn:hover {
          transform: scale(1.1);
        }

        .empty-state {
          text-align: center;
          padding: 20px;
          color: #6a7a6c;
          font-size: 13px;
        }

        /* Tablet Breakpoint */
        @media (max-width: 968px) {
          .profile-grid {
            grid-template-columns: 240px 1fr;
            gap: 16px;
          }

          .user-sections-grid {
            grid-template-columns: 1fr;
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

        /* Mobile Breakpoint */
        @media (max-width: 768px) {
          .petshop-profile {
            background-attachment: scroll;
            padding-top: 80px;
          }

          .user-sections-grid {
            grid-template-columns: 1fr;
          }

          .wishlist-grid-personal {
            grid-template-columns: 1fr 1fr;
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

          .requester-info {
            width: 100%;
          }

          .action-buttons-row {
            width: 100%;
          }

          .action-buttons-row button {
            flex: 1;
            justify-content: center;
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

        /* Small Mobile */
        @media (max-width: 380px) {
          .petshop-profile {
            padding-left: 12px;
            padding-right: 12px;
          }

          .profile-card, .stats-card, .orders-section, .review-form, .reviews-list, .user-section-card {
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

        /* Touch devices */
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

        <div className="profile-grid">
          {/* LEFT COLUMN */}
          <div className="left-column">
            {/* Profile Card */}
            <div className="glass-card profile-card">
              <div className="avatar-container">
                <div className="avatar">
                  <img
                    src={
                      shop.profilePhoto
                        ? getImageUrl(shop.profilePhoto)
                        : DEFAULT_AVATAR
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

            {/* Statistics */}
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
                },
              ].map((stat, i) => (
                <div key={i} className="stat-row">
                  <span className="stat-label">{stat.label}</span>
                  <span className={`stat-value ${stat.empty ? "empty" : ""}`}>
                    {stat.value} {stat.icon}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="right-column">
            {/* Top Cards */}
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
                <h3 className="top-card-title">Available Pets</h3>
                <p className="top-card-desc">
                  14 furry friends waiting for their new families and forever
                  homes.
                </p>
                <div className="pet-avatars">
                  {MOCK_PETS.slice(0, 3).map((p) => (
                    <img key={p.id} src={getImageUrl(p.image)} alt="" />
                  ))}
                  <span className="pet-count">+11</span>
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
                  Manage 142 organic treats, sustainable toys, and premium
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

            {/* Own profile: Orders & Requests */}
            {isOwnProfile && (
              <div className="glass-card orders-section">
                <div className="orders-header">
                  <div>
                    <h3 className="orders-title">Orders & Adoption Requests</h3>
                    <p className="orders-subtitle">
                      Real-time tracking of pending and recent activities.
                    </p>
                  </div>

                  {unreadCount > 0 && (
                    <span className="unread-badge">
                      {unreadCount} New{" "}
                      {unreadCount === 1 ? "Action" : "Actions"}
                    </span>
                  )}
                </div>

                <div className="orders-table-header">
                  {["Reference", "Type", "Status", "Date"].map((h) => (
                    <span key={h}>{h}</span>
                  ))}
                </div>

                {visibleOrders.map((order, i) => (
                  <div
                    key={i}
                    className={`order-row ${order.read ? "read" : "unread"}`}
                    onClick={() =>
                      order.isAdoption && setSelectedRequest(order)
                    }
                  >
                    <div className="order-main">
                      <span className="order-ref">{order.ref}</span>
                      <span className="order-type">{order.type}</span>
                      <span
                        className="order-status"
                        style={{
                          backgroundColor: order.statusBg,
                          color: order.statusColor,
                        }}
                      >
                        {order.status}
                      </span>
                      <span className="order-time">{order.time}</span>
                    </div>

                    {order.isAdoption &&
                      order.status === "Pending" &&
                      order.requester && (
                        <div className="order-actions">
                          <div className="requester-info">
                            <img
                              src={
                                order.requester.photo
                                  ? getImageUrl(order.requester.photo)
                                  : DEFAULT_AVATAR
                              }
                              alt={order.requester.name}
                            />
                            <div className="requester-details">
                              <a
                                href={`/profile/${order.requester.id}`}
                                className="requester-name"
                              >
                                {order.requester.name}
                              </a>
                              <div className="requester-meta">
                                <span>
                                  <MapPin size={10} />{" "}
                                  {order.requester.location}
                                </span>
                                <span>
                                  <Calendar size={10} /> Since{" "}
                                  {order.requester.memberSince}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="action-buttons-row">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAccept(order.id);
                              }}
                              className="btn-accept"
                            >
                              <CheckCircle size={13} /> Accept
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeny(order.id);
                              }}
                              className="btn-deny"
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
                    className="view-all"
                  >
                    {showAllOrders
                      ? "Show Less ↑"
                      : `View All (${orders.length}) ↓`}
                  </p>
                )}
              </div>
            )}

            {/* Own profile: User Sections Grid (My Orders + Wishlist) */}
            {isOwnProfile && (
              <div className="user-sections-grid">
                {/* My Orders */}
                <div className="user-section-card">
                  <div className="user-section-header">
                    <h3 className="user-section-title">
                      <ShoppingBag size={16} color="#3A5A40" /> My Orders
                    </h3>
                    {userOrders.length > 0 && (
                      <span className="user-section-count">{userOrders.length}</span>
                    )}
                  </div>

                  {userOrders.length === 0 ? (
                    <div className="empty-state">No orders yet</div>
                  ) : (
                    <>
                      {visibleUserOrders.map((order, i) => (
                        <a 
                          key={i} 
                          href={`/order/${order._id || order.id}`}
                          className="order-card-personal"
                        >
                          <div className="order-card-icon">
                            <Package size={16} color="#3A5A40" />
                          </div>
                          <div className="order-card-info">
                            <p>{order.type || order.name || `Order #${order._id?.slice(-4) || order.id}`}</p>
                            <span>{order.status || "Processing"}</span>
                          </div>
                          <ChevronRight size={14} className="order-card-arrow" />
                        </a>
                      ))}
                      {userOrders.length > 3 && (
                        <p
                          onClick={() => setShowAllOrders((p) => !p)}
                          className="view-all"
                        >
                          {showAllOrders
                            ? "Show Less ↑"
                            : `View All (${userOrders.length}) ↓`}
                        </p>
                      )}
                    </>
                  )}
                </div>

                {/* Wishlist */}
                <div className="user-section-card">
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
                                  src={getImageUrl(wlItem.image || wlItem.photo || DEFAULT_AVATAR)} 
                                  alt={wlItem.name || "Item"}
                                />
                                <div className="wishlist-card-info">
                                  <p>{wlItem.name || "Unnamed"}</p>
                                  <span>{item.type === 'animal' ? 'Pet' : 'Product'}</span>
                                </div>
                              </a>
                              <button
                                className="wishlist-remove-btn"
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  removeFromWishlist(wlId, item.type === 'animal' ? 'animal' : 'product');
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

            {/* Public profile: Reviews */}
            {!isOwnProfile && (
              <div className="reviews-section">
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

                <div className="glass-card reviews-list">
                  <h3>Reviews ({reviews.length})</h3>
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
