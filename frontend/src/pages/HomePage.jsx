import React, { useState, useEffect } from "react";
import Hero from "../components/Hero";
import "@fontsource/sail";
import "@fontsource/inter";
import Button from "../components/Button";
import TestimonialCard from "../components/TestimonialCard";
import Post from "../components/Post";
import { fadeIn } from "../utils/animations";
import { Link } from "react-router-dom";
import { getImageUrl } from "../utils/getImageUrl";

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
  }, []);

  return (
    <div className="homepage">
      <style>{`
        .homepage {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          overflow-x: hidden;
        }
        
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .fade-in {
          animation: fadeUp 0.6s ease forwards;
        }
        
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        /* Hero Section */
        .hero-section {
          width: 100%;
          min-height: 400px;
          background-color: #DAD7CD;
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          padding: 40px clamp(20px, 5vw, 60px);
          box-sizing: border-box;
          gap: 40px;
        }
        
        .hero-content {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          flex: 1;
          min-width: 0;
        }
        
        .hero-buttons {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 20px;
          margin-top: 20px;
          flex-wrap: wrap;
        }
        
        .hero-image-container {
          flex: 1;
          display: flex;
          justify-content: flex-end;
          min-width: 0;
        }
        
        .hero-image {
          width: 100%;
          max-width: 450px;
          height: auto;
          max-height: 400px;
          object-fit: cover;
          border-radius: 20px;
        }
        
        /* Social Proof */
        .social-proof {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 20px clamp(20px, 5vw, 60px);
        }
        
        .social-proof img {
          width: 80px;
          height: 80px;
          object-fit: contain;
          mix-blend-mode: multiply;
        }
        
        .social-proof p {
          color: #3A5A40;
          margin: 0;
          font-size: clamp(14px, 2vw, 16px);
        }
        
        /* Testimonials */
        .testimonials-container {
          display: flex;
          gap: 24px;
          overflow-x: auto;
          padding: 20px clamp(20px, 5vw, 60px);
          margin-top: 20px;
          scroll-snap-type: x mandatory;
          -webkit-overflow-scrolling: touch;
        }
        
        .testimonial-item {
          flex: 0 0 auto;
          scroll-snap-align: start;
        }
        
        /* Mission Section */
        .mission-section {
          padding: 20px clamp(20px, 5vw, 60px);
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
          transition: background-color 0.2s;
          display: inline-block;
        }
        
        .mission-badge:hover {
          background-color: #2d4431;
        }
        
        .mission-content {
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: clamp(30px, 5vw, 60px);
          margin-top: 20px;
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
          line-height: 1.6;
          font-size: clamp(14px, 1.5vw, 16px);
        }
        
        .mission-image-container {
          flex: 1;
          min-width: 0;
        }
        
        .mission-image {
          width: 100%;
          height: auto;
          max-height: 400px;
          object-fit: cover;
          border-radius: 20px;
        }
        
        /* Pets Section */
        .pets-section {
          padding: 40px clamp(20px, 5vw, 60px);
          background-color: #F5F2EC;
        }
        
        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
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
          transition: color 0.2s;
        }
        
        .section-link:hover {
          color: #2d4431;
        }
        
        .posts-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        
        .post-card {
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          cursor: pointer;
          text-decoration: none;
          background: white;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid #E0DDD6;
        }
        
        .post-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 32px rgba(58,90,64,0.14);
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
          transition: transform 0.3s;
        }
        
        .post-card:hover .post-image {
          transform: scale(1.05);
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
        }
        
        /* Vets Section */
        .vets-section {
          padding: 40px clamp(20px, 5vw, 60px);
          background-color: white;
        }
        
        .vet-card {
          background: white;
          border: 1px solid #E0DDD6;
          border-radius: 16px;
          overflow: hidden;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .vet-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 32px rgba(58,90,64,0.14);
        }
        
        .vet-image-wrapper {
          position: relative;
          height: 200px;
          overflow: hidden;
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
        
        /* Products Header */
        .products-header {
          background-color: white;
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          padding: 40px clamp(20px, 5vw, 60px) 20px;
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
          transition: color 0.2s;
        }
        
        .products-link:hover {
          color: #2d4431;
        }
        
        /* Products Grid */
        .products-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 24px;
          padding: 20px clamp(20px, 5vw, 60px) 60px clamp(20px, 5vw, 60px);
          background-color: white;
        }
        
        /* Family Banner */
        .family-banner {
          position: relative;
          width: 100%;
          min-height: 400px;
          display: flex;
          align-items: center;
          overflow: hidden;
          padding: 40px clamp(20px, 5vw, 60px);
          box-sizing: border-box;
          gap: 40px;
        }
        
        .family-bg {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-image: url('/family.jpg');
          background-size: cover;
          background-position: center;
          opacity: 0.6;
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
          text-shadow: 0 2px 8px rgba(0,0,0,0.4);
          line-height: 1.2;
        }
        
        .family-cta {
          background-color: white;
          color: #3A5A40;
          padding: 15px 20px;
          font-family: 'inter';
          border-radius: 30px;
          display: flex;
          flex-direction: row;
          align-items: center;
          gap: 20px;
          cursor: pointer;
          text-decoration: none;
          transition: transform 0.2s, box-shadow 0.2s;
          font-weight: 600;
        }
        
        .family-cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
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
        
        /* Tablet Breakpoint */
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
        }
        
        /* Mobile Breakpoint */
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
          
          .testimonials-container {
            gap: 16px;
            padding: 20px;
          }
          
          .testimonial-item {
            width: 85vw;
            max-width: 300px;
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
        }
        
        /* Small Mobile */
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
        
        /* Touch devices */
        @media (hover: none) and (pointer: coarse) {
          .post-card:hover {
            transform: none;
          }
        }
        
        /* Reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .fade-in {
            animation: none;
            opacity: 1;
          }
          .post-card {
            transition: none;
          }
        }
      `}</style>

      {/* Hero Section */}
      <div className="hero-section fade-in" style={{ ...fadeIn(0) }}>
        <div className="hero-content">
          <Hero
            header={"Pawlink"}
            headerFont={"sail"}
            paragraphFont={"inter"}
            paragraph={"more than pets, they are family"}
          />
          <div className="hero-buttons">
            <Link to="/pets">
              <Button
                text={"Adopt a Friend →"}
                color={"#3A5A40"}
                textColor={"#DAD7CD"}
              />{" "}
            </Link>
            <Link to="/shop">
              <Button
                text={"Shop Essentials →"}
                color={"#DAD7CD"}
                textColor={"#3A5A40"}
              />{" "}
            </Link>
          </div>
        </div>
        <div className="hero-image-container">
          <img src="/SideHero.jpg" alt="hero" className="hero-image" />
        </div>
      </div>

      {/* Social Proof */}
      <div className="social-proof fade-in" style={{ ...fadeIn(0.15) }}>
        <img src="/animals.png" alt="animals" />
        <p>Join 2,400+ happy families</p>
      </div>

      {/* Testimonial Cards */}
      <div
        className="testimonials-container hide-scrollbar fade-in"
        style={{ ...fadeIn(0.25) }}
      >
        {testimonials.map((item, index) => (
          <div key={index} className="testimonial-item">
            <TestimonialCard {...item} />
          </div>
        ))}
      </div>

      {/* Our Mission Section */}
      <div className="mission-section fade-in" style={{ ...fadeIn(0.35) }}>
        <button className="mission-badge">Our Mission</button>
        <div className="mission-content">
          <div className="mission-text">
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
          </div>
          <div className="mission-image-container">
            <img
              src="/ourMission.jpg"
              alt="Our mission"
              className="mission-image"
            />
          </div>
        </div>
      </div>

      {/* Featured Pets Section (3 posts) */}
      <div className="pets-section fade-in" style={{ ...fadeIn(0.45) }}>
        <div className="section-header">
          <h2 className="section-title">Pets Waiting for Homes</h2>
          <Link to="/pets" className="section-link">
            View All Pets →
          </Link>
        </div>
        <div className="posts-grid">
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
        </div>
      </div>

      {/* Featured Vets Section (3 posts) */}
      <div className="vets-section fade-in" style={{ ...fadeIn(0.55) }}>
        <div className="section-header">
          <h2 className="section-title">Expert Veterinarians</h2>
          <Link to="/vets" className="section-link">
            View All Vets →
          </Link>
        </div>
        <div className="posts-grid">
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
        </div>
      </div>

      {/* Essential Pet Supplies Header */}
      <div className="products-header fade-in" style={{ ...fadeIn(0.6) }}>
        <h1 className="products-title">Essential Pet Supplies</h1>
        <a href="/shop" className="products-link">
          View All Products →
        </a>
      </div>

      {/* Products Grid (8 items) */}
      <div className="products-grid fade-in" style={{ ...fadeIn(0.65) }}>
        {products.slice(0, 8).map((item) => (
          <Link
            key={item._id}
            to={`/product/${item._id}`}
            className="post-card"
          >
            <Post {...item} image={item.image || item.images?.[0]} />
          </Link>
        ))}
        {products.length === 0 && (
          <p
            style={{ gridColumn: "1 / -1", textAlign: "center", color: "#888" }}
          >
            No products available.
          </p>
        )}
      </div>

      {/* Family Banner */}
      <div className="family-banner fade-in" style={{ ...fadeIn(0.7) }}>
        <div className="family-bg" />
        <div className="family-content">
          <h2 className="family-title">
            Ready to Welcome a<br />
            New Family Member?
          </h2>
          <a href="/pets" className="family-cta">
            <span>Start Your Journey</span>
            <span className="family-cta-arrow">→</span>
          </a>
        </div>
        <div className="family-features">
          <p>Free consultation • Home visit • Lifetime support</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
