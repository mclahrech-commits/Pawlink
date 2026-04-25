import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader, CheckCircle, ArrowLeft } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const forgotSchema = z.object({
  email: z.string().email("Please enter a valid email"),
});

const resetSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // We determine the mode based on token and logged in user
  // mode: 'forgot' | 'reset-token' | 'reset-auth'
  const [mode, setMode] = useState("forgot");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user") || "null");
    if (token) {
      setMode("reset-token");
    } else if (savedUser && savedUser._id) {
      setMode("reset-auth");
      setUser(savedUser);
    } else {
      setMode("forgot");
    }
  }, [token]);

  const schema = mode === "forgot" ? forgotSchema : resetSchema;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      let endpoint = "";
      let method = "";
      let body = {};
      let headers = { "Content-Type": "application/json" };

      if (mode === "forgot") {
        endpoint = `${API_URL}/auth/forgot-password`;
        method = "POST";
        body = { email: data.email };
      } else if (mode === "reset-token") {
        endpoint = `${API_URL}/auth/reset-password/${token}`;
        method = "POST";
        body = { password: data.password };
      } else if (mode === "reset-auth") {
        // Logged in user hitting their own profile update endpoint
        endpoint = `${API_URL}/users/${user._id || user.id}`;
        method = "PUT";
        body = { password: data.password };
        const authToken = localStorage.getItem("token");
        headers["Authorization"] = `Bearer ${authToken}`;
      }

      const response = await fetch(endpoint, {
        method,
        headers,
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (response.ok && result.success !== false) {
        if (mode === "forgot") {
          setSuccessMsg("If an account exists, a reset link has been sent to your email.");
          reset();
        } else if (mode === "reset-token") {
          setSuccessMsg("Your password has been successfully reset! Redirecting to login...");
          setTimeout(() => navigate("/login"), 3000);
        } else if (mode === "reset-auth") {
          setSuccessMsg("Your password has been securely updated.");
          reset();
        }
      } else {
        setErrorMsg(result.message || "An error occurred. Please try again.");
      }
    } catch (err) {
      setErrorMsg("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="reset-page">
      <style>{`
        .reset-page {
          min-height: 100vh;
          background-color: #DAD7CD;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          box-sizing: border-box;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        }
        
        .reset-container {
          background-color: white;
          border-radius: 20px;
          padding: 48px;
          box-shadow: 0 10px 40px rgba(0,0,0,0.1);
          width: 100%;
          max-width: 480px;
          box-sizing: border-box;
          position: relative;
        }
        
        .back-button {
          position: absolute;
          top: 24px;
          left: 24px;
          background: none;
          border: none;
          display: flex;
          align-items: center;
          gap: 6px;
          color: #888;
          cursor: pointer;
          font-size: 14px;
          font-weight: 600;
          transition: color 0.2s;
          padding: 8px;
          border-radius: 8px;
        }
        
        .back-button:hover {
          color: #3A5A40;
          background-color: #f5f5f5;
        }

        .reset-title {
          color: #3A5A40;
          margin: 0 0 12px 0;
          font-size: 2rem;
          text-align: center;
          font-weight: 800;
        }
        
        .reset-subtitle {
          text-align: center;
          margin: 0 0 32px 0;
          color: #666;
          font-size: 15px;
          line-height: 1.5;
        }
        
        .form-group {
          margin-bottom: 24px;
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
          padding: 14px 16px;
          border-radius: 12px;
          border: 2px solid #EAE7E0;
          outline: none;
          font-size: 15px;
          box-sizing: border-box;
          transition: border-color 0.2s;
          font-family: inherit;
        }
        
        .form-input:focus {
          border-color: #3A5A40;
        }
        
        .form-input.error {
          border-color: #e74c3c;
        }
        
        .error-message {
          color: #e74c3c;
          font-size: 12px;
          margin: 6px 0 0 0;
        }
        
        .password-wrapper {
          position: relative;
        }
        
        .password-toggle {
          position: absolute;
          right: 14px;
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
        
        .alert-box {
          padding: 12px 16px;
          border-radius: 12px;
          font-size: 14px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          gap: 10px;
          line-height: 1.5;
        }
        
        .alert-error {
          background-color: #fdf2f2;
          border: 1px solid #fad2e1;
          color: #c0392b;
        }
        
        .alert-success {
          background-color: #f0fdf4;
          border: 1px solid #bbf7d0;
          color: #15803d;
        }
        
        .submit-button {
          width: 100%;
          padding: 16px;
          background-color: #3A5A40;
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-family: inherit;
          box-shadow: 0 4px 15px rgba(58,90,64,0.3);
        }
        
        .submit-button:hover:not(:disabled) {
          background-color: #2d4431;
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(58,90,64,0.4);
        }
        
        .submit-button:disabled {
          background-color: #A3B18A;
          cursor: not-allowed;
          box-shadow: none;
          transform: none;
        }
        
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        .spinner {
          animation: spin 1s linear infinite;
        }

        @media (max-width: 480px) {
          .reset-container {
            padding: 40px 24px;
            border-radius: 24px;
          }
          .back-button {
            top: 16px;
            left: 16px;
          }
        }
      `}</style>

      <div className="reset-container">
        <button 
          onClick={() => navigate(-1)} 
          className="back-button"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <h1 className="reset-title">
          {mode === "forgot" && "Reset Password"}
          {mode === "reset-token" && "Create New Password"}
          {mode === "reset-auth" && "Change Password"}
        </h1>
        
        <p className="reset-subtitle">
          {mode === "forgot" && "Enter the email associated with your account and we'll send you a link to reset your password."}
          {mode === "reset-token" && "Your new password must be at least 8 characters long."}
          {mode === "reset-auth" && "Update the password for your account to stay secure."}
        </p>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Email Input for Forgot Mode */}
          {mode === "forgot" && (
            <div className="form-group">
              <label className="form-label">Email Address</label>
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
          )}

          {/* Password Inputs for Reset Modes */}
          {(mode === "reset-token" || mode === "reset-auth") && (
            <>
              <div className="form-group">
                <label className="form-label">New Password</label>
                <div className="password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    {...register("password")}
                    className={`form-input ${errors.password ? "error" : ""}`}
                    style={{ paddingRight: "48px" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="password-toggle"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="error-message">{errors.password.message}</p>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password</label>
                <div className="password-wrapper">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm new password"
                    {...register("confirmPassword")}
                    className={`form-input ${errors.confirmPassword ? "error" : ""}`}
                    style={{ paddingRight: "48px" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="password-toggle"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="error-message">{errors.confirmPassword.message}</p>
                )}
              </div>
            </>
          )}

          {/* Alerts */}
          {errorMsg && (
            <div className="alert-box alert-error">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="alert-box alert-success">
              <CheckCircle size={20} />
              {successMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || (successMsg && mode === "reset-token")}
            className="submit-button"
          >
            {submitting ? (
              <>
                <Loader size={18} className="spinner" /> 
                {mode === "forgot" ? "Sending..." : "Updating..."}
              </>
            ) : (
              mode === "forgot" ? "Send Reset Link" : "Update Password"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
