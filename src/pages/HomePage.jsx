import React from 'react';
import { motion } from 'framer-motion';
import { TreePine, Gift, Mail, Sparkles } from 'lucide-react';
import { WonderlandScene } from '../components/three/WonderlandScene';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { useCountdown } from '../hooks/useCountdown';

export function HomePage({ onNavigate, webglSupported, reducedMotion }) {
  const countdown = useCountdown();

  return (
    <section className="home-hero" aria-label="Christmas Wonderland 3D Scene">
      <div className="home-canvas-wrap">
        {webglSupported ? (
          <ErrorBoundary fallback={null}>
            <WonderlandScene reducedMotion={reducedMotion} />
          </ErrorBoundary>
        ) : null}
      </div>

      <div className="home-vignette" aria-hidden="true" />

      <motion.div
        className="home-overlay-top"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="home-hero-title">Christmas Wonderland</h1>
        <p className="home-hero-sub">
          Drag to gaze across our glowing village beneath the northern lights.
        </p>
      </motion.div>

      <motion.div
        className="home-bottom-dock glass-panel-gold"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.75, delay: 0.25 }}
      >
        <div className="home-cta-group">
          <button
            type="button"
            className="btn-magic"
            onClick={() => onNavigate('tree')}
          >
            <TreePine size={18} />
            <span>Decorate Tree</span>
          </button>
          <button
            type="button"
            className="btn-festive"
            onClick={() => onNavigate('gifts')}
          >
            <Gift size={18} />
            <span>Mystery Gifts</span>
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onNavigate('letter')}
          >
            <Mail size={17} />
            <span>Letter to Santa</span>
          </button>
        </div>

        <div className="home-mini-countdown">
          {countdown.isChristmasDay ? (
            <button
              type="button"
              className="btn-ghost active"
              onClick={() => onNavigate('countdown')}
            >
              <Sparkles size={16} />
              <span>Merry Christmas!</span>
            </button>
          ) : (
            <>
              <div className="mini-time-pill">
                <strong>{String(countdown.days).padStart(2, '0')}</strong>
                <span>Days</span>
              </div>
              <div className="mini-time-pill">
                <strong>{String(countdown.hours).padStart(2, '0')}</strong>
                <span>Hrs</span>
              </div>
              <div className="mini-time-pill">
                <strong>{String(countdown.minutes).padStart(2, '0')}</strong>
                <span>Min</span>
              </div>
              <div className="mini-time-pill">
                <strong>{String(countdown.seconds).padStart(2, '0')}</strong>
                <span>Sec</span>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </section>
  );
}
