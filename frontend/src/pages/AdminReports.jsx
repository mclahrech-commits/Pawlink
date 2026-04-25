import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, Store, Stethoscope, LogOut, ChevronRight,
  CheckCircle, XCircle, Flag, User, Search, Bell, Settings,
  ExternalLink, ShieldCheck, Filter, AlertCircle, Clock
} from "lucide-react";
import "@fontsource/manrope";
import "@fontsource/sail";
import { getUserAvatar } from "../utils/getImageUrl";
import CustomDropdown from "../components/CustomDropdown";

const NAV_ITEMS = [
  { icon: <LayoutDashboard size={18} />, label: "Overview", route: "/admin" },
  { icon: <Users size={18} />, label: "User Management", route: "/admin/users" },
  { icon: <Store size={18} />, label: "Shops", route: "/shop" },
  { icon: <Stethoscope size={18} />, label: "Vets", route: "/vets" },
  { icon: <ShieldCheck size={18} />, label: "Verification", route: "/admin/verification" },
  { icon: <User size={18} />, label: "Profile", route: "/admin/profile" },
  { icon: <Flag size={18} />, label: "Flagged Reports", route: "/admin/reports" },
];

const STATUS_OPTIONS = ["all", "pending", "reviewed", "resolved", "rejected"];
const CATEGORY_OPTIONS = ["all", "user", "pet", "petshop", "listing", "other"];

const STATUS_STYLES = {
  pending: { bg: "#FEF3C7", color: "#D97706", label: "PENDING" },
  reviewed: { bg: "#DBEAFE", color: "#2563EB", label: "REVIEWED" },
  resolved: { bg: "#D1FAE5", color: "#059669", label: "RESOLVED" },
  rejected: { bg: "#FEF2F2", color: "#DC2626", label: "REJECTED" },
};

const AdminReports = () => {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState("Flagged Reports");
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [userSearch, setUserSearch] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [admin, setAdmin] = useState({
    name: "Admin",
    role: "Super Admin",
    photo: "/default-avatar.jpg",
  });

  const loadAdmin = useCallback(() => {
    try {
      const cached = localStorage.getItem("user");
      if (!cached) return;
      const parsed = JSON.parse(cached);
      setAdmin({
        name: parsed.name || parsed.username || parsed.email || "Admin",
        role: parsed.role || "admin",
        photo: getUserAvatar(parsed),
      });
    } catch (err) {
      console.error("Error loading admin:", err);
    }
  }, []);

  const fetchReports = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("No token. Please log in as admin.");
      setLoading(false);
      return;
    }
    try {
      const qs = new URLSearchParams();
      if (statusFilter !== "all") qs.set("status", statusFilter);
      if (categoryFilter !== "all") qs.set("category", categoryFilter);
      if (userSearch.trim()) qs.set("search", userSearch.trim());
      qs.set("limit", "200");

      const res = await fetch(
        `http://localhost:3000/api/admin/reports?${qs.toString()}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/admin/login");
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch reports");
      }

      setReports(Array.isArray(data.data) ? data.data : []);
      setError(null);
    } catch (err) {
      setError(err.message || "Failed to fetch reports");
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, navigate, statusFilter, userSearch]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  useEffect(() => {
    let isActive = true;
    let inFlight = false;
    let pollId;

    const pollReports = async () => {
      if (!isActive || inFlight) return;
      inFlight = true;
      try {
        await fetchReports();
      } finally {
        inFlight = false;
        if (isActive) {
          pollId = window.setTimeout(pollReports, 20000);
        }
      }
    };

    setLoading(true);
    pollReports();

    return () => {
      isActive = false;
      if (pollId) {
        window.clearTimeout(pollId);
      }
    };
  }, [fetchReports]);

  const handleStatusUpdate = async (reportId, nextStatus) => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/admin/login");
      return;
    }
    try {
      const res = await fetch(
        `http://localhost:3000/api/admin/reports/${reportId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: nextStatus }),
        },
      );

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update report");
      }

      setReports((prev) =>
        prev.map((r) => (r._id === reportId ? data.data : r)),
      );
    } catch (err) {
      alert(err.message || "Failed to update report status");
    }
  };

  const counts = useMemo(
    () => ({
      pending: reports.filter((r) => r.status === "pending").length,
      reviewed: reports.filter((r) => r.status === "reviewed").length,
      resolved: reports.filter((r) => r.status === "resolved").length,
      rejected: reports.filter((r) => r.status === "rejected").length,
    }),
    [reports],
  );

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/admin/login");
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "Manrope, sans-serif", backgroundColor: "#F5F3EE" }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .nav-item:hover { background-color: #F3F4F6; }
        .report-card { transition: all 0.3s ease; }
        .report-card:hover { box-shadow: 0 12px 24px rgba(0,0,0,0.06); }
        input:focus, select:focus { outline: none; }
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
                onClick={() => { setActiveNav(item.label); if (item.route) navigate(item.route); }}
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
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Filter by reason / details / target name..."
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
        </div>

        <div style={{ marginBottom: "28px", animation: "fadeUp 0.5s ease forwards", opacity: 0 }}>
          <h2 style={{ margin: "0 0 6px", fontSize: "2.25rem", fontWeight: "400", color: "#111827", fontFamily: "Sail, serif", fontStyle: "italic" }}>
            Flagged Reports
          </h2>
          <p style={{ margin: 0, fontSize: "14px", color: "#6B7280", fontWeight: "500" }}>
            Real-time report moderation with category, user, and status workflow.
          </p>
        </div>

        <div style={{
          display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "24px",
          animation: "fadeUp 0.5s ease forwards", animationDelay: "0.1s", opacity: 0,
        }}>
          <div style={{ width: '180px' }}>
            <CustomDropdown
              value={statusFilter}
              onChange={(val) => setStatusFilter(val)}
              options={STATUS_OPTIONS.map(s => ({ value: s, label: s === "all" ? "All Statuses" : s.charAt(0).toUpperCase() + s.slice(1) }))}
              icon={<Filter size={14} color="#6B7280" />}
            />
          </div>
          <div style={{ width: '180px' }}>
            <CustomDropdown
              value={categoryFilter}
              onChange={(val) => setCategoryFilter(val)}
              options={CATEGORY_OPTIONS.map(c => ({ value: c, label: c === "all" ? "All Categories" : c.charAt(0).toUpperCase() + c.slice(1) }))}
              icon={<Filter size={14} color="#6B7280" />}
            />
          </div>
          <div style={{ flex: 1 }} />
          {[
            { label: "Pending", value: counts.pending, color: "#D97706", bg: "#FEF3C7" },
            { label: "Reviewed", value: counts.reviewed, color: "#2563EB", bg: "#DBEAFE" },
            { label: "Resolved", value: counts.resolved, color: "#059669", bg: "#D1FAE5" },
            { label: "Rejected", value: counts.rejected, color: "#DC2626", bg: "#FEF2F2" },
          ].map((c) => (
            <div key={c.label} style={{
              display: "flex", alignItems: "center", gap: "8px",
              padding: "6px 14px", borderRadius: "100px", backgroundColor: c.bg,
            }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: c.color }} />
              <span style={{ fontSize: "12px", fontWeight: "700", color: c.color }}>
                {c.label}: {c.value}
              </span>
            </div>
          ))}
        </div>

        {loading && (
          <div style={{ textAlign: "center", padding: "48px", color: "#9CA3AF", animation: "fadeUp 0.4s ease forwards" }}>
            <Clock size={32} style={{ marginBottom: "12px", opacity: 0.3 }} />
            <p style={{ margin: 0, fontSize: "14px" }}>Loading reports...</p>
          </div>
        )}

        {error && (
          <div style={{
            backgroundColor: "#FEF2F2", border: "1px solid #FECACA", padding: "16px",
            borderRadius: "12px", marginBottom: "20px", color: "#DC2626", fontSize: "13px",
            animation: "fadeUp 0.4s ease forwards", opacity: 0,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <AlertCircle size={16} />
              {error}
            </div>
          </div>
        )}

        {!loading && !error && reports.length === 0 && (
          <div style={{ textAlign: "center", padding: "48px", color: "#9CA3AF", animation: "fadeUp 0.4s ease forwards" }}>
            <Flag size={32} style={{ marginBottom: "12px", opacity: 0.3 }} />
            <p style={{ margin: 0, fontSize: "14px" }}>No reports found for current filters.</p>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "10px", animation: "fadeUp 0.5s ease forwards", animationDelay: "0.2s", opacity: 0 }}>
          {reports.map((report) => {
            const isExpanded = expanded === report._id;
            const reportedName = report.reportedUser?.name || report.targetName || "Unknown";
            const reportedBy = report.reporter?.name || report.reporter?.email || "Unknown";
            const categoryLabel = (report.category || "other").toUpperCase();
            const statusStyle = STATUS_STYLES[report.status] || STATUS_STYLES.pending;
            const profileRoute = report.reportedUser?._id ? `/profile/${report.reportedUser._id}` : "/profile";

            return (
              <div
                key={report._id}
                className="report-card"
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: "14px",
                  border: "1px solid #E5E7EB",
                  overflow: "hidden",
                }}
              >
                <div
                  onClick={() => setExpanded(isExpanded ? null : report._id)}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "2fr 2fr 1fr 100px 40px",
                    gap: "12px",
                    padding: "16px 20px",
                    alignItems: "center",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <img
                      src={getUserAvatar(report.reportedUser)}
                      alt={reportedName}
                      style={{ width: "40px", height: "40px", borderRadius: "50%", objectFit: "cover", border: "2px solid #F3F4F6" }}
                    />
                    <div>
                      <p style={{ margin: 0, fontSize: "13px", fontWeight: "700", color: "#111827" }}>
                        {reportedName}
                      </p>
                      <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#9CA3AF" }}>
                        Reported by {reportedBy}
                      </p>
                    </div>
                  </div>

                  <p style={{ margin: 0, fontSize: "12px", color: "#6B7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {report.reason}
                  </p>

                  <div>
                    <span style={{
                      display: "inline-block", padding: "4px 10px", borderRadius: "6px",
                      fontSize: "10px", fontWeight: "800", letterSpacing: "0.05em",
                      color: "#2D5A3D", backgroundColor: "#E8F5E9",
                    }}>
                      {categoryLabel}
                    </span>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <span style={{
                      display: "inline-block", padding: "4px 10px", borderRadius: "6px",
                      fontSize: "10px", fontWeight: "800", letterSpacing: "0.05em",
                      backgroundColor: statusStyle.bg, color: statusStyle.color,
                    }}>
                      {statusStyle.label}
                    </span>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <ChevronRight
                      size={16}
                      color="#9CA3AF"
                      style={{ transform: isExpanded ? "rotate(90deg)" : "rotate(0)", transition: "transform 0.2s" }}
                    />
                  </div>
                </div>

                {isExpanded && (
                  <div style={{ borderTop: "1px solid #F3F4F6", padding: "16px 20px 20px" }}>
                    <p style={{ margin: "0 0 14px", fontSize: "13px", color: "#4B5563", lineHeight: "1.6" }}>
                      {report.details || report.reason}
                    </p>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <button
                        onClick={() => navigate(profileRoute)}
                        style={{
                          border: "1px solid #E5E7EB", background: "#FFFFFF", color: "#374151",
                          borderRadius: "8px", padding: "8px 14px", fontSize: "12px", fontWeight: "700",
                          display: "flex", alignItems: "center", gap: "6px", cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#F9FAFB"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#FFFFFF"; }}
                      >
                        <ExternalLink size={13} /> View Profile
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(report._id, "reviewed")}
                        style={{
                          border: "none", background: "#DBEAFE", color: "#2563EB",
                          borderRadius: "8px", padding: "8px 14px", fontSize: "12px", fontWeight: "700",
                          display: "flex", alignItems: "center", gap: "6px", cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#BFDBFE"}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#DBEAFE"}
                      >
                        <CheckCircle size={13} /> Mark Reviewed
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(report._id, "resolved")}
                        style={{
                          border: "none", background: "#D1FAE5", color: "#059669",
                          borderRadius: "8px", padding: "8px 14px", fontSize: "12px", fontWeight: "700",
                          display: "flex", alignItems: "center", gap: "6px", cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#A7F3D0"}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#D1FAE5"}
                      >
                        <CheckCircle size={13} /> Resolve
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(report._id, "rejected")}
                        style={{
                          border: "none", background: "#FEF2F2", color: "#DC2626",
                          borderRadius: "8px", padding: "8px 14px", fontSize: "12px", fontWeight: "700",
                          display: "flex", alignItems: "center", gap: "6px", cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#FECACA"}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#FEF2F2"}
                      >
                        <XCircle size={13} /> Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default AdminReports;
