import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Music } from 'lucide-react';
import { SkyEffects } from './SkyEffects';

export function WelcomeScreen({ onEnter, reducedMotion, incomingShare }) {
  const [startMusic, setStartMusic] = useState(true);

  let eyebrow = 'North Pole Experience';
  let title = 'Welcome to Christmas Wonderland';
  let subtitle = 'Step into a world of magic, snow and surprises.';
  let ctaLabel = 'Enter Wonderland';

  if (incomingShare?.type === 'invite') {
    eyebrow = 'Personal Invitation';
    title = `A Holiday Note for ${incomingShare.recipient}`;
    subtitle = `${incomingShare.recipient} invited you into Christmas Wonderland to leave a special letter!`;
    ctaLabel = 'Open & Write Letter';
  } else if (incomingShare?.type === 'reply') {
    eyebrow = 'You’ve Got Christmas Mail';
    title = `A Letter from ${incomingShare.data.from}`;
    subtitle = 'A wax-sealed holiday letter has arrived just for you beneath the starry sky.';
    ctaLabel = 'Open Sealed Letter';
  } else if (incomingShare?.type === 'gift') {
    eyebrow = 'Special Delivery';
    title = incomingShare.data.to
      ? `A Gift for ${incomingShare.data.to}`
      : 'A Special Gift Awaits';
    subtitle = `${incomingShare.data.from || 'Someone special'} wrapped a mystery Christmas gift just for you!`;
    ctaLabel = 'Unwrap Your Gift';
  }

  return (
    <motion.div
      className="welcome-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06, filter: 'blur(8px)' }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-heading"
    >
      <SkyEffects showSleigh={false} reducedMotion={reducedMotion} />

      <motion.div
        className="welcome-card"
        initial={{ opacity: 0, y: 28, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="welcome-ornament">
          <Sparkles size={15} />
          <span>{eyebrow}</span>
          <Sparkles size={15} />
        </div>

        <h1 id="welcome-heading" className="welcome-title">
          {title}
        </h1>

        <p className="welcome-subtitle">{subtitle}</p>

        <div className="welcome-actions">
          <motion.button
            type="button"
            className="btn-magic welcome-enter-btn anim-gold-pulse"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onEnter(startMusic)}
          >
            <Sparkles size={19} />
            <span>{ctaLabel}</span>
          </motion.button>

          <label className="welcome-sound-hint">
            <input
              type="checkbox"
              checked={startMusic}
              onChange={(e) => setStartMusic(e.target.checked)}
            />
            <Music size={14} />
            <span>Play gentle Christmas music box</span>
          </label>
        </div>
      </motion.div>
    </motion.div>
  );
}
