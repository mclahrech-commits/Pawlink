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

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const oauthErrorMessage = (code) => {
  const map = {
    google_auth_failed: "Google sign-in failed. Please try again.",
    facebook_auth_failed: "Facebook sign-in failed. Please try again.",
    google_not_configured: "Google sign-in is not configured on server.",
    facebook_not_configured: "Facebook sign-in is not configured on server.",
    account_banned: "Your account has been banned. Contact support.",
  };

  if (!code) return null;
  return (
    map[code] ||
    "Social login failed. If you use an ad blocker, allow Google domains and try again."
  );
};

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
    const errorCode = params.get("error");

    if (errorCode) {
      setSubmitError(oauthErrorMessage(errorCode));
    }

    if (token) {
      localStorage.setItem("token", token);
      fetch("http://localhost:3000/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            localStorage.setItem("user", JSON.stringify(data.user));
          }
        })
        .finally(() => {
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
    } catch {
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

  return (
    <div className="login-page">
      <style>{`
        .login-page {
          min-height: 100vh;
          background-color: #DAD7CD;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          box-sizing: border-box;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        }
        
        .login-container {
          display: flex;
          flex-direction: row;
          background-color: white;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
          width: 100%;
          max-width: 900px;
          min-height: 560px;
        }
        
        .slider-section {
          position: relative;
          flex: 1;
          overflow: hidden;
          min-height: 200px;
        }
        
        .slider-track {
          display: flex;
          height: 100%;
          transition: transform 0.5s ease-in-out;
        }
        
        .slider-image {
          min-width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .slider-dots {
          position: absolute;
          bottom: 12px;
          width: 100%;
          display: flex;
          justify-content: center;
          gap: 8px;
          padding: 0 10px;
          box-sizing: border-box;
        }
        
        .slider-dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          cursor: pointer;
          background-color: rgba(255,255,255,0.7);
          transition: background-color 0.3s;
          border: none;
          padding: 0;
        }
        
        .slider-dot.active {
          background-color: #3A5A40;
        }
        
        .form-section {
          flex: 1;
          padding: 40px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          overflow-y: auto;
          box-sizing: border-box;
        }
        
        .login-title {
          color: #3A5A40;
          margin: 0 0 8px 0;
          font-size: clamp(1.5rem, 4vw, 2rem);
          text-align: center;
        }
        
        .login-subtitle {
          text-align: center;
          margin: 0 0 24px 0;
          color: #666;
          font-size: 14px;
        }
        
        .signup-link {
          color: #3A5A40;
          font-weight: bold;
          text-decoration: none;
          transition: color 0.2s;
        }
        
        .signup-link:hover {
          color: #2d4431;
          text-decoration: underline;
        }
        
        .form-group {
          margin-bottom: 20px;
        }
        
        .form-label {
          display: block;
          color: #3A5A40;
          font-weight: bold;
          margin-bottom: 8px;
          font-size: 14px;
        }
        
        .form-input {
          width: 100%;
          padding: 12px 16px;
          border-radius: 10px;
          border: 2px solid #DAD7CD;
          outline: none;
          font-size: 14px;
          box-sizing: border-box;
          transition: border-color 0.2s;
          font-family: inherit;
        }
        
        .form-input:focus {
          border-color: #3A5A40;
        }
        
        .form-input.error {
          border-color: red;
        }
        
        .error-message {
          color: red;
          font-size: 12px;
          margin: 4px 0 0 0;
        }
        
        .password-wrapper {
          position: relative;
        }
        
        .password-toggle {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          cursor: pointer;
          padding: 0;
          display: flex;
          align-items: center;
          color: #888;
          transition: color 0.2s;
        }
        
        .password-toggle:hover {
          color: #3A5A40;
        }
        
        .submit-error {
          color: red;
          font-size: 13px;
          text-align: center;
          margin: 0 0 12px 0;
          background-color: #fff0f0;
          padding: 8px 12px;
          border-radius: 8px;
          border: 1px solid #fcc;
        }
        
        .login-button {
          width: 100%;
          padding: 14px;
          background-color: #3A5A40;
          color: white;
          border: none;
          border-radius: 10px;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
          transition: background-color 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-family: inherit;
        }
        
        .login-button:hover:not(:disabled) {
          background-color: #2d4431;
        }
        
        .login-button:disabled {
          background-color: #588157;
          cursor: not-allowed;
          opacity: 0.8;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .spinner {
          animation: spin 1s linear infinite;
        }
        
        .divider {
          display: flex;
          align-items: center;
          margin: 20px 0;
          gap: 10px;
        }
        
        .divider-line {
          flex: 1;
          height: 1px;
          background-color: #588157;
        }
        
        .divider-text {
          color: #588157;
          font-weight: 500;
          font-size: 14px;
          white-space: nowrap;
        }
        
        .social-buttons {
          display: flex;
          gap: 12px;
        }
        
        .social-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          flex: 1;
          padding: 11px 16px;
          border-radius: 10px;
          border: 2px solid #DAD7CD;
          background-color: white;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          color: #333;
          transition: all 0.2s;
          font-family: inherit;
        }
        
        .social-button:hover {
          border-color: #3A5A40;
          background-color: #f9f9f9;
        }
        
        .social-button img {
          width: 20px;
          height: 20px;
        }
        
        /* Tablet breakpoint */
        @media (max-width: 768px) {
          .login-container {
            flex-direction: column;
            max-width: 500px;
            min-height: auto;
          }
          
          .slider-section {
            height: 200px;
            min-height: 200px;
          }
          
          .form-section {
            padding: 30px 24px;
          }
        }
        
        /* Mobile breakpoint */
        @media (max-width: 480px) {
          .login-page {
            padding: 0;
            align-items: flex-start;
          }
          
          .login-container {
            border-radius: 0;
            box-shadow: none;
            min-height: 100vh;
          }
          
          .slider-section {
            display: none;
          }
          
          .form-section {
            padding: 40px 20px;
            justify-content: flex-start;
            padding-top: 60px;
          }
          
          .social-buttons {
            flex-direction: column;
          }
          
          .login-title {
            font-size: 1.75rem;
          }
        }
        
        /* Touch devices */
        @media (hover: none) and (pointer: coarse) {
          .form-input, .login-button, .social-button {
            font-size: 16px; /* Prevents zoom on iOS */
          }
        }
      `}</style>

      <div className="login-container">
        {/* LEFT: Image Slider */}
        <div className="slider-section">
          <div
            className="slider-track"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {images.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`slide-${i}`}
                className="slider-image"
              />
            ))}
          </div>
          <div className="slider-dots">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`slider-dot ${i === currentIndex ? "active" : ""}`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>
        </div>

        {/* RIGHT: Login Form */}
        <div className="form-section">
          <h1 className="login-title">Welcome Back</h1>
          <p className="login-subtitle">
            Don't have an account?{" "}
            <a href="/register" className="signup-link">
              Sign up
            </a>
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                placeholder="john.doe@example.com"
                {...register("email")}
                className={`form-input ${errors.email ? "error" : ""}`}
              />
              {errors.email && (
                <p className="error-message">{errors.email.message}</p>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  {...register("password")}
                  className={`form-input ${errors.password ? "error" : ""}`}
                  style={{ paddingRight: "44px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="password-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <p className="error-message">{errors.password.message}</p>
              )}
              <div style={{ textAlign: "right", marginTop: "8px" }}>
                <a href="/reset-password" style={{ fontSize: "13px", color: "#3A5A40", textDecoration: "none", fontWeight: "600" }}>Forgot password?</a>
              </div>
            </div>

            {submitError && <p className="submit-error">{submitError}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="login-button"
            >
              {submitting ? (
                <>
                  <Loader size={18} className="spinner" /> Logging in...
                </>
              ) : (
                "Login"
              )}
            </button>

            <div className="divider">
              <div className="divider-line" />
              <span className="divider-text">Or Continue With</span>
              <div className="divider-line" />
            </div>

            <div className="social-buttons">
              <button
                type="button"
                className="social-button"
                onClick={() =>
                  window.location.assign(`${API_URL}/auth/google`)
                }
              >
                <img src="/Google.svg" alt="Google" /> Google
              </button>
              <button
                type="button"
                className="social-button"
                onClick={() =>
                  window.location.assign(`${API_URL}/auth/facebook`)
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
