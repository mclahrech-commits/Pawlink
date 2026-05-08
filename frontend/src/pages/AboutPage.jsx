import React, { useState, useEffect } from "react";
import {
  Star,
  ArrowRight,
  Leaf,
  Globe,
  Loader2,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import "@fontsource/sail";
import "@fontsource/manrope";
import "@fontsource/newsreader";

const AboutPage = () => {
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [showLoginModal, setShowLoginModal] = useState(false);

  // New states for backend integration
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null); // 'success' | 'error' | null
  const [submitMessage, setSubmitMessage] = useState("");

  // Auto-clear toast after 5s
  useEffect(() => {
    if (submitStatus) {
      const t = setTimeout(() => {
        setSubmitStatus(null);
        setSubmitMessage("");
      }, 5000);
      return () => clearTimeout(t);
    }
  }, [submitStatus]);

  const isLoggedIn = () => localStorage.getItem("token") !== null;

  const handleFeedbackSubmit = async () => {
    if (!isLoggedIn()) {
      localStorage.setItem("redirectAfterLogin", "/about");
      navigate("/login");
      return;
    }

    if (rating === 0 || feedback.trim() === "") {
      setSubmitStatus("error");
      setSubmitMessage(
        "Please provide both a star rating and written feedback.",
      );
      return;
    }

    if (feedback.length > 500) {
      setSubmitStatus("error");
      setSubmitMessage("Feedback cannot exceed 500 characters.");
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating, comment: feedback }),
      });

      // Defensive: try to parse JSON, fallback to text if it fails
      let data;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        throw new Error(
          text || `Server error: ${res.status} ${res.statusText}`,
        );
      }

      if (!res.ok) {
        throw new Error(
          data.message || `Request failed with status ${res.status}`,
        );
      }

      setSubmitStatus("success");
      setSubmitMessage(data.message || "Thank you for your feedback!");
      setRating(0);
      setHoverRating(0);
      setFeedback("");
    } catch (err) {
      console.error("Feedback submit error:", err);
      setSubmitStatus("error");
      setSubmitMessage(
        err.message || "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleStarClick = (star) => {
    if (!isLoggedIn()) {
      setShowLoginModal(true);
      return;
    }
    setRating(star);
  };

  const isFormValid =
    rating > 0 && feedback.trim().length > 0 && feedback.length <= 500;

  return (
    <div
      className="min-h-screen bg-[#FAF9F6] text-[#2C3E2D]"
      style={{ marginTop: "-70px" }}
    >
      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-12 max-w-md w-full text-center">
            <h3
              className="text-2xl font-serif text-[#2C3E2D] mb-6"
              style={{ fontFamily: "newsreader" }}
            >
              Login Required
            </h3>
            <p
              className="text-[#6B7B6E] text-base mb-8"
              style={{ fontFamily: "manrope" }}
            >
              Please log in to rate and share your experience with us.
            </p>
            <div className="flex gap-4">
              <button
                onClick={() => setShowLoginModal(false)}
                className="flex-1 px-6 py-3.5 rounded-full border-2 border-[#2C3E2D] text-[#2C3E2D] text-base font-medium hover:bg-[#E8E4DF] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  localStorage.setItem("redirectAfterLogin", "/about");
                  navigate("/login");
                }}
                className="flex-1 px-6 py-3.5 rounded-full bg-[#2C3E2D] text-white text-base font-medium hover:bg-[#3A4F3B] transition-colors"
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="pt-20 pb-12 text-center px-6">
        <p
          className="text-sm tracking-[0.3em] uppercase text-[#6B7B6E] mb-6 font-medium"
          style={{ marginTop: "20px", fontFamily: "manrope" }}
        >
          THE BOTANICAL GALLERY
        </p>
        <h1
          className="text-7xl md:text-9xl italic text-[#2C3E2D] mb-8 leading-tight"
          style={{ fontFamily: "sail" }}
        >
          About Us
        </h1>
        <p
          className="max-w-3xl mx-auto text-[#6B7B6E] text-lg md:text-xl leading-relaxed"
          style={{ fontFamily: "newsreader" }}
        >
          Cultivating the bond between humans and nature through conscious
          companionship and the silent wisdom of our four-legged guides.
        </p>
      </header>

      {/* Heritage Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="bg-[#E8E4DF] rounded-3xl p-8 md:p-12 relative overflow-hidden">
              <img
                src="/hands.jpg"
                alt="Wildlife paw print"
                className="w-full h-80 md:h-[28rem] object-cover rounded-2xl"
              />
              <div className="absolute bottom-16 right-10 bg-white rounded-2xl p-1 shadow-xl transform rotate-3 max-w-[180px]">
                <img
                  src="/catnose.jpg"
                  alt="Cat nose"
                  className="w-full h-30 md:h-[10rem] object-cover rounded-lg mb-3"
                />
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <h2
              className="text-4xl md:text-5xl text-[#2C3E2D]"
              style={{ fontFamily: "newsreader" }}
            >
              Our Heritage
            </h2>
            <p
              className="text-[#6B7B6E] leading-relaxed text-base md:text-lg"
              style={{ fontFamily: "manrope" }}
            >
              Established in the principles of nature and time, we stand as a
              testament to generations of dedication. Our legacy is built upon a
              foundation of unwavering commitment to quality, authenticity, and
              the preservation of traditional craftsmanship.
            </p>

            <div className="space-y-6 pt-6">
              <div className="flex items-start gap-6">
                <div className="w-14 h-14 bg-[#E8E4DF] rounded-full flex items-center justify-center flex-shrink-0">
                  <Leaf className="w-7 h-7 text-[#2C3E2D]" />
                </div>
                <div>
                  <h3
                    className="font-semibold text-[#2C3E2D] mb-2 text-lg"
                    style={{ fontFamily: "manrope" }}
                  >
                    Organic Growth
                  </h3>
                  <p
                    className="text-base text-[#6B7B6E]"
                    style={{ fontFamily: "manrope" }}
                  >
                    Rooted in sustainable practices and ethical animal welfare.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-6">
                <div className="w-14 h-14 bg-[#E8E4DF] rounded-full flex items-center justify-center flex-shrink-0">
                  <Globe className="w-7 h-7 text-[#2C3E2D]" />
                </div>
                <div>
                  <h3
                    className="font-semibold text-[#2C3E2D] mb-2 text-lg"
                    style={{ fontFamily: "manrope" }}
                  >
                    Global Pack
                  </h3>
                  <p
                    className="text-base text-[#6B7B6E]"
                    style={{ fontFamily: "manrope" }}
                  >
                    A community of dreamers, walkers, and leaf-watchers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visionaries + Narrating Section */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-[#E8E6E1] rounded-3xl p-10 md:p-14 relative overflow-hidden">
            <h3
              className="text-3xl md:text-4xl text-[#2C3E2D] mb-6"
              style={{ fontFamily: "newsreader" }}
            >
              The Visionaries
            </h3>
            <p
              className="text-[#6B7B6E] text-base md:text-lg leading-relaxed mb-8"
              style={{ fontFamily: "manrope" }}
            >
              Defining the future of pet care through the lens of aesthetic
              ecology.
            </p>
            <div className="flex items-center gap-4 mt-10">
              <span
                className="text-sm font-medium text-[#6B7B6E]"
                style={{ fontFamily: "manrope" }}
              >
                EST. 2025
              </span>
              <ArrowRight className="w-5 h-5 text-[#6B7B6E]" />
            </div>
          </div>

          <div className="bg-[#3A5A40] rounded-3xl p-10 md:p-14 relative overflow-hidden text-white">
            <div className="relative z-10 max-w-[55%]">
              <h3
                className="text-3xl md:text-4xl mb-6"
                style={{ fontFamily: "newsreader" }}
              >
                Nurturing the Wild
              </h3>
              <p
                className="text-[#A8B5AA] text-base md:text-lg leading-relaxed mb-8"
                style={{ fontFamily: "manrope" }}
              >
                Every step taken with Pawlink supports our initiative to
                reforest urban areas, creating more green paths for you and your
                companion.
              </p>
              <button className="bg-white text-[#2C3E2D] px-8 py-3.5 rounded-full text-base font-medium hover:bg-[#E8E4DF] transition-colors">
                Our Impact
              </button>
            </div>
            <div className="absolute right-6 top-1/2 -translate-y-1/2 w-40 md:w-48">
              <div className="bg-white rounded-2xl p-4 shadow-2xl transform rotate-6">
                <img
                  src="/aboucat.jpg"
                  alt="Wildlife"
                  className="w-full h-40 object-cover rounded-xl"
                />
                <p className="text-[#2C3E2D] text-sm font-bold mt-3 text-center">
                  BEAUTY
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feedback Section */}
      <section className="max-w-3xl mx-auto px-6 py-20">
        <div className="bg-white rounded-[2.5rem] shadow-2xl p-10 md:p-16 text-center">
          <h3
            className="text-3xl md:text-5xl text-[#2C3E2D] mb-4"
            style={{ fontFamily: "newsreader" }}
          >
            Whispers from the Woods
          </h3>
          <p
            className="text-sm tracking-[0.2em] uppercase text-[#6B7B6E] mb-10"
            style={{ fontFamily: "manrope" }}
          >
            WE VALUE YOUR PERSPECTIVE
          </p>

          <p
            className="text-[#6B7B6E] text-base md:text-lg mb-10 leading-relaxed"
            style={{ fontFamily: "manrope" }}
          >
            Dear animals Enthusiasts,
            <br />
            We value your perspective and insight.
            <br />
            Tell us about your journey with Pawlink.
          </p>

          {/* Star Rating */}
          <div className="mb-8">
            <p
              className="text-sm tracking-[0.2em] uppercase text-[#6B7B6E] mb-6"
              style={{ fontFamily: "manrope" }}
            >
              HOW WAS YOUR EXPERIENCE?
            </p>
            <div className="flex justify-center gap-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => handleStarClick(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="transition-transform hover:scale-125 focus:outline-none disabled:opacity-50"
                  disabled={isSubmitting}
                >
                  <Star
                    className={`w-10 h-10 md:w-12 md:h-12 ${
                      star <= (hoverRating || rating)
                        ? "fill-[#2C3E2D] text-[#2C3E2D]"
                        : "fill-none text-[#C5C5C5]"
                    }`}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p
                className="text-base text-[#6B7B6E] mt-3"
                style={{ fontFamily: "manrope" }}
              >
                {rating === 1 && "Poor"}
                {rating === 2 && "Fair"}
                {rating === 3 && "Good"}
                {rating === 4 && "Very Good"}
                {rating === 5 && "Excellent"}
              </p>
            )}
          </div>

          {/* Text Input */}
          <div className="mb-8 text-left">
            <label
              htmlFor="feedback-text"
              className="block text-sm tracking-[0.2em] uppercase text-[#6B7B6E] mb-4 text-center"
              style={{ fontFamily: "manrope" }}
            >
              SHARE YOUR THOUGHTS
            </label>
            <textarea
              id="feedback-text"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Share your experience with us..."
              rows={5}
              disabled={isSubmitting}
              className="w-full px-6 py-4 bg-[#FAF9F6] border-2 border-[#E8E4DF] rounded-2xl text-[#2C3E2D] text-base placeholder-[#A8B5AA] focus:outline-none focus:ring-2 focus:ring-[#2C3E2D]/20 focus:border-[#2C3E2D]/30 resize-none transition-all disabled:opacity-50"
              style={{ fontFamily: "manrope" }}
            />
            <div className="flex justify-between mt-3">
              <span
                className={`text-sm ${feedback.length > 500 ? "text-red-500" : "text-[#A8B5AA]"}`}
                style={{ fontFamily: "manrope" }}
              >
                {feedback.length}/500 characters
              </span>
              {feedback.length > 500 && (
                <span
                  className="text-sm text-red-500"
                  style={{ fontFamily: "manrope" }}
                >
                  Maximum 500 characters
                </span>
              )}
            </div>
          </div>

          {/* Status Toast */}
          {submitStatus && (
            <div
              className={`mb-6 flex items-center justify-center gap-2 px-6 py-4 rounded-2xl text-base font-medium ${
                submitStatus === "success"
                  ? "bg-[#E8F5E9] text-[#2C3E2D]"
                  : "bg-red-50 text-red-600"
              }`}
              style={{ fontFamily: "manrope" }}
            >
              {submitStatus === "success" ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <XCircle className="w-5 h-5" />
              )}
              {submitMessage}
            </div>
          )}

          <button
            onClick={handleFeedbackSubmit}
            disabled={!isFormValid || isSubmitting}
            className="w-full bg-[#2C3E2D] text-white py-5 rounded-full text-base font-medium hover:bg-[#3A4F3B] transition-colors tracking-wide disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            style={{ fontFamily: "manrope" }}
          >
            {isSubmitting && <Loader2 className="w-5 h-5 animate-spin" />}
            {isSubmitting
              ? "Submitting..."
              : isLoggedIn()
                ? "Submit Feedback"
                : "Login to Submit"}
          </button>

          {!isLoggedIn() && (
            <p
              className="text-sm text-[#6B7B6E] mt-4"
              style={{ fontFamily: "manrope" }}
            >
              You need to be logged in to submit feedback
            </p>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer
        className="text-center py-12 text-[#6B7B6E] text-sm"
        style={{ fontFamily: "manrope" }}
      >
        <p>© 2025 The Heritage Collection. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default AboutPage;
