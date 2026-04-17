import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Search,
  Heart,
  MapPin,
  ChevronRight,
  ChevronDown,
  X,
  SlidersHorizontal,
  Clock,
} from "lucide-react";
import "@fontsource/manrope";
import { useUser } from "../components/UserContext";
import { getImageUrl } from "../utils/getImageUrl";

const API_URL = "http://localhost:3000/api";

const ALL_TRAITS = [
  "Friendly",
  "Playful",
  "Calm",
  "Energetic",
  "Gentle",
  "Loyal",
  "Affectionate",
  "Curious",
  "Introverted",
  "Protective",
  "Vocal",
  "Independent",
  "Kid-friendly",
  "Good with cats",
  "Vaccinated",
  "House-trained",
  "Indoor",
  "Low-maintenance",
  "Nocturnal",
  "Smart",
  "Quiet",
  "Clean",
  "Small",
];

const UNITS = ["days", "weeks", "months", "years"];

const toWeeks = (val, unit) => {
  if (!val || isNaN(val) || val <= 0) return null;
  const n = parseFloat(val);
  switch (unit) {
    case "days":
      return n / 7;
    case "weeks":
      return n;
    case "months":
      return n * 4.33;
    case "years":
      return n * 52;
    default:
      return n;
  }
};

const formatAge = (weeks) => {
  if (!weeks || weeks < 0) return "Unknown";
  if (weeks < 4) return `${Math.round(weeks * 7)}d`;
  if (weeks < 52) return `${Math.round(weeks / 4.33)}mo`;
  const yrs = weeks / 52;
  return yrs % 1 === 0 ? `${Math.floor(yrs)}yr` : `${yrs.toFixed(1)}yr`;
};

// Custom hook for auth fetch with cleanup
const useAuthFetch = () => {
  const abortControllerRef = useRef(null);

  const fetchWithAuth = useCallback(async (url, options = {}) => {
    // Cancel any pending request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    const token = localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        let errorMessage = "Something went wrong";
        try {
          const data = await response.json();
          errorMessage = data.message || errorMessage;
        } catch (e) {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      if (error.name === "AbortError") {
        return { aborted: true };
      }
      throw error;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return fetchWithAuth;
};

// Filter Section Component
const FilterSection = React.memo(({ label, children, defaultOpen = true }) => {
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
          style={{
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s",
          }}
        />
      </button>
      {open && <div className="filter-section-content">{children}</div>}
    </div>
  );
});

// Tag Search Bar Component
const TagSearchBar = React.memo(
  ({ tags, onAdd, onRemove, inputValue, onInputChange, allTraits }) => {
    const [showSuggestions, setShowSuggestions] = useState(false);
    const inputRef = useRef(null);
    const containerRef = useRef(null);

    const suggestions = useMemo(() => {
      if (!inputValue.trim()) return [];
      return (allTraits || [])
        .filter(
          (t) =>
            !tags.includes(t) &&
            t.toLowerCase().includes(inputValue.toLowerCase()),
        )
        .slice(0, 6);
    }, [allTraits, tags, inputValue]);

    useEffect(() => {
      const handler = (e) => {
        if (containerRef.current && !containerRef.current.contains(e.target)) {
          setShowSuggestions(false);
        }
      };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, []);

    const handleKeyDown = (e) => {
      if (e.key === "Enter" && inputValue.trim()) {
        e.preventDefault();
        onAdd(inputValue.trim());
        onInputChange("");
        setShowSuggestions(false);
      }
      if (e.key === "Backspace" && !inputValue && tags.length > 0) {
        onRemove(tags[tags.length - 1]);
      }
    };

    return (
      <div className="tag-search-container" ref={containerRef}>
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
            onKeyDown={handleKeyDown}
            placeholder={
              tags.length === 0 ? "Search name, breed, or trait…" : ""
            }
            className="tag-search-input"
          />
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div className="suggestions-dropdown">
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => {
                  onAdd(s);
                  onInputChange("");
                  setShowSuggestions(false);
                }}
                className="suggestion-item"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  },
);

// Unit Dropdown Component
const UnitDropdown = React.memo(({ value, onChange, options }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="unit-dropdown">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="unit-dropdown-toggle"
        style={{
          borderColor: open ? "#3A5A40" : "#E0DDD6",
          backgroundColor: open ? "rgba(58,90,64,0.05)" : "white",
        }}
      >
        {value}
        <ChevronDown
          size={12}
          color="#3A5A40"
          style={{
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s",
          }}
        />
      </button>
      {open && (
        <div className="unit-dropdown-menu">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                onChange(opt);
                setOpen(false);
              }}
              className={`unit-dropdown-item ${opt === value ? "active" : ""}`}
            >
              {opt}{" "}
              {opt === value && <span className="unit-dropdown-check">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
});

// Age Input Component
const AgeInput = React.memo(
  ({ label, value, unit, onValueChange, onUnitChange, placeholder }) => (
    <div className="age-input-group">
      <label className="age-input-label">{label}</label>
      <div className="age-input-wrapper">
        <input
          type="number"
          min="0"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          placeholder={placeholder}
          className="age-input-field"
        />
        <UnitDropdown value={unit} onChange={onUnitChange} options={UNITS} />
      </div>
    </div>
  ),
);

// Pet Card Component
const PetCard = React.memo(({ pet, wishlisted, onWishlist, myRequest }) => {
  const navigate = useNavigate();
  const isPending = pet.status === "Pending";
  const imageUrl = pet.image
    ? `http://localhost:3000/${pet.image.replace(/^\/+/, "")}`
    : "/placeholder-pet.jpg";

  const handleWishlist = useCallback(
    (e) => {
      e.stopPropagation();
      onWishlist(pet._id);
    },
    [onWishlist, pet._id],
  );

  return (
    <div onClick={() => navigate(`/adopt/${pet._id}`)} className="pet-card">
      <div className="pet-card-image-container">
        <img
          src={getImageUrl(pet.image) || "/default-avatar.jpg"}
          alt={pet.name}
          className="pet-card-image"
        />
        <div className="pet-card-gradient" />
        <button onClick={handleWishlist} className="pet-card-wishlist-btn">
          <Heart
            size={16}
            fill={wishlisted ? "#e74c3c" : "none"}
            color={wishlisted ? "#e74c3c" : "#888"}
          />
        </button>
        {isPending && <span className="pet-card-badge pending">PENDING</span>}
        {myRequest && !isPending && (
          <span className="pet-card-badge my-request">
            <Clock size={10} /> Your Request
          </span>
        )}
        <div className="pet-card-info">
          <h3 className="pet-card-name">{pet.name}</h3>
          <p className="pet-card-meta">
            {formatAge(pet.ageWeeks)} • {pet.breed}
          </p>
        </div>
      </div>
      <div className="pet-card-content">
        <div className="pet-card-header-row">
          <span className="pet-card-location">
            <MapPin size={12} /> {pet.location}
          </span>
          <span className={`pet-card-gender ${pet.gender?.toLowerCase()}`}>
            {pet.gender}
          </span>
        </div>
        <div className="pet-card-traits">
          {pet.traits?.slice(0, 3).map((t) => (
            <span key={t} className="pet-card-trait">
              {t}
            </span>
          ))}
          {pet.traits?.length > 3 && (
            <span className="pet-card-trait-more">
              +{pet.traits.length - 3}
            </span>
          )}
        </div>
        <button
          className={`pet-card-action-btn ${myRequest ? "my-request" : ""} ${isPending ? "pending" : ""}`}
        >
          {myRequest
            ? "View Your Request"
            : isPending
              ? "Adoption Pending"
              : "Adopt Me"}{" "}
          {!isPending && !myRequest && <ChevronRight size={14} />}
        </button>
      </div>
    </div>
  );
});

// Main Pets Page Component
const PetsPage = () => {
  const { user, updateUser } = useUser();
  const navigate = useNavigate();
  const fetchWithAuth = useAuthFetch();

  // Data states
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [meta, setMeta] = useState({
    allTraits: ALL_TRAITS,
    speciesList: ["All"],
  });
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0,
    currentPage: 1,
  });

  // Filter states
  const [inputValue, setInputValue] = useState("");
  const [searchTags, setSearchTags] = useState([]);
  const [species, setSpecies] = useState("All");
  const [statusF, setStatusF] = useState("All");
  const [gender, setGender] = useState("All");
  const [traitTags, setTraitTags] = useState([]);
  const [minAgeVal, setMinAgeVal] = useState("");
  const [minAgeUnit, setMinAgeUnit] = useState("weeks");
  const [maxAgeVal, setMaxAgeVal] = useState("");
  const [maxAgeUnit, setMaxAgeUnit] = useState("years");
  const [page, setPage] = useState(1);
  const limit = 12;

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Refs to prevent infinite loops
  const initialFetchDone = useRef(false);
  const userDataFetched = useRef(false);
  const debounceTimer = useRef(null);

  // Fetch pets with debounce
  const fetchPets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();

      if (species && species !== "All") params.append("species", species);
      if (statusF && statusF !== "All") params.append("status", statusF);
      if (gender && gender !== "All") params.append("gender", gender);

      // Combine search tags and trait tags for API
      const allSearchTraits = [...new Set([...traitTags, ...searchTags])];
      if (allSearchTraits.length > 0) {
        params.append("traits", allSearchTraits.join(","));
      }

      if (inputValue?.trim()) {
        params.append("search", inputValue.trim());
      }

      const minWeeks = toWeeks(minAgeVal, minAgeUnit);
      const maxWeeks = toWeeks(maxAgeVal, maxAgeUnit);

      if (minWeeks) params.append("minAgeWeeks", minWeeks);
      if (maxWeeks) params.append("maxAgeWeeks", maxWeeks);

      params.append("page", page);
      params.append("limit", limit);

      const url = `${API_URL}/animals?${params.toString()}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.success) {
        setPets(data.data || []);
        setPagination({
          total: data.total || 0,
          pages: data.pages || 1,
          currentPage: data.currentPage || 1,
        });
        setMeta((prev) => ({
          ...prev,
          allTraits: data.meta?.allTraits || ALL_TRAITS,
          speciesList: data.meta?.speciesList
            ? ["All", ...data.meta.speciesList]
            : prev.speciesList,
        }));
      } else {
        setError(data.message || "Failed to fetch pets");
      }
    } catch (err) {
      console.error("Fetch pets error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [
    species,
    statusF,
    gender,
    traitTags,
    searchTags,
    inputValue,
    minAgeVal,
    minAgeUnit,
    maxAgeVal,
    maxAgeUnit,
    page,
  ]);

  // Debounced fetch effect
  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(() => {
      fetchPets();
    }, 300);

    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [fetchPets]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [
    species,
    statusF,
    gender,
    traitTags,
    searchTags,
    inputValue,
    minAgeVal,
    minAgeUnit,
    maxAgeVal,
    maxAgeUnit,
  ]);

  // Fetch user-specific data (wishlist and requests) - FIXED VERSION
  // REMOVE the entire wishlist part from fetchUserData, keep only adoption requests:
  useEffect(() => {
    if (!user || userDataFetched.current) return;

    const fetchUserData = async () => {
      try {
        const requestsRes = await fetchWithAuth(
          `${API_URL}/animals/my-requests`,
        );
        if (requestsRes.aborted) return;

        if (requestsRes.success) {
          const pendingPetIds =
            requestsRes.data
              ?.filter((r) => r.status === "pending" && r.pet)
              .map((r) => r.pet._id) || [];
          updateUser({ adoptionRequests: pendingPetIds });
        }

        userDataFetched.current = true;
      } catch (err) {
        console.error("Error fetching user data:", err);
      }
    };

    fetchUserData();
  }, [user?._id]);

  // Reset fetch flags when user logs out/logs in
  useEffect(() => {
    if (!user) {
      userDataFetched.current = false;
      initialFetchDone.current = false;
    }
  }, [user?._id]);

  // Memoized values
  const wishlistSet = useMemo(
    () => new Set((user?.wishlist || []).map((id) => String(id))),
    [user?.wishlist],
  );
  const myRequestedPetIds = useMemo(
    () => new Set((user?.adoptionRequests || []).map((id) => String(id))),
    [user?.adoptionRequests],
  );

  // Handlers with useCallback
  // Fix toggleWishlist — optimistic update first, rollback on error:
  const toggleWishlist = useCallback(
    async (petId) => {
      if (!user) {
        navigate("/login");
        return;
      }

      const current = user?.wishlist || [];
      const isWishlisted = current.some((id) => String(id) === String(petId));

      // Optimistic update immediately so UI feels instant
      const next = isWishlisted
        ? current.filter((id) => String(id) !== String(petId))
        : [...current, petId];
      updateUser({ wishlist: next });

      try {
        if (isWishlisted) {
          await fetchWithAuth(`${API_URL}/wishlist/animal/${petId}`, {
            method: "DELETE",
          });
        } else {
          await fetchWithAuth(`${API_URL}/wishlist/animal`, {
            method: "POST",
            body: JSON.stringify({ animalId: petId }),
          });
        }
      } catch (err) {
        // Rollback to original state on failure
        updateUser({ wishlist: current });
        console.error("Toggle wishlist error:", err);
        alert("Failed to update wishlist");
      }
    },
    [user, updateUser, fetchWithAuth, navigate],
  );

  const addSearchTag = useCallback(
    (tag) => {
      const clean = tag.trim();
      if (clean && !searchTags.includes(clean)) {
        setSearchTags((prev) => [...prev, clean]);
      }
    },
    [searchTags],
  );

  const removeSearchTag = useCallback((tag) => {
    setSearchTags((prev) => prev.filter((t) => t !== tag));
  }, []);

  const toggleTraitTag = useCallback((tag) => {
    setTraitTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }, []);

  const clearAll = useCallback(() => {
    setSearchTags([]);
    setInputValue("");
    setSpecies("All");
    setStatusF("All");
    setGender("All");
    setTraitTags([]);
    setMinAgeVal("");
    setMaxAgeVal("");
    setPage(1);
  }, []);

  const hasActiveFilters = useMemo(
    () =>
      searchTags.length > 0 ||
      species !== "All" ||
      statusF !== "All" ||
      gender !== "All" ||
      traitTags.length > 0 ||
      minAgeVal ||
      maxAgeVal ||
      inputValue,
    [
      searchTags.length,
      species,
      statusF,
      gender,
      traitTags.length,
      minAgeVal,
      maxAgeVal,
      inputValue,
    ],
  );

  // Render loading state
  if (loading && pets.length === 0) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#F5F2EC",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Manrope, sans-serif",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: "40px", marginBottom: "16px" }}>🐾</div>
          <p style={{ color: "#888" }}>Loading pets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pets-page">
      <style>{`
        .pets-page {
          min-height: 100vh;
          background-color: #F5F2EC;
          font-family: 'Manrope', sans-serif;
          padding: 40px clamp(16px, 4vw, 48px);
          box-sizing: border-box;
          margin-top: -70px;
        }

        .pets-container {
          width: 100%;
          max-width: 1400px;
          margin: 0 auto;
          padding: 0;
          box-sizing: border-box;
        }

        .pets-header {
          margin-bottom: 24px;
          padding: 0 clamp(16px, 4vw, 48px);
        }

        .pets-header-subtitle {
          margin: 0 0 4px;
          font-size: 12px;
          font-weight: 700;
          color: #588157;
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .pets-header-title {
          margin: 0 0 4px;
          font-size: clamp(1.6rem, 4vw, 2.2rem);
          font-weight: 800;
          color: #2d3a2e;
          letter-spacing: -0.5px;
        }

        .pets-header-count {
          margin: 0;
          font-size: 14px;
          color: #888;
        }

        .tag-search-container {
          position: relative;
          margin-bottom: 20px;
          padding: 0 clamp(16px, 4vw, 48px);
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
          display: flex;
          color: rgba(255,255,255,0.7);
          line-height: 1;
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

        .pets-layout {
          display: grid;
          grid-template-columns: 240px 1fr;
          gap: 24px;
          align-items: start;
          padding: 0 clamp(16px, 4vw, 48px);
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

        .filter-section-content {
          animation: fadeIn 0.2s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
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

        .age-input-group {
          margin-bottom: 10px;
        }

        .age-input-label {
          display: block;
          font-size: 11px;
          font-weight: 600;
          color: #aaa;
          margin-bottom: 5px;
        }

        .age-input-wrapper {
          display: flex;
          gap: 6px;
        }

        .age-input-field {
          flex: 1;
          padding: 8px 10px;
          border-radius: 10px;
          border: 1.5px solid #E0DDD6;
          font-size: 13px;
          font-family: 'Manrope', sans-serif;
          color: #2d3a2e;
          outline: none;
          width: 100%;
          box-sizing: border-box;
          transition: border-color 0.2s;
        }

        .age-input-field:focus {
          border-color: #3A5A40;
        }

        .unit-dropdown {
          position: relative;
          flex-shrink: 0;
        }

        .unit-dropdown-toggle {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 8px 10px;
          border-radius: 10px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          font-size: 12px;
          font-weight: 700;
          font-family: 'Manrope', sans-serif;
          color: #3A5A40;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.15s;
          min-width: 80px;
          justify-content: space-between;
        }

        .unit-dropdown-menu {
          position: absolute;
          top: calc(100% + 4px);
          right: 0;
          background-color: white;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          box-shadow: 0 8px 24px rgba(0,0,0,0.1);
          z-index: 100;
          overflow: hidden;
          min-width: 100%;
        }

        .unit-dropdown-item {
          display: block;
          width: 100%;
          text-align: left;
          padding: 9px 14px;
          border: none;
          cursor: pointer;
          font-size: 12px;
          font-weight: 500;
          font-family: 'Manrope', sans-serif;
          background-color: transparent;
          color: #444;
          transition: background-color 0.15s;
        }

        .unit-dropdown-item:hover {
          background-color: #F5F2EC;
        }

        .unit-dropdown-item.active {
          background-color: rgba(58,90,64,0.08);
          color: #3A5A40;
          font-weight: 700;
        }

        .unit-dropdown-check {
          float: right;
          color: #3A5A40;
        }

        .trait-tags-container {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .trait-tag {
          padding: 5px 11px;
          border-radius: 100px;
          border: 1.5px solid #E0DDD6;
          background-color: transparent;
          color: #666;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          transition: all 0.12s;
        }

        .trait-tag:hover {
          border-color: #3A5A40;
          color: #3A5A40;
        }

        .trait-tag.active {
          background-color: #3A5A40;
          border-color: #3A5A40;
          color: white;
        }

        .pets-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 18px;
          width: 100%;
        }

        .empty-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: 60px 20px;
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
          margin-top: 12px;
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

        .pet-card {
          background-color: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 2px 16px rgba(58,90,64,0.09);
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
          border: 1px solid #E0DDD6;
          font-family: 'Manrope', sans-serif;
          width: 100%;
          min-width: 0;
        }

        .pet-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 32px rgba(58,90,64,0.15);
        }

        .pet-card-image-container {
          position: relative;
          height: 200px;
          overflow: hidden;
        }

        .pet-card-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s;
        }

        .pet-card:hover .pet-card-image {
          transform: scale(1.05);
        }

        .pet-card-gradient {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(30,45,30,0.75) 0%, transparent 55%);
        }

        .pet-card-wishlist-btn {
          position: absolute;
          top: 12px;
          right: 12px;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          background-color: rgba(255,255,255,0.9);
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          transition: transform 0.2s, background-color 0.2s;
        }

        .pet-card-wishlist-btn:hover {
          transform: scale(1.1);
          background-color: white;
        }

        .pet-card-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          font-size: 10px;
          font-weight: 700;
          padding: 3px 10px;
          border-radius: 100px;
        }

        .pet-card-badge.pending {
          background-color: #D4830A;
          color: white;
        }

        .pet-card-badge.my-request {
          display: flex;
          align-items: center;
          gap: 4px;
          background-color: rgba(20,20,20,0.75);
          color: white;
          backdrop-filter: blur(4px);
        }

        .pet-card-info {
          position: absolute;
          bottom: 14px;
          left: 16px;
        }

        .pet-card-name {
          margin: 0;
          font-size: 1.3rem;
          font-weight: 800;
          color: white;
        }

        .pet-card-meta {
          margin: 0;
          font-size: 12px;
          color: rgba(255,255,255,0.85);
        }

        .pet-card-content {
          padding: 14px 16px 16px;
        }

        .pet-card-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 10px;
        }

        .pet-card-location {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          color: #888;
        }

        .pet-card-gender {
          font-size: 11px;
          font-weight: 700;
          padding: 2px 10px;
          border-radius: 100px;
        }

        .pet-card-gender.male {
          background-color: rgba(37,99,235,0.08);
          color: #2563EB;
        }

        .pet-card-gender.female {
          background-color: rgba(219,39,119,0.08);
          color: #db2777;
        }

        .pet-card-traits {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
          margin-bottom: 14px;
        }

        .pet-card-trait {
          padding: 4px 10px;
          border-radius: 100px;
          background-color: rgba(88,129,87,0.1);
          color: #3A5A40;
          font-size: 10px;
          font-weight: 600;
          border: 1px solid rgba(88,129,87,0.2);
        }

        .pet-card-trait-more {
          padding: 4px 10px;
          border-radius: 100px;
          background-color: #F5F2EC;
          color: #888;
          font-size: 10px;
          font-weight: 600;
        }

        .pet-card-action-btn {
          width: 100%;
          border: none;
          border-radius: 12px;
          padding: 11px;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-family: 'Manrope', sans-serif;
          transition: all 0.2s;
        }

        .pet-card-action-btn:not(.pending):not(.my-request) {
          background-color: #3A5A40;
          color: white;
        }

        .pet-card-action-btn:not(.pending):not(.my-request):hover {
          background-color: #2d4431;
        }

        .pet-card-action-btn.pending {
          background-color: #EAE7E0;
          color: #888;
          cursor: not-allowed;
        }

        .pet-card-action-btn.my-request {
          background-color: rgba(212,131,10,0.1);
          color: #D4830A;
          border: 1.5px solid rgba(212,131,10,0.3);
        }

        .pagination {
          grid-column: 1 / -1;
          display: flex;
          justify-content: center;
          gap: 8px;
          margin-top: 32px;
          align-items: center;
        }

        .pagination-btn {
          padding: 8px 16px;
          border-radius: 10px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-family: 'Manrope', sans-serif;
          font-weight: 600;
          color: #3A5A40;
          transition: all 0.2s;
        }

        .pagination-btn:hover:not(:disabled) {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.05);
        }

        .pagination-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pagination-info {
          padding: 8px 16px;
          color: #3A5A40;
          font-weight: 700;
          font-size: 14px;
        }

        @media (max-width: 968px) {
          .pets-layout {
            grid-template-columns: 200px 1fr;
            gap: 16px;
          }

          .filters-sidebar {
            max-height: calc(100vh - 80px);
          }

          .pet-card-image-container {
            height: 180px;
          }
        }

        @media (max-width: 768px) {
          .pets-page {
            padding: 24px 16px;
            margin-top: -60px;
          }

          .pets-header-title {
            font-size: 1.5rem;
          }

          .mobile-filter-toggle {
            display: flex;
          }

          .pets-layout {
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

          .filters-close-btn {
            display: flex;
          }

          .filters-overlay {
            position: fixed;
            inset: 0;
            background-color: rgba(0,0,0,0.5);
            z-index: 99;
            opacity: 0;
            visibility: hidden;
            transition: opacity 0.3s, visibility 0.3s;
          }

          .filters-overlay.open {
            opacity: 1;
            visibility: visible;
          }

          .pet-card-image-container {
            height: 160px;
          }

          .pet-card-name {
            font-size: 1.1rem;
          }

          .pet-card-content {
            padding: 12px;
          }

          .pet-card-action-btn {
            padding: 10px;
            font-size: 12px;
          }
        }

        @media (max-width: 480px) {
          .pets-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
          }

          .pet-card-image-container {
            height: 140px;
          }

          .pet-card-info {
            bottom: 10px;
            left: 12px;
          }

          .pet-card-name {
            font-size: 1rem;
          }

          .pet-card-meta {
            font-size: 11px;
          }

          .pet-card-traits {
            display: none;
          }

          .pet-card-header-row {
            margin-bottom: 8px;
          }

          .tag-search-input-wrapper {
            padding: 6px 8px 6px 32px;
            min-height: 38px;
          }

          .tag-chip {
            font-size: 10px;
            padding: 2px 6px 2px 8px;
          }
        }

        @media (max-width: 380px) {
          .pets-grid {
            gap: 10px;
          }

          .pet-card {
            border-radius: 16px;
          }

          .pet-card-image-container {
            height: 120px;
          }

          .pet-card-action-btn {
            padding: 8px;
            font-size: 11px;
          }
        }

        @media (hover: none) and (pointer: coarse) {
          .pet-card:hover {
            transform: none;
            box-shadow: 0 2px 16px rgba(58,90,64,0.09);
          }

          .pet-card:hover .pet-card-image {
            transform: none;
          }

          .pet-card-wishlist-btn:hover {
            transform: none;
          }

          .tag-chip-remove {
            padding: 4px;
            margin: -4px;
          }

          .filter-option, .trait-tag, .unit-dropdown-item, .suggestion-item {
            min-height: 44px;
            display: flex;
            align-items: center;
          }

          .pet-card-action-btn {
            min-height: 44px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .pet-card,
          .pet-card-image,
          .pet-card-wishlist-btn,
          .filters-sidebar,
          .filter-section-content {
            transition: none;
            animation: none;
          }
        }
      `}</style>

      <div className="pets-container">
        <div className="pets-header">
          <p className="pets-header-subtitle">Find Your Companion</p>
          <h1 className="pets-header-title">Pets for Adoption</h1>
          <p className="pets-header-count">
            {pagination.total} pet{pagination.total !== 1 ? "s" : ""} looking
            for a forever home
          </p>
        </div>

        <TagSearchBar
          tags={searchTags}
          onAdd={addSearchTag}
          onRemove={removeSearchTag}
          inputValue={inputValue}
          onInputChange={setInputValue}
          allTraits={ALL_TRAITS}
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

        <div className="pets-layout">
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
              <FilterSection label="Species">
                {meta.speciesList.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSpecies(s)}
                    className={`filter-option ${species === s ? "active" : ""}`}
                  >
                    {s}
                  </button>
                ))}
              </FilterSection>

              <FilterSection label="Status">
                {["All", "Available", "Pending"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusF(s)}
                    className={`filter-option ${statusF === s ? "active" : ""}`}
                  >
                    {s}
                  </button>
                ))}
              </FilterSection>

              <FilterSection label="Gender">
                {["All", "Male", "Female"].map((g) => (
                  <button
                    key={g}
                    onClick={() => setGender(g)}
                    className={`filter-option ${gender === g ? "active" : ""}`}
                  >
                    {g}
                  </button>
                ))}
              </FilterSection>

              <FilterSection label="Age Range">
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  <AgeInput
                    label="Minimum"
                    value={minAgeVal}
                    unit={minAgeUnit}
                    onValueChange={setMinAgeVal}
                    onUnitChange={setMinAgeUnit}
                    placeholder="e.g. 2"
                  />
                  <AgeInput
                    label="Maximum"
                    value={maxAgeVal}
                    unit={maxAgeUnit}
                    onValueChange={setMaxAgeVal}
                    onUnitChange={setMaxAgeUnit}
                    placeholder="e.g. 5"
                  />
                </div>
              </FilterSection>

              <FilterSection label="Temperament & Traits">
                <div className="trait-tags-container">
                  {ALL_TRAITS.map((t) => {
                    const active = traitTags.includes(t);
                    return (
                      <button
                        key={t}
                        onClick={() => toggleTraitTag(t)}
                        className={`trait-tag ${active ? "active" : ""}`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </FilterSection>
            </div>
          </div>

          <div className="pets-grid">
            {error ? (
              <div className="empty-state">
                <p className="empty-state-icon">⚠️</p>
                <p className="empty-state-text">Error loading pets</p>
                <p style={{ fontSize: "13px", color: "#888" }}>{error}</p>
                <button onClick={fetchPets} className="empty-state-btn">
                  Try Again
                </button>
              </div>
            ) : pets.length === 0 ? (
              <div className="empty-state">
                <p className="empty-state-icon">🐾</p>
                <p className="empty-state-text">No pets match your filters.</p>
                <button onClick={clearAll} className="empty-state-btn">
                  Clear filters
                </button>
              </div>
            ) : (
              <>
                {pets.map((pet) => (
                  <PetCard
                    key={pet._id}
                    pet={pet}
                    wishlisted={wishlistSet.has(String(pet._id))}
                    onWishlist={toggleWishlist}
                    myRequest={myRequestedPetIds.has(String(pet._id))}
                  />
                ))}

                {pagination.pages > 1 && (
                  <div className="pagination">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="pagination-btn"
                    >
                      Previous
                    </button>
                    <span className="pagination-info">
                      Page {page} of {pagination.pages}
                    </span>
                    <button
                      onClick={() =>
                        setPage((p) => Math.min(pagination.pages, p + 1))
                      }
                      disabled={page === pagination.pages}
                      className="pagination-btn"
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PetsPage;
