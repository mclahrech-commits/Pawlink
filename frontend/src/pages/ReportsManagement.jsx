import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAppModal } from "../components/AppModalProvider";
import {
  LayoutDashboard, Users, Store, Stethoscope, LogOut, Search, Bell, Settings,
  ShieldCheck, Flag, User, X, CheckCircle, XCircle, Eye, AlertTriangle,
  TrendingUp, FileText, Building2, Stethoscope as StethoscopeIcon
} from "lucide-react";
import "@fontsource/manrope";
import "@fontsource/sail";

const NAV_ITEMS = [
  { icon: <LayoutDashboard size={18} />, label: "Overview", route: "/admin" },
  { icon: <Users size={18} />, label: "User Management", route: "/admin/users" },
  { icon: <Store size={18} />, label: "Shops", route: "/shop" },
  { icon: <Stethoscope size={18} />, label: "Vets", route: "/vets" },
  { icon: <ShieldCheck size={18} />, label: "Verification", route: "/admin/verification" },
  { icon: <User size={18} />, label: "Profile", route: "/admin/profile" },
  { icon: <Flag size={18} />, label: "Flagged Reports", route: "/admin/reports" },
];

export default function ReportsManagement() {
  const [pendingVets, setPendingVets] = useState([]);
  const [pendingShops, setPendingShops] = useState([]);
  const [analytics, setAnalytics] = useState({ vets: null, shops: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeNav, setActiveNav] = useState("Verification");
  const [selectedVet, setSelectedVet] = useState(null);
  const [selectedShop, setSelectedShop] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectType, setRejectType] = useState(null);
  const [rejectId, setRejectId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [search, setSearch] = useState("");
  const [admin, setAdmin] = useState({ name: "Admin", role: "Super Admin", photo: "/vet-default.jpg" });
  const navigate = useNavigate();

  const resolveFileUrl = (value) => {
    if (!value) return "";
    const raw = String(value).trim();
    if (!raw) return "";
    if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("blob:")) {
      return raw;
    }
    return `http://localhost:3000/${raw.replace(/^\//, "")}`;
  };

  useEffect(() => {
    const loadAdmin = () => {
      try {
        const cached = localStorage.getItem("user");
        if (cached) {
          const parsed = JSON.parse(cached);
          const rawPhoto = parsed.photo || parsed.avatar || parsed.profilePicture || parsed.profileImage || parsed.image || parsed.picture || parsed.img || parsed.userPhoto || "";
          const photoUrl = rawPhoto ? (rawPhoto.startsWith("http") ? rawPhoto : `http://localhost:3000/${rawPhoto.replace(/^\//, "")}`) : "/vet-default.jpg";
          setAdmin({
            name: parsed.name || parsed.username || parsed.email || parsed.fullName || "Admin",
            role: parsed.role || parsed.type || parsed.userType || "Super Admin",
            photo: photoUrl,
          });
          return;
        }
        const token = localStorage.getItem("token");
        if (token) {
          try {
            const base64Url = token.split(".")[1];
            const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
            const payload = JSON.parse(window.atob(base64));
            const rawPhoto = payload.photo || payload.avatar || payload.profilePicture || payload.profileImage || payload.image || "";
            const photoUrl = rawPhoto ? (rawPhoto.startsWith("http") ? rawPhoto : `http://localhost:3000/${rawPhoto.replace(/^\//, "")}`) : "/vet-default.jpg";
            setAdmin({
              name: payload.name || payload.username || payload.email || payload.fullName || "Admin",
              role: payload.role || payload.type || "Super Admin",
              photo: photoUrl,
            });
          } catch (e) { console.log("Token decode failed", e); }
        }
      } catch (err) { console.error("Error loading admin:", err); }
    };
    loadAdmin();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/admin/login");
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        setError("No authentication token. Please login first.");
        navigate("/admin/login");
        return;
      }
      const [vetsRes, shopsRes, vetStatsRes, shopStatsRes] = await Promise.all([
        fetch("http://localhost:3000/api/admin/vets/pending", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:3000/api/admin/petshops/pending", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:3000/api/admin/analytics/vets", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("http://localhost:3000/api/admin/analytics/petshops", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      const vetsData = await vetsRes.json();
      const shopsData = await shopsRes.json();
      const vetStatsData = await vetStatsRes.json();
      const shopStatsData = await shopStatsRes.json();

      if (vetsRes.ok) setPendingVets(vetsData.data || []);
      if (shopsRes.ok) setPendingShops(shopsData.data || []);
      
      setAnalytics({
        vets: vetStatsRes.ok ? vetStatsData.data : null,
        shops: shopStatsRes.ok ? shopStatsData.data : null,
      });

      setError(null);
    } catch (err) {
      setError("Error fetching data: " + err.message);
      console.error("Error fetching reports:", err);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const { showAlert, showConfirm } = useAppModal();

  const approveVet = async (vetId) => {
    const ok = await showConfirm("Approve this veterinarian?", { title: "Approve Vet" });
    if (!ok) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/admin/vets/${vetId}/approve`, {
        method: "PUT", headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        fetchData();
        setSelectedVet(null);
        await showAlert("Veterinarian approved successfully", { title: "Success", variant: "success" });
      } else {
        await showAlert("Failed to approve veterinarian", { title: "Error", variant: "error" });
      }
    } catch (err) { console.error("Error:", err); }
  };

  const rejectVet = async () => {
    if (!rejectionReason.trim()) {
      await showAlert("Please provide a rejection reason", { title: "Missing Reason", variant: "warning" });
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/admin/vets/${rejectId}/reject`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ rejectionReason }),
      });
      if (response.ok) {
        fetchData();
        setShowRejectModal(false);
        setRejectionReason("");
        setRejectId(null);
        setRejectType(null);
        await showAlert("Veterinarian rejected successfully", { title: "Done", variant: "success" });
      } else {
        await showAlert("Failed to reject veterinarian", { title: "Error", variant: "error" });
      }
    } catch (err) { console.error("Error:", err); }
  };

  const approveShop = async (shopId) => {
    const ok = await showConfirm("Approve this pet shop?", { title: "Approve Shop" });
    if (!ok) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/admin/petshops/${shopId}/approve`, {
        method: "PUT", headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        fetchData();
        setSelectedShop(null);
        await showAlert("Pet shop approved successfully", { title: "Success", variant: "success" });
      } else {
        await showAlert("Failed to approve pet shop", { title: "Error", variant: "error" });
      }
    } catch (err) { console.error("Error:", err); }
  };

  const rejectShop = async () => {
    if (!rejectionReason.trim()) {
      await showAlert("Please provide a rejection reason", { title: "Missing Reason", variant: "warning" });
      return;
    }
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/admin/petshops/${rejectId}/reject`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ rejectionReason }),
      });
      if (response.ok) {
        fetchData();
        setShowRejectModal(false);
        setRejectionReason("");
        setRejectId(null);
        setRejectType(null);
        await showAlert("Pet shop rejected successfully", { title: "Done", variant: "success" });
      } else {
        await showAlert("Failed to reject pet shop", { title: "Error", variant: "error" });
      }
    } catch (err) { console.error("Error:", err); }
  };

  const openRejectModal = (type, id) => {
    setRejectType(type);
    setRejectId(id);
    setShowRejectModal(true);
  };

  const filteredVets = pendingVets.filter((v) =>
    (v.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (v.email || "").toLowerCase().includes(search.toLowerCase())
  );

  const filteredShops = pendingShops.filter((s) =>
    (s.shopName || "").toLowerCase().includes(search.toLowerCase()) ||
    (s.email || "").toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    pendingVets: pendingVets.length,
    pendingShops: pendingShops.length,
    total: pendingVets.length + pendingShops.length,
  };

  const approvedVets = analytics.vets?.verified || 0;
  const approvedShops = analytics.shops?.verified || 0;
  const rejectedVets = analytics.vets?.rejected || 0;
  const rejectedShops = analytics.shops?.rejected || 0;
  const totalApprovals = approvedVets + approvedShops;
  const totalRejections = rejectedVets + rejectedShops;
  const totalProcessed = totalApprovals + totalRejections;
  const approvalRate = totalProcessed > 0 ? Math.round((totalApprovals / totalProcessed) * 100) : 0;
  const flaggedCount = (analytics.vets?.pending || 0) + (analytics.shops?.pending || 0);

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "Manrope, sans-serif", backgroundColor: "#F5F3EE" }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .nav-item:hover { background-color: #F3F4F6; }
        .vet-card { transition: all 0.3s ease; }
        .vet-card:hover { transform: translateY(-2px); box-shadow: 0 12px 24px rgba(0,0,0,0.06); }
        .shop-row:hover { background-color: #F9FAFB; }
        input:focus, textarea:focus { outline: none; }
        * { box-sizing: border-box; }
      `}</style>

      <aside style={{
        width: "260px", flexShrink: 0, backgroundColor: "#FFFFFF", borderRight: "1px solid #E5E7EB",
        display: "flex", flexDirection: "column", padding: "24px 16px", position: "fixed",
        height: "100vh", zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "0 12px", marginBottom: "32px" }}>
          <div style={{
            width: "40px", height: "40px", borderRadius: "12px", overflow: "hidden",
            backgroundColor: "#2D5A3D", display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <img src="/logo.jpg" alt="logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.25rem", fontWeight: "700", color: "#111827", fontFamily: "Sail, serif", fontStyle: "italic" }}>
              Pawlink
            </h1>
            <p style={{ margin: 0, fontSize: "10px", color: "#9CA3AF", fontWeight: "600", letterSpacing: "0.05em" }}>ADMIN CONSOLE</p>
          </div>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: "4px", flex: 1 }}>
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.label;
            return (
              <button
                key={item.label}
                onClick={() => { setActiveNav(item.label); navigate(item.route); }}
                style={{
                  display: "flex", alignItems: "center", gap: "12px", padding: "10px 14px",
                  borderRadius: "10px", border: "none", cursor: "pointer",
                  fontFamily: "Manrope, sans-serif", fontSize: "13px", fontWeight: "600",
                  textAlign: "left", transition: "all 0.2s",
                  backgroundColor: isActive ? "#2D5A3D" : "transparent",
                  color: isActive ? "#FFFFFF" : "#6B7280",
                }}
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = "#F3F4F6"; }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = "transparent"; }}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: "auto", borderTop: "1px solid #E5E7EB", paddingTop: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "0 8px" }}>
            <img
              src={admin.photo} alt="admin"
              onError={(e) => { e.target.src = "/vet-default.jpg"; }}
              style={{ width: "36px", height: "36px", borderRadius: "50%", objectFit: "cover", border: "2px solid #E5E7EB" }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: "13px", fontWeight: "700", color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {admin.name}
              </p>
              <p style={{ margin: 0, fontSize: "11px", color: "#9CA3AF", fontWeight: "500" }}>{admin.role}</p>
            </div>
            <button
              onClick={handleLogout}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#9CA3AF", padding: "6px", borderRadius: "8px", transition: "all 0.2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#DC2626"; e.currentTarget.style.backgroundColor = "#FEF2F2"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "#9CA3AF"; e.currentTarget.style.backgroundColor = "transparent"; }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main style={{ flex: 1, marginLeft: "260px", padding: "32px 40px", minHeight: "100vh" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px" }}>
          <div style={{
            flex: 1, display: "flex", alignItems: "center", gap: "10px",
            backgroundColor: "#FFFFFF", borderRadius: "12px", padding: "12px 18px",
            border: "1px solid #E5E7EB", maxWidth: "400px",
          }}>
            <Search size={16} color="#9CA3AF" />
            <input
              value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search verifications..."
              style={{ border: "none", background: "transparent", fontSize: "13px", color: "#111827", width: "100%", fontFamily: "Manrope, sans-serif" }}
            />
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ display: "flex", gap: "10px" }}>
            <div style={{ padding: "8px 16px", backgroundColor: "#FFFFFF", borderRadius: "100px", border: "1px solid #E5E7EB", textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: "10px", color: "#9CA3AF", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em" }}>Pending</p>
              <p style={{ margin: "2px 0 0", fontSize: "18px", fontWeight: "800", color: "#111827" }}>{stats.pendingVets + stats.pendingShops}</p>
            </div>
            <div style={{ padding: "8px 16px", backgroundColor: "#FFFFFF", borderRadius: "100px", border: "1px solid #E5E7EB", textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: "10px", color: "#9CA3AF", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.05em" }}>Reviews</p>
              <p style={{ margin: "2px 0 0", fontSize: "18px", fontWeight: "800", color: "#111827" }}>{stats.total}</p>
            </div>
          </div>
          <button style={{
            width: "40px", height: "40px", borderRadius: "10px", backgroundColor: "#FFFFFF",
            border: "1px solid #E5E7EB", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all 0.2s", color: "#6B7280"
          }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#F9FAFB"}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#FFFFFF"}
          >
            <Bell size={18} />
          </button>
          <button
            onClick={() => navigate("/admin/profile")}
            style={{
              width: "40px", height: "40px", borderRadius: "10px", backgroundColor: "#FFFFFF",
              border: "1px solid #E5E7EB", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s", color: "#6B7280"
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#F9FAFB"}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#FFFFFF"}
          >
            <Settings size={18} />
          </button>
        </div>

        <div style={{ marginBottom: "28px", animation: "fadeUp 0.5s ease forwards", opacity: 0 }}>
          <h2 style={{ margin: "0 0 6px", fontSize: "2.25rem", fontWeight: "400", color: "#111827", fontFamily: "Sail, serif", fontStyle: "italic" }}>
            Reports & Certifications
          </h2>
          <p style={{ margin: 0, fontSize: "14px", color: "#6B7280", fontWeight: "500" }}>
            Review and manage professional certifications for the Pawlink ecosystem.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: "24px", animation: "fadeUp 0.5s ease forwards", animationDelay: "0.1s", opacity: 0 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            {/* Veterinary Certifications */}
            <div style={{ backgroundColor: "#FFFFFF", borderRadius: "16px", padding: "24px", border: "1px solid #E5E7EB" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: "700", color: "#111827", fontFamily: "Sail, serif", fontStyle: "italic" }}>
                  Veterinary Certifications
                </h3>
                <span style={{ padding: "4px 12px", borderRadius: "100px", fontSize: "11px", fontWeight: "700", backgroundColor: "#E8F5E9", color: "#2D5A3D" }}>
                  {filteredVets.length} Requests
                </span>
              </div>

              {loading ? (
                <p style={{ color: "#9CA3AF", fontSize: "14px", textAlign: "center", padding: "24px" }}>Loading...</p>
              ) : filteredVets.length === 0 ? (
                <div style={{ textAlign: "center", padding: "32px", color: "#9CA3AF" }}>
                  <StethoscopeIcon size={32} style={{ marginBottom: "8px", opacity: 0.3 }} />
                  <p style={{ margin: 0, fontSize: "14px" }}>No pending veterinarians</p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", maxHeight: "400px", overflowY: "auto", paddingRight: "8px" }}>
                  {filteredVets.map((vet) => (
                    <div key={vet._id} className="vet-card" style={{
                      backgroundColor: "#F9FAFB", borderRadius: "12px", padding: "16px",
                      border: "1px solid #F3F4F6", display: "flex", alignItems: "center", gap: "16px",
                    }}>
                      <div style={{
                        width: "44px", height: "44px", borderRadius: "50%",
                        backgroundColor: "#E8F5E9", color: "#2D5A3D",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: "16px", fontWeight: "700", flexShrink: 0,
                      }}>
                        {(vet.name || "?").charAt(0).toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                          <p style={{ margin: 0, fontSize: "14px", fontWeight: "700", color: "#111827" }}>
                            {vet.name || vet.email || "Unnamed"}
                          </p>
                          <span style={{
                            padding: "2px 8px", borderRadius: "100px", fontSize: "10px", fontWeight: "800",
                            backgroundColor: "#FEF3C7", color: "#D97706", textTransform: "uppercase", letterSpacing: "0.05em",
                          }}>
                            Pending
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: "12px", color: "#6B7280" }}>
                          License: {vet.licenseNumber || "N/A"} • {vet.address || "No address"}
                        </p>
                      </div>
                      <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                        <button
                          onClick={() => setSelectedVet(vet)}
                          style={{
                            width: "32px", height: "32px", borderRadius: "8px",
                            border: "1px solid #E5E7EB", backgroundColor: "#FFFFFF",
                            cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                            color: "#6B7280", transition: "all 0.2s",
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#F3F4F6"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#FFFFFF"; }}
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => approveVet(vet._id)}
                          style={{
                            padding: "6px 16px", borderRadius: "8px", border: "none",
                            backgroundColor: "#2D5A3D", color: "#FFFFFF", fontSize: "12px",
                            fontWeight: "700", cursor: "pointer", transition: "all 0.2s",
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#1F3D2A"}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#2D5A3D"}
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => openRejectModal("vet", vet._id)}
                          style={{
                            padding: "6px 16px", borderRadius: "8px", border: "none",
                            backgroundColor: "#FEF2F2", color: "#DC2626", fontSize: "12px",
                            fontWeight: "700", cursor: "pointer", transition: "all 0.2s",
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#FECACA"}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#FEF2F2"}
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pet Shop Applications */}
            <div style={{ backgroundColor: "#FFFFFF", borderRadius: "16px", padding: "24px", border: "1px solid #E5E7EB" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: "700", color: "#111827", fontFamily: "Sail, serif", fontStyle: "italic" }}>
                  Pet Shop Applications
                </h3>
                <span style={{ padding: "4px 12px", borderRadius: "100px", fontSize: "11px", fontWeight: "700", backgroundColor: "#FEF3C7", color: "#D97706" }}>
                  {filteredShops.length} Pending
                </span>
              </div>

              {loading ? (
                <p style={{ color: "#9CA3AF", fontSize: "14px", textAlign: "center", padding: "24px" }}>Loading...</p>
              ) : filteredShops.length === 0 ? (
                <div style={{ textAlign: "center", padding: "32px", color: "#9CA3AF" }}>
                  <Store size={32} style={{ marginBottom: "8px", opacity: 0.3 }} />
                  <p style={{ margin: 0, fontSize: "14px" }}>No pending pet shops</p>
                </div>
              ) : (
                <div style={{ maxHeight: "400px", overflowY: "auto", paddingRight: "8px" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                    <tr style={{ borderBottom: "1px solid #F3F4F6" }}>
                      <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11px", fontWeight: "700", color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em" }}>Business Name</th>
                      <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11px", fontWeight: "700", color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em" }}>Owner</th>
                      <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11px", fontWeight: "700", color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em" }}>License</th>
                      <th style={{ padding: "12px 16px", textAlign: "left", fontSize: "11px", fontWeight: "700", color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em" }}>Status</th>
                      <th style={{ padding: "12px 16px", textAlign: "right", fontSize: "11px", fontWeight: "700", color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredShops.map((shop) => (
                      <tr key={shop._id} className="shop-row" style={{ borderBottom: "1px solid #F3F4F6", transition: "background-color 0.2s" }}>
                        <td style={{ padding: "14px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <div style={{
                              width: "32px", height: "32px", borderRadius: "8px",
                              backgroundColor: "#FEF3C7", color: "#D97706",
                              display: "flex", alignItems: "center", justifyContent: "center",
                            }}>
                              <Building2 size={16} />
                            </div>
                            <div>
                              <p style={{ margin: 0, fontSize: "13px", fontWeight: "700", color: "#111827" }}>{shop.shopName}</p>
                              <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#9CA3AF" }}>{shop.email}</p>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "14px 16px", fontSize: "13px", color: "#6B7280" }}>{shop.ownerName || "N/A"}</td>
                        <td style={{ padding: "14px 16px", fontSize: "13px", color: "#6B7280", fontFamily: "Courier New, monospace" }}>{shop.licenseNumber || "N/A"}</td>
                        <td style={{ padding: "14px 16px" }}>
                          <span style={{
                            padding: "4px 10px", borderRadius: "6px", fontSize: "11px", fontWeight: "800",
                            backgroundColor: "#FEF3C7", color: "#D97706", textTransform: "uppercase", letterSpacing: "0.05em",
                          }}>
                            Pending
                          </span>
                        </td>
                        <td style={{ padding: "14px 16px", textAlign: "right" }}>
                          <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                            <button
                              onClick={() => setSelectedShop(shop)}
                              style={{
                                width: "28px", height: "28px", borderRadius: "6px",
                                border: "1px solid #E5E7EB", backgroundColor: "#FFFFFF",
                                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                                color: "#6B7280",
                              }}
                            >
                              <Eye size={13} />
                            </button>
                            <button
                              onClick={() => approveShop(shop._id)}
                              style={{
                                padding: "4px 12px", borderRadius: "6px", border: "none",
                                backgroundColor: "#2D5A3D", color: "#FFFFFF", fontSize: "11px",
                                fontWeight: "700", cursor: "pointer",
                              }}
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => openRejectModal("shop", shop._id)}
                              style={{
                                padding: "4px 12px", borderRadius: "6px", border: "none",
                                backgroundColor: "#FEF2F2", color: "#DC2626", fontSize: "11px",
                                fontWeight: "700", cursor: "pointer",
                              }}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              )}
            </div>
          </div>

          {/* Insights Sidebar */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div style={{ backgroundColor: "#FFFFFF", borderRadius: "16px", padding: "24px", border: "1px solid #E5E7EB" }}>
              <h3 style={{ margin: "0 0 20px", fontSize: "1rem", fontWeight: "700", color: "#111827", fontFamily: "Sail, serif", fontStyle: "italic" }}>
                Certification Insights
              </h3>

              <div style={{ marginBottom: "20px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span style={{ fontSize: "13px", fontWeight: "600", color: "#6B7280" }}>Approval Rate</span>
                  <span style={{ fontSize: "18px", fontWeight: "800", color: "#111827" }}>{approvalRate}%</span>
                </div>
                <div style={{ width: "100%", height: "8px", backgroundColor: "#E5E7EB", borderRadius: "4px", overflow: "hidden" }}>
                  <div style={{ width: `${approvalRate}%`, height: "100%", backgroundColor: "#2D5A3D", borderRadius: "4px", transition: "width 0.5s ease" }} />
                </div>
              </div>

              <div style={{ borderTop: "1px solid #F3F4F6", paddingTop: "16px" }}>
                <p style={{ margin: "0 0 12px", fontSize: "12px", fontWeight: "700", color: "#9CA3AF", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  By Entity Type
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <StethoscopeIcon size={14} color="#6B7280" />
                      <span style={{ fontSize: "13px", color: "#6B7280" }}>Approved Vets</span>
                    </div>
                    <span style={{ fontSize: "13px", fontWeight: "700", color: "#111827" }}>{approvedVets} Total</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Store size={14} color="#6B7280" />
                      <span style={{ fontSize: "13px", color: "#6B7280" }}>Approved Pet Shops</span>
                    </div>
                    <span style={{ fontSize: "13px", fontWeight: "700", color: "#111827" }}>{approvedShops} Total</span>
                  </div>
                </div>
              </div>
            </div>

            <div style={{
              backgroundColor: "#2D5A3D", borderRadius: "16px", padding: "20px", color: "#FFFFFF",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                <AlertTriangle size={16} color="#FEF3C7" />
                <span style={{ fontSize: "12px", fontWeight: "700", color: "#FEF3C7" }}>System Alert</span>
              </div>
              <p style={{ margin: 0, fontSize: "13px", lineHeight: "1.5", opacity: 0.9 }}>
                {flaggedCount} shops and vets currently flagged for verification.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Vet Detail Modal */}
      {selectedVet && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ backgroundColor: "white", borderRadius: "16px", padding: "32px", maxWidth: "600px", width: "100%", maxHeight: "80vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <h2 style={{ margin: 0, fontSize: "1.5rem", fontWeight: "600", color: "#2d3a2e" }}>Veterinarian Details</h2>
              <button onClick={() => setSelectedVet(null)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "24px", color: "#aaa" }}><X size={24} /></button>
            </div>
            <div style={{ marginBottom: "24px" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: "600", color: "#2d3a2e", marginBottom: "12px" }}>Personal Information</h3>
              <p><strong>Name:</strong> {selectedVet.name || selectedVet.email || "Unnamed"}</p>
              <p><strong>Email:</strong> {selectedVet.email}</p>
              <p><strong>Phone:</strong> {selectedVet.phone || "N/A"}</p>
              <p><strong>License Number:</strong> {selectedVet.licenseNumber || "N/A"}</p>
              <p><strong>Specialty:</strong> {selectedVet.specialty || "N/A"}</p>
              <p><strong>Address:</strong> {selectedVet.address || "N/A"}</p>
              <p><strong>Telegram:</strong> {selectedVet.telegram || "N/A"}</p>
              <p><strong>Status:</strong> <span style={{ display: "inline-block", padding: "0.3rem 0.6rem", borderRadius: "20px", fontSize: "0.85rem", backgroundColor: "rgba(56,142,60,0.1)", color: "#388e3c", fontWeight: 600 }}>Pending Verification</span></p>
            </div>
            <div style={{ marginBottom: "24px", borderTop: "1px solid #eee", paddingTop: "16px" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: "600", color: "#2d3a2e", marginBottom: "12px" }}>Verification Documents</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {selectedVet.licenseCertificate ? (
                  <a href={`http://localhost:3000/${selectedVet.licenseCertificate.replace(/^\//, "")}`} target="_blank" rel="noopener noreferrer" style={{ color: "#388e3c", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem", padding: "8px", backgroundColor: "rgba(56,142,60,0.1)", borderRadius: "6px" }}>
                    License Certificate →
                  </a>
                ) : (
                  <p style={{ color: "#aaa", fontSize: "0.9rem" }}>License Certificate: Not uploaded</p>
                )}
                {selectedVet.identificationDocument ? (
                  <a href={`http://localhost:3000/${selectedVet.identificationDocument.replace(/^\//, "")}`} target="_blank" rel="noopener noreferrer" style={{ color: "#388e3c", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem", padding: "8px", backgroundColor: "rgba(56,142,60,0.1)", borderRadius: "6px" }}>
                    Identification Document →
                  </a>
                ) : (
                  <p style={{ color: "#aaa", fontSize: "0.9rem" }}>Identification Document: Not uploaded</p>
                )}
              </div>
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => approveVet(selectedVet._id)} style={{ flex: 1, padding: "12px", backgroundColor: "#34a83c", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "1rem" }}>
                Approve
              </button>
              <button onClick={() => { openRejectModal("vet", selectedVet._id); setSelectedVet(null); }} style={{ flex: 1, padding: "12px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "1rem" }}>
                Reject
              </button>
              <button onClick={() => setSelectedVet(null)} style={{ flex: 1, padding: "12px", backgroundColor: "#e0e0e0", color: "#333", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "1rem" }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shop Detail Modal */}
      {selectedShop && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ backgroundColor: "white", borderRadius: "16px", padding: "32px", maxWidth: "600px", width: "100%", maxHeight: "80vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <h2 style={{ margin: 0, fontSize: "1.5rem", fontWeight: "600", color: "#2d3a2e" }}>Pet Shop Details</h2>
              <button onClick={() => setSelectedShop(null)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: "24px", color: "#aaa" }}><X size={24} /></button>
            </div>
            <div style={{ marginBottom: "24px" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: "600", color: "#2d3a2e", marginBottom: "12px" }}>Business Information</h3>
              <p><strong>Shop Name:</strong> {selectedShop.shopName}</p>
              <p><strong>Email:</strong> {selectedShop.email}</p>
              <p><strong>Contact:</strong> {selectedShop.contact || "N/A"}</p>
              <p><strong>License Number:</strong> {selectedShop.licenseNumber || "N/A"}</p>
              <p><strong>Address:</strong> {selectedShop.address || "N/A"}</p>
              <p><strong>Status:</strong> <span style={{ display: "inline-block", padding: "0.3rem 0.6rem", borderRadius: "20px", fontSize: "0.85rem", backgroundColor: "rgba(245,124,0,0.1)", color: "#f57c00", fontWeight: 600 }}>Pending Verification</span></p>
            </div>
            <div style={{ marginBottom: "24px", borderTop: "1px solid #eee", paddingTop: "16px" }}>
              <h3 style={{ fontSize: "1rem", fontWeight: "600", color: "#2d3a2e", marginBottom: "12px" }}>Verification Documents</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {selectedShop.businessLicense && (
                  <a href={resolveFileUrl(selectedShop.businessLicense)} target="_blank" rel="noopener noreferrer" style={{ color: "#f57c00", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem", padding: "8px", backgroundColor: "rgba(245,124,0,0.1)", borderRadius: "6px" }}>
                    Business License →
                  </a>
                )}
                {selectedShop.ownershipProof && (
                  <a href={resolveFileUrl(selectedShop.ownershipProof)} target="_blank" rel="noopener noreferrer" style={{ color: "#f57c00", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem", padding: "8px", backgroundColor: "rgba(245,124,0,0.1)", borderRadius: "6px" }}>
                    Ownership Proof →
                  </a>
                )}
                {selectedShop.businessRegistration && (
                  <a href={resolveFileUrl(selectedShop.businessRegistration)} target="_blank" rel="noopener noreferrer" style={{ color: "#f57c00", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem", padding: "8px", backgroundColor: "rgba(245,124,0,0.1)", borderRadius: "6px" }}>
                    Business Registration →
                  </a>
                )}
                {selectedShop.taxIdentificationNumber && (
                  <a href={resolveFileUrl(selectedShop.taxIdentificationNumber)} target="_blank" rel="noopener noreferrer" style={{ color: "#f57c00", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem", padding: "8px", backgroundColor: "rgba(245,124,0,0.1)", borderRadius: "6px" }}>
                    Tax Identification →
                  </a>
                )}
                {!selectedShop.businessLicense && !selectedShop.ownershipProof && !selectedShop.businessRegistration && !selectedShop.taxIdentificationNumber && (
                  <p style={{ color: "#aaa", fontSize: "0.9rem" }}>No documents submitted</p>
                )}
              </div>
            </div>
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => approveShop(selectedShop._id)} style={{ flex: 1, padding: "12px", backgroundColor: "#34a83c", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "1rem" }}>
                Approve
              </button>
              <button onClick={() => { openRejectModal("shop", selectedShop._id); setSelectedShop(null); }} style={{ flex: 1, padding: "12px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "1rem" }}>
                Reject
              </button>
              <button onClick={() => setSelectedShop(null)} style={{ flex: 1, padding: "12px", backgroundColor: "#e0e0e0", color: "#333", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "1rem" }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectModal && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1001, padding: "20px" }}>
          <div style={{ backgroundColor: "white", borderRadius: "16px", padding: "32px", maxWidth: "500px", width: "100%", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
            <h2 style={{ margin: "0 0 16px", fontSize: "1.5rem", fontWeight: "600", color: "#2d3a2e" }}>Rejection Reason</h2>
            <p style={{ color: "#6a7a6c", marginBottom: "16px" }}>
              Please provide a detailed reason for rejecting this {rejectType === "vet" ? "veterinarian" : "pet shop"}.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason here..."
              style={{ width: "100%", minHeight: "120px", padding: "12px", border: "1px solid #ddd", borderRadius: "8px", fontFamily: "Manrope, sans-serif", fontSize: "1rem", color: "#333", marginBottom: "16px", resize: "vertical" }}
            />
            <div style={{ display: "flex", gap: "12px" }}>
              <button onClick={() => rejectType === "vet" ? rejectVet() : rejectShop()} style={{ flex: 1, padding: "12px", backgroundColor: "#ef4444", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "1rem" }}>
                Send Rejection
              </button>
              <button onClick={() => { setShowRejectModal(false); setRejectionReason(""); setRejectId(null); setRejectType(null); }} style={{ flex: 1, padding: "12px", backgroundColor: "#e0e0e0", color: "#333", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600, fontSize: "1rem" }}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
