import React, { useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Sparkles, Save, RotateCcw, Plus, Lightbulb } from 'lucide-react';
import {
  ORNAMENT_COLORS,
  LIGHT_MODES,
  DEFAULT_ORNAMENTS,
} from '../data/christmasData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { TreeScene } from '../components/three/TreeScene';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { FallbackTree } from '../components/Fallbacks';
import { soundEngine } from '../utils/soundEngine';

export function TreePage({ webglSupported, reducedMotion, showToast }) {
  const [savedTree, setSavedTree] = useLocalStorage('wonderland-tree-v1', {
    ornaments: DEFAULT_ORNAMENTS,
    lightMode: 'warm',
    hasStar: true,
  });

  const [ornaments, setOrnaments] = useState(savedTree.ornaments || DEFAULT_ORNAMENTS);
  const [lightMode, setLightMode] = useState(savedTree.lightMode || 'warm');
  const [hasStar, setHasStar] = useState(savedTree.hasStar ?? true);
  const [selectedColor, setSelectedColor] = useState(ORNAMENT_COLORS[0].hex);
  const [bursts, setBursts] = useState([]);

  const triggerBurst = useCallback((pos, color) => {
    const id = `${Date.now()}-${Math.random()}`;
    setBursts((prev) => [...prev.slice(-4), { id, pos, color }]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 950);
  }, []);

  const handlePlaceOrnament = useCallback(
    (pos) => {
      const id = `orn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const clampedY = Math.max(0.85, Math.min(4.45, pos[1]));
      const next = {
        id,
        pos: [pos[0], clampedY, pos[2]],
        color: selectedColor,
        scale: 0.095 + Math.random() * 0.025,
      };
      setOrnaments((prev) => [...prev, next]);
      triggerBurst([pos[0], clampedY, pos[2]], selectedColor);
      soundEngine.playSparkle();
    },
    [selectedColor, triggerBurst]
  );

  const handleAddRandom = useCallback(() => {
    const y = 0.95 + Math.random() * 3.35;
    const t = (y - 0.78) / 3.9;
    const radius = Math.max(0.28, (1 - t * 0.86) * 1.72);
    const angle = Math.random() * Math.PI * 2;
    handlePlaceOrnament([Math.cos(angle) * radius, y, Math.sin(angle) * radius]);
  }, [handlePlaceOrnament]);

  const handleToggleStar = () => {
    setHasStar((prev) => {
      const next = !prev;
      if (next) {
        triggerBurst([0, 4.92, 0], '#ffe38a');
        soundEngine.playStarPlaced();
        showToast('Golden star placed atop the tree! ⭐');
      }
      return next;
    });
  };

  const handleSave = () => {
    setSavedTree({ ornaments, lightMode, hasStar });
    soundEngine.playChime([659.25, 880, 1174.66], 0.05);
    showToast('Your decorated Christmas tree has been saved!');
  };

  const handleReset = () => {
    setOrnaments(DEFAULT_ORNAMENTS);
    setLightMode('warm');
    setHasStar(true);
    setSavedTree({
      ornaments: DEFAULT_ORNAMENTS,
      lightMode: 'warm',
      hasStar: true,
    });
    soundEngine.playSparkle();
    showToast('Tree restored to classic decorations.');
  };

  useEffect(() => {
    // Sync initial state cleanly if storage already had a saved tree
    if (savedTree?.ornaments && ornaments.length === 0) {
      setOrnaments(savedTree.ornaments);
    }
  }, [savedTree, ornaments.length]);

  const selectedColorName =
    ORNAMENT_COLORS.find((c) => c.hex === selectedColor)?.name || 'Custom';

  return (
    <motion.section
      className="tree-page"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45 }}
    >
      <div className="section-header">
        <span className="section-eyebrow">
          <Sparkles size={13} /> Interactive 3D Studio
        </span>
        <h1 className="section-title">Decorate the Christmas Tree</h1>
        <p className="section-subtitle">
          Rotate the tree, click any branch to hang glistening ornaments, string fairy lights, and crown it with a golden star.
        </p>
      </div>

      <div className="tree-workspace">
        <div className="tree-canvas-card glass-panel-gold">
          {webglSupported ? (
            <ErrorBoundary
              fallback={
                <FallbackTree
                  ornaments={ornaments}
                  hasStar={hasStar}
                  lightMode={lightMode}
                  onAddRandom={handleAddRandom}
                />
              }
            >
              <TreeScene
                ornaments={ornaments}
                lightMode={lightMode}
                hasStar={hasStar}
                bursts={bursts}
                onPlaceOrnament={handlePlaceOrnament}
                reducedMotion={reducedMotion}
              />
            </ErrorBoundary>
          ) : (
            <FallbackTree
              ornaments={ornaments}
              hasStar={hasStar}
              lightMode={lightMode}
              onAddRandom={handleAddRandom}
            />
          )}
          <div className="canvas-hint-chip">
            Drag to rotate • Scroll to zoom • Click branches to hang ornaments
          </div>
        </div>

        <aside className="tree-controls-card glass-panel-gold" aria-label="Tree decoration controls">
          <div>
            <div className="control-group-title">
              <span>Ornament Color</span>
              <span style={{ color: '#c8d7ee', fontWeight: 500, textTransform: 'none', letterSpacing: 0 }}>
                {selectedColorName}
              </span>
            </div>
            <div className="swatch-grid">
              {ORNAMENT_COLORS.map((color) => (
                <button
                  key={color.hex}
                  type="button"
                  className={`color-swatch ${selectedColor === color.hex ? 'selected' : ''}`}
                  style={{ background: `radial-gradient(circle at 32% 28%, #fff 0%, ${color.hex} 46%, #111 130%)` }}
                  onClick={() => setSelectedColor(color.hex)}
                  aria-label={`Select ${color.name} ornament`}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="control-group-title">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <Lightbulb size={14} /> Fairy Lights
              </span>
            </div>
            <div className="light-mode-grid">
              {LIGHT_MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  className={`light-mode-btn ${lightMode === mode.id ? 'active' : ''}`}
                  onClick={() => {
                    setLightMode(mode.id);
                    soundEngine.playSparkle();
                  }}
                >
                  <span className="light-dots">
                    {mode.colors.length > 0 ? (
                      mode.colors.slice(0, 3).map((c, idx) => (
                        <span
                          key={idx}
                          className="light-dot"
                          style={{ background: c, boxShadow: `0 0 6px ${c}` }}
                        />
                      ))
                    ) : (
                      <span className="light-dot" style={{ background: '#475569' }} />
                    )}
                  </span>
                  <span>{mode.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="tree-action-stack">
            <button
              type="button"
              className="btn-magic full-row"
              onClick={handleAddRandom}
            >
              <Plus size={18} />
              <span>Add Ornament with Sparkle</span>
            </button>

            <button
              type="button"
              className={`btn-ghost ${hasStar ? 'active' : ''}`}
              onClick={handleToggleStar}
            >
              <Star size={16} fill={hasStar ? '#ffe08a' : 'none'} />
              <span>{hasStar ? 'Star On Top' : 'Place Star'}</span>
            </button>

            <button
              type="button"
              className="btn-ghost"
              onClick={handleReset}
            >
              <RotateCcw size={16} />
              <span>Reset Tree</span>
            </button>

            <button
              type="button"
              className="btn-festive full-row"
              onClick={handleSave}
            >
              <Save size={17} />
              <span>Save Decorated Tree</span>
            </button>
          </div>

          <div className="tree-stats">
            <span>Ornaments: <strong style={{ color: '#ffe08a' }}>{ornaments.length}</strong></span>
            <span>Star: <strong style={{ color: '#ffe08a' }}>{hasStar ? 'Shining' : 'None'}</strong></span>
          </div>
        </aside>
      </div>
    </motion.section>
  );
}
