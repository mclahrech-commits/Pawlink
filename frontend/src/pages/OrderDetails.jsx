import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { getImageUrl } from "../utils/getImageUrl";

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const response = await fetch(`http://localhost:3000/api/orders/${id}`, {
          headers,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load order details.");
        }

        setOrder(data.data);
        console.log("FULL ORDER DATA:", data.data);
console.log("STATUS FIELD:", data.data?.status);
console.log("ORDER STATUS FIELD:", data.data?.orderStatus);
      } catch (err) {
        setError(err.message || "Unable to load order details.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOrder();
    }
  }, [id]);

  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <p style={{ margin: 0, color: "#3A5A40", fontWeight: 600 }}>
          Loading order details...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <p style={{ margin: "0 0 16px", color: "#b43f3f", fontWeight: 600 }}>
          {error}
        </p>
        <button
          onClick={() => navigate(-1)}
          style={{
            backgroundColor: "#3A5A40",
            color: "white",
            border: "none",
            borderRadius: "12px",
            padding: "10px 18px",
            cursor: "pointer",
          }}
        >
          Back
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: "28px 20px", maxWidth: "980px", margin: "0 auto" }}>
      <button
        onClick={() => navigate(-1)}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          background: "transparent",
          border: "none",
          color: "#3A5A40",
          cursor: "pointer",
          marginBottom: "20px",
          fontWeight: 600,
        }}
      >
        <ArrowLeft size={18} /> Back to profile
      </button>

      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ margin: 0, fontSize: "2rem", color: "#243b26" }}>
          Order Details
        </h1>
        <p style={{ margin: "8px 0 0", color: "#667060" }}>
          Order #{order._id?.slice(-8)} ·{" "}
          {new Date(order.createdAt).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </p>
      </div>

      <div style={{ display: "grid", gap: "18px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div
            style={{
              flex: "1 1 240px",
              background: "#F5F2EC",
              borderRadius: "20px",
              padding: "20px",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "1rem", color: "#3A5A40" }}>
              Status
            </h2>
            <p
              style={{
                margin: "10px 0 0",
                fontSize: "13px",
                fontWeight: 700,
                color: "#3A5A40",
              }}
            >
              {order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1) : "Pending"}
            </p>
          </div>
                    <div
            style={{
              flex: "1 1 240px",
              background: order.status === "cancelled" ? "#FFF0F0" : "#F5F2EC",
              borderRadius: "20px",
              padding: "20px",
              border: order.status === "cancelled" ? "1px solid #ffcdd2" : "none",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "1rem", color: order.status === "cancelled" ? "#c0392b" : "#3A5A40" }}>
              {order.status === "cancelled" ? "❌ Cancelled" : "Status"}
            </h2>
            <p
              style={{
                margin: "10px 0 0",
                fontSize: "13px",
                fontWeight: 700,
                color: order.status === "cancelled" ? "#c0392b" : "#3A5A40",
              }}
            >
              {order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1) : "Pending"}
            </p>
            {order.status === "cancelled" && order.cancellationReason && (
              <p style={{ margin: "10px 0 0", fontSize: "12px", color: "#c0392b", fontStyle: "italic" }}>
                Reason: {order.cancellationReason}
              </p>
            )}
            {order.status === "cancelled" && order.cancelledBy && (
              <p style={{ margin: "10px 0 0", fontSize: "11px", color: "#888" }}>
                By: <span style={{ fontWeight: 600, color: "#666" }}>{order.cancelledBy.shopName || order.cancelledBy.name || "Pet Shop"}</span>
              </p>
            )}
          </div>
          <div
            style={{
              flex: "1 1 240px",
              background: "#F5F2EC",
              borderRadius: "20px",
              padding: "20px",
            }}
          >
            <h2 style={{ margin: 0, fontSize: "1rem", color: "#3A5A40" }}>
              Shipping
            </h2>
            <p
              style={{ margin: "10px 0 0", fontSize: "13px", color: "#667060" }}
            >
              {order.shippingAddress || "No address provided."}
            </p>
          </div>
        </div>

        <div
          style={{
            background: "#FFFFFF",
            borderRadius: "20px",
            border: "1px solid #E0DDD6",
            padding: "22px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "16px",
            }}
          >
            <ShoppingBag size={18} />
            <h2 style={{ margin: 0, fontSize: "1rem", color: "#3A5A40" }}>
              Products in this order
            </h2>
          </div>
          <div style={{ display: "grid", gap: "14px" }}>
            {order.products?.length ? (
              order.products.map((item) => (
                <div
                  key={item._id || `${item.product?._id}-${item.quantity}`}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "80px 1fr",
                    gap: "14px",
                    alignItems: "center",
                    background: "#F5F2EC",
                    borderRadius: "16px",
                    padding: "14px",
                  }}
                >
                  <img
                    src={getImageUrl(item.product) || "/placeholder.jpg"}
                    alt={item.product?.name || "Product"}
                    style={{
                      width: "80px",
                      height: "80px",
                      objectFit: "cover",
                      borderRadius: "16px",
                    }}
                  />
                  <div>
                    <p
                      style={{
                        margin: 0,
                        fontWeight: 700,
                        fontSize: "14px",
                        color: "#3A5A40",
                      }}
                    >
                      {item.product?.name || "Product"}
                    </p>
                    <p
                      style={{
                        margin: "6px 0 0",
                        fontSize: "13px",
                        color: "#667060",
                      }}
                    >
                      {item.quantity} x {(item.unitPrice || 0).toLocaleString()}{" "}
                      DA
                    </p>
                    <p
                      style={{
                        margin: "6px 0 0",
                        fontSize: "13px",
                        color: "#3A5A40",
                        fontWeight: 700,
                      }}
                    >
                      {(item.quantity * (item.unitPrice || 0)).toLocaleString()}{" "}
                      DA
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ margin: 0, color: "#667060" }}>
                No products found for this order.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
