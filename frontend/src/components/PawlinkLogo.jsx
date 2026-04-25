import React from 'react';

/**
 * PawlinkLogo — Replaces the 'i' dot with an animated cat paw.
 * Features a subtle beige outline glow and elegant upward bobbing motion.
 */
const PawlinkLogo = ({ fontSize = 'inherit', color = '#3A5A40' }) => {
  return (
    <span className="pawlink-logo-container" style={{ fontSize, color }}>
      <style>{`
        .pawlink-logo-container {
          display: inline-flex;
          align-items: baseline;
          font-family: inherit;
          font-weight: bold;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .i-wrapper {
          position: relative;
          display: inline-block;
          line-height: 1;
        }

        /* Hide the original dot of the 'i' */
        /* This works best if the font allows, otherwise we might need a custom path */
        .i-letter {
          position: relative;
          z-index: 1;
        }

        .paw-dot {
          position: absolute;
          top: -0.4em; /* Position where the dot usually is */
          left: 50%;
          transform: translateX(-50%);
          width: 0.5em;
          height: 0.5em;
          fill: currentColor;
          z-index: 2;
          animation: pawBob 3s ease-in-out infinite;
        }

        @keyframes pawBob {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50% { transform: translateX(-50%) translateY(-15%); }
        }

        /* Subtle beige glow on hover */
        .pawlink-logo-container:hover {
          text-shadow: 
            0 0 2px #DAD7CD,
            0 0 4px #DAD7CD,
            0 0 8px rgba(214, 210, 196, 0.4);
        }

        /* Special handling for the 'i' letter to hide its natural dot */
        /* For Sail font, we might need to mask it or use a dotless i character (ı) */
        .i-wrapper .i-text {
          display: inline-block;
          mask-image: linear-gradient(to top, black 70%, transparent 70%);
          -webkit-mask-image: linear-gradient(to top, black 70%, transparent 70%);
        }
      `}</style>
      
      Pawl
      <span className="i-wrapper">
        <span className="i-text">i</span>
        <svg className="paw-dot" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="20" cy="27" rx="10" ry="9" />
          <circle cx="8" cy="15" r="4.5" />
          <circle cx="20" cy="11" r="4.5" />
          <circle cx="32" cy="15" r="4.5" />
          <circle cx="35" cy="24" r="3.8" />
        </svg>
      </span>
      nk
    </span>
  );
};

export default PawlinkLogo;
