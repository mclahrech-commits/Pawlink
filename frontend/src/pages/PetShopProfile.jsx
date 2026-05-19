import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppModal } from "../components/AppModalProvider";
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
  Heart,
  ShoppingBag,
} from "lucide-react";
import { useUser } from "../components/UserContext";
import "@fontsource/manrope";
import { getImageUrl } from "../utils/getImageUrl";
import { fetchProducts } from "../utils/products";

const DEFAULT_AVATAR = "/petshop-default.jpg";
const USER_DEFAULT_AVATAR = "/default-avatar.jpg";
const VET_DEFAULT_AVATAR = "/vet-default.jpg";

const formatVisits = (n) =>
  n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n.toString();

const formatAge = (weeks) => {
  if (!weeks || weeks < 0) return "Unknown";
  if (weeks < 4) return `${Math.round(weeks * 7)}d`;
  if (weeks < 52) return `${Math.round(weeks / 4.33)}mo`;
  const yrs = weeks / 52;
  return yrs % 1 === 0 ? `${yrs}yr` : `${yrs.toFixed(1)}yr`;
};

const finalPrice = (price, discount) =>
  discount > 0 ? price * (1 - discount / 100) : price;

const formatPrice = (n) => {
  const num = Number(n);
  const rounded = Math.round(num * 100) / 100;
  return rounded.toLocaleString("fr-DZ") + " DZD";
};

const PetCard = ({ pet, wishlisted, onWishlist }) => {
  const navigate = useNavigate();
  const isPending = pet.status === "Pending" || pet.status === "adopted";
  const ageWeeks = pet.ageWeeks || (pet.age ? parseInt(pet.age) * 52 : 0);
  const traits = pet.traits || pet.tags || [];
  const petId = pet._id || pet.id;

  return (
    <div
      className="pet-card-hover"
      onClick={() => navigate(`/adopt/${petId}`)}
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.45)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        border: "1px solid rgba(255, 255, 255, 0.4)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.06)",
        transition: "all 0.3s ease",
        borderRadius: "20px",
        overflow: "hidden",
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <div style={{ position: "relative", height: "200px", overflow: "hidden" }}>
        <img
          src={getImageUrl(pet.image) || "/default-avatar.jpg"}
          alt={pet.name}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, rgba(30,45,30,0.7) 0%, transparent 60%)",
          }}
        />

        <button
          onClick={(e) => {
            e.stopPropagation();
            if (onWishlist) onWishlist(petId);
          }}
          style={{
            position: "absolute",
            top: "12px",
            right: "12px",
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            backgroundColor: "rgba(255,255,255,0.9)",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            zIndex: 2,
          }}
        >
          <Heart
            size={14}
            fill={wishlisted ? "#e74c3c" : "none"}
            color={wishlisted ? "#e74c3c" : "#888"}
          />
        </button>

        <div style={{ position: "absolute", bottom: "12px", left: "16px", right: "16px" }}>
          <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "800", color: "white" }}>
            {pet.name}
          </h3>
          <p style={{ margin: "2px 0 0", fontSize: "11px", color: "rgba(255,255,255,0.8)" }}>
            {formatAge(ageWeeks)} • {pet.breed}
          </p>
        </div>
      </div>

      <div style={{ padding: "12px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "11px", color: "#888" }}>
            <MapPin size={10} /> {pet.location || "Unknown"}
          </span>
          <span style={{ fontSize: "10px", fontWeight: "700", padding: "2px 8px", borderRadius: "100px", backgroundColor: pet.gender === "Male" ? "rgba(37,99,235,0.08)" : "rgba(219,39,119,0.08)", color: pet.gender === "Male" ? "#2563EB" : "#db2777" }}>
            {pet.gender}
          </span>
        </div>
        <button
          disabled={isPending}
          style={{
            width: "100%",
            backgroundColor: isPending ? "#EAE7E0" : "#3A5A40",
            color: isPending ? "#888" : "white",
            border: "none",
            borderRadius: "10px",
            padding: "8px",
            fontSize: "12px",
            fontWeight: "700",
            cursor: isPending ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "4px",
          }}
        >
          {isPending ? "Adopted" : "Adopt Me"}
          {!isPending && <ChevronRight size={12} />}
        </button>
      </div>
    </div>
  );
};

const ProductCard = ({ product, wishlisted, onWishlist }) => {
  const navigate = useNavigate();
  const fp = finalPrice(product.price, product.discount);
  const hasDiscount = product.discount > 0;

  return (
    <div
      className="pet-card-hover"
      onClick={() => navigate(`/product/${product._id}`)}
      style={{
        backgroundColor: "rgba(255, 255, 255, 0.45)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        border: "1px solid rgba(255, 255, 255, 0.4)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.06)",
        transition: "all 0.3s ease",
        borderRadius: "20px",
        overflow: "hidden",
        cursor: "pointer",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <div style={{ position: "relative", height: "160px", overflow: "hidden" }}>
        <img
          src={getImageUrl(product.image) || "/placeholder.jpg"}
          alt={product.name}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        {hasDiscount && (
          <span style={{ position: "absolute", top: "10px", left: "10px", backgroundColor: "#e74c3c", color: "white", fontSize: "10px", fontWeight: "bold", padding: "2px 8px", borderRadius: "4px" }}>
            -{product.discount}%
          </span>
        )}
      </div>

      <div style={{ padding: "12px 16px" }}>
        <span style={{ fontSize: "10px", color: "#588157", fontWeight: "700", textTransform: "uppercase" }}>{product.category}</span>
        <h3 style={{ margin: "4px 0", fontSize: "14px", fontWeight: "700", color: "#2d3a2e", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {product.name}
        </h3>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "8px" }}>
          <div style={{ display: "flex", gap: "2px" }}>
            <span style={{ color: "#D4830A", fontSize: "12px" }}>★</span>
            <span style={{ fontSize: "11px", fontWeight: "700", color: "#2d3a2e" }}>{product.rating || 0}</span>
          </div>
          <span style={{ fontSize: "11px", color: "#888" }}>({product.reviews || 0})</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {hasDiscount && (
              <span style={{ fontSize: "10px", color: "#888", textDecoration: "line-through" }}>{formatPrice(product.price)}</span>
            )}
            <span style={{ fontSize: "14px", fontWeight: "800", color: "#3A5A40" }}>{formatPrice(fp)}</span>
          </div>
          <button
            style={{
              backgroundColor: "rgba(58,90,64,0.1)",
              color: "#3A5A40",
              border: "none",
              borderRadius: "8px",
              padding: "6px 10px",
              fontSize: "11px",
              fontWeight: "700",
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <ShoppingBag size={12} /> View
          </button>
        </div>
      </div>
    </div>
  );
};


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
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [selectedAdoptionRequest, setSelectedAdoptionRequest] = useState(null);
  const [selectedPetForAdoption, setSelectedPetForAdoption] = useState(null);
  const [adoptionRequests, setAdoptionRequests] = useState([]);
  const [products, setProducts] = useState([]);
  const [rejectionReason, setRejectionReason] = useState("");
  const [adoptionLoading, setAdoptionLoading] = useState(false);
  const [adminModal, setAdminModal] = useState(null)
  const [adminReason, setAdminReason] = useState("")
  const [adminDone, setAdminDone] = useState(null)
  const { showAlert, showPrompt } = useAppModal();
  const [orders, setOrders] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [showAllOrders, setShowAllOrders] = useState(false)
  const [showAllWishlist, setShowAllWishlist] = useState(false)
  const [userOrders, setUserOrders] = useState([])

  const { id } = useParams();
  const isOwnProfile = !id;
  const navigate = useNavigate();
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

  const toggleWishlist = async (petId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }
    const isWishlisted = wishlistSet.has(petId);
    try {
      if (isWishlisted) {
        const res = await fetch(
          `http://localhost:3000/api/wishlist/animal/${petId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }
        if (res.ok) await refreshWishlist();
      } else {
        const res = await fetch(`http://localhost:3000/api/wishlist/animal`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ animalId: petId }),
        });
        if (res.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }
        if (res.ok) await refreshWishlist();
      }
    } catch (err) {
      console.error("Failed to toggle wishlist:", err);
    }
  };

const isAdmin =
    user?.role?.toLowerCase() === "admin" ||
    user?.isAdmin === true ||
    !!localStorage.getItem("adminToken");

  const refreshAllOrders = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      // Fetch incoming adoption requests for my pets
      const adoptionRes = await fetch("http://localhost:3000/api/adoption-requests", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const adoptionData = await adoptionRes.json();
      let adoptions = [];
      if (adoptionData.success) {
        setAdoptionRequests(adoptionData.data);
        adoptions = adoptionData.data.map(r => ({
          id: r._id,
          ref: r._id.slice(-6).toUpperCase(),
          type: r.pet?.name ? `Adoption: ${r.pet.name}` : 'Adoption Request',
          status: r.status.charAt(0).toUpperCase() + r.status.slice(1),
          time: new Date(r.createdAt).toLocaleDateString(),
          createdAt: r.createdAt,
          isAdoption: true,
          requester: {
            id: r.user?._id,
            name: r.user?.name,
            photo: r.user?.image || r.user?.photo,
            location: r.address || 'Unknown',
            memberSince: r.user?.createdAt ? new Date(r.user.createdAt).getFullYear() : '2024'
          },
          statusBg: r.status.toLowerCase() === 'pending' ? 'rgba(212,131,10,0.1)' : 
                    r.status.toLowerCase() === 'approved' ? 'rgba(58,90,64,0.1)' : 'rgba(0,0,0,0.05)',
          statusColor: r.status.toLowerCase() === 'pending' ? '#D4830A' : 
                       r.status.toLowerCase() === 'approved' ? '#3A5A40' : '#888'
        }));
      }

      // Fetch incoming product orders
      const incomingOrdersRes = await fetch('http://localhost:3000/api/orders/shop-orders', {
        headers: { Authorization: `Bearer ${token}` }
      })
      let productOrders = [];
      if (incomingOrdersRes.ok) {
        const incomingData = await incomingOrdersRes.json()
        if (incomingData.success) {
          productOrders = incomingData.data.map(o => ({
            ...o,
            id: o._id,
            ref: o._id.slice(-6).toUpperCase(),
            type: o.products.map(p => p.product?.name).filter(Boolean).join(', ') || 'Product Order',
            status: o.status.charAt(0).toUpperCase() + o.status.slice(1),
            time: new Date(o.createdAt).toLocaleDateString(),
            isAdoption: false,
            statusBg: o.status.toLowerCase() === 'pending' ? 'rgba(212,131,10,0.1)' : 
                      o.status.toLowerCase() === 'shipped' ? 'rgba(58,90,64,0.1)' : 'rgba(0,0,0,0.05)',
            statusColor: o.status.toLowerCase() === 'pending' ? '#D4830A' : 
                         o.status.toLowerCase() === 'shipped' ? '#3A5A40' : '#888'
          }));
        }
      }

      const combined = [...adoptions, ...productOrders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(combined);
    } catch (err) {
      console.error("Failed to refresh orders:", err);
    }
  };

  // ========== MAIN DATA LOADING ==========
  // ========== MAIN DATA LOADING ==========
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
          // Fetch shop pets for public view
          const petsRes = await fetch(`http://localhost:3000/api/animals?owner=${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const petsData = await petsRes.json();
          if (petsData.success) setPets(petsData.data);
          
          setOrders([])

          // Fetch personal orders & wishlist
          const ordersRes = await fetch(
            "http://localhost:3000/api/orders/my-orders",
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (ordersRes.ok) {
            const ordersData = await ordersRes.json();
            if (ordersData.success) setUserOrders(ordersData.data);
          }

          const wishlistRes = await fetch(
            `http://localhost:3000/api/wishlist`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (wishlistRes.ok) {
            const wishlistData = await wishlistRes.json();
            if (wishlistData.success) setWishlist(wishlistData.data);
          }
        } else {
          // ========== OWN PROFILE ==========
          if (!token) {
            navigate("/login");
            return;
          }

          let currentUserData = null;

          try {
            // Step 1: Get current user ID from /me endpoint
            const meRes = await fetch("http://localhost:3000/api/auth/me", {
              headers: { Authorization: `Bearer ${token}` },
            });

            if (meRes.ok) {
              const data = await meRes.json();
              if (data.success && data.user) {
                currentUserData = data.user;
                
                // Step 2: Fetch analytics stats
                let analyticsData = {};
                try {
                  const statsRes = await fetch("http://localhost:3000/api/analytics/my-stats", {
                    headers: { Authorization: `Bearer ${token}` },
                  });
                  if (statsRes.ok) {
                    const statsResponse = await statsRes.json();
                    if (statsResponse.success) {
                      analyticsData = statsResponse.data;
                    }
                  }
                } catch (statsErr) {
                  console.error("Failed to fetch analytics stats:", statsErr);
                }
                
                setShop({
                  name: currentUserData.shopName || currentUserData.name || "My Pet Shop",
                  bio:
                    currentUserData.bio || "Providing premium care for furry friends.",
                  profilePhoto: currentUserData.image || null,
                  totalAdoptions: analyticsData.totalAdoptions || currentUserData.totalAdoptions || 0,
                  monthlyVisits: analyticsData.currentMonth || currentUserData.monthlyVisits || 0,
                  rating: analyticsData.rating || currentUserData.rating || 0,
                  telegram: currentUserData.telegram || "",
                  role: currentUserData.role,
                });
                // Update localStorage with fresh data
                localStorage.setItem("user", JSON.stringify(currentUserData));
              }
            } else {
              // Fallback to localStorage if API fails
              currentUserData = JSON.parse(localStorage.getItem("user") || "{}");
              setShop({
                name: currentUserData.shopName || currentUserData.name || "My Pet Shop",
                bio: currentUserData.bio || "Providing premium care for furry friends.",
                profilePhoto: currentUserData.image || null,
                totalAdoptions: currentUserData.totalAdoptions || 0,
                monthlyVisits: currentUserData.monthlyVisits || 0,
                rating: currentUserData.rating || 0,
              });
            }
          } catch (err) {
            console.error("Failed to fetch own profile:", err);
            // Fallback to localStorage on error
            currentUserData = JSON.parse(localStorage.getItem("user") || "{}");
            setShop({
              name: currentUserData.shopName || currentUserData.name || "My Pet Shop",
              bio: currentUserData.bio || "Providing premium care for furry friends.",
              profilePhoto: currentUserData.image || null,
              totalAdoptions: currentUserData.totalAdoptions || 0,
              monthlyVisits: currentUserData.monthlyVisits || 0,
              rating: currentUserData.rating || 0,
            });
          }

          const userId = currentUserData?._id || currentUserData?.id;

          // Fetch my pets
          const petsRes = await fetch(`http://localhost:3000/api/animals?owner=${userId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const petsData = await petsRes.json();
          if (petsData.success) setPets(petsData.data);

          await refreshAllOrders();

          // Fetch personal orders & wishlist for own profile (outgoing)
          const ordersRes = await fetch('http://localhost:3000/api/orders/my-orders', {
            headers: { Authorization: `Bearer ${token}` }
          })
          if (ordersRes.ok) {
            const ordersData = await ordersRes.json();
            if (ordersData.success) setUserOrders(ordersData.data);
          }

          const wishlistRes = await fetch(
            `http://localhost:3000/api/wishlist`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (wishlistRes.ok) {
            const wishlistData = await wishlistRes.json();
            if (wishlistData.success) setWishlist(wishlistData.data);
          }

          // Fetch shop products
          const shopProducts = await fetchProducts({ owner: id || userId });
          if (shopProducts) setProducts(shopProducts);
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

  const unreadCount = orders.filter((o) => !o.read).length;
  const visibleOrders = showAllOrders ? orders : orders.slice(0, 3);
  const visibleUserOrders = showAllOrders ? userOrders : userOrders.slice(0, 3);
  const visibleWishlist = showAllWishlist ? wishlist : wishlist.slice(0, 4);

  const handleAccept = async (orderId) => {
    const token = localStorage.getItem("token");
    if (!token) return;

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
        await refreshAllOrders();

        await showAlert("Order accepted successfully!", {
          title: "Success",
          variant: "success",
        });
      } else {
        await showAlert(data.message || "Failed to accept order", {
          title: "Error",
          variant: "error",
        });
      }
    } catch (err) {
      console.error("Accept error:", err);
      await showAlert("Network error. Please try again.", { title: "Error", variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeny = async (orderId) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const reason = await showPrompt("Reason for declining (required):", { title: "Decline Order", placeholder: "Enter reason..." });
    if (!reason || !reason.trim()) {
      await showAlert("A reason is required to decline an order.", { title: "Error", variant: "error" });
      return;
    }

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
        await refreshAllOrders();

        await showAlert(
          "Order declined successfully. Stock has been restored.",
          { title: "Order Declined", variant: "success" },
        );
      } else {
        await showAlert(data.message || "Failed to decline order", {
          title: "Error",
          variant: "error",
        });
      }
    } catch (err) {
      console.error("Decline error:", err);
      await showAlert("Network error. Please try again.", { title: "Error", variant: "error" });
    }
  };
  const handleViewOrder = (orderId) => {
    navigate(`/orders/${orderId}`);
  };

  const handleAdoptionAction = async (requestId, action, reason = "") => {
    if (action === 'reject' && (!reason || !reason.trim())) {
      showAlert("Error", "A reason is required to reject an adoption request", { variant: 'error' });
      return;
    }
    setAdoptionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const url = `http://localhost:3000/api/adoption-requests/${requestId}/${action}`;
      const res = await fetch(url, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rejectionReason: reason }),
      });
      const data = await res.json();
      if (data.success) {
        await refreshAllOrders();

        showAlert("Success", `Request ${action === 'approve' ? 'approved' : 'rejected'} successfully`, { variant: 'success' });
        setSelectedAdoptionRequest(null);
        if (action === 'approve') setSelectedPetForAdoption(null);
      } else {
        showAlert("Error", data.message || "Action failed", { variant: 'error' });
      }
    } catch (err) {
      console.error("Adoption action error:", err);
      showAlert("Error", "An error occurred", { variant: 'error' });
    } finally {
      setAdoptionLoading(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };


  const handleAdminConfirm = async (action) => {
    if (!adminReason.trim()) return;

    const token = localStorage.getItem("token");
    const targetId = id;

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      if (action === "ban") {
        const res = await fetch(
          `http://localhost:3000/api/admin/users/${targetId}/ban`,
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
        const res = await fetch(
          `http://localhost:3000/api/admin/users/${targetId}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/login");
          return;
        }
      } else if (action === "warn") {
        const res = await fetch(
          `http://localhost:3000/api/admin/users/${targetId}/warn`,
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
        const reportedUserId = targetId;
        const res = await fetch("http://localhost:3000/api/reports", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            reportedUserId,
            category: "petshop",
            reason: adminReason,
            targetType: "petshop",
            targetId: reportedUserId,
            targetName: shop?.name || "Pet Shop",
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

        .cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 20px;
          margin-top: 16px;
        }

        .section-container {
          margin-bottom: 24px;
          padding: 24px;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
        }

        .section-header h3 {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 800;
          color: #2d3a2e;
          display: flex;
          align-items: center;
          gap: 8px;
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
          justify-content: flex-end;
          padding: 10px 12px;
          border-top: 1px solid rgba(0,0,0,0.06);
          gap: 12px;
        }

        .requester-info {
          display: flex;
          align-items: center;
          gap: 10px;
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
        .user-section-card {
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 16px;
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
                  <button
                    onClick={() => navigate("/reset-password")}
                    style={{
                      flex: 1,
                      backgroundColor: "#D4830A",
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
                      fontFamily: "inherit",
                    }}
                  >
                    <ShieldCheck size={13} /> Reset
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
                  trend: (shop.monthlyVisits = 0),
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
          {/* ← CLOSE LEFT-COLUMN HERE */ }
          <div className="right-column">
            <div className="glass-card section-container" style={{ marginTop: "24px" }}>
              <div className="section-header" style={{ marginBottom: "20px" }}>
                <h3 style={{ 
                  margin: 0, 
                  color: "#3A5A40", 
                  fontSize: "1.2rem", 
                  fontWeight: "700", 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "8px" 
                }}>
                  <PawPrint size={20} />
                  Available Pets
                  {pets.length > 0 && (
                    <span style={{ fontSize: "14px", color: "#888", fontWeight: "500" }}>
                      ({pets.length})
                    </span>
                  )}
                </h3>
                <a href={`/pets?owner=${id || user?._id}`} className="view-all-link" style={{ fontSize: '13px', fontWeight: '700', color: '#588157', textDecoration: 'none' }}>View All →</a>
              </div>
              
              {pets.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 0", color: "#888" }}>
                  <PawPrint size={48} style={{ marginBottom: "12px", opacity: 0.3 }} />
                  <p style={{ margin: 0, fontSize: "15px", fontWeight: "600" }}>No pets available from this shop yet.</p>
                </div>
              ) : (
                <div className="cards-grid">
                  {pets.map((p) => (
                    <PetCard 
                      key={p._id || p.id} 
                      pet={p} 
                      wishlisted={wishlistSet.has(p._id || p.id)}
                      onWishlist={toggleWishlist}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="glass-card section-container" style={{ marginTop: "32px" }}>
              <div className="section-header" style={{ marginBottom: "20px" }}>
                <h3 style={{ 
                  margin: 0, 
                  color: "#3A5A40", 
                  fontSize: "1.2rem", 
                  fontWeight: "700", 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "8px" 
                }}>
                  <Package size={20} />
                  Shop Products
                  {products.length > 0 && (
                    <span style={{ fontSize: "14px", color: "#888", fontWeight: "500" }}>
                      ({products.length})
                    </span>
                  )}
                </h3>
                <a href={`/shop?owner=${id || user?._id}`} className="view-all-link" style={{ fontSize: '13px', fontWeight: '700', color: '#588157', textDecoration: 'none' }}>Go to Shop →</a>
              </div>
              
              {products.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 0", color: "#888" }}>
                  <Package size={48} style={{ marginBottom: "12px", opacity: 0.3 }} />
                  <p style={{ margin: 0, fontSize: "15px", fontWeight: "600" }}>No products listed yet.</p>
                </div>
              ) : (
                <div className="cards-grid">
                  {products.map((p) => (
                    <ProductCard 
                      key={p._id || p.id} 
                      product={p}
                      wishlisted={wishlistSet.has(p._id || p.id)}
                      onWishlist={() => {}} 
                    />
                  ))}
                </div>
              )}
            </div>
            {/* Own profile: Orders & Requests */}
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
                  <div>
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

                          {order.status === "Pending" && (
                              <div className="order-actions">
                                {order.isAdoption && order.requester ? (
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
                                ) : order.user && (
                                  <div className="requester-info">
                                    <div style={{ 
                                      width: '36px', 
                                      height: '36px', 
                                      borderRadius: '50%', 
                                      backgroundColor: 'rgba(58,90,64,0.1)', 
                                      display: 'flex', 
                                      alignItems: 'center', 
                                      justifyContent: 'center',
                                      color: '#3A5A40',
                                      fontWeight: '700',
                                      fontSize: '14px',
                                      flexShrink: 0,
                                      border: '2px solid white'
                                    }}>
                                      {order.user.name?.charAt(0) || 'U'}
                                    </div>
                                    <div className="requester-details">
                                      <span className="requester-name">
                                        {order.user.name}
                                      </span>
                                      <div className="requester-meta">
                                        <span>
                                          <ShieldCheck size={10} /> {order.user.email}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                )}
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
                  </div>
                )}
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
                <div className="glass-card user-section-card">
                  <div className="user-section-header">
                    <h3 className="user-section-title">
                      <ShoppingBag size={16} color="#3A5A40" /> My Orders
                    </h3>
                    {userOrders.length > 0 && (
                      <span className="user-section-count">
                        {userOrders.length}
                      </span>
                    )}
                  </div>

                  {userOrders.length === 0 ? (
                    <div className="empty-state">No orders yet</div>
                  ) : (
                    <>
                      {visibleUserOrders.map((order, i) => (
                        <a 
                          key={i} 
                          href={`/orders/${order._id || order.id}`}
                          className="order-card-personal"
                        >
                          <div className="order-card-icon">
                            <Package size={16} color="#3A5A40" />
                          </div>
                          <div className="order-card-info">
                            <p>
                              {order.type ||
                                order.name ||
                                `Order #${order._id?.slice(-4) || order.id}`}
                            </p>
                            <span>{order.status || "Processing"}</span>
                          </div>
                          <ChevronRight
                            size={14}
                            className="order-card-arrow"
                          />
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
                <div className="glass-card user-section-card">
                  <div className="user-section-header">
                    <h3 className="user-section-title">
                      <Heart size={16} color="#c0392b" /> Wishlist
                    </h3>
                    {wishlist.length > 0 && (
                      <span className="user-section-count">
                        {wishlist.length}
                      </span>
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
                                    wlItem.image ||
                                      wlItem.photo ||
                                      DEFAULT_AVATAR,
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
                                    item.type === "animal"
                                      ? "animal"
                                      : "product",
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

            {/* Public profile: Reviews */}
            {!isOwnProfile && (
              <div>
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


      {/* ── Adoption Request Management Modals ── */}
      {selectedPetForAdoption && (
        <div className="modal-overlay" style={{ zIndex: 1100, position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setSelectedPetForAdoption(null)}>
          <div className="modal-content glass-card" style={{ maxWidth: '500px', width: '90%', maxHeight: '90vh', overflowY: 'auto', padding: '24px', scrollbarWidth: 'none' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: '#3A5A40', fontWeight: 800 }}>Requests for {selectedPetForAdoption.name}</h3>
              <button onClick={() => setSelectedPetForAdoption(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="#888" /></button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '60vh', overflowY: 'auto', paddingRight: '4px' }}>
              {adoptionRequests.filter(r => (r.pet?._id || r.pet) === (selectedPetForAdoption._id || selectedPetForAdoption.id)).length === 0 ? (
                <p style={{ textAlign: 'center', color: '#888', padding: '20px' }}>No requests for this pet yet.</p>
              ) : (
                adoptionRequests
                  .filter(r => (r.pet?._id || r.pet) === (selectedPetForAdoption._id || selectedPetForAdoption.id))
                  .map(req => (
                    <div 
                      key={req._id} 
                      style={{ 
                        padding: '12px 16px', 
                        backgroundColor: '#F5F2EC', 
                        borderRadius: '12px', 
                        border: '1px solid #E0DDD6',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <p style={{ margin: 0, fontWeight: 700, fontSize: '14px', color: '#3A5A40' }}>{req.user?.name || 'Anonymous User'}</p>
                        <p style={{ margin: 0, fontSize: '11px', color: '#888' }}>Applied {new Date(req.createdAt).toLocaleDateString()}</p>
                        <span style={{ 
                          fontSize: '10px', 
                          fontWeight: 'bold', 
                          color: req.status === 'pending' ? '#D4830A' : req.status === 'approved' ? '#3A5A40' : '#c0392b',
                          textTransform: 'uppercase'
                        }}>
                          {req.status}
                        </span>
                      </div>
                      <button 
                        onClick={() => setSelectedAdoptionRequest(req)}
                        style={{
                          backgroundColor: 'white',
                          border: '1px solid #3A5A40',
                          color: '#3A5A40',
                          borderRadius: '100px',
                          padding: '6px 14px',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer'
                        }}
                      >
                        View Details
                      </button>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {selectedAdoptionRequest && (
        <div className="modal-overlay" style={{ zIndex: 1200, position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setSelectedAdoptionRequest(null)}>
          <div className="modal-content" style={{ maxWidth: '450px', width: '90%', maxHeight: '90vh', overflowY: 'auto', padding: '28px', backgroundColor: 'white', borderRadius: '20px', scrollbarWidth: 'none' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, color: '#3A5A40', fontWeight: 800 }}>Adoption Application</h3>
              <button onClick={() => setSelectedAdoptionRequest(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} color="#888" /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center', padding: '12px', backgroundColor: '#F5F2EC', borderRadius: '12px' }}>
                 <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#3A5A40', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
                   {selectedAdoptionRequest.user?.name?.charAt(0) || 'U'}
                 </div>
                 <div>
                   <p style={{ margin: 0, fontWeight: 700, color: '#3A5A40' }}>{selectedAdoptionRequest.user?.name}</p>
                   <p style={{ margin: 0, fontSize: '12px', color: '#888' }}>{selectedAdoptionRequest.user?.email}</p>
                 </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ backgroundColor: '#F9F8F6', padding: '12px', borderRadius: '12px', border: '1px solid rgba(58,90,64,0.05)' }}>
                  <label style={{ fontSize: '10px', color: '#888', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Phone Number</label>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', fontWeight: 700, color: '#3A5A40' }}>{selectedAdoptionRequest.contactPhone || 'N/A'}</p>
                </div>
                <div style={{ backgroundColor: '#F9F8F6', padding: '12px', borderRadius: '12px', border: '1px solid rgba(58,90,64,0.05)' }}>
                  <label style={{ fontSize: '10px', color: '#888', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Pet Experience</label>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', fontWeight: 700, color: '#3A5A40', textTransform: 'capitalize' }}>{selectedAdoptionRequest.experience || 'Beginner'}</p>
                </div>
                <div style={{ backgroundColor: '#F9F8F6', padding: '12px', borderRadius: '12px', border: '1px solid rgba(58,90,64,0.05)' }}>
                  <label style={{ fontSize: '10px', color: '#888', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Home Type</label>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', fontWeight: 700, color: '#3A5A40', textTransform: 'capitalize' }}>{selectedAdoptionRequest.homeType || 'Apartment'}</p>
                </div>
                <div style={{ backgroundColor: '#F9F8F6', padding: '12px', borderRadius: '12px', border: '1px solid rgba(58,90,64,0.05)' }}>
                  <label style={{ fontSize: '10px', color: '#888', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Other Pets</label>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', fontWeight: 700, color: '#3A5A40' }}>{selectedAdoptionRequest.hasOtherPets ? 'Yes' : 'No'}</p>
                </div>
                <div style={{ backgroundColor: '#F9F8F6', padding: '12px', borderRadius: '12px', border: '1px solid rgba(58,90,64,0.05)' }}>
                  <label style={{ fontSize: '10px', color: '#888', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Has Garden</label>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', fontWeight: 700, color: '#3A5A40' }}>{selectedAdoptionRequest.hasGarden ? 'Yes' : 'No'}</p>
                </div>
                <div style={{ backgroundColor: '#F9F8F6', padding: '12px', borderRadius: '12px', border: '1px solid rgba(58,90,64,0.05)' }}>
                  <label style={{ fontSize: '10px', color: '#888', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Submitted</label>
                  <p style={{ margin: '4px 0 0', fontSize: '13px', fontWeight: 700, color: '#3A5A40' }}>{new Date(selectedAdoptionRequest.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {selectedAdoptionRequest.reason && (
                <div style={{ padding: '16px', backgroundColor: '#F9F8F6', borderRadius: '12px', border: '1px solid rgba(58,90,64,0.05)' }}>
                  <label style={{ fontSize: '10px', color: '#888', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Other Pets Details</label>
                  <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#3A5A40', lineHeight: '1.6' }}>{selectedAdoptionRequest.reason}</p>
                </div>
              )}

              <div style={{ padding: '16px', backgroundColor: '#F9F8F6', borderRadius: '12px', borderLeft: '4px solid #3A5A40' }}>
                <label style={{ fontSize: '10px', color: '#888', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Personal Message</label>
                <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#3A5A40', fontStyle: 'italic', lineHeight: '1.6' }}>"{selectedAdoptionRequest.message || 'No message provided.'}"</p>
              </div>

              {selectedAdoptionRequest.status === 'pending' && (
                <div style={{ marginTop: '8px' }}>
                  <label style={{ fontSize: '11px', color: '#888', fontWeight: 700, display: 'block', marginBottom: '6px' }}>Notes / Rejection Reason</label>
                  <textarea 
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Provide a reason (required for rejection)..."
                    rows={2}
                    style={{
                      width: '100%',
                      padding: '10px',
                      borderRadius: '8px',
                      border: '1px solid #DAD7CD',
                      fontSize: '12px',
                      resize: 'none',
                      fontFamily: 'Inter, sans-serif'
                    }}
                  />
                </div>
              )}
            </div>

            {selectedAdoptionRequest.status === 'pending' ? (
              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  onClick={() => handleAdoptionAction(selectedAdoptionRequest._id, 'reject', rejectionReason)}
                  disabled={adoptionLoading}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: 'transparent',
                    border: '1.5px solid #c0392b',
                    color: '#c0392b',
                    borderRadius: '100px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  Reject
                </button>
                <button 
                  onClick={() => handleAdoptionAction(selectedAdoptionRequest._id, 'approve')}
                  disabled={adoptionLoading}
                  style={{
                    flex: 1,
                    padding: '12px',
                    backgroundColor: '#3A5A40',
                    border: 'none',
                    color: 'white',
                    borderRadius: '100px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontSize: '13px',
                    boxShadow: '0 4px 12px rgba(58, 90, 64, 0.2)',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
                  onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  {adoptionLoading ? 'Processing...' : 'Approve Application'}
                </button>
              </div>
            ) : (
              <div style={{ 
                padding: '14px', 
                backgroundColor: selectedAdoptionRequest.status === 'approved' ? 'rgba(58,90,64,0.1)' : 'rgba(192,57,43,0.1)', 
                borderRadius: '12px',
                textAlign: 'center',
                border: `1px solid ${selectedAdoptionRequest.status === 'approved' ? '#3A5A40' : '#c0392b'}`
              }}>
                <p style={{ 
                  margin: 0, 
                  fontWeight: 800, 
                  fontSize: '14px', 
                  color: selectedAdoptionRequest.status === 'approved' ? '#3A5A40' : '#c0392b',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}>
                  {selectedAdoptionRequest.status === 'approved' ? '✓ Application Approved' : '✗ Application Rejected'}
                </p>
                {selectedAdoptionRequest.rejectionReason && (
                  <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#666' }}>
                    Reason: {selectedAdoptionRequest.rejectionReason}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PetShopProfile;
