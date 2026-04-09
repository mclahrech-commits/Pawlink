import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  Heart,
  ChevronDown,
  X,
  SlidersHorizontal,
  Tag,
  Star,
} from "lucide-react";
import "@fontsource/manrope";
import { useUser } from "../components/UserContext";
import CartDrawer from "../components/CartDrawer";

// TODO: replace with GET /api/products
import { fetchProducts } from "../utils/products";
import { getImageUrl } from "../utils/getImageUrl";

import { useSearchParams } from 'react-router-dom'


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

// ── Helpers ───────────────────────────────────────────────────────────────────
const finalPrice = (price, discount) =>
  discount > 0 ? price * (1 - discount / 100) : price;

const formatPrice = (n) => String(n).toLocaleString("fr-DZ") + " DZD";

// ── Collapsible section (same as PetsPage) ─────────────────────────────────────
const FilterSection = ({ label, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div
      style={{
        borderBottom: "1px solid #F0EDE8",
        paddingBottom: open ? "16px" : 0,
        marginBottom: "16px",
      }}
    >
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: "0 0 10px",
          fontFamily: "Manrope, sans-serif",
        }}
      >
        <span
          style={{
            fontSize: "11px",
            fontWeight: "700",
            color: "#888",
            textTransform: "uppercase",
            letterSpacing: "0.8px",
          }}
        >
          {label}
        </span>
        <ChevronDown
          size={14}
          color="#aaa"
          style={{
            transform: open ? "rotate(180deg)" : "rotate(0)",
            transition: "transform 0.2s",
          }}
        />
      </button>
      {open && children}
    </div>
  );
};

// ── Tag search bar (same pattern as PetsPage) ──────────────────────────────────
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
    <div style={{ position: "relative" }}>
      <div
        onClick={() => inputRef.current?.focus()}
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "6px",
          padding: "8px 10px 8px 36px",
          borderRadius: "12px",
          border: "1.5px solid #E0DDD6",
          backgroundColor: "white",
          cursor: "text",
          minHeight: "42px",
          alignItems: "center",
          boxSizing: "border-box",
        }}
      >
        <Search
          size={14}
          color="#aaa"
          style={{ position: "absolute", left: "12px", top: "13px" }}
        />
        {tags.map((tag) => (
          <span
            key={tag}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "5px",
              backgroundColor: "#3A5A40",
              color: "white",
              fontSize: "11px",
              fontWeight: "600",
              padding: "3px 8px 3px 10px",
              borderRadius: "100px",
              whiteSpace: "nowrap",
            }}
          >
            {tag}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(tag);
              }}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 0,
                color: "rgba(255,255,255,0.7)",
                display: "flex",
              }}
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
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            backgroundColor: "white",
            borderRadius: "12px",
            border: "1.5px solid #E0DDD6",
            boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
            zIndex: 50,
            marginTop: "4px",
            overflow: "hidden",
          }}
        >
          {suggestions.map((s) => (
            <button
              key={s}
              onMouseDown={() => {
                onAdd(s);
                onInputChange("");
              }}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "9px 14px",
                border: "none",
                backgroundColor: "transparent",
                cursor: "pointer",
                fontSize: "13px",
                fontFamily: "Manrope, sans-serif",
                color: "#2d3a2e",
                fontWeight: "500",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#F5F2EC")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "transparent")
              }
            >
              <Tag size={12} color="#3A5A40" /> {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ── Product Card (enhanced from your Post component) ──────────────────────────
const ProductCard = ({ product, wishlisted, onWishlist, onAddToCart }) => {
  const fp = finalPrice(product.price, product.discount);
  const hasDiscount = product.discount > 0;

  return (
    <Link to={`/product/${product._id}`} style={{ textDecoration: "none" }}>
      <div
        style={{
          backgroundColor: "white",
          borderRadius: "20px",
          overflow: "hidden",
          border: "1px solid #E0DDD6",
          boxShadow: "0 2px 12px rgba(58,90,64,0.07)",
          transition: "transform 0.2s, box-shadow 0.2s",
          cursor: "pointer",
          fontFamily: "Manrope, sans-serif",
          position: "relative",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-4px)";
          e.currentTarget.style.boxShadow = "0 12px 32px rgba(58,90,64,0.14)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = "0 2px 12px rgba(58,90,64,0.07)";
        }}
      >
        {/* Image */}
        <div
          style={{
            position: "relative",
            height: "180px",
            overflow: "hidden",
            backgroundColor: "#F5F2EC",
          }}
        >
          <img
            src={getImageUrl(product.image) || "/placeholder.jpg"}
            alt={product.name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />

          {/* Discount badge */}
          {hasDiscount && (
            <span
              style={{
                position: "absolute",
                top: "10px",
                left: "10px",
                backgroundColor: "#c0392b",
                color: "white",
                fontSize: "10px",
                fontWeight: "800",
                padding: "3px 8px",
                borderRadius: "100px",
                letterSpacing: "0.3px",
              }}
            >
              -{product.discount}%
            </span>
          )}

          {/* Wishlist */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onWishlist(product._id);
            }}
            style={{
              position: "absolute",
              top: "10px",
              right: "10px",
              width: "32px",
              height: "32px",
              borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.92)",
              border: "none",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            }}
          >
            <Heart
              size={15}
              fill={wishlisted ? "#e74c3c" : "none"}
              color={wishlisted ? "#e74c3c" : "#888"}
            />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: "14px 14px 12px" }}>
          {/* Tag */}
          <span
            style={{
              display: "inline-block",
              backgroundColor: "rgba(58,90,64,0.09)",
              color: "#3A5A40",
              fontSize: "10px",
              fontWeight: "700",
              padding: "3px 10px",
              borderRadius: "100px",
              marginBottom: "8px",
              letterSpacing: "0.3px",
            }}
          >
            {product.category}
          </span>

          <p
            style={{
              margin: "0 0 4px",
              fontSize: "13px",
              fontWeight: "700",
              color: "#2d3a2e",
              lineHeight: "1.3",
            }}
          >
            {product.name}
          </p>
          <p
            style={{
              margin: "0 0 10px",
              fontSize: "11px",
              color: "#888",
              lineHeight: "1.5",
            }}
          >
            {product.description}
          </p>

          {/* Rating */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              marginBottom: "10px",
            }}
          >
            <Star size={11} fill="#D4830A" color="#D4830A" />
            <span
              style={{ fontSize: "11px", fontWeight: "700", color: "#2d3a2e" }}
            >
              {product.rating}
            </span>
            <span style={{ fontSize: "11px", color: "#aaa" }}>
              ({product.reviews})
            </span>
          </div>

          {/* Price + cart */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {hasDiscount && (
                <span
                  style={{
                    fontSize: "11px",
                    color: "#bbb",
                    textDecoration: "line-through",
                  }}
                >
                  {formatPrice(product.price)}
                </span>
              )}
              <span
                style={{
                  fontSize: "14px",
                  fontWeight: "800",
                  color: "#3A5A40",
                }}
              >
                {formatPrice(fp)}
              </span>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onAddToCart(product);
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "5px",
                backgroundColor: "#3A5A40",
                color: "white",
                border: "none",
                borderRadius: "10px",
                padding: "7px 12px",
                fontSize: "11px",
                fontWeight: "700",
                cursor: "pointer",
                fontFamily: "Manrope, sans-serif",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.backgroundColor = "#2d4431")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.backgroundColor = "#3A5A40")
              }
            >
              <ShoppingCart size={12} /> Add
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
};

// ── Main Page ──────────────────────────────────────────────────────────────────
const ShopPage = () => {
  const { user, updateUser, syncWishlist } = useUser();
  //my changes
  const [products, setProducts] = useState([]);
  const [searchParams] = useSearchParams()  // ← ADD HERE inside
  const ownerFilter = searchParams.get('owner')  // ← ADD HERE
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const data = await fetchProducts({ owner: ownerFilter });
        setProducts(data);
      } catch (err) {
        setError("Failed to load products");
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, [ownerFilter]);
  //
  const [inputValue, setInputValue] = useState("");
  const [searchTags, setSearchTags] = useState([]);
  const [categoryF, setCategoryF] = useState("All");
  const [speciesF, setSpeciesF] = useState("All");
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState("Relevance");
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [cartToast, setCartToast] = useState(null);
  const sortRef = useRef(null);

  // Wishlist from context (same as PetsPage)
  // TODO: POST/DELETE /api/wishlist/:productId
  const wishlistSet = new Set(user?.productWishlist || []);
  const toggleWishlist = (productId) => {
    const current = user?.productWishlist || [];
    const isWishlisted = current.includes(productId);

    if (isWishlisted) {
      syncWishlist("remove", productId); // ← but this is in UserContext not ShopPage!
    } else {
      syncWishlist("add", productId);
    }

    const next = isWishlisted
      ? current.filter((id) => id !== productId)
      : [...current, productId];
    updateUser({ productWishlist: next });
  };

  // Cart from context — persists across pages
  const { addToCart: ctxAddToCart, cartCount, setCartOpen } = useUser();

  const addToCart = (product) => {
    ctxAddToCart(product);
    setCartToast(product.name);
    setTimeout(() => setCartToast(null), 2000);
  };

  // Close sort menu on outside click
  useEffect(() => {
    const handler = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target))
        setShowSortMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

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
            p.tag.toLowerCase().includes(t) ||
            p.description.toLowerCase().includes(t)
          );
        });
      const matchText =
        !inputValue ||
        String(p.name).toLowerCase().includes(inputValue.toLowerCase()) ||
        String(p.tag).toLowerCase().includes(inputValue.toLowerCase());
      const matchCategory = categoryF === "All" || p.category === categoryF;
      const matchSpecies = speciesF === "All" || p.species.includes(speciesF);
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
    onSaleOnly ||
    minPrice ||
    maxPrice;
  const clearAll = () => {
    setSearchTags([]);
    setInputValue("");
    setCategoryF("All");
    setSpeciesF("All");
    setOnSaleOnly(false);
    setMinPrice("");
    setMaxPrice("");
    setSortBy("Relevance");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#F5F2EC",
        fontFamily: "Manrope, sans-serif",
        padding: "40px 48px",
        boxSizing: "border-box",
        marginTop: "-70px",
      }}
    >
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        input:focus { outline: none; border-color: #3A5A40 !important; }
      `}</style>

      <div style={{ maxWidth: "1120px", margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            marginBottom: "24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
          }}
        >
          <div>
            <p
              style={{
                margin: "0 0 4px",
                fontSize: "12px",
                fontWeight: "700",
                color: "#588157",
                letterSpacing: "1.5px",
                textTransform: "uppercase",
              }}
            >
              Pawlink Store
            </p>
            <h1
              style={{
                margin: "0 0 4px",
                fontSize: "2.2rem",
                fontWeight: "800",
                color: "#2d3a2e",
                letterSpacing: "-0.5px",
              }}
            >
              Pet Shop
            </h1>
            <p style={{ margin: 0, fontSize: "14px", color: "#888" }}>
              {filtered.length} product{filtered.length !== 1 ? "s" : ""}{" "}
              available
            </p>
          </div>

          {/* Cart button — opens drawer */}
          <div style={{ position: "relative" }}>
            <button
              onClick={() => setCartOpen(true)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                backgroundColor: "#3A5A40",
                color: "white",
                border: "none",
                borderRadius: "100px",
                padding: "11px 20px",
                fontSize: "13px",
                fontWeight: "700",
                cursor: "pointer",
                fontFamily: "Manrope, sans-serif",
              }}
            >
              <ShoppingCart size={15} /> Cart
              {cartCount > 0 && (
                <span
                  style={{
                    backgroundColor: "#D4830A",
                    color: "white",
                    borderRadius: "50%",
                    width: "18px",
                    height: "18px",
                    fontSize: "10px",
                    fontWeight: "800",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Search bar */}
        <div style={{ marginBottom: "20px" }}>
          <TagSearchBar
            tags={searchTags}
            onAdd={addSearchTag}
            onRemove={removeSearchTag}
            inputValue={inputValue}
            onInputChange={setInputValue}
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "240px 1fr",
            gap: "24px",
            alignItems: "start",
          }}
        >
          {/* ── FILTERS SIDEBAR ── */}
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "20px",
              border: "1px solid #E0DDD6",
              boxShadow: "0 2px 12px rgba(58,90,64,0.07)",
              position: "sticky",
              top: "16px",
              maxHeight: "calc(100vh - 100px)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div style={{ padding: "18px 18px 0", flexShrink: 0 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "16px",
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "7px" }}
                >
                  <SlidersHorizontal size={14} color="#3A5A40" />
                  <h3
                    style={{
                      margin: 0,
                      fontSize: "14px",
                      fontWeight: "800",
                      color: "#2d3a2e",
                    }}
                  >
                    Filters
                  </h3>
                </div>
                {hasActiveFilters && (
                  <button
                    onClick={clearAll}
                    style={{
                      fontSize: "11px",
                      fontWeight: "700",
                      color: "#c0392b",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontFamily: "Manrope, sans-serif",
                      padding: 0,
                    }}
                  >
                    Clear all
                  </button>
                )}
              </div>
            </div>

            <div
              style={{
                overflowY: "auto",
                padding: "0 18px 18px",
                flex: 1,
                scrollbarWidth: "thin",
                scrollbarColor: "#E0DDD6 transparent",
              }}
            >
              {/* Category */}
              <FilterSection label="Category">
                {["All", ...ALL_TAGS].map((c) => (
                  <button
                    key={c}
                    onClick={() => setCategoryF(c)}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "7px 10px",
                      borderRadius: "8px",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "600",
                      fontFamily: "Manrope, sans-serif",
                      backgroundColor:
                        categoryF === c ? "rgba(58,90,64,0.1)" : "transparent",
                      color: categoryF === c ? "#3A5A40" : "#666",
                      transition: "all 0.12s",
                    }}
                  >
                    {c}
                  </button>
                ))}
              </FilterSection>

              {/* Species */}
              <FilterSection label="For">
                {["All", ...ALL_SPECIES].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSpeciesF(s)}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "7px 10px",
                      borderRadius: "8px",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "13px",
                      fontWeight: "600",
                      fontFamily: "Manrope, sans-serif",
                      backgroundColor:
                        speciesF === s ? "rgba(58,90,64,0.1)" : "transparent",
                      color: speciesF === s ? "#3A5A40" : "#666",
                      transition: "all 0.12s",
                    }}
                  >
                    {s}
                  </button>
                ))}
              </FilterSection>

              {/* Price range */}
              <FilterSection label="Price Range (DZD)">
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type="number"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    style={{
                      flex: 1,
                      padding: "8px 10px",
                      borderRadius: "10px",
                      border: "1.5px solid #E0DDD6",
                      fontSize: "13px",
                      fontFamily: "Manrope, sans-serif",
                      color: "#2d3a2e",
                      width: "100%",
                      boxSizing: "border-box",
                    }}
                  />
                  <input
                    type="number"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    style={{
                      flex: 1,
                      padding: "8px 10px",
                      borderRadius: "10px",
                      border: "1.5px solid #E0DDD6",
                      fontSize: "13px",
                      fontFamily: "Manrope, sans-serif",
                      color: "#2d3a2e",
                      width: "100%",
                      boxSizing: "border-box",
                    }}
                  />
                </div>
              </FilterSection>

              {/* On sale toggle */}
              <FilterSection label="Deals" defaultOpen={false}>
                <button
                  onClick={() => setOnSaleOnly((p) => !p)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: "10px",
                    border: `1.5px solid ${onSaleOnly ? "#3A5A40" : "#E0DDD6"}`,
                    backgroundColor: onSaleOnly
                      ? "rgba(58,90,64,0.08)"
                      : "transparent",
                    cursor: "pointer",
                    fontFamily: "Manrope, sans-serif",
                    fontSize: "13px",
                    fontWeight: "600",
                    color: onSaleOnly ? "#3A5A40" : "#666",
                  }}
                >
                  <div
                    style={{
                      width: "16px",
                      height: "16px",
                      borderRadius: "4px",
                      border: `2px solid ${onSaleOnly ? "#3A5A40" : "#ccc"}`,
                      backgroundColor: onSaleOnly ? "#3A5A40" : "transparent",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {onSaleOnly && (
                      <span
                        style={{
                          color: "white",
                          fontSize: "10px",
                          fontWeight: "800",
                          lineHeight: 1,
                        }}
                      >
                        ✓
                      </span>
                    )}
                  </div>
                  On Sale Only
                </button>
              </FilterSection>
            </div>
          </div>

          {/* ── PRODUCT GRID ── */}
          <div>
            {/* Sort bar */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginBottom: "16px",
              }}
            >
              <div ref={sortRef} style={{ position: "relative" }}>
                <button
                  onClick={() => setShowSortMenu((p) => !p)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    padding: "8px 14px",
                    borderRadius: "10px",
                    border: "1.5px solid #E0DDD6",
                    backgroundColor: "white",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: "600",
                    fontFamily: "Manrope, sans-serif",
                    color: "#3A5A40",
                  }}
                >
                  Sort: {sortBy}{" "}
                  <ChevronDown
                    size={13}
                    style={{
                      transform: showSortMenu ? "rotate(180deg)" : "rotate(0)",
                      transition: "transform 0.2s",
                    }}
                  />
                </button>
                {showSortMenu && (
                  <div
                    style={{
                      position: "absolute",
                      top: "calc(100% + 4px)",
                      right: 0,
                      backgroundColor: "white",
                      borderRadius: "12px",
                      border: "1.5px solid #E0DDD6",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
                      zIndex: 100,
                      overflow: "hidden",
                      minWidth: "200px",
                    }}
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt}
                        onClick={() => {
                          setSortBy(opt);
                          setShowSortMenu(false);
                        }}
                        style={{
                          display: "block",
                          width: "100%",
                          textAlign: "left",
                          padding: "10px 14px",
                          border: "none",
                          cursor: "pointer",
                          fontSize: "13px",
                          fontFamily: "Manrope, sans-serif",
                          fontWeight: opt === sortBy ? "700" : "500",
                          backgroundColor:
                            opt === sortBy
                              ? "rgba(58,90,64,0.08)"
                              : "transparent",
                          color: opt === sortBy ? "#3A5A40" : "#444",
                        }}
                        onMouseEnter={(e) => {
                          if (opt !== sortBy)
                            e.currentTarget.style.backgroundColor = "#F5F2EC";
                        }}
                        onMouseLeave={(e) => {
                          if (opt !== sortBy)
                            e.currentTarget.style.backgroundColor =
                              "transparent";
                        }}
                      >
                        {opt} {opt === sortBy && "✓"}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "60px 0",
                  color: "#aaa",
                }}
              >
                <p style={{ fontSize: "40px", margin: "0 0 12px" }}>🛍️</p>
                <p
                  style={{
                    fontSize: "15px",
                    fontWeight: "600",
                    margin: "0 0 12px",
                  }}
                >
                  No products match your filters.
                </p>
                <button
                  onClick={clearAll}
                  style={{
                    padding: "8px 20px",
                    borderRadius: "10px",
                    border: "1.5px solid #E0DDD6",
                    background: "white",
                    color: "#3A5A40",
                    fontSize: "13px",
                    fontWeight: "700",
                    cursor: "pointer",
                    fontFamily: "Manrope, sans-serif",
                  }}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
                  gap: "18px",
                }}
              >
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

      {/* Cart Drawer */}
      <CartDrawer />

      {/* Add to cart toast */}
      {cartToast && (
        <div
          style={{
            position: "fixed",
            bottom: "28px",
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "#2d3a2e",
            color: "white",
            padding: "12px 22px",
            borderRadius: "100px",
            fontSize: "13px",
            fontWeight: "600",
            fontFamily: "Manrope, sans-serif",
            boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
            zIndex: 9999,
            animation: "slideIn 0.3s ease forwards",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <ShoppingCart size={14} /> <strong>{cartToast}</strong> added to cart
        </div>
      )}
    </div>
  );
};

export default ShopPage;
2;
