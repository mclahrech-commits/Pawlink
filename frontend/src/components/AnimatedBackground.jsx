import React, { useEffect, useState, useCallback, useMemo } from 'react';

/**
 * AnimatedBackground — Floating nature elements (Paws, Bones, Leaves)
 * Precisely ported from pawlink_wallpaper_v3.html
 */

const PALETTE = ['#DAD7CD', '#A3B18A', '#588157', '#3A5A40', '#344E41'];

const AnimatedBackground = () => {
  const [elements, setElements] = useState([]);

  const rand = (a, b) => Math.random() * (b - a) + a;
  const randColor = () => PALETTE[Math.floor(rand(0, PALETTE.length))];

  const createPaw = useCallback((id) => {
    const s = rand(22, 46);
    const c = randColor();
    return {
      id,
      type: 'paw',
      content: (
        <svg width={s} height={s} viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="20" cy="27" rx="10" ry="9" fill={c} />
          <circle cx="8" cy="15" r="4.5" fill={c} />
          <circle cx="20" cy="11" r="4.5" fill={c} />
          <circle cx="32" cy="15" r="4.5" fill={c} />
          <circle cx="35" cy="24" r="3.8" fill={c} />
        </svg>
      ),
      left: `${rand(2, 92)}%`,
      dur: rand(23, 38),
      spin: rand(-30, 30),
    };
  }, []);

  const createBone = useCallback((id) => {
    const s = rand(34, 58);
    const c = randColor();
    return {
      id,
      type: 'bone',
      content: (
        <svg width={s} height={Math.round(s * 0.48)} viewBox="0 0 60 29" xmlns="http://www.w3.org/2000/svg">
          <rect x="13" y="11" width="34" height="7" rx="3" fill={c} />
          <circle cx="10" cy="10" r="6" fill={c} />
          <circle cx="10" cy="19" r="6" fill={c} />
          <circle cx="50" cy="10" r="6" fill={c} />
          <circle cx="50" cy="19" r="6" fill={c} />
        </svg>
      ),
      left: `${rand(2, 92)}%`,
      dur: rand(31, 46),
      spin: rand(-30, 30),
    };
  }, []);

  useEffect(() => {
    let idCounter = 0;
    const spawn = (creator) => {
      const id = idCounter++;
      const el = creator(id);
      setElements(prev => [...prev, el]);
      setTimeout(() => {
        setElements(prev => prev.filter(item => item.id !== id));
      }, el.dur * 1000 + 500);
    };

    // Initial burst (reduced for sparse feel)
    for (let i = 0; i < 2; i++) setTimeout(() => spawn(createPaw), rand(0, 3000));
    for (let i = 0; i < 1; i++) setTimeout(() => spawn(createBone), rand(0, 4000));

    // Continuous flow
    const intervals = [
      setInterval(() => spawn(createPaw), 7700),
      setInterval(() => spawn(createBone), 10800),
    ];

    return () => intervals.forEach(clearInterval);
  }, [createPaw, createBone]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: '#d6d2c4',
        zIndex: -1,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <style>{`
        @keyframes floatUpMain {
          0%   { opacity: 0; transform: translateY(0) rotate(0deg); }
          10%  { opacity: 0.7; }
          90%  { opacity: 0.5; }
          100% { opacity: 0; transform: translateY(-115vh) rotate(var(--spin)); }
        }
        .floater {
          position: absolute;
          bottom: -100px;
          opacity: 0;
          will-change: transform, opacity;
          animation: floatUpMain var(--dur) linear infinite;
        }
      `}</style>
      
      {elements.map(el => (
        <div
          key={el.id}
          className="floater"
          style={{
            left: el.left,
            '--dur': `${el.dur}s`,
            '--spin': `${el.spin}deg`,
          }}
        >
          {el.content}
        </div>
      ))}
    </div>
  );
};

export default AnimatedBackground;
