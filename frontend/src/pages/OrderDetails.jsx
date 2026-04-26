import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { getImageUrl } from "../utils/getImageUrl";
import { useUser } from "../components/UserContext";

const OrderDetails = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [orders, setOrders] = useState([]);   // ✅ fix: array, not null
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }

        const res = await fetch("http://localhost:3000/api/orders/my-orders", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        if (data.success) {
          setOrders(data.data || data.orders || []);
        } else {
          setError(data.message || "Failed to load orders");
        }
      } catch (err) {
        setError("Something went wrong while fetching orders.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [navigate]);

  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <p style={{ margin: 0, color: "#3A5A40", fontWeight: 600 }}>
          Loading orders...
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

  if (orders.length === 0) {
    return (
      <div style={{ padding: "40px", textAlign: "center", maxWidth: "600px", margin: "0 auto" }}>
        <p style={{ fontSize: "40px", margin: "0 0 12px" }}>📭</p>
        <p style={{ margin: "0 0 8px", fontWeight: 700, color: "#2d3a2e" }}>
          No orders yet
        </p>
        <p style={{ margin: "0 0 16px", color: "#667060" }}>
          You haven't placed any orders.
        </p>
        <button
          onClick={() => navigate("/shop")}
          style={{
            backgroundColor: "#3A5A40",
            color: "white",
            border: "none",
            borderRadius: "12px",
            padding: "10px 18px",
            cursor: "pointer",
            fontWeight: 600,
          }}
        >
          Browse Shop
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
        <ArrowLeft size={18} /> Back
      </button>

      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ margin: 0, fontSize: "2rem", color: "#243b26" }}>
          My Orders
        </h1>
        <p style={{ margin: "8px 0 0", color: "#667060" }}>
          {orders.length} order{orders.length !== 1 ? "s" : ""} found
        </p>
      </div>

      <div style={{ display: "grid", gap: "32px" }}>
        {orders.map((order) => (
          <div
            key={order._id}
            style={{
              background: "#FFFFFF",
              borderRadius: "24px",
              border: "1px solid #E0DDD6",
              padding: "24px",
            }}
          >
            {/* Order Header */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
                marginBottom: "18px",
                paddingBottom: "16px",
                borderBottom: "1px solid #F5F2EC",
              }}
            >
              <div>
                <p style={{ margin: 0, fontSize: "14px", fontWeight: 800, color: "#2d3a2e" }}>
                  Order #{order._id?.slice(-8).toUpperCase()}
                </p>
                <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#888" }}>
                  {order.createdAt
                    ? new Date(order.createdAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : "—"}
                </p>
              </div>
              <span
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  padding: "4px 12px",
                  borderRadius: "100px",
                  background:
                    order.status === "cancelled"
                      ? "#ffcdd2"
                      : order.status === "delivered"
                      ? "#c8e6c9"
                      : "#F5F2EC",
                  color:
                    order.status === "cancelled"
                      ? "#c0392b"
                      : order.status === "delivered"
                      ? "#2e7d32"
                      : "#3A5A40",
                  textTransform: "capitalize",
                }}
              >
                {order.status || "Pending"}
              </span>
            </div>

            {/* Status & Shipping Grid */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "20px",
              }}
            >
              <div
                style={{
                  flex: "1 1 240px",
                  background:
                    order.status === "cancelled" ? "#FFF0F0" : "#F5F2EC",
                  borderRadius: "20px",
                  padding: "20px",
                  border:
                    order.status === "cancelled"
                      ? "1px solid #ffcdd2"
                      : "none",
                }}
              >
                <h2
                  style={{
                    margin: 0,
                    fontSize: "1rem",
                    color:
                      order.status === "cancelled" ? "#c0392b" : "#3A5A40",
                  }}
                >
                  {order.status === "cancelled" ? "❌ Cancelled" : "Status"}
                </h2>
                <p
                  style={{
                    margin: "10px 0 0",
                    fontSize: "13px",
                    fontWeight: 700,
                    color:
                      order.status === "cancelled" ? "#c0392b" : "#3A5A40",
                  }}
                >
                  {order.status
                    ? order.status.charAt(0).toUpperCase() +
                      order.status.slice(1)
                    : "Pending"}
                </p>
                {order.status === "cancelled" && order.cancellationReason && (
                  <p
                    style={{
                      margin: "10px 0 0",
                      fontSize: "12px",
                      color: "#c0392b",
                      fontStyle: "italic",
                    }}
                  >
                    Reason: {order.cancellationReason}
                  </p>
                )}
                {order.status === "cancelled" && order.cancelledBy && (
                  <p
                    style={{
                      margin: "10px 0 0",
                      fontSize: "11px",
                      color: "#888",
                    }}
                  >
                    By:{" "}
                    <span style={{ fontWeight: 600, color: "#666" }}>
                      {order.cancelledBy.shopName ||
                        order.cancelledBy.name ||
                        "Pet Shop"}
                    </span>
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
                <h2
                  style={{ margin: 0, fontSize: "1rem", color: "#3A5A40" }}
                >
                  Shipping
                </h2>
                <p
                  style={{
                    margin: "10px 0 0",
                    fontSize: "13px",
                    color: "#667060",
                  }}
                >
                  {order.shippingAddress || "No address provided."}
                </p>
              </div>
            </div>

            {/* Products */}
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  marginBottom: "16px",
                }}
              >
                <ShoppingBag size={18} />
                <h2
                  style={{ margin: 0, fontSize: "1rem", color: "#3A5A40" }}
                >
                  Products
                </h2>
              </div>
              <div style={{ display: "grid", gap: "14px" }}>
                {order.products?.length ? (
                  order.products.map((item, idx) => (
                    <div
                      key={item._id || idx}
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
                        src={
                          getImageUrl(item.product?.image) || "/placeholder.jpg"
                        }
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
                          {item.quantity} x{" "}
                          {(item.unitPrice || 0).toLocaleString()} DA
                        </p>
                        <p
                          style={{
                            margin: "6px 0 0",
                            fontSize: "13px",
                            color: "#3A5A40",
                            fontWeight: 700,
                          }}
                        >
                          {(
                            item.quantity * (item.unitPrice || 0)
                          ).toLocaleString()}{" "}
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
        ))}
      </div>
    </div>
  );
};

export default OrderDetails;