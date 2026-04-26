import React, { useState, useRef, useEffect } from 'react';

/**
 * InteractiveHeroImage — A premium, 3D-tilting card with dynamic lighting
 * and floating particles. Replaces the static hero image for a "wow" effect.
 */
const InteractiveHeroImage = () => {
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [lightPos, setLightPos] = useState({ x: 50, y: 50 });
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Calculate rotation (max 15 degrees)
    const rotateY = ((x / rect.width) - 0.5) * 30;
    const rotateX = ((y / rect.height) - 0.5) * -30;
    
    setRotation({ x: rotateX, y: rotateY });
    setLightPos({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
    setLightPos({ x: 50, y: 50 });
  };

  return (
    <div 
      className="hero-interactive-wrapper"
      style={{
        perspective: '1000px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        padding: '20px'
      }}
    >
      <style>{`
        .hero-card-container {
          position: relative;
          width: 100%;
          max-width: 550px;
          aspect-ratio: 4 / 3;
          border-radius: 30px;
          transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          transform-style: preserve-3d;
          cursor: pointer;
          box-shadow: 0 20px 50px rgba(0,0,0,0.1);
        }

        .hero-card-inner {
          position: absolute;
          inset: 0;
          border-radius: 30px;
          overflow: hidden;
          background: #fff;
          z-index: 1;
        }

        .hero-main-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .hero-card-container:hover .hero-main-img {
          transform: scale(1.05);
        }

        .hero-light-overlay {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 2;
          background: radial-gradient(
            circle at var(--lx) var(--ly), 
            rgba(255,255,255,0.4) 0%, 
            transparent 60%
          );
        }

        .hero-floating-elements {
          position: absolute;
          inset: -20px;
          pointer-events: none;
          z-index: 3;
          transform: translateZ(40px);
        }

        .floating-paw {
          position: absolute;
          width: 40px;
          height: 40px;
          background: rgba(88, 129, 87, 0.15);
          mask: url('data:image/svg+xml;utf8,<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><circle cx="20" cy="27" r="10"/><circle cx="8" cy="15" r="4.5"/><circle cx="20" cy="11" r="4.5"/><circle cx="32" cy="15" r="4.5"/><circle cx="35" cy="24" r="3.8"/></svg>') center/contain no-repeat;
          animation: floatAround 6s ease-in-out infinite;
        }

        @keyframes floatAround {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          33% { transform: translate(15px, -20px) rotate(10deg); }
          66% { transform: translate(-10px, 10px) rotate(-10deg); }
        }

        .glass-border {
          position: absolute;
          inset: -2px;
          border-radius: 32px;
          background: linear-gradient(135deg, rgba(255,255,255,0.5), transparent, rgba(58, 90, 64, 0.2));
          z-index: 0;
        }

        @keyframes entranceReveal {
          from { opacity: 0; transform: scale(0.9) translateY(40px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }

        .hero-entrance-anim {
          animation: entranceReveal 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>

      <div 
        ref={cardRef}
        className="hero-card-container hero-entrance-anim"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          '--lx': `${lightPos.x}%`,
          '--ly': `${lightPos.y}%`
        }}
      >
        <div className="glass-border" />
        
        <div className="hero-card-inner">
          <img 
            src="/hero-main.png" 
            alt="Happy Pets" 
            className="hero-main-img" 
          />
          <div className="hero-light-overlay" />
        </div>

        {/* Floating "magic" elements */}
        <div className="hero-floating-elements">
          <div className="floating-paw" style={{ top: '10%', left: '-5%', animationDelay: '0s' }} />
          <div className="floating-paw" style={{ bottom: '15%', right: '-10%', animationDelay: '-2s', width: '30px', height: '30px' }} />
          <div className="floating-paw" style={{ top: '40%', right: '-5%', animationDelay: '-4s', opacity: 0.1 }} />
        </div>
      </div>
    </div>
  );
};

export default InteractiveHeroImage;
