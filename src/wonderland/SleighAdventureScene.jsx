import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Zap } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export function SleighAdventureScene({ onComplete, showToast }) {
  const [sleighY, setSleighY] = useState(50);
  const [stars, setStars] = useState(0);
  const [presents, setPresents] = useState(0);
  const [boosting, setBoosting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [items, setItems] = useState([]);
  const [arrived, setArrived] = useState(false);
  const keysRef = useRef({});
  const yRef = useRef(50);
  const boostRef = useRef(false);

  useEffect(() => {
    const down = (e) => {
      keysRef.current[e.key.toLowerCase()] = true;
      if (e.key === ' ') {
        e.preventDefault();
        boostRef.current = true;
        setBoosting(true);
      }
    };
    const up = (e) => {
      keysRef.current[e.key.toLowerCase()] = false;
      if (e.key === ' ') {
        boostRef.current = false;
        setBoosting(false);
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    if (arrived) return;
    let tick = 0;
    const loop = setInterval(() => {
      tick++;
      // Keyboard steering
      const k = keysRef.current;
      let dy = 0;
      if (k.arrowup || k.w) dy -= 2.8;
      if (k.arrowdown || k.s) dy += 2.8;
      if (dy !== 0) {
        yRef.current = Math.max(12, Math.min(84, yRef.current + dy));
        setSleighY(yRef.current);
      }

      // Advance journey
      const speed = boostRef.current ? 1.85 : 1.0;
      setProgress((p) => {
        const next = p + speed * 0.52;
        if (next >= 100) {
          setArrived(true);
          soundEngine.playStarPlaced();
          return 100;
        }
        return next;
      });

      // Spawn stars, glowing rings, hidden presents, icy clouds
      if (tick % 16 === 0) {
        const roll = Math.random();
        const type = roll < 0.45 ? 'star' : roll < 0.68 ? 'ring' : roll < 0.85 ? 'gift' : 'cloud';
        setItems((prev) => [
          ...prev,
          { id: Date.now() + Math.random(), type, x: 102, y: 14 + Math.random() * 68, hit: false },
        ]);
      }

      // Move & collide
      setItems((prev) =>
        prev
          .map((item) => {
            const nx = item.x - speed * 2.2;
            const collided =
              !item.hit &&
              nx > 10 &&
              nx < 24 &&
              Math.abs(item.y - yRef.current) < (item.type === 'ring' ? 13 : 10);

            if (collided) {
              if (item.type === 'star') {
                setStars((s) => s + 1);
                soundEngine.playSparkle();
              } else if (item.type === 'ring') {
                setStars((s) => s + 3);
                soundEngine.playChime([523.25, 783.99, 1046.5], 0.04);
              } else if (item.type === 'gift') {
                setPresents((g) => g + 1);
                soundEngine.playGiftOpen();
                showToast?.('🎁 Hidden magical present discovered!');
              } else {
                // Soft playful bump in a frosty cloud
                soundEngine.playSleighBells();
              }
              return { ...item, x: nx, hit: true };
            }
            return { ...item, x: nx };
          })
          .filter((item) => item.x > -8 && !item.hit)
      );
    }, 50);
    return () => clearInterval(loop);
  }, [arrived, showToast]);

  const handlePointerSteer = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const yPct = Math.max(12, Math.min(84, ((e.clientY - rect.top) / rect.height) * 100));
    yRef.current = yPct;
    setSleighY(yPct);
  };

  return (
    <motion.section className="wl-scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <h1 className="wl-title">Santa’s Sleigh Adventure</h1>
      <p className="wl-subtitle">
        Use Arrow/WASD keys, move your mouse, or touch to steer • Hold <strong>Space</strong> to boost!
      </p>

      <div style={{ display: 'flex', gap: '0.8rem', marginBottom: '0.9rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="hud-pill">⭐ Stars: {stars}</span>
        <span className="hud-pill">🎁 Hidden Gifts: {presents}</span>
        <span className="hud-pill">🧭 North Pole: {Math.round(progress)}%</span>
        <button
          type="button"
          className="btn-ghost"
          style={{ padding: '0.36rem 0.9rem', fontSize: '0.78rem' }}
          onClick={() => {
            setArrived(true);
            setProgress(100);
          }}
        >
          Skip Ride →
        </button>
      </div>

      <div
        className="wl-sleigh-arena"
        onPointerMove={(e) => {
          if (e.buttons === 1 || e.pointerType === 'mouse' || e.pointerType === 'touch') {
            handlePointerSteer(e);
          }
        }}
        onClick={handlePointerSteer}
      >
        {/* Distant aurora & mountains */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse at 70% 18%, rgba(52,211,153,0.22), transparent 55%), radial-gradient(ellipse at 30% 15%, rgba(196,181,253,0.22), transparent 52%)',
            pointerEvents: 'none',
          }}
        />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, fontSize: '3.2rem', display: 'flex', justifyContent: 'space-around', opacity: 0.45, pointerEvents: 'none' }}>
          <span>🏔️</span><span>🌲</span><span>🏠</span><span>🏔️</span><span>🌲</span><span>🏡</span>
        </div>

        {/* Sleigh + Reindeer */}
        <div
          style={{
            position: 'absolute',
            left: '14%',
            top: `${sleighY}%`,
            transform: 'translate(-50%, -50%)',
            fontSize: boosting ? '3.4rem' : '3rem',
            filter: boosting ? 'drop-shadow(0 0 26px #ffe38a)' : 'drop-shadow(0 0 14px rgba(255,224,138,0.65))',
            transition: 'font-size 0.15s ease',
            pointerEvents: 'none',
            zIndex: 4,
          }}
        >
          {boosting ? '✨🛷🦌' : '🛷🦌'}
        </div>

        {/* Collectibles */}
        {items.map((item) => (
          <span
            key={item.id}
            style={{
              position: 'absolute',
              left: `${item.x}%`,
              top: `${item.y}%`,
              transform: 'translate(-50%, -50%)',
              fontSize: item.type === 'ring' ? '3.1rem' : '2.1rem',
              filter: item.type === 'cloud' ? 'none' : 'drop-shadow(0 0 12px rgba(255,230,140,0.85))',
              pointerEvents: 'none',
            }}
          >
            {item.type === 'star' ? '⭐' : item.type === 'ring' ? '⭕' : item.type === 'gift' ? '🎁' : '☁️'}
          </span>
        ))}

        {/* Arrival celebration */}
        {arrived && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(6,14,34,0.82)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.5rem',
              textAlign: 'center',
              zIndex: 10,
            }}
          >
            <div style={{ fontSize: '3.6rem', marginBottom: '0.5rem' }}>🏔️✨🎄</div>
            <h2 className="wl-title" style={{ fontSize: '2.1rem' }}>
              WE MADE IT TO THE NORTH POLE! ✨
            </h2>
            <p className="wl-subtitle">
              You collected <strong>{stars}</strong> wishing stars and <strong>{presents}</strong> hidden presents!
            </p>
            <button type="button" className="btn-magic anim-gold-pulse" onClick={onComplete}>
              <Sparkles size={17} />
              <span>Visit the Giant Christmas Tree</span>
              <ArrowRight size={17} />
            </button>
          </div>
        )}
      </div>

      {!arrived && (
        <button
          type="button"
          className="btn-ghost"
          style={{ marginTop: '0.9rem' }}
          onMouseDown={() => { boostRef.current = true; setBoosting(true); }}
          onMouseUp={() => { boostRef.current = false; setBoosting(false); }}
          onMouseLeave={() => { boostRef.current = false; setBoosting(false); }}
          onTouchStart={() => { boostRef.current = true; setBoosting(true); }}
          onTouchEnd={() => { boostRef.current = false; setBoosting(false); }}
        >
          <Zap size={16} color="#ffe38a" /> Hold to Boost Sleigh
        </button>
      )}
    </motion.section>
  );
}
