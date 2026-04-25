import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, Store, Stethoscope, LogOut, Search, Bell, Settings,
  ShieldCheck, Flag, User, TrendingUp, ArrowUpRight, Zap, Activity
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

const RECENT_ACTIVITIES = [
  { id: 1, type: "shop", text: "New Shop Verified", sub: "Pawsome Treats was approved for listing", time: "2 mins ago", color: "#2D5A3D" },
  { id: 2, type: "system", text: "System Backup", sub: "Cloud database backup completed successfully", time: "45 mins ago", color: "#588157" },
  { id: 3, type: "flag", text: "Flagged Review", sub: "A review on 'Happy Tail Vets' needs manual check", time: "2 hours ago", color: "#F59E0B" },
  { id: 4, type: "partnership", text: "New Partnership", sub: "Global Pet Care signed a Tier 1 agreement", time: "5 hours ago", color: "#3B82F6" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState({
    name: "Admin",
    role: "Super Admin",
    photo: "/vet-default.jpg",
  });
  const [stats, setStats] = useState({
    users: 0,
    shops: 0,
    vets: 0,
    pending: 0,
    flagged: 0,
  });
  const [loading, setLoading] = useState(true);
  const [activeNav, setActiveNav] = useState("Overview");

  useEffect(() => {
    const loadAdmin = () => {
      try {
        const cached = localStorage.getItem("user");
        if (cached) {
          const parsed = JSON.parse(cached);
          const rawPhoto =
            parsed.photo || parsed.avatar || parsed.profilePicture ||
            parsed.profileImage || parsed.image || parsed.picture ||
            parsed.img || parsed.userPhoto || "";
          const photoUrl = rawPhoto
            ? rawPhoto.startsWith("http")
              ? rawPhoto
              : `http://localhost:3000/${rawPhoto.replace(/^\//, "")}`
            : "/vet-default.jpg";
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
            const rawPhoto =
              payload.photo || payload.avatar || payload.profilePicture ||
              payload.profileImage || payload.image || "";
            const photoUrl = rawPhoto
              ? rawPhoto.startsWith("http")
                ? rawPhoto
                : `http://localhost:3000/${rawPhoto.replace(/^\//, "")}`
              : "/vet-default.jpg";
            setAdmin({
              name: payload.name || payload.username || payload.email || payload.fullName || "Admin",
              role: payload.role || payload.type || "Super Admin",
              photo: photoUrl,
            });
          } catch (e) {
            console.log("Token decode failed", e);
          }
        }
      } catch (err) {
        console.error("Error loading admin:", err);
      }
    };
    loadAdmin();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/admin/login");
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        const [usersRes, shopsRes, vetsRes, reportsRes] = await Promise.all([
          fetch("http://localhost:3000/api/admin/users", { headers })
            .then((r) => (r.ok ? r.json() : { data: [] }))
            .catch(() => ({ data: [] })),
          fetch("http://localhost:3000/api/admin/petshops/pending", { headers })
            .then((r) => (r.ok ? r.json() : { data: [] }))
            .catch(() => ({ data: [] })),
          fetch("http://localhost:3000/api/admin/vets/pending", { headers })
            .then((r) => (r.ok ? r.json() : { data: [] }))
            .catch(() => ({ data: [] })),
          fetch("http://localhost:3000/api/admin/reports?status=pending&limit=1", { headers })
            .then((r) => (r.ok ? r.json() : { pagination: { totalRecords: 0 } }))
            .catch(() => ({ pagination: { totalRecords: 0 } })),
        ]);

        setStats({
          users: Array.isArray(usersRes.data) ? usersRes.data.length : 0,
          shops: Array.isArray(shopsRes.data) ? shopsRes.data.length : 0,
          vets: Array.isArray(vetsRes.data) ? vetsRes.data.length : 0,
          pending:
            (Array.isArray(shopsRes.data) ? shopsRes.data.length : 0) +
            (Array.isArray(vetsRes.data) ? vetsRes.data.length : 0),
          flagged: reportsRes?.pagination?.totalRecords || 0,
        });
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    {
      label: "Total Users",
      value: stats.users,
      trend: "+12%",
      icon: Users,
      color: "#2D5A3D",
      bg: "#E8F5E9",
      route: "/admin/users",
    },
    {
      label: "Active Shops",
      value: stats.shops,
      trend: "+4.2%",
      icon: Store,
      color: "#2D5A3D",
      bg: "#E8F5E9",
      route: "/shop",
    },
    {
      label: "Verifications",
      value: stats.pending,
      trend: stats.pending > 0 ? "Action Needed" : "All Clear",
      icon: ShieldCheck,
      color: stats.pending > 0 ? "#DC2626" : "#2D5A3D",
      bg: stats.pending > 0 ? "#FEF2F2" : "#E8F5E9",
      route: "/admin/verification",
    },
    {
      label: "Flagged Reports",
      value: stats.flagged,
      trend: "+2.4%",
      icon: Flag,
      color: "#2D5A3D",
      bg: "#E8F5E9",
      route: "/admin/reports",
    },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "Manrope, sans-serif", backgroundColor: "#F5F3EE" }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .nav-item:hover { background-color: #F3F4F6; }
        .stat-card { transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .stat-card:hover { transform: translateY(-4px); box-shadow: 0 20px 40px rgba(45, 90, 61, 0.12); }
        .activity-item { transition: background-color 0.2s; }
        .activity-item:hover { background-color: #F9FAFB; }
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
              placeholder="Search analytics, users or logs..."
              readOnly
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

        <div style={{ marginBottom: "32px", animation: "fadeUp 0.5s ease forwards", opacity: 0 }}>
          <h2 style={{ margin: "0 0 6px", fontSize: "2.25rem", fontWeight: "400", color: "#111827", fontFamily: "Sail, serif", fontStyle: "italic" }}>
            Dashboard Overview
          </h2>
          <p style={{ margin: 0, fontSize: "14px", color: "#6B7280", fontWeight: "500" }}>
            Welcome back, {admin.name}. Here is what's happening with the Pawlink ecosystem today.
          </p>
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "20px",
          marginBottom: "32px", animation: "fadeUp 0.5s ease forwards", animationDelay: "0.1s", opacity: 0,
        }}>
          {statCards.map((s) => (
            <div
              key={s.label}
              className="stat-card"
              onClick={() => navigate(s.route)}
              style={{
                backgroundColor: "#FFFFFF", borderRadius: "16px", padding: "24px",
                border: "1px solid #E5E7EB", cursor: "pointer", position: "relative", overflow: "hidden",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                <div style={{
                  width: "40px", height: "40px", borderRadius: "10px",
                  backgroundColor: s.bg, display: "flex", alignItems: "center", justifyContent: "center", color: s.color,
                }}>
                  <s.icon size={20} />
                </div>
                <span style={{
                  fontSize: "11px", fontWeight: "700",
                  color: s.trend.includes("Action") || s.trend.includes("-") ? "#DC2626" : "#16A34A",
                  backgroundColor: s.trend.includes("Action") || s.trend.includes("-") ? "#FEF2F2" : "#F0FDF4",
                  padding: "4px 8px", borderRadius: "6px",
                }}>
                  {s.trend}
                </span>
              </div>
              <p style={{ margin: "0 0 4px", fontSize: "28px", fontWeight: "800", color: "#111827", letterSpacing: "-0.02em" }}>
                {loading ? "—" : s.value}
              </p>
              <p style={{ margin: 0, fontSize: "12px", color: "#9CA3AF", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                {s.label}
              </p>
            </div>
          ))}
        </div>

        <div style={{
          display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px",
          marginBottom: "32px", animation: "fadeUp 0.5s ease forwards", animationDelay: "0.2s", opacity: 0,
        }}>
          <div style={{ backgroundColor: "#FFFFFF", borderRadius: "16px", padding: "28px", border: "1px solid #E5E7EB" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "24px" }}>
              <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700", color: "#111827", fontFamily: "Sail, serif", fontStyle: "italic" }}>
                Platform Health
              </h3>
              <div style={{ display: "flex", gap: "8px" }}>
                <span style={{ padding: "4px 12px", borderRadius: "6px", fontSize: "11px", fontWeight: "700", backgroundColor: "#2D5A3D", color: "#FFFFFF" }}>Daily</span>
                <span style={{ padding: "4px 12px", borderRadius: "6px", fontSize: "11px", fontWeight: "700", backgroundColor: "#F3F4F6", color: "#9CA3AF" }}>Weekly</span>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", height: "180px", gap: "12px", padding: "0 8px" }}>
              {[
                { day: "MON", height: "45%" }, { day: "TUE", height: "65%" },
                { day: "WED", height: "55%" }, { day: "THU", height: "85%" },
                { day: "FRI", height: "60%" }, { day: "SAT", height: "75%" },
                { day: "SUN", height: "50%" },
              ].map((bar) => (
                <div key={bar.day} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "100%", height: bar.height, backgroundColor: "#2D5A3D", borderRadius: "8px 8px 0 0", opacity: 0.9 }} />
                  <span style={{ fontSize: "10px", fontWeight: "700", color: "#9CA3AF" }}>{bar.day}</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: "#FFFFFF", borderRadius: "16px", padding: "28px", border: "1px solid #E5E7EB" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
              <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700", color: "#111827", fontFamily: "Sail, serif", fontStyle: "italic" }}>
                Recent Activity
              </h3>
              <button style={{ fontSize: "11px", fontWeight: "700", color: "#2D5A3D", background: "none", border: "none", cursor: "pointer" }}>
                View All
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {RECENT_ACTIVITIES.map((activity) => (
                <div key={activity.id} className="activity-item" style={{ display: "flex", gap: "12px", padding: "8px", borderRadius: "10px" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: activity.color, marginTop: "6px", flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: "0 0 2px", fontSize: "13px", fontWeight: "700", color: "#111827" }}>{activity.text}</p>
                    <p style={{ margin: "0 0 4px", fontSize: "12px", color: "#6B7280", lineHeight: "1.4" }}>{activity.sub}</p>
                    <p style={{ margin: 0, fontSize: "11px", color: "#9CA3AF", fontWeight: "500" }}>{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{
          backgroundColor: "#FFFFFF", borderRadius: "16px", padding: "28px", border: "1px solid #E5E7EB",
          display: "flex", alignItems: "center", justifyContent: "space-between",
          animation: "fadeUp 0.5s ease forwards", animationDelay: "0.3s", opacity: 0,
        }}>
          <div>
            <h3 style={{ margin: "0 0 6px", fontSize: "1rem", fontWeight: "700", color: "#111827" }}>
              New Platform Update v2.4
            </h3>
            <p style={{ margin: 0, fontSize: "13px", color: "#6B7280" }}>
              Explore the new vet scheduling interface and real-time inventory tracking for partner shops.
            </p>
          </div>
          <button
            onClick={() => navigate("/admin/verification")}
            style={{
              padding: "10px 20px", borderRadius: "10px", border: "none",
              backgroundColor: "#2D5A3D", color: "#FFFFFF", fontSize: "13px",
              fontWeight: "700", cursor: "pointer", fontFamily: "Manrope, sans-serif", transition: "all 0.2s",
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#1F3D2A"}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#2D5A3D"}
          >
            Explore Features
          </button>
        </div>
      </main>
    </div>
  );
}
