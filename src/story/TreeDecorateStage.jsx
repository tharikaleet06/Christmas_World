import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Star, Lightbulb, RotateCcw, Eye, ArrowRight } from 'lucide-react';
import {
  ORNAMENT_TYPES,
  BALL_COLORS,
  TREE_THEMES,
  INITIAL_TREE_DECORATIONS,
} from './storyData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { soundEngine } from '../utils/soundEngine';

function renderOrnamentGlyph(orn) {
  if (orn.type === 'ball') {
    return (
      <span
        className="placed-bauble"
        style={{
          background: `radial-gradient(circle at 32% 28%, #fff 0%, ${orn.color} 44%, #1a0b0b 130%)`,
        }}
      />
    );
  }
  const map = {
    star: '⭐',
    ribbon: '🎀',
    candy: '🍬',
    snowflake: '❄️',
    bell: '🔔',
    gift: '🎁',
    angel: '👼',
  };
  return <span style={{ fontSize: '1.55rem', lineHeight: 1 }}>{map[orn.type] || '✨'}</span>;
}

export function TreeDecorateStage({ onNext, showToast }) {
  const [saved, setSaved] = useLocalStorage('christmas-wish-tree-v1', {
    ornaments: INITIAL_TREE_DECORATIONS,
    themeId: 'classic',
    lightsOn: true,
    hasStar: true,
  });

  const [ornaments, setOrnaments] = useState(saved.ornaments || INITIAL_TREE_DECORATIONS);
  const [themeId, setThemeId] = useState(saved.themeId || 'classic');
  const [lightsOn, setLightsOn] = useState(saved.lightsOn ?? true);
  const [hasStar, setHasStar] = useState(saved.hasStar ?? true);
  const [selectedType, setSelectedType] = useState('ball');
  const [ballColor, setBallColor] = useState(BALL_COLORS[0].hex);
  const [showcaseMode, setShowcaseMode] = useState(false);
  const [sparkles, setSparkles] = useState([]);
  const treeBoxRef = useRef(null);

  const theme = TREE_THEMES.find((t) => t.id === themeId) || TREE_THEMES[0];

  const persist = (next) => {
    setSaved({
      ornaments: next.ornaments ?? ornaments,
      themeId: next.themeId ?? themeId,
      lightsOn: next.lightsOn ?? lightsOn,
      hasStar: next.hasStar ?? hasStar,
    });
  };

  const fairyLights = useMemo(() => {
    const pts = [];
    const rows = [
      { y: 26, span: 11, count: 4 },
      { y: 38, span: 18, count: 6 },
      { y: 50, span: 25, count: 8 },
      { y: 63, span: 31, count: 9 },
      { y: 74, span: 36, count: 10 },
    ];
    let idx = 0;
    rows.forEach((row) => {
      for (let i = 0; i < row.count; i++) {
        const t = row.count === 1 ? 0.5 : i / (row.count - 1);
        pts.push({
          id: idx++,
          x: 50 - row.span + t * row.span * 2,
          y: row.y + Math.sin(t * Math.PI) * 3.5,
          delay: `${(idx * 0.27) % 2.4}s`,
        });
      }
    });
    return pts;
  }, []);

  const spawnSparkles = (xPct, yPct) => {
    const batch = Date.now();
    const dots = Array.from({ length: 12 }).map((_, i) => {
      const a = (Math.PI * 2 * i) / 12;
      const dist = 28 + Math.random() * 44;
      return {
        id: `${batch}-${i}`,
        x: xPct,
        y: yPct,
        dx: `${Math.cos(a) * dist}px`,
        dy: `${Math.sin(a) * dist}px`,
      };
    });
    setSparkles((prev) => [...prev, ...dots]);
    setTimeout(() => {
      setSparkles((prev) => prev.filter((s) => !s.id.startsWith(`${batch}-`)));
    }, 880);
  };

  const placeAtPoint = (clientX, clientY, typeOverride = null) => {
    const rect = treeBoxRef.current?.getBoundingClientRect();
    if (!rect) return;
    const xPct = Math.max(18, Math.min(82, ((clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(18, Math.min(78, ((clientY - rect.top) / rect.height) * 100));

    // Only place inside triangle silhouette
    const maxSpan = ((yPct - 10) / 72) * 40;
    if (Math.abs(xPct - 50) > maxSpan + 8) {
      spawnSparkles(xPct, yPct);
      soundEngine.playSparkle();
      return;
    }

    const type = typeOverride || selectedType;
    const nextOrn = {
      id: `orn-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type,
      x: xPct,
      y: yPct,
      color: ballColor,
      scale: 0.94 + Math.random() * 0.22,
    };
    const nextList = [...ornaments, nextOrn];
    setOrnaments(nextList);
    persist({ ornaments: nextList });
    spawnSparkles(xPct, yPct);
    soundEngine.playSparkle();
  };

  const handleTreeClick = (e) => {
    if (showcaseMode) {
      const rect = treeBoxRef.current?.getBoundingClientRect();
      if (rect) {
        spawnSparkles(((e.clientX - rect.left) / rect.width) * 100, ((e.clientY - rect.top) / rect.height) * 100);
      }
      soundEngine.playSparkle();
      return;
    }
    placeAtPoint(e.clientX, e.clientY);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedType = e.dataTransfer.getData('text/plain') || selectedType;
    placeAtPoint(e.clientX, e.clientY, droppedType);
  };

  const removeOrnament = (e, id) => {
    e.stopPropagation();
    const nextList = ornaments.filter((o) => o.id !== id);
    setOrnaments(nextList);
    persist({ ornaments: nextList });
  };

  return (
    <motion.section
      className="fairy-stage"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="fairy-heading">
        {showcaseMode ? 'My Christmas Tree' : 'Decorate Your Christmas Tree'}
      </h1>
      <p className="fairy-subheading">
        {showcaseMode
          ? 'Look what you created! Your Christmas magic is glowing!'
          : 'Drag ornaments onto the tree, or click anywhere on the branches to hang them.'}
      </p>

      <div className="tree-studio-layout" style={{ gridTemplateColumns: showcaseMode ? '1fr' : undefined }}>
        {/* Centerpiece Interactive Tree */}
        <div
          className="tree-stage-spotlight"
          style={{ '--tree-glow': theme.ambient }}
        >
          <div
            ref={treeBoxRef}
            className="interactive-tree-canvas"
            onClick={handleTreeClick}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            role="application"
            aria-label="Interactive Christmas tree decoration area"
          >
            {/* Layered Evergreen Tree SVG */}
            <svg viewBox="0 0 440 520" style={{ width: '100%', height: '100%', filter: 'drop-shadow(0 24px 40px rgba(0,0,0,0.6))' }}>
              {/* Cozy rug / snow base */}
              <ellipse cx="220" cy="462" rx="165" ry="26" fill="rgba(240,247,255,0.22)" />
              {/* Trunk */}
              <rect x="190" y="405" width="60" height="62" rx="8" fill="#5b341c" />
              {/* 4 lush tiers */}
              <polygon points="220,175 42,418 398,418" fill={theme.treeColors[0]} />
              <polygon points="220,122 68,325 372,325" fill={theme.treeColors[1]} />
              <polygon points="220,76 96,238 344,238" fill={theme.treeColors[2]} />
              <polygon points="220,42 132,162 308,162" fill={theme.treeColors[3]} />

              {/* Golden garland garlands */}
              <path d="M138 168 Q220 205 302 168" fill="none" stroke="rgba(245,197,66,0.55)" strokeWidth="3.5" strokeDasharray="6 6" />
              <path d="M98 258 Q220 308 342 258" fill="none" stroke="rgba(245,197,66,0.55)" strokeWidth="3.5" strokeDasharray="6 6" />
              <path d="M62 362 Q220 418 378 362" fill="none" stroke="rgba(245,197,66,0.55)" strokeWidth="3.5" strokeDasharray="6 6" />

              {/* Gifts nestled beneath the tree */}
              <rect x="108" y="418" width="52" height="44" rx="5" fill="#c82333" />
              <rect x="130" y="418" width="8" height="44" fill="#f5c542" />
              <rect x="278" y="414" width="58" height="48" rx="5" fill="#145a3d" />
              <rect x="303" y="414" width="8" height="48" fill="#ffe08a" />
            </svg>

            {/* Glowing Star Topper */}
            {hasStar && (
              <motion.button
                type="button"
                aria-label="Toggle star on top"
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playStarPlaced();
                  spawnSparkles(50, 9);
                }}
                animate={{ scale: [1, 1.09, 1], filter: ['drop-shadow(0 0 12px #f5c542)', 'drop-shadow(0 0 28px #ffe79e)', 'drop-shadow(0 0 12px #f5c542)'] }}
                transition={{ duration: 2.8, repeat: Infinity }}
                style={{
                  position: 'absolute',
                  top: '2.5%',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontSize: '3.2rem',
                  lineHeight: 1,
                  zIndex: 6,
                }}
              >
                ⭐
              </motion.button>
            )}

            {/* Twinkling Fairy Lights */}
            {lightsOn &&
              fairyLights.map((l) => (
                <span
                  key={l.id}
                  className="sky-star"
                  style={{
                    left: `${l.x}%`,
                    top: `${l.y}%`,
                    width: 10,
                    height: 10,
                    background: theme.lights[l.id % theme.lights.length],
                    boxShadow: `0 0 12px ${theme.lights[l.id % theme.lights.length]}`,
                    '--delay': l.delay,
                    '--dur': '2.1s',
                    zIndex: 3,
                    pointerEvents: 'none',
                  }}
                />
              ))}

            {/* Placed Ornaments */}
            {ornaments.map((orn) => (
              <motion.span
                key={orn.id}
                className="placed-ornament"
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: orn.scale || 1, rotate: 0 }}
                style={{ left: `${orn.x}%`, top: `${orn.y}%` }}
                onClick={(e) => removeOrnament(e, orn.id)}
                title="Click ornament to remove"
              >
                {renderOrnamentGlyph(orn)}
              </motion.span>
            ))}

            {/* Sparkle bursts */}
            {sparkles.map((s) => (
              <span
                key={s.id}
                className="tree-sparkle-dot"
                style={{ left: `${s.x}%`, top: `${s.y}%`, '--dx': s.dx, '--dy': s.dy }}
              />
            ))}
          </div>

          <AnimatePresence>
            {showcaseMode && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '1rem' }}
              >
                <button type="button" className="btn-ghost" onClick={() => setShowcaseMode(false)}>
                  Keep Decorating
                </button>
                <button type="button" className="btn-magic anim-gold-pulse" onClick={onNext}>
                  <span>[ MAKE A WISH TO SANTA ]</span>
                  <ArrowRight size={17} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Cozy Ornament Tray */}
        {!showcaseMode && (
          <aside className="tree-tray-panel" aria-label="Ornament palette">
            <div>
              <div className="control-group-title" style={{ marginBottom: 8 }}>
                <span>Ornaments (Drag or Click)</span>
                <span style={{ color: '#cfe0f5', fontWeight: 500, textTransform: 'none' }}>{ornaments.length} placed</span>
              </div>
              <div className="ornament-palette">
                {ORNAMENT_TYPES.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', type.id);
                      setSelectedType(type.id);
                    }}
                    className={`ornament-pick ${selectedType === type.id ? 'active' : ''}`}
                    onClick={() => setSelectedType(type.id)}
                  >
                    <span style={{ fontSize: '1.35rem' }}>{type.symbol}</span>
                    <span>{type.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="control-group-title" style={{ marginBottom: 8 }}>
                <span>Bauble Color</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {BALL_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    className={`color-swatch ${ballColor === c.hex ? 'selected' : ''}`}
                    style={{ width: 38, height: 38, borderRadius: '50%', background: c.hex }}
                    onClick={() => {
                      setBallColor(c.hex);
                      setSelectedType('ball');
                    }}
                    aria-label={c.name}
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="control-group-title" style={{ marginBottom: 8 }}>
                <span>Decoration Theme</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
                {TREE_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`btn-ghost ${themeId === t.id ? 'active' : ''}`}
                    style={{ fontSize: '0.78rem', padding: '0.5rem' }}
                    onClick={() => {
                      setThemeId(t.id);
                      persist({ themeId: t.id });
                      soundEngine.playSparkle();
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <button
                type="button"
                className={`btn-ghost ${lightsOn ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', padding: '0.58rem' }}
                onClick={() => {
                  const next = !lightsOn;
                  setLightsOn(next);
                  persist({ lightsOn: next });
                  soundEngine.playSparkle();
                }}
              >
                <Lightbulb size={15} /> {lightsOn ? 'Lights On' : 'Lights Off'}
              </button>

              <button
                type="button"
                className={`btn-ghost ${hasStar ? 'active' : ''}`}
                style={{ fontSize: '0.82rem', padding: '0.58rem' }}
                onClick={() => {
                  const next = !hasStar;
                  setHasStar(next);
                  persist({ hasStar: next });
                  if (next) soundEngine.playStarPlaced();
                }}
              >
                <Star size={15} fill={hasStar ? '#ffe08a' : 'none'} /> {hasStar ? 'Star On' : 'Add Star'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn-ghost"
                style={{ flex: 1, fontSize: '0.82rem' }}
                onClick={() => {
                  setOrnaments(INITIAL_TREE_DECORATIONS);
                  persist({ ornaments: INITIAL_TREE_DECORATIONS });
                  showToast?.('Tree refreshed with classic magic ✨');
                }}
              >
                <RotateCcw size={15} /> Reset
              </button>
              <button
                type="button"
                className="btn-festive"
                style={{ flex: 1, fontSize: '0.82rem' }}
                onClick={() => {
                  setShowcaseMode(true);
                  soundEngine.playStarPlaced();
                  spawnSparkles(50, 42);
                }}
              >
                <Eye size={15} /> My Tree
              </button>
            </div>

            <button
              type="button"
              className="btn-magic anim-gold-pulse"
              onClick={() => {
                persist({});
                onNext();
              }}
            >
              <Sparkles size={17} />
              <span>[ MAKE A WISH TO SANTA ]</span>
            </button>
          </aside>
        )}
      </div>
    </motion.section>
  );
}
