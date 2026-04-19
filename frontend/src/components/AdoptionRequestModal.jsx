import React from "react";
import { X, MapPin, Phone, CheckCircle, XCircle } from "lucide-react";
import { getImageUrl } from "../utils/getImageUrl";

// ── Adoption Request Modal ─────────────────────────────────────────────────────
// Props:
//   request  — the order/request object from MOCK_ORDERS
//   onClose  — close the modal
//   onAccept — accept callback (orderId)
//   onDeny   — deny callback (orderId)

const AdoptionRequestModal = ({ request, onClose, onAccept, onDeny }) => {
  if (!request) return null;

  const isPending = request.status === "Pending";

  const statusColor = {
    Pending: { color: "#D4830A", bg: "#FFF3CD" },
    Finalized: { color: "#3A5A40", bg: "#D4EDDA" },
    Denied: { color: "#888", bg: "#EAE7E0" },
  }[request.status] || { color: "#888", bg: "#EAE7E0" };

  const details = request.details || {};

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.4)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        backdropFilter: "blur(2px)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#F5F2EC",
          borderRadius: "24px",
          width: "100%",
          maxWidth: "480px",
          maxHeight: "90vh",
          overflowY: "auto",
          boxShadow: "0 24px 60px rgba(0,0,0,0.2)",
          fontFamily: "Manrope, sans-serif",
          scrollbarWidth: "none",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            padding: "24px 24px 0",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: "52px",
                height: "52px",
                borderRadius: "50%",
                overflow: "hidden",
                border: "2px solid #E0DDD6",
                flexShrink: 0,
              }}
            >
              <img
                src={getImageUrl(request.requester?.image || request.requester?.profilePhoto || request.requester?.photo) || "/default-avatar.jpg"}
                alt={request.requester?.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: "1.2rem",
                  fontWeight: "800",
                  color: "#2d3a2e",
                }}
              >
                {request.requester?.name}
              </h2>
              {request.requester?.location && (
                <p
                  style={{
                    margin: "3px 0 0",
                    fontSize: "12px",
                    color: "#888",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <MapPin size={11} /> {request.requester.location}
                </p>
              )}
              {details.phone && (
                <p
                  style={{
                    margin: "2px 0 0",
                    fontSize: "12px",
                    color: "#888",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <Phone size={11} /> {details.phone}
                </p>
              )}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span
              style={{
                fontSize: "11px",
                fontWeight: "700",
                padding: "4px 12px",
                borderRadius: "100px",
                backgroundColor: statusColor.bg,
                color: statusColor.color,
              }}
            >
              {request.status}
            </span>
            <button
              onClick={onClose}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "4px",
                color: "#aaa",
                display: "flex",
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Pet being requested */}
        <div
          style={{
            margin: "16px 24px 0",
            padding: "10px 14px",
            backgroundColor: "rgba(58,90,64,0.07)",
            borderRadius: "12px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <span style={{ fontSize: "18px" }}>🐾</span>
          <div>
            <p
              style={{
                margin: 0,
                fontSize: "11px",
                color: "#888",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              Adoption Request For
            </p>
            <p
              style={{
                margin: 0,
                fontSize: "13px",
                fontWeight: "700",
                color: "#3A5A40",
              }}
            >
              {request.type}
            </p>
          </div>
          <span style={{ marginLeft: "auto", fontSize: "11px", color: "#aaa" }}>
            {request.ref}
          </span>
        </div>

        {/* Details grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
            padding: "16px 24px 0",
          }}
        >
          {[
            { label: "Living Situation", value: details.housing || "—" },
            { label: "Pet Experience", value: details.experience || "—" },
            {
              label: "Other Pets",
              value:
                details.hasPets === "Yes"
                  ? details.petDetails || "Yes"
                  : details.hasPets === "No"
                    ? "None"
                    : "—",
            },
            { label: "Has Garden", value: details.hasGarden || "—" },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                backgroundColor: "white",
                borderRadius: "14px",
                padding: "12px 14px",
              }}
            >
              <p
                style={{
                  margin: "0 0 4px",
                  fontSize: "10px",
                  fontWeight: "700",
                  color: "#aaa",
                  textTransform: "uppercase",
                  letterSpacing: "0.8px",
                }}
              >
                {item.label}
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  fontWeight: "600",
                  color: "#2d3a2e",
                }}
              >
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Personal message */}
        {details.message && (
          <div style={{ margin: "12px 24px 0" }}>
            <p
              style={{
                margin: "0 0 8px",
                fontSize: "11px",
                fontWeight: "700",
                color: "#aaa",
                textTransform: "uppercase",
                letterSpacing: "0.8px",
              }}
            >
              Personal Message
            </p>
            <div
              style={{
                backgroundColor: "white",
                borderRadius: "14px",
                padding: "16px",
                borderLeft: "3px solid #3A5A40",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  color: "#3a4a3c",
                  lineHeight: "1.7",
                  fontStyle: "italic",
                }}
              >
                "{details.message}"
              </p>
            </div>
          </div>
        )}

        {/* Member since */}
        {request.requester?.memberSince && (
          <p style={{ margin: "12px 24px 0", fontSize: "12px", color: "#aaa" }}>
            Member since {request.requester.memberSince} ·{" "}
            <a
              href={`/profile/${request.requester.id}`}
              style={{
                color: "#3A5A40",
                fontWeight: "600",
                textDecoration: "none",
              }}
            >
              View Profile →
            </a>
          </p>
        )}

        {/* Action buttons */}
        <div
          style={{ display: "flex", gap: "12px", padding: "20px 24px 24px" }}
        >
          {isPending ? (
            <>
              <button
                onClick={() => {
                  onAccept(request.id);
                  onClose();
                }}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  backgroundColor: "#3A5A40",
                  color: "white",
                  border: "none",
                  borderRadius: "100px",
                  padding: "14px",
                  fontSize: "14px",
                  fontWeight: "700",
                  cursor: "pointer",
                  fontFamily: "Manrope, sans-serif",
                }}
              >
                <CheckCircle size={16} /> Approve Request
              </button>
              <button
                onClick={() => {
                  onDeny(request.id);
                  onClose();
                }}
                style={{
                  flex: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px",
                  backgroundColor: "white",
                  color: "#2d3a2e",
                  border: "1.5px solid #E0DDD6",
                  borderRadius: "100px",
                  padding: "14px",
                  fontSize: "14px",
                  fontWeight: "700",
                  cursor: "pointer",
                  fontFamily: "Manrope, sans-serif",
                }}
              >
                <XCircle size={16} /> Decline Application
              </button>
            </>
          ) : (
            <div
              style={{
                flex: 1,
                textAlign: "center",
                padding: "12px",
                backgroundColor: statusColor.bg,
                borderRadius: "100px",
              }}
            >
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  fontWeight: "700",
                  color: statusColor.color,
                }}
              >
                {request.status === "Finalized"
                  ? "✓ Request Approved"
                  : "✗ Application Declined"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdoptionRequestModal;
