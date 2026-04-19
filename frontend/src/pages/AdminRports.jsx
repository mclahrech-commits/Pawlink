import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Store,
  Stethoscope,
  LogOut,
  ChevronRight,
  CheckCircle,
  XCircle,
  Flag,
  User,
  Search,
  Bell,
  Settings,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import "@fontsource/manrope";
import "@fontsource/sail";
import { getUserAvatar } from "../utils/getImageUrl";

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

const STATUS_OPTIONS = ["all", "pending", "reviewed", "resolved", "rejected"];
const CATEGORY_OPTIONS = ["all", "user", "pet", "petshop", "listing", "other"];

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
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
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
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        fontFamily: "Manrope, sans-serif",
        backgroundColor: "#F0EDE6",
      }}
    >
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
            onClick={() => {
              setActiveNav(item.label);
              if (item.route) navigate(item.route);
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
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              objectFit: "cover",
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
                color: "rgba(255,255,255,0.7)",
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
              color: "white",
              cursor: "pointer",
            }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: "32px 36px", overflowY: "auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: "10px",
              backgroundColor: "rgba(255,255,255,0.8)",
              borderRadius: "100px",
              padding: "10px 18px",
            }}
          >
            <Search size={15} color="#aaa" />
            <input
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Filter by reason / details / target name..."
              style={{
                border: "none",
                background: "transparent",
                fontSize: "13px",
                color: "#2d3a2e",
                width: "100%",
              }}
            />
          </div>
          <button
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.8)",
              border: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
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
              backgroundColor: "rgba(255,255,255,0.8)",
              border: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Settings size={18} color="#3A5A40" />
          </button>
        </div>

        <h2
          style={{
            margin: "0 0 8px",
            fontSize: "2rem",
            fontWeight: "400",
            color: "#2d3a2e",
            fontFamily: "Sail, serif",
            fontStyle: "italic",
          }}
        >
          Flagged Reports
        </h2>
        <p style={{ margin: "0 0 18px", fontSize: "13px", color: "#8a9a8c" }}>
          Real-time report moderation with category, user, and status workflow.
        </p>

        <div
          style={{
            display: "flex",
            gap: "10px",
            flexWrap: "wrap",
            marginBottom: "18px",
          }}
        >
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              padding: "10px 12px",
              borderRadius: "10px",
              border: "1px solid #ddd",
            }}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s.toUpperCase()}
              </option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            style={{
              padding: "10px 12px",
              borderRadius: "10px",
              border: "1px solid #ddd",
            }}
          >
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        <div
          style={{
            display: "flex",
            gap: "12px",
            marginBottom: "18px",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              padding: "8px 14px",
              borderRadius: "100px",
              backgroundColor: "rgba(192,57,43,0.1)",
              color: "#c0392b",
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            Pending: {counts.pending}
          </span>
          <span
            style={{
              padding: "8px 14px",
              borderRadius: "100px",
              backgroundColor: "rgba(88,129,87,0.1)",
              color: "#3A5A40",
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            Reviewed: {counts.reviewed}
          </span>
          <span
            style={{
              padding: "8px 14px",
              borderRadius: "100px",
              backgroundColor: "rgba(58,90,64,0.1)",
              color: "#2d3a2e",
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            Resolved: {counts.resolved}
          </span>
          <span
            style={{
              padding: "8px 14px",
              borderRadius: "100px",
              backgroundColor: "rgba(120,0,0,0.1)",
              color: "#8b1d1d",
              fontSize: "12px",
              fontWeight: 700,
            }}
          >
            Rejected: {counts.rejected}
          </span>
        </div>

        {loading && <p style={{ color: "#666" }}>Loading reports...</p>}
        {error && <p style={{ color: "#c0392b" }}>{error}</p>}

        {!loading && !error && reports.length === 0 && (
          <p style={{ color: "#888" }}>No reports found for current filters.</p>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {reports.map((report) => {
            const isExpanded = expanded === report._id;
            const reportedName =
              report.reportedUser?.name || report.targetName || "Unknown";
            const reportedBy =
              report.reporter?.name || report.reporter?.email || "Unknown";
            const categoryLabel = (report.category || "other").toUpperCase();
            const profileRoute = report.reportedUser?._id
              ? `/profile/${report.reportedUser._id}`
              : "/profile";

            return (
              <div
                key={report._id}
                style={{
                  backgroundColor: "rgba(255,255,255,0.8)",
                  borderRadius: "14px",
                  border: "1px solid rgba(0,0,0,0.06)",
                }}
              >
                <div
                  onClick={() => setExpanded(isExpanded ? null : report._id)}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "2.4fr 2fr 1fr 80px",
                    gap: "12px",
                    padding: "14px 18px",
                    alignItems: "center",
                    cursor: "pointer",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <img
                      src={getUserAvatar(report.reportedUser)}
                      alt={reportedName}
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        objectFit: "cover",
                      }}
                    />
                    <div>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "13px",
                          fontWeight: 700,
                          color: "#2d3a2e",
                        }}
                      >
                        {reportedName}
                      </p>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "11px",
                          color: "#8a9a8c",
                        }}
                      >
                        Reported by {reportedBy}
                      </p>
                    </div>
                  </div>

                  <p
                    style={{
                      margin: 0,
                      fontSize: "12px",
                      color: "#5f6f60",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {report.reason}
                  </p>

                  <div>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "4px 10px",
                        borderRadius: "20px",
                        fontSize: "10px",
                        fontWeight: 700,
                        color: "#3A5A40",
                        backgroundColor: "rgba(88,129,87,0.1)",
                      }}
                    >
                      {categoryLabel}
                    </span>
                    <p
                      style={{
                        margin: "6px 0 0",
                        fontSize: "10px",
                        color: "#8a9a8c",
                        textTransform: "uppercase",
                      }}
                    >
                      {report.status}
                    </p>
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <ChevronRight
                      size={15}
                      color="#aaa"
                      style={{
                        transform: isExpanded ? "rotate(90deg)" : "rotate(0)",
                        transition: "transform 0.2s",
                      }}
                    />
                  </div>
                </div>

                {isExpanded && (
                  <div
                    style={{
                      borderTop: "1px solid rgba(0,0,0,0.06)",
                      padding: "14px 18px 18px",
                    }}
                  >
                    <p
                      style={{
                        margin: "0 0 10px",
                        fontSize: "12px",
                        color: "#4a5a4b",
                      }}
                    >
                      {report.details || report.reason}
                    </p>
                    <div
                      style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
                    >
                      <button
                        onClick={() => navigate(profileRoute)}
                        style={{
                          border: "1px solid #d5ddd6",
                          background: "white",
                          color: "#3A5A40",
                          borderRadius: "100px",
                          padding: "8px 14px",
                          fontSize: "12px",
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          cursor: "pointer",
                        }}
                      >
                        <ExternalLink size={13} /> View Profile
                      </button>
                      <button
                        onClick={() =>
                          handleStatusUpdate(report._id, "reviewed")
                        }
                        style={{
                          border: "none",
                          background: "rgba(88,129,87,0.14)",
                          color: "#3A5A40",
                          borderRadius: "100px",
                          padding: "8px 14px",
                          fontSize: "12px",
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          cursor: "pointer",
                        }}
                      >
                        <CheckCircle size={13} /> Mark Reviewed
                      </button>
                      <button
                        onClick={() =>
                          handleStatusUpdate(report._id, "resolved")
                        }
                        style={{
                          border: "none",
                          background: "rgba(45,58,46,0.14)",
                          color: "#2d3a2e",
                          borderRadius: "100px",
                          padding: "8px 14px",
                          fontSize: "12px",
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          cursor: "pointer",
                        }}
                      >
                        <CheckCircle size={13} /> Resolve
                      </button>
                      <button
                        onClick={() =>
                          handleStatusUpdate(report._id, "rejected")
                        }
                        style={{
                          border: "none",
                          background: "rgba(192,57,43,0.1)",
                          color: "#c0392b",
                          borderRadius: "100px",
                          padding: "8px 14px",
                          fontSize: "12px",
                          fontWeight: 700,
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          cursor: "pointer",
                        }}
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
