import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { ENCHANTED_GIFTS } from './enchantedGifts';
import { soundEngine } from '../utils/soundEngine';

export function GiftDeliveryScene({ letter, onChooseGift, onNext }) {
  // 0=folding/elf, 1=santa-reads, 2=prep-magic-gift, 3=sky-flight, 4=placed-under-tree, 5=opened-treasure
  const [step, setStep] = useState(0);
  const [treasure, setTreasure] = useState(
    () => ENCHANTED_GIFTS[Math.floor(Math.random() * ENCHANTED_GIFTS.length)]
  );
  const [confetti, setConfetti] = useState([]);

  useEffect(() => {
    onChooseGift?.(treasure);
  }, [treasure, onChooseGift]);

  useEffect(() => {
    const timers = [
      setTimeout(() => { setStep(1); soundEngine.playChime([523, 659, 784], 0.08); }, 2200),
      setTimeout(() => { setStep(2); soundEngine.playSparkle(); }, 5200),
      setTimeout(() => { setStep(3); soundEngine.playSleighBells(); }, 8000),
      setTimeout(() => { setStep(4); soundEngine.playStarPlaced(); }, 11200),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const handleOpen = () => {
    setStep(5);
    soundEngine.playStarPlaced();
    soundEngine.playSleighBells();
    const cols = ['#f5c542', '#f9a8d4', '#c4b5fd', '#bae6fd', '#6ee7b7'];
    setConfetti(
      Array.from({ length: 42 }).map((_, i) => {
        const a = (Math.PI * 2 * i) / 42;
        const d = 110 + Math.random() * 240;
        return {
          id: i,
          dx: `${Math.cos(a) * d}px`,
          dy: `${Math.sin(a) * d}px`,
          color: cols[i % cols.length],
        };
      })
    );
  };

  const visitorName = letter?.name || 'Friend';

  return (
    <motion.section className="wl-scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="story-theater" style={{ width: 'min(96vw, 960px)' }}>
        <div className="hearth-glow" aria-hidden="true" />
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="g0" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div animate={{ y: [0, -24, 0], x: [-20, 20, -20] }} transition={{ duration: 2, repeat: Infinity }} style={{ fontSize: '4.5rem' }}>
                ✉️ 🧝 ✨
              </motion.div>
              <h2 className="wl-title" style={{ fontSize: '2rem', marginTop: '0.8rem' }}>Sending Your Letter…</h2>
              <p className="wl-subtitle">A tiny elf stamps your envelope and flies across the snowy village straight to Santa!</p>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="g1" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <div style={{ fontSize: '4.8rem', marginBottom: '0.6rem' }}>🎅 📜 😊</div>
              <h2 className="wl-title" style={{ fontSize: '2rem' }}>HO HO HO! ANOTHER BEAUTIFUL CHRISTMAS WISH!</h2>
              <div className="santa-dialogue-card" style={{ margin: '1rem auto 0' }}>
                “{visitorName}, thank you for such a heartwarming wish! I have chosen a very special enchanted treasure just for you.”
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="g2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 1.4, repeat: Infinity }} style={{ fontSize: '4.6rem' }}>
                🧝‍♀️ 🎀 🎁 🛷
              </motion.div>
              <h2 className="wl-title" style={{ fontSize: '2rem', marginTop: '0.8rem' }}>Preparing Your Enchanted Gift…</h2>
              <p className="wl-subtitle">Elves wrap your pastel celestial box with golden ribbons and a glowing star seal.</p>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="g3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div animate={{ x: ['-28vw', '28vw'], y: [10, -18, 10] }} transition={{ duration: 3, ease: 'easeInOut' }} style={{ fontSize: '4.6rem' }}>
                ✨🛷🦌
              </motion.div>
              <h2 className="wl-title" style={{ fontSize: '2rem', marginTop: '1rem' }}>Flying Across the Starry Night Sky…</h2>
              <p className="wl-subtitle">Crossing northern lights, glowing rooftops, and magical clouds toward your Christmas tree!</p>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="g4" initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.button
                type="button"
                onClick={handleOpen}
                animate={{ y: [0, -12, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ fontSize: '5.8rem', filter: 'drop-shadow(0 0 34px rgba(245,197,66,0.75))', cursor: 'pointer' }}
              >
                🎁
              </motion.button>
              <h2 className="wl-title" style={{ fontSize: '2.1rem', marginTop: '0.6rem' }}>
                A LITTLE MAGIC, JUST FOR YOU ✨
              </h2>
              <p className="wl-subtitle">For {visitorName} — click the glowing present to untie its golden ribbon!</p>
              <button type="button" className="btn-magic anim-gold-pulse" onClick={handleOpen}>
                <Sparkles size={17} /> Open Enchanted Gift
              </button>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div key="g5" initial={{ scale: 0.82, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <motion.div
                className="wl-treasure-orb"
                style={{ '--t-glow': treasure.glow }}
                animate={{ y: [0, -12, 0], rotate: [0, 4, -4, 0] }}
                transition={{ duration: 3.2, repeat: Infinity }}
              >
                {treasure.icon}
              </motion.div>
              <span className="gift-reveal-badge">Santa’s Enchanted Gift Collection</span>
              <h2 className="wl-title" style={{ fontSize: '2.2rem', marginTop: '0.3rem' }}>
                {treasure.name}
              </h2>
              <p className="wl-subtitle" style={{ marginTop: '0.45rem' }}>{treasure.desc}</p>
              <p style={{ fontFamily: 'var(--font-hand)', fontSize: '1.8rem', color: '#fde68a', marginBottom: '1.25rem' }}>
                “With warmth and starlight for {visitorName}, Merry Christmas! ❤️”
              </p>

              {/* Let visitors peek at another enchanted treasure too */}
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => {
                    const next = ENCHANTED_GIFTS[(ENCHANTED_GIFTS.indexOf(treasure) + 1) % ENCHANTED_GIFTS.length];
                    setTreasure(next);
                    soundEngine.playSparkle();
                  }}
                >
                  ✨ See Another Treasure
                </button>
                <button type="button" className="btn-magic" onClick={onNext}>
                  Share & Mailbox <ArrowRight size={17} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {confetti.map((c) => (
        <span key={c.id} className="wl-firework-dot" style={{ left: '50%', top: '50%', background: c.color, boxShadow: `0 0 12px ${c.color}`, '--dx': c.dx, '--dy': c.dy }} />
      ))}
    </motion.section>
  );
}
