import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Sparkles, Gift } from 'lucide-react';
import { useCountdown } from '../hooks/useCountdown';

function AnimatedDigit({ value, label }) {
  const display = String(value).padStart(2, '0');
  return (
    <div className="countdown-unit-card glass-panel-gold">
      <div style={{ overflow: 'hidden', minHeight: '1.15em' }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={display}
            className="countdown-digit"
            style={{ display: 'inline-block' }}
            initial={{ y: -22, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 22, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {display}
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="countdown-label">{label}</div>
    </div>
  );
}

export function CountdownPage({ onNavigate }) {
  const { isChristmasDay, days, hours, minutes, seconds, year, progress } = useCountdown();

  return (
    <motion.section
      className="countdown-page"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45 }}
    >
      <div className="section-header">
        <span className="section-eyebrow">
          <Clock size={13} /> Counting Every Twinkle
        </span>
        <h1 className="section-title">
          {isChristmasDay ? 'Merry Christmas!' : `Countdown to Christmas ${year}`}
        </h1>
        <p className="section-subtitle">
          {isChristmasDay
            ? 'The wait is over — may your day sparkle with love, laughter, and unforgettable memories.'
            : 'Every golden second brings us closer to glowing trees, sleigh bells, and Christmas morning.'}
        </p>
      </div>

      {isChristmasDay ? (
        <motion.div
          className="merry-banner glass-panel-gold anim-gold-pulse"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 180, damping: 18 }}
        >
          <Sparkles size={48} color="#ffe08a" style={{ marginBottom: '1rem' }} />
          <p
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.6rem',
              color: '#fff9e6',
              marginBottom: '1.6rem',
            }}
          >
            Wishing you and everyone you love a truly magical, cozy, and joyful Christmas Day!
          </p>
          <button
            type="button"
            className="btn-magic"
            onClick={() => onNavigate('gifts')}
          >
            <Gift size={18} />
            <span>Unwrap Mystery Gifts</span>
          </button>
        </motion.div>
      ) : (
        <>
          <div className="countdown-grid" role="timer" aria-live="polite">
            <AnimatedDigit value={days} label="Days" />
            <AnimatedDigit value={hours} label="Hours" />
            <AnimatedDigit value={minutes} label="Minutes" />
            <AnimatedDigit value={seconds} label="Seconds" />
          </div>

          <div className="countdown-progress-wrap glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#e6effc' }}>
              <span>Holiday Spirit Progress</span>
              <strong style={{ color: '#ffe08a' }}>{progress.toFixed(1)}%</strong>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button type="button" className="btn-magic" onClick={() => onNavigate('tree')}>
              <Sparkles size={17} />
              <span>Decorate the Tree</span>
            </button>
            <button type="button" className="btn-ghost" onClick={() => onNavigate('letter')}>
              Write a Letter to Santa
            </button>
          </div>
        </>
      )}
    </motion.section>
  );
}
