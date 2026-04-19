import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "@fontsource/inter";
import {
  Bell,
  X,
  CheckCircle,
  Clock,
  XCircle,
  LogOut,
  User,
  Menu,
  Plus,
  AlertCircle,
  Heart,
} from "lucide-react";
import { useUser } from "../components/UserContext";
import { getImageUrl } from "../utils/getImageUrl";
import {
  getNotifications,
  deleteNotification,
  markAllNotificationsAsRead as markAllReadAPI,
} from "../utils/notificationAPI";

const timeAgo = (dateString) => {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now - date) / 1000);
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hrs ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return date.toLocaleDateString();
};

const notifIcon = (type) => {
  if (type === "accepted") return <CheckCircle size={16} color="#3A5A40" />;
  if (type === "denied") return <XCircle size={16} color="#c0392b" />;
  if (type === "pending") return <Clock size={16} color="#888" />;
  return <Bell size={16} color="#588157" />;
};

const isNotificationRead = (notif) =>
  Boolean(notif?.isRead ?? notif?.read ?? false);

const normalizeRole = (role) => {
  if (!role) return "user";
  const value = String(role).toLowerCase();
  if (value === "vet" || value === "veterinarian") return "veterinarian";
  if (value === "petshop" || value === "pet_shop") return "petshop";
  if (value === "admin") return "admin";
  return "user";
};

// fixed it to match the db
const profileRoute = (role) => {
  const normalizedRole = normalizeRole(role);
  if (normalizedRole === "veterinarian") return "/vet/profile";
  if (normalizedRole === "petshop") return "/petshop/profile";
  if (normalizedRole === "admin") return "/admin";
  return "/profile";
};

const getDisplayName = (user) => {
  if (!user) return "";
  return user.firstName
    ? `${user.firstName} ${user.lastName || ""}`.trim()
    : user.name || "";
};

const VerificationModal = ({ onClose }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="verification-modal" onClick={(e) => e.stopPropagation()}>
        <div className="verification-icon">
          <AlertCircle size={48} color="#D4830A" />
        </div>
        <h3>Account Not Verified</h3>
        <p>
          Your account is pending verification. You'll be able to use this
          feature once our team verifies your account. This usually takes 1-2
          business days.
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

const Navbar = () => {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const [showNotifs, setShowNotifs] = useState(false);
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const token = localStorage.getItem("token");
  const bellRef = useRef(null);
  const avatarRef = useRef(null);
  const mobileRef = useRef(null);

  useEffect(() => {
    if (!user || !token) return;

    let isMounted = true;

    getNotifications(token)
      .then((res) => {
        if (!isMounted) return;
        const next = (res.data || []).map((n) => ({
          ...n,
          read: isNotificationRead(n),
        }));
        setNotifications(next);
      })
      .catch((err) => {
        if (!isMounted) return;

        // Expired/invalid token is handled by auth flow; keep navbar stable.
        if (String(err?.message || "").includes("401")) {
          setNotifications([]);
          return;
        }

        console.error("Failed to load notifications:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [user, token]);
  useEffect(() => {
    const handler = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target))
        setShowNotifs(false);
      if (avatarRef.current && !avatarRef.current.contains(e.target))
        setShowAvatarMenu(false);
      if (mobileRef.current && !mobileRef.current.contains(e.target))
        setShowMobileMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Check user roles and verification status
  const isPetShop = user?.role === "petshop";
  const isVerified = user?.verificationStatus === "approved";

  const handleSellClick = () => {
    setShowAvatarMenu(false);
    setShowMobileMenu(false);
    if (!isVerified) {
      setShowVerificationModal(true);
    } else {
      navigate("/productUpload");
    }
  };

  // Handler for adoption listing - accessible to all logged-in users
  const handleAdoptionUpload = () => {
    setShowAvatarMenu(false);
    setShowMobileMenu(false);

    navigate("/CreateAdoption");
  };

  const unreadCount = notifications.filter(
    (n) => !isNotificationRead(n),
  ).length;
  const markAllRead = async () => {
    await markAllReadAPI(token);
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, isRead: true, read: true })),
    );
  };
  const removeNotif = async (id) => {
    await deleteNotification(token, id);
    setNotifications((prev) => prev.filter((n) => n._id !== id));
  };

  const handleLogout = () => {
    setShowAvatarMenu(false);
    setShowMobileMenu(false);
    logout();
    navigate("/");
  };

  const isLoggedIn = !!user;
  const getUserAvatar = () => {
    if (user?.image?.trim()) return getImageUrl(user.image);
    if (user?.role === "veterinarian") return "/vet-default.jpg";
    if (user?.role === "petshop") return "/petshop-default.jpg";
    return "/default-avatar.jpg";
  };
  return (
    <>
      <style>{`
        @keyframes dropDown {
          from { opacity: 0; transform: translateY(-40px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .nav-link {
          font-family: Inter, sans-serif;
          color: #DAD7CD;
          text-decoration: none;
          padding: 10px;
          transition: color 0.2s;
          white-space: nowrap;
        }
        .nav-link:hover { color: #2d4431; }
        .avatar-menu-item:hover { background-color: rgba(88,129,87,0.08) !important; }
        .avatar-menu-item.danger:hover { background-color: rgba(192,57,43,0.08) !important; }

        /* ── Notification panel: responsive width ── */
        .notif-panel {
          position: absolute;
          top: 36px;
          right: -10px;
          width: 320px;
          background-color: #F5F2EC;
          border-radius: 16px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 8px 30px rgba(0,0,0,0.15);
          z-index: 2000;
          overflow: hidden;
          font-family: Inter, sans-serif;
        }

        /* ── Mobile menu drawer ── */
        .mobile-menu {
          position: absolute;
          top: calc(100% + 8px);
          left: 50%;
          transform: translateX(-50%);
          width: calc(100vw - 32px);
          max-width: 400px;
          background-color: #3A5A40;
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.15);
          box-shadow: 0 8px 30px rgba(0,0,0,0.25);
          z-index: 1500;
          overflow: hidden;
          animation: slideDown 0.2s ease forwards;
          font-family: Inter, sans-serif;
        }

        .mobile-nav-link {
          display: block;
          color: #DAD7CD;
          text-decoration: none;
          padding: 14px 20px;
          font-size: 15px;
          font-weight: 600;
          font-family: Inter, sans-serif;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          transition: background-color 0.15s;
        }
        .mobile-nav-link:hover { background-color: rgba(255,255,255,0.08); }

        .mobile-menu-action {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 14px 20px;
          background: none;
          border: none;
          border-bottom: 1px solid rgba(255,255,255,0.08);
          font-size: 15px;
          font-weight: 600;
          font-family: Inter, sans-serif;
          cursor: pointer;
          text-align: left;
          transition: background-color 0.15s;
        }
        .mobile-menu-action:hover { background-color: rgba(255,255,255,0.08); }
        .mobile-menu-action:last-child { border-bottom: none; }

        /* ── Verification Modal ── */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(0,0,0,0.5);
          z-index: 3000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          box-sizing: border-box;
          animation: fadeIn 0.2s ease;
        }

        .verification-modal {
          background-color: #F5F2EC;
          border-radius: 24px;
          padding: 40px;
          max-width: 400px;
          width: 100%;
          text-align: center;
          box-shadow: 0 24px 60px rgba(0,0,0,0.2);
          animation: slideDown 0.3s ease;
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

        .btn-primary {
          padding: 12px 32px;
          border-radius: 100px;
          border: none;
          background-color: #3A5A40;
          color: white;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          transition: background-color 0.2s;
        }

        .btn-primary:hover {
          background-color: #2d4431;
        }

        /* ── Tablet: shrink nav pill ── */
        @media (max-width: 768px) {
          .nav-links-desktop { display: none !important; }
          .nav-pill {
            width: calc(100% - 32px) !important;
            max-width: 100% !important;
            top: 10px !important;
          }
        }

        /* ── Desktop: hide hamburger ── */
        @media (min-width: 769px) {
          .nav-hamburger { display: none !important; }
          .mobile-menu   { display: none !important; }
        }

        /* ── Small mobile: tighter padding ── */
        @media (max-width: 380px) {
          .nav-pill {
            padding: 0 12px !important;
          }
          .notif-panel {
            width: calc(100vw - 24px);
            right: -40px;
          }
          .verification-modal {
            padding: 32px 24px;
          }
        }
      `}</style>

      {showVerificationModal && (
        <VerificationModal onClose={() => setShowVerificationModal(false)} />
      )}

      {/* ── Nav pill wrapper (position:relative so mobile-menu can anchor to it) ── */}
      <div
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          className="nav-pill"
          style={{
            display: "flex",
            backgroundColor: "#3A5A40",
            width: "550px",
            maxWidth: "750px",
            height: "50px",
            borderRadius: "100px",
            alignSelf: "center",
            padding: "0 20px",
            margin: "10px auto",
            position: "sticky",
            top: "10px",
            opacity: "80%",
            zIndex: 1000,
            alignItems: "center",
            gap: "4px",
            animation: "dropDown 1s ease forwards",
            boxSizing: "border-box",
          }}
        >
          {/* Logo */}
          <img
            src="/logo.jpg"
            alt="logo"
            style={{
              height: "40px",
              width: "40px",
              margin: "5px",
              borderRadius: "50px",
              flexShrink: 0,
            }}
          />

          {/* Desktop nav links */}
          <div
            className="nav-links-desktop"
            style={{ display: "flex", alignItems: "center", gap: "0" }}
          >
            <Link
              to="/"
              className="nav-link"
              style={{ fontWeight: "bold", margin: "0 10px 0 0" }}
            >
              Pawlink
            </Link>
            <Link to="/pets" className="nav-link">
              Pets
            </Link>
            <Link to="/vets" className="nav-link">
              Vets
            </Link>
            <Link to="/shop" className="nav-link">
              Shop
            </Link>
            <Link to="/about" className="nav-link">
              About
            </Link>
          </div>

          {/* Mobile: brand name always visible */}
          <span
            className="nav-brand-mobile"
            style={{
              display: "none",
              color: "#DAD7CD",
              fontWeight: "bold",
              fontSize: "15px",
              fontFamily: "Inter, sans-serif",
            }}
          >
            Pawlink
          </span>

          {/* Right side */}
          <div
            style={{
              marginLeft: "auto",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            {isLoggedIn ? (
              <>
                {/* Bell */}
                <div ref={bellRef} style={{ position: "relative" }}>
                  <button
                    onClick={() => {
                      setShowNotifs((p) => !p);
                      setShowMobileMenu(false);
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#DAD7CD",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "4px",
                      position: "relative",
                    }}
                  >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                      <span
                        style={{
                          position: "absolute",
                          top: "-2px",
                          right: "-2px",
                          backgroundColor: "#D4830A",
                          color: "white",
                          borderRadius: "50%",
                          width: "14px",
                          height: "14px",
                          fontSize: "9px",
                          fontWeight: "bold",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: "Inter, sans-serif",
                        }}
                      >
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {showNotifs && (
                    <div className="notif-panel">
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "14px 16px",
                          borderBottom: "1px solid #E0DDD6",
                        }}
                      >
                        <span
                          style={{
                            fontWeight: "bold",
                            color: "#3A5A40",
                            fontSize: "14px",
                          }}
                        >
                          Notifications
                        </span>
                        {unreadCount > 0 && (
                          <button
                            onClick={markAllRead}
                            style={{
                              background: "none",
                              border: "none",
                              color: "#588157",
                              fontSize: "12px",
                              cursor: "pointer",
                              fontFamily: "Inter, sans-serif",
                            }}
                          >
                            Mark all as read
                          </button>
                        )}
                      </div>
                      <div
                        style={{
                          maxHeight: "300px",
                          overflowY: "auto",
                          scrollbarWidth: "none",
                        }}
                      >
                        {notifications.length === 0 ? (
                          <p
                            style={{
                              textAlign: "center",
                              color: "#888",
                              fontSize: "13px",
                              padding: "24px",
                            }}
                          >
                            No notifications yet.
                          </p>
                        ) : (
                          notifications.map((notif) => (
                            <div
                              key={notif._id}
                              style={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "10px",
                                padding: "12px 16px",
                                backgroundColor: isNotificationRead(notif)
                                  ? "transparent"
                                  : "#F3F8F4",
                                borderLeft: isNotificationRead(notif)
                                  ? "3px solid transparent"
                                  : "3px solid #A3B18A",
                                borderBottom: "1px solid #E0DDD6",
                              }}
                            >
                              <div style={{ marginTop: "2px", flexShrink: 0 }}>
                                {notifIcon(notif.type)}
                              </div>
                              <div style={{ flex: 1 }}>
                                <p
                                  style={{
                                    margin: 0,
                                    fontSize: "12px",
                                    color: "#3A5A40",
                                    lineHeight: "1.5",
                                    fontWeight: isNotificationRead(notif)
                                      ? "normal"
                                      : "600",
                                  }}
                                >
                                  {notif.message}
                                </p>
                                <p
                                  style={{
                                    margin: "4px 0 0",
                                    fontSize: "11px",
                                    color: "#888",
                                  }}
                                >
                                  {timeAgo(notif.createdAt)}
                                </p>
                              </div>
                              <button
                                onClick={() => removeNotif(notif._id)}
                                style={{
                                  background: "none",
                                  border: "none",
                                  cursor: "pointer",
                                  color: "#aaa",
                                  padding: 0,
                                  flexShrink: 0,
                                }}
                              >
                                <X size={12} />
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Avatar + dropdown (desktop only) */}
                <div
                  ref={avatarRef}
                  style={{ position: "relative" }}
                  className="nav-links-desktop"
                >
                  <img
                    src={getUserAvatar()}
                    alt={getDisplayName(user)}
                    onClick={() => setShowAvatarMenu((p) => !p)}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.opacity = "0.8")
                    }
                    onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      objectFit: "cover",
                      cursor: "pointer",
                      border: "2px solid #DAD7CD",
                      transition: "opacity 0.2s",
                      display: "block",
                    }}
                  />
                  {showAvatarMenu && (
                    <div
                      style={{
                        position: "absolute",
                        top: "44px",
                        right: 0,
                        width: "200px",
                        backgroundColor: "#F5F2EC",
                        borderRadius: "14px",
                        border: "1px solid #E0DDD6",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                        zIndex: 2000,
                        overflow: "hidden",
                        fontFamily: "Inter, sans-serif",
                        animation: "fadeIn 0.15s ease forwards",
                      }}
                    >
                      <button
                        className="avatar-menu-item"
                        onClick={() => {
                          setShowAvatarMenu(false);
                          navigate(profileRoute(user.role));
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          width: "100%",
                          padding: "12px 16px",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: "13px",
                          fontWeight: "600",
                          color: "#2d3a2e",
                          fontFamily: "Inter, sans-serif",
                          textAlign: "left",
                          transition: "background-color 0.15s",
                        }}
                      >
                        <User size={14} color="#588157" /> View Profile
                      </button>

                      {/* List Pet for Adoption - Accessible to all logged-in users */}
                      <button
                        className="avatar-menu-item"
                        onClick={handleAdoptionUpload}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          width: "100%",
                          padding: "12px 16px",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: "13px",
                          fontWeight: "600",
                          color: "#2d3a2e",
                          fontFamily: "Inter, sans-serif",
                          textAlign: "left",
                          transition: "background-color 0.15s",
                        }}
                      >
                        <Heart size={14} color="#588157" /> List for Adoption
                      </button>

                      {isPetShop && (
                        <button
                          className="avatar-menu-item"
                          onClick={handleSellClick}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                            width: "100%",
                            padding: "12px 16px",
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            fontSize: "13px",
                            fontWeight: "600",
                            color: "#2d3a2e",
                            fontFamily: "Inter, sans-serif",
                            textAlign: "left",
                            transition: "background-color 0.15s",
                          }}
                        >
                          <Plus size={14} color="#588157" /> Sell Product
                        </button>
                      )}

                      <div
                        style={{
                          height: "1px",
                          backgroundColor: "#E0DDD6",
                          margin: "0 12px",
                        }}
                      />
                      <button
                        className="avatar-menu-item danger"
                        onClick={handleLogout}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          width: "100%",
                          padding: "12px 16px",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontSize: "13px",
                          fontWeight: "600",
                          color: "#c0392b",
                          fontFamily: "Inter, sans-serif",
                          textAlign: "left",
                          transition: "background-color 0.15s",
                        }}
                      >
                        <LogOut size={14} color="#c0392b" /> Log Out
                      </button>
                    </div>
                  )}
                </div>

                {/* Hamburger (mobile only) */}
                <button
                  className="nav-hamburger"
                  onClick={() => {
                    setShowMobileMenu((p) => !p);
                    setShowNotifs(false);
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#DAD7CD",
                    display: "flex",
                    alignItems: "center",
                    padding: "4px",
                  }}
                >
                  {showMobileMenu ? <X size={22} /> : <Menu size={22} />}
                </button>
              </>
            ) : (
              <>
                {/* Login button (desktop) */}
                <Link
                  to="/login"
                  style={{ textDecoration: "none" }}
                  className="nav-links-desktop"
                >
                  <button
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor = "#2d4431")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "#588157")
                    }
                    style={{
                      border: "none",
                      backgroundColor: "#588157",
                      borderRadius: "50px",
                      width: "90px",
                      padding: "10px 20px",
                      color: "#DAD7CD",
                      height: "39px",
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      cursor: "pointer",
                      transition: "background-color 0.2s",
                      fontFamily: "Inter, sans-serif",
                    }}
                  >
                    Login
                  </button>
                </Link>

                {/* Hamburger (mobile only — logged out) */}
                <button
                  className="nav-hamburger"
                  onClick={() => setShowMobileMenu((p) => !p)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#DAD7CD",
                    display: "flex",
                    alignItems: "center",
                    padding: "4px",
                  }}
                >
                  {showMobileMenu ? <X size={22} /> : <Menu size={22} />}
                </button>
              </>
            )}
          </div>
        </div>

        {/* ── Mobile drawer menu ── */}
        {showMobileMenu && (
          <div className="mobile-menu" ref={mobileRef}>
            <Link
              to="/"
              className="mobile-nav-link"
              onClick={() => setShowMobileMenu(false)}
            >
              🏠 Home
            </Link>
            <Link
              to="/pets"
              className="mobile-nav-link"
              onClick={() => setShowMobileMenu(false)}
            >
              🐾 Pets
            </Link>
            <Link
              to="/vets"
              className="mobile-nav-link"
              onClick={() => setShowMobileMenu(false)}
            >
              🩺 Vets
            </Link>
            <Link
              to="/shop"
              className="mobile-nav-link"
              onClick={() => setShowMobileMenu(false)}
            >
              🛍️ Shop
            </Link>
            <Link
              to="/about"
              className="mobile-nav-link"
              onClick={() => setShowMobileMenu(false)}
            >
              ℹ️ About
            </Link>

            {isLoggedIn && (
              <>
                <div
                  style={{
                    height: "1px",
                    backgroundColor: "rgba(255,255,255,0.1)",
                    margin: "8px 0",
                  }}
                />

                <button
                  className="mobile-menu-action"
                  style={{ color: "#A3B18A" }}
                  onClick={handleAdoptionUpload}
                >
                  <Heart size={16} color="#A3B18A" /> List for Adoption
                </button>

                {isPetShop && (
                  <button
                    className="mobile-menu-action"
                    style={{ color: "#A3B18A" }}
                    onClick={handleSellClick}
                  >
                    <Plus size={16} color="#A3B18A" /> Sell Product
                  </button>
                )}

                <button
                  className="mobile-menu-action"
                  style={{ color: "#DAD7CD" }}
                  onClick={() => {
                    setShowMobileMenu(false);
                    navigate(profileRoute(user.role));
                  }}
                >
                  <User size={16} color="#A3B18A" /> View Profile
                </button>
                <button
                  className="mobile-menu-action"
                  style={{ color: "#e87c6e" }}
                  onClick={handleLogout}
                >
                  <LogOut size={16} color="#e87c6e" /> Log Out
                </button>
              </>
            )}

            {!isLoggedIn && (
              <Link
                to="/login"
                className="mobile-nav-link"
                style={{ fontWeight: "700", color: "#A3B18A" }}
                onClick={() => setShowMobileMenu(false)}
              >
                → Login
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Inject brand-mobile visibility via a style tag */}
      <style>{`
        @media (max-width: 768px) {
          .nav-brand-mobile { display: block !important; }
        }
      `}</style>
    </>
  );
};

export default Navbar;
