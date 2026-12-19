import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { WonderlandScene } from '../components/three/WonderlandScene';
import { ErrorBoundary } from '../components/ErrorBoundary';

export function WelcomeStage({ onEnter, webglSupported, reducedMotion }) {
  return (
    <section className="fairy-welcome" aria-label="Welcome to A Christmas Wish">
      {webglSupported && (
        <div className="fairy-welcome-3d">
          <ErrorBoundary fallback={null}>
            <WonderlandScene reducedMotion={reducedMotion} />
          </ErrorBoundary>
        </div>
      )}

      <div
        className="home-vignette"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(5, 11, 27, 0.28) 0%, rgba(5, 11, 27, 0.68) 78%)',
        }}
        aria-hidden="true"
      />

      <motion.div
        className="fairy-welcome-overlay"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            color: '#ffe38a',
            fontFamily: 'var(--font-serif)',
            fontSize: '1.15rem',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            marginBottom: '0.9rem',
          }}
        >
          <Sparkles size={16} />
          <span>A Christmas Wish</span>
          <Sparkles size={16} />
        </div>

        <h1 className="fairy-welcome-heading">
          IT’S THE MOST MAGICAL TIME OF THE YEAR
        </h1>

        <p className="fairy-welcome-sub">
          Somewhere at the North Pole, Santa is waiting to hear your wishes...
        </p>

        <motion.button
          type="button"
          className="btn-magic anim-gold-pulse"
          style={{ padding: '1.08rem 2.3rem', fontSize: '1.02rem', letterSpacing: '0.06em' }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          onClick={onEnter}
        >
          <Sparkles size={18} />
          <span>[ ENTER THE CHRISTMAS MAGIC ]</span>
        </motion.button>
      </motion.div>
    </section>
  );
}
