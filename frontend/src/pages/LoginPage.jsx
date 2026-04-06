import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader } from "lucide-react";
import { useNavigate } from "react-router-dom";

const schema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const images = ["/slider1.jpg", "/slider2.jpg", "/slider3.jpg"];

const LoginPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
  });
  const [showPassword, setShowPassword] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const navigate = useNavigate();

useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const token = params.get("token");

  if (token) {
    // Save token
    localStorage.setItem("token", token);

    // Fetch user data (optional but improves UX)
    fetch("http://localhost:3000/api/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          localStorage.setItem("user", JSON.stringify(data.user));
        }
      })
      .finally(() => {
        // Redirect to home
        window.location.href = "/";
      });
  }
}, []);

  const onSubmit = async (data) => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        localStorage.setItem("token", result.token);
        localStorage.setItem("user", JSON.stringify(result.user));
        window.location.href = "/";
      } else {
        setSubmitError(result.message);
      }
    } catch (error) {

      setSubmitError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const pressed = new Set();

    const onDown = (e) => {
      pressed.add(e.key.toLowerCase());
      if (pressed.has("control") && pressed.has("a") && pressed.has("d")) {
        e.preventDefault();
        navigate("/admin/login");
      }
    };

    const onUp = (e) => pressed.delete(e.key.toLowerCase());

    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [navigate]); 

  const socialButtonStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    flex: 1,
    padding: "11px 16px",
    borderRadius: "10px",
    border: "2px solid #DAD7CD",
    backgroundColor: "white",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    color: "#333",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#DAD7CD",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          borderRadius: "20px",
          overflow: "hidden",
          boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          width: "900px",
          height: "560px",
        }}
      >
        {/* LEFT: Image Slider */}
        <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
          <div
            style={{
              display: "flex",
              height: "100%",
              transform: `translateX(-${currentIndex * 100}%)`,
              transition: "transform 0.5s ease-in-out",
            }}
          >
            {images.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`slide-${i}`}
                style={{ minWidth: "100%", height: "100%", objectFit: "cover" }}
              />
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              bottom: "12px",
              width: "100%",
              display: "flex",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            {images.map((_, i) => (
              <div
                key={i}
                onClick={() => setCurrentIndex(i)}
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                  cursor: "pointer",
                  backgroundColor:
                    i === currentIndex ? "#3A5A40" : "rgba(255,255,255,0.7)",
                  transition: "background-color 0.3s",
                }}
              />
            ))}
          </div>
        </div>

        {/* RIGHT: Login Form */}
        <div
          style={{
            flex: 1,
            backgroundColor: "white",
            padding: "40px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            overflowY: "auto",
          }}
        >
          <h1
            style={{
              color: "#3A5A40",
              margin: "0 0 8px 0",
              fontSize: "2rem",
              display: "flex",
              justifyContent: "center",
            }}
          >
            Welcome Back
          </h1>
          <p
            style={{
              textAlign: "center",
              marginTop: "0px",
              color: "#666",
              fontSize: "14px",
            }}
          >
            Don't have an account?{" "}
            <a
              href="/register"
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#2d4431";
                e.currentTarget.style.textDecoration = "underline";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "#3A5A40";
                e.currentTarget.style.textDecoration = "none";
              }}
              style={{
                color: "#3A5A40",
                fontWeight: "bold",
                textDecoration: "none",
              }}
            >
              Sign up
            </a>
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  color: "#3A5A40",
                  fontWeight: "bold",
                  marginBottom: "8px",
                }}
              >
                Email
              </label>
              <input
                type="email"
                placeholder="john.doe@example.com"
                {...register("email")}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: "10px",
                  border: errors.email ? "2px solid red" : "2px solid #DAD7CD",
                  outline: "none",
                  fontSize: "14px",
                  boxSizing: "border-box",
                }}
              />
              {errors.email && (
                <p
                  style={{
                    color: "red",
                    fontSize: "12px",
                    margin: "4px 0 0 0",
                  }}
                >
                  {errors.email.message}
                </p>
              )}
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label
                style={{
                  display: "block",
                  color: "#3A5A40",
                  fontWeight: "bold",
                  marginBottom: "8px",
                }}
              >
                Password
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  {...register("password")}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    paddingRight: "44px",
                    borderRadius: "10px",
                    border: errors.password
                      ? "2px solid red"
                      : "2px solid #DAD7CD",
                    outline: "none",
                    fontSize: "14px",
                    boxSizing: "border-box",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    padding: 0,
                    display: "flex",
                    alignItems: "center",
                    color: "#888",
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p
                  style={{
                    color: "red",
                    fontSize: "12px",
                    margin: "4px 0 0 0",
                  }}
                >
                  {errors.password.message}
                </p>
              )}
            </div>

            {submitError && (
              <p
                style={{
                  color: "red",
                  fontSize: "13px",
                  textAlign: "center",
                  margin: "0 0 12px 0",
                  backgroundColor: "#fff0f0",
                  padding: "8px 12px",
                  borderRadius: "8px",
                  border: "1px solid #fcc",
                }}
              >
                {submitError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              onMouseEnter={(e) =>
                !submitting &&
                (e.currentTarget.style.backgroundColor = "#2d4431")
              }
              onMouseLeave={(e) =>
                !submitting &&
                (e.currentTarget.style.backgroundColor = "#3A5A40")
              }
              style={{
                width: "100%",
                padding: "14px",
                backgroundColor: submitting ? "#588157" : "#3A5A40",
                color: "white",
                border: "none",
                borderRadius: "10px",
                fontSize: "16px",
                fontWeight: "bold",
                cursor: submitting ? "not-allowed" : "pointer",
                transition: "background-color 0.2s",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                opacity: submitting ? 0.8 : 1,
              }}
            >
              {submitting ? (
                <>
                  <Loader
                    size={18}
                    style={{ animation: "spin 1s linear infinite" }}
                  />{" "}
                  Logging in...
                </>
              ) : (
                "Login"
              )}
            </button>

            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                margin: "20px 0",
              }}
            >
              <div
                style={{ flex: 1, height: "1px", backgroundColor: "#588157" }}
              />
              <span
                style={{
                  padding: "0 10px",
                  color: "#588157",
                  fontWeight: "500",
                }}
              >
                Or Continue With
              </span>
              <div
                style={{ flex: 1, height: "1px", backgroundColor: "#588157" }}
              />
            </div>

            <div style={{ display: "flex", gap: "12px" }}>
              <button
                type="button"
                style={socialButtonStyle}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.borderColor = "#3A5A40")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.borderColor = "#DAD7CD")
                }
                onClick={() =>
                  (window.location.href =
                    "http://localhost:3000/api/auth/google")
                }
              >
                <img src="/Google.svg" alt="Google" /> Google
              </button>
              <button
                type="button"
                style={socialButtonStyle}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.borderColor = "#1877F2")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.borderColor = "#DAD7CD")
                }
                onClick={() =>
                  (window.location.href =
                    "http://localhost:3000/api/auth/facebook")
                }
              >
                <img src="/Facebook2.svg" alt="Facebook" /> Facebook
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
