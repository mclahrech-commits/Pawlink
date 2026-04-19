import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, CircleCheck, Clock3, CircleX } from "lucide-react";
import "@fontsource/manrope";
import { getImageUrl } from "../utils/getImageUrl";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const STATUS_META = {
  pending: {
    label: "Pending",
    color: "#D4830A",
    bg: "#FFF5E5",
    Icon: Clock3,
  },
  approved: {
    label: "Approved",
    color: "#2F6B3A",
    bg: "#EAF8EE",
    Icon: CircleCheck,
  },
  rejected: {
    label: "Rejected",
    color: "#B3261E",
    bg: "#FDEDEC",
    Icon: CircleX,
  },
  cancelled: {
    label: "Cancelled",
    color: "#6C757D",
    bg: "#F4F5F7",
    Icon: CircleX,
  },
};

const statusMetaFor = (status) =>
  STATUS_META[String(status || "").toLowerCase()] || {
    label: "Unknown",
    color: "#6C757D",
    bg: "#F4F5F7",
    Icon: Clock3,
  };

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const MyAdoptionRequestsPage = () => {
  const navigate = useNavigate();
  const { requestId } = useParams();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requests, setRequests] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState("");

  useEffect(() => {
    const loadRequests = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }

        const response = await fetch(`${API_URL}/animals/my-requests`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || "Failed to load adoption requests");
        }

        const normalized = Array.isArray(data.data) ? data.data : [];
        setRequests(normalized);
      } catch (err) {
        setError(err.message || "Failed to load adoption requests");
      } finally {
        setLoading(false);
      }
    };

    loadRequests();
  }, [navigate]);

  useEffect(() => {
    if (!requests.length) {
      setSelectedRequestId("");
      return;
    }

    const routeSelected = requestId && requests.some((req) => req._id === requestId);
    if (routeSelected) {
      setSelectedRequestId(requestId);
      return;
    }

    const firstPending = requests.find((req) => req.status === "pending");
    setSelectedRequestId((firstPending || requests[0])._id);
  }, [requestId, requests]);

  const selectedRequest = useMemo(
    () => requests.find((req) => req._id === selectedRequestId) || null,
    [requests, selectedRequestId],
  );

  const openRequest = (id) => {
    setSelectedRequestId(id);
    navigate(`/my-adoption-requests/${id}`);
  };

  if (loading) {
    return (
      <div className="my-requests-page">
        <style>{styles}</style>
        <div className="requests-shell">
          <p className="state-text">Loading your adoption requests...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-requests-page">
        <style>{styles}</style>
        <div className="requests-shell">
          <p className="state-text error">{error}</p>
          <button className="primary-btn" onClick={() => navigate("/pets")}>
            Browse More Pets
          </button>
        </div>
      </div>
    );
  }

  if (!requests.length) {
    return (
      <div className="my-requests-page">
        <style>{styles}</style>
        <div className="requests-shell empty">
          <h2>No adoption requests yet</h2>
          <p>Your requests will appear here after you submit your first adoption form.</p>
          <button className="primary-btn" onClick={() => navigate("/pets")}>
            Browse More Pets
          </button>
        </div>
      </div>
    );
  }

  const statusMeta = statusMetaFor(selectedRequest?.status);
  const StatusIcon = statusMeta.Icon;

  return (
    <div className="my-requests-page">
      <style>{styles}</style>

      <div className="requests-shell">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>

        <h1>My Adoption Request Details</h1>
        <p className="subtitle">Track your submitted requests and current review status.</p>

        <div className="requests-grid">
          <aside className="requests-list">
            {requests.map((req) => {
              const meta = statusMetaFor(req.status);
              const isActive = req._id === selectedRequestId;
              const petName = req.pet?.name || "Unnamed pet";

              return (
                <button
                  key={req._id}
                  className={`request-item ${isActive ? "active" : ""}`}
                  onClick={() => openRequest(req._id)}
                >
                  <div className="request-item-head">
                    <strong>{petName}</strong>
                    <span style={{ color: meta.color }}>{meta.label}</span>
                  </div>
                  <span className="request-item-date">Submitted {formatDate(req.createdAt)}</span>
                </button>
              );
            })}
          </aside>

          <section className="request-detail">
            {selectedRequest && (
              <>
                <div className="pet-block">
                  <img
                    src={getImageUrl(selectedRequest.pet) || "/default-avatar.jpg"}
                    alt={selectedRequest.pet?.name || "Pet"}
                  />
                  <div>
                    <h2>{selectedRequest.pet?.name || "Unnamed pet"}</h2>
                    <p>
                      {(selectedRequest.pet?.breed || selectedRequest.pet?.species || "Unknown breed")} • {selectedRequest.pet?.status || "Status unavailable"}
                    </p>
                  </div>
                </div>

                <div className="status-pill" style={{ color: statusMeta.color, backgroundColor: statusMeta.bg }}>
                  <StatusIcon size={16} /> {statusMeta.label}
                </div>

                <div className="detail-grid">
                  <div className="detail-card">
                    <h3>Request Timeline</h3>
                    <p>
                      <Calendar size={14} /> Created: {formatDate(selectedRequest.createdAt)}
                    </p>
                    <p>
                      <Calendar size={14} /> Last update: {formatDate(selectedRequest.updatedAt)}
                    </p>
                  </div>

                  <div className="detail-card">
                    <h3>Your Application</h3>
                    <p>Home: {selectedRequest.homeType || "-"}</p>
                    <p>Experience: {selectedRequest.experience || "-"}</p>
                    <p>Other pets: {selectedRequest.hasOtherPets ? "Yes" : "No"}</p>
                  </div>
                </div>

                <div className="detail-card">
                  <h3>Your Message</h3>
                  <p>{selectedRequest.message || "No message submitted."}</p>
                </div>

                <div className="actions-row">
                  <button className="secondary-btn" onClick={() => navigate("/pets")}>
                    Browse More Pets
                  </button>
                  {selectedRequest.pet?._id && (
                    <button
                      className="primary-btn"
                      onClick={() => navigate(`/adopt/${selectedRequest.pet._id}`)}
                    >
                      Open This Pet
                    </button>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

const styles = `
  .my-requests-page {
    min-height: 100vh;
    background: radial-gradient(circle at 15% 20%, rgba(58,90,64,0.08), transparent 40%), #F5F2EC;
    padding: 120px 20px 36px;
    font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
  }

  .requests-shell {
    max-width: 1060px;
    margin: 0 auto;
  }

  .requests-shell.empty,
  .requests-shell .state-text {
    max-width: 520px;
    margin: 0 auto;
    text-align: center;
  }

  .state-text {
    color: #415444;
    font-size: 16px;
  }

  .state-text.error {
    color: #B3261E;
    margin-bottom: 16px;
  }

  .back-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: none;
    background: transparent;
    color: #5A6A5C;
    cursor: pointer;
    margin-bottom: 12px;
    font-weight: 700;
  }

  h1 {
    margin: 0;
    font-size: clamp(1.55rem, 3vw, 2rem);
    color: #253227;
  }

  .subtitle {
    margin: 8px 0 22px;
    color: #5A6A5C;
  }

  .requests-grid {
    display: grid;
    grid-template-columns: 320px 1fr;
    gap: 18px;
    align-items: start;
  }

  .requests-list,
  .request-detail {
    background: white;
    border: 1px solid #E0DDD6;
    border-radius: 18px;
    box-shadow: 0 12px 28px rgba(58,90,64,0.08);
  }

  .requests-list {
    padding: 12px;
    display: grid;
    gap: 10px;
  }

  .request-item {
    border: 1px solid #EAE7E0;
    background: #FAF8F4;
    border-radius: 12px;
    padding: 12px;
    text-align: left;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .request-item:hover {
    border-color: #B7C4B8;
    transform: translateY(-1px);
  }

  .request-item.active {
    border-color: #3A5A40;
    background: #F0F5F1;
  }

  .request-item-head {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    margin-bottom: 4px;
    font-size: 13px;
  }

  .request-item-date {
    font-size: 12px;
    color: #6A776B;
  }

  .request-detail {
    padding: 20px;
  }

  .pet-block {
    display: flex;
    gap: 14px;
    align-items: center;
    margin-bottom: 14px;
  }

  .pet-block img {
    width: 72px;
    height: 72px;
    border-radius: 12px;
    object-fit: cover;
    border: 1px solid #DAD6CE;
  }

  .pet-block h2 {
    margin: 0 0 3px;
    font-size: 1.2rem;
    color: #2D3A2E;
  }

  .pet-block p {
    margin: 0;
    color: #5A6A5C;
    font-size: 13px;
  }

  .status-pill {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    border-radius: 100px;
    font-size: 13px;
    font-weight: 700;
    padding: 8px 12px;
    margin-bottom: 14px;
  }

  .detail-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 12px;
  }

  .detail-card {
    background: #FBFAF7;
    border: 1px solid #EAE7E0;
    border-radius: 12px;
    padding: 14px;
  }

  .detail-card h3 {
    margin: 0 0 10px;
    font-size: 14px;
    color: #2D3A2E;
  }

  .detail-card p {
    margin: 0 0 8px;
    color: #526153;
    font-size: 13px;
    line-height: 1.6;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .actions-row {
    margin-top: 14px;
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }

  .primary-btn,
  .secondary-btn {
    border: none;
    border-radius: 10px;
    padding: 10px 14px;
    font-weight: 700;
    cursor: pointer;
  }

  .primary-btn {
    background: #3A5A40;
    color: white;
  }

  .secondary-btn {
    background: #EFECE6;
    color: #314B36;
  }

  @media (max-width: 900px) {
    .requests-grid {
      grid-template-columns: 1fr;
    }

    .detail-grid {
      grid-template-columns: 1fr;
    }
  }
`;

export default MyAdoptionRequestsPage;
