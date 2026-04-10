import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Heart,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  Home,
  PawPrint,
  MessageSquare,
  User,
  Clock,
  X,
  AlertCircle,
  Syringe,
  Scissors,
} from "lucide-react";
import "@fontsource/manrope";
import "@fontsource/sail";
import { useUser } from "../components/UserContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const STEPS = [
  { id: 1, icon: <Home size={16} />, label: "Living Situation" },
  { id: 2, icon: <PawPrint size={16} />, label: "Your Pets" },
  { id: 3, icon: <User size={16} />, label: "About You" },
  { id: 4, icon: <MessageSquare size={16} />, label: "Your Message" },
];

const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "12px",
  border: "1.5px solid #E0DDD6",
  backgroundColor: "white",
  fontSize: "13px",
  fontFamily: "Manrope, sans-serif",
  color: "#2d3a2e",
  outline: "none",
  boxSizing: "border-box",
};

const OptionButton = ({ label, selected, onClick }) => (
  <button
    onClick={onClick}
    style={{
      padding: "10px 18px",
      borderRadius: "12px",
      border: `1.5px solid ${selected ? "#3A5A40" : "#E0DDD6"}`,
      backgroundColor: selected ? "rgba(58,90,64,0.08)" : "white",
      color: selected ? "#3A5A40" : "#888",
      fontSize: "13px",
      fontWeight: "600",
      fontFamily: "Manrope, sans-serif",
      cursor: "pointer",
      transition: "all 0.15s",
    }}
  >
    {label}
  </button>
);

// Helper: format age from weeks
const formatAge = (weeks) => {
  if (!weeks) return "";
  if (weeks < 4) return `${Math.round(weeks * 7)} days`;
  if (weeks < 52) return `${Math.round(weeks / 4.33)} months`;
  const y = weeks / 52;
  return `${y % 1 === 0 ? y : y.toFixed(1)} year${y >= 2 ? "s" : ""}`;
};

const AdoptPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();

  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [existingReq, setExistingReq] = useState(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [requesting, setRequesting] = useState(false);

  const [form, setForm] = useState({
    housing: "",
    hasGarden: "",
    hasPets: "",
    petDetails: "",
    experience: "",
    name: user?.name || "",
    phone: user?.phone || "",
    message: "",
  });

  const set = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));

  // Fetch pet data from API
  useEffect(() => {
    const fetchPet = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/animals/${id}`);
        const data = await response.json();

        if (data.success) {
          setPet(data.data);
        } else {
          setError(data.message || "Pet not found");
        }
      } catch (err) {
        console.error("Error fetching pet:", err);
        setError("Failed to load pet details");
      } finally {
        setLoading(false);
      }
    };

    fetchPet();
  }, [id]);

  // Check for existing adoption request
  useEffect(() => {
    const fetchExistingRequest = async () => {
      if (!user) return;
      try {
        const response = await fetch(`${API_URL}/animals/my-requests`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        const data = await response.json();
        if (data.success) {
          const pending = data.data.find(
            (req) => req.pet._id === id && req.status === "pending",
          );
          if (pending) {
            setExistingReq(pending);
          }
        }
      } catch (err) {
        console.error("Error fetching requests:", err);
      }
    };

    if (user && id) {
      fetchExistingRequest();
    }
  }, [user, id]);

  const canNext = () => {
    if (step === 1) return !!form.housing && !!form.hasGarden;
    if (step === 2) return !!form.hasPets;
    if (step === 3)
      return !!form.name && form.phone.length === 10 && !!form.experience;
    if (step === 4) return form.message.trim().length > 10;
    return true;
  };

  const handleSubmit = async () => {
    if (!user) {
      alert("Please login to submit an adoption request");
      navigate("/login");
      return;
    }

    setRequesting(true);
    try {
      const response = await fetch(`${API_URL}/animals/${id}/adopt`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({
          contactPhone: form.phone,
          address: form.address || "",
          message: form.message,
          reason: `Housing: ${form.housing}, Garden: ${form.hasGarden}, Has Pets: ${form.hasPets}, Pet Details: ${form.petDetails}, Experience: ${form.experience}`,
          experience:
            form.experience === "None"
              ? "beginner"
              : form.experience === "Some experience"
                ? "intermediate"
                : "experienced",
          homeType:
            form.housing === "House"
              ? "house"
              : form.housing === "Apartment"
                ? "apartment"
                : "other",
          hasOtherPets: form.hasPets === "Yes",
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitted(true);
      } else {
        alert(data.message || "Failed to submit request");
      }
    } catch (err) {
      console.error("Error submitting request:", err);
      alert("Failed to submit request");
    } finally {
      setRequesting(false);
    }
  };

  const handleCancel = async () => {
    try {
      const response = await fetch(
        `${API_URL}/animals/requests/${existingReq._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          body: JSON.stringify({ status: "cancelled" }),
        },
      );

      if (response.ok) {
        setExistingReq(null);
        setShowCancelConfirm(false);
      } else {
        alert("Failed to cancel request");
      }
    } catch (err) {
      console.error("Error cancelling request:", err);
      alert("Failed to cancel request");
    }
  };

  if (loading) {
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
          <p>Loading pet details...</p>
        </div>
      </div>
    );
  }

  if (error || !pet) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#F5F2EC",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
          fontFamily: "Manrope, sans-serif",
        }}
      >
        <div
          style={{
            textAlign: "center",
            backgroundColor: "white",
            padding: "40px",
            borderRadius: "20px",
            maxWidth: "400px",
          }}
        >
          <AlertCircle
            size={48}
            color="#e74c3c"
            style={{ marginBottom: "16px" }}
          />
          <h2 style={{ margin: "0 0 8px", color: "#2d3a2e" }}>Pet Not Found</h2>
          <p style={{ color: "#888", marginBottom: "24px" }}>
            {error || "The pet you are looking for does not exist."}
          </p>
          <button
            onClick={() => navigate("/pets")}
            style={{
              backgroundColor: "#3A5A40",
              color: "white",
              padding: "12px 24px",
              borderRadius: "12px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Back to Pets
          </button>
        </div>
      </div>
    );
  }

  // Success screen
  if (submitted) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#F5F2EC",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Manrope, sans-serif",
          padding: "40px",
        }}
      >
        <div style={{ textAlign: "center", maxWidth: "420px" }}>
          <div style={{ fontSize: "60px", marginBottom: "16px" }}>🐾</div>
          <h2
            style={{
              margin: "0 0 10px",
              fontSize: "1.8rem",
              fontWeight: "800",
              color: "#2d3a2e",
              fontFamily: "Sail, serif",
              fontStyle: "italic",
            }}
          >
            Request Sent!
          </h2>
          <p
            style={{
              margin: "0 0 24px",
              color: "#888",
              fontSize: "14px",
              lineHeight: "1.7",
            }}
          >
            Your adoption request for{" "}
            <strong style={{ color: "#3A5A40" }}>{pet.name}</strong> has been
            submitted. The shelter will review your application and get back to
            you soon.
          </p>
          <div
            style={{ display: "flex", gap: "12px", justifyContent: "center" }}
          >
            <button
              onClick={() => navigate("/pets")}
              style={{
                padding: "12px 24px",
                borderRadius: "12px",
                border: "1.5px solid #E0DDD6",
                backgroundColor: "white",
                color: "#3A5A40",
                fontSize: "13px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              Browse More Pets
            </button>
            <button
              onClick={() => navigate("/profile")}
              style={{
                padding: "12px 24px",
                borderRadius: "12px",
                border: "none",
                backgroundColor: "#3A5A40",
                color: "white",
                fontSize: "13px",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              My Requests
            </button>
          </div>
        </div>
      </div>
    );
  }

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
        input:focus, textarea:focus, select:focus { outline: none; border-color: #3A5A40 !important; }
      `}</style>

      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
        <button
          onClick={() => navigate("/pets")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            background: "none",
            border: "none",
            color: "#888",
            fontSize: "13px",
            fontWeight: "600",
            cursor: "pointer",
            marginBottom: "28px",
            fontFamily: "Manrope, sans-serif",
            padding: 0,
          }}
        >
          <ArrowLeft size={15} /> Back to Pets
        </button>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "340px 1fr",
            gap: "28px",
            alignItems: "start",
          }}
        >
          {/* LEFT — Pet Card */}
          <div style={{ position: "sticky", top: "24px" }}>
            <div
              style={{
                backgroundColor: "white",
                borderRadius: "20px",
                overflow: "hidden",
                boxShadow: "0 2px 20px rgba(58,90,64,0.1)",
                border: "1px solid #E0DDD6",
                animation: "fadeUp 0.4s ease forwards",
              }}
            >
              <div
                style={{
                  position: "relative",
                  height: "220px",
                  overflow: "hidden",
                }}
              >
                <img
                  src={pet.image || "/placeholder.jpg"}
                  alt={pet.name}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(to top, rgba(20,35,20,0.7) 0%, transparent 55%)",
                  }}
                />
                <div
                  style={{ position: "absolute", bottom: "14px", left: "16px" }}
                >
                  <h2
                    style={{
                      margin: 0,
                      fontSize: "1.6rem",
                      fontWeight: "400",
                      color: "white",
                      fontFamily: "Sail, serif",
                      fontStyle: "italic",
                    }}
                  >
                    {pet.name}
                  </h2>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "12px",
                      color: "rgba(255,255,255,0.85)",
                    }}
                  >
                    {formatAge(pet.ageWeeks)} • {pet.breed}
                  </p>
                </div>
              </div>
              <div style={{ padding: "18px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "14px",
                  }}
                >
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      fontSize: "12px",
                      color: "#888",
                    }}
                  >
                    <MapPin size={12} /> {pet.location}
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: "700",
                      padding: "2px 10px",
                      borderRadius: "100px",
                      backgroundColor:
                        pet.gender === "Male"
                          ? "rgba(37,99,235,0.08)"
                          : "rgba(219,39,119,0.08)",
                      color: pet.gender === "Male" ? "#2563EB" : "#db2777",
                    }}
                  >
                    {pet.gender}
                  </span>
                </div>
                <p
                  style={{
                    margin: "0 0 14px",
                    fontSize: "13px",
                    color: "#5a6a5c",
                    lineHeight: "1.7",
                  }}
                >
                  {pet.description ||
                    `${pet.name} is looking for a loving forever home.`}
                </p>

                {/* Health Info */}
                {(pet.vaccinated !== undefined ||
                  pet.neutered !== undefined) && (
                  <div style={{ marginBottom: "14px" }}>
                    <p
                      style={{
                        margin: "0 0 8px",
                        fontSize: "11px",
                        fontWeight: "700",
                        color: "#3A5A40",
                        textTransform: "uppercase",
                        letterSpacing: "1px",
                      }}
                    >
                      Health
                    </p>
                    <div style={{ display: "flex", gap: "12px" }}>
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          fontSize: "11px",
                          color: pet.vaccinated ? "#28a745" : "#888",
                        }}
                      >
                        <Syringe size={12} /> Vaccinated:{" "}
                        {pet.vaccinated ? "Yes" : "No"}
                      </span>
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          fontSize: "11px",
                          color: pet.neutered ? "#28a745" : "#888",
                        }}
                      >
                        <Scissors size={12} /> Neutered:{" "}
                        {pet.neutered ? "Yes" : "No"}
                      </span>
                    </div>
                  </div>
                )}

                <p
                  style={{
                    margin: "0 0 8px",
                    fontSize: "11px",
                    fontWeight: "700",
                    color: "#3A5A40",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  Traits
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {pet.traits?.map((t) => (
                    <span
                      key={t}
                      style={{
                        padding: "5px 12px",
                        borderRadius: "100px",
                        backgroundColor: "rgba(88,129,87,0.1)",
                        color: "#3A5A40",
                        fontSize: "11px",
                        fontWeight: "600",
                        border: "1px solid rgba(88,129,87,0.2)",
                      }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <div
                  style={{
                    marginTop: "14px",
                    padding: "12px",
                    backgroundColor: "#F5F2EC",
                    borderRadius: "12px",
                  }}
                >
                  <p style={{ margin: 0, fontSize: "12px", color: "#888" }}>
                    Listed by
                  </p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "13px",
                      fontWeight: "700",
                      color: "#3A5A40",
                    }}
                  >
                    {pet.owner?.shopName || pet.owner?.name || "Shelter"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — Form */}
          <div
            style={{
              animation: "fadeUp 0.4s ease forwards",
              animationDelay: "0.1s",
            }}
          >
            {existingReq ? (
              /* PENDING REQUEST BANNER */
              <div>
                {showCancelConfirm && (
                  <div
                    style={{
                      position: "fixed",
                      inset: 0,
                      backgroundColor: "rgba(0,0,0,0.45)",
                      zIndex: 100,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "20px",
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: "white",
                        borderRadius: "20px",
                        padding: "28px",
                        maxWidth: "400px",
                        width: "100%",
                      }}
                    >
                      <h3
                        style={{
                          margin: "0 0 10px",
                          fontSize: "16px",
                          fontWeight: "800",
                          color: "#c0392b",
                        }}
                      >
                        Cancel your request?
                      </h3>
                      <p
                        style={{
                          margin: "0 0 22px",
                          fontSize: "13px",
                          color: "#888",
                        }}
                      >
                        This will withdraw your adoption request for{" "}
                        <strong>{pet.name}</strong>.
                      </p>
                      <div style={{ display: "flex", gap: "10px" }}>
                        <button
                          onClick={() => setShowCancelConfirm(false)}
                          style={{
                            flex: 1,
                            padding: "11px",
                            borderRadius: "12px",
                            border: "1.5px solid #E0DDD6",
                            background: "transparent",
                            cursor: "pointer",
                          }}
                        >
                          Keep Request
                        </button>
                        <button
                          onClick={handleCancel}
                          style={{
                            flex: 1,
                            padding: "11px",
                            borderRadius: "12px",
                            border: "none",
                            backgroundColor: "#c0392b",
                            color: "white",
                            cursor: "pointer",
                          }}
                        >
                          Yes, Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div
                  style={{
                    backgroundColor: "white",
                    borderRadius: "20px",
                    padding: "32px",
                    border: "1.5px solid rgba(212,131,10,0.3)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      marginBottom: "20px",
                    }}
                  >
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "50%",
                        backgroundColor: "rgba(212,131,10,0.12)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Clock size={22} color="#D4830A" />
                    </div>
                    <div>
                      <h3
                        style={{
                          margin: 0,
                          fontSize: "1.1rem",
                          fontWeight: "800",
                          color: "#2d3a2e",
                        }}
                      >
                        Request Pending Review
                      </h3>
                      <p
                        style={{
                          margin: 0,
                          fontSize: "12px",
                          color: "#D4830A",
                          fontWeight: "600",
                        }}
                      >
                        Submitted{" "}
                        {new Date(existingReq.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <p
                    style={{
                      margin: "0 0 20px",
                      fontSize: "14px",
                      color: "#5a6a5c",
                    }}
                  >
                    You've already submitted an adoption request for{" "}
                    <strong>{pet.name}</strong>. The shelter is reviewing your
                    application.
                  </p>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <button
                      onClick={() => navigate("/pets")}
                      style={{
                        flex: 1,
                        padding: "12px",
                        borderRadius: "12px",
                        border: "1.5px solid #E0DDD6",
                        background: "transparent",
                        cursor: "pointer",
                      }}
                    >
                      Browse More Pets
                    </button>
                    <button
                      onClick={() => setShowCancelConfirm(true)}
                      style={{
                        padding: "12px 20px",
                        borderRadius: "12px",
                        border: "1.5px solid rgba(192,57,43,0.3)",
                        background: "rgba(192,57,43,0.05)",
                        color: "#c0392b",
                        cursor: "pointer",
                      }}
                    >
                      <X size={14} /> Cancel Request
                    </button>
                  </div>
                </div>
              </div>
            ) : pet.adoptionStatus === "Pending" ? (
              /* PET IS ALREADY PENDING */
              <div
                style={{
                  backgroundColor: "white",
                  borderRadius: "20px",
                  padding: "32px",
                  textAlign: "center",
                }}
              >
                <Clock
                  size={48}
                  color="#D4830A"
                  style={{ marginBottom: "16px" }}
                />
                <h3
                  style={{
                    margin: "0 0 8px",
                    fontSize: "18px",
                    fontWeight: "800",
                    color: "#2d3a2e",
                  }}
                >
                  Adoption Pending
                </h3>
                <p
                  style={{
                    margin: "0 0 24px",
                    color: "#888",
                    fontSize: "14px",
                  }}
                >
                  This pet is currently under review by another potential
                  adopter.
                </p>
                <button
                  onClick={() => navigate("/pets")}
                  style={{
                    padding: "12px 24px",
                    borderRadius: "12px",
                    backgroundColor: "#3A5A40",
                    color: "white",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Browse Other Pets
                </button>
              </div>
            ) : (
              /* MULTI-STEP FORM */
              <>
                {/* Step indicator */}
                <div
                  style={{
                    backgroundColor: "white",
                    borderRadius: "16px",
                    padding: "20px 24px",
                    marginBottom: "20px",
                    border: "1px solid #E0DDD6",
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 14px",
                      fontSize: "12px",
                      fontWeight: "700",
                      color: "#888",
                      textTransform: "uppercase",
                    }}
                  >
                    Adoption Application · Step {step} of {STEPS.length}
                  </p>
                  <div style={{ display: "flex", alignItems: "center" }}>
                    {STEPS.map((s, i) => (
                      <React.Fragment key={s.id}>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "6px",
                            flex: 1,
                          }}
                        >
                          <div
                            style={{
                              width: "36px",
                              height: "36px",
                              borderRadius: "50%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              backgroundColor:
                                step > s.id
                                  ? "#3A5A40"
                                  : step === s.id
                                    ? "#3A5A40"
                                    : "#E0DDD6",
                              color: step >= s.id ? "white" : "#aaa",
                            }}
                          >
                            {step > s.id ? <CheckCircle size={16} /> : s.icon}
                          </div>
                          <span
                            style={{
                              fontSize: "10px",
                              fontWeight: "600",
                              color: step >= s.id ? "#3A5A40" : "#aaa",
                            }}
                          >
                            {s.label}
                          </span>
                        </div>
                        {i < STEPS.length - 1 && (
                          <div
                            style={{
                              flex: 1,
                              height: "2px",
                              backgroundColor:
                                step > s.id ? "#3A5A40" : "#E0DDD6",
                              marginBottom: "22px",
                            }}
                          />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                {/* Form card */}
                <div
                  style={{
                    backgroundColor: "white",
                    borderRadius: "20px",
                    padding: "28px",
                    border: "1px solid #E0DDD6",
                  }}
                >
                  {step === 1 && (
                    <div>
                      <h3
                        style={{
                          margin: "0 0 6px",
                          fontSize: "1.2rem",
                          fontWeight: "800",
                          color: "#2d3a2e",
                        }}
                      >
                        Your Living Situation
                      </h3>
                      <p
                        style={{
                          margin: "0 0 24px",
                          fontSize: "13px",
                          color: "#888",
                        }}
                      >
                        Help us understand your home environment.
                      </p>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          fontWeight: "700",
                          color: "#5a6a5c",
                          marginBottom: "10px",
                        }}
                      >
                        Type of housing
                      </label>
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexWrap: "wrap",
                          marginBottom: "22px",
                        }}
                      >
                        {["House", "Apartment", "Villa", "Other"].map((h) => (
                          <OptionButton
                            key={h}
                            label={h}
                            selected={form.housing === h}
                            onClick={() => set("housing", h)}
                          />
                        ))}
                      </div>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          fontWeight: "700",
                          color: "#5a6a5c",
                          marginBottom: "10px",
                        }}
                      >
                        Do you have a garden or outdoor space?
                      </label>
                      <div style={{ display: "flex", gap: "10px" }}>
                        {["Yes", "No"].map((h) => (
                          <OptionButton
                            key={h}
                            label={h}
                            selected={form.hasGarden === h}
                            onClick={() => set("hasGarden", h)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div>
                      <h3
                        style={{
                          margin: "0 0 6px",
                          fontSize: "1.2rem",
                          fontWeight: "800",
                          color: "#2d3a2e",
                        }}
                      >
                        Other Pets at Home
                      </h3>
                      <p
                        style={{
                          margin: "0 0 24px",
                          fontSize: "13px",
                          color: "#888",
                        }}
                      >
                        Helps us ensure {pet.name} will feel comfortable.
                      </p>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          fontWeight: "700",
                          color: "#5a6a5c",
                          marginBottom: "10px",
                        }}
                      >
                        Do you currently have pets?
                      </label>
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          marginBottom: form.hasPets === "Yes" ? "22px" : 0,
                        }}
                      >
                        {["Yes", "No"].map((h) => (
                          <OptionButton
                            key={h}
                            label={h}
                            selected={form.hasPets === h}
                            onClick={() => set("hasPets", h)}
                          />
                        ))}
                      </div>
                      {form.hasPets === "Yes" && (
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "12px",
                              fontWeight: "700",
                              color: "#5a6a5c",
                              marginBottom: "8px",
                            }}
                          >
                            Tell us about them
                          </label>
                          <textarea
                            value={form.petDetails}
                            onChange={(e) => set("petDetails", e.target.value)}
                            placeholder='e.g. "I have a 3yr Labrador and a tabby cat."'
                            rows={3}
                            style={{ ...inputStyle, resize: "none" }}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {step === 3 && (
                    <div>
                      <h3
                        style={{
                          margin: "0 0 6px",
                          fontSize: "1.2rem",
                          fontWeight: "800",
                          color: "#2d3a2e",
                        }}
                      >
                        About You
                      </h3>
                      <p
                        style={{
                          margin: "0 0 24px",
                          fontSize: "13px",
                          color: "#888",
                        }}
                      >
                        Basic contact information and experience level.
                      </p>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "16px",
                          marginBottom: "22px",
                        }}
                      >
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "12px",
                              fontWeight: "700",
                              color: "#5a6a5c",
                              marginBottom: "8px",
                            }}
                          >
                            Full Name
                          </label>
                          <input
                            value={form.name}
                            onChange={(e) => set("name", e.target.value)}
                            placeholder="Your name"
                            style={inputStyle}
                          />
                        </div>
                        <div>
                          <label
                            style={{
                              display: "block",
                              fontSize: "12px",
                              fontWeight: "700",
                              color: "#5a6a5c",
                              marginBottom: "8px",
                            }}
                          >
                            Phone Number
                          </label>
                          <input
                            value={form.phone}
                            onChange={(e) =>
                              set(
                                "phone",
                                e.target.value.replace(/\D/g, "").slice(0, 10),
                              )
                            }
                            placeholder="0xxxxxxxxx"
                            style={inputStyle}
                          />
                          {form.phone.length > 0 && form.phone.length < 10 && (
                            <p
                              style={{
                                margin: "5px 0 0",
                                fontSize: "11px",
                                color: "#e74c3c",
                              }}
                            >
                              {form.phone.length}/10 digits
                            </p>
                          )}
                        </div>
                      </div>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          fontWeight: "700",
                          color: "#5a6a5c",
                          marginBottom: "10px",
                        }}
                      >
                        Experience with pets
                      </label>
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexWrap: "wrap",
                        }}
                      >
                        {["None", "Some experience", "Very experienced"].map(
                          (h) => (
                            <OptionButton
                              key={h}
                              label={h}
                              selected={form.experience === h}
                              onClick={() => set("experience", h)}
                            />
                          ),
                        )}
                      </div>
                    </div>
                  )}

                  {step === 4 && (
                    <div>
                      <h3
                        style={{
                          margin: "0 0 6px",
                          fontSize: "1.2rem",
                          fontWeight: "800",
                          color: "#2d3a2e",
                        }}
                      >
                        Your Message
                      </h3>
                      <p
                        style={{
                          margin: "0 0 24px",
                          fontSize: "13px",
                          color: "#888",
                        }}
                      >
                        Tell the shelter why {pet.name} would be a great fit.
                      </p>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          fontWeight: "700",
                          color: "#5a6a5c",
                          marginBottom: "8px",
                        }}
                      >
                        Personal message
                      </label>
                      <textarea
                        value={form.message}
                        onChange={(e) => set("message", e.target.value)}
                        placeholder={`Tell us why you want to adopt ${pet.name}...`}
                        rows={6}
                        style={{
                          ...inputStyle,
                          resize: "none",
                          marginBottom: "8px",
                        }}
                      />
                      <p
                        style={{
                          margin: 0,
                          fontSize: "11px",
                          color:
                            form.message.trim().length < 10
                              ? "#e74c3c"
                              : "#aaa",
                        }}
                      >
                        {form.message.trim().length}/10 characters minimum
                      </p>
                    </div>
                  )}

                  {/* Nav buttons */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginTop: "32px",
                      gap: "12px",
                    }}
                  >
                    {step > 1 && (
                      <button
                        onClick={() => setStep((s) => s - 1)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "12px 22px",
                          borderRadius: "12px",
                          border: "1.5px solid #E0DDD6",
                          background: "transparent",
                          cursor: "pointer",
                        }}
                      >
                        <ChevronLeft size={15} /> Back
                      </button>
                    )}
                    {step < 4 ? (
                      <button
                        onClick={() => setStep((s) => s + 1)}
                        disabled={!canNext()}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "12px 28px",
                          borderRadius: "12px",
                          border: "none",
                          backgroundColor: canNext() ? "#3A5A40" : "#E0DDD6",
                          color: canNext() ? "white" : "#aaa",
                          cursor: canNext() ? "pointer" : "not-allowed",
                          marginLeft: "auto",
                        }}
                      >
                        Continue <ChevronRight size={15} />
                      </button>
                    ) : (
                      <button
                        onClick={handleSubmit}
                        disabled={!canNext() || requesting}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          padding: "12px 28px",
                          borderRadius: "12px",
                          border: "none",
                          backgroundColor:
                            canNext() && !requesting ? "#3A5A40" : "#E0DDD6",
                          color: canNext() && !requesting ? "white" : "#aaa",
                          cursor:
                            canNext() && !requesting
                              ? "pointer"
                              : "not-allowed",
                          marginLeft: "auto",
                        }}
                      >
                        <Heart size={14} />{" "}
                        {requesting
                          ? "Submitting..."
                          : "Submit Adoption Request"}
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdoptPage;
