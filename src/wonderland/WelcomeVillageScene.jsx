import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { WonderlandScene } from '../components/three/WonderlandScene';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { soundEngine } from '../utils/soundEngine';

export function WelcomeVillageScene({ onStart, webglSupported, reducedMotion, showToast, ownerName }) {
  const [takingOff, setTakingOff] = useState(false);
  const [santaLaughing, setSantaLaughing] = useState(false);
  const [reindeerDancing, setReindeerDancing] = useState(false);

  const handleSantaClick = () => {
    setSantaLaughing(true);
    soundEngine.playChime([523.25, 659.25, 783.99], 0.06);
    showToast?.('🎅 HO HO HO! That tickles my nose!');
    setTimeout(() => setSantaLaughing(false), 1200);
  };

  const handleReindeerClick = () => {
    setReindeerDancing(true);
    soundEngine.playSleighBells();
    showToast?.('🦌 Jingle-jangle! The reindeer are dancing in the snow!');
    setTimeout(() => setReindeerDancing(false), 1400);
  };

  const handleAdventure = () => {
    setTakingOff(true);
    soundEngine.playSleighBells();
    setTimeout(() => onStart(), reducedMotion ? 120 : 1050);
  };

  return (
    <section className="fairy-welcome" aria-label="Santa's Magical Welcome">
      {webglSupported && (
        <div className="fairy-welcome-3d">
          <ErrorBoundary fallback={null}>
            <WonderlandScene reducedMotion={reducedMotion} />
          </ErrorBoundary>
        </div>
      )}

      <div
        className="home-vignette"
        style={{ background: 'radial-gradient(circle at 50% 42%, rgba(7,17,39,0.22), rgba(5,10,24,0.72) 80%)' }}
        aria-hidden="true"
      />

      <motion.div
        className="fairy-welcome-overlay"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: takingOff ? 0 : 1, y: takingOff ? -40 : 0 }}
        transition={{ duration: 0.7 }}
      >
        {/* Adorable Interactive Characters outside the cottage */}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: '1.8rem', marginBottom: '0.85rem' }}>
          <motion.button
            type="button"
            onClick={handleReindeerClick}
            animate={reindeerDancing ? { y: [0, -18, 0, -12, 0], rotate: [-8, 8, -8, 8, 0] } : { y: [0, -5, 0] }}
            transition={{ duration: reindeerDancing ? 0.9 : 3.2, repeat: reindeerDancing ? 1 : Infinity }}
            style={{ fontSize: '3.2rem', cursor: 'pointer', filter: 'drop-shadow(0 0 12px rgba(255,224,138,0.5))' }}
            title="Click the reindeer!"
            aria-label="Playful reindeer"
          >
            🦌
          </motion.button>

          <motion.button
            type="button"
            onClick={handleSantaClick}
            animate={santaLaughing ? { scale: [1, 1.18, 1.06, 1.18, 1], rotate: [-5, 5, -5, 5, 0] } : { y: [0, -7, 0] }}
            transition={{ duration: santaLaughing ? 0.85 : 2.8, repeat: santaLaughing ? 1 : Infinity }}
            style={{ fontSize: '4.6rem', cursor: 'pointer', filter: 'drop-shadow(0 0 24px rgba(255,217,112,0.7))' }}
            title="Boop Santa's nose!"
            aria-label="Santa waving at you"
          >
            🎅
          </motion.button>

          <motion.span
            animate={{ y: [0, -9, 0], rotate: [0, 8, 0, -8, 0] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            style={{ fontSize: '2.7rem' }}
            aria-hidden="true"
          >
            🧝
          </motion.span>
        </div>

        <div
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.35rem',
            color: '#ffe7a8',
            letterSpacing: '0.1em',
            marginBottom: '0.35rem',
          }}
        >
          {ownerName ? `You've entered ${ownerName}'s Wonderland! • ` : ''}HO HO HO! 🎅
        </div>

        <h1 className="fairy-welcome-heading">
          Welcome to My Christmas Wonderland!
        </h1>

        <p className="fairy-welcome-sub">
          {ownerName
            ? 'Explore the magical village and leave them a little Christmas magic!'
            : 'Ready for a little Christmas magic?'}
        </p>

        <motion.button
          type="button"
          className="btn-magic anim-gold-pulse"
          style={{ padding: '1.05rem 2.25rem', fontSize: '1rem' }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.96 }}
          onClick={handleAdventure}
          disabled={takingOff}
        >
          <Sparkles size={18} />
          <span>{takingOff ? 'Taking off into the snowy sky… 🛷' : "LET'S GO ON AN ADVENTURE ✨"}</span>
        </motion.button>
      </motion.div>

      {/* Takeoff sleigh streak */}
      {takingOff && (
        <motion.div
          initial={{ x: '-20vw', y: '25vh', scale: 0.8, opacity: 0 }}
          animate={{ x: '115vw', y: '-35vh', scale: 1.4, opacity: 1 }}
          transition={{ duration: 1.0, ease: 'easeIn' }}
          style={{ position: 'fixed', zIndex: 120, fontSize: '4.5rem', pointerEvents: 'none' }}
        >
          🛷✨🦌
        </motion.div>
      )}
    </section>
  );
}
