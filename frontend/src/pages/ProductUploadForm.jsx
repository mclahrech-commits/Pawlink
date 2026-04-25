// ProductUploadForm.jsx
import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Upload,
  X,
  Package,
  Tag,
  DollarSign,
  Percent,
  Box,
  PawPrint,
  CheckCircle,
  AlertCircle,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import "@fontsource/manrope";
import "@fontsource/sail";
import { getImageUrl } from "../utils/getImageUrl"; // Import the utility

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

const CATEGORIES = [
  "Food",
  "Toys",
  "Essentials",
  "Accessories",
  "Health",
  "Grooming",
];

const SPECIES_OPTIONS = ["Dog", "Cat", "Bird", "Rabbit", "Other"];

const MAX_IMAGES = 5;

const ProductUploadForm = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    discount: "",
    category: "",
    species: [],
    quantity: "",
  });

  const [images, setImages] = useState([]); // Array of { file, preview }
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const set = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
    if (errors[k]) setErrors((p) => ({ ...p, [k]: null }));
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    if (files.length + images.length > MAX_IMAGES) {
      setErrors((p) => ({
        ...p,
        images: `Maximum ${MAX_IMAGES} images allowed`,
      }));
      return;
    }

    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file), // This creates blob: URLs which getImageUrl handles
    }));

    setImages((prev) => [...prev, ...newImages]);
    setErrors((p) => ({ ...p, images: null }));

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (index) => {
    setImages((prev) => {
      const newImages = prev.filter((_, i) => i !== index);
      URL.revokeObjectURL(prev[index].preview);
      return newImages;
    });
    if (currentImageIndex >= images.length - 1) {
      setCurrentImageIndex(Math.max(0, images.length - 2));
    }
  };

  const toggleSpecies = (species) => {
    setForm((p) => ({
      ...p,
      species: p.species.includes(species)
        ? p.species.filter((s) => s !== species)
        : [...p.species, species],
    }));
    if (errors.species) setErrors((p) => ({ ...p, species: null }));
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.length < 3)
      e.name = "Name must be at least 3 characters";
    if (!form.description.trim() || form.description.length < 10)
      e.description = "Description must be at least 10 characters";
    if (!form.price || Number(form.price) <= 0)
      e.price = "Valid price required";
    if (!form.category) e.category = "Category required";
    if (form.species.length === 0) e.species = "Select at least one species";
    if (!form.quantity || Number(form.quantity) < 0 || Number(form.quantity) > 99999)
      e.quantity = "Quantity must be between 0 and 99999";
    if (images.length === 0) e.images = "At least one product image required";

    if (
      form.discount &&
      (Number(form.discount) < 0 || Number(form.discount) > 100)
    ) {
      e.discount = "Discount must be between 0-100";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("description", form.description);
      formData.append("price", Number(form.price));
      formData.append("discount", Number(form.discount) || 0);
      formData.append("category", form.category);
      formData.append("species", JSON.stringify(form.species));
      formData.append("quantity", Number(form.quantity));

      images.forEach((img) => {
        formData.append("images", img.file);
      });

      const response = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create product");
      }

      images.forEach((img) => URL.revokeObjectURL(img.preview));

      setSuccess(true);
    } catch (err) {
      setErrors((p) => ({ ...p, submit: err.message }));
    } finally {
      setLoading(false);
    }
  };

  // Helper to get display URL - uses getImageUrl for consistency
  const getDisplayUrl = (img) => {
    // For previews (blobs), getImageUrl returns them as-is
    // This ensures consistency if you later load existing product images
    return getImageUrl(img.preview) || img.preview;
  };

  if (success) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#F5F2EC",
          fontFamily:
            "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
          padding: "40px 20px",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingTop: "110px",
        }}
      >
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "24px",
            padding: "56px 48px",
            border: "1px solid #E0DDD6",
            boxShadow:
              "0 20px 60px rgba(58,90,64,0.15), 0 8px 24px rgba(58,90,64,0.08)",
            textAlign: "center",
            maxWidth: "440px",
            width: "100%",
            animation: "fadeUp 0.6s ease",
          }}
        >
          <div
            style={{
              fontSize: "60px",
              marginBottom: "16px",
              animation: "bounceIn 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
              filter: "drop-shadow(0 4px 12px rgba(58,90,64,0.2))",
            }}
          >
            🎉
          </div>

          <h2
            style={{
              margin: "0 0 10px",
              fontSize: "1.8rem",
              fontWeight: 800,
              color: "#2d3a2e",
              fontFamily: "'Sail', serif",
              fontStyle: "italic",
              animation: "slideUp 0.5s ease 0.2s both",
            }}
          >
            Product Created!
          </h2>

          <p
            style={{
              margin: "0 0 24px",
              fontSize: "14px",
              color: "#5a6a5c",
              lineHeight: 1.7,
              animation: "slideUp 0.5s ease 0.3s both",
            }}
          >
            Your product has been successfully uploaded with {images.length}{" "}
            images.
          </p>

          <button
            onClick={() => navigate("/shop")}
            style={{
              padding: "12px 32px",
              borderRadius: "100px",
              border: "none",
              fontSize: "14px",
              fontWeight: 700,
              cursor: "pointer",
              fontFamily:
                "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
              transition: "all 0.2s",
              backgroundColor: "#3A5A40",
              color: "white",
              animation: "slideUp 0.5s ease 0.4s both",
              transform: "translateY(0)",
              boxShadow: "0 4px 16px rgba(58,90,64,0.3)",
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "#2d4431";
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "0 8px 24px rgba(58,90,64,0.4)";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "#3A5A40";
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 4px 16px rgba(58,90,64,0.3)";
            }}
          >
            View Products
          </button>
        </div>

        <style>{`
          @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes bounceIn {
            0% { opacity: 0; transform: scale(0.3); }
            50% { transform: scale(1.05); }
            100% { opacity: 1; transform: scale(1); }
          }
          @keyframes slideUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="upload-page">
      <style>{`
        .upload-page {
          min-height: 100vh;
          background-color: #F5F2EC;
          font-family: 'Manrope', -apple-system, BlinkMacSystemFont, sans-serif;
          padding: 40px clamp(16px, 4vw, 48px);
          box-sizing: border-box;
          margin-top: -70px;
          padding-top: 110px;
        }
        
        .upload-page.success {
          display: flex;
          align-items: center;
          justify-content: center;
          padding-top: 40px;
          margin-top: 0;
        }
        
        .upload-container {
          max-width: 800px;
          margin: 0 auto;
        }
        
        .back-button {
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
          font-family: inherit;
          padding: 8px 0;
          transition: color 0.2s;
        }
        
        .back-button:hover {
          color: #3A5A40;
        }
        
        .page-title {
          margin: 0 0 8px;
          font-size: clamp(1.5rem, 4vw, 2rem);
          font-weight: 800;
          color: #2d3a2e;
          letter-spacing: -0.5px;
        }
        
        .page-subtitle {
          margin: 0 0 24px;
          font-size: 14px;
          color: #888;
          font-weight: 600;
        }
        
        .form-card {
          background-color: white;
          border-radius: 24px;
          padding: 28px;
          border: 1px solid #E0DDD6;
          box-shadow: 0 2px 16px rgba(58,90,64,0.07);
          margin-bottom: 20px;
        }
        
        .section-title {
          margin: 0 0 20px;
          font-size: 16px;
          font-weight: 800;
          color: #2d3a2e;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .form-fields {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }
        
        .form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }
        
        .field-label {
          font-size: 11px;
          font-weight: 700;
          color: #888;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .field-label .count {
          color: #3A5A40;
          font-weight: 600;
        }
        
        .form-input, .form-textarea {
          width: 100%;
          padding: 11px 14px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          font-size: 13px;
          font-family: inherit;
          color: #2d3a2e;
          outline: none;
          box-sizing: border-box;
          transition: border-color 0.2s;
        }
        
        .form-input:focus, .form-textarea:focus {
          border-color: #3A5A40;
        }
        
        .form-input.error, .form-textarea.error {
          border-color: #e74c3c;
        }
        
        .form-textarea {
          resize: none;
          min-height: 100px;
        }
        
        .input-with-icon {
          position: relative;
        }
        
        .input-with-icon .icon-left {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #aaa;
          pointer-events: none;
        }
        
        .input-with-icon input {
          padding-left: 34px;
        }
        
        .error-text {
          margin: 0;
          font-size: 11px;
          color: #e74c3c;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        
        /* Multiple Images Gallery */
        .images-section {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .main-image-container {
          position: relative;
          width: 100%;
          height: 300px;
          border-radius: 16px;
          overflow: hidden;
          border: 1.5px solid #E0DDD6;
          background-color: #faf9f7;
        }
        
        .main-image-container img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .image-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background-color: rgba(255,255,255,0.9);
          border: none;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #2d3a2e;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          transition: all 0.2s;
        }
        
        .image-nav:hover {
          background-color: white;
          transform: translateY(-50%) scale(1.1);
        }
        
        .image-nav.prev { left: 12px; }
        .image-nav.next { right: 12px; }
        .image-nav:disabled { opacity: 0; cursor: default; }
        
        .image-counter {
          position: absolute;
          bottom: 12px;
          left: 50%;
          transform: translateX(-50%);
          background-color: rgba(0,0,0,0.6);
          color: white;
          padding: 4px 12px;
          border-radius: 100px;
          font-size: 12px;
          font-weight: 600;
        }
        
        .remove-main-image {
          position: absolute;
          top: 12px;
          right: 12px;
          background-color: rgba(255,255,255,0.9);
          border: none;
          border-radius: 8px;
          padding: 8px;
          cursor: pointer;
          color: #e74c3c;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          transition: all 0.2s;
        }
        
        .remove-main-image:hover {
          background-color: #e74c3c;
          color: white;
        }
        
        .thumbnails-row {
          display: flex;
          gap: 8px;
          overflow-x: auto;
          padding: 4px;
        }
        
        .thumbnail {
          position: relative;
          width: 80px;
          height: 80px;
          border-radius: 10px;
          overflow: hidden;
          border: 2px solid #E0DDD6;
          cursor: pointer;
          flex-shrink: 0;
          transition: all 0.2s;
        }
        
        .thumbnail.active {
          border-color: #3A5A40;
          box-shadow: 0 0 0 3px rgba(58,90,64,0.1);
        }
        
        .thumbnail img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .add-image-btn {
          width: 80px;
          height: 80px;
          border-radius: 10px;
          border: 2px dashed #E0DDD6;
          background-color: #faf9f7;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          cursor: pointer;
          flex-shrink: 0;
          transition: all 0.2s;
          color: #888;
          font-size: 12px;
          font-weight: 600;
        }
        
        .add-image-btn:hover:not(:disabled) {
          border-color: #3A5A40;
          color: #3A5A40;
          background-color: rgba(58,90,64,0.04);
        }
        
        .add-image-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        /* Empty State */
        .image-upload-empty {
          border: 2px dashed #E0DDD6;
          border-radius: 16px;
          padding: 60px 40px;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s;
          background-color: #faf9f7;
        }
        
        .image-upload-empty:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.04);
        }
        
        .upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          color: #888;
        }
        
        .upload-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background-color: rgba(58,90,64,0.1);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #3A5A40;
        }
        
        .upload-text {
          margin: 0;
          font-size: 14px;
          font-weight: 700;
          color: #2d3a2e;
        }
        
        .upload-hint {
          margin: 0;
          font-size: 12px;
          color: #aaa;
        }
        
        /* Category Select */
        .category-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }
        
        .category-btn {
          padding: 12px;
          border-radius: 12px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          color: #2d3a2e;
          transition: all 0.15s;
          text-align: center;
        }
        
        .category-btn:hover {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.04);
        }
        
        .category-btn.selected {
          border-color: #3A5A40;
          background-color: rgba(58,90,64,0.07);
          color: #3A5A40;
        }
        
        /* Species Tags */
        .species-container {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        
        .species-tag {
          padding: 8px 16px;
          border-radius: 100px;
          border: 1.5px solid #E0DDD6;
          background-color: white;
          cursor: pointer;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          color: #2d3a2e;
          transition: all 0.15s;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        
        .species-tag:hover {
          border-color: #3A5A40;
        }
        
        .species-tag.selected {
          border-color: #3A5A40;
          background-color: #3A5A40;
          color: white;
        }
        
        .species-tag.selected svg {
          color: white;
        }
        
        /* Price Inputs */
        .price-inputs {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 14px;
        }
        
        /* Submit Section */
        .submit-section {
          margin-top: 8px;
        }
        
        .submit-error {
          background-color: #fdf2f2;
          border: 1px solid #fee2e2;
          border-radius: 12px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #e74c3c;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 12px;
        }
        
        .submit-btn {
          width: 100%;
          padding: 14px;
          border-radius: 100px;
          border: none;
          background-color: #3A5A40;
          color: white;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          font-family: inherit;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: background-color 0.15s;
          position: relative;
        }
        
        .submit-btn:hover:not(:disabled) {
          background-color: #2d4431;
        }
        
        .submit-btn:disabled {
          background-color: #E0DDD6;
          color: #aaa;
          cursor: not-allowed;
        }
        
        .spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        
        /* Success State */
        .success-content {
          text-align: center;
          max-width: 440px;
          padding: 20px;
        }
        
        .success-icon {
          font-size: 60px;
          margin-bottom: 16px;
        }
        
        .success-content h2 {
          margin: 0 0 10px;
          font-size: 1.8rem;
          font-weight: 800;
          color: #2d3a2e;
          font-family: 'Sail', serif;
          font-style: italic;
        }
        
        .success-content > p {
          margin: 0 0 20px;
          font-size: 14px;
          color: #5a6a5c;
          line-height: 1.7;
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
          font-family: inherit;
          transition: background-color 0.2s;
        }
        
        .btn-primary:hover {
          background-color: #2d4431;
        }
        
        /* Responsive */
        @media (max-width: 768px) {
          .upload-page {
            padding-top: 80px;
          }
          
          .form-row, .price-inputs {
            grid-template-columns: 1fr;
          }
          
          .category-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .form-card {
            padding: 20px;
            border-radius: 20px;
          }
          
          .main-image-container {
            height: 250px;
          }
        }
        
        @media (hover: none) and (pointer: coarse) {
          .form-input, .form-textarea, .category-btn, .species-tag {
            font-size: 16px;
          }
        }
      `}</style>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImageChange}
        accept="image/*"
        multiple
        style={{ display: "none" }}
      />

      <div className="upload-container">
        <button onClick={() => navigate(-1)} className="back-button">
          <ArrowLeft size={15} /> Back
        </button>

        <h1 className="page-title">Add New Product</h1>
        <p className="page-subtitle">
          Add up to {MAX_IMAGES} images and fill in the details
        </p>

        <div className="form-card">
          <h3 className="section-title">
            <ImageIcon size={18} /> Product Images
            {images.length > 0 && (
              <span
                style={{
                  color: "#3A5A40",
                  marginLeft: "8px",
                  fontSize: "14px",
                }}
              >
                ({images.length}/{MAX_IMAGES})
              </span>
            )}
          </h3>

          {images.length === 0 ? (
            <div
              className="image-upload-empty"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="upload-placeholder">
                <div className="upload-icon">
                  <Upload size={24} />
                </div>
                <p className="upload-text">Click to upload images</p>
                <p className="upload-hint">
                  JPG, PNG up to 5MB each • Max {MAX_IMAGES} images
                </p>
              </div>
            </div>
          ) : (
            <div className="images-section">
              <div className="main-image-container">
                <img
                  src={getDisplayUrl(images[currentImageIndex])}
                  alt={`Preview ${currentImageIndex + 1}`}
                />

                <button
                  className="remove-main-image"
                  onClick={() => removeImage(currentImageIndex)}
                  title="Remove image"
                >
                  <X size={18} />
                </button>

                {images.length > 1 && (
                  <>
                    <button
                      className="image-nav prev"
                      onClick={() =>
                        setCurrentImageIndex((i) => Math.max(0, i - 1))
                      }
                      disabled={currentImageIndex === 0}
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      className="image-nav next"
                      onClick={() =>
                        setCurrentImageIndex((i) =>
                          Math.min(images.length - 1, i + 1),
                        )
                      }
                      disabled={currentImageIndex === images.length - 1}
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}

                <div className="image-counter">
                  {currentImageIndex + 1} / {images.length}
                </div>
              </div>

              <div className="thumbnails-row">
                {images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`thumbnail ${idx === currentImageIndex ? "active" : ""}`}
                    onClick={() => setCurrentImageIndex(idx)}
                  >
                    <img
                      src={getDisplayUrl(img)}
                      alt={`Thumbnail ${idx + 1}`}
                    />
                  </div>
                ))}

                {images.length < MAX_IMAGES && (
                  <button
                    className="add-image-btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={20} />
                    <span>Add</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {errors.images && (
            <p className="error-text" style={{ marginTop: "8px" }}>
              <AlertCircle size={11} /> {errors.images}
            </p>
          )}
        </div>

        <div className="form-card">
          <h3 className="section-title">
            <Package size={18} /> Basic Information
          </h3>

          <div className="form-fields">
            <div className="form-group">
              <label className="field-label">Product Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g., Premium Dog Food"
                className={`form-input ${errors.name ? "error" : ""}`}
              />
              {errors.name && (
                <p className="error-text">
                  <AlertCircle size={11} /> {errors.name}
                </p>
              )}
            </div>

            <div className="form-group">
              <label className="field-label">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Describe your product..."
                className={`form-textarea ${errors.description ? "error" : ""}`}
                rows={4}
              />
              {errors.description && (
                <p className="error-text">
                  <AlertCircle size={11} /> {errors.description}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="form-card">
          <h3 className="section-title">
            <Tag size={18} /> Categorization
          </h3>

          <div className="form-fields">
            <div className="form-group">
              <label className="field-label">Category</label>
              <div className="category-grid">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`category-btn ${form.category === cat ? "selected" : ""}`}
                    onClick={() => set("category", cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {errors.category && (
                <p className="error-text">
                  <AlertCircle size={11} /> {errors.category}
                </p>
              )}
            </div>

            <div className="form-group">
              <label className="field-label">Target Species</label>
              <div className="species-container">
                {SPECIES_OPTIONS.map((species) => (
                  <button
                    key={species}
                    type="button"
                    className={`species-tag ${form.species.includes(species) ? "selected" : ""}`}
                    onClick={() => toggleSpecies(species)}
                  >
                    <PawPrint size={12} />
                    {species}
                  </button>
                ))}
              </div>
              {errors.species && (
                <p className="error-text">
                  <AlertCircle size={11} /> {errors.species}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="form-card">
          <h3 className="section-title">
            <DollarSign size={18} /> Pricing & Inventory
          </h3>

          <div className="form-fields">
            <div className="price-inputs">
              <div className="form-group">
                <label className="field-label">Price (DZD)</label>
                <div className="input-with-icon">
                  <DollarSign size={13} className="icon-left" />
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => set("price", e.target.value)}
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    className={`form-input ${errors.price ? "error" : ""}`}
                  />
                </div>
                {errors.price && (
                  <p className="error-text">
                    <AlertCircle size={11} /> {errors.price}
                  </p>
                )}
              </div>

              <div className="form-group">
                <label className="field-label">Discount (%)</label>
                <div className="input-with-icon">
                  <Percent size={13} className="icon-left" />
                  <input
                    type="number"
                    value={form.discount}
                    onChange={(e) => {
                      let val = e.target.value;
                      if (val !== "" && Number(val) > 100) val = "100";
                      set("discount", val);
                    }}
                    placeholder="0"
                    min="0"
                    max="100"
                    className={`form-input ${errors.discount ? "error" : ""}`}
                  />
                </div>
                {errors.discount && (
                  <p className="error-text">
                    <AlertCircle size={11} /> {errors.discount}
                  </p>
                )}
              </div>
            </div>

            {form.price && form.discount && Number(form.discount) > 0 && (
              <div
                style={{
                  backgroundColor: "#f0f8f4",
                  padding: "12px 16px",
                  borderRadius: "12px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  fontSize: "13px",
                }}
              >
                <span style={{ color: "#3A5A40", fontWeight: 600 }}>
                  Final Price
                </span>
                <span
                  style={{
                    color: "#3A5A40",
                    fontWeight: 800,
                    fontSize: "16px",
                  }}
                >
                  {Number(form.price) *
                    (1 - Number(form.discount) / 100).toFixed(2)}
                </span>
              </div>
            )}

            <div className="form-group">
              <label className="field-label">Quantity in Stock</label>
              <div className="input-with-icon">
                <Box size={13} className="icon-left" />
                <input
                  type="number"
                  value={form.quantity}
                  onChange={(e) => {
                    let val = e.target.value;
                    if (val !== "" && Number(val) > 99999) val = "99999";
                    set("quantity", val);
                  }}
                  placeholder="0"
                  min="0"
                  max="99999"
                  className={`form-input ${errors.quantity ? "error" : ""}`}
                />
              </div>
              {errors.quantity && (
                <p className="error-text">
                  <AlertCircle size={11} /> {errors.quantity}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="submit-section">
          {errors.submit && (
            <div className="submit-error">
              <AlertCircle size={16} />
              {errors.submit}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="submit-btn"
          >
            {loading ? (
              <>
                <div className="spinner" />
                Creating Product...
              </>
            ) : (
              <>
                <CheckCircle size={18} />
                Create Product
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductUploadForm;
