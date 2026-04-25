import React, { useRef, useState, useEffect } from "react";

const HoverImageReveal = ({
  topImage,
  bottomImage,
  maskSize = "200px",
  altTop = "",
  altBottom = "",
  className = "",
}) => {
  const containerRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const handleMouseEnter = () => setIsHovering(true);
  const handleMouseLeave = () => {
    setIsHovering(false);
    // Reset to center when leaving
    setMousePos({ x: 50, y: 50 });
  };

  // Touch support for mobile
  const handleTouchMove = (e) => {
    if (!containerRef.current || e.touches.length === 0) return;
    const rect = containerRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    const x = ((touch.clientX - rect.left) / rect.width) * 100;
    const y = ((touch.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  return (
    <div
      ref={containerRef}
      className={`hover-image-reveal ${className}`}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchMove={handleTouchMove}
      onTouchStart={handleMouseEnter}
      onTouchEnd={handleMouseLeave}
      style={{
        position: "relative",
        width: "100%",
        maxWidth: "450px",
        aspectRatio: "1 / 1",
        borderRadius: "20px",
        overflow: "hidden",
        cursor: "crosshair",
        userSelect: "none",
        WebkitUserSelect: "none",
      }}
    >
      {/* Bottom Image (always visible as background) */}
      <img
        src={bottomImage}
        alt={altBottom}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
        }}
        loading="lazy"
      />

      {/* Top Image (revealed by mask on hover) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: isHovering ? 1 : 0,
          transition: "opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
          maskImage: `radial-gradient(circle ${maskSize} at ${mousePos.x}% ${mousePos.y}%, black 0%, transparent 100%)`,
          WebkitMaskImage: `radial-gradient(circle ${maskSize} at ${mousePos.x}% ${mousePos.y}%, black 0%, transparent 100%)`,
        }}
      >
        <img
          src={topImage}
          alt={altTop}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
          loading="lazy"
        />
      </div>

      {/* Optional: subtle hint overlay when not hovering */}
      {!isHovering && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.03)",
            pointerEvents: "none",
            transition: "opacity 0.3s ease",
          }}
        >
          <span
            style={{
              background: "rgba(255,255,255,0.9)",
              color: "#3A5A40",
              padding: "8px 16px",
              borderRadius: "100px",
              fontSize: "12px",
              fontWeight: 600,
              backdropFilter: "blur(8px)",
              opacity: 0.7,
            }}
          >
            Hover to reveal
          </span>
        </div>
      )}
    </div>
  );
};

export default HoverImageReveal;