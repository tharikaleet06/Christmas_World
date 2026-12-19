import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Snowflake } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

export function SnowPlaygroundScene({ onNext, snowSettings, onSnowSettingsChange }) {
  const [mode, setMode] = useState('snowball'); // snowball | angel | sledge | catch
  // Snowball fight
  const [santaX, setSantaX] = useState(50);
  const [hits, setHits] = useState(0);
  const [santaMsg, setSantaMsg] = useState('Throw a snowball if you can! 🎅');
  // Snow angels
  const [angels, setAngels] = useState([]);
  // Catch snowflakes
  const [flakes, setFlakes] = useState([]);
  const [caught, setCaught] = useState(0);
  // Sledging
  const [sledX, setSledX] = useState(50);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    if (mode !== 'snowball') return;
    const t = setInterval(() => setSantaX(18 + Math.random() * 64), 1600);
    return () => clearInterval(t);
  }, [mode]);

  useEffect(() => {
    if (mode !== 'catch') return;
    const t = setInterval(() => {
      setFlakes((prev) => [
        ...prev.slice(-10).map((f) => ({ ...f, y: f.y + 8 })).filter((f) => f.y < 100),
        { id: Date.now() + Math.random(), x: 8 + Math.random() * 84, y: 0 },
      ]);
    }, 550);
    return () => clearInterval(t);
  }, [mode]);

  useEffect(() => {
    if (mode !== 'sledge') return;
    const t = setInterval(() => setDistance((d) => d + 12), 200);
    return () => clearInterval(t);
  }, [mode]);

  return (
    <motion.section className="wl-scene" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <h1 className="wl-title">The Snow Playground</h1>
      <p className="wl-subtitle">Four whimsical winter mini-games and live magical snowfall controls.</p>

      <div className="mode-tabs">
        <button type="button" className={`mode-tab-btn ${mode === 'snowball' ? 'active' : ''}`} onClick={() => setMode('snowball')}>⛄ Snowball Fight</button>
        <button type="button" className={`mode-tab-btn ${mode === 'angel' ? 'active' : ''}`} onClick={() => setMode('angel')}>👼 Snow Angels</button>
        <button type="button" className={`mode-tab-btn ${mode === 'sledge' ? 'active' : ''}`} onClick={() => setMode('sledge')}>🛷 Sledging Hill</button>
        <button type="button" className={`mode-tab-btn ${mode === 'catch' ? 'active' : ''}`} onClick={() => setMode('catch')}>❄️ Catch Flakes</button>
      </div>

      <div className="wl-playground-arena">
        {mode === 'snowball' && (
          <div style={{ position: 'relative', height: 290, textAlign: 'center' }}>
            <p style={{ color: '#ffe38a', fontFamily: 'var(--font-hand)', fontSize: '1.75rem' }}>{santaMsg} (Hits: {hits})</p>
            <motion.button
              type="button"
              animate={{ left: `${santaX}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 14 }}
              onClick={() => {
                setHits((h) => h + 1);
                setSantaMsg('HO HO HO! Direct hit! Incoming snowball! ❄️');
                soundEngine.playSparkle();
              }}
              style={{ position: 'absolute', top: '42%', transform: 'translateX(-50%)', fontSize: '4.5rem', cursor: 'crosshair' }}
            >
              🎅
            </motion.button>
          </div>
        )}

        {mode === 'angel' && (
          <div
            style={{ position: 'relative', height: 290, cursor: 'pointer', background: 'rgba(235,245,255,0.2)', borderRadius: 20 }}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setAngels((prev) => [...prev, { id: Date.now(), x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }]);
              soundEngine.playSparkle();
            }}
          >
            <p style={{ textAlign: 'center', color: '#e0f2fe', paddingTop: 10 }}>Click anywhere in the sparkling snow to make a Snow Angel! ({angels.length})</p>
            {angels.map((a) => (
              <motion.span
                key={a.id}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                style={{ position: 'absolute', left: `${a.x}%`, top: `${a.y}%`, transform: 'translate(-50%, -50%)', fontSize: '2.8rem', filter: 'drop-shadow(0 0 12px #bae6fd)' }}
              >
                👼
              </motion.span>
            ))}
          </div>
        )}

        {mode === 'sledge' && (
          <div
            style={{ position: 'relative', height: 290, overflow: 'hidden' }}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setSledX(Math.max(10, Math.min(90, ((e.clientX - r.left) / r.width) * 100)));
            }}
          >
            <p style={{ textAlign: 'center', color: '#ffe38a' }}>Move cursor/finger to carve down the hill • Distance: <strong>{distance}m</strong></p>
            <div style={{ position: 'absolute', bottom: 26, left: `${sledX}%`, transform: 'translateX(-50%)', fontSize: '3.6rem' }}>🛷</div>
            <motion.div animate={{ y: [-30, 320] }} transition={{ duration: 2.2, repeat: Infinity }} style={{ position: 'absolute', left: '22%', fontSize: '2.4rem' }}>🌲</motion.div>
            <motion.div animate={{ y: [-80, 320] }} transition={{ duration: 2.6, repeat: Infinity }} style={{ position: 'absolute', left: '74%', fontSize: '2.4rem' }}>🌲</motion.div>
          </div>
        )}

        {mode === 'catch' && (
          <div style={{ position: 'relative', height: 290, overflow: 'hidden' }}>
            <p style={{ textAlign: 'center', color: '#bae6fd' }}>Click falling snowflakes before they land! Caught: <strong>{caught}</strong></p>
            {flakes.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setCaught((c) => c + 1);
                  setFlakes((prev) => prev.filter((x) => x.id !== f.id));
                  soundEngine.playSparkle();
                }}
                style={{ position: 'absolute', left: `${f.x}%`, top: `${f.y}%`, fontSize: '2rem', cursor: 'pointer' }}
              >
                ❄️
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Live Magical Snowfall Controls */}
      <div className="glass-panel" style={{ width: 'min(96vw, 920px)', marginTop: '1rem', padding: '1rem 1.3rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.85rem', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#bae6fd', fontWeight: 700, fontSize: '0.85rem' }}>
          <Snowflake size={16} /> Magical Snow Controls
        </div>
        <label style={{ fontSize: '0.78rem' }}>
          Intensity: {snowSettings.intensity}
          <select
            value={snowSettings.intensity}
            onChange={(e) => onSnowSettingsChange({ ...snowSettings, intensity: e.target.value })}
            style={{ width: '100%', marginTop: 4, padding: '0.35rem', borderRadius: 8, background: '#07142b', color: '#fff', border: '1px solid rgba(186,230,253,0.35)' }}
          >
            <option value="gentle">Gentle</option>
            <option value="cozy">Cozy</option>
            <option value="blizzard">Flurry</option>
            <option value="off">Calm</option>
          </select>
        </label>
        <label style={{ fontSize: '0.78rem' }}>
          Size: {snowSettings.size.toFixed(1)}x
          <input type="range" min="0.6" max="2.2" step="0.1" value={snowSettings.size} onChange={(e) => onSnowSettingsChange({ ...snowSettings, size: Number(e.target.value) })} style={{ width: '100%' }} />
        </label>
        <label style={{ fontSize: '0.78rem' }}>
          Wind Speed: {snowSettings.wind.toFixed(1)}
          <input type="range" min="-2.5" max="2.5" step="0.2" value={snowSettings.wind} onChange={(e) => onSnowSettingsChange({ ...snowSettings, wind: Number(e.target.value) })} style={{ width: '100%' }} />
        </label>
      </div>

      <button type="button" className="btn-magic" style={{ marginTop: '1.1rem' }} onClick={onNext}>
        Enter Elf’s Toy Workshop <ArrowRight size={17} />
      </button>
    </motion.section>
  );
}
