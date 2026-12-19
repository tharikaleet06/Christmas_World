import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const HATS = ['None', '🎩', '🎅', '👑', '🎀'];
const SCARVES = ['#dc2626', '#38bdf8', '#f5c542', '#ec4899', '#10b981'];

export function SnowmanBuilderScene({ onNext }) {
  const [balls, setBalls] = useState(0);
  const [nose, setNose] = useState(false);
  const [eyes, setEyes] = useState(false);
  const [smile, setSmile] = useState(false);
  const [buttons, setButtons] = useState(false);
  const [arms, setArms] = useState(false);
  const [hatIdx, setHatIdx] = useState(1);
  const [scarfColor, setScarfColor] = useState(SCARVES[0]);
  const [dancing, setDancing] = useState(false);

  const complete = balls === 3 && nose && eyes && smile;

  const react = () => {
    setDancing(true);
    soundEngine.playChime([523.25, 659.25, 783.99], 0.05);
    setTimeout(() => setDancing(false), 1600);
  };

  return (
    <motion.section className="wl-scene" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <h1 className="wl-title">Build Your Own Snowman</h1>
      <p className="wl-subtitle">
        {complete ? 'YOU MADE A NEW SNOW-BUDDY! ⛄ Click him to watch him wave and dance!' : 'Roll three snowballs and dress up your whimsical winter friend.'}
      </p>

      <div className="wl-snowman-layout">
        <div className="wl-meadow-stage" onClick={react} role="button" tabIndex={0} aria-label="Snowman playground">
          {balls === 0 && (
            <p style={{ color: '#2b4a78', fontWeight: 600, marginBottom: '2rem', background: 'rgba(255,255,255,0.75)', padding: '0.6rem 1.1rem', borderRadius: 99 }}>
              Click “Roll Snowball” to begin!
            </p>
          )}

          <motion.div
            style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
            animate={dancing ? { y: [0, -16, 0, -10, 0], rotate: [-6, 6, -6, 6, 0] } : { rotate: [0, 1.5, 0, -1.5, 0] }}
            transition={{ duration: dancing ? 1.0 : 4.2, repeat: dancing ? 1 : Infinity }}
          >
            {/* Head */}
            {balls >= 3 && (
              <div style={{ position: 'relative', width: 78, height: 78, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fff, #dbeafe)', boxShadow: '0 6px 18px rgba(0,0,0,0.18)', marginBottom: -12, zIndex: 4 }}>
                {HATS[hatIdx] !== 'None' && (
                  <span style={{ position: 'absolute', top: -32, left: '50%', transform: 'translateX(-50%)', fontSize: '2.4rem' }}>
                    {HATS[hatIdx]}
                  </span>
                )}
                {eyes && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 22 }}>
                    <motion.span animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 3.4, repeat: Infinity }} style={{ width: 9, height: 9, borderRadius: '50%', background: '#1e293b', display: 'inline-block' }} />
                    <motion.span animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 3.4, repeat: Infinity }} style={{ width: 9, height: 9, borderRadius: '50%', background: '#1e293b', display: 'inline-block' }} />
                  </div>
                )}
                {nose && <span style={{ position: 'absolute', top: 32, left: '50%', transform: 'translateX(-25%)', fontSize: '1.15rem' }}>🥕</span>}
                {smile && <div style={{ textAlign: 'center', marginTop: 14, color: '#1e293b', fontWeight: 900, fontSize: '0.9rem' }}>• • •</div>}
                {/* Scarf */}
                <div style={{ position: 'absolute', bottom: -2, left: 8, right: 8, height: 14, borderRadius: 99, background: scarfColor }} />
              </div>
            )}

            {/* Middle */}
            {balls >= 2 && (
              <div style={{ position: 'relative', width: 108, height: 102, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fff, #dbeafe)', boxShadow: '0 8px 20px rgba(0,0,0,0.18)', marginBottom: -18, zIndex: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                {buttons && (
                  <>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#1e293b' }} />
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#1e293b' }} />
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#1e293b' }} />
                  </>
                )}
                {arms && (
                  <>
                    <span style={{ position: 'absolute', left: -34, top: 22, width: 40, height: 5, background: '#6b3e1b', transform: 'rotate(-24deg)', borderRadius: 4 }} />
                    <motion.span
                      animate={dancing ? { rotate: [-20, 28, -20] } : { rotate: [12, 24, 12] }}
                      transition={{ duration: 1.4, repeat: Infinity }}
                      style={{ position: 'absolute', right: -34, top: 22, width: 40, height: 5, background: '#6b3e1b', transformOrigin: 'left center', borderRadius: 4 }}
                    />
                  </>
                )}
              </div>
            )}

            {/* Base */}
            {balls >= 1 && (
              <div style={{ width: 142, height: 128, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #fff, #d6e6fa)', boxShadow: '0 10px 26px rgba(0,0,0,0.22)', zIndex: 2 }} />
            )}
          </motion.div>
        </div>

        <aside className="tree-tray-panel">
          <button
            type="button"
            className="btn-magic"
            onClick={() => {
              if (balls < 3) {
                setBalls((b) => b + 1);
                soundEngine.playSparkle();
              } else {
                react();
              }
            }}
          >
            ⛄ {balls < 3 ? `Roll Snowball (${balls}/3)` : 'Make Snowman Dance!'}
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
            <button type="button" className={`btn-ghost ${nose ? 'active' : ''}`} onClick={() => setNose((v) => !v)}>🥕 Carrot Nose</button>
            <button type="button" className={`btn-ghost ${eyes ? 'active' : ''}`} onClick={() => setEyes((v) => !v)}>👀 Eyes</button>
            <button type="button" className={`btn-ghost ${smile ? 'active' : ''}`} onClick={() => setSmile((v) => !v)}>😊 Smile</button>
            <button type="button" className={`btn-ghost ${buttons ? 'active' : ''}`} onClick={() => setButtons((v) => !v)}>🔘 Buttons</button>
            <button type="button" className={`btn-ghost ${arms ? 'active' : ''}`} onClick={() => setArms((v) => !v)}>🌿 Stick Arms</button>
            <button type="button" className="btn-ghost" onClick={() => setHatIdx((i) => (i + 1) % HATS.length)}>Hat: {HATS[hatIdx]}</button>
          </div>

          <div>
            <div className="control-group-title" style={{ marginBottom: 6 }}><span>Scarf Color</span></div>
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              {SCARVES.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`color-swatch ${scarfColor === c ? 'selected' : ''}`}
                  style={{ width: 34, height: 34, borderRadius: '50%', background: c }}
                  onClick={() => setScarfColor(c)}
                  aria-label="Choose scarf color"
                />
              ))}
            </div>
          </div>

          <button type="button" className="btn-festive" onClick={onNext}>
            <Sparkles size={16} /> Go to Snow Playground <ArrowRight size={16} />
          </button>
        </aside>
      </div>
    </motion.section>
  );
}
