import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Snowflake, Sparkles } from 'lucide-react';
import { SnowGlobeScene } from '../components/three/SnowGlobeScene';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { FallbackGlobe } from '../components/Fallbacks';
import { soundEngine } from '../utils/soundEngine';

export function SnowGlobePage({ webglSupported, reducedMotion, showToast }) {
  const [stormKey, setStormKey] = useState(0);

  const handleShake = useCallback(() => {
    setStormKey((prev) => prev + 1);
    soundEngine.playSleighBells();
    showToast('A swirling winter snowstorm fills the globe! ❄️');
  }, [showToast]);

  return (
    <motion.section
      className="globe-page"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45 }}
    >
      <div className="section-header">
        <span className="section-eyebrow">
          <Snowflake size={13} /> Miniature Winter World
        </span>
        <h1 className="section-title">Christmas Snow Globe</h1>
        <p className="section-subtitle">
          Drag to spin the glass globe around our cozy snowbound village, or click it to awaken a shimmering snowstorm inside.
        </p>
      </div>

      <div className="globe-stage-card glass-panel-gold">
        {webglSupported ? (
          <ErrorBoundary
            fallback={<FallbackGlobe stormKey={stormKey} onShake={handleShake} />}
          >
            <SnowGlobeScene
              stormKey={stormKey}
              onShake={handleShake}
              reducedMotion={reducedMotion}
            />
          </ErrorBoundary>
        ) : (
          <FallbackGlobe stormKey={stormKey} onShake={handleShake} />
        )}
        <div className="canvas-hint-chip">
          Drag to rotate • Scroll to zoom • Click the globe to shake
        </div>
      </div>

      <div className="globe-controls-bar">
        <motion.button
          type="button"
          className="btn-magic"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          onClick={handleShake}
        >
          <Sparkles size={18} />
          <span>Shake Snow Globe</span>
        </motion.button>
      </div>
    </motion.section>
  );
}
