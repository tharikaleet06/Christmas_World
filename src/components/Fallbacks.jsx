import React from 'react';
import { motion } from 'framer-motion';

export function FallbackTree({ ornaments = [], hasStar = true, lightMode = 'warm', onAddRandom }) {
  const lightColors =
    lightMode === 'multi'
      ? ['#ff595e', '#ffca3a', '#4cc9f0', '#52b788']
      : lightMode === 'ice'
        ? ['#a8f0ff', '#62d2a2', '#e0f7ff']
        : lightMode === 'off'
          ? []
          : ['#ffe29a', '#ffca5c'];

  return (
    <div className="fallback-scene">
      <svg
        viewBox="0 0 320 380"
        className="fallback-tree-svg"
        onClick={onAddRandom}
        role="img"
        aria-label="Interactive 2D Christmas tree fallback"
        style={{ cursor: 'pointer' }}
      >
        <rect x="138" y="316" width="44" height="44" rx="5" fill="#5c3620" />
        <polygon points="160,115 48,322 272,322" fill="#0f4730" />
        <polygon points="160,72 68,242 252,242" fill="#145a3d" />
        <polygon points="160,42 92,168 228,168" fill="#1b6f4c" />

        {hasStar && (
          <g transform="translate(160, 34)">
            <circle r="22" fill="rgba(255, 220, 110, 0.35)" />
            <polygon
              points="0,-20 5,-6 20,-6 8,3 12,18 0,9 -12,18 -8,3 -20,-6 -5,-6"
              fill="#f5c542"
              stroke="#fff4c4"
              strokeWidth="1.5"
            />
          </g>
        )}

        {lightColors.length > 0 &&
          Array.from({ length: 18 }).map((_, i) => {
            const row = Math.floor(i / 4);
            const t = (i % 4) / 3;
            const y = 110 + row * 48 + Math.sin(i) * 8;
            const span = 42 + row * 22;
            const x = 160 - span + t * span * 2;
            return (
              <circle
                key={`l-${i}`}
                cx={x}
                cy={y}
                r="4.5"
                fill={lightColors[i % lightColors.length]}
              />
            );
          })}

        {ornaments.map((orn, idx) => {
          const x = 160 + (orn.pos[0] || 0) * 65;
          const y = 315 - (orn.pos[1] || 1.5) * 58;
          return (
            <circle
              key={orn.id || idx}
              cx={Math.max(85, Math.min(235, x))}
              cy={Math.max(92, Math.min(305, y))}
              r="9"
              fill={orn.color}
              stroke="rgba(255,255,255,0.65)"
              strokeWidth="1.2"
            />
          );
        })}
      </svg>
      <p style={{ marginTop: '0.75rem', fontSize: '0.88rem', color: '#c8d7ee' }}>
        Lightweight mode active — click the tree to hang ornaments!
      </p>
    </div>
  );
}

export function FallbackGlobe({ stormKey, onShake }) {
  return (
    <div className="fallback-scene">
      <motion.div
        className="fallback-globe-orb"
        onClick={onShake}
        key={stormKey}
        animate={{ rotate: [0, -5, 5, -3, 3, 0] }}
        transition={{ duration: 0.65 }}
        role="button"
        tabIndex={0}
        aria-label="Shake the Christmas snow globe"
      >
        <svg viewBox="0 0 260 190" style={{ width: '100%', height: '72%' }}>
          <ellipse cx="130" cy="175" rx="120" ry="30" fill="#eef5ff" />
          <polygon points="82,158 102,118 122,158" fill="#145a3d" />
          <polygon points="154,158 176,108 198,158" fill="#1b6f4c" />
          <rect x="108" y="130" width="44" height="32" fill="#8c3b2f" />
          <polygon points="102,132 130,108 158,132" fill="#dce8f8" />
          <rect x="122" y="140" width="16" height="14" fill="#ffe08a" />
          {Array.from({ length: 28 }).map((_, i) => (
            <circle
              key={i}
              cx={(i * 37) % 250}
              cy={10 + ((i * 29) % 150)}
              r={(i % 3) + 1.4}
              fill="rgba(255,255,255,0.9)"
            />
          ))}
        </svg>
      </motion.div>
      <div className="fallback-globe-base">NORTH POLE</div>
      <p style={{ marginTop: '0.9rem', fontSize: '0.88rem', color: '#c8d7ee' }}>
        Click the snow globe to shake up a winter flurry!
      </p>
    </div>
  );
}
