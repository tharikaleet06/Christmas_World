import React, { useMemo } from 'react';

export function SkyEffects({ showSleigh = true, reducedMotion = false }) {
  const stars = useMemo(() => {
    const items = [];
    for (let i = 0; i < 82; i++) {
      const size = Math.random() * 2.4 + 1.1;
      items.push({
        id: i,
        top: `${Math.random() * 78}%`,
        left: `${Math.random() * 100}%`,
        size: `${size}px`,
        dur: `${2.2 + Math.random() * 3.8}s`,
        delay: `${Math.random() * 4}s`,
        opacity: 0.4 + Math.random() * 0.6,
      });
    }
    return items;
  }, []);

  const shootingStars = useMemo(
    () => [
      { id: 1, top: '12%', left: '14%', dur: '11s', delay: '1.5s' },
      { id: 2, top: '22%', left: '44%', dur: '15s', delay: '6.2s' },
      { id: 3, top: '8%', left: '62%', dur: '19s', delay: '11.4s' },
    ],
    []
  );

  return (
    <div className="sky-backdrop" aria-hidden="true">
      {/* Northern Lights / Aurora */}
      <div className="aurora-layer">
        <div className="aurora-band aurora-band-1" />
        <div className="aurora-band aurora-band-2" />
      </div>

      {/* Twinkling Starfield */}
      {stars.map((star) => (
        <span
          key={star.id}
          className="sky-star"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            opacity: star.opacity,
            '--dur': star.dur,
            '--delay': star.delay,
            animationName: reducedMotion ? 'none' : undefined,
          }}
        />
      ))}

      {/* Glowing Moon */}
      <div className="moon-container">
        <div className="moon-halo" />
        <div className="moon-disc" />
      </div>

      {/* Shooting Stars */}
      {!reducedMotion &&
        shootingStars.map((s) => (
          <span
            key={s.id}
            className="shooting-star"
            style={{
              top: s.top,
              left: s.left,
              '--sdur': s.dur,
              '--sdelay': s.delay,
            }}
          />
        ))}

      {/* Santa's Sleigh & Reindeer flying across the night sky */}
      {showSleigh && !reducedMotion && (
        <div className="sleigh-track">
          <div className="sleigh-trail" />
          <svg
            viewBox="0 0 260 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            style={{ width: '100%', height: 'auto' }}
          >
            {/* Reins */}
            <path
              d="M78 36 C108 32, 132 30, 158 31 M158 31 C178 30, 198 28, 214 28"
              stroke="rgba(255, 224, 138, 0.7)"
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
            {/* Sleigh Body */}
            <g fill="#f5e6bf">
              <path d="M18 45 C14 45 12 41 16 39 C20 38 22 42 28 42 L68 42 C74 42 78 38 78 33 L74 33 C74 36 71 39 67 39 L28 39 C24 39 22 36 20 34 L22 32 L66 32 L66 28 C66 26 70 25 74 28 L76 31 C79 31 82 34 80 39 C78 44 73 45 68 45 Z" />
              <path d="M24 32 L26 19 C32 17 41 18 45 24 L56 26 L62 32 Z" />
              {/* Santa silhouette */}
              <circle cx="48" cy="18" r="5" />
              <path d="M44 14 L49 8 L56 12 L52 15 Z" />
              <circle cx="57" cy="12" r="1.8" fill="#ffe08a" />
              <path d="M42 23 C42 20 53 20 55 25 L57 32 L40 32 Z" />
            </g>
            {/* Reindeer 1 */}
            <g transform="translate(118, 18)" fill="#f5e6bf">
              <ellipse cx="16" cy="15" rx="11" ry="5" />
              <circle cx="28" cy="9" r="4" />
              <path d="M26 6 L24 0 M29 5 L31 0 M31 4 L35 2" stroke="#f5e6bf" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M10 19 L5 28 M14 19 L12 28 M20 19 L23 27 M23 19 L29 25" stroke="#f5e6bf" strokeWidth="1.8" strokeLinecap="round" />
            </g>
            {/* Reindeer 2 (Rudolph) */}
            <g transform="translate(178, 13)" fill="#f5e6bf">
              <ellipse cx="16" cy="15" rx="11" ry="5" />
              <circle cx="28" cy="9" r="4" />
              <circle cx="33" cy="9" r="2.2" fill="#ff3b47" />
              <circle cx="33" cy="9" r="5" fill="rgba(255,59,71,0.38)" />
              <path d="M26 6 L24 0 M29 5 L31 0 M31 4 L35 2" stroke="#f5e6bf" strokeWidth="1.4" strokeLinecap="round" />
              <path d="M10 19 L5 28 M14 19 L12 28 M20 19 L23 27 M23 19 L29 25" stroke="#f5e6bf" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          </svg>
        </div>
      )}
    </div>
  );
}
