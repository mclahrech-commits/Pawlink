import React, { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useAppModal } from "../components/AppModalProvider";
import "@fontsource/inter";
import {
  Pencil,
  MapPin,
  Calendar,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Bookmark,
  PawPrint,
  ChevronRight,
  Plus,
  Clock,
  Scissors,
  Stethoscope,
  X,
  UserX,
  Send,
  Flag,
  ShieldAlert,
  AlertTriangle,
  Trash2,
  Ban,
} from "lucide-react";
import { useUser } from "../components/UserContext";
import { getImageUrl, getUserAvatar } from "../utils/getImageUrl";
import { responsiveGlobalStyles } from "../Styles/ResponsiveStyles";

const yearJoined = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).getFullYear();
};

// ── Helper: Format age from weeks ───────────────────────────────────────────
const formatAge = (weeks) => {
  if (!weeks || weeks < 0) return "Unknown";
  if (weeks < 4) return `${Math.round(weeks * 7)}d`;
  if (weeks < 52) return `${Math.round(weeks / 4.33)}mo`;
  const yrs = weeks / 52;
  return yrs % 1 === 0 ? `${yrs}yr` : `${yrs.toFixed(1)}yr`;
};

const statusStyle = (s) => {
  if (s === "Delivered") return { color: "#3A5A40", fontWeight: "bold" };
  if (s === "In Transit") return { color: "#D4830A", fontWeight: "bold" };
  if (s === "Processing") return { color: "#888", fontWeight: "bold" };
  return {};
};

const petBadgeStyle = (s) => {
  if (s === "Healthy") return { backgroundColor: "#D4EDDA", color: "#3A5A40" };
  if (s === "Vaccination Due")
    return { backgroundColor: "#FFF3CD", color: "#D4830A" };
  return { backgroundColor: "#EAE7E0", color: "#888" };
};

const formatAppointmentDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const formatAppointmentTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
const isUpcoming = (iso) => new Date(iso) > new Date();

const normalizeTelegramUsername = (value) => {
  const raw = String(value || "").trim();
  if (!raw) return "";

  const withoutUrl = raw
    .replace(/^https?:\/\/(www\.)?t\.me\//i, "")
    .replace(/^@/, "");

  return /^[a-zA-Z0-9_]{5,32}$/.test(withoutUrl) ? withoutUrl : "";
};

const buildTelegramLink = (username) =>
  username ? `https://t.me/${username}` : "";

const AppointmentIcon = ({ type }) => (
  <div
    style={{
      width: "36px",
      height: "36px",
      borderRadius: "10px",
      flexShrink: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: type === "Grooming" ? "#FFF3CD" : "#D4EDDA",
    }}
  >
    {type === "Grooming" ? (
      <Scissors size={16} color="#D4830A" />
    ) : (
      <Stethoscope size={16} color="#3A5A40" />
    )}
  </div>
);

// ── PetCard Component ───────────────────────────────────────────────────────
const PetCard = ({ pet, wishlisted, onWishlist }) => {
  const navigate = useNavigate();
  const isPending = pet.status === "Pending";
  const ageWeeks = pet.ageWeeks || (pet.age ? parseInt(pet.age) * 52 : 0);
  const traits = pet.traits || pet.tags || [];
  const petId = pet._id || pet.id;

  return (
    <div
      className="pet-card-hover"
      onClick={() => navigate(`/adopt/${petId}`)}
      style={{
        backgroundColor: "white",
        borderRadius: "20px",
        overflow: "hidden",
        boxShadow: "0 2px 16px rgba(58,90,64,0.09)",
        cursor: "pointer",
        transition: "transform 0.2s, box-shadow 0.2s",
        border: "1px solid #E0DDD6",
        fontFamily: "Inter, sans-serif",
      }}
    >
      <div
        style={{ position: "relative", height: "220px", overflow: "hidden" }}
      >
        <img
          src={getImageUrl(pet) || "/default-avatar.jpg"}
          alt={pet.name}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, rgba(30,45,30,0.75) 0%, transparent 55%)",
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
            width: "34px",
            height: "34px",
            borderRadius: "50%",
            backgroundColor: "rgba(255,255,255,0.9)",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            zIndex: 2,
          }}
        >
          <Heart
            size={16}
            fill={wishlisted ? "#e74c3c" : "none"}
            color={wishlisted ? "#e74c3c" : "#888"}
          />
        </button>

        {isPending && (
          <span
            style={{
              position: "absolute",
              top: "12px",
              left: "12px",
              backgroundColor: "#D4830A",
              color: "white",
              fontSize: "10px",
              fontWeight: "700",
              padding: "3px 10px",
              borderRadius: "100px",
            }}
          >
            PENDING
          </span>
        )}

        <div
          style={{
            position: "absolute",
            bottom: "14px",
            left: "16px",
            right: "16px",
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: "1.3rem",
              fontWeight: "800",
              color: "white",
            }}
          >
            {pet.name}
          </h3>
          <p
            style={{
              margin: "4px 0 0",
              fontSize: "12px",
              color: "rgba(255,255,255,0.85)",
            }}
          >
            {formatAge(ageWeeks)} • {pet.breed}
          </p>
        </div>
      </div>

      <div style={{ padding: "14px 16px 16px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "10px",
          }}
        >
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "12px",
              color: "#888",
            }}
          >
            <MapPin size={12} /> {pet.location || "Unknown"}
          </span>
          <span
            style={{
              fontSize: "11px",
              fontWeight: "700",
              padding: "2px 10px",
              borderRadius: "100px",
              backgroundColor:
                pet.gender === "Male"
                  ? "rgba(37,99,235,0.08)"
                  : "rgba(219,39,119,0.08)",
              color: pet.gender === "Male" ? "#2563EB" : "#db2777",
            }}
          >
            {pet.gender || "Unknown"}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "5px",
            marginBottom: "14px",
          }}
        >
          {traits.slice(0, 3).map((t, idx) => (
            <span
              key={`${t}-${idx}`}
              style={{
                padding: "4px 10px",
                borderRadius: "100px",
                backgroundColor: "rgba(88,129,87,0.1)",
                color: "#3A5A40",
                fontSize: "10px",
                fontWeight: "600",
                border: "1px solid rgba(88,129,87,0.2)",
              }}
            >
              {t}
            </span>
          ))}
          {traits.length > 3 && (
            <span
              style={{
                padding: "4px 10px",
                borderRadius: "100px",
                backgroundColor: "#F5F2EC",
                color: "#888",
                fontSize: "10px",
                fontWeight: "600",
              }}
            >
              +{traits.length - 3}
            </span>
          )}
        </div>

        <button
          disabled={isPending}
          style={{
            width: "100%",
            backgroundColor: isPending ? "#EAE7E0" : "#3A5A40",
            color: isPending ? "#888" : "white",
            border: "none",
            borderRadius: "12px",
            padding: "11px",
            fontSize: "13px",
            fontWeight: "700",
            cursor: isPending ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "6px",
            fontFamily: "Inter, sans-serif",
            opacity: isPending ? 0.7 : 1,
          }}
        >
          {isPending ? "Adoption Pending" : "Adopt Me"}
          {!isPending && <ChevronRight size={14} />}
        </button>
      </div>
    </div>
  );
};

// ── Admin / Report Modal ────────────────────────────────────────────────────
const AdminModal = ({
  modal,
  targetName,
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
    ban: "🚫 Ban User",
    warn: "⚠️ Send Warning",
    delete: "🗑️ Delete Account",
    report: "🚩 Report User",
  };
  const descs = {
    ban: `This will prevent ${targetName} from accessing the platform.`,
    warn: `A warning message will be sent to ${targetName}.`,
    delete: `This permanently deletes ${targetName}'s account. Cannot be undone.`,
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
      className="modal-overlay"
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
        className="modal-content"
        style={{
          backgroundColor: "white",
          borderRadius: "20px",
          padding: "28px",
          width: "100%",
          maxWidth: "420px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          fontFamily: "Inter, sans-serif",
          boxSizing: "border-box",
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
                fontFamily: "Inter, sans-serif",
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

// ── Main Component ───────────────────────────────────────────────────────────
const UserProfile = () => {
  const { user: contextUser, updateUser } = useUser();
  const [profileUser, setProfileUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [pets, setPets] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [showAllOrders, setShowAllOrders] = useState(false);
  const [showAllAppointments, setShowAllAppointments] = useState(false);
  const [showAllWishlist, setShowAllWishlist] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adminModal, setAdminModal] = useState(null);
  const [adminReason, setAdminReason] = useState("");
  const [adminDone, setAdminDone] = useState(null);
  const [cancellingAppt, setCancellingAppt] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelLoading, setCancelLoading] = useState(false);
  const [adoptionRequests, setAdoptionRequests] = useState([]);
  const [selectedPetForAdoption, setSelectedPetForAdoption] = useState(null);
  const [selectedAdoptionRequest, setSelectedAdoptionRequest] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [adoptionLoading, setAdoptionLoading] = useState(false);
  const { showAlert } = useAppModal();

  const { id } = useParams();
  const navigate = useNavigate();

  const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isOwnProfile = !id || id === savedUser?._id || id === savedUser?.id;
  const isAdmin = savedUser?.role === "admin" || contextUser?.role === "admin";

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

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");

        if (!token && !id) {
          navigate("/login");
          return;
        }

        if (id) {
          // ── PUBLIC PROFILE VIEW ──
          const res = await fetch(`http://localhost:3000/api/users/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (res.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
            return;
          }

          const data = await res.json();
          if (data.success) setProfileUser(data.data);

          const petsRes = await fetch(
            `http://localhost:3000/api/animals?owner=${id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );

          if (petsRes.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
            return;
          }

          const petsData = await petsRes.json();
          if (petsData.success) setPets(petsData.data);

          const wishlistRes = await fetch(
            `http://localhost:3000/api/wishlist`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          const wishlistData = await wishlistRes.json();
          if (wishlistData.success) setWishlist(wishlistData.data);
        } else {
          // ── OWN PROFILE VIEW ──
          const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
          const userId = savedUser?._id || savedUser?.id;

          if (!userId) {
            navigate("/login");
            return;
          }

          setProfileUser(savedUser);

          const ordersRes = await fetch(
            "http://localhost:3000/api/orders/my-orders",
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );

          if (ordersRes.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
            return;
          }

          const ordersData = await ordersRes.json();
          if (ordersData.success) setOrders(ordersData.data);

          const wishlistRes = await fetch(
            `http://localhost:3000/api/wishlist`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          const wishlistData = await wishlistRes.json();
          if (wishlistData.success) setWishlist(wishlistData.data);

          const apptRes = await fetch(
            "http://localhost:3000/api/veterinarians/appointments/mine",
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          if (apptRes.status === 401) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            navigate("/login");
            return;
          }
          const apptData = await apptRes.json();
          if (apptData.success) {
            setAppointments(apptData.data.filter((a) => isUpcoming(a.date)));
          }

          const petsRes = await fetch(
            `http://localhost:3000/api/animals?owner=${userId}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          const petsData = await petsRes.json();
          if (petsData.success) setPets(petsData.data);

          // Fetch adoption requests for my pets
          const adoptionRes = await fetch(
            "http://localhost:3000/api/adoption-requests",
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          const adoptionData = await adoptionRes.json();
          if (adoptionData.success) setAdoptionRequests(adoptionData.data);
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [navigate, id]);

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

        if (res.ok) {
          await refreshWishlist();
        }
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

        if (res.ok) {
          await refreshWishlist();
        }
      }
    } catch (err) {
      console.error("Failed to toggle wishlist:", err);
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
          prev.filter((item) => {
            const id = getWishlistId(item);
            return id !== itemId;
          }),
        );
        if (type === "product") {
          const current = contextUser?.productWishlist || [];
          updateUser({
            productWishlist: current.filter((id) => id !== itemId),
          });
        }
      }
    } catch (err) {
      console.error("Failed to remove from wishlist:", err);
    }
  };

  const visibleOrders = showAllOrders ? orders : orders.slice(0, 2);
  const visibleAppointments = showAllAppointments
    ? appointments
    : appointments.slice(0, 2);
  const visibleWishlist = showAllWishlist ? wishlist : wishlist.slice(0, 4);

  const handleCancelAppointment = async () => {
    if (!cancellingAppt || !cancelReason.trim()) return;
    setCancelLoading(true);
    try {
      const token = localStorage.getItem("token");
      const vetId = cancellingAppt.vet?._id || cancellingAppt.vetId;
      const apptId = cancellingAppt._id || cancellingAppt.id;

      if (!vetId || !apptId) {
        showAlert("Error", "Missing information to cancel appointment");
        return;
      }

      const res = await fetch(
        `http://localhost:3000/api/veterinarians/${vetId}/appointments/${apptId}/cancel`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ reason: cancelReason.trim() }),
        },
      );
      const data = await res.json();
      if (data.success) {
        setAppointments((prev) => prev.filter((a) => a._id !== apptId));
        setCancellingAppt(null);
        setCancelReason("");
        showAlert("Success", "Appointment cancelled successfully");
      } else {
        showAlert("Error", data.message || "Failed to cancel appointment");
      }
    } catch (err) {
      console.error("Cancellation error:", err);
      showAlert("Error", "An error occurred while cancelling");
    } finally {
      setCancelLoading(false);
    }
  };

  const handleAdoptionAction = async (requestId, action, reason = "") => {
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
        // Refresh requests
        const adoptionRes = await fetch(
          "http://localhost:3000/api/adoption-requests",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const adoptionData = await adoptionRes.json();
        if (adoptionData.success) setAdoptionRequests(adoptionData.data);

        // Refresh pets list to update status
        const savedUser = JSON.parse(localStorage.getItem("user") || "{}");
        const userId = savedUser?._id || savedUser?.id;
        const petsRes = await fetch(
          `http://localhost:3000/api/animals?owner=${userId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const petsData = await petsRes.json();
        if (petsData.success) setPets(petsData.data);

        showAlert(
          `Request ${action === "approve" ? "approved" : "rejected"} successfully`,
          { title: "Success", variant: "success" },
        );
        setSelectedAdoptionRequest(null);
        if (action === "approve") setSelectedPetForAdoption(null);
      } else {
        showAlert(data.message || "Action failed", {
          title: "Error",
          variant: "error",
        });
      }
    } catch (err) {
      console.error("Adoption action error:", err);
      showAlert("An error occurred", { title: "Error", variant: "error" });
    } finally {
      setAdoptionLoading(false);
    }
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
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body?.message || "Failed to send warning");
        }
      } else if (action === "report") {
        const reportedUserId = user?._id || user?.id || targetId;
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
            targetType: "user",
            targetId: reportedUserId,
            targetName: user?.name || user?.email || "User",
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

  const user = profileUser;

  if (!user)
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#DAD7CD",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Inter, sans-serif",
        }}
      >
        <p style={{ color: "#3A5A40" }}>Loading...</p>
      </div>
    );

  const displayName = user.firstName
    ? `${user.firstName} ${user.lastName || ""}`.trim()
    : user.name || "Unknown";
  const telegramUsername = normalizeTelegramUsername(user?.telegram);
  const telegramLink = buildTelegramLink(telegramUsername);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#DAD7CD",
        fontFamily: "Inter, sans-serif",
        paddingBottom: "40px",
      }}
    >
      {/* ── STYLES ── */}
      <style>{`
        @keyframes shimmer { 
          0% { background-position: -400px 0; } 
          100% { background-position: 400px 0; } 
        }
        .skeleton { 
          background: linear-gradient(90deg, #e0ddd6 25%, #f0ede8 50%, #e0ddd6 75%); 
          background-size: 800px 100%; 
          animation: shimmer 1.5s infinite; 
          border-radius: 8px; 
        }
        @keyframes fadeUp { 
          from { opacity: 0; transform: translateY(24px); } 
          to { opacity: 1; transform: translateY(0); } 
        }
        .fade-in {
          animation: fadeUp 0.5s ease forwards;
        }
        .pet-card-hover:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 32px rgba(58,90,64,0.15);
        }
        .admin-action-user:hover { 
          opacity: 0.8; 
        }
        
        /* Responsive Grid Layouts */
        .profile-container {
          max-width: 1120px;
          margin: 0 auto;
          width: 100%;
          padding: 24px clamp(16px, 4vw, 48px);
          box-sizing: border-box;
        }
        
        .profile-header-card {
          display: flex;
          align-items: center;
          gap: 24px;
          background-color: #F5F2EC;
          border-radius: 16px;
          border: 1px solid #E0DDD6;
          padding: 24px;
          box-shadow: 0 8px 30px rgba(0,0,0,0.08);
          animation: fadeUp 0.5s ease forwards;
        }
        
        .main-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          align-items: start;
          margin-top: 24px;
          animation: fadeUp 0.5s ease forwards;
          animation-delay: 0.1s;
          opacity: 0;
        }
        
        .cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 20px;
        }
        
        .wishlist-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        
        .admin-toolbar {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
          background-color: #1a0a0a;
          border: 1px solid rgba(192,57,43,0.35);
          border-radius: 14px;
          padding: 12px 20px;
          margin-bottom: 16px;
          max-width: 1120px;
          margin-left: auto;
          margin-right: auto;
        }
        
        /* Tablet breakpoint */
        @media (max-width: 968px) {
          .main-grid {
            grid-template-columns: 1fr;
          }
          .profile-header-card {
            flex-direction: column;
            text-align: center;
          }
          .profile-avatar-container {
            margin: 0 auto;
          }
          .admin-toolbar {
            flex-direction: column;
            align-items: stretch;
          }
          .admin-toolbar > span {
            text-align: center;
          }
        }
        
        /* Mobile breakpoint */
        @media (max-width: 640px) {
          .cards-grid {
            grid-template-columns: 1fr;
          }
          .wishlist-grid {
            grid-template-columns: 1fr;
          }
          .profile-header-card {
            padding: 20px 16px;
          }
          .action-buttons {
            flex-direction: column;
            width: 100%;
          }
          .action-buttons button {
            width: 100%;
            justify-content: center;
          }
        }
        
        /* Touch devices */
        @media (hover: none) and (pointer: coarse) {
          .pet-card-hover:hover {
            transform: none;
          }
        }
        
        /* Reduced motion */
        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
        
        ${responsiveGlobalStyles}
      `}</style>

      {/* ── MODAL ── */}
      <AdminModal
        modal={adminModal}
        targetName={displayName}
        adminReason={adminReason}
        setAdminReason={setAdminReason}
        adminDone={adminDone}
        onConfirm={handleAdminConfirm}
        onClose={closeModal}
      />

      <div className="profile-container">
        {/* ── ADMIN TOOLBAR ── */}
        {isAdmin && !isOwnProfile && (
          <div className="admin-toolbar fade-in">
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
              ADMIN VIEW — {displayName}
            </span>
            <button
              className="admin-action-user"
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
                fontFamily: "Inter, sans-serif",
                backgroundColor: "rgba(212,131,10,0.2)",
                color: "#D4830A",
                transition: "opacity 0.15s",
              }}
            >
              <AlertTriangle size={12} /> Warn
            </button>
            <button
              className="admin-action-user"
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
                fontFamily: "Inter, sans-serif",
                backgroundColor: "rgba(192,57,43,0.2)",
                color: "#e74c3c",
                transition: "opacity 0.15s",
              }}
            >
              <Ban size={12} /> Ban
            </button>
            <button
              className="admin-action-user"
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
                fontFamily: "Inter, sans-serif",
                backgroundColor: "rgba(120,0,0,0.25)",
                color: "#c0392b",
                transition: "opacity 0.15s",
              }}
            >
              <Trash2 size={12} /> Delete Account
            </button>
          </div>
        )}

        {/* ── PROFILE CARD ── */}
        <div className="profile-header-card">
          <div
            className="profile-avatar-container"
            style={{
              position: "relative",
              width: "90px",
              height: "90px",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: "90px",
                height: "90px",
                borderRadius: "50%",
                backgroundColor: "#DAD7CD",
                border: "3px solid white",
                overflow: "hidden",
              }}
            >
              <img
                src={getUserAvatar(user)}
                alt="profile"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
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

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginBottom: "8px",
                flexWrap: "wrap",
              }}
            >
              <h2
                style={{
                  margin: 0,
                  color: "#3A5A40",
                  fontSize: "clamp(1.3rem, 4vw, 1.6rem)",
                }}
              >
                {displayName}
              </h2>
              <span
                style={{
                  backgroundColor: "#588157",
                  color: "#E8F0E9",
                  fontSize: "11px",
                  fontWeight: "bold",
                  padding: "3px 10px",
                  borderRadius: "20px",
                }}
              >
                {user.role?.toUpperCase() || "USER"}
              </span>
            </div>

            <p
              style={{
                margin: "0 0 12px",
                color: "#666",
                fontSize: "14px",
                lineHeight: "1.6",
                wordBreak: "break-word",
              }}
            >
              {user.bio || "No bio yet."}
            </p>

            <div
              style={{
                display: "flex",
                gap: "20px",
                color: "#888",
                fontSize: "13px",
                marginBottom: "16px",
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  whiteSpace: "nowrap",
                }}
              >
                <Calendar size={14} /> Member since{" "}
                {yearJoined(user.createdAt || user.memberSince)}
              </span>
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  whiteSpace: "nowrap",
                }}
              >
                <MapPin size={14} /> {user.location || "Location"}
              </span>
              {isOwnProfile && (
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                    whiteSpace: "nowrap",
                  }}
                >
                  <Heart size={14} /> {wishlist.length} Saved Items
                </span>
              )}
            </div>

            {isOwnProfile ? (
              <div
                className="action-buttons"
                style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}
              >
                <button
                  onClick={() => navigate("/edit")}
                  style={{
                    backgroundColor: "#588157",
                    color: "white",
                    border: "none",
                    borderRadius: "20px",
                    padding: "10px 20px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "bold",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <Pencil size={14} /> Edit Profile
                </button>
                <button
                  onClick={() => navigate("/reset-password")}
                  style={{
                    backgroundColor: "#D4830A",
                    color: "white",
                    border: "none",
                    borderRadius: "20px",
                    padding: "10px 20px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "bold",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <ShieldCheck size={14} /> Reset Password
                </button>
              </div>
            ) : (
              <div
                className="action-buttons"
                style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}
              >
                <button
                  onClick={() => {
                    if (!telegramLink) {
                      showAlert(
                        "This user does not have a valid Telegram username.",
                        { title: "Telegram", variant: "warning" },
                      );
                      return;
                    }
                    window.open(telegramLink, "_blank", "noopener,noreferrer");
                  }}
                  style={{
                    backgroundColor: telegramLink ? "#598158" : "#8fa890",
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    padding: "10px 20px",
                    cursor: telegramLink ? "pointer" : "not-allowed",
                    fontSize: "13px",
                    fontWeight: "bold",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                  title={
                    telegramLink
                      ? `Open @${telegramUsername} on Telegram`
                      : "No valid Telegram username"
                  }
                >
                  <Send size={13} /> Message
                </button>
                <button
                  style={{
                    backgroundColor: "transparent",
                    color: "#888",
                    border: "1px solid #ddd",
                    borderRadius: "20px",
                    padding: "10px 20px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "bold",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <UserX size={14} /> Block
                </button>
                <button
                  onClick={() => setAdminModal("report")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                    padding: "10px 20px",
                    borderRadius: "20px",
                    border: "1.5px solid rgba(192,57,43,0.25)",
                    backgroundColor: "rgba(192,57,43,0.05)",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: "700",
                    color: "#c0392b",
                  }}
                >
                  <Flag size={13} /> Report
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── PUBLIC VIEW: AVAILABLE PETS ── */}
        {!isOwnProfile && (
          <div style={{ marginTop: "24px" }}>
            <div
              style={{
                backgroundColor: "#F5F2EC",
                borderRadius: "16px",
                border: "1px solid #E0DDD6",
                padding: "24px",
                animation: "fadeUp 0.5s ease forwards",
                animationDelay: "0.1s",
                opacity: 0,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                  flexWrap: "wrap",
                  gap: "10px",
                }}
              >
                <h3
                  style={{
                    margin: 0,
                    color: "#3A5A40",
                    fontSize: "1.2rem",
                    fontWeight: "700",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <PawPrint size={20} />
                  Available Pets
                  {pets.length > 0 && (
                    <span
                      style={{
                        fontSize: "14px",
                        color: "#888",
                        fontWeight: "500",
                      }}
                    >
                      ({pets.length})
                    </span>
                  )}
                </h3>
              </div>

              {loading ? (
                <div className="cards-grid">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      style={{
                        backgroundColor: "white",
                        borderRadius: "20px",
                        overflow: "hidden",
                        height: "300px",
                      }}
                    >
                      <div
                        className="skeleton"
                        style={{ height: "220px", borderRadius: 0 }}
                      />
                      <div style={{ padding: "16px" }}>
                        <div
                          className="skeleton"
                          style={{
                            width: "60%",
                            height: "16px",
                            marginBottom: "8px",
                          }}
                        />
                        <div
                          className="skeleton"
                          style={{ width: "40%", height: "12px" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : pets.length === 0 ? (
                <div
                  style={{
                    textAlign: "center",
                    padding: "40px 0",
                    color: "#888",
                  }}
                >
                  <PawPrint
                    size={48}
                    style={{ marginBottom: "12px", opacity: 0.3 }}
                  />
                  <p style={{ margin: 0, fontSize: "15px", fontWeight: "600" }}>
                    No pets available from this user yet.
                  </p>
                </div>
              ) : (
                <div className="cards-grid">
                  {pets.map((pet) => (
                    <PetCard
                      key={pet._id || pet.id}
                      pet={pet}
                      wishlisted={wishlistSet.has(pet._id || pet.id)}
                      onWishlist={toggleWishlist}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── BOTTOM GRID (Own Profile Only) ── */}
        {isOwnProfile && (
          <div className="main-grid">
            {/* LEFT COLUMN */}
            <div
              style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            >
              {/* Pets Section */}
              <div
                style={{
                  backgroundColor: "#F5F2EC",
                  borderRadius: "16px",
                  border: "1px solid #E0DDD6",
                  padding: "20px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "16px",
                    flexWrap: "wrap",
                    gap: "10px",
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      color: "#3A5A40",
                      fontSize: "1rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <PawPrint size={16} /> My Furry Friends
                  </h3>
                  <Link to="/CreateAdoption">
                    <button
                      style={{
                        backgroundColor: "transparent",
                        border: "1px solid #3A5A40",
                        color: "#3A5A40",
                        borderRadius: "20px",
                        padding: "4px 12px",
                        cursor: "pointer",
                        fontSize: "12px",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <Plus size={12} /> Add Pet
                    </button>
                  </Link>
                </div>

                {loading ? (
                  [...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        gap: "12px",
                        padding: "10px 14px",
                        backgroundColor: "#EAE7E0",
                        borderRadius: "12px",
                        alignItems: "center",
                        marginBottom: "10px",
                      }}
                    >
                      <div
                        className="skeleton"
                        style={{
                          width: "44px",
                          height: "44px",
                          borderRadius: "50%",
                          flexShrink: 0,
                        }}
                      />
                      <div
                        style={{
                          flex: 1,
                          display: "flex",
                          flexDirection: "column",
                          gap: "6px",
                        }}
                      >
                        <div
                          className="skeleton"
                          style={{ width: "120px", height: "13px" }}
                        />
                        <div
                          className="skeleton"
                          style={{ width: "80px", height: "11px" }}
                        />
                      </div>
                      <div
                        className="skeleton"
                        style={{
                          width: "60px",
                          height: "20px",
                          borderRadius: "20px",
                        }}
                      />
                    </div>
                  ))
                ) : pets.length === 0 ? (
                  <p
                    style={{
                      color: "#888",
                      fontSize: "13px",
                      textAlign: "center",
                      margin: "20px 0",
                    }}
                  >
                    No pets added yet.
                  </p>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {pets.map((pet) => (
                      <div
                        key={pet.id || pet._id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          backgroundColor: "#EAE7E0",
                          borderRadius: "12px",
                          padding: "10px 14px",
                        }}
                      >
                        <img
                          src={getImageUrl(pet) || "/default-avatar.jpg"}
                          alt={pet.name}
                          style={{
                            width: "44px",
                            height: "44px",
                            borderRadius: "50%",
                            objectFit: "cover",
                            flexShrink: 0,
                            border: "2px solid white",
                          }}
                        />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p
                            style={{
                              margin: 0,
                              fontWeight: "600",
                              fontSize: "13px",
                              color: "#3A5A40",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {pet.name}
                          </p>
                          <p
                            style={{
                              margin: 0,
                              fontSize: "11px",
                              color: "#888",
                            }}
                          >
                            {pet.breed} • {pet.age}
                          </p>
                        </div>
                        {isOwnProfile && (
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                              marginRight: "8px",
                            }}
                          >
                            {adoptionRequests.filter(
                              (r) =>
                                (r.pet?._id || r.pet) === (pet._id || pet.id) &&
                                r.status === "pending",
                            ).length > 0 && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedPetForAdoption(pet);
                                }}
                                style={{
                                  backgroundColor: "#3A5A40",
                                  color: "white",
                                  border: "none",
                                  borderRadius: "20px",
                                  padding: "4px 10px",
                                  fontSize: "10px",
                                  fontWeight: "bold",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "4px",
                                }}
                              >
                                <Heart size={10} fill="white" />
                                {
                                  adoptionRequests.filter(
                                    (r) =>
                                      (r.pet?._id || r.pet) ===
                                        (pet._id || pet.id) &&
                                      r.status === "pending",
                                  ).length
                                }{" "}
                                Requests
                              </button>
                            )}
                          </div>
                        )}
                        <span
                          style={{
                            fontSize: "10px",
                            fontWeight: "bold",
                            padding: "3px 8px",
                            borderRadius: "20px",
                            flexShrink: 0,
                            ...petBadgeStyle(pet.status),
                          }}
                        >
                          {pet.status?.toUpperCase() || "UNKNOWN"}
                        </span>
                        <ChevronRight
                          size={14}
                          color="#888"
                          style={{ flexShrink: 0 }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Appointments Section */}
              <div
                style={{
                  backgroundColor: "#F5F2EC",
                  borderRadius: "16px",
                  border: "1px solid #E0DDD6",
                  padding: "20px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "16px",
                    flexWrap: "wrap",
                    gap: "10px",
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      color: "#3A5A40",
                      fontSize: "1rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <Calendar size={16} /> Upcoming Appointments
                  </h3>
                  <Link to="/vets">
                    <button
                      style={{
                        backgroundColor: "transparent",
                        border: "1px solid #3A5A40",
                        color: "#3A5A40",
                        borderRadius: "20px",
                        padding: "4px 12px",
                        cursor: "pointer",
                        fontSize: "12px",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <Plus size={12} /> Book
                    </button>
                  </Link>
                </div>

                {appointments.length === 0 ? (
                  <p
                    style={{
                      color: "#888",
                      fontSize: "13px",
                      textAlign: "center",
                      margin: "20px 0",
                    }}
                  >
                    No upcoming appointments.
                  </p>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {visibleAppointments.map((appt, index) => (
                      <div
                        key={
                          appt._id ||
                          appt.id ||
                          `${appt.date || "no-date"}-${appt.type || "no-type"}-${index}`
                        }
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          backgroundColor: "#EAE7E0",
                          borderRadius: "12px",
                          padding: "10px 14px",
                        }}
                      >
                        <AppointmentIcon type={appt.type} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p
                            style={{
                              margin: 0,
                              fontWeight: "600",
                              fontSize: "13px",
                              color: "#3A5A40",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {appt.type} — {appt.animal?.name || "General"}
                          </p>
                          <p
                            style={{
                              margin: 0,
                              fontSize: "11px",
                              color: "#888",
                            }}
                          >
                            {appt.vet?.name || "Unknown Vet"}
                          </p>
                        </div>
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <p
                            style={{
                              margin: 0,
                              fontSize: "12px",
                              fontWeight: "600",
                              color: "#3A5A40",
                            }}
                          >
                            {formatAppointmentDate(appt.date)}
                          </p>
                          <p
                            style={{
                              margin: 0,
                              fontSize: "11px",
                              color: "#888",
                              display: "flex",
                              alignItems: "center",
                              gap: "3px",
                              justifyContent: "flex-end",
                            }}
                          >
                            <Clock size={10} />{" "}
                            {formatAppointmentTime(appt.date)}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setCancellingAppt(appt);
                            setCancelReason("");
                          }}
                          style={{
                            background: "none",
                            border: "none",
                            padding: "6px",
                            cursor: "pointer",
                            color: "#c0392b",
                            borderRadius: "8px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "background-color 0.2s",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.backgroundColor =
                              "rgba(192,57,43,0.1)")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.backgroundColor =
                              "transparent")
                          }
                          title="Cancel Appointment"
                        >
                          <Trash2 size={16} />
                        </button>
                        <ChevronRight
                          size={14}
                          color="#888"
                          style={{ flexShrink: 0 }}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {appointments.length > 2 && (
                  <p
                    onClick={() => setShowAllAppointments((p) => !p)}
                    style={{
                      textAlign: "center",
                      color: "#3A5A40",
                      fontSize: "13px",
                      cursor: "pointer",
                      margin: "12px 0 0",
                      padding: "8px",
                      borderRadius: "8px",
                      transition: "background-color 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        "rgba(58,90,64,0.05)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "transparent")
                    }
                  >
                    {showAllAppointments
                      ? "Show Less ↑"
                      : `View All (${appointments.length}) ↓`}
                  </p>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div
              style={{ display: "flex", flexDirection: "column", gap: "24px" }}
            >
              {/* Orders Section */}
              <div
                style={{
                  backgroundColor: "#F5F2EC",
                  borderRadius: "16px",
                  border: "1px solid #E0DDD6",
                  padding: "20px",
                }}
              >
                <h3
                  style={{
                    margin: "0 0 16px",
                    color: "#3A5A40",
                    fontSize: "1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  <ShoppingBag size={16} /> Recent Orders
                </h3>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {visibleOrders.map((order) => (
                    <div
                      key={order._id || order.id}
                      onClick={() =>
                        navigate(`/orders/${order._id || order.id}`)
                      }
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        backgroundColor: "#EAE7E0",
                        borderRadius: "12px",
                        padding: "10px 14px",
                        cursor: "pointer",
                        transition: "background-color 0.2s",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.backgroundColor = "#E0DDD6")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.backgroundColor = "#EAE7E0")
                      }
                    >
                      <img
                        src={
                          getImageUrl(order.products[0]?.product) ||
                          "/dogfood.jpg"
                        }
                        alt="order"
                        style={{
                          width: "40px",
                          height: "40px",
                          borderRadius: "8px",
                          objectFit: "cover",
                          flexShrink: 0,
                        }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p
                          style={{
                            margin: 0,
                            fontWeight: "600",
                            fontSize: "13px",
                            color: "#3A5A40",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {order.products[0]?.product?.name ||
                            `Order #${order._id?.slice(-6) || "N/A"}`}
                        </p>
                        <p
                          style={{ margin: 0, fontSize: "11px", color: "#888" }}
                        >
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-GB",
                            { day: "numeric", month: "short" },
                          )}
                        </p>
                      </div>
                      <span
                        style={{
                          fontSize: "11px",
                          flexShrink: 0,
                          ...statusStyle(order.status),
                        }}
                      >
                        {order.status}
                      </span>
                      <span
                        style={{
                          fontSize: "13px",
                          fontWeight: "bold",
                          color: "#3A5A40",
                          marginLeft: "8px",
                          flexShrink: 0,
                        }}
                      >
                        {order.totalPrice} DA
                      </span>
                      <ChevronRight
                        size={14}
                        color="#888"
                        style={{ flexShrink: 0 }}
                      />
                    </div>
                  ))}
                </div>

                {orders.length > 2 && (
                  <p
                    onClick={() => setShowAllOrders((p) => !p)}
                    style={{
                      textAlign: "center",
                      color: "#3A5A40",
                      fontSize: "13px",
                      cursor: "pointer",
                      margin: "12px 0 0",
                      padding: "8px",
                      borderRadius: "8px",
                      transition: "background-color 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        "rgba(58,90,64,0.05)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "transparent")
                    }
                  >
                    {showAllOrders
                      ? "Show Less ↑"
                      : `View All Orders (${orders.length}) ↓`}
                  </p>
                )}
              </div>

              {/* Wishlist Section */}
              <div
                style={{
                  backgroundColor: "#F5F2EC",
                  borderRadius: "16px",
                  border: "1px solid #E0DDD6",
                  padding: "20px",
                }}
              >
                <h3
                  style={{
                    margin: "0 0 16px",
                    color: "#3A5A40",
                    fontSize: "1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  <Bookmark size={16} /> My Wishlist
                </h3>

                {wishlist.length === 0 ? (
                  <p
                    style={{
                      color: "#888",
                      fontSize: "13px",
                      textAlign: "center",
                      margin: "20px 0",
                    }}
                  >
                    Your wishlist is empty.
                  </p>
                ) : (
                  <>
                    <div className="wishlist-grid">
                      {visibleWishlist.map((item) => (
                        <div
                          key={item._id || item.id}
                          style={{
                            position: "relative",
                            backgroundColor: "#EAE7E0",
                            borderRadius: "12px",
                            overflow: "hidden",
                            transition: "transform 0.2s",
                            cursor: "pointer",
                          }}
                          onClick={() => navigate(getWishlistLink(item))}
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFromWishlist(
                                getWishlistId(item),
                                item.type,
                              );
                            }}
                            style={{
                              position: "absolute",
                              top: "6px",
                              right: "6px",
                              width: "24px",
                              height: "24px",
                              borderRadius: "50%",
                              backgroundColor: "rgba(0,0,0,0.4)",
                              border: "none",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              zIndex: 1,
                              transition: "background-color 0.2s",
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                "rgba(192,57,43,0.8)")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.backgroundColor =
                                "rgba(0,0,0,0.4)")
                            }
                          >
                            <X size={12} color="white" />
                          </button>
                          <img
                            src={
                              getImageUrl(getWishlistItem(item)) ||
                              "/placeholder.jpg"
                            }
                            alt={getWishlistItem(item).name || "Wishlist item"}
                            style={{
                              width: "100%",
                              height: "100px",
                              objectFit: "cover",
                              display: "block",
                            }}
                          />
                          <div style={{ padding: "10px" }}>
                            <p
                              style={{
                                margin: "0 0 4px",
                                fontSize: "12px",
                                fontWeight: "600",
                                color: "#3A5A40",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {getWishlistItem(item).name}
                            </p>
                            <p
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                color: "#588157",
                                fontWeight: "bold",
                              }}
                            >
                              {item.type === "animal"
                                ? "Adopt"
                                : `${(getWishlistItem(item).price || 0).toLocaleString()} DA`}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {wishlist.length > 4 && (
                      <p
                        onClick={() => setShowAllWishlist((p) => !p)}
                        style={{
                          textAlign: "center",
                          color: "#3A5A40",
                          fontSize: "13px",
                          cursor: "pointer",
                          margin: "12px 0 0",
                          padding: "8px",
                          borderRadius: "8px",
                          transition: "background-color 0.2s",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.backgroundColor =
                            "rgba(58,90,64,0.05)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.backgroundColor =
                            "transparent")
                        }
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
          </div>
        )}
      </div>

      {/* ── Cancellation Modal ── */}
      {cancellingAppt && (
        <div
          className="modal-overlay"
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
          onClick={() => !cancelLoading && setCancellingAppt(null)}
        >
          <div
            className="modal-content"
            style={{
              backgroundColor: "white",
              borderRadius: "20px",
              padding: "28px",
              width: "100%",
              maxWidth: "420px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
              fontFamily: "Inter, sans-serif",
              boxSizing: "border-box",
            }}
            onClick={(e) => e.stopPropagation()}
          >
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
                  color: "#c0392b",
                }}
              >
                Cancel Appointment
              </h3>
              <button
                onClick={() => setCancellingAppt(null)}
                disabled={cancelLoading}
                style={{
                  background: "none",
                  border: "none",
                  cursor: cancelLoading ? "not-allowed" : "pointer",
                  padding: "4px",
                }}
              >
                <X size={18} color="#aaa" />
              </button>
            </div>

            <div
              style={{
                backgroundColor: "#F5F2EC",
                borderRadius: "12px",
                padding: "12px 16px",
                marginBottom: "20px",
                border: "1px solid #E0DDD6",
              }}
            >
              <p
                style={{
                  margin: "0 0 4px",
                  fontSize: "14px",
                  fontWeight: "700",
                  color: "#3A5A40",
                }}
              >
                {cancellingAppt.type} —{" "}
                {cancellingAppt.animal?.name || "General"}
              </p>
              <p
                style={{
                  margin: "0 0 8px",
                  fontSize: "12px",
                  fontWeight: "600",
                  color: "#588157",
                }}
              >
                with {cancellingAppt.vet?.name || "the Veterinarian"}
              </p>
              <p style={{ margin: 0, fontSize: "12px", color: "#6a7a6c" }}>
                {formatAppointmentDate(cancellingAppt.date)} at{" "}
                {formatAppointmentTime(cancellingAppt.date)}
              </p>
            </div>

            <label
              style={{
                display: "block",
                fontSize: "12px",
                fontWeight: "700",
                color: "#5a6a5c",
                marginBottom: "8px",
              }}
            >
              Reason for cancellation
            </label>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="Please tell us why you're cancelling..."
              rows={3}
              disabled={cancelLoading}
              style={{
                width: "100%",
                padding: "11px 14px",
                borderRadius: "12px",
                border: "1.5px solid #DAD7CD",
                fontSize: "13px",
                fontFamily: "Inter, sans-serif",
                resize: "none",
                outline: "none",
                boxSizing: "border-box",
                backgroundColor: cancelLoading ? "#f5f5f5" : "white",
              }}
            />

            <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
              <button
                onClick={() => setCancellingAppt(null)}
                disabled={cancelLoading}
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: "100px",
                  border: "1.5px solid #DAD7CD",
                  backgroundColor: "transparent",
                  cursor: cancelLoading ? "not-allowed" : "pointer",
                  fontSize: "13px",
                  fontWeight: "700",
                  color: "#888",
                }}
              >
                Back
              </button>
              <button
                onClick={handleCancelAppointment}
                disabled={!cancelReason.trim() || cancelLoading}
                style={{
                  flex: 1,
                  padding: "11px",
                  borderRadius: "100px",
                  border: "none",
                  cursor:
                    !cancelReason.trim() || cancelLoading
                      ? "not-allowed"
                      : "pointer",
                  fontSize: "13px",
                  fontWeight: "700",
                  color: "white",
                  backgroundColor: "#c0392b",
                  opacity: !cancelReason.trim() || cancelLoading ? 0.5 : 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "6px",
                }}
              >
                {cancelLoading ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Adoption Request Management Modals ── */}
      {selectedPetForAdoption && (
        <div
          className="modal-overlay"
          style={{
            zIndex: 1100,
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={() => setSelectedPetForAdoption(null)}
        >
          <div
            className="modal-content"
            style={{
              maxWidth: "500px",
              width: "90%",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "24px",
              backgroundColor: "white",
              borderRadius: "20px",
              scrollbarWidth: "none",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <h3 style={{ margin: 0, color: "#3A5A40", fontWeight: 800 }}>
                Requests for {selectedPetForAdoption.name}
              </h3>
              <button
                onClick={() => setSelectedPetForAdoption(null)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                <X size={20} color="#888" />
              </button>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "12px",
                maxHeight: "60vh",
                overflowY: "auto",
                paddingRight: "4px",
              }}
            >
              {adoptionRequests.filter(
                (r) =>
                  (r.pet?._id || r.pet) ===
                  (selectedPetForAdoption._id || selectedPetForAdoption.id),
              ).length === 0 ? (
                <p
                  style={{
                    textAlign: "center",
                    color: "#888",
                    padding: "20px",
                  }}
                >
                  No requests for this pet yet.
                </p>
              ) : (
                adoptionRequests
                  .filter(
                    (r) =>
                      (r.pet?._id || r.pet) ===
                      (selectedPetForAdoption._id || selectedPetForAdoption.id),
                  )
                  .map((req) => (
                    <div
                      key={req._id}
                      style={{
                        padding: "12px 16px",
                        backgroundColor: "#F5F2EC",
                        borderRadius: "12px",
                        border: "1px solid #E0DDD6",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <div>
                        <p
                          style={{
                            margin: 0,
                            fontWeight: 700,
                            fontSize: "14px",
                            color: "#3A5A40",
                          }}
                        >
                          {req.user?.name || "Anonymous User"}
                        </p>
                        <p
                          style={{ margin: 0, fontSize: "11px", color: "#888" }}
                        >
                          Applied {new Date(req.createdAt).toLocaleDateString()}
                        </p>
                        <span
                          style={{
                            fontSize: "10px",
                            fontWeight: "bold",
                            color:
                              req.status === "pending"
                                ? "#D4830A"
                                : req.status === "approved"
                                  ? "#3A5A40"
                                  : "#c0392b",
                            textTransform: "uppercase",
                          }}
                        >
                          {req.status}
                        </span>
                      </div>
                      <button
                        onClick={() => setSelectedAdoptionRequest(req)}
                        style={{
                          backgroundColor: "white",
                          border: "1px solid #3A5A40",
                          color: "#3A5A40",
                          borderRadius: "100px",
                          padding: "6px 14px",
                          fontSize: "11px",
                          fontWeight: 700,
                          cursor: "pointer",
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
        <div
          className="modal-overlay"
          style={{
            zIndex: 1200,
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={() => setSelectedAdoptionRequest(null)}
        >
          <div
            className="modal-content"
            style={{
              maxWidth: "450px",
              width: "90%",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "28px",
              backgroundColor: "white",
              borderRadius: "20px",
              scrollbarWidth: "none",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "20px",
              }}
            >
              <h3 style={{ margin: 0, color: "#3A5A40", fontWeight: 800 }}>
                Adoption Application
              </h3>
              <button
                onClick={() => setSelectedAdoptionRequest(null)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                <X size={20} color="#888" />
              </button>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                marginBottom: "24px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  alignItems: "center",
                  padding: "12px",
                  backgroundColor: "#F5F2EC",
                  borderRadius: "12px",
                }}
              >
                <div
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    backgroundColor: "#3A5A40",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "white",
                    fontWeight: "bold",
                  }}
                >
                  {selectedAdoptionRequest.user?.name?.charAt(0) || "U"}
                </div>
                <div>
                  <p style={{ margin: 0, fontWeight: 700, color: "#3A5A40" }}>
                    {selectedAdoptionRequest.user?.name}
                  </p>
                  <p style={{ margin: 0, fontSize: "12px", color: "#888" }}>
                    {selectedAdoptionRequest.user?.email}
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "16px",
                }}
              >
                <div
                  style={{
                    backgroundColor: "#F9F8F6",
                    padding: "12px",
                    borderRadius: "12px",
                    border: "1px solid rgba(58,90,64,0.05)",
                  }}
                >
                  <label
                    style={{
                      fontSize: "10px",
                      color: "#888",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    Phone Number
                  </label>
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#3A5A40",
                    }}
                  >
                    {selectedAdoptionRequest.contactPhone || "N/A"}
                  </p>
                </div>
                <div
                  style={{
                    backgroundColor: "#F9F8F6",
                    padding: "12px",
                    borderRadius: "12px",
                    border: "1px solid rgba(58,90,64,0.05)",
                  }}
                >
                  <label
                    style={{
                      fontSize: "10px",
                      color: "#888",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    Pet Experience
                  </label>
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#3A5A40",
                      textTransform: "capitalize",
                    }}
                  >
                    {selectedAdoptionRequest.experience || "Beginner"}
                  </p>
                </div>
                <div
                  style={{
                    backgroundColor: "#F9F8F6",
                    padding: "12px",
                    borderRadius: "12px",
                    border: "1px solid rgba(58,90,64,0.05)",
                  }}
                >
                  <label
                    style={{
                      fontSize: "10px",
                      color: "#888",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    Home Type
                  </label>
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#3A5A40",
                      textTransform: "capitalize",
                    }}
                  >
                    {selectedAdoptionRequest.homeType || "Apartment"}
                  </p>
                </div>
                <div
                  style={{
                    backgroundColor: "#F9F8F6",
                    padding: "12px",
                    borderRadius: "12px",
                    border: "1px solid rgba(58,90,64,0.05)",
                  }}
                >
                  <label
                    style={{
                      fontSize: "10px",
                      color: "#888",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    Other Pets
                  </label>
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#3A5A40",
                    }}
                  >
                    {selectedAdoptionRequest.hasOtherPets ? "Yes" : "No"}
                  </p>
                </div>
                <div
                  style={{
                    backgroundColor: "#F9F8F6",
                    padding: "12px",
                    borderRadius: "12px",
                    border: "1px solid rgba(58,90,64,0.05)",
                  }}
                >
                  <label
                    style={{
                      fontSize: "10px",
                      color: "#888",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    Has Garden
                  </label>
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#3A5A40",
                    }}
                  >
                    {selectedAdoptionRequest.hasGarden ? "Yes" : "No"}
                  </p>
                </div>
                <div
                  style={{
                    backgroundColor: "#F9F8F6",
                    padding: "12px",
                    borderRadius: "12px",
                    border: "1px solid rgba(58,90,64,0.05)",
                  }}
                >
                  <label
                    style={{
                      fontSize: "10px",
                      color: "#888",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    Submitted
                  </label>
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "#3A5A40",
                    }}
                  >
                    {new Date(
                      selectedAdoptionRequest.createdAt,
                    ).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {selectedAdoptionRequest.reason && (
                <div
                  style={{
                    padding: "16px",
                    backgroundColor: "#F9F8F6",
                    borderRadius: "12px",
                    border: "1px solid rgba(58,90,64,0.05)",
                  }}
                >
                  <label
                    style={{
                      fontSize: "10px",
                      color: "#888",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    Other Pets Details
                  </label>
                  <p
                    style={{
                      margin: "6px 0 0",
                      fontSize: "13px",
                      color: "#3A5A40",
                      lineHeight: "1.6",
                    }}
                  >
                    {selectedAdoptionRequest.reason}
                  </p>
                </div>
              )}

              <div
                style={{
                  padding: "16px",
                  backgroundColor: "#F9F8F6",
                  borderRadius: "12px",
                  borderLeft: "4px solid #3A5A40",
                }}
              >
                <label
                  style={{
                    fontSize: "10px",
                    color: "#888",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  Personal Message
                </label>
                <p
                  style={{
                    margin: "6px 0 0",
                    fontSize: "13px",
                    color: "#3A5A40",
                    fontStyle: "italic",
                    lineHeight: "1.6",
                  }}
                >
                  "{selectedAdoptionRequest.message || "No message provided."}"
                </p>
              </div>

              {selectedAdoptionRequest.status === "pending" && (
                <div style={{ marginTop: "8px" }}>
                  <label
                    style={{
                      fontSize: "11px",
                      color: "#888",
                      fontWeight: 700,
                      display: "block",
                      marginBottom: "6px",
                    }}
                  >
                    Notes / Rejection Reason
                  </label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Provide a reason if you're rejecting this request..."
                    rows={2}
                    style={{
                      width: "100%",
                      padding: "10px",
                      borderRadius: "8px",
                      border: "1px solid #DAD7CD",
                      fontSize: "12px",
                      resize: "none",
                      fontFamily: "Inter, sans-serif",
                    }}
                  />
                </div>
              )}
            </div>

            {selectedAdoptionRequest.status === "pending" ? (
              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  onClick={() =>
                    handleAdoptionAction(
                      selectedAdoptionRequest._id,
                      "reject",
                      rejectionReason,
                    )
                  }
                  disabled={adoptionLoading}
                  style={{
                    flex: 1,
                    padding: "12px",
                    backgroundColor: "transparent",
                    border: "1.5px solid #c0392b",
                    color: "#c0392b",
                    borderRadius: "100px",
                    fontWeight: 700,
                    cursor: "pointer",
                    fontSize: "13px",
                  }}
                >
                  Reject
                </button>
                <button
                  onClick={() =>
                    handleAdoptionAction(selectedAdoptionRequest._id, "approve")
                  }
                  disabled={adoptionLoading}
                  style={{
                    flex: 1,
                    padding: "12px",
                    backgroundColor: "#3A5A40",
                    border: "none",
                    color: "white",
                    borderRadius: "100px",
                    fontWeight: 700,
                    cursor: "pointer",
                    fontSize: "13px",
                    boxShadow: "0 4px 12px rgba(58, 90, 64, 0.2)",
                    transition: "all 0.2s ease",
                  }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.transform = "translateY(-1px)")
                  }
                  onMouseOut={(e) =>
                    (e.currentTarget.style.transform = "translateY(0)")
                  }
                >
                  {adoptionLoading ? "Processing..." : "Approve Application"}
                </button>
              </div>
            ) : (
              <div
                style={{
                  padding: "14px",
                  backgroundColor:
                    selectedAdoptionRequest.status === "approved"
                      ? "rgba(58,90,64,0.1)"
                      : "rgba(192,57,43,0.1)",
                  borderRadius: "12px",
                  textAlign: "center",
                  border: `1px solid ${selectedAdoptionRequest.status === "approved" ? "#3A5A40" : "#c0392b"}`,
                }}
              >
                <p
                  style={{
                    margin: 0,
                    fontWeight: 800,
                    fontSize: "14px",
                    color:
                      selectedAdoptionRequest.status === "approved"
                        ? "#3A5A40"
                        : "#c0392b",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  {selectedAdoptionRequest.status === "approved"
                    ? "✓ Application Approved"
                    : "✗ Application Rejected"}
                </p>
                {selectedAdoptionRequest.rejectionReason && (
                  <p
                    style={{
                      margin: "4px 0 0",
                      fontSize: "12px",
                      color: "#666",
                    }}
                  >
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

export default UserProfile;
