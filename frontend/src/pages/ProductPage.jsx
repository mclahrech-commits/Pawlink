import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Truck,
  Building2,
  CreditCard,
  Banknote,
  Plus,
  Minus,
  ShoppingCart,
  Star,
  Package,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
} from "lucide-react";
import "@fontsource/manrope";
import "@fontsource/sail";
import CartDrawer from "../components/CartDrawer";
import { fetchProductById } from "../utils/products";
import { getImageUrl } from "../utils/getImageUrl";
const WILAYAS = [
  "Adrar",
  "Chlef",
  "Laghouat",
  "Oum El Bouaghi",
  "Batna",
  "Béjaïa",
  "Biskra",
  "Béchar",
  "Blida",
  "Bouira",
  "Tamanrasset",
  "Tébessa",
  "Tlemcen",
  "Tiaret",
  "Tizi Ouzou",
  "Alger",
  "Djelfa",
  "Jijel",
  "Sétif",
  "Saïda",
  "Skikda",
  "Sidi Bel Abbès",
  "Annaba",
  "Guelma",
  "Constantine",
  "Médéa",
  "Mostaganem",
  "M'Sila",
  "Mascara",
  "Ouargla",
  "Oran",
  "El Bayadh",
  "Illizi",
  "Bordj Bou Arréridj",
  "Boumerdès",
  "El Tarf",
  "Tindouf",
  "Tissemsilt",
  "El Oued",
  "Khenchela",
  "Souk Ahras",
  "Tipaza",
  "Mila",
  "Aïn Defla",
  "Naâma",
  "Aïn Témouchent",
  "Ghardaïa",
  "Relizane",
  "Timimoun",
  "Bordj Badji Mokhtar",
  "Ouled Djellal",
  "Béni Abbès",
  "In Salah",
  "In Guezzam",
  "Touggourt",
  "Djanet",
  "El M'Ghair",
  "El Meniaa",
];

const finalPrice = (price, discount) =>
  discount > 0 ? price * (1 - discount / 100) : price;

const fmt = (n) => Math.round(n).toLocaleString("fr-DZ") + " DZD";

const CardPaymentModal = ({ total, onSuccess, onClose }) => {
  const [step, setStep] = useState("form");
  const [card, setCard] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  });

  const formatCardNumber = (v) =>
    v
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(.{4})/g, "$1 ")
      .trim();
  const formatExpiry = (v) => {
    const digits = v.replace(/\D/g, "").slice(0, 4);
    return digits.length > 2
      ? digits.slice(0, 2) + "/" + digits.slice(2)
      : digits;
  };

  const canPay =
    card.number.replace(/\s/g, "").length === 16 &&
    card.expiry.length === 5 &&
    card.cvv.length >= 3 &&
    card.name.trim().length > 2;

  const handlePay = () => {
    setStep("processing");
    setTimeout(() => {
      setStep("done");
      setTimeout(onSuccess, 1500);
    }, 2000);
  };

  return (
    <div className="card-modal-overlay" onClick={onClose}>
      <div className="card-modal-content" onClick={(e) => e.stopPropagation()}>
        {step === "processing" && (
          <div className="card-modal-processing">
            <div className="card-modal-icon">💳</div>
            <p className="card-modal-title">Processing payment…</p>
            <p className="card-modal-subtitle">Please wait</p>
          </div>
        )}
        {step === "done" && (
          <div className="card-modal-success">
            <CheckCircle
              size={48}
              color="#3A5A40"
              className="card-modal-check"
            />
            <p className="card-modal-title">Payment successful!</p>
          </div>
        )}
        {step === "form" && (
          <>
            <div className="card-modal-header">
              <h3>Card Payment</h3>
              <button onClick={onClose}>
                <X size={18} color="#aaa" />
              </button>
            </div>
            <div className="card-modal-total">
              <span>Total to pay</span>
              <span>{fmt(total)}</span>
            </div>
            <div className="card-modal-form">
              <div>
                <label>Card Number</label>
                <input
                  value={card.number}
                  onChange={(e) =>
                    setCard((p) => ({
                      ...p,
                      number: formatCardNumber(e.target.value),
                    }))
                  }
                  placeholder="0000 0000 0000 0000"
                />
              </div>
              <div className="card-modal-row">
                <div>
                  <label>Expiry</label>
                  <input
                    value={card.expiry}
                    onChange={(e) =>
                      setCard((p) => ({
                        ...p,
                        expiry: formatExpiry(e.target.value),
                      }))
                    }
                    placeholder="MM/YY"
                  />
                </div>
                <div>
                  <label>CVV</label>
                  <input
                    value={card.cvv}
                    onChange={(e) =>
                      setCard((p) => ({
                        ...p,
                        cvv: e.target.value.replace(/\D/g, "").slice(0, 4),
                      }))
                    }
                    placeholder="•••"
                  />
                </div>
              </div>
              <div>
                <label>Cardholder Name</label>
                <input
                  value={card.name}
                  onChange={(e) =>
                    setCard((p) => ({ ...p, name: e.target.value }))
                  }
                  placeholder="Name on card"
                />
              </div>
            </div>
            <button
              onClick={handlePay}
              disabled={!canPay}
              className="card-modal-pay-btn"
            >
              Pay {fmt(total)}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

const WilayaDropdown = ({ value, onChange, error }) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = WILAYAS.filter((w) =>
    w.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div ref={ref} className="wilaya-dropdown">
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          setTimeout(() => inputRef.current?.focus(), 50);
        }}
        className={`wilaya-dropdown-toggle ${error ? "error" : ""} ${open ? "open" : ""}`}
      >
        <MapPin size={13} color="#aaa" />
        <span className="wilaya-dropdown-value">
          {value || "Select wilaya…"}
        </span>
        <ChevronDown
          size={13}
          color="#aaa"
          className={`wilaya-dropdown-chevron ${open ? "open" : ""}`}
        />
      </button>

      {open && (
        <div className="wilaya-dropdown-menu">
          <div className="wilaya-dropdown-search">
            <input
              ref={inputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search wilaya…"
            />
          </div>
          <div className="wilaya-dropdown-options">
            {filtered.length === 0 ? (
              <p className="wilaya-dropdown-empty">No results</p>
            ) : (
              filtered.map((w) => (
                <button
                  key={w}
                  type="button"
                  onMouseDown={() => {
                    onChange(w);
                    setOpen(false);
                    setSearch("");
                  }}
                  className={`wilaya-dropdown-option ${w === value ? "active" : ""}`}
                >
                  {w}
                  {w === value && <span>✓</span>}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    wilaya: "",
    delivery: "desk",
    address: "",
    payment: "cash",
  });
  const [showCardModal, setShowCardModal] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [reviews, setReviews] = useState([]);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchProductById(id);
        setProduct(data);
        const reviewsRes = await fetch(
          `http://localhost:3000/api/products/${id}/reviews`,
        );
        const reviewsData = await reviewsRes.json();
        if (reviewsData.success) setReviews(reviewsData.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [product?.images, product?.image]);

  const placeOrder = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }
      // ✅ After
      const cartRes = await fetch("http://localhost:3000/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: product._id, quantity: qty }),
      });
      const cartData = await cartRes.json();
      if (!cartData.success) {
        alert(cartData.message);
        return; // ← stop here, don't place order
      }
      const res = await fetch("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          shippingAddress:
            form.delivery === "home"
              ? `${form.address}, ${form.wilaya}`
              : `Desk pickup - ${form.wilaya}`,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
      } else {
        alert(data.message);
      }
    } catch (err) {
      console.error(err);
      alert("Something went wrong!");
    }
  };

  if (loading)
    return (
      <div className="product-page-loading">
        <p>Loading product...</p>
      </div>
    );

  if (!product)
    return (
      <div className="product-page-loading">
        <div className="product-page-not-found">
          <p>🛍️</p>
          <p>Product not found.</p>
          <Link to="/shop">Back to Shop</Link>
        </div>
      </div>
    );

  const productImages = product
    ? [
        ...new Set(
          [
            ...(Array.isArray(product.images) ? product.images : []),
            product.image,
          ].filter(Boolean),
        ),
      ]
    : [];
  const currentProductImage =
    getImageUrl(productImages[activeImageIndex]) ||
    getImageUrl(product.image) ||
    "/placeholder.jpg";

  const fp = finalPrice(product.price, product.discount);
  const hasDiscount = product.discount > 0;
  const deliveryFee = form.delivery === "home" ? 500 : 200;
  const total = fp * qty + deliveryFee;
  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Required";
    if (form.phone.length !== 10) e.phone = "Must be 10 digits";
    if (!form.wilaya) e.wilaya = "Required";
    if (form.delivery === "home" && !form.address.trim())
      e.address = "Required for home delivery";
    setErrors(e);
    return Object.keys(e).length === 0;
  };
  const handleSubmitReview = async () => {
    if (!selectedRating || !reviewComment.trim()) return;
    setReviewSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:3000/api/products/${id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            rating: selectedRating,
            comment: reviewComment,
          }),
        },
      );
      const data = await res.json();
      if (data.success) {
        setReviews((prev) => [data.data, ...prev]);
        setSelectedRating(0);
        setReviewComment("");
        setProduct((prev) => ({
          ...prev,
          reviews: prev.reviews + 1,
          rating: parseFloat(
            (
              (prev.rating * prev.reviews + selectedRating) /
              (prev.reviews + 1)
            ).toFixed(1),
          ),
        }));
      } else {
        alert(data.message);
      }
    } catch {
      alert("Something went wrong!");
    } finally {
      setReviewSubmitting(false);
    }
  };
  const handleBuy = async () => {
    if (qty === 0) {
      alert(
        product.quantity === 0
          ? "Sorry, this product is out of stock!"
          : "Please select a quantity!",
      );
      return;
    }
    if (!validate()) return;
    if (form.payment === "card") {
      setShowCardModal(true);
    } else {
      placeOrder();
    }
  };

  if (submitted)
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#F5F2EC",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Manrope, sans-serif",
          padding: "40px 20px",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: "440px", width: "100%" }}>
          <div style={{ fontSize: "60px", marginBottom: "16px" }}>🎉</div>
          <h2
            style={{
              margin: "0 0 10px",
              fontSize: "clamp(1.4rem, 4vw, 1.8rem)",
              fontWeight: 800,
              color: "#2d3a2e",
              fontFamily: "Sail, serif",
              fontStyle: "italic",
            }}
          >
            Order Placed!
          </h2>
          <p
            style={{
              margin: "0 0 8px",
              fontSize: "14px",
              color: "#5a6a5c",
              lineHeight: 1.7,
            }}
          >
            Your order of{" "}
            <strong style={{ color: "#3A5A40" }}>
              {qty}x {product.name}
            </strong>{" "}
            has been sent to{" "}
            <strong style={{ color: "#3A5A40" }}>
              {product?.owner?.shopName || "Pet Shop"}
            </strong>
            .
          </p>

          <div
            style={{
              backgroundColor: "white",
              borderRadius: "16px",
              padding: "16px",
              margin: "20px 0",
              border: "1px solid #E0DDD6",
              textAlign: "left",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "6px 0",
                borderBottom: "1px solid #F5F2EC",
                fontSize: "13px",
              }}
            >
              <span style={{ color: "#888", fontWeight: 600 }}>Delivery</span>
              <span style={{ color: "#2d3a2e", fontWeight: 700 }}>
                {form.delivery === "home"
                  ? `Home — ${form.wilaya}`
                  : `Desk — ${form.wilaya}`}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "6px 0",
                borderBottom: "1px solid #F5F2EC",
                fontSize: "13px",
              }}
            >
              <span style={{ color: "#888", fontWeight: 600 }}>Payment</span>
              <span style={{ color: "#2d3a2e", fontWeight: 700 }}>
                {form.payment === "card" ? "Paid by card" : "Cash on delivery"}
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "6px 0",
                fontSize: "13px",
              }}
            >
              <span style={{ color: "#888", fontWeight: 600 }}>Total</span>
              <span style={{ color: "#2d3a2e", fontWeight: 700 }}>
                {fmt(total)}
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: "12px",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={() => navigate("/shop")}
              style={{
                padding: "12px 24px",
                borderRadius: "12px",
                border: "1.5px solid #E0DDD6",
                backgroundColor: "white",
                color: "#3A5A40",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "Manrope, sans-serif",
              }}
            >
              Continue Shopping
            </button>
            <button
              onClick={() => navigate("/profile")}
              style={{
                padding: "12px 24px",
                borderRadius: "12px",
                border: "1.5px solid #3A5A40",
                backgroundColor: "#3A5A40",
                color: "white",
                fontSize: "13px",
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "Manrope, sans-serif",
              }}
            >
              My Orders
            </button>
          </div>
        </div>
      </div>
    );

  return (
    <div className="product-page">
      <style>{`
        .product-page {
  min-height: 100vh;
  background-color: #F5F2EC;
  font-family: 'Manrope', sans-serif;
  padding: 40px clamp(16px, 4vw, 48px);
  padding-top: 110px;  // ADD THIS LINE
  box-sizing: border-box;
  margin-top: -70px;
}

        .product-page-loading {
          min-height: 100vh;
          background-color: #F5F2EC;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Manrope', sans-serif;
        }

        .product-page-loading p {
          color: #888;
          font-size: 15px;
        }

        .product-page-not-found {
          text-align: center;
        }

        .product-page-not-found p:first-child {
          font-size: 40px;
          margin: 0 0 12px;
        }

        .product-page-not-found p:nth-child(2) {
          color: #888;
          margin: 0 0 16px;
        }

        .product-page-not-found a {
          color: #3A5A40;
          font-weight: 700;
          text-decoration: none;
        }

        .product-page-success {
          min-height: 100vh;
          background-color: #F5F2EC;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Manrope', sans-serif;
          padding: 40px 20px;
        }

        .product-page-success-content {
          text-align: center;
          max-width: 440px;
          width: 100%;
        }

        .product-page-success-icon {
          font-size: 60px;
          margin-bottom: 16px;
        }

        .product-page-success-content h2 {
          margin: 0 0 10px;
          font-size: clamp(1.4rem, 4vw, 1.8rem);
          font-weight: 800;
          color: #2d3a2e;
          font-family: 'Sail', serif;
          font-style: italic;
        }

        .product-page-success-content > p {
          margin: 0 0 8px;
          font-size: 14px;
          color: #5a6a5c;
          line-height: 1.7;
        }

        .product-page-success-content strong {
          color: #3A5A40;
        }

        .product-page-success-details {
          background-color: white;
          border-radius: 16px;
          padding: 16px;
          margin: 20px 0;
          border: 1px solid #E0DDD6;
          text-align: left;
        }

        .product-page-success-details div {
          display: flex;
          justify-content: space-between;
          padding: 6px 0;
          border-bottom: 1px solid #F5F2EC;
          font-size: 13px;
        }

        .product-page-success-details div:last-child {
          border-bottom: none;
        }

        .product-page-success-details span:first-child {
          color: #888;
          font-weight: 600;
        }

        .product-page-success-details span:last-child {
          color: #2d3a2e;
          font-weight: 700;
        }

        .product-page-success-actions {
          display: flex;
          gap: 12px;
          justify-content: center;
          flex-wrap: wrap;
        }

        .product-page-success-actions button {
          padding: 12px 24px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          color: #3A5A40;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          transition: all 0.2s;
        }

        .product-page-success-actions button.primary {
          background-color: #3A5A40;
          color: white;
          border-color: #3A5A40;
        }

        .product-page-success-actions button:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.05);
        }

        .product-page-success-actions button.primary:hover {
          background-color: #2d4431;
        }

        .product-container {
          max-width: 1020px;
          margin: 0 auto;
        }

        .product-back-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          color: #888;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          margin-bottom: 28px;
          font-family: 'Manrope', sans-serif;    /* ← RIGHT */
          padding: 0;
          transition: color 0.2s;
        }

        .product-back-btn:hover {
          color: #3A5A40;
        }

        .product-layout {
          display: grid;
          grid-template-columns: 1fr 420px;
          gap: 28px;
          align-items: start;
        }

        .product-left {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .product-main-card {
          background-color: white;
          border-radius: 24px;
          overflow: hidden;
          border: 1px solid #E0DDD6;
          box-shadow: 0 2px 16px rgba(58,90,64,0.07);
        }

        .product-image-container {
          position: relative;
          height: 280px;
          overflow: hidden;
          background-color: #F5F2EC;
        }

        .product-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s;
        }

        .product-image-nav {
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          display: flex;
          justify-content: space-between;
          transform: translateY(-50%);
          padding: 0 12px;
          pointer-events: none;
        }

        .product-image-arrow {
          pointer-events: auto;
          border: none;
          background: rgba(255,255,255,0.85);
          width: 42px;
          height: 42px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 10px rgba(0,0,0,0.12);
          transition: transform 0.2s, background-color 0.2s;
        }

        .product-image-arrow:hover:not(:disabled) {
          transform: scale(1.03);
          background: white;
        }

        .product-image-arrow:disabled {
          opacity: 0.5;
          cursor: default;
        }

        .product-image-counter {
          position: absolute;
          bottom: 12px;
          right: 12px;
          background: rgba(0,0,0,0.55);
          color: white;
          font-size: 12px;
          padding: 6px 10px;
          border-radius: 999px;
        }

        .product-main-card:hover .product-image {
          transform: scale(1.02);
        }

        .product-discount-badge {
          position: absolute;
          top: 16px;
          left: 16px;
          background-color: #c0392b;
          color: white;
          font-size: 12px;
          font-weight: 800;
          padding: 4px 12px;
          border-radius: 100px;
        }

        .product-info {
          padding: 24px;
        }

        .product-category {
          display: inline-block;
          background-color: rgba(58,90,64,0.09);
          color: #3A5A40;
          font-size: 11px;
          font-weight: 700;
          padding: 3px 12px;
          border-radius: 100px;
          margin-bottom: 10px;
          letter-spacing: 0.3px;
        }

        .product-name {
          margin: 0 0 8px;
          font-size: clamp(1.3rem, 3vw, 1.6rem);
          font-weight: 800;
          color: #2d3a2e;
          letter-spacing: -0.3px;
        }

        .product-description {
          margin: 0 0 14px;
          font-size: 14px;
          color: #5a6a5c;
          line-height: 1.7;
        }

        .product-rating {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 14px;
        }

        .product-rating-value {
          font-size: 13px;
          font-weight: 700;
          color: #2d3a2e;
        }

        .product-rating-count {
          font-size: 13px;
          color: #aaa;
        }

        .product-price-row {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .product-old-price {
          font-size: 14px;
          color: #bbb;
          text-decoration: line-through;
        }

        .product-price {
          font-size: 24px;
          font-weight: 800;
          color: #3A5A40;
        }

        .product-save-badge {
          font-size: 12px;
          font-weight: 700;
          color: #c0392b;
          background-color: rgba(192,57,43,0.08);
          padding: 3px 10px;
          border-radius: 100px;
        }

        .product-details-card,
        .product-shop-card {
          background-color: white;
          border-radius: 20px;
          padding: 22px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 2px 12px rgba(58,90,64,0.05);
        }

        .product-details-card h3,
        .product-order-section h3 {
          margin: 0 0 12px;
          font-size: 14px;
          font-weight: 800;
          color: #2d3a2e;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .product-details-card p {
          margin: 0;
          font-size: 13px;
          color: #5a6a5c;
          line-height: 1.8;
        }

        .product-shop-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 18px 22px;
        }

        .product-shop-info p:first-child {
          margin: 0 0 2px;
          font-size: 11px;
          color: #aaa;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .product-shop-info p:last-child {
          margin: 0;
          font-size: 14px;
          font-weight: 700;
          color: #3A5A40;
        }

        .product-shop-link {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          font-weight: 700;
          color: #3A5A40;
          text-decoration: none;
        }

        .product-right {
          position: sticky;
          top: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .product-order-section {
          background-color: white;
          border-radius: 20px;
          padding: 22px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 2px 16px rgba(58,90,64,0.07);
        }

        .product-order-section h3 {
          margin: 0 0 16px;
          font-size: 15px;
          font-weight: 800;
          color: #2d3a2e;
        }

        .product-quantity-label,
        .product-form-label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: #888;
          margin-bottom: 8px;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }

        .product-quantity-selector {
          display: flex;
          align-items: center;
          gap: 0;
          margin-bottom: 18px;
          width: fit-content;
          border: 1.5px solid #E0DDD6;
          border-radius: 12px;
          overflow: hidden;
        }

        .product-quantity-btn {
          width: 40px;
          height: 40px;
          border: none;
          background-color: #F5F2EC;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: background-color 0.2s;
        }

        .product-quantity-btn:hover {
          background-color: #E0DDD6;
        }

        .product-quantity-value {
          width: 48px;
          text-align: center;
          font-size: 15px;
          font-weight: 800;
          color: #2d3a2e;
        }

        .product-price-summary {
          background-color: #F5F2EC;
          border-radius: 14px;
          padding: 14px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 4px;
        }

        .product-price-row-summary {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
        }

        .product-price-row-summary span:first-child {
          color: #888;
          font-weight: 600;
        }

        .product-price-row-summary span:last-child {
          color: #2d3a2e;
          font-weight: 700;
        }

        .product-price-total {
          border-top: 1px solid #E0DDD6;
          padding-top: 8px;
          display: flex;
          justify-content: space-between;
        }

        .product-price-total span:first-child {
          font-size: 13px;
          font-weight: 800;
          color: #2d3a2e;
        }

        .product-price-total span:last-child {
          font-size: 16px;
          font-weight: 800;
          color: #3A5A40;
        }

        .product-form-group {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .product-input-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .product-input-group label {
          font-size: 11px;
          font-weight: 700;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.6px;
        }

        .product-input,
        .product-textarea {
          width: 100%;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          color: #2d3a2e;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s;
        }

        .product-input:focus,
        .product-textarea:focus {
          border-color: #3A5A40;
        }

        .product-input-group.error .product-input,
        .product-input-group.error .product-textarea {
          border-color: #e74c3c;
        }

        .product-input-with-icon {
          position: relative;
        }

        .product-input-with-icon svg {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
        }

        .product-input-with-icon .product-input {
          padding-left: 34px;
        }

        .product-error-text {
          margin: 4px 0 0;
          font-size: 11px;
          color: #e74c3c;
          font-weight: 600;
        }

        .product-hint-text {
          margin: 4px 0 0;
          font-size: 11px;
          color: #D4830A;
          font-weight: 600;
        }

        .product-option-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .product-option-btn {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
          padding: 12px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          transition: all 0.15s;
        }

        .product-option-btn:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.04);
        }

        .product-option-btn.active {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.07);
        }

        .product-option-btn svg {
          color: #888;
        }

        .product-option-btn.active svg {
          color: #3A5A40;
        }

        .product-option-btn span:first-of-type {
          font-size: 13px;
          font-weight: 700;
          color: #2d3a2e;
        }

        .product-option-btn.active span:first-of-type {
          color: #3A5A40;
        }

        .product-option-btn span:last-child {
          font-size: 11px;
          color: #aaa;
        }

        .product-buy-btn {
          width: 100%;
          padding: 14px;
          border-radius: 100px;
          border: none;
          background-color: #3A5A40;
          color: white;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 4px;
          transition: background 0.15s;
        }

        .product-buy-btn:hover {
          background-color: #2d4431;
        }

        .product-buy-btn:disabled {
          background-color: #E0DDD6;
          color: #aaa;
          cursor: not-allowed;
        }

        /* Wilaya Dropdown Styles */
        .wilaya-dropdown {
          position: relative;
        }

        .wilaya-dropdown-toggle {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          font-size: 13px;
          text-align: left;
          transition: border-color 0.2s;
        }

        .wilaya-dropdown-toggle.error {
          border-color: #e74c3c;
        }

        .wilaya-dropdown-toggle.open {
          border-color: #3A5A40;
        }

        .wilaya-dropdown-value {
          flex: 1;
          color: #2d3a2e;
          font-weight: 600;
        }

        .wilaya-dropdown-value:empty {
          color: #aaa;
          font-weight: 400;
        }

        .wilaya-dropdown-chevron {
          flex-shrink: 0;
          transition: transform 0.2s;
        }

        .wilaya-dropdown-chevron.open {
          transform: rotate(180deg);
        }

        .wilaya-dropdown-menu {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          right: 0;
          background-color: white;
          border-radius: 14px;
          border: 1.5px solid #E0DDD6;
          box-shadow: 0 8px 28px rgba(0,0,0,0.12);
          z-index: 200;
          overflow: hidden;
        }

        .wilaya-dropdown-search {
          padding: 8px 8px 4px;
          border-bottom: 1px solid #F0EDE8;
        }

        .wilaya-dropdown-search input {
          width: 100%;
          padding: 7px 10px;
          border-radius: 8px;
          border: 1.5px solid #E0DDD6;
          font-size: 12px;
          font-family: 'Manrope', sans-serif;
          color: #2d3a2e;
          outline: none;
          box-sizing: border-box;
        }

        .wilaya-dropdown-search input:focus {
          border-color: #3A5A40;
        }

        .wilaya-dropdown-options {
          max-height: 200px;
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: #E0DDD6 transparent;
        }

        .wilaya-dropdown-empty {
          margin: 0;
          padding: 12px 14px;
          font-size: 12px;
          color: #aaa;
          text-align: center;
        }

        .wilaya-dropdown-option {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          text-align: left;
          padding: 9px 14px;
          border: none;
          cursor: pointer;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          font-weight: 500;
          background-color: transparent;
          color: #444;
          transition: background 0.1s;
        }

        .wilaya-dropdown-option:hover {
          background-color: #F5F2EC;
        }

        .wilaya-dropdown-option.active {
          background-color: rgba(58,90,64,0.08);
          color: #3A5A40;
          font-weight: 700;
        }

        .wilaya-dropdown-option span {
          color: #3A5A40;
          font-size: 12px;
        }

        /* Card Modal Styles */
        .card-modal-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(0,0,0,0.5);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          box-sizing: border-box;
        }

        .card-modal-content {
          background-color: white;
          border-radius: 24px;
          width: 100%;
          max-width: 400px;
          padding: 28px;
          box-shadow: 0 24px 60px rgba(0,0,0,0.2);
          font-family: 'Manrope', sans-serif;
          box-sizing: border-box;
        }

        .card-modal-processing,
        .card-modal-success {
          text-align: center;
          padding: 20px 0;
        }

        .card-modal-icon {
          font-size: 48px;
          margin-bottom: 16px;
        }

        .card-modal-check {
          margin-bottom: 16px;
        }

        .card-modal-title {
          margin: 0;
          font-weight: 700;
          font-size: 15px;
          color: #2d3a2e;
        }

        .card-modal-subtitle {
          margin: 6px 0 0;
          font-size: 13px;
          color: #888;
        }

        .card-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .card-modal-header h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 800;
          color: #2d3a2e;
        }

        .card-modal-header button {
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
          display: flex;
        }

        .card-modal-total {
          background-color: #f0f8f4;
          border-radius: 14px;
          padding: 14px;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .card-modal-total span:first-child {
          font-size: 13px;
          color: #3A5A40;
          font-weight: 600;
        }

        .card-modal-total span:last-child {
          font-size: 18px;
          font-weight: 800;
          color: #3A5A40;
        }

        .card-modal-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .card-modal-form label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: #888;
          margin-bottom: 6px;
          text-transform: uppercase;
          letter-spacing: 0.6px;
        }

        .card-modal-form input {
          width: 100%;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          color: #2d3a2e;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s;
        }

        .card-modal-form input:focus {
          border-color: #3A5A40;
        }

        .card-modal-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .card-modal-pay-btn {
          width: 100%;
          margin-top: 20px;
          padding: 13px;
          border-radius: 100px;
          border: none;
          background-color: #3A5A40;
          color: white;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          transition: background-color 0.2s;
        }

        .card-modal-pay-btn:hover {
          background-color: #2d4431;
        }

        .card-modal-pay-btn:disabled {
          background-color: #E0DDD6;
          color: #aaa;
          cursor: not-allowed;
        }

        /* Responsive Breakpoints */
        @media (max-width: 968px) {
          .product-layout {
            grid-template-columns: 1fr 340px;
            gap: 20px;
          }

          .product-image-container {
            height: 240px;
          }
        }

        @media (max-width: 768px) {
          .product-page {
            padding: 24px 16px;
            margin-top: -60px;
          }

          .product-layout {
            grid-template-columns: 1fr;
            gap: 24px;
          }

          .product-right {
            position: static;
            order: -1;
          }

          .product-image-container {
            height: 220px;
          }

          .product-info {
            padding: 20px;
          }

          .product-price {
            font-size: 20px;
          }

          .product-order-section,
          .product-details-card,
          .product-shop-card {
            padding: 18px;
          }

          .card-modal-content {
            padding: 24px 20px;
          }
        }

        @media (max-width: 480px) {
          .product-image-container {
            height: 200px;
          }

          .product-option-grid {
            grid-template-columns: 1fr;
          }

          .product-price-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 6px;
          }

          .product-page-success-actions {
  flex-direction: column;
}

.product-page-success-actions button {
  width: 100%;
}

          .card-modal-row {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 380px) {
          .product-page {
            padding: 16px 12px;
          }

          .product-image-container {
            height: 180px;
          }

          .product-info {
            padding: 16px;
          }

          .product-main-card,
          .product-details-card,
          .product-shop-card,
          .product-order-section {
            border-radius: 16px;
          }
        }

        @media (hover: none) and (pointer: coarse) {
          .product-quantity-btn,
          .product-option-btn,
          .product-buy-btn,
          .card-modal-pay-btn,
          .wilaya-dropdown-option {
            min-height: 44px;
          }

          .product-main-card:hover .product-image {
            transform: none;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .product-image,
          .product-quantity-btn,
          .product-option-btn,
          .product-buy-btn {
            transition: none;
          }
        }
      `}</style>

      <div className="product-container">
        <button onClick={() => navigate("/shop")} className="product-back-btn">
          <ArrowLeft size={15} /> Back to Shop
        </button>

        <div className="product-layout">
          <div className="product-left">
            <div className="product-main-card">
              <div className="product-image-container">
                <img
                  src={currentProductImage}
                  alt={product.name}
                  className="product-image"
                />
                {hasDiscount && (
                  <span className="product-discount-badge">
                    -{product.discount}%
                  </span>
                )}
                {productImages.length > 1 && (
                  <div className="product-image-nav">
                    <button
                      type="button"
                      disabled={activeImageIndex === 0}
                      onClick={() =>
                        setActiveImageIndex((i) => Math.max(i - 1, 0))
                      }
                      className="product-image-arrow"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <button
                      type="button"
                      disabled={activeImageIndex === productImages.length - 1}
                      onClick={() =>
                        setActiveImageIndex((i) =>
                          Math.min(i + 1, productImages.length - 1),
                        )
                      }
                      className="product-image-arrow"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
                {productImages.length > 1 && (
                  <div className="product-image-counter">
                    {activeImageIndex + 1} / {productImages.length}
                  </div>
                )}
              </div>
              <div className="product-info">
                <span className="product-category">{product.category}</span>
                <h1 className="product-name">{product.name}</h1>
                <p className="product-description">{product.description}</p>
                <div className="product-rating">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      fill={i < Math.floor(product.rating) ? "#D4830A" : "none"}
                      color="#D4830A"
                    />
                  ))}
                  <span className="product-rating-value">{product.rating}</span>
                  <span className="product-rating-count">
                    ({product.reviews} reviews)
                  </span>
                </div>
                <div className="product-price-row">
                  {hasDiscount && (
                    <span className="product-old-price">
                      {fmt(product.price)}
                    </span>
                  )}
                  <span className="product-price">{fmt(fp)}</span>
                  {hasDiscount && (
                    <span className="product-save-badge">
                      Save {fmt(product.price - fp)}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="product-details-card">
              <h3>
                <Package size={15} color="#3A5A40" /> Product Details
              </h3>
              <p>{product.details}</p>
            </div>
            {/* Reviews */}
            <div
              style={{
                backgroundColor: "white",
                borderRadius: "20px",
                padding: "22px",
                border: "1px solid #E0DDD6",
                boxShadow: "0 2px 12px rgba(58,90,64,0.05)",
              }}
            >
              <h3
                style={{
                  margin: "0 0 16px",
                  fontSize: "14px",
                  fontWeight: "800",
                  color: "#2d3a2e",
                }}
              >
                Reviews ({product.reviews})
              </h3>
              <div
                style={{ display: "flex", gap: "4px", marginBottom: "12px" }}
              >
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    onMouseEnter={() => setHoverRating(i + 1)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setSelectedRating(i + 1)}
                    style={{
                      fontSize: "24px",
                      cursor: "pointer",
                      color:
                        i < (hoverRating || selectedRating)
                          ? "#D4830A"
                          : "#ccc",
                      transition: "color 0.15s",
                    }}
                  >
                    ★
                  </span>
                ))}
                {selectedRating > 0 && (
                  <span
                    style={{
                      marginLeft: "8px",
                      fontSize: "13px",
                      color: "#3A5A40",
                      fontWeight: "600",
                      alignSelf: "center",
                    }}
                  >
                    {
                      ["", "Poor", "Fair", "Good", "Very Good", "Excellent"][
                        selectedRating
                      ]
                    }
                  </span>
                )}
              </div>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience with this product..."
                rows={3}
                style={{
                  width: "100%",
                  padding: "12px",
                  borderRadius: "12px",
                  border: "1px solid #E0DDD6",
                  fontSize: "13px",
                  fontFamily: "Manrope, sans-serif",
                  resize: "none",
                  outline: "none",
                  boxSizing: "border-box",
                  marginBottom: "10px",
                }}
              />
              <button
                onClick={handleSubmitReview}
                disabled={
                  !selectedRating || !reviewComment.trim() || reviewSubmitting
                }
                style={{
                  backgroundColor:
                    !selectedRating || !reviewComment.trim()
                      ? "#E0DDD6"
                      : "#3A5A40",
                  color: "white",
                  border: "none",
                  borderRadius: "12px",
                  padding: "10px 18px",
                  fontSize: "13px",
                  fontWeight: "700",
                  cursor:
                    !selectedRating || !reviewComment.trim()
                      ? "not-allowed"
                      : "pointer",
                  fontFamily: "Manrope, sans-serif",
                  marginBottom: "16px",
                }}
              >
                {reviewSubmitting ? "Submitting..." : "Submit Review"}
              </button>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {reviews.length === 0 ? (
                  <p style={{ color: "#aaa", fontSize: "13px", margin: 0 }}>
                    No reviews yet. Be the first!
                  </p>
                ) : (
                  reviews.map((r) => (
                    <div
                      key={r._id}
                      style={{
                        backgroundColor: "#F5F2EC",
                        borderRadius: "12px",
                        padding: "14px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          marginBottom: "8px",
                        }}
                      >
                        <img
                          src={(() => {
                            const reviewer = r.reviewer;
                            const img = reviewer?.image;

                            // If has valid image, use it
                            if (img && img.trim() !== "") {
                              if (img.startsWith("http")) return img;
                              const cleanPath = img
                                .replace(/\\/g, "/")
                                .split("/")
                                .pop();
                              return `http://localhost:3000/uploads/${cleanPath}`;
                            }

                            // Check role field to determine avatar type
                            const role = reviewer?.role;

                            if (role === "petshop") {
                              return "/petshop-default.jpg";
                            }

                            if (role === "veterinarian") {
                              return "/vet-default.jpg";
                            }

                            // Default for 'user', 'admin', or undefined
                            return "/default-avatar.jpg";
                          })()}
                          alt={r.reviewer?.name || "Reviewer"}
                          style={{
                            width: "36px",
                            height: "36px",
                            borderRadius: "50%",
                            objectFit: "cover",
                          }}
                          onError={(e) => {
                            e.target.src = "/default-avatar.jpg";
                          }}
                        />
                        <div>
                          <p
                            style={{
                              margin: 0,
                              fontSize: "13px",
                              fontWeight: "700",
                              color: "#2d3a2e",
                            }}
                          >
                            {r.reviewer?.name}
                          </p>
                          <div style={{ display: "flex", gap: "2px" }}>
                            {Array.from({ length: 5 }).map((_, i) => (
                              <span
                                key={i}
                                style={{
                                  color: i < r.rating ? "#D4830A" : "#ccc",
                                  fontSize: "12px",
                                }}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "13px",
                          color: "#5a6a5c",
                        }}
                      >
                        {r.comment}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="product-shop-card">
              <div className="product-shop-info">
                <p>Sold by</p>
                <p>{product?.owner?.shopName || "Pet Shop"}</p>
              </div>
              <Link
                to={`/petshop/${product?.owner?._id}`}
                className="product-shop-link"
              >
                Visit Shop <ChevronRight size={14} />
              </Link>
            </div>
          </div>

          <div className="product-right">
            <div className="product-order-section">
              <h3>Your Order</h3>
              <label className="product-quantity-label">Quantity</label>
              <div className="product-quantity-selector">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="product-quantity-btn"
                >
                  <Minus size={14} color="#3A5A40" />
                </button>
                <span className="product-quantity-value">{qty}</span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="product-quantity-btn"
                >
                  <Plus size={14} color="#3A5A40" />
                </button>
              </div>

              <div className="product-price-summary">
                {[
                  ["Unit price", fmt(fp)],
                  ["Quantity", `× ${qty}`],
                  ["Delivery fee", fmt(deliveryFee)],
                ].map(([label, value]) => (
                  <div key={label} className="product-price-row-summary">
                    <span>{label}</span>
                    <span>{value}</span>
                  </div>
                ))}
                <div className="product-price-total">
                  <span>Total</span>
                  <span>{fmt(total)}</span>
                </div>
              </div>
            </div>

            <div className="product-order-section">
              <h3>Delivery Info</h3>
              <div className="product-form-group">
                <div
                  className={`product-input-group ${errors.name ? "error" : ""}`}
                >
                  <label>Full Name</label>
                  <input
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    placeholder="Your full name"
                    className="product-input"
                  />
                  {errors.name && (
                    <p className="product-error-text">{errors.name}</p>
                  )}
                </div>

                <div
                  className={`product-input-group ${errors.phone ? "error" : ""}`}
                >
                  <label>Phone Number</label>
                  <div className="product-input-with-icon">
                    <Phone size={13} color="#aaa" />
                    <input
                      value={form.phone}
                      onChange={(e) =>
                        set(
                          "phone",
                          e.target.value.replace(/\D/g, "").slice(0, 10),
                        )
                      }
                      placeholder="0xxxxxxxxx"
                      inputMode="numeric"
                      className="product-input"
                    />
                  </div>
                  {errors.phone && (
                    <p className="product-error-text">{errors.phone}</p>
                  )}
                  {form.phone.length > 0 && form.phone.length < 10 && (
                    <p className="product-hint-text">
                      {form.phone.length}/10 digits
                    </p>
                  )}
                </div>

                <div
                  className={`product-input-group ${errors.wilaya ? "error" : ""}`}
                >
                  <label>Wilaya</label>
                  <WilayaDropdown
                    value={form.wilaya}
                    onChange={(v) => set("wilaya", v)}
                    error={errors.wilaya}
                  />
                  {errors.wilaya && (
                    <p className="product-error-text">{errors.wilaya}</p>
                  )}
                </div>

                <div>
                  <label className="product-form-label">Delivery Method</label>
                  <div className="product-option-grid">
                    {[
                      {
                        value: "desk",
                        icon: <Building2 size={15} />,
                        label: "Desk",
                        sub: "Pickup point",
                      },
                      {
                        value: "home",
                        icon: <Truck size={15} />,
                        label: "Home",
                        sub: "Door delivery",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => set("delivery", opt.value)}
                        className={`product-option-btn ${form.delivery === opt.value ? "active" : ""}`}
                      >
                        {opt.icon}
                        <span>{opt.label}</span>
                        <span>{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {form.delivery === "home" && (
                  <div
                    className={`product-input-group ${errors.address ? "error" : ""}`}
                  >
                    <label>Street Address</label>
                    <textarea
                      value={form.address}
                      onChange={(e) => set("address", e.target.value)}
                      rows={2}
                      placeholder="Street, building, apartment…"
                      className="product-textarea"
                    />
                    {errors.address && (
                      <p className="product-error-text">{errors.address}</p>
                    )}
                  </div>
                )}

                <div>
                  <label className="product-form-label">Payment</label>
                  <div className="product-option-grid">
                    {[
                      {
                        value: "cash",
                        icon: <Banknote size={15} />,
                        label: "Cash",
                        sub: "Pay on delivery",
                      },
                      {
                        value: "card",
                        icon: <CreditCard size={15} />,
                        label: "Card",
                        sub: "Pay now",
                      },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => set("payment", opt.value)}
                        className={`product-option-btn ${form.payment === opt.value ? "active" : ""}`}
                      >
                        {opt.icon}
                        <span>{opt.label}</span>
                        <span>{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <button onClick={handleBuy} className="product-buy-btn">
                  {form.payment === "card" ? (
                    <>
                      <CreditCard size={16} /> Pay {fmt(total)}
                    </>
                  ) : (
                    <>
                      <ShoppingCart size={16} /> Place Order — {fmt(total)}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showCardModal && (
        <CardPaymentModal
          total={total}
          onClose={() => setShowCardModal(false)}
          onSuccess={() => {
            setShowCardModal(false);
            placeOrder();
          }}
        />
      )}
      <CartDrawer />
    </div>
  );
};

export default ProductPage;
