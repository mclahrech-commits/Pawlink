import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Store,
  Stethoscope,
  BarChart2,
  LogOut,
  Search,
  Bell,
  Settings,
  ShieldCheck,
  Flag,
  User,
  TrendingUp,
} from "lucide-react";
import "@fontsource/manrope";
import "@fontsource/sail";

const NAV_ITEMS = [
  { icon: <LayoutDashboard size={17} />, label: "Overview", route: "/admin" },
  {
    icon: <Users size={17} />,
    label: "User Management",
    route: "/admin/users",
  },
  { icon: <Store size={17} />, label: "Shops", route: "/admin/shops" },
  { icon: <Stethoscope size={17} />, label: "Vets", route: "/admin/vets" },
  {
    icon: <ShieldCheck size={17} />,
    label: "Verification",
    route: "/admin/verification",
  },
  { icon: <User size={17} />, label: "Profile", route: "/admin/profile" },
  {
    icon: <Flag size={17} />,
    label: "Flagged Reports",
    route: "/admin/reports",
  },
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
  const [, setLoading] = useState(true);
  const [activeNav, setActiveNav] = useState("Overview");

  // Load admin data — identical to ReportsManagement
  useEffect(() => {
    const loadAdmin = () => {
      try {
        const cached = localStorage.getItem("user");
        if (cached) {
          const parsed = JSON.parse(cached);
          const rawPhoto =
            parsed.photo ||
            parsed.avatar ||
            parsed.profilePicture ||
            parsed.profileImage ||
            parsed.image ||
            parsed.picture ||
            parsed.img ||
            parsed.userPhoto ||
            "";
          const photoUrl = rawPhoto
            ? rawPhoto.startsWith("http")
              ? rawPhoto
              : `http://localhost:3000/${rawPhoto.replace(/^\//, "")}`
            : "/vet-default.jpg";
          setAdmin({
            name:
              parsed.name ||
              parsed.username ||
              parsed.email ||
              parsed.fullName ||
              "Admin",
            role:
              parsed.role || parsed.type || parsed.userType || "Super Admin",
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
              payload.photo ||
              payload.avatar ||
              payload.profilePicture ||
              payload.profileImage ||
              payload.image ||
              "";
            const photoUrl = rawPhoto
              ? rawPhoto.startsWith("http")
                ? rawPhoto
                : `http://localhost:3000/${rawPhoto.replace(/^\//, "")}`
              : "/vet-default.jpg";
            setAdmin({
              name:
                payload.name ||
                payload.username ||
                payload.email ||
                payload.fullName ||
                "Admin",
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

  // Fetch summary stats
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
          fetch("http://localhost:3000/api/admin/reports?status=pending&limit=1", {
            headers,
          })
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

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        fontFamily: "Manrope, sans-serif",
        backgroundColor: "#F0EDE6",
      }}
    >
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        .nav-btn:hover { background-color: rgba(88,129,87,0.12) !important; }
        .dash-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(58,90,64,0.1); }
        * { box-sizing: border-box; }
        input:focus { outline: none; }
      `}</style>

      {/* SIDEBAR */}
      <aside
        style={{
          width: "240px",
          flexShrink: 0,
          background:
            "linear-gradient(160deg, #3A5A40 0%, #588157 60%, #A3B18A 100%)",
          display: "flex",
          flexDirection: "column",
          padding: "28px 16px",
          gap: "6px",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "0 8px",
            marginBottom: "28px",
          }}
        >
          <div
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "50%",
              overflow: "hidden",
              border: "2px solid rgba(255,255,255,0.4)",
              flexShrink: 0,
            }}
          >
            <img
              src="/logo.jpg"
              alt="logo"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <h1
            style={{
              margin: 0,
              fontSize: "1.5rem",
              fontWeight: "400",
              color: "white",
              fontFamily: "Sail, serif",
              fontStyle: "italic",
            }}
          >
            Pawlink
          </h1>
        </div>

        {NAV_ITEMS.map((item) => (
          <button
            key={item.label}
            className="nav-btn"
            onClick={() => {
              setActiveNav(item.label);
              navigate(item.route);
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "11px 14px",
              borderRadius: "12px",
              border: "none",
              cursor: "pointer",
              fontFamily: "Manrope, sans-serif",
              fontSize: "13px",
              fontWeight: "600",
              textAlign: "left",
              transition: "background-color 0.2s",
              backgroundColor:
                activeNav === item.label
                  ? "rgba(255,255,255,0.22)"
                  : "transparent",
              color: "white",
            }}
          >
            {item.icon} {item.label}
          </button>
        ))}

        <div style={{ flex: 1, minHeight: "24px" }} />
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 10px",
            borderTop: "1px solid rgba(255,255,255,0.15)",
          }}
        >
          <img
            src={admin.photo}
            alt="admin"
            onError={(e) => {
              e.target.src = "/vet-default.jpg";
            }}
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              objectFit: "cover",
              border: "2px solid rgba(255,255,255,0.4)",
            }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                margin: 0,
                fontSize: "13px",
                fontWeight: "700",
                color: "white",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {admin.name}
            </p>
            <p
              style={{
                margin: 0,
                fontSize: "11px",
                color: "rgba(255,255,255,0.6)",
              }}
            >
              {admin.role}
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "rgba(255,255,255,0.6)",
              padding: "4px",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "white")}
            onMouseLeave={(e) =>
              (e.currentTarget.style.color = "rgba(255,255,255,0.6)")
            }
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          padding: "32px 36px",
          overflowY: "auto",
        }}
      >
        {/* Topbar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "32px",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: "10px",
              backgroundColor: "rgba(255,255,255,0.7)",
              borderRadius: "100px",
              padding: "10px 18px",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
          >
            <Search size={15} color="#aaa" />
            <input
              placeholder="Search..."
              readOnly
              style={{
                border: "none",
                background: "transparent",
                fontSize: "13px",
                color: "#2d3a2e",
                width: "100%",
                fontFamily: "Manrope, sans-serif",
              }}
            />
          </div>
          <button
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.7)",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Bell size={18} color="#3A5A40" />
          </button>
          <button
            onClick={() => navigate("/admin/profile")}
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.7)",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Settings size={18} color="#3A5A40" />
          </button>
        </div>

        {/* Heading */}
        <div
          style={{
            marginBottom: "24px",
            animation: "fadeUp 0.4s ease forwards",
            opacity: 0,
            flexShrink: 0,
          }}
        >
          <h2
            style={{
              margin: "0 0 4px",
              fontSize: "2rem",
              fontWeight: "400",
              color: "#2d3a2e",
              fontFamily: "Sail, serif",
              fontStyle: "italic",
            }}
          >
            Dashboard
          </h2>
          <p style={{ margin: 0, fontSize: "13px", color: "#8a9a8c" }}>
            Welcome back, {admin.name}. Here's what's happening today.
          </p>
        </div>

        {/* Stats Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: "16px",
            marginBottom: "32px",
            animation: "fadeUp 0.4s ease forwards",
            animationDelay: "0.05s",
            opacity: 0,
          }}
        >
          {[
            {
              label: "Total Users",
              value: stats.users,
              color: "#3A5A40",
              bg: "rgba(88,129,87,0.1)",
              icon: <Users size={20} />,
              route: "/admin/users",
            },
            {
              label: "Pending Shops",
              value: stats.shops,
              color: "#f57c00",
              bg: "rgba(245,124,0,0.1)",
              icon: <Store size={20} />,
              route: "/admin/verification",
            },
            {
              label: "Pending Vets",
              value: stats.vets,
              color: "#388e3c",
              bg: "rgba(56,142,60,0.1)",
              icon: <Stethoscope size={20} />,
              route: "/admin/verification",
            },
            {
              label: "Flagged Reports",
              value: stats.flagged,
              color: "#c0392b",
              bg: "rgba(192,57,43,0.1)",
              icon: <Flag size={20} />,
              route: "/admin/reports",
            },
          ].map((s) => (
            <div
              key={s.label}
              className="dash-card"
              onClick={() => navigate(s.route)}
              style={{
                backgroundColor: "rgba(255,255,255,0.72)",
                backdropFilter: "blur(8px)",
                borderRadius: "16px",
                padding: "24px",
                border: "1px solid rgba(255,255,255,0.9)",
                boxShadow: "0 2px 12px rgba(58,90,64,0.06)",
                cursor: "pointer",
                transition: "all 0.3s ease",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "12px",
                }}
              >
                <span
                  style={{
                    color: s.color,
                    backgroundColor: s.bg,
                    padding: "8px",
                    borderRadius: "12px",
                  }}
                >
                  {s.icon}
                </span>
                <TrendingUp
                  size={16}
                  color={s.color}
                  style={{ opacity: 0.5 }}
                />
              </div>
              <p
                style={{
                  margin: "0 0 4px",
                  fontSize: "28px",
                  fontWeight: "800",
                  color: s.color,
                }}
              >
                {s.value}
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  color: "#8a9a8c",
                  fontWeight: "600",
                }}
              >
                {s.label}
              </p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            marginBottom: "32px",
            animation: "fadeUp 0.4s ease forwards",
            animationDelay: "0.1s",
            opacity: 0,
            flexWrap: "wrap",
          }}
        >
          <button
            onClick={() => navigate("/admin/verification")}
            style={{
              padding: "12px 24px",
              borderRadius: "100px",
              border: "none",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "700",
              fontFamily: "Manrope, sans-serif",
              backgroundColor: "#3A5A40",
              color: "white",
              transition: "all 0.15s",
            }}
          >
            <ShieldCheck
              size={15}
              style={{
                marginRight: "6px",
                display: "inline",
                verticalAlign: "text-bottom",
              }}
            />{" "}
            Review Verifications
          </button>
          <button
            onClick={() => navigate("/admin/reports")}
            style={{
              padding: "12px 24px",
              borderRadius: "100px",
              border: "none",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "700",
              fontFamily: "Manrope, sans-serif",
              backgroundColor: "rgba(255,255,255,0.7)",
              color: "#3A5A40",
              transition: "all 0.15s",
            }}
          >
            <Flag
              size={15}
              style={{
                marginRight: "6px",
                display: "inline",
                verticalAlign: "text-bottom",
              }}
            />{" "}
            View Flagged Reports
          </button>
          <button
            onClick={() => navigate("/admin/users")}
            style={{
              padding: "12px 24px",
              borderRadius: "100px",
              border: "none",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "700",
              fontFamily: "Manrope, sans-serif",
              backgroundColor: "rgba(255,255,255,0.7)",
              color: "#3A5A40",
              transition: "all 0.15s",
            }}
          >
            <Users
              size={15}
              style={{
                marginRight: "6px",
                display: "inline",
                verticalAlign: "text-bottom",
              }}
            />{" "}
            Manage Users
          </button>
        </div>

        {/* Info cards row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "20px",
            animation: "fadeUp 0.4s ease forwards",
            animationDelay: "0.15s",
            opacity: 0,
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(255,255,255,0.72)",
              backdropFilter: "blur(8px)",
              borderRadius: "16px",
              padding: "24px",
              border: "1px solid rgba(255,255,255,0.9)",
              boxShadow: "0 2px 12px rgba(58,90,64,0.06)",
            }}
          >
            <h3
              style={{
                margin: "0 0 16px",
                fontSize: "1rem",
                fontWeight: "700",
                color: "#2d3a2e",
              }}
            >
              System Status
            </h3>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                <div
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    backgroundColor: "#34a83c",
                  }}
                />
                <span style={{ fontSize: "13px", color: "#6a7a6c" }}>
                  API Server Online
                </span>
              </div>
              <div
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                <div
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    backgroundColor: "#34a83c",
                  }}
                />
                <span style={{ fontSize: "13px", color: "#6a7a6c" }}>
                  Database Connected
                </span>
              </div>
              <div
                style={{ display: "flex", alignItems: "center", gap: "10px" }}
              >
                <div
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    backgroundColor: "#f59e0b",
                  }}
                />
                <span style={{ fontSize: "13px", color: "#6a7a6c" }}>
                  Email Service (Backup)
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "rgba(255,255,255,0.72)",
              backdropFilter: "blur(8px)",
              borderRadius: "16px",
              padding: "24px",
              border: "1px solid rgba(255,255,255,0.9)",
              boxShadow: "0 2px 12px rgba(58,90,64,0.06)",
            }}
          >
            <h3
              style={{
                margin: "0 0 16px",
                fontSize: "1rem",
                fontWeight: "700",
                color: "#2d3a2e",
              }}
            >
              Quick Links
            </h3>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {[
                { label: "Edit Profile", route: "/admin/profile" },
                { label: "User Management", route: "/admin/users" },
                { label: "Verification Queue", route: "/admin/verification" },
                { label: "Flagged Reports", route: "/admin/reports" },
              ].map((link) => (
                <button
                  key={link.label}
                  onClick={() => navigate(link.route)}
                  style={{
                    textAlign: "left",
                    padding: "10px 14px",
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: "rgba(88,129,87,0.06)",
                    color: "#3A5A40",
                    fontFamily: "Manrope, sans-serif",
                    fontSize: "13px",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "background-color 0.15s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor =
                      "rgba(88,129,87,0.12)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor =
                      "rgba(88,129,87,0.06)")
                  }
                >
                  {link.label} →
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
