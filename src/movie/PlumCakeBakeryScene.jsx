import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Eye } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export function PlumCakeBakeryScene({ onComplete, onDone }) {
  const [closeUp, setCloseUp] = useState(false);

  useEffect(() => {
    soundEngine.playChime([523.25, 659.25, 783.99, 1046.5], 0.055);
    onComplete?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      style={{
        width: 'min(95vw, 720px)',
        margin: '0 auto',
        borderRadius: 28,
        padding: 'clamp(1.2rem, 3vw, 2rem)',
        background:
          'radial-gradient(circle at 50% 62%, rgba(255,176,78,0.34), rgba(62,25,18,0.95) 68%, rgba(30,12,12,0.98) 100%)',
        border: '2px solid rgba(245, 197, 66, 0.62)',
        boxShadow: '0 28px 80px rgba(0,0,0,0.68), inset 0 0 60px rgba(255,165,65,0.16)',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Twinkling fairy string lights along top of the cosy room */}
      <div
        aria-hidden="true"
        style={{
          display: 'flex',
          justifyContent: 'space-around',
          marginBottom: '0.75rem',
          padding: '0 1rem',
        }}
      >
        {['#fde68a', '#ff7b89', '#6ee7b7', '#fde68a', '#7dd3fc', '#fde68a', '#ff7b89', '#6ee7b7'].map((col, i) => (
          <motion.span
            key={i}
            animate={{ opacity: [0.55, 1, 0.55], scale: [0.9, 1.2, 0.9] }}
            transition={{ duration: 1.8 + (i % 3) * 0.4, repeat: Infinity, delay: i * 0.16 }}
            style={{
              width: 11,
              height: 11,
              borderRadius: '50%',
              background: col,
              boxShadow: `0 0 12px ${col}`,
              display: 'inline-block',
            }}
          />
        ))}
      </div>

      <div
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '0.84rem',
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: '#fde68a',
          marginBottom: 4,
        }}
      >
        🎅 Santa’s Cosy Christmas Room
      </div>
      <h2 className="wl-title" style={{ fontSize: 'clamp(1.5rem, 3.4vw, 2.25rem)', marginBottom: '0.7rem' }}>
        A Special Christmas Plum Cake
      </h2>

      {/* Cosy Room Diorama: Fireplace, Stockings, Garlands, Candles & Grand Plum Cake Presentation */}
      <div
        style={{
          position: 'relative',
          height: 270,
          borderRadius: 20,
          background:
            'radial-gradient(circle at 50% 42%, rgba(255,190,92,0.22), rgba(45,19,14,0.85) 75%)',
          border: '1px solid rgba(245,197,66,0.35)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          marginBottom: '1rem',
        }}
      >
        {/* Warm Fireplace, Mantel Garland & Stockings in the background */}
        <svg
          viewBox="0 0 620 260"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            opacity: closeUp ? 0.35 : 0.96,
            transition: 'opacity 0.45s ease',
          }}
        >
          {/* Brick/Stone Fireplace */}
          <rect x="200" y="58" width="220" height="175" rx="6" fill="#4f2d21" stroke="#351b12" strokeWidth="4" />
          <rect x="182" y="48" width="256" height="18" rx="5" fill="#6b3722" stroke="#9e5e32" strokeWidth="2" />
          {/* Fireplace opening */}
          <path d="M 248 228 L 248 134 Q 310 92 372 134 L 372 228 Z" fill="#1c0d09" />
          {/* Glowing hearth embers & flames */}
          <ellipse cx="310" cy="214" rx="48" ry="12" fill="#f97316" opacity="0.7" />
          <path d="M 284 214 Q 290 162 310 144 Q 330 164 336 214 Z" fill="#fb923c" />
          <path d="M 294 214 Q 300 178 310 164 Q 320 178 326 214 Z" fill="#fde047" />
          {/* Mantel Garland + Holly Berries */}
          <path d="M 186 58 Q 225 78 265 60 Q 310 80 355 60 Q 395 78 434 58" fill="none" stroke="#166534" strokeWidth="14" strokeLinecap="round" />
          {[225, 265, 310, 355, 395].map((cx, idx) => (
            <circle key={idx} cx={cx} cy={idx % 2 === 0 ? 69 : 60} r="4.5" fill="#dc2626" />
          ))}
          {/* Hanging Christmas Stockings */}
          {[
            { x: 210, c: '#c82333' },
            { x: 256, c: '#15803d' },
            { x: 356, c: '#c82333' },
            { x: 400, c: '#15803d' },
          ].map((st, idx) => (
            <g key={idx} transform={`translate(${st.x}, 66)`}>
              <rect x="-10" y="0" width="20" height="8" rx="3" fill="#fff7ed" />
              <path d="M -8 8 L 8 8 L 8 34 L 18 42 Q 20 50 10 50 L -4 50 Q -8 50 -8 42 Z" fill={st.c} />
            </g>
          ))}
          {/* Warm Mantel Candles */}
          {[206, 414].map((cx, idx) => (
            <g key={idx}>
              <rect x={cx - 6} y="22" width="12" height="26" rx="2" fill="#fffbeb" />
              <ellipse cx={cx} cy="15" rx="4.5" ry="8" fill="#fde047" />
              <circle cx={cx} cy="15" r="14" fill="#fde047" opacity="0.22" />
            </g>
          ))}
          {/* Decorated Festive Table Surface */}
          <rect x="0" y="218" width="620" height="42" fill="#5b2c1a" />
          <rect x="0" y="214" width="620" height="8" fill="#9a3412" />
          {/* Side table glowing candles */}
          {[96, 524].map((cx, idx) => (
            <g key={idx}>
              <rect x={cx - 8} y="168" width="16" height="48" rx="3" fill="#fef3c7" />
              <ellipse cx={cx} cy="157" rx="6" ry="10" fill="#fde047" />
              <circle cx={cx} cy="158" r="24" fill="#fde047" opacity="0.22" />
            </g>
          ))}
        </svg>

        {/* Sparkling golden particles rising around the cake */}
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {[18, 28, 38, 50, 62, 72, 82].map((leftPct, i) => (
            <motion.span
              key={i}
              animate={{ y: [0, -68], opacity: [0, 0.9, 0] }}
              transition={{ duration: 2.6 + (i % 3) * 0.5, repeat: Infinity, delay: i * 0.35 }}
              style={{
                position: 'absolute',
                left: `${leftPct}%`,
                bottom: 92,
                fontSize: i % 2 === 0 ? '0.9rem' : '0.7rem',
                color: '#ffe38a',
              }}
            >
              ✦
            </motion.span>
          ))}
        </div>

        {/* Grand Freshly Baked Plum Cake Presentation (zooms in cleanly on close-up!) */}
        <motion.div
          initial={{ scale: 0.72, y: 24, opacity: 0 }}
          animate={{ scale: closeUp ? 1.48 : 1.08, y: closeUp ? -18 : -8, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 120, damping: 16 }}
          style={{
            position: 'relative',
            zIndex: 3,
            filter: 'drop-shadow(0 0 28px rgba(255,190,85,0.62))',
          }}
        >
          {/* Gentle curling steam wisps */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginBottom: -10 }}>
            {[0, 0.5, 1.0].map((delay, i) => (
              <motion.span
                key={i}
                animate={{ y: [-2, -26], opacity: [0, 0.7, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, delay }}
                style={{ fontSize: '1.1rem', color: '#fff8ec' }}
              >
                ∫
              </motion.span>
            ))}
          </div>

          <svg viewBox="0 0 260 164" style={{ width: 230, height: 145 }}>
            {/* Ornate Brass Cake Stand */}
            <ellipse cx="130" cy="144" rx="86" ry="12" fill="#d99f24" />
            <rect x="120" y="120" width="20" height="24" fill="#b88116" />
            <ellipse cx="130" cy="122" rx="100" ry="15" fill="#ffe08a" />
            {/* Rich Mahogany Christmas Plum Cake Body */}
            <rect x="52" y="58" width="156" height="62" rx="16" fill="#5c2a12" />
            <rect x="52" y="74" width="156" height="46" rx="14" fill="#461d0b" />
            {/* Toasted nuts & spiced fruits embedded in sides */}
            <circle cx="80" cy="96" r="5" fill="#fbbf24" />
            <circle cx="106" cy="104" r="4.5" fill="#9a3412" />
            <circle cx="132" cy="94" r="5.5" fill="#f43f5e" />
            <circle cx="160" cy="102" r="5" fill="#d97706" />
            <circle cx="182" cy="92" r="4.5" fill="#fde68a" />
            {/* Velvet Sugar Icing Drip */}
            <path
              d="M52 64 Q68 80 86 64 Q108 86 128 64 Q148 84 170 64 Q190 80 208 64 L208 50 Q130 34 52 50 Z"
              fill="#fffaf0"
            />
            {/* Cinnamon sticks & golden walnuts */}
            <rect x="78" y="34" width="28" height="7" rx="3" fill="#92400e" transform="rotate(-18 92 38)" />
            <ellipse cx="164" cy="48" rx="9" ry="6" fill="#c2410c" />
            <ellipse cx="98" cy="52" rx="9" ry="6" fill="#d97706" />
            {/* Glossy Holly Leaves & Ruby Glazed Cherries */}
            <ellipse cx="108" cy="46" rx="15" ry="6.5" fill="#15803d" transform="rotate(-24 108 46)" />
            <ellipse cx="152" cy="46" rx="15" ry="6.5" fill="#15803d" transform="rotate(24 152 46)" />
            <circle cx="121" cy="46" r="8" fill="#dc2626" />
            <circle cx="139" cy="46" r="8" fill="#dc2626" />
            <circle cx="130" cy="39" r="9" fill="#b91c2c" />
            {/* Tiny glistening highlights on cherries */}
            <circle cx="119" cy="43" r="2.2" fill="#fecaca" />
            <circle cx="128" cy="36" r="2.5" fill="#fecaca" />
            <circle cx="137" cy="43" r="2.2" fill="#fecaca" />
            {/* Golden candied star */}
            <polygon
              points="130,14 134,25 146,25 136,32 140,43 130,36 120,43 124,32 114,25 126,25"
              fill="#fde047"
              stroke="#ca8a04"
              strokeWidth="1"
            />
          </svg>
        </motion.div>
      </div>

      <p
        style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '1.2rem',
          color: '#fff3d9',
          lineHeight: 1.48,
          maxWidth: 560,
          margin: '0 auto 1.2rem',
        }}
      >
        “Thank you for bringing Christmas spirit back to every cottage and every heart! Please accept this
        freshly frosted plum cake — my warmest gift to you.”
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn-ghost"
          onClick={() => {
            setCloseUp((c) => !c);
            soundEngine.playSparkle();
          }}
        >
          <Eye size={16} />
          <span>{closeUp ? 'View Cosy Room' : 'Admire Cake Close-Up'}</span>
        </button>
        <button
          type="button"
          className="btn-magic anim-gold-pulse"
          onClick={() => {
            soundEngine.playStarPlaced();
            onDone?.();
          }}
        >
          <Sparkles size={17} />
          <span>Join the Grand Celebration!</span>
          <ArrowRight size={17} />
        </button>
      </div>
    </div>
  );
}
