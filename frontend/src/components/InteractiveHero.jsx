import React, { useState, useRef, useEffect } from 'react';
import LiquidBackground from './LiquidBackground';
import { Link } from 'react-router-dom';
import Button from './Button';
import '@fontsource/sail';
import '@fontsource/inter';

const InteractiveHero = () => {
  const [distortion, setDistortion] = useState(0);
  const textRef = useRef(null);

  // Handle mouse movement near text to trigger distortion
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!textRef.current) return;
      const rect = textRef.current.getBoundingClientRect();
      // Center of the text
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      // Distance from mouse to center
      const distance = Math.sqrt(
        Math.pow(e.clientX - centerX, 2) + Math.pow(e.clientY - centerY, 2)
      );

      // Max distance to start reacting
      const maxDistance = 300;
      
      if (distance < maxDistance) {
        // Closer = more distortion, up to a max value of 15
        const intensity = (1 - distance / maxDistance) * 15;
        setDistortion(intensity);
      } else {
        setDistortion(0);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="interactive-hero-section">
      {/* WebGL Liquid Background */}
      <LiquidBackground />

      {/* SVG Filter Definition for the text distortion */}
      <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
        <filter id="soft-glitch" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence 
            type="fractalNoise" 
            baseFrequency="0.05 0.08" 
            numOctaves="2" 
            result="noise" 
          >
            <animate attributeName="baseFrequency" dur="8s" values="0.05 0.08; 0.08 0.05; 0.05 0.08" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap 
            in="SourceGraphic" 
            in2="noise" 
            scale={distortion} 
            xChannelSelector="R" 
            yChannelSelector="G" 
            style={{ transition: 'scale 0.2s ease-out' }}
          />
        </filter>
      </svg>

      <div className="hero-content-wrapper">
        <div className="hero-top-center" ref={textRef}>
          <h1 
            className="pawlink-title"
            style={{ filter: distortion > 0.1 ? 'url(#soft-glitch)' : 'none' }}
          >
            PawLink
          </h1>
          <p className="pawlink-subtitle">more than pets, they are family</p>
        </div>

        <div className="hero-bottom-center">
          <div className="hero-buttons-interactive">
            <Link to="/pets">
              <Button text={"Adopt a Friend →"} color={"#3A5A40"} textColor={"#DAD7CD"} />
            </Link>
            <Link to="/shop">
              <Button text={"Shop Essentials →"} color={"rgba(255, 255, 255, 0.8)"} textColor={"#3A5A40"} />
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        .interactive-hero-section {
          position: relative;
          width: 100%;
          min-height: 100dvh;
          overflow: hidden;
          background-color: #DAD7CD;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .hero-content-wrapper {
          position: relative;
          z-index: 10;
          width: 100%;
          height: 100dvh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: space-between;
          padding: 12vh 20px 8vh 20px;
          pointer-events: none; /* Let mouse interact with background */
        }

        .hero-top-center {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          pointer-events: auto; /* Enable hover on text */
          animation: slideDown 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          opacity: 0;
          transform: translateY(-40px);
        }

        .pawlink-title {
          font-family: 'Sail', cursive;
          font-size: clamp(5rem, 12vw, 12rem);
          color: #3A5A40;
          margin: 0;
          line-height: 1;
          letter-spacing: -0.02em;
          text-shadow: 0 10px 40px rgba(255,255,255,0.4);
          transition: filter 0.3s ease;
          user-select: none;
        }

        .pawlink-subtitle {
          font-family: 'Inter', sans-serif;
          font-size: clamp(1rem, 2vw, 1.5rem);
          color: #344E41;
          margin-top: 10px;
          font-weight: 500;
          letter-spacing: 0.05em;
          text-transform: lowercase;
          opacity: 0.9;
        }

        .hero-bottom-center {
          pointer-events: auto;
          animation: slideUp 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards;
          opacity: 0;
          transform: translateY(40px);
        }

        .hero-buttons-interactive {
          display: flex;
          gap: 24px;
          flex-wrap: wrap;
          justify-content: center;
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          padding: 20px 30px;
          border-radius: 100px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          box-shadow: 0 20px 60px rgba(58, 90, 64, 0.15);
        }

        .hero-buttons-interactive a {
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .hero-buttons-interactive a:hover {
          transform: translateY(-4px) scale(1.02);
        }

        @keyframes slideDown {
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes slideUp {
          to { opacity: 1; transform: translateY(0); }
        }

        @media (max-width: 640px) {
          .hero-buttons-interactive {
            flex-direction: column;
            border-radius: 30px;
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
};

export default InteractiveHero;
