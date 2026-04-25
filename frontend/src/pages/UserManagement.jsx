import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppModal } from "../components/AppModalProvider";
import {
  LayoutDashboard, Users, Store, Stethoscope, LogOut, Search, Bell, Settings,
  ShieldCheck, Flag, User, Download, ChevronLeft, ChevronRight, MoreHorizontal,
  TrendingUp, Shield, UserCheck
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

const roleConfig = {
  user: { color: "#2D5A3D", bg: "#E8F5E9", label: "USER" },
  admin: { color: "#7C3AED", bg: "#F3E8FF", label: "ADMIN" },
  veterinarian: { color: "#059669", bg: "#D1FAE5", label: "VET" },
  petshop: { color: "#D97706", bg: "#FEF3C7", label: "SHOP" },
};

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterRole, setFilterRole] = useState("all");
  const [activeNav, setActiveNav] = useState("User Management");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [admin, setAdmin] = useState({ name: "Admin", role: "Super Admin", photo: "/vet-default.jpg" });
  const navigate = useNavigate();
  const pageSize = 8;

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

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      if (!token) {
        setError("No authentication token. Please login first.");
        navigate("/admin/login");
        return;
      }
      const response = await fetch("http://localhost:3000/api/admin/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "Failed to fetch users");
        return;
      }
      setUsers(data.data);
      setError(null);
    } catch (err) {
      setError("Error fetching users: " + err.message);
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  const { showAlert, showConfirm } = useAppModal();

  const banUser = async (userId) => {
    const ok = await showConfirm("Are you sure you want to ban this user?", { title: "Ban User" });
    if (!ok) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/admin/users/${userId}/ban`, {
        method: "PUT", headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) { fetchUsers(); await showAlert("User banned successfully", { title: "Success", variant: "success" }); }
      else { await showAlert("Failed to ban user", { title: "Error", variant: "error" }); }
    } catch (err) { console.error("Error banning user:", err); }
  };

  const unbanUser = async (userId) => {
    const ok = await showConfirm("Are you sure you want to unban this user?", { title: "Unban User" });
    if (!ok) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/admin/users/${userId}/unban`, {
        method: "PUT", headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) { fetchUsers(); await showAlert("User unbanned successfully", { title: "Success", variant: "success" }); }
      else { await showAlert("Failed to unban user", { title: "Error", variant: "error" }); }
    } catch (err) { console.error("Error unbanning user:", err); }
  };

  const deleteUser = async (userId) => {
    const ok = await showConfirm("Are you sure you want to delete this user? This cannot be undone.", { title: "Delete User" });
    if (!ok) return;
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`http://localhost:3000/api/admin/users/${userId}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) { fetchUsers(); await showAlert("User deleted successfully", { title: "Success", variant: "success" }); }
      else { await showAlert("Failed to delete user", { title: "Error", variant: "error" }); }
    } catch (err) { console.error("Error deleting user:", err); }
  };

  const exportCSV = () => {
    const headers = ["Name", "Email", "Role", "Status", "Verified", "Contact"];
    const rows = filteredUsers.map((u) => [
      u.name || "", u.email || "", u.role || "",
      u.isBanned ? "Banned" : "Active",
      u.verified ? "Yes" : "No",
      u.contact || "",
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pawlink-users.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredUsers = users.filter((u) => {
    const matchRole = filterRole === "all" || u.role === filterRole;
    const matchSearch = (u.name || "").toLowerCase().includes(search.toLowerCase()) ||
                       (u.email || "").toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const totalPages = Math.ceil(filteredUsers.length / pageSize) || 1;
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const stats = {
    total: users.length,
    active: users.filter((u) => !u.isBanned).length,
    shops: users.filter((u) => u.role === "petshop").length,
    banned: users.filter((u) => u.isBanned).length,
  };

  const statCards = [
    { label: "Total Users", value: stats.total, icon: Users, color: "#2D5A3D", bg: "#E8F5E9" },
    { label: "Active Now", value: stats.active, icon: UserCheck, color: "#059669", bg: "#D1FAE5" },
    { label: "Shop Partners", value: stats.shops, icon: Store, color: "#D97706", bg: "#FEF3C7" },
    { label: "Flagged Accounts", value: stats.banned, icon: Flag, color: "#DC2626", bg: "#FEF2F2" },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "Manrope, sans-serif", backgroundColor: "#F5F3EE" }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .nav-item:hover { background-color: #F3F4F6; }
        .table-row:hover { background-color: #F9FAFB; }
        input:focus { outline: none; }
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
              value={search} onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search users by name or email..."
              style={{ border: "none", background: "transparent", fontSize: "13px", color: "#111827", width: "100%", fontFamily: "Manrope, sans-serif" }}
            />
          </div>
          <div style={{ flex: 1 }} />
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
          <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "6px 12px", backgroundColor: "#FFFFFF", borderRadius: "10px", border: "1px solid #E5E7EB" }}>
            <img src={admin.photo} alt="admin" style={{ width: "28px", height: "28px", borderRadius: "50%", objectFit: "cover" }} />
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: 0, fontSize: "12px", fontWeight: "700", color: "#111827" }}>{admin.name}</p>
              <p style={{ margin: 0, fontSize: "10px", color: "#9CA3AF", fontWeight: "500" }}>Administrator</p>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: "28px", animation: "fadeUp 0.5s ease forwards", opacity: 0 }}>
          <h2 style={{ margin: "0 0 6px", fontSize: "2.25rem", fontWeight: "400", color: "#111827", fontFamily: "Sail, serif", fontStyle: "italic" }}>
            User Management
          </h2>
          <p style={{ margin: 0, fontSize: "14px", color: "#6B7280", fontWeight: "500" }}>
            Oversee and manage your growing pet care community ecosystem.
          </p>
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "20px",
          marginBottom: "28px", animation: "fadeUp 0.5s ease forwards", animationDelay: "0.1s", opacity: 0,
        }}>
          {statCards.map((s) => (
            <div key={s.label} style={{
              backgroundColor: "#FFFFFF", borderRadius: "16px", padding: "20px",
              border: "1px solid #E5E7EB", display: "flex", alignItems: "center", gap: "16px",
            }}>
              <div style={{
                width: "48px", height: "48px", borderRadius: "12px",
                backgroundColor: s.bg, display: "flex", alignItems: "center", justifyContent: "center", color: s.color,
              }}>
                <s.icon size={22} />
              </div>
              <div>
                <p style={{ margin: "0 0 2px", fontSize: "24px", fontWeight: "800", color: "#111827" }}>{s.value}</p>
                <p style={{ margin: 0, fontSize: "12px", color: "#9CA3AF", fontWeight: "600" }}>{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          marginBottom: "20px", animation: "fadeUp 0.5s ease forwards", animationDelay: "0.15s", opacity: 0,
        }}>
          <div style={{ display: "flex", gap: "8px" }}>
            {["all", "user", "admin", "veterinarian", "petshop"].map((role) => (
              <button
                key={role}
                onClick={() => { setFilterRole(role); setCurrentPage(1); }}
                style={{
                  padding: "8px 16px", borderRadius: "8px", cursor: "pointer",
                  fontSize: "12px", fontWeight: "700", fontFamily: "Manrope, sans-serif",
                  transition: "all 0.15s",
                  backgroundColor: filterRole === role ? "#2D5A3D" : "#FFFFFF",
                  color: filterRole === role ? "#FFFFFF" : "#6B7280",
                  border: filterRole === role ? "1px solid #2D5A3D" : "1px solid #E5E7EB",
                }}
              >
                {role === "all" ? "All Users" : role.charAt(0).toUpperCase() + role.slice(1)}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={fetchUsers}
              style={{
                padding: "8px 16px", borderRadius: "8px", border: "1px solid #E5E7EB",
                backgroundColor: "#FFFFFF", color: "#6B7280", fontSize: "12px", fontWeight: "700",
                cursor: "pointer", fontFamily: "Manrope, sans-serif", display: "flex", alignItems: "center", gap: "6px",
              }}
            >
              <TrendingUp size={14} /> Refresh
            </button>
            <button
              onClick={exportCSV}
              style={{
                padding: "8px 16px", borderRadius: "8px", border: "1px solid #E5E7EB",
                backgroundColor: "#FFFFFF", color: "#6B7280", fontSize: "12px", fontWeight: "700",
                cursor: "pointer", fontFamily: "Manrope, sans-serif", display: "flex", alignItems: "center", gap: "6px",
              }}
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        {error && (
          <div style={{
            backgroundColor: "#FEF2F2", border: "1px solid #FECACA", padding: "16px",
            borderRadius: "12px", marginBottom: "20px", color: "#DC2626", fontSize: "13px",
            animation: "fadeUp 0.4s ease forwards", opacity: 0,
          }}>
            {error}
          </div>
        )}

        <div style={{
          backgroundColor: "#FFFFFF", borderRadius: "16px", border: "1px solid #E5E7EB",
          overflow: "hidden", animation: "fadeUp 0.5s ease forwards", animationDelay: "0.2s", opacity: 0,
        }}>
          {loading ? (
            <div style={{ textAlign: "center", padding: "48px 0", color: "#9CA3AF", fontSize: "14px" }}>
              <Users size={32} style={{ marginBottom: "12px", opacity: 0.3 }} />
              <p style={{ margin: 0 }}>Loading users...</p>
            </div>
          ) : paginatedUsers.length === 0 ? (
            <div style={{ textAlign: "center", padding: "48px 0", color: "#9CA3AF", fontSize: "14px" }}>
              <Users size={32} style={{ marginBottom: "12px", opacity: 0.3 }} />
              <p style={{ margin: 0 }}>No users found.</p>
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#F9FAFB", borderBottom: "1px solid #E5E7EB" }}>
                  <th style={{ padding: "14px 20px", textAlign: "left", fontWeight: "700", color: "#6B7280", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}>User Profile</th>
                  <th style={{ padding: "14px 20px", textAlign: "left", fontWeight: "700", color: "#6B7280", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Email Address</th>
                  <th style={{ padding: "14px 20px", textAlign: "left", fontWeight: "700", color: "#6B7280", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Role</th>
                  <th style={{ padding: "14px 20px", textAlign: "left", fontWeight: "700", color: "#6B7280", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Status</th>
                  <th style={{ padding: "14px 20px", textAlign: "left", fontWeight: "700", color: "#6B7280", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Verified</th>
                  <th style={{ padding: "14px 20px", textAlign: "left", fontWeight: "700", color: "#6B7280", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Contact</th>
                  <th style={{ padding: "14px 20px", textAlign: "right", fontWeight: "700", color: "#6B7280", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedUsers.map((user) => (
                  <tr key={user._id} className="table-row" style={{ borderBottom: "1px solid #F3F4F6", transition: "background-color 0.2s", backgroundColor: user.isBanned ? "#FEF2F2" : "transparent" }}>
                    <td style={{ padding: "14px 20px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div style={{
                          width: "36px", height: "36px", borderRadius: "50%",
                          backgroundColor: roleConfig[user.role]?.bg || "#F3F4F6",
                          color: roleConfig[user.role]?.color || "#6B7280",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "13px", fontWeight: "700",
                        }}>
                          {(user.name || user.email || "?").charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontSize: "13px", fontWeight: "700", color: "#111827" }}>{user.name || "N/A"}</span>
                      </div>
                    </td>
                    <td style={{ padding: "14px 20px", fontSize: "13px", color: "#6B7280", fontFamily: "Courier New, monospace" }}>{user.email}</td>
                    <td style={{ padding: "14px 20px" }}>
                      <span style={{
                        display: "inline-block", padding: "4px 10px", borderRadius: "6px",
                        fontSize: "11px", fontWeight: "800", letterSpacing: "0.05em",
                        backgroundColor: roleConfig[user.role]?.bg || "#F3F4F6",
                        color: roleConfig[user.role]?.color || "#6B7280",
                      }}>
                        {roleConfig[user.role]?.label || user.role}
                      </span>
                    </td>
                    <td style={{ padding: "14px 20px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        <div style={{
                          width: "6px", height: "6px", borderRadius: "50%",
                          backgroundColor: user.isBanned ? "#DC2626" : "#16A34A",
                        }} />
                        <span style={{ fontSize: "12px", fontWeight: "700", color: user.isBanned ? "#DC2626" : "#16A34A" }}>
                          {user.isBanned ? "Banned" : "Active"}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: "14px 20px" }}>
                      <span style={{
                        display: "inline-block", padding: "4px 10px", borderRadius: "6px",
                        fontSize: "11px", fontWeight: "700",
                        backgroundColor: user.verified ? "#D1FAE5" : "#FEF2F2",
                        color: user.verified ? "#059669" : "#DC2626",
                      }}>
                        {user.verified ? "Yes" : "No"}
                      </span>
                    </td>
                    <td style={{ padding: "14px 20px", fontSize: "13px", color: "#6B7280" }}>{user.contact || "N/A"}</td>
                    <td style={{ padding: "14px 20px", textAlign: "right" }}>
                      <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                        {user.isBanned ? (
                          <button
                            onClick={() => unbanUser(user._id)}
                            style={{
                              padding: "6px 12px", borderRadius: "6px", fontSize: "11px", fontWeight: "700",
                              cursor: "pointer", border: "none", backgroundColor: "#D1FAE5", color: "#059669",
                              transition: "opacity 0.2s",
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.opacity = "0.8"}
                            onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
                          >
                            Unban
                          </button>
                        ) : (
                          <button
                            onClick={() => banUser(user._id)}
                            style={{
                              padding: "6px 12px", borderRadius: "6px", fontSize: "11px", fontWeight: "700",
                              cursor: "pointer", border: "none", backgroundColor: "#FEF3C7", color: "#D97706",
                              transition: "opacity 0.2s",
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.opacity = "0.8"}
                            onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
                          >
                            Ban
                          </button>
                        )}
                        <button
                          onClick={() => deleteUser(user._id)}
                          style={{
                            padding: "6px 12px", borderRadius: "6px", fontSize: "11px", fontWeight: "700",
                            cursor: "pointer", border: "none", backgroundColor: "#FEF2F2", color: "#DC2626",
                            transition: "opacity 0.2s",
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.opacity = "0.8"}
                          onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {!loading && filteredUsers.length > 0 && (
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "16px 20px", borderTop: "1px solid #F3F4F6",
            }}>
              <p style={{ margin: 0, fontSize: "12px", color: "#9CA3AF", fontWeight: "500" }}>
                Showing <strong style={{ color: "#111827" }}>{(currentPage - 1) * pageSize + 1}</strong>-<strong style={{ color: "#111827" }}>{Math.min(currentPage * pageSize, filteredUsers.length)}</strong> of <strong style={{ color: "#111827" }}>{filteredUsers.length}</strong> users
              </p>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  style={{
                    width: "32px", height: "32px", borderRadius: "8px", border: "1px solid #E5E7EB",
                    backgroundColor: "#FFFFFF", cursor: currentPage === 1 ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    opacity: currentPage === 1 ? 0.5 : 1,
                  }}
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    style={{
                      width: "32px", height: "32px", borderRadius: "8px",
                      border: page === currentPage ? "1px solid #2D5A3D" : "1px solid #E5E7EB",
                      backgroundColor: page === currentPage ? "#2D5A3D" : "#FFFFFF",
                      color: page === currentPage ? "#FFFFFF" : "#6B7280",
                      fontSize: "12px", fontWeight: "700", cursor: "pointer",
                    }}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  style={{
                    width: "32px", height: "32px", borderRadius: "8px", border: "1px solid #E5E7EB",
                    backgroundColor: "#FFFFFF", cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    opacity: currentPage === totalPages ? 0.5 : 1,
                  }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px",
          marginTop: "24px", animation: "fadeUp 0.5s ease forwards", animationDelay: "0.25s", opacity: 0,
        }}>
          <div style={{ backgroundColor: "#FFFFFF", borderRadius: "16px", padding: "24px", border: "1px solid #E5E7EB" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: "700", color: "#111827", fontFamily: "Sail, serif", fontStyle: "italic" }}>
                User Growth Trends
              </h3>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#2D5A3D" }} />
                  <span style={{ fontSize: "11px", color: "#6B7280", fontWeight: "600" }}>This Month</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "#E5E7EB" }} />
                  <span style={{ fontSize: "11px", color: "#9CA3AF", fontWeight: "600" }}>Last Month</span>
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", height: "140px", gap: "10px" }}>
              {[
                { h1: "30%", h2: "45%" }, { h1: "45%", h2: "55%" },
                { h1: "35%", h2: "50%" }, { h1: "60%", h2: "70%" },
                { h1: "50%", h2: "60%" }, { h1: "55%", h2: "65%" },
                { h1: "70%", h2: "80%" },
              ].map((bar, i) => (
                <div key={i} style={{ flex: 1, display: "flex", alignItems: "flex-end", gap: "3px", height: "100%" }}>
                  <div style={{ flex: 1, height: bar.h2, backgroundColor: "#E5E7EB", borderRadius: "4px 4px 0 0" }} />
                  <div style={{ flex: 1, height: bar.h1, backgroundColor: "#2D5A3D", borderRadius: "4px 4px 0 0" }} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: "#FFFFFF", borderRadius: "16px", padding: "24px", border: "1px solid #E5E7EB" }}>
            <h3 style={{ margin: "0 0 20px", fontSize: "1rem", fontWeight: "700", color: "#111827", fontFamily: "Sail, serif", fontStyle: "italic" }}>
              Security Pulse
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Shield size={16} color="#059669" />
                    <span style={{ fontSize: "13px", fontWeight: "600", color: "#111827" }}>Identity Verified</span>
                  </div>
                  <span style={{ fontSize: "13px", fontWeight: "800", color: "#111827" }}>94%</span>
                </div>
                <div style={{ width: "100%", height: "6px", backgroundColor: "#E5E7EB", borderRadius: "3px", overflow: "hidden" }}>
                  <div style={{ width: "94%", height: "100%", backgroundColor: "#059669", borderRadius: "3px" }} />
                </div>
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <Flag size={16} color="#D97706" />
                    <span style={{ fontSize: "13px", fontWeight: "600", color: "#111827" }}>Unusual Activity</span>
                  </div>
                  <span style={{ fontSize: "13px", fontWeight: "800", color: "#111827" }}>2.1%</span>
                </div>
                <div style={{ width: "100%", height: "6px", backgroundColor: "#E5E7EB", borderRadius: "3px", overflow: "hidden" }}>
                  <div style={{ width: "2.1%", height: "100%", backgroundColor: "#D97706", borderRadius: "3px" }} />
                </div>
              </div>
              <div style={{
                padding: "12px", backgroundColor: "#F9FAFB", borderRadius: "10px", marginTop: "4px",
              }}>
                <p style={{ margin: 0, fontSize: "12px", color: "#6B7280", lineHeight: "1.5" }}>
                  System health is optimal. No critical vulnerabilities detected in the last 24 hours.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
