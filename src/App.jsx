import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Sparkles, Volume2, VolumeX, Play, Pause, Flame, Map,
  RotateCcw, X, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { EnchantedWorldCanvas } from './movie/EnchantedWorldCanvas';
import {
  STORY_CHAPTERS,
  VILLAGE_HOUSES,
  HOUSE_DECORATIONS,
  MOVIE_ORNAMENTS,
  FINALE_WISHES,
} from './movie/storyScript';
import { AdventureAtlas } from './movie/AdventureAtlas';
import { PlumCakeBakeryScene } from './movie/PlumCakeBakeryScene';
import { ENCHANTED_GIFTS } from './wonderland/enchantedGifts';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useWebGLSupport } from './hooks/useWebGLSupport';
import { useReducedMotion } from './hooks/useReducedMotion';
import { soundEngine } from './utils/soundEngine';

const INITIAL_GIFTS = () => Object.fromEntries(VILLAGE_HOUSES.map((h) => [h.id, h.defaultGift]));
const INITIAL_SNOWMAN = {
  balls: 0, nose: false, face: false, hat: false, scarf: false, arms: false, scarfColor: '#dc2626',
};

export default function App() {
  const [replayKey, setReplayKey] = useState(0);
  const [chapterIdx, setChapterIdx] = useState(0);
  const chapter = STORY_CHAPTERS[chapterIdx] || STORY_CHAPTERS[0];

  // Living transformation state
  const [atlasOpen, setAtlasOpen] = useState(false);
  const [activeHouseIdx, setActiveHouseIdx] = useState(0);
  const [houseDecorMap, setHouseDecorMap] = useState({});
  const decoratedHouses = VILLAGE_HOUSES
    .filter((h) => (houseDecorMap[h.id]?.length || 0) > 0)
    .map((h) => h.id);

  const [deliveredHouses, setDeliveredHouses] = useState([]);
  const [deliveryPhase, setDeliveryPhase] = useState('takeoff'); // 'takeoff' | 'approach' | 'opening'
  const [assignedGifts, setAssignedGifts] = useState(INITIAL_GIFTS);

  // Giant tree state
  const [ornaments, setOrnaments] = useState([]);
  const [selectedOrn, setSelectedOrn] = useState(MOVIE_ORNAMENTS[0]);
  const [topStarPlaced, setTopStarPlaced] = useState(false);
  const [treeLit, setTreeLit] = useState(false);

  // Snow playground state
  const [snowmanConfig, setSnowmanConfig] = useState(INITIAL_SNOWMAN);
  const [showAngel, setShowAngel] = useState(false);
  const [sledNonce, setSledNonce] = useState(0);
  const [snowballNonce, setSnowballNonce] = useState(0);
  const [stormBoost, setStormBoost] = useState(false);

  const [happyBounce, setHappyBounce] = useState(false);
  const [cakePresented, setCakePresented] = useState(false);
  const [bakeryOpen, setBakeryOpen] = useState(false);
  const [wishIdx, setWishIdx] = useState(0);
  const [fireworks, setFireworks] = useState([]);

  // Audio controls
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [fireplaceOn, setFireplaceOn] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const webglSupported = useWebGLSupport();
  const reducedMotion = useReducedMotion();

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3400);
  }, []);

  const ensureAudio = () => {
    if (!isPlaying) {
      soundEngine.setVolume(0.45);
      soundEngine.play();
      setIsPlaying(true);
    }
  };

  const triggerFireworks = () => {
    const cols = ['#fde68a', '#f9a8d4', '#c4b5fd', '#bae6fd', '#34d399', '#e63946'];
    [0, 480, 1020, 1600].forEach((delay, b) => {
      setTimeout(() => {
        const cx = 18 + ((b * 21) % 64);
        const cy = 12 + (b % 2) * 14;
        const burst = Array.from({ length: 18 }).map((__, p) => {
          const a = (Math.PI * 2 * p) / 18;
          const d = 55 + Math.random() * 75;
          return {
            id: `${delay}-${p}`,
            left: `${cx}vw`,
            top: `${cy}vh`,
            dx: `${Math.cos(a) * d}px`,
            dy: `${Math.sin(a) * d}px`,
            color: cols[(b + p) % cols.length],
          };
        });
        setFireworks((prev) => [...prev, ...burst]);
        setTimeout(() => setFireworks((prev) => prev.filter((f) => !f.id.startsWith(`${delay}-`))), 1180);
      }, delay);
    });
  };

  useEffect(() => {
    if (chapter.id !== 'goodbye') return;
    triggerFireworks();
    const id = setInterval(triggerFireworks, 4800);
    const wishTimer = setInterval(() => setWishIdx((i) => (i + 1) % FINALE_WISHES.length), 6800);
    return () => {
      clearInterval(id);
      clearInterval(wishTimer);
    };
  }, [chapter.id]);

  const goChapter = (idOrIdx) => {
    ensureAudio();
    const idx = typeof idOrIdx === 'number'
      ? idOrIdx
      : STORY_CHAPTERS.findIndex((c) => c.id === idOrIdx);
    const safe = Math.max(0, Math.min(STORY_CHAPTERS.length - 1, idx));
    const nextId = STORY_CHAPTERS[safe].id;
    setChapterIdx(safe);
    setBakeryOpen(nextId === 'bakery');
    if (nextId === 'village-delivery') {
      setActiveHouseIdx(0);
      setDeliveryPhase('takeoff');
      soundEngine.playSleighBells();
    }
    if (nextId === 'forgotten') {
      soundEngine.playSleighBells();
    }
  };

  const handleReplayStory = () => {
    ensureAudio();
    setChapterIdx(0);
    setAtlasOpen(false);
    setBakeryOpen(false);
    setActiveHouseIdx(0);
    setHouseDecorMap({});
    setDeliveredHouses([]);
    setDeliveryPhase('takeoff');
    setAssignedGifts(INITIAL_GIFTS());
    setOrnaments([]);
    setSelectedOrn(MOVIE_ORNAMENTS[0]);
    setTopStarPlaced(false);
    setTreeLit(false);
    setSnowmanConfig(INITIAL_SNOWMAN);
    setShowAngel(false);
    setStormBoost(false);
    setHappyBounce(false);
    setCakePresented(false);
    setWishIdx(0);
    setFireworks([]);
    setReplayKey((k) => k + 1);
    soundEngine.playSleighBells();
    showToast('❄️ Starting your Christmas adventure from the very beginning!');
  };

  const activeHouse = VILLAGE_HOUSES[activeHouseIdx] || VILLAGE_HOUSES[0];
  const activeHouseDecorList = houseDecorMap[activeHouse.id] || [];
  const overlayOpen = bakeryOpen || atlasOpen;

  const handleToggleHouseDecor = (house, decorId) => {
    ensureAudio();
    const decorObj = HOUSE_DECORATIONS.find((d) => d.id === decorId);
    const current = houseDecorMap[house.id] || [];
    const exists = current.includes(decorId);
    setHouseDecorMap((prev) => ({
      ...prev,
      [house.id]: exists
        ? current.filter((id) => id !== decorId)
        : [...current, decorId],
    }));
    if (!exists) {
      setHappyBounce(true);
      soundEngine.playChime([523.25, 659.25, 783.99, 1046.5], 0.055);
      showToast(`${decorObj?.icon || '✨'} Added ${decorObj?.label || decorId} to ${house.name}!`);
      setTimeout(() => setHappyBounce(false), 750);
    } else {
      soundEngine.playSparkle();
      showToast(`Removed ${decorObj?.label || decorId} from ${house.name}`);
    }
  };

  const handleDecorateAllOnHouse = (house) => {
    ensureAudio();
    const allIds = HOUSE_DECORATIONS.map((d) => d.id);
    setHouseDecorMap((prev) => ({ ...prev, [house.id]: allIds }));
    setHappyBounce(true);
    soundEngine.playChime([523.25, 659.25, 783.99, 1046.5], 0.06);
    triggerFireworks();
    showToast(`✨ ${house.name} glows with all ${HOUSE_DECORATIONS.length} Christmas decorations!`);
    setTimeout(() => setHappyBounce(false), 950);
  };

  const handleAddNextDecorOnHouse = (house) => {
    const current = houseDecorMap[house.id] || [];
    const nextDecor = HOUSE_DECORATIONS.find((d) => !current.includes(d.id));
    if (nextDecor) handleToggleHouseDecor(house, nextDecor.id);
    else {
      soundEngine.playSparkle();
      showToast(`✨ ${house.name} already shines with all ${HOUSE_DECORATIONS.length} decorations!`);
    }
  };

  const handleDeliverHouse = (house) => {
    ensureAudio();
    const giftObj = ENCHANTED_GIFTS.find((g) => g.id === assignedGifts[house.id]) || ENCHANTED_GIFTS[0];
    setDeliveredHouses((prev) => (prev.includes(house.id) ? prev : [...prev, house.id]));
    setDeliveryPhase('opening');
    soundEngine.playStarPlaced();
    soundEngine.playSleighBells();
    triggerFireworks();
    showToast(`${house.icon} ${house.resident} opened ${giftObj.icon} ${giftObj.name}!`);
  };

  const houseGiftColors = Object.fromEntries(
    Object.entries(assignedGifts).map(([hId, gId]) => [
      hId,
      ENCHANTED_GIFTS.find((g) => g.id === gId)?.color || '#fde68a',
    ])
  );

  const activeGiftObj = ENCHANTED_GIFTS.find((g) => g.id === assignedGifts[activeHouse.id]) || ENCHANTED_GIFTS[0];

  let speechText = '';
  switch (chapter.id) {
    case 'forgotten':
      speechText =
        'HO HO HO! This quiet village has forgotten Christmas… Look up — my sleigh has arrived! Will you be our Christmas Hero and bring the magic back?';
      break;
    case 'decorate-houses':
      speechText = activeHouseDecorList.length > 0
        ? `${activeHouse.name} shines with ${activeHouseDecorList.length}/${HOUSE_DECORATIONS.length} decorations! Click any treasure on the left or visit the next cottage.`
        : `Let’s restore ${activeHouse.name} (${activeHouse.resident})! Pick decorations on the left, or press Decorate All.`;
      break;
    case 'tree':
      speechText = treeLit
        ? 'HO HO HO! WE DID IT! The whole village square glows under the Northern Lights and fireworks!'
        : 'Hang ornaments on the giant tree, place the shining top star, then light it up to wake the entire square!';
      break;
    case 'snowman':
      speechText = snowmanConfig.balls >= 3 && snowmanConfig.nose
        ? 'Look at our cheerful snow-buddy dancing! Try snow angels, throwing snowballs, or sliding down the snowy hill!'
        : 'Welcome to the snowy playground! Roll snowballs and dress up our snowman on the left.';
      break;
    case 'workshop':
      speechText = 'My elves are wrapping presents! Choose a special magical gift on the left for every single cottage resident.';
      break;
    case 'village-delivery':
      if (deliveryPhase === 'takeoff') {
        speechText = 'All aboard the sleigh! The reindeer are soaring over the village — ready to deliver presents to every house?';
      } else if (deliveredHouses.includes(activeHouse.id)) {
        speechText = `${activeHouse.reaction} (${deliveredHouses.length}/${VILLAGE_HOUSES.length} delivered)`;
      } else {
        speechText = `Stop ${activeHouseIdx + 1}/${VILLAGE_HOUSES.length}: ${activeHouse.resident} at ${activeHouse.name}! Deliver their ${activeGiftObj.name}.`;
      }
      break;
    case 'bakery':
      speechText = 'Welcome inside my warm Christmas room! I prepared a freshly frosted plum cake to thank you for restoring Christmas!';
      break;
    case 'goodbye':
    default:
      speechText = 'HO HO HO! Every cottage glows, every friend is smiling, and the stars shine brighter than ever. Merry Christmas! ❤️';
      break;
  }

  return (
    <div className="movie-root">
      <div className="movie-canvas-wrap">
        {webglSupported ? (
          <ErrorBoundary fallback={null}>
            <EnchantedWorldCanvas
              key={replayKey}
              chapterId={chapter.id}
              activeHouseIdx={activeHouseIdx}
              deliveryPhase={deliveryPhase}
              houseDecorMap={houseDecorMap}
              deliveredHouses={deliveredHouses}
              houseGiftColors={houseGiftColors}
              ornaments={ornaments}
              treeLit={treeLit}
              topStarPlaced={topStarPlaced}
              snowmanConfig={snowmanConfig}
              showAngel={showAngel}
              sledNonce={sledNonce}
              snowballNonce={snowballNonce}
              stormBoost={stormBoost}
              happyBounce={happyBounce}
              reducedMotion={reducedMotion}
              onPlaceOrnament={(pos) => {
                setOrnaments((prev) => [...prev, { id: `o-${Date.now()}-${Math.random()}`, pos, color: selectedOrn.color, shape: selectedOrn.shape }]);
                soundEngine.playSparkle();
              }}
              onHouseClick={(h) => {
                const idx = VILLAGE_HOUSES.findIndex((x) => x.id === h.id);
                if (idx >= 0) setActiveHouseIdx(idx);
                if (chapter.id === 'decorate-houses') handleAddNextDecorOnHouse(h);
                if (chapter.id === 'village-delivery') handleDeliverHouse(h);
              }}
              onCharacterClick={(who) => {
                ensureAudio();
                if (who === 'santa') {
                  setHappyBounce(true);
                  soundEngine.playChime([523, 659, 784], 0.06);
                  showToast('🎅 HO HO HO! Thank you for bringing Christmas back!');
                  setTimeout(() => setHappyBounce(false), 1000);
                } else {
                  soundEngine.playSparkle();
                  showToast('⛄ Your snowman blinks and waves merrily!');
                }
              }}
              onLampSpark={(m) => { soundEngine.playSparkle(); showToast(m); }}
            />
          </ErrorBoundary>
        ) : (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4rem' }}>🎅 🎄 🏠 ❄️</div>
        )}
      </div>

      {/* Minimal Top HUD: Atlas + Chapter Arrows + Audio */}
      <div className="movie-hud-top">
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="movie-chapter-pill" onClick={() => setAtlasOpen(true)} style={{ cursor: 'pointer' }}>
            <Map size={15} />
            <span>Adventure Atlas</span>
          </button>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <button
              type="button"
              className="wl-icon-orb"
              onClick={() => goChapter(chapterIdx - 1)}
              disabled={chapterIdx <= 0}
              aria-label="Previous chapter"
              style={{ opacity: chapterIdx <= 0 ? 0.45 : 1 }}
            >
              <ChevronLeft size={16} />
            </button>
            <span className="movie-chapter-pill" style={{ fontSize: '0.82rem' }}>
              <span>{chapter.icon}</span>
              <span>{chapter.label}</span>
            </span>
            <button
              type="button"
              className="wl-icon-orb"
              onClick={() => goChapter(chapterIdx + 1)}
              disabled={chapterIdx >= STORY_CHAPTERS.length - 1}
              aria-label="Next chapter"
              style={{ opacity: chapterIdx >= STORY_CHAPTERS.length - 1 ? 0.45 : 1 }}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem' }}>
          <button type="button" className="wl-icon-orb" onClick={() => setFireplaceOn((p) => { const n = !p; soundEngine.toggleFireplace(n); return n; })} aria-label="Toggle fireplace sound" style={{ background: fireplaceOn ? 'rgba(185,28,44,0.85)' : undefined }}><Flame size={16} /></button>
          <button type="button" className="wl-icon-orb" onClick={() => setIsPlaying(soundEngine.toggle())} aria-label="Play or pause music">{isPlaying ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: 2 }} />}</button>
          <button type="button" className="wl-icon-orb" onClick={() => setIsMuted((m) => { const n = !m; soundEngine.setMuted(n); return n; })} aria-label="Mute">{isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}</button>
        </div>
      </div>

      {/* Grand Merry Christmas Finale Banner (floats high so entire restored village shines below!) */}
      <AnimatePresence>
        {!overlayOpen && chapter.id === 'goodbye' && (
          <motion.div
            initial={{ opacity: 0, y: -18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              top: 68,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 42,
              width: 'min(92vw, 680px)',
              textAlign: 'center',
              padding: '0.9rem 1.4rem',
              borderRadius: 24,
              background: 'radial-gradient(circle, rgba(16, 28, 62, 0.72), rgba(7, 14, 34, 0.56))',
              border: '1.5px solid rgba(253, 230, 138, 0.62)',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 0 42px rgba(245,197,66,0.28)',
              pointerEvents: 'auto',
            }}
          >
            <h1
              className="wl-title"
              style={{
                fontSize: 'clamp(1.9rem, 4.4vw, 3.1rem)',
                letterSpacing: '0.06em',
                color: '#ffe8a8',
                textShadow: '0 0 28px rgba(245,197,66,0.85)',
                marginBottom: '0.35rem',
              }}
            >
              MERRY CHRISTMAS!
            </h1>
            <p
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(0.95rem, 1.9vw, 1.18rem)',
                color: '#fff7e6',
                lineHeight: 1.42,
                margin: 0,
              }}
            >
              {FINALE_WISHES[wishIdx]}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 10 }}>
              {FINALE_WISHES.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Christmas wish ${i + 1}`}
                  onClick={() => setWishIdx(i)}
                  style={{
                    width: i === wishIdx ? 20 : 8,
                    height: 8,
                    borderRadius: 99,
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    background: i === wishIdx ? '#fde68a' : 'rgba(255,255,255,0.32)',
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slim Side Rails (keeps the center 3D house, tree & snowman unobstructed!) */}
      {!overlayOpen && chapter.id === 'decorate-houses' && (
        <>
          <aside className="movie-side-rail" aria-label="House Decorations">
            <div className="movie-side-title">Decor ({activeHouseDecorList.length}/{HOUSE_DECORATIONS.length})</div>
            {HOUSE_DECORATIONS.map((d) => {
              const applied = activeHouseDecorList.includes(d.id);
              return (
                <button
                  key={d.id}
                  type="button"
                  className={`movie-side-chip ${applied ? 'active' : ''}`}
                  onClick={() => handleToggleHouseDecor(activeHouse, d.id)}
                >
                  <span>{d.icon}</span>
                  <span style={{ flex: 1 }}>{d.label}</span>
                  {applied && <span>✓</span>}
                </button>
              );
            })}
            <button
              type="button"
              className="movie-side-chip"
              onClick={() => handleDecorateAllOnHouse(activeHouse)}
              style={{ borderColor: 'rgba(245,197,66,0.65)', color: '#ffe38a' }}
            >
              <span>✨</span>
              <span>Decorate All</span>
            </button>
          </aside>

          <aside className="movie-side-rail right" aria-label="Village Cottages">
            <div className="movie-side-title">Village ({decoratedHouses.length}/{VILLAGE_HOUSES.length})</div>
            {VILLAGE_HOUSES.map((h, i) => {
              const count = houseDecorMap[h.id]?.length || 0;
              return (
                <button
                  key={h.id}
                  type="button"
                  className={`movie-side-chip ${i === activeHouseIdx ? 'active' : ''}`}
                  onClick={() => setActiveHouseIdx(i)}
                >
                  <span>{h.icon}</span>
                  <span style={{ flex: 1 }}>{h.name.split(' ')[0]}</span>
                  <span style={{ fontSize: '0.68rem', opacity: 0.85 }}>{count}/{HOUSE_DECORATIONS.length}</span>
                </button>
              );
            })}
          </aside>
        </>
      )}

      {!overlayOpen && chapter.id === 'tree' && (
        <aside className="movie-side-rail" aria-label="Tree Ornaments">
          <div className="movie-side-title">Tree Ornaments</div>
          {MOVIE_ORNAMENTS.map((o) => (
            <button
              key={o.id}
              type="button"
              className={`movie-side-chip ${selectedOrn.id === o.id ? 'active' : ''}`}
              onClick={() => setSelectedOrn(o)}
            >
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: o.color, display: 'inline-block', flexShrink: 0 }} />
              <span>{o.label}</span>
            </button>
          ))}
          <button
            type="button"
            className={`movie-side-chip ${topStarPlaced ? 'active' : ''}`}
            onClick={() => {
              setTopStarPlaced(true);
              soundEngine.playStarPlaced();
              showToast('⭐ The shining star crowns the giant Christmas tree!');
            }}
            style={{ borderColor: 'rgba(245,197,66,0.7)' }}
          >
            <span>⭐</span>
            <span>{topStarPlaced ? 'Star Placed ✓' : 'Place Top Star'}</span>
          </button>
        </aside>
      )}

      {!overlayOpen && chapter.id === 'snowman' && (
        <aside className="movie-side-rail" aria-label="Snow Playground">
          <div className="movie-side-title">Snow Fun</div>
          <button type="button" className="movie-side-chip active" onClick={() => { setSnowmanConfig((s) => ({ ...s, balls: Math.min(3, s.balls + 1) })); soundEngine.playSparkle(); }}>⛄ Roll Ball ({snowmanConfig.balls}/3)</button>
          <button type="button" className={`movie-side-chip ${snowmanConfig.nose ? 'active' : ''}`} onClick={() => setSnowmanConfig((s) => ({ ...s, nose: !s.nose }))}>🥕 Carrot Nose</button>
          <button type="button" className={`movie-side-chip ${snowmanConfig.face ? 'active' : ''}`} onClick={() => setSnowmanConfig((s) => ({ ...s, face: !s.face }))}>👀 Coal Eyes</button>
          <button type="button" className={`movie-side-chip ${snowmanConfig.hat ? 'active' : ''}`} onClick={() => setSnowmanConfig((s) => ({ ...s, hat: !s.hat }))}>🎩 Top Hat</button>
          <button type="button" className={`movie-side-chip ${snowmanConfig.scarf ? 'active' : ''}`} onClick={() => setSnowmanConfig((s) => ({ ...s, scarf: !s.scarf }))}>🧣 Red Scarf</button>
          <button type="button" className={`movie-side-chip ${snowmanConfig.arms ? 'active' : ''}`} onClick={() => setSnowmanConfig((s) => ({ ...s, arms: !s.arms }))}>🌿 Twig Arms</button>
          <button type="button" className={`movie-side-chip ${showAngel ? 'active' : ''}`} onClick={() => { setShowAngel((a) => !a); soundEngine.playSparkle(); showToast('👼 You made a shimmering snow angel!'); }}>👼 Snow Angel</button>
          <button type="button" className="movie-side-chip" onClick={() => { setSnowballNonce((n) => n + 1); soundEngine.playChime([587, 740], 0.04); showToast('⚪ Woosh! Snowball launched!'); }}>⚪ Throw Snowball</button>
          <button type="button" className="movie-side-chip" onClick={() => { setSledNonce((n) => n + 1); soundEngine.playSleighBells(); showToast('🛷 Wheee! Sliding down the snowy hill!'); }}>🛷 Slide Down Hill</button>
          <button type="button" className={`movie-side-chip ${stormBoost ? 'active' : ''}`} onClick={() => setStormBoost((b) => !b)}>❄️ Snowstorm</button>
        </aside>
      )}

      {!overlayOpen && chapter.id === 'workshop' && (
        <aside className="movie-side-rail" style={{ width: 210 }} aria-label="Gift Assignments">
          <div className="movie-side-title">Magical Presents</div>
          {VILLAGE_HOUSES.map((h) => (
            <label key={h.id} style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: '0.72rem', color: '#ffe38a' }}>
              <span>{h.icon} {h.resident}</span>
              <select
                value={assignedGifts[h.id]}
                onChange={(e) => setAssignedGifts((prev) => ({ ...prev, [h.id]: e.target.value }))}
                style={{ width: '100%', borderRadius: 8, padding: '0.3rem 0.45rem', background: '#0b1938', color: '#fff', border: '1px solid rgba(245,197,66,0.35)', fontSize: '0.72rem' }}
              >
                {ENCHANTED_GIFTS.map((g) => (
                  <option key={g.id} value={g.id}>{g.icon} {g.name}</option>
                ))}
              </select>
            </label>
          ))}
        </aside>
      )}

      {!overlayOpen && chapter.id === 'village-delivery' && (
        <aside className="movie-side-rail right" aria-label="Delivery Stops">
          <div className="movie-side-title">Stops ({deliveredHouses.length}/{VILLAGE_HOUSES.length})</div>
          <button
            type="button"
            className={`movie-side-chip ${deliveryPhase === 'takeoff' ? 'active' : ''}`}
            onClick={() => { setDeliveryPhase('takeoff'); soundEngine.playSleighBells(); }}
          >
            <span>🛫</span>
            <span>Aerial View</span>
          </button>
          {VILLAGE_HOUSES.map((h, i) => (
            <button
              key={h.id}
              type="button"
              className={`movie-side-chip ${deliveryPhase !== 'takeoff' && i === activeHouseIdx ? 'active' : ''}`}
              onClick={() => {
                setActiveHouseIdx(i);
                setDeliveryPhase(deliveredHouses.includes(h.id) ? 'opening' : 'approach');
                soundEngine.playSleighBells();
              }}
            >
              <span>{h.icon}</span>
              <span style={{ flex: 1 }}>{h.resident.split(' ')[0]}</span>
              <span>{deliveredHouses.includes(h.id) ? '🎁' : '•'}</span>
            </button>
          ))}
        </aside>
      )}

      {/* Enchanted Christmas Adventure Atlas Modal */}
      <AdventureAtlas
        open={atlasOpen}
        onClose={() => setAtlasOpen(false)}
        activeChapterId={chapter.id}
        onJumpChapter={goChapter}
        decoratedHouses={decoratedHouses}
        deliveredHouses={deliveredHouses}
        treeLit={treeLit}
        snowmanDone={snowmanConfig.balls >= 3 && snowmanConfig.nose}
        cakePresented={cakePresented}
      />

      {/* Santa's Cosy Plum Cake Surprise Room Overlay (Grand Presentation — NO baking procedure!) */}
      <AnimatePresence>
        {bakeryOpen && (
          <motion.div className="movie-float-sheet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div style={{ position: 'relative', width: 'min(95vw, 720px)' }}>
              <button type="button" className="wl-icon-orb" style={{ position: 'absolute', top: 10, right: 10, zIndex: 5 }} onClick={() => setBakeryOpen(false)} aria-label="Close Christmas room"><X size={18} /></button>
              <PlumCakeBakeryScene
                onComplete={() => setCakePresented(true)}
                onDone={() => {
                  setBakeryOpen(false);
                  goChapter('goodbye');
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slim Bottom Caption Strip */}
      {!overlayOpen && (
        <div className="movie-dialogue-dock">
          <motion.div key={`${chapter.id}-${activeHouseIdx}-${deliveryPhase}-${activeHouseDecorList.length}-${deliveredHouses.length}-${treeLit}`} className="movie-speech-bubble" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <button type="button" className="movie-santa-avatar" onClick={() => { setHappyBounce(true); soundEngine.playChime([523, 659, 784], 0.06); setTimeout(() => setHappyBounce(false), 900); }} aria-label="Santa">
              🎅
            </button>
            <p className="movie-speech-text">{speechText}</p>
          </motion.div>

          <div className="movie-choice-row">
            {chapter.id === 'forgotten' && (
              <button type="button" className="btn-magic anim-gold-pulse" onClick={() => { setHappyBounce(true); soundEngine.playSleighBells(); setTimeout(() => { setHappyBounce(false); goChapter('decorate-houses'); }, 500); }}>
                Bring Christmas Back! ✨
              </button>
            )}

            {chapter.id === 'decorate-houses' && (
              <>
                <button type="button" className="btn-festive" onClick={() => handleDecorateAllOnHouse(activeHouse)}>
                  {activeHouseDecorList.length === HOUSE_DECORATIONS.length ? 'Sparkle All Again ✨' : `Decorate All (${HOUSE_DECORATIONS.length}/${HOUSE_DECORATIONS.length}) ✨`}
                </button>
                <button type="button" className="btn-magic" onClick={() => {
                  if (activeHouseIdx < VILLAGE_HOUSES.length - 1) setActiveHouseIdx((i) => i + 1);
                  else goChapter('tree');
                }}>
                  {activeHouseIdx < VILLAGE_HOUSES.length - 1 ? 'Next House →' : 'Visit Giant Tree 🎄'}
                </button>
              </>
            )}

            {chapter.id === 'tree' && (
              <>
                <button type="button" className="btn-festive" onClick={() => { setTopStarPlaced(true); setTreeLit(true); soundEngine.playStarPlaced(); triggerFireworks(); }}>
                  {treeLit ? 'Sparkle Fireworks! 🎆' : 'Light Up the Tree! ✨'}
                </button>
                <button type="button" className="btn-magic" onClick={() => goChapter('snowman')}>Snow Playground ⛄</button>
              </>
            )}

            {chapter.id === 'snowman' && (
              <button type="button" className="btn-magic" onClick={() => goChapter('workshop')}>Enter Gift Workshop 🎁</button>
            )}

            {chapter.id === 'workshop' && (
              <button type="button" className="btn-magic anim-gold-pulse" onClick={() => goChapter('village-delivery')}>
                Board Sleigh & Take Off! 🛷
              </button>
            )}

            {chapter.id === 'village-delivery' && (
              <>
                {deliveryPhase === 'takeoff' ? (
                  <button type="button" className="btn-magic anim-gold-pulse" onClick={() => { setDeliveryPhase('approach'); soundEngine.playSleighBells(); }}>
                    Visit First Cottage →
                  </button>
                ) : (
                  <>
                    {!deliveredHouses.includes(activeHouse.id) && (
                      <button type="button" className="btn-festive anim-gold-pulse" onClick={() => handleDeliverHouse(activeHouse)}>
                        Deliver {activeGiftObj.icon} {activeGiftObj.name}
                      </button>
                    )}
                    <button type="button" className="btn-magic" onClick={() => {
                      if (activeHouseIdx < VILLAGE_HOUSES.length - 1) {
                        const nextIdx = activeHouseIdx + 1;
                        setActiveHouseIdx(nextIdx);
                        setDeliveryPhase(deliveredHouses.includes(VILLAGE_HOUSES[nextIdx].id) ? 'opening' : 'approach');
                        soundEngine.playSleighBells();
                      } else {
                        goChapter('bakery');
                      }
                    }}>
                      {activeHouseIdx < VILLAGE_HOUSES.length - 1 ? 'Next Cottage →' : 'Santa’s Plum Cake Surprise 🎂'}
                    </button>
                  </>
                )}
              </>
            )}

            {chapter.id === 'bakery' && (
              <>
                <button type="button" className="btn-magic" onClick={() => setBakeryOpen(true)}>See Plum Cake Surprise 🎂</button>
                <button type="button" className="btn-ghost" onClick={() => goChapter('goodbye')}>Grand Finale 🎆</button>
              </>
            )}

            {chapter.id === 'goodbye' && (
              <button type="button" className="btn-magic anim-gold-pulse" onClick={handleReplayStory}>
                <RotateCcw size={16} /> Replay Story
              </button>
            )}
          </div>
        </div>
      )}

      {fireworks.map((f) => (
        <span key={f.id} className="wl-firework-dot" style={{ left: f.left, top: f.top, background: f.color, boxShadow: `0 0 12px ${f.color}`, '--dx': f.dx, '--dy': f.dy }} />
      ))}

      <AnimatePresence>
        {toast && (
          <motion.div className="toast-banner" initial={{ opacity: 0, y: -14, x: '-50%' }} animate={{ opacity: 1, y: 0, x: '-50%' }} exit={{ opacity: 0, y: -14, x: '-50%' }} role="status">
            <Sparkles size={15} />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
