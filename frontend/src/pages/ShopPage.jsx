import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  Heart,
  ChevronDown,
  X,
  SlidersHorizontal,
  Tag,
  Star,
  Plus,
  AlertCircle,
} from "lucide-react";
import "@fontsource/manrope";
import { useUser } from "../components/UserContext";
import CartDrawer from "../components/CartDrawer";
import { fetchProducts } from "../utils/products";
import { getImageUrl } from "../utils/getImageUrl";

const ALL_TAGS = [
  "Food",
  "Toys",
  "Essentials",
  "Accessories",
  "Health",
  "Grooming",
];
const ALL_SPECIES = ["Dog", "Cat", "Bird", "Rabbit", "Other"];
const SORT_OPTIONS = [
  "Relevance",
  "Price: Low to High",
  "Price: High to Low",
  "Top Rated",
  "Most Reviewed",
];

const ALL_WILAYAS = [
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

const formatPrice = (n) => String(n).toLocaleString("fr-DZ") + " DZD";

const VerificationModal = ({ onClose }) => {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="verification-modal" onClick={(e) => e.stopPropagation()}>
        <div className="verification-icon">
          <AlertCircle size={48} color="#D4830A" />
        </div>
        <h3>Account Not Verified</h3>
        <p>
          Your shop account is pending verification. You'll be able to sell
          products once our team verifies your account. This usually takes 1-2
          business days.
        </p>
        <div className="verification-actions">
          <button onClick={onClose} className="btn-primary">
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};

const FilterSection = ({ label, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="filter-section">
      <button
        onClick={() => setOpen((o) => !o)}
        className="filter-section-toggle"
      >
        <span className="filter-section-label">{label}</span>
        <ChevronDown
          size={14}
          color="#aaa"
          className={`filter-section-chevron ${open ? "open" : ""}`}
        />
      </button>
      {open && <div className="filter-section-content">{children}</div>}
    </div>
  );
};

const TagSearchBar = ({ tags, onAdd, onRemove, inputValue, onInputChange }) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);

  const suggestions = ALL_TAGS.filter(
    (t) =>
      !tags.includes(t) &&
      t.toLowerCase().includes(inputValue.toLowerCase()) &&
      inputValue.length > 0,
  );

  return (
    <div className="tag-search-container">
      <div
        onClick={() => inputRef.current?.focus()}
        className="tag-search-input-wrapper"
      >
        <Search size={14} color="#aaa" className="tag-search-icon" />
        {tags.map((tag) => (
          <span key={tag} className="tag-chip">
            {tag}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(tag);
              }}
              className="tag-chip-remove"
            >
              <X size={11} />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={inputValue}
          onChange={(e) => {
            onInputChange(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && inputValue.trim()) {
              onAdd(inputValue.trim());
              onInputChange("");
              setShowSuggestions(false);
            }
            if (e.key === "Backspace" && !inputValue && tags.length > 0)
              onRemove(tags[tags.length - 1]);
          }}
          placeholder={tags.length === 0 ? "Search products, tags…" : ""}
          style={{
            border: "none",
            outline: "none",
            fontSize: "13px",
            fontFamily: "Manrope, sans-serif",
            color: "#2d3a2e",
            flex: 1,
            minWidth: "80px",
            backgroundColor: "transparent",
            padding: 0,
          }}
        />
      </div>
      {showSuggestions && suggestions.length > 0 && (
        <div className="suggestions-dropdown">
          {suggestions.map((s) => (
            <button
              key={s}
              onMouseDown={() => {
                onAdd(s);
                onInputChange("");
              }}
              className="suggestion-item"
            >
              <Tag size={12} color="#3A5A40" /> {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const WilayaFilter = ({ value, onChange }) => {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = ALL_WILAYAS.filter((w) =>
    w.toLowerCase().includes(search.toLowerCase()),
  );

  const select = (w) => {
    onChange(w);
    setSearch("");
    setOpen(false);
  };
  const clear = (e) => {
    e.stopPropagation();
    onChange("All");
    setSearch("");
  };

  return (
    <div ref={ref} className="wilaya-filter">
      <div
        onClick={() => setOpen((o) => !o)}
        className={`wilaya-filter-toggle ${value !== "All" ? "active" : ""}`}
      >
        <span>{value === "All" ? "All Wilayas" : value}</span>
        <div className="wilaya-filter-actions">
          {value !== "All" && (
            <button onClick={clear} className="wilaya-filter-clear">
              <X size={12} />
            </button>
          )}
          <ChevronDown
            size={13}
            color="#aaa"
            className={`wilaya-filter-chevron ${open ? "open" : ""}`}
          />
        </div>
      </div>

      {open && (
        <div className="wilaya-filter-menu">
          <div className="wilaya-filter-search">
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search wilaya…"
            />
          </div>
          <div className="wilaya-filter-options">
            <button
              onClick={() => select("All")}
              className={`wilaya-filter-option ${value === "All" ? "active" : ""}`}
            >
              All Wilayas
            </button>
            {filtered.map((w) => (
              <button
                key={w}
                onClick={() => select(w)}
                className={`wilaya-filter-option ${value === w ? "active" : ""}`}
              >
                {w}
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="wilaya-filter-empty">No results</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const ProductCard = ({ product, wishlisted, onWishlist, onAddToCart }) => {
  const fp = finalPrice(product.price, product.discount);
  const hasDiscount = product.discount > 0;

  return (
    <Link to={`/product/${product._id}`} className="product-card-link">
      <div className="product-card">
        <div className="product-card-image-container">
          <img
            src={getImageUrl(product.image) || "/placeholder.jpg"}
            alt={product.name}
            className="product-card-image"
          />
          {hasDiscount && (
            <span className="product-card-discount">-{product.discount}%</span>
          )}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onWishlist(product._id);
            }}
            className="product-card-wishlist"
          >
            <Heart
              size={15}
              fill={wishlisted ? "#e74c3c" : "none"}
              color={wishlisted ? "#e74c3c" : "#888"}
            />
          </button>
        </div>
        <div className="product-card-content">
          <span className="product-card-category">{product.category}</span>
          <p className="product-card-name">{product.name}</p>
          <p className="product-card-description">{product.description}</p>
          <div className="product-card-rating">
            <Star size={11} fill="#D4830A" color="#D4830A" />
            <span>{product.rating}</span>
            <span>({product.reviews})</span>
          </div>
          <div className="product-card-footer">
            <div className="product-card-prices">
              {hasDiscount && (
                <span className="product-card-old-price">
                  {formatPrice(product.price)}
                </span>
              )}
              <span className="product-card-price">{formatPrice(fp)}</span>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onAddToCart(product);
              }}
              className="product-card-add-btn"
            >
              <ShoppingCart size={12} /> Add
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

const ShopPage = () => {
  const {
    user,
    updateUser,
    syncWishlist,
    addToCart: ctxAddToCart,
    cartCount,
    setCartOpen,
  } = useUser();
  const [searchParams] = useSearchParams();
  const ownerFilter = searchParams.get("owner");

  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const [inputValue, setInputValue] = useState("");
  const [searchTags, setSearchTags] = useState([]);
  const [categoryF, setCategoryF] = useState("All");
  const [speciesF, setSpeciesF] = useState("All");
  const [wilayaF, setWilayaF] = useState("All");
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("Relevance");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [cartToast, setCartToast] = useState(null);
  const sortRef = useRef(null);

  // Check if user is petshop and verified
  const isPetShop = user?.role === "petshop";
  const isVerified = user?.verificationStatus === "approved";
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const data = await fetchProducts({ owner: ownerFilter });
        setProducts(data);
      } catch (err) {
        console.error("Failed to load products:", err);
        setError("Failed to load products. Please refresh.");
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, [ownerFilter]);

  useEffect(() => {
    const handler = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target))
        setShowSortMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSellClick = () => {
    if (!isVerified) {
      setShowVerificationModal(true);
    } else {
      navigate("/productUpload");
    }
  };

  const wishlistSet = new Set(
    (user?.productWishlist || []).map((id) => String(id)),
  );
  const toggleWishlist = (productId) => {
    const current = user?.productWishlist || [];
    const isWishlisted = current.some((id) => String(id) === String(productId));
    const next = isWishlisted
      ? current.filter((id) => String(id) !== String(productId))
      : [...current, productId];
    updateUser({ productWishlist: next });

    if (isWishlisted) {
      syncWishlist("remove", productId);
    } else {
      syncWishlist("add", productId);
    }
  };

  const addToCart = (product) => {
    ctxAddToCart(product);
    setCartToast(product.name);
    setTimeout(() => setCartToast(null), 2000);
  };

  const addSearchTag = (tag) => {
    const c = tag.trim();
    if (c && !searchTags.includes(c)) setSearchTags((p) => [...p, c]);
  };
  const removeSearchTag = (tag) =>
    setSearchTags((p) => p.filter((t) => t !== tag));

  const filtered = products
    .filter((p) => {
      const matchSearch =
        searchTags.length === 0 ||
        searchTags.every((tag) => {
          const t = tag.toLowerCase();
          return (
            p.name.toLowerCase().includes(t) ||
            (p.tag || "").toLowerCase().includes(t) ||
            p.description.toLowerCase().includes(t)
          );
        });
      const matchText =
        !inputValue ||
        p.name.toLowerCase().includes(inputValue.toLowerCase()) ||
        (p.tag || "").toLowerCase().includes(inputValue.toLowerCase());
      const matchCategory = categoryF === "All" || p.category === categoryF;
      const matchSpecies = speciesF === "All" || p.species.includes(speciesF);
      const matchWilaya = wilayaF === "All" || p.wilaya === wilayaF;
      const matchSale = !onSaleOnly || p.discount > 0;
      const matchMinPrice =
        !minPrice || finalPrice(p.price, p.discount) >= Number(minPrice);
      const matchMaxPrice =
        !maxPrice || finalPrice(p.price, p.discount) <= Number(maxPrice);
      return (
        matchSearch &&
        matchText &&
        matchCategory &&
        matchSpecies &&
        matchWilaya &&
        matchSale &&
        matchMinPrice &&
        matchMaxPrice
      );
    })
    .sort((a, b) => {
      if (sortBy === "Price: Low to High")
        return (
          finalPrice(a.price, a.discount) - finalPrice(b.price, b.discount)
        );
      if (sortBy === "Price: High to Low")
        return (
          finalPrice(b.price, b.discount) - finalPrice(a.price, a.discount)
        );
      if (sortBy === "Top Rated") return b.rating - a.rating;
      if (sortBy === "Most Reviewed") return b.reviews - a.reviews;
      return 0;
    });

  const hasActiveFilters =
    searchTags.length > 0 ||
    categoryF !== "All" ||
    speciesF !== "All" ||
    wilayaF !== "All" ||
    onSaleOnly ||
    minPrice ||
    maxPrice;
  const clearAll = () => {
    setSearchTags([]);
    setInputValue("");
    setCategoryF("All");
    setSpeciesF("All");
    setWilayaF("All");
    setOnSaleOnly(false);
    setMinPrice("");
    setMaxPrice("");
    setSortBy("Relevance");
  };

  return (
    <div className="shop-page">
      <style>{`
        .shop-page {
          min-height: 100vh;
          background-color: #F5F2EC;
          font-family: 'Manrope', sans-serif;
          padding: 40px clamp(16px, 4vw, 48px);
          box-sizing: border-box;
          margin-top: -70px;
        }

        .shop-container {
          max-width: 1120px;
          margin: 0 auto;
        }

        .shop-header {
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          flex-wrap: wrap;
          gap: 16px;
        }

        .shop-header-title {
          margin: 0 0 4px;
          font-size: 12px;
          font-weight: 700;
          color: #588157;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .shop-header h1 {
          margin: 0 0 4px;
          font-size: clamp(1.6rem, 4vw, 2.2rem);
          font-weight: 800;
          color: #2d3a2e;
          letter-spacing: -0.5px;
        }

        .shop-header-count {
          margin: 0;
          font-size: 14px;
          color: #888;
        }

        .shop-header-actions {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .shop-cart-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          background-color: #3A5A40;
          color: white;
          border: none;
          border-radius: 100px;
          padding: 11px 20px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          transition: background-color 0.2s;
          text-decoration: none;
        }

        .shop-cart-btn:hover {
          background-color: #2d4431;
        }

        .shop-upload-btn {
          background-color: #588157;
        }

        .shop-upload-btn:hover {
          background-color: #3A5A40;
        }

        .shop-cart-badge {
          background-color: #D4830A;
          color: white;
          border-radius: 50%;
          width: 18px;
          height: 18px;
          font-size: 10px;
          font-weight: 800;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .upload-link {
          text-decoration: none;
        }

        /* Verification Modal */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background-color: rgba(0,0,0,0.5);
          z-index: 1000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          box-sizing: border-box;
          animation: fadeIn 0.2s ease;
        }

        .verification-modal {
          background-color: white;
          border-radius: 24px;
          padding: 40px;
          max-width: 400px;
          width: 100%;
          text-align: center;
          box-shadow: 0 24px 60px rgba(0,0,0,0.2);
          animation: slideUp 0.3s ease;
        }

        .verification-icon {
          width: 80px;
          height: 80px;
          background-color: rgba(212, 131, 10, 0.1);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
        }

        .verification-modal h3 {
          margin: 0 0 12px;
          font-size: 20px;
          font-weight: 800;
          color: #2d3a2e;
        }

        .verification-modal p {
          margin: 0 0 24px;
          font-size: 14px;
          color: #666;
          line-height: 1.6;
        }

        .verification-actions {
          display: flex;
          justify-content: center;
        }

        .btn-primary {
          padding: 12px 32px;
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

        .btn-primary:hover {
          background-color: #2d4431;
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .tag-search-container {
          position: relative;
          margin-bottom: 20px;
        }

        .tag-search-input-wrapper {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          padding: 8px 10px 8px 36px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: text;
          min-height: 42px;
          align-items: center;
          box-sizing: border-box;
          position: relative;
          transition: border-color 0.2s;
        }

        .tag-search-input-wrapper:focus-within {
          border-color: #3A5A40;
        }

        .tag-search-icon {
          position: absolute;
          left: 12px;
          top: 13px;
        }

        .tag-chip {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background-color: #3A5A40;
          color: white;
          font-size: 11px;
          font-weight: 600;
          padding: 3px 8px 3px 10px;
          border-radius: 100px;
          white-space: nowrap;
        }

        .tag-chip-remove {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          color: rgba(255,255,255,0.7);
          display: flex;
        }

        .tag-search-input {
          border: none;
          outline: none;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          color: #2d3a2e;
          flex: 1;
          min-width: 80px;
          background-color: transparent;
          padding: 0;
        }

        .suggestions-dropdown {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background-color: white;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          box-shadow: 0 8px 24px rgba(0,0,0,0.1);
          z-index: 50;
          margin-top: 4px;
          overflow: hidden;
        }

        .suggestion-item {
          width: 100%;
          text-align: left;
          padding: 9px 14px;
          border: none;
          background-color: transparent;
          cursor: pointer;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          color: #2d3a2e;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: background-color 0.15s;
        }

        .suggestion-item:hover {
          background-color: #F5F2EC;
        }

        .mobile-filter-toggle {
          display: none;
          width: 100%;
          padding: 12px;
          background-color: white;
          border: 1.5px solid #E0DDD6;
          border-radius: 12px;
          margin-bottom: 16px;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          font-size: 13px;
          font-weight: 700;
          color: #3A5A40;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .shop-layout {
          display: grid;
          grid-template-columns: 240px 1fr;
          gap: 24px;
          align-items: start;
        }

        .filters-sidebar {
          background-color: white;
          border-radius: 20px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 2px 12px rgba(58,90,64,0.07);
          position: sticky;
          top: 16px;
          max-height: calc(100vh - 100px);
          display: flex;
          flex-direction: column;
        }

        .filters-header {
          padding: 18px 18px 0;
          flex-shrink: 0;
        }

        .filters-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .filters-title {
          display: flex;
          align-items: center;
          gap: 7px;
          margin: 0;
          font-size: 14px;
          font-weight: 800;
          color: #2d3a2e;
        }

        .filters-clear-btn {
          font-size: 11px;
          font-weight: 700;
          color: #c0392b;
          background: none;
          border: none;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          padding: 0;
        }

        .filters-close-btn {
          display: none;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          background: none;
          border: none;
          cursor: pointer;
          color: #666;
        }

        .filters-content {
          overflow-y: auto;
          padding: 0 18px 18px;
          flex: 1;
          scrollbar-width: thin;
          scrollbar-color: #E0DDD6 transparent;
        }

        .filter-section {
          border-bottom: 1px solid #F0EDE8;
          padding-bottom: 16px;
          margin-bottom: 16px;
        }

        .filter-section-toggle {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0 0 10px;
          font-family: 'Manrope', sans-serif;
        }

        .filter-section-label {
          font-size: 11px;
          font-weight: 700;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }

        .filter-section-chevron {
          transition: transform 0.2s;
        }

        .filter-section-chevron.open {
          transform: rotate(180deg);
        }

        .filter-section-content {
          animation: fadeIn 0.2s ease;
        }

        .filter-option {
          display: block;
          width: 100%;
          text-align: left;
          padding: 7px 10px;
          border-radius: 8px;
          border: none;
          cursor: pointer;
          font-size: 13px;
          font-weight: 600;
          font-family: 'Manrope', sans-serif;
          background-color: transparent;
          color: #666;
          transition: all 0.12s;
        }

        .filter-option:hover {
          background-color: rgba(58,90,64,0.05);
        }

        .filter-option.active {
          background-color: rgba(58,90,64,0.1);
          color: #3A5A40;
        }

        .wilaya-filter {
          position: relative;
        }

        .wilaya-filter-toggle {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 10px;
          border-radius: 10px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          font-weight: 600;
          color: #666;
          transition: all 0.2s;
        }

        .wilaya-filter-toggle.active {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.07);
          color: #3A5A40;
        }

        .wilaya-filter-actions {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .wilaya-filter-clear {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          display: flex;
          color: #3A5A40;
        }

        .wilaya-filter-chevron {
          transition: transform 0.2s;
        }

        .wilaya-filter-chevron.open {
          transform: rotate(180deg);
        }

        .wilaya-filter-menu {
          position: absolute;
          top: calc(100% + 4px);
          left: 0;
          right: 0;
          background-color: white;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          box-shadow: 0 8px 24px rgba(0,0,0,0.12);
          z-index: 200;
          overflow: hidden;
        }

        .wilaya-filter-search {
          padding: 8px 10px;
          border-bottom: 1px solid #F0EDE8;
        }

        .wilaya-filter-search input {
          width: 100%;
          padding: 6px 10px;
          border-radius: 8px;
          border: 1.5px solid #E0DDD6;
          font-size: 12px;
          font-family: 'Manrope', sans-serif;
          color: #2d3a2e;
          outline: none;
          box-sizing: border-box;
        }

        .wilaya-filter-search input:focus {
          border-color: #3A5A40;
        }

        .wilaya-filter-options {
          max-height: 200px;
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: #E0DDD6 transparent;
        }

        .wilaya-filter-option {
          display: block;
          width: 100%;
          text-align: left;
          padding: 8px 12px;
          border: none;
          cursor: pointer;
          font-size: 12px;
          font-family: 'Manrope', sans-serif;
          font-weight: 500;
          background-color: transparent;
          color: #444;
          transition: background-color 0.1s;
        }

        .wilaya-filter-option:hover {
          background-color: #F5F2EC;
        }

        .wilaya-filter-option.active {
          background-color: rgba(58,90,64,0.08);
          color: #3A5A40;
          font-weight: 700;
        }

        .wilaya-filter-empty {
          margin: 0;
          padding: 12px;
          font-size: 12px;
          color: #aaa;
          text-align: center;
        }

        .price-range-inputs {
          display: flex;
          gap: 8px;
        }

        .price-range-inputs input {
          flex: 1;
          padding: 8px 10px;
          border-radius: 10px;
          border: 1.5px solid #E0DDD6;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          color: #2d3a2e;
          width: 100%;
          box-sizing: border-box;
          outline: none;
          transition: border-color 0.2s;
        }

        .price-range-inputs input:focus {
          border-color: #3A5A40;
        }

        .sale-toggle-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 8px 10px;
          border-radius: 10px;
          border: 1.5px solid #E0DDD6;
          background-color: transparent;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #666;
          transition: all 0.12s;
        }

        .sale-toggle-btn.active {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.08);
          color: #3A5A40;
        }

        .sale-toggle-checkbox {
          width: 16px;
          height: 16px;
          border-radius: 4px;
          border: 2px solid #ccc;
          background-color: transparent;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: all 0.12s;
        }

        .sale-toggle-btn.active .sale-toggle-checkbox {
          border-color: #3A5A40;
          background-color: #3A5A40;
          color: white;
        }

        .shop-main {
          min-width: 0;
        }

        .shop-sort-bar {
          display: flex;
          justify-content: flex-end;
          margin-bottom: 16px;
        }

        .shop-sort-dropdown {
          position: relative;
        }

        .shop-sort-toggle {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 10px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
          font-family: 'Manrope', sans-serif;
          color: #3A5A40;
        }

        .shop-sort-chevron {
          transition: transform 0.2s;
        }

        .shop-sort-chevron.open {
          transform: rotate(180deg);
        }

        .shop-sort-menu {
          position: absolute;
          top: calc(100% + 4px);
          right: 0;
          background-color: white;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          box-shadow: 0 8px 24px rgba(0,0,0,0.1);
          z-index: 100;
          overflow: hidden;
          min-width: 200px;
        }

        .shop-sort-option {
          display: block;
          width: 100%;
          text-align: left;
          padding: 10px 14px;
          border: none;
          cursor: pointer;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          font-weight: 500;
          background-color: transparent;
          color: #444;
          transition: background-color 0.15s;
        }

        .shop-sort-option:hover {
          background-color: #F5F2EC;
        }

        .shop-sort-option.active {
          background-color: rgba(58,90,64,0.08);
          color: #3A5A40;
          font-weight: 700;
        }

        .shop-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
          gap: 18px;
        }

        .empty-state {
          text-align: center;
          padding: 60px 0;
          color: #aaa;
        }

        .empty-state-icon {
          font-size: 40px;
          margin: 0 0 12px;
        }

        .empty-state-text {
          font-size: 15px;
          font-weight: 600;
          margin: 0 0 12px;
        }

        .empty-state-btn {
          padding: 8px 20px;
          border-radius: 10px;
          border: 1.5px solid #E0DDD6;
          background: white;
          color: #3A5A40;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          transition: all 0.2s;
        }

        .empty-state-btn:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.05);
        }

        .product-card-link {
          text-decoration: none;
        }

        .product-card {
          background-color: white;
          border-radius: 20px;
          overflow: hidden;
          border: 1px solid #E0DDD6;
          box-shadow: 0 2px 12px rgba(58,90,64,0.07);
          transition: transform 0.2s, box-shadow 0.2s;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          position: relative;
        }

        .product-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 32px rgba(58,90,64,0.14);
        }

        .product-card-image-container {
          position: relative;
          height: 180px;
          overflow: hidden;
          background-color: #F5F2EC;
        }

        .product-card-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s;
        }

        .product-card:hover .product-card-image {
          transform: scale(1.05);
        }

        .product-card-discount {
          position: absolute;
          top: 10px;
          left: 10px;
          background-color: #c0392b;
          color: white;
          font-size: 10px;
          font-weight: 800;
          padding: 3px 8px;
          border-radius: 100px;
          letter-spacing: 0.3px;
        }

        .product-card-wishlist {
          position: absolute;
          top: 10px;
          right: 10px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background-color: rgba(255,255,255,0.92);
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.12);
          transition: transform 0.2s;
        }

        .product-card-wishlist:hover {
          transform: scale(1.1);
        }

        .product-card-content {
          padding: 14px 14px 12px;
        }

        .product-card-category {
          display: inline-block;
          background-color: rgba(58,90,64,0.09);
          color: #3A5A40;
          font-size: 10px;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 100px;
          margin-bottom: 8px;
          letter-spacing: 0.3px;
        }

        .product-card-name {
          margin: 0 0 4px;
          font-size: 13px;
          font-weight: 700;
          color: #2d3a2e;
          line-height: 1.3;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .product-card-description {
          margin: 0 0 10px;
          font-size: 11px;
          color: #888;
          line-height: 1.5;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .product-card-rating {
          display: flex;
          align-items: center;
          gap: 4px;
          margin-bottom: 10px;
        }

        .product-card-rating span:first-of-type {
          font-size: 11px;
          font-weight: 700;
          color: #2d3a2e;
        }

        .product-card-rating span:last-child {
          font-size: 11px;
          color: #aaa;
        }

        .product-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .product-card-prices {
          display: flex;
          align-items: center;
          gap: 6px;
          flex-wrap: wrap;
        }

        .product-card-old-price {
          font-size: 11px;
          color: #bbb;
          text-decoration: line-through;
        }

        .product-card-price {
          font-size: 14px;
          font-weight: 800;
          color: #3A5A40;
        }

        .product-card-add-btn {
          display: flex;
          align-items: center;
          gap: 5px;
          background-color: #3A5A40;
          color: white;
          border: none;
          border-radius: 10px;
          padding: 7px 12px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          transition: background-color 0.15s;
        }

        .product-card-add-btn:hover {
          background-color: #2d4431;
        }

        .cart-toast {
          position: fixed;
          bottom: 28px;
          left: 50%;
          transform: translateX(-50%);
          background-color: #2d3a2e;
          color: white;
          padding: 12px 22px;
          border-radius: 100px;
          font-size: 13px;
          font-weight: 600;
          font-family: 'Manrope', sans-serif;
          box-shadow: 0 8px 24px rgba(0,0,0,0.2);
          z-index: 9999;
          animation: slideIn 0.3s ease forwards;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .filters-overlay {
          display: none;
          position: fixed;
          inset: 0;
          background-color: rgba(0,0,0,0.5);
          z-index: 99;
          opacity: 0;
          visibility: hidden;
          transition: opacity 0.3s, visibility 0.3s;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-50%) translateY(20px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }

        @media (max-width: 968px) {
          .shop-layout {
            grid-template-columns: 200px 1fr;
            gap: 20px;
          }

          .shop-grid {
            grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
            gap: 16px;
          }

          .verification-modal {
            margin: 20px;
          }
        }

        @media (max-width: 768px) {
          .shop-page {
            padding: 24px 16px;
            margin-top: -60px;
          }

          .shop-header {
            flex-direction: column;
            align-items: flex-start;
          }

          .shop-header-actions {
            width: 100%;
            justify-content: flex-end;
          }

          .mobile-filter-toggle {
            display: flex;
          }

          .shop-layout {
            grid-template-columns: 1fr;
            gap: 20px;
          }

          .filters-sidebar {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 100;
            border-radius: 0;
            max-height: 100vh;
            transform: translateX(-100%);
            transition: transform 0.3s ease;
            overflow-y: auto;
          }

          .filters-sidebar.open {
            transform: translateX(0);
          }

          .filters-overlay.open {
            display: block;
            opacity: 1;
            visibility: visible;
          }

          .filters-close-btn {
            display: flex;
          }

          .shop-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 14px;
          }

          .product-card-image-container {
            height: 160px;
          }
        }

        @media (max-width: 480px) {
          .shop-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }

          .shop-header-actions {
            gap: 8px;
          }

          .shop-cart-btn {
            padding: 10px 16px;
            font-size: 12px;
          }

          .shop-upload-btn span {
            display: none;
          }

          .shop-upload-btn {
            padding: 10px !important;
          }

          .verification-modal {
            padding: 32px 24px;
          }

          .verification-modal h3 {
            font-size: 18px;
          }

          .product-card-image-container {
            height: 140px;
          }

          .product-card-content {
            padding: 12px;
          }

          .product-card-name {
            font-size: 12px;
          }

          .product-card-description {
            display: none;
          }

          .product-card-add-btn {
            padding: 6px 10px;
            font-size: 10px;
          }

          .shop-sort-toggle {
            font-size: 11px;
            padding: 6px 12px;
          }
        }

        @media (max-width: 380px) {
          .shop-grid {
            gap: 10px;
          }

          .product-card {
            border-radius: 16px;
          }

          .product-card-image-container {
            height: 120px;
          }
        }

        @media (hover: none) and (pointer: coarse) {
          .product-card:hover {
            transform: none;
            box-shadow: 0 2px 12px rgba(58,90,64,0.07);
          }

          .product-card:hover .product-card-image {
            transform: none;
          }

          .product-card-wishlist {
            width: 36px;
            height: 36px;
          }

          .filter-option,
          .wilaya-filter-option,
          .shop-sort-option,
          .suggestion-item {
            min-height: 44px;
            display: flex;
            align-items: center;
          }

          .product-card-add-btn {
            min-height: 36px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .product-card,
          .product-card-image,
          .filters-sidebar,
          .filter-section-content,
          .cart-toast,
          .modal-overlay,
          .verification-modal {
            transition: none;
            animation: none;
          }
        }
      `}</style>

      {showVerificationModal && (
        <VerificationModal onClose={() => setShowVerificationModal(false)} />
      )}

      <div className="shop-container">
        <div className="shop-header">
          <div>
            <p className="shop-header-title">Pawlink Store</p>
            <h1>Pet Shop</h1>
            <p className="shop-header-count">
              {loading
                ? "Loading products…"
                : `${filtered.length} product${filtered.length !== 1 ? "s" : ""} available`}
            </p>
          </div>

          <div className="shop-header-actions">
            {isPetShop && (
              <button
                onClick={handleSellClick}
                className="shop-cart-btn shop-upload-btn"
              >
                <Plus size={15} />
                <span>Sell Product</span>
              </button>
            )}

            <button onClick={() => setCartOpen(true)} className="shop-cart-btn">
              <ShoppingCart size={15} />
              <span>Cart</span>
              {cartCount > 0 && (
                <span className="shop-cart-badge">{cartCount}</span>
              )}
            </button>
          </div>
        </div>

        {error && (
          <p
            style={{
              color: "#c0392b",
              fontSize: "13px",
              fontWeight: "600",
              marginBottom: "16px",
            }}
          >
            {error}
          </p>
        )}

        <TagSearchBar
          tags={searchTags}
          onAdd={addSearchTag}
          onRemove={removeSearchTag}
          inputValue={inputValue}
          onInputChange={setInputValue}
        />

        <button
          className="mobile-filter-toggle"
          onClick={() => setMobileFiltersOpen(true)}
        >
          <SlidersHorizontal size={16} />
          Filters{" "}
          {hasActiveFilters && <span style={{ color: "#D4830A" }}>•</span>}
        </button>

        <div
          className={`filters-overlay ${mobileFiltersOpen ? "open" : ""}`}
          onClick={() => setMobileFiltersOpen(false)}
        />

        <div className="shop-layout">
          <div className={`filters-sidebar ${mobileFiltersOpen ? "open" : ""}`}>
            <div className="filters-header">
              <div className="filters-header-row">
                <h3 className="filters-title">
                  <SlidersHorizontal size={14} color="#3A5A40" />
                  Filters
                </h3>
                <div
                  style={{ display: "flex", gap: "8px", alignItems: "center" }}
                >
                  {hasActiveFilters && (
                    <button
                      onClick={() => {
                        clearAll();
                        setMobileFiltersOpen(false);
                      }}
                      className="filters-clear-btn"
                    >
                      Clear all
                    </button>
                  )}
                  <button
                    className="filters-close-btn"
                    onClick={() => setMobileFiltersOpen(false)}
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
            </div>

            <div className="filters-content">
              <FilterSection label="Category">
                {["All", ...ALL_TAGS].map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategoryF(c)}
                    className={`filter-option ${categoryF === c ? "active" : ""}`}
                  >
                    {c}
                  </button>
                ))}
              </FilterSection>

              <FilterSection label="For">
                {["All", ...ALL_SPECIES].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSpeciesF(s)}
                    className={`filter-option ${speciesF === s ? "active" : ""}`}
                  >
                    {s}
                  </button>
                ))}
              </FilterSection>

              <FilterSection label="Wilaya" defaultOpen={false}>
                <WilayaFilter value={wilayaF} onChange={setWilayaF} />
              </FilterSection>

              <FilterSection label="Price Range (DZD)">
                <div className="price-range-inputs">
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </div>
              </FilterSection>

              <FilterSection label="Deals" defaultOpen={false}>
                <button
                  onClick={() => setOnSaleOnly((p) => !p)}
                  className={`sale-toggle-btn ${onSaleOnly ? "active" : ""}`}
                >
                  <div className="sale-toggle-checkbox">
                    {onSaleOnly && <span>✓</span>}
                  </div>
                  On Sale Only
                </button>
              </FilterSection>
            </div>
          </div>

          <div className="shop-main">
            <div className="shop-sort-bar">
              <div ref={sortRef} className="shop-sort-dropdown">
                <button
                  onClick={() => setShowSortMenu((p) => !p)}
                  className="shop-sort-toggle"
                >
                  Sort: {sortBy}{" "}
                  <ChevronDown
                    size={13}
                    className={`shop-sort-chevron ${showSortMenu ? "open" : ""}`}
                  />
                </button>
                {showSortMenu && (
                  <div className="shop-sort-menu">
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setSortBy(opt);
                          setShowSortMenu(false);
                        }}
                        className={`shop-sort-option ${opt === sortBy ? "active" : ""}`}
                      >
                        {opt} {opt === sortBy && "✓"}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="empty-state">
                <p className="empty-state-icon">🛍️</p>
                <p className="empty-state-text">
                  No products match your filters.
                </p>
                <button onClick={clearAll} className="empty-state-btn">
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="shop-grid">
                {filtered.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    wishlisted={wishlistSet.has(product._id)}
                    onWishlist={toggleWishlist}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <CartDrawer />

      {cartToast && (
        <div className="cart-toast">
          <ShoppingCart size={14} /> <strong>{cartToast}</strong> added to cart
        </div>
      )}
    </div>
  );
};

export default ShopPage;
2;
