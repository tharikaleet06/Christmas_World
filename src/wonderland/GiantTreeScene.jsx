import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Lightbulb, RotateCw, ArrowRight, RotateCcw } from 'lucide-react';
import { TREE_ORNAMENT_CATALOG } from './enchantedGifts';
import { BALL_COLORS } from '../story/storyData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { soundEngine } from '../utils/soundEngine';

export function GiantTreeScene({ onNext, showToast }) {
  // Starts UNDECORATED as specified in Scene 3!
  const [saved, setSaved] = useLocalStorage('wl-giant-tree-v1', []);
  const [items, setItems] = useState(saved || []);
  const [activeType, setActiveType] = useState('ball');
  const [ballColor, setBallColor] = useState(BALL_COLORS[0].hex);
  const [lightsLitCount, setLightsLitCount] = useState(0);
  const [litUp, setLitUp] = useState(false);
  const [fireworks, setFireworks] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const boxRef = useRef(null);

  const bulbPositions = useMemo(() => {
    const out = [];
    const rows = [
      { y: 26, span: 10, c: 4 },
      { y: 39, span: 18, c: 6 },
      { y: 52, span: 25, c: 8 },
      { y: 65, span: 31, c: 9 },
      { y: 76, span: 36, c: 10 },
    ];
    let i = 0;
    rows.forEach((r) => {
      for (let j = 0; j < r.c; j++) {
        const t = r.c === 1 ? 0.5 : j / (r.c - 1);
        out.push({ id: i++, x: 50 - r.span + t * r.span * 2, y: r.y + Math.sin(t * Math.PI) * 3 });
      }
    });
    return out;
  }, []);

  const persist = (list) => {
    setItems(list);
    setSaved(list);
  };

  const placeAt = (clientX, clientY, typeOverride = null) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(18, Math.min(82, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(18, Math.min(79, ((clientY - rect.top) / rect.height) * 100));
    const nextItem = {
      id: `t-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: typeOverride || activeType,
      color: ballColor,
      x,
      y,
      rot: 0,
    };
    persist([...items, nextItem]);
    setSelectedId(nextItem.id);
    soundEngine.playSparkle();
  };

  const handleLightUpChristmas = () => {
    setLitUp(true);
    setLightsLitCount(0);
    soundEngine.playChime([523.25, 659.25, 783.99, 1046.5], 0.08);
    // Light up bulbs one by one
    bulbPositions.forEach((_, idx) => {
      setTimeout(() => setLightsLitCount(idx + 1), idx * 55);
    });
    // Sky fireworks bursts
    const colors = ['#f5c542', '#f9a8d4', '#c4b5fd', '#bae6fd', '#34d399', '#e63946'];
    [0, 500, 1100, 1750].forEach((delay, bIdx) => {
      setTimeout(() => {
        const cx = 18 + ((bIdx * 23) % 66);
        const cy = 14 + (bIdx % 2) * 16;
        const burst = Array.from({ length: 18 }).map((__, pIdx) => {
          const a = (Math.PI * 2 * pIdx) / 18;
          const dist = 50 + Math.random() * 65;
          return {
            id: `${delay}-${pIdx}`,
            left: `${cx}vw`,
            top: `${cy}vh`,
            dx: `${Math.cos(a) * dist}px`,
            dy: `${Math.sin(a) * dist}px`,
            color: colors[(bIdx + pIdx) % colors.length],
          };
        });
        setFireworks((prev) => [...prev, ...burst]);
        if (bIdx === 0) soundEngine.playStarPlaced();
        setTimeout(() => {
          setFireworks((prev) => prev.filter((f) => !f.id.startsWith(`${delay}-`)));
        }, 1200);
      }, delay);
    });
    showToast?.('🎆 Christmas is glowing bright across the village!');
  };

  const glyphFor = (item) => {
    if (item.type === 'ball') {
      return (
        <span
          className="placed-bauble"
          style={{ background: `radial-gradient(circle at 30% 25%, #fff, ${item.color} 45%, #19090d 135%)` }}
        />
      );
    }
    const found = TREE_ORNAMENT_CATALOG.find((o) => o.id === item.type);
    return <span style={{ fontSize: '1.55rem' }}>{found?.glyph || '✨'}</span>;
  };

  return (
    <motion.section className="wl-scene" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <h1 className="wl-title">Decorate the Giant Christmas Tree</h1>
      <p className="wl-subtitle">
        {litUp
          ? 'Oh! Look at it shimmer against the northern sky! 🎆'
          : 'The village tree awaits your touch — drag or click ornaments to bring it to life.'}
      </p>

      <div className="tree-studio-layout">
        <div
          className="tree-stage-spotlight"
          style={{ '--tree-glow': litUp ? 'rgba(245, 217, 150, 0.34)' : 'rgba(56, 189, 248, 0.1)' }}
        >
          <div
            ref={boxRef}
            className="interactive-tree-canvas"
            onClick={(e) => placeAt(e.clientX, e.clientY)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              placeAt(e.clientX, e.clientY, e.dataTransfer.getData('text/plain') || activeType);
            }}
          >
            <svg viewBox="0 0 440 520" style={{ width: '100%', height: '100%' }}>
              <ellipse cx="220" cy="462" rx="170" ry="26" fill="rgba(240,248,255,0.22)" />
              <rect x="190" y="405" width="60" height="60" rx="8" fill="#5b341c" />
              <polygon points="220,175 40,418 400,418" fill="#0d472e" />
              <polygon points="220,122 66,325 374,325" fill="#12593b" />
              <polygon points="220,74 96,238 344,238" fill="#186d48" />
              <polygon points="220,40 132,162 308,162" fill="#1e8256" />
            </svg>

            {/* Star Topper */}
            <motion.div
              animate={litUp ? { scale: [1, 1.25, 1.08], filter: ['drop-shadow(0 0 18px #ffe38a)', 'drop-shadow(0 0 38px #fff5c4)', 'drop-shadow(0 0 18px #ffe38a)'] } : { opacity: 0.45 }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ position: 'absolute', top: '2%', left: '50%', transform: 'translateX(-50%)', fontSize: '3.2rem', pointerEvents: 'none' }}
            >
              ⭐
            </motion.div>

            {/* Fairy lights turning on one by one */}
            {litUp &&
              bulbPositions.slice(0, lightsLitCount).map((b) => {
                const palette = ['#ffe38a', '#f9a8d4', '#7dd3fc', '#fde68a', '#6ee7b7'];
                const c = palette[b.id % palette.length];
                return (
                  <span
                    key={b.id}
                    className="sky-star"
                    style={{ left: `${b.x}%`, top: `${b.y}%`, width: 10, height: 10, background: c, boxShadow: `0 0 14px ${c}`, '--dur': '1.8s', pointerEvents: 'none' }}
                  />
                );
              })}

            {/* User placed decorations (clickable to select/rotate) */}
            {items.map((item) => (
              <span
                key={item.id}
                className="placed-ornament"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedId(item.id);
                }}
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: `translate(-50%, -50%) rotate(${item.rot || 0}deg)`,
                  outline: selectedId === item.id ? '2px dashed #ffe38a' : 'none',
                  borderRadius: '50%',
                }}
              >
                {glyphFor(item)}
              </span>
            ))}
          </div>
        </div>

        <aside className="tree-tray-panel">
          <div className="ornament-palette">
            {TREE_ORNAMENT_CATALOG.map((o) => (
              <button
                key={o.id}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', o.id);
                  setActiveType(o.id);
                }}
                className={`ornament-pick ${activeType === o.id ? 'active' : ''}`}
                onClick={() => setActiveType(o.id)}
              >
                <span style={{ fontSize: '1.3rem' }}>{o.glyph}</span>
                <span>{o.label}</span>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            {BALL_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                className={`color-swatch ${ballColor === c.hex ? 'selected' : ''}`}
                style={{ width: 34, height: 34, borderRadius: '50%', background: c.hex }}
                onClick={() => { setBallColor(c.hex); setActiveType('ball'); }}
                aria-label={c.name}
              />
            ))}
          </div>

          {selectedId && (
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button
                type="button"
                className="btn-ghost"
                style={{ flex: 1, fontSize: '0.78rem', padding: '0.45rem' }}
                onClick={() =>
                  persist(items.map((it) => (it.id === selectedId ? { ...it, rot: (it.rot || 0) + 25 } : it)))
                }
              >
                <RotateCw size={14} /> Rotate
              </button>
              <button
                type="button"
                className="btn-ghost"
                style={{ flex: 1, fontSize: '0.78rem', padding: '0.45rem' }}
                onClick={() => {
                  persist(items.filter((it) => it.id !== selectedId));
                  setSelectedId(null);
                }}
              >
                Remove
              </button>
            </div>
          )}

          <button type="button" className="btn-festive" onClick={handleLightUpChristmas}>
            <Lightbulb size={17} />
            <span>READY TO LIGHT UP CHRISTMAS?</span>
          </button>

          <div style={{ display: 'flex', gap: '0.45rem' }}>
            <button
              type="button"
              className="btn-ghost"
              style={{ flex: 1, fontSize: '0.8rem' }}
              onClick={() => { persist([]); setLitUp(false); setLightsLitCount(0); }}
            >
              <RotateCcw size={14} /> Clear
            </button>
            <button type="button" className="btn-magic" style={{ flex: 1.4, fontSize: '0.84rem' }} onClick={onNext}>
              <Sparkles size={15} /> Build Snowman <ArrowRight size={15} />
            </button>
          </div>
        </aside>
      </div>

      {/* Fireworks */}
      {fireworks.map((f) => (
        <span
          key={f.id}
          className="wl-firework-dot"
          style={{ left: f.left, top: f.top, background: f.color, boxShadow: `0 0 12px ${f.color}`, '--dx': f.dx, '--dy': f.dy }}
        />
      ))}
    </motion.section>
  );
}
