import React, { useState, useEffect, useRef } from "react";
import Hero from "../components/Hero";
import "@fontsource/sail";
import "@fontsource/inter";
import HoverImageReveal from "../components/HoverImageReveal";
import Button from "../components/Button";
import TestimonialCard from "../components/TestimonialCard";
import Post from "../components/Post";
import { Link } from "react-router-dom";
import { getImageUrl } from "../utils/getImageUrl";
import ScrollReveal from "../components/ScrollReveal";
import AnimatedCounter from "../components/AnimatedCounter";
import { useScrollProgress, useParallax } from "../hooks/useScrollReveal";
import "../Styles/ScrollAnimations.css";

// Floating animation component
const FloatingBackground = () => {
  const sceneRef = useRef(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const palette = ["#DAD7CD", "#A3B18A", "#588157", "#3A5A40", "#344E41"];

    const rand = (a, b) => Math.random() * (b - a) + a;
    const randColor = () => palette[Math.floor(rand(0, palette.length))];

    const pawSVG = (s) => {
      const c = randColor();
      return `<svg width="${s}" height="${s}" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="20" cy="27" rx="10" ry="9" fill="${c}"/>
        <circle cx="8"  cy="15" r="4.5" fill="${c}"/>
        <circle cx="20" cy="11" r="4.5" fill="${c}"/>
        <circle cx="32" cy="15" r="4.5" fill="${c}"/>
        <circle cx="35" cy="24" r="3.8" fill="${c}"/>
      </svg>`;
    };

    const boneSVG = (s) => {
      const c = randColor();
      return `<svg width="${s}" height="${Math.round(s * 0.48)}" viewBox="0 0 60 29" xmlns="http://www.w3.org/2000/svg">
        <rect x="13" y="11" width="34" height="7" rx="3" fill="${c}"/>
        <circle cx="10" cy="10" r="6" fill="${c}"/>
        <circle cx="10" cy="19" r="6" fill="${c}"/>
        <circle cx="50" cy="10" r="6" fill="${c}"/>
        <circle cx="50" cy="19" r="6" fill="${c}"/>
      </svg>`;
    };

    const leafSVG = (s) => {
      const c = randColor();
      return `<svg width="${s}" height="${Math.round(s * 1.3)}" viewBox="0 0 20 26" xmlns="http://www.w3.org/2000/svg">
        <path d="M10 24 Q2 18 4 8 Q10 1 16 8 Q18 18 10 24Z" fill="${c}" opacity="0.9"/>
        <line x1="10" y1="24" x2="10" y2="5" stroke="${c}" stroke-width="1.2" opacity="0.5"/>
      </svg>`;
    };

    const spawn = (makeFn) => {
      const el = document.createElement("div");
      el.className = "floater";
      el.innerHTML = makeFn();
      const dur = rand(35, 55); // Reduced speed by 60% (14-22 → 35-55)
      const spin = rand(-30, 30);
      el.style.cssText = `left:${rand(2, 92)}%;animation-duration:${dur}s;animation-delay:0s;--spin:${spin}deg;`;
      scene.appendChild(el);
      setTimeout(() => el.remove(), dur * 1000 + 300);
    };

    const spawnPaw = () => spawn(() => pawSVG(rand(22, 46)));
    const spawnBone = () => spawn(() => boneSVG(rand(34, 58)));
    const spawnLeaf = () => spawn(() => leafSVG(rand(16, 28)));

    // Initial burst
    for (let i = 0; i < 1; i++) setTimeout(spawnPaw, rand(0, 2000));
    for (let i = 0; i < 1; i++) setTimeout(spawnBone, rand(0, 2500));
    for (let i = 0; i < 1; i++) setTimeout(spawnLeaf, rand(0, 2000));

    // Reduced frequency by 60% (kept 40%)
    const pawInterval = setInterval(spawnPaw, 8000); // 3200 → 8000
    const boneInterval = setInterval(spawnBone, 11250); // 4500 → 11250
    const leafInterval = setInterval(spawnLeaf, 9500); // 3800 → 9500

    return () => {
      clearInterval(pawInterval);
      clearInterval(boneInterval);
      clearInterval(leafInterval);
    };
  }, []);

  return (
    <div
      ref={sceneRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        width: "100%",
        height: "100%",
        background: "#d6d2c4",
        pointerEvents: "none",
        zIndex: 0,
        overflow: "hidden",
      }}
    >
      <style>{`
        .floater {
          position: absolute;
          bottom: -80px;
          opacity: 0;
          animation: floatUp linear infinite;
        }
        @keyframes floatUp {
          0%   { opacity: 0; transform: translateY(0) rotate(0deg); }
          8%   { opacity: 1; }
          88%  { opacity: 0.8; }
          100% { opacity: 0; transform: translateY(-640px) rotate(var(--spin)); }
        }
      `}</style>
    </div>
  );
};

const testimonials = [
  {
    image: "/dog1.jpg",
    name: "Luna",
    date: "Adopted Dec 2024",
    review: "Finding Luna through Pawlink was the best decision we ever made.",
    rating: 5,
  },
  {
    image: "/dog2.jpg",
    name: "Max",
    date: "Adopted Jan 2025",
    review: "Max changed our lives.",
    rating: 4,
  },
  {
    image: "/dog3.jpg",
    name: "Bella",
    date: "Adopted Feb 2025",
    review: "Bella is the sweetest dog ever.",
    rating: 5,
  },
  {
    image: "/dog4.jpg",
    name: "Rocky",
    date: "Adopted March 2025",
    review: "Rocky completed our family.",
    rating: 5,
  },
];

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [vets, setVets] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const scrollProgress = useScrollProgress();
  const [familyParallaxRef, familyParallaxStyle] = useParallax(0.12);
  const heroImageRef = useRef(null);

  useEffect(() => {
    // Fetch products
    fetch("http://localhost:3000/api/products?limit=8")
      .then((res) => res.json())
      .then((data) => setProducts(data.data || []))
      .catch((err) => console.error(err));

    // Fetch animals/pets (limit 3)
    fetch("http://localhost:3000/api/animals?limit=3")
      .then((res) => res.json())
      .then((data) => setAnimals(data.data || []))
      .catch((err) => console.error(err));

    // Fetch veterinarians (limit 3)
    fetch("http://localhost:3000/api/veterinarians?limit=3")
      .then((res) => res.json())
      .then((data) => setVets(data.data || []))
      .catch((err) => console.error(err));

    // Fetch feedback
    fetch("http://localhost:3000/api/feedback")
      .then((res) => res.json())
      .then((data) => {
        const feedbackData = (data.data || []).map((item) => ({
          image: getImageUrl(item.reviewer?.image) || "/default-avatar.jpg",
          name: item.reviewer?.name || "Anonymous",
          date: item.createdAt
            ? new Date(item.createdAt).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
              })
            : "Recent",
          review: item.comment || "",
          rating: item.rating || 5,
        }));
        setTestimonials(feedbackData);
      })
      .catch((err) => console.error(err));
  }, []);

  // Magnetic button effect handler
  const handleMouseMove = (e) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    btn.style.setProperty("--mouse-x", `${x}%`);
    btn.style.setProperty("--mouse-y", `${y}%`);
  };

  return (
    <div className="homepage">
      <FloatingBackground />
      {/* Scroll Progress Bar */}
      <div
        className="scroll-progress-bar"
        style={{ width: `${scrollProgress * 100}%` }}
      />

      <style>{`
        .homepage {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          overflow-x: hidden;
        }
        
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        /* ═══ Hero Section ═══ */
        .hero-section {
          width: 100%;
          min-height: 500px;
          background-color: transparent;
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          padding: 60px clamp(20px, 5vw, 60px);
          box-sizing: border-box;
          gap: 40px;
          position: relative;
          overflow: hidden;
        }

        /* Decorative blobs */
        .hero-section::before {
          content: '';
          position: absolute;
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(88, 129, 87, 0.08) 0%, transparent 70%);
          border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%;
          animation: morph 8s ease-in-out infinite;
          top: -100px;
          right: -100px;
          pointer-events: none;
        }

        .hero-section::after {
          content: '';
          position: absolute;
          width: 300px;
          height: 300px;
          background: radial-gradient(circle, rgba(163, 177, 138, 0.1) 0%, transparent 70%);
          border-radius: 40% 60% 70% 30% / 40% 50% 60% 50%;
          animation: morph 10s ease-in-out infinite reverse;
          bottom: -80px;
          left: -60px;
          pointer-events: none;
        }

        @keyframes morph {
          0%, 100% { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; }
          50% { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; }
        }
        
        .hero-content {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          flex: 1;
          min-width: 0;
          position: relative;
          z-index: 1;
          transform: translateY(-65px);
        }
        
        .hero-buttons {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 20px;
          margin-top: 20px;
          flex-wrap: wrap;
        }

        .hero-buttons > a {
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .hero-buttons > a:hover {
          transform: translateY(-3px);
        }

        .hero-buttons > a:active {
          transform: translateY(0) scale(0.97);
        }
        
        .hero-image-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 0;
          position: relative;
          z-index: 1;
          overflow: visible;
          gap: 10px;
        }
        
        .hero-image {
          width: 100%;
          max-width: 450px;
          height: auto;
          max-height: 400px;
          object-fit: cover;
          border-radius: 20px;
          animation: floatSlow 6s ease-in-out infinite;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
                      box-shadow 0.4s ease;
        }

        .hero-image:hover {
          transform: translateY(-6px) scale(1.02);
          box-shadow: 0 20px 60px rgba(58, 90, 64, 0.2);
        }

        @keyframes floatSlow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        /* Hero entrance animations */
        .hero-entrance-title {
          animation: heroSlideUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          opacity: 0;
        }

        .hero-entrance-subtitle {
          animation: heroSlideUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.15s forwards;
          opacity: 0;
        }

        .hero-entrance-buttons {
          animation: heroSlideUp 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards;
          opacity: 0;
        }

        .hero-entrance-image {
          animation: heroScaleIn 1s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards;
          opacity: 0;
        }

        @keyframes heroSlideUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes heroScaleIn {
          from { opacity: 0; transform: scale(0.9) translateY(20px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        
        /* ═══ Stats Section (Under-Image Version) ═══ */
        .stats-section-under {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          padding: 16px 0;
          flex-wrap: wrap;
          background: transparent;
        }

        .stat-item-under {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 2px;
        }

        .stat-number-under {
          font-size: 1.3rem;
          font-weight: 800;
          color: #3A5A40;
          line-height: 1.1;
        }

        .stat-label-under {
          font-size: 10px;
          color: #588157;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .stat-divider-under {
          width: 1px;
          height: 20px;
          background: #3A5A40;
          opacity: 0.2;
        }

        /* ═══ Social Proof (Under-Image Version) ═══ */
        .social-proof-under {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 4px 0;
          opacity: 0.8;
        }
        
        .social-proof-under img {
          height: 80px;
          width: auto;
          mix-blend-mode: multiply;
        }
        
        .social-proof-under p {
          color: #3A5A40;
          margin: 0;
          font-size: 12px;
          font-weight: 500;
        }
        
        /* ═══ Testimonials ═══ */
        .testimonials-wrapper {
          overflow: hidden;
          padding: 20px 0;
          position: relative;
        }

        .testimonials-wrapper::before,
        .testimonials-wrapper::after {
          content: '';
          position: absolute;
          top: 0;
          bottom: 0;
          width: 80px;
          z-index: 2;
          pointer-events: none;
        }

        .testimonials-wrapper::before {
          left: 0;
          background: linear-gradient(to right, rgba(218, 215, 205, 0.8), transparent);
        }

        .testimonials-wrapper::after {
          right: 0;
          background: linear-gradient(to left, rgba(218, 215, 205, 0.8), transparent);
        }

        .testimonials-marquee-track {
          display: flex;
          width: max-content;
          animation: marquee 35s linear infinite;
          gap: 24px;
        }

        .testimonials-marquee-track:hover {
          animation-play-state: paused;
        }

        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        
        .testimonial-item {
          flex: 0 0 auto;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .testimonial-item:hover {
          transform: translateY(-4px) scale(1.03);
        }
        
        /* ═══ Mission Section ═══ */
        .mission-section {
          padding: 60px clamp(20px, 5vw, 60px);
          position: relative;
        }
        
        .mission-badge {
          background-color: #3A5A40;
          padding: 12px 24px;
          border-radius: 20px;
          border: none;
          color: white;
          font-family: 'inter';
          font-size: 14px;
          font-weight: bold;
          cursor: pointer;
          display: inline-block;
          position: relative;
          overflow: hidden;
          background: linear-gradient(
            110deg,
            #3A5A40 0%,
            #3A5A40 40%,
            #588157 50%,
            #3A5A40 60%,
            #3A5A40 100%
          );
          background-size: 200% 100%;
          animation: shimmer 3s ease-in-out infinite;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1),
                      box-shadow 0.3s ease;
        }

        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .shimmer-text {
          background: linear-gradient(
            110deg,
            #3A5A40 0%,
            #3A5A40 40%,
            #588157 50%,
            #3A5A40 60%,
            #3A5A40 100%
          );
          background-size: 200% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shimmer 3s ease-in-out infinite;
        }
        
        /* Mission badge is now static on hover */
        
        .mission-content {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: clamp(30px, 5vw, 60px);
          margin-top: 30px;
        }
        
        .mission-text {
          flex: 1;
          min-width: 0;
        }
        
        .mission-title {
          color: #3A5A40;
          font-size: clamp(2rem, 5vw, 3rem);
          font-weight: bolder;
          margin: 0 0 20px 0;
          line-height: 1.2;
        }
        
        .mission-paragraph {
          color: #3A5A40;
          margin: 0 0 16px 0;
          line-height: 1.7;
          font-size: clamp(14px, 1.5vw, 16px);
        }
        
        .mission-image-container {
          flex: 1;
          min-width: 0;
          position: relative;
        }

        
        .mission-image {
          width: 100%;
          height: auto;
          max-height: 400px;
          object-fit: cover;
          border-radius: 20px;
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1),
                      box-shadow 0.6s ease;
        }

        .mission-image:hover {
          transform: scale(1.03);
          box-shadow: 0 20px 60px rgba(58, 90, 64, 0.15);
        }

        /* ═══ Section Divider ═══ */
        .section-divider {
          height: 2px;
          margin: 0 clamp(20px, 5vw, 60px);
          background: transparent;
          overflow: hidden;
          position: relative;
        }

        .section-divider-line {
          position: absolute;
          top: 0;
          left: 0;
          height: 100%;
          width: 0;
          background: linear-gradient(90deg, transparent, #3A5A40, #588157, #3A5A40, transparent);
          transition: width 1.4s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .section-divider.visible .section-divider-line {
          width: 100%;
        }
        
        /* ═══ Pets Section ═══ */
        .pets-section {
          padding: 50px clamp(20px, 5vw, 60px);
          background-color: transparent;
        }
        
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          flex-wrap: wrap;
          gap: 16px;
        }
        
        .section-title {
          color: #3A5A40;
          margin: 0;
          font-size: clamp(1.8rem, 4vw, 2.5rem);
          font-weight: 800;
        }
        
        .section-link {
          color: #3A5A40;
          text-decoration: none;
          font-weight: 600;
          font-size: 16px;
          transition: color 0.2s, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        
        .section-link:hover {
          color: #588157;
          transform: translateX(4px);
        }
        
        .posts-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        
        .post-card {
          cursor: pointer;
          text-decoration: none;
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid #E0DDD6;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
                      box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        
        .post-card:hover {
          transform: translateY(-8px) scale(1.01);
          box-shadow: 0 20px 50px rgba(58, 90, 64, 0.16),
                      0 8px 20px rgba(58, 90, 64, 0.08);
        }

        .post-card:active {
          transform: translateY(-2px) scale(0.99);
        }
        
        .post-image-wrapper {
          position: relative;
          width: 100%;
          height: 250px;
          overflow: hidden;
        }
        
        .post-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }
        
        .post-card:hover .post-image {
          transform: scale(1.08);
        }
        
        .post-content {
          padding: 16px;
        }
        
        .post-title {
          margin: 0 0 8px 0;
          color: #2d3a2e;
          font-size: 18px;
          font-weight: 700;
        }
        
        .post-meta {
          color: #888;
          font-size: 14px;
          margin: 0;
        }
        
        .post-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          background-color: #3A5A40;
          color: white;
          padding: 4px 12px;
          border-radius: 100px;
          font-size: 12px;
          font-weight: 700;
          backdrop-filter: blur(4px);
          background-color: rgba(58, 90, 64, 0.9);
        }
        
        /* ═══ Vets Section ═══ */
        .vets-section {
          padding: 50px clamp(20px, 5vw, 60px);
          background-color: transparent;
        }
        
        .vet-card {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid #E0DDD6;
          border-radius: 16px;
          overflow: hidden;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
                      box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        }
        
        .vet-card:hover {
          transform: translateY(-8px) scale(1.01);
          box-shadow: 0 20px 50px rgba(58, 90, 64, 0.16),
                      0 8px 20px rgba(58, 90, 64, 0.08);
        }

        .vet-card:active {
          transform: translateY(-2px) scale(0.99);
        }
        
        .vet-image-wrapper {
          position: relative;
          height: 200px;
          overflow: hidden;
        }

        .vet-image-wrapper .vet-image {
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .vet-card:hover .vet-image {
          transform: scale(1.08);
        }
        
        .vet-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        
        .vet-content {
          padding: 16px;
        }
        
        .vet-name {
          margin: 0 0 4px 0;
          color: #2d3a2e;
          font-size: 18px;
          font-weight: 700;
        }
        
        .vet-specialty {
          color: #588157;
          font-size: 14px;
          font-weight: 600;
          margin: 0 0 8px 0;
        }
        
        .vet-location {
          color: #888;
          font-size: 13px;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 4px;
        }
        
        /* ═══ Products Header ═══ */
        .products-header {
          background-color: transparent;
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          padding: 50px clamp(20px, 5vw, 60px) 20px;
          margin-top: 10px;
          gap: 20px;
          flex-wrap: wrap;
        }
        
        .products-title {
          color: #3A5A40;
          margin: 0;
          font-size: clamp(2rem, 5vw, 60px);
          font-weight: bold;
          line-height: 1.2;
        }
        
        .products-link {
          cursor: pointer;
          color: #3A5A40;
          font-family: 'inter';
          font-size: clamp(16px, 2vw, 20px);
          text-decoration: none;
          white-space: nowrap;
          font-weight: 500;
          transition: color 0.2s, transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          display: inline-block;
        }
        
        .products-link:hover {
          color: #588157;
          transform: translateX(4px);
        }
        
        /* ═══ Products Grid ═══ */
        .products-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
          padding: 20px clamp(20px, 5vw, 60px) 60px clamp(20px, 5vw, 60px);
          background-color: transparent;
        }
        
        /* ═══ Family Banner ═══ */
        .family-banner {
          position: relative;
          width: 100%;
          min-height: 450px;
          display: flex;
          align-items: center;
          overflow: hidden;
          padding: 60px clamp(20px, 5vw, 60px);
          box-sizing: border-box;
          gap: 40px;
        }
        
        .family-bg {
          position: absolute;
          top: -30px;
          left: 0;
          right: 0;
          bottom: -30px;
          background-image: url('/family.jpg');
          background-size: cover;
          background-position: center;
          opacity: 0.6;
          will-change: transform;
        }
        
        .family-content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          flex: 1;
          min-width: 0;
        }
        
        .family-title {
          color: white;
          font-size: clamp(2rem, 4vw, 3rem);
          font-weight: bold;
          margin: 0 0 20px 0;
          text-shadow: 0 2px 12px rgba(0,0,0,0.5);
          line-height: 1.2;
        }
        
        .family-cta {
          background-color: rgba(255, 255, 255, 0.92);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          color: #3A5A40;
          padding: 15px 24px;
          font-family: 'inter';
          border-radius: 30px;
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 20px;
          cursor: pointer;
          text-decoration: none;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1),
                      box-shadow 0.4s ease;
          font-weight: 600;
          position: relative;
          overflow: hidden;
        }

        .family-cta::before {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
            rgba(58, 90, 64, 0.08) 0%, transparent 60%);
          opacity: 0;
          transition: opacity 0.3s;
        }

        .family-cta:hover::before {
          opacity: 1;
        }
        
        .family-cta:hover {
          transform: translateY(-4px) scale(1.03);
          box-shadow: 0 12px 40px rgba(0,0,0,0.25);
        }

        .family-cta:active {
          transform: translateY(-1px) scale(0.98);
        }
        
        .family-cta-arrow {
          background-color: black;
          color: white;
          border-radius: 50%;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          flex-shrink: 0;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .family-cta:hover .family-cta-arrow {
          transform: translateX(4px);
        }
        
        .family-features {
          position: relative;
          z-index: 1;
          flex: 1;
          display: flex;
          justify-content: flex-end;
          min-width: 0;
        }
        
        .family-features p {
          color: white;
          font-size: clamp(1rem, 2vw, 1.2rem);
          text-shadow: 0 2px 8px rgba(0,0,0,0.4);
          max-width: 300px;
          line-height: 1.6;
          margin: 0;
        }
        
        /* ═══ Tablet Breakpoint ═══ */
        @media (max-width: 968px) {
          .hero-section {
            flex-direction: column;
            text-align: center;
            padding-top: 60px;
          }
          
          .hero-content {
            align-items: center;
          }
          
          .hero-image-container {
            justify-content: center;
            width: 100%;
          }
          
          .hero-image {
            max-width: 100%;
            max-height: 300px;
          }
          
          .mission-content {
            flex-direction: column;
          }
          
          .mission-image-container {
            width: 100%;
          }
          
          .mission-image {
            max-height: 300px;
          }
          
          .posts-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .products-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .family-banner {
            flex-direction: column;
            text-align: center;
          }
          
          .family-content {
            align-items: center;
          }
          
          .family-features {
            justify-content: center;
          }
          
          .family-features p {
            text-align: center;
          }

          .stats-section {
            gap: clamp(20px, 4vw, 40px);
          }

          .stat-divider {
            display: none;
          }
        }
        
        /* ═══ Mobile Breakpoint ═══ */
        @media (max-width: 640px) {
          .hero-section {
            min-height: auto;
            padding: 30px 20px;
          }
          
          .hero-buttons {
            flex-direction: column;
            width: 100%;
          }
          
          .hero-buttons > * {
            width: 100%;
          }

          .testimonials-wrapper::before,
          .testimonials-wrapper::after {
            width: 40px;
          }
          
          .posts-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          
          .products-header {
            flex-direction: column;
            text-align: center;
            gap: 12px;
            padding-top: 30px;
          }
          
          .products-grid {
            grid-template-columns: 1fr;
            gap: 16px;
            padding: 20px;
          }
          
          .post-image-wrapper {
            height: 200px;
          }
          
          .family-banner {
            padding: 40px 20px;
            min-height: auto;
          }
          
          .family-cta {
            width: 100%;
            justify-content: center;
          }

          .stats-section {
            gap: 20px;
          }

          .stat-number {
            font-size: 1.8rem;
          }
        }
        
        /* ═══ Small Mobile ═══ */
        @media (max-width: 380px) {
          .mission-title,
          .section-title,
          .products-title {
            font-size: 1.75rem;
          }
          
          .family-title {
            font-size: 1.5rem;
          }
        }
        
        /* ═══ Touch devices ═══ */
        @media (hover: none) and (pointer: coarse) {
          .post-card:hover,
          .vet-card:hover {
            transform: none;
            box-shadow: none;
          }

          .hero-image {
            animation: none;
          }
        }
        
        /* ═══ Reduced motion ═══ */
        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* ═══════════════════ Hero Section ═══════════════════ */}
      <section className="hero-section">
        <div className="hero-content">
          <ScrollReveal animation="left">
            <div className="hero-entrance-title">
              <Hero
                headerFont="'Sail', cursive"
                header="PawLink"
                paragraph="more than pets, they are family"
                paragraphFont="'Inter', sans-serif"
              />
            </div>
          </ScrollReveal>
          <div className="hero-buttons hero-entrance-buttons">
            <Link to="/pets">
              <Button
                text={"Adopt a Friend →"}
                color={"#3A5A40"}
                textColor={"#DAD7CD"}
              />
            </Link>
            <Link to="/shop">
              <Button
                text={"Shop Essentials →"}
                color={"rgba(255, 255, 255, 0.8)"}
                textColor={"#3A5A40"}
              />
            </Link>
          </div>
        </div>
        <div className="hero-image-container" ref={heroImageRef}>
          <HoverImageReveal
            topImage="/mission-mask-top.jpg"
            bottomImage="/mission-mask-bottom.jpg"
            maskSize="280px"
            className="hero-entrance-anim"
          />
        </div>
      </section>
      {/* ═══════════════════ Testimonials (Infinite Marquee) ═══════════════════ */}
      <ScrollReveal animation="up">
        <div className="testimonials-wrapper">
          <div className="testimonials-marquee-track">
            {/* Duplicate testimonials for seamless loop */}
            {[...testimonials, ...testimonials].map((item, index) => (
              <div key={index} className="testimonial-item">
                <TestimonialCard {...item} />
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* ═══════════════════ Divider ═══════════════════ */}
      <ScrollReveal animation="up" className="section-divider" threshold={0.5}>
        <div className="section-divider-line" />
      </ScrollReveal>

      {/* ═══════════════════ Our Mission Section ═══════════════════ */}
      <div className="mission-section">
        <ScrollReveal animation="up">
          <Link to="/about">
            <button className="mission-badge">Our Mission</button>
          </Link>
        </ScrollReveal>
        <div className="mission-content">
          <ScrollReveal animation="left" className="mission-text">
            <p className="mission-title">Where Every Paw Finds a Home</p>
            <p className="mission-paragraph">
              At Pawlink, we believe every pet deserves a loving home and every
              family deserves the joy of a furry companion. Our mission goes
              beyond simple adoption-we create lasting bonds between pets and
              people.
            </p>
            <p className="mission-paragraph">
              With over 15 years of experience, our dedicated team provides
              comprehensive support throughout your pet parenting journey. From
              the first meeting to lifelong care, we're here for you and your
              new family member.
            </p>
            <p className="mission-paragraph" style={{ margin: 0 }}>
              We also offer premium pet supplies and services to ensure your
              companion receives the best care possible. Because at Pawlink,
              pets aren't just animals-they're family.
            </p>
          </ScrollReveal>
          <ScrollReveal animation="right" className="mission-image-container">
            <HoverImageReveal
              topImage="/hero-mask-top.jpg"
              bottomImage="/hero-mask-bottom.jpg"
              maskSize="200px"
              altTop="Pawlink Silhouette"
              altBottom="Brand Mission"
              className="mission-mask-entrance"
            />
          </ScrollReveal>
        </div>
      </div>

      {/* ═══════════════════ Divider ═══════════════════ */}
      <ScrollReveal animation="up" className="section-divider" threshold={0.5}>
        <div className="section-divider-line" />
      </ScrollReveal>

      {/* ═══════════════════ Featured Pets Section ═══════════════════ */}
      <div className="pets-section">
        <ScrollReveal animation="up">
          <div className="section-header">
            <h2 className="section-title">Pets Waiting for Homes</h2>
            <Link to="/pets" className="section-link">
              View All Pets →
            </Link>
          </div>
        </ScrollReveal>
        <ScrollReveal stagger className="posts-grid">
          {animals.map((animal) => (
            <Link
              key={animal._id}
              to={`/adopt/${animal._id}`}
              className="post-card"
            >
              <div className="post-image-wrapper">
                <img
                  src={getImageUrl(animal.image) || "/default-avatar.jpg"}
                  alt={animal.name}
                  className="post-image"
                />
                <span className="post-badge">{animal.species}</span>
              </div>
              <div className="post-content">
                <h3 className="post-title">{animal.name}</h3>
                <p className="post-meta">
                  {animal.breed || animal.species} • {animal.age} years
                </p>
              </div>
            </Link>
          ))}
          {animals.length === 0 && (
            <p
              style={{
                gridColumn: "1 / -1",
                textAlign: "center",
                color: "#888",
              }}
            >
              No pets available at the moment.
            </p>
          )}
        </ScrollReveal>
      </div>

      {/* ═══════════════════ Featured Vets Section ═══════════════════ */}
      <div className="vets-section">
        <ScrollReveal animation="up">
          <div className="section-header">
            <h2 className="section-title">Expert Veterinarians</h2>
            <Link to="/vets" className="section-link">
              View All Vets →
            </Link>
          </div>
        </ScrollReveal>
        <ScrollReveal stagger className="posts-grid">
          {vets.map((vet) => (
            <Link key={vet._id} to={`/vet/${vet._id}`} className="vet-card">
              <div className="vet-image-wrapper">
                <img
                  src={getImageUrl(vet.image) || "/vet-default.jpg"}
                  alt={vet.name}
                  className="vet-image"
                />
              </div>
              <div className="vet-content">
                <h3 className="vet-name">
                  Dr. {vet.firstName} {vet.lastName}
                </h3>
                <p className="vet-specialty">
                  {vet.specialty || "General Practice"}
                </p>
                <p className="vet-location">
                  {vet.location || "Location not specified"}
                </p>
              </div>
            </Link>
          ))}
          {vets.length === 0 && (
            <p
              style={{
                gridColumn: "1 / -1",
                textAlign: "center",
                color: "#888",
              }}
            >
              No veterinarians available at the moment.
            </p>
          )}
        </ScrollReveal>
      </div>

      {/* ═══════════════════ Essential Pet Supplies Header ═══════════════════ */}
      <ScrollReveal animation="blur" className="products-header">
        <h1 className="products-title">Essential Pet Supplies</h1>
        <a href="/shop" className="products-link">
          View All Products →
        </a>
      </ScrollReveal>

      {/* ═══════════════════ Products Grid ═══════════════════ */}
      <ScrollReveal stagger className="products-grid">
        {products.slice(0, 8).map((item) => (
          <Link
            key={item._id}
            to={`/product/${item._id}`}
            className="post-card"
          >
            <div className="post-image-wrapper">
              <img
                src={
                  getImageUrl(item.image || item.images?.[0]) ||
                  "/default-product.jpg"
                }
                alt={item.name}
                className="post-image"
              />
            </div>
            <div className="post-content">
              <h3 className="post-title">{item.name}</h3>
              <p className="post-meta">${item.price?.toFixed(2) || "N/A"}</p>
            </div>
          </Link>
        ))}
        {products.length === 0 && (
          <p
            style={{ gridColumn: "1 / -1", textAlign: "center", color: "#888" }}
          >
            No products available.
          </p>
        )}
      </ScrollReveal>

      {/* ═══════════════════ Family Banner ═══════════════════ */}
      <ScrollReveal animation="scale" className="family-banner">
        <div
          ref={familyParallaxRef}
          className="family-bg"
          style={familyParallaxStyle}
        />
        <ScrollReveal animation="left" className="family-content">
          <h2 className="family-title">
            Ready to Welcome a<br />
            New Family Member?
          </h2>
          <a href="/pets" className="family-cta" onMouseMove={handleMouseMove}>
            <span>Start Your Journey</span>
            <span className="family-cta-arrow">→</span>
          </a>
        </ScrollReveal>
        <ScrollReveal animation="right" className="family-features">
          <p>Free consultation • Home visit • Lifetime support</p>
        </ScrollReveal>
      </ScrollReveal>
    </div>
  );
};

export default HomePage;
