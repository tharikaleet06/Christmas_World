import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2, Sparkles } from 'lucide-react';
import { VILLAGE_HOUSES, STORY_CHAPTERS } from './storyScript';

export function AdventureAtlas({
  open,
  onClose,
  activeChapterId,
  onJumpChapter,
  decoratedHouses,
  deliveredHouses,
  treeLit,
  snowmanDone,
  cakePresented,
}) {
  const milestones = [
    { id: 'decorate-houses', label: `Decorate Village (${decoratedHouses.length}/${VILLAGE_HOUSES.length})`, done: decoratedHouses.length === VILLAGE_HOUSES.length, icon: '🏠' },
    { id: 'tree', label: 'Light the Giant Tree', done: treeLit, icon: '🎄' },
    { id: 'snowman', label: 'Snowman Playground', done: snowmanDone, icon: '⛄' },
    { id: 'workshop', label: 'Choose Magical Gifts', done: deliveredHouses.length > 0, icon: '🎁' },
    { id: 'village-delivery', label: `Deliver Gifts (${deliveredHouses.length}/${VILLAGE_HOUSES.length})`, done: deliveredHouses.length === VILLAGE_HOUSES.length, icon: '🛷' },
    { id: 'bakery', label: 'Plum Cake Surprise', done: cakePresented, icon: '🎂' },
    { id: 'goodbye', label: 'Grand Celebration', done: activeChapterId === 'goodbye', icon: '🎆' },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{ zIndex: 90 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: -1.5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: 'min(95vw, 780px)',
              maxHeight: '88vh',
              overflowY: 'auto',
              borderRadius: 26,
              padding: 'clamp(1.3rem, 3.2vw, 2.1rem)',
              background: 'linear-gradient(155deg, #fff8e6 0%, #f1dfb7 55%, #e2c58d 100%)',
              border: '3px solid #9e6b27',
              color: '#3b240f',
              boxShadow: '0 28px 80px rgba(0,0,0,0.65), inset 0 0 42px rgba(150,95,30,0.2)',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Christmas Adventure Atlas"
              style={{ position: 'absolute', top: 14, right: 14, color: '#6b3e1b' }}
            >
              <X size={22} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: '0.9rem' }}>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: '0.82rem', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#8f1d2c', fontWeight: 700 }}>
                <Sparkles size={13} style={{ verticalAlign: 'middle' }} /> Enchanted Storybook Map
              </span>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 3.2vw, 2.1rem)', color: '#7d1c27' }}>
                Christmas Adventure Atlas
              </h2>
            </div>

            {/* Illustrated Enchanted Village Map with glowing trails */}
            <div
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '16 / 9',
                borderRadius: 18,
                background: 'radial-gradient(circle at 50% 48%, #dce9fa 0%, #bfd5ee 65%, #9cb8d9 100%)',
                border: '2px solid rgba(110,70,25,0.45)',
                overflow: 'hidden',
                marginBottom: '1.1rem',
              }}
            >
              {/* Winding snowy roads & glowing completed sleigh trail */}
              <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                <path d="M 16 18 Q 36 32 50 48 T 84 18" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="3.2" strokeDasharray="3 2" />
                <path d="M 28 72 Q 44 58 50 48 T 64 74" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="3.2" strokeDasharray="3 2" />
                {/* Animated golden magic trail connecting delivered cottages */}
                {VILLAGE_HOUSES.filter((h) => deliveredHouses.includes(h.id)).map((h) => (
                  <line
                    key={h.id}
                    x1="50"
                    y1="48"
                    x2={h.mapX}
                    y2={h.mapY}
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                    strokeDasharray="2 1.5"
                  />
                ))}
              </svg>

              {/* Giant Tree Square Center */}
              <motion.button
                type="button"
                animate={activeChapterId === 'tree' ? { scale: [1, 1.18, 1] } : {}}
                transition={{ duration: 1.4, repeat: Infinity }}
                onClick={() => { onJumpChapter('tree'); onClose(); }}
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: '48%',
                  transform: 'translate(-50%, -50%)',
                  fontSize: '2.15rem',
                  filter: treeLit ? 'drop-shadow(0 0 12px #f5c542)' : 'grayscale(0.4)',
                }}
                title="Giant Christmas Tree Square"
              >
                🎄
              </motion.button>

              {/* All 6 Village Houses */}
              {VILLAGE_HOUSES.map((h) => {
                const isDec = decoratedHouses.includes(h.id);
                const isDel = deliveredHouses.includes(h.id);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => { onJumpChapter(isDec ? 'village-delivery' : 'decorate-houses'); onClose(); }}
                    style={{
                      position: 'absolute',
                      left: `${h.mapX}%`,
                      top: `${h.mapY}%`,
                      transform: 'translate(-50%, -50%)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      background: isDec ? 'rgba(255, 244, 200, 0.94)' : 'rgba(220, 232, 245, 0.88)',
                      border: `2px solid ${isDel ? '#16a34a' : isDec ? '#d97706' : '#64748b'}`,
                      borderRadius: 12,
                      padding: '0.2rem 0.45rem',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      color: '#2c1b0e',
                      boxShadow: isDel ? '0 0 14px rgba(22,163,74,0.6)' : isDec ? '0 0 12px rgba(245,197,66,0.55)' : 'none',
                    }}
                  >
                    <span style={{ fontSize: '1.05rem' }}>{h.icon} {isDel ? '🎁' : isDec ? '✨' : '🏠'}</span>
                    <span>{h.resident.split(' ')[0]}</span>
                  </button>
                );
              })}

              {/* Snowman Playground */}
              <button
                type="button"
                onClick={() => { onJumpChapter('snowman'); onClose(); }}
                style={{ position: 'absolute', left: '84%', top: '55%', transform: 'translate(-50%, -50%)', background: 'rgba(255,255,255,0.75)', borderRadius: 99, padding: '2px 6px', fontSize: '0.7rem', fontWeight: 700, color: '#1e3a5f', border: '1px solid #93c5fd' }}
                title="Snowman Playground"
              >
                ⛄ Play
              </button>

              {/* Santa's Gift Workshop */}
              <button
                type="button"
                onClick={() => { onJumpChapter('workshop'); onClose(); }}
                style={{ position: 'absolute', left: '15%', top: '52%', transform: 'translate(-50%, -50%)', background: 'rgba(254,243,199,0.9)', borderRadius: 99, padding: '2px 6px', fontSize: '0.7rem', fontWeight: 700, color: '#7c2d12', border: '1px solid #d97706' }}
                title="Santa's Gift Workshop"
              >
                🎁 Workshop
              </button>

              {/* Plum Cake Surprise Room */}
              <button
                type="button"
                onClick={() => { onJumpChapter('bakery'); onClose(); }}
                style={{ position: 'absolute', left: '50%', top: '86%', transform: 'translate(-50%, -50%)', background: cakePresented ? 'rgba(254,243,199,0.95)' : 'rgba(255,255,255,0.8)', borderRadius: 99, padding: '2px 7px', fontSize: '0.7rem', fontWeight: 700, color: '#7f1d1d', border: '1px solid #d97706' }}
                title="Cosy Plum Cake Surprise Room"
              >
                🎂 Plum Cake
              </button>
            </div>

            {/* Quest Milestones */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '0.5rem', marginBottom: '1rem' }}>
              {milestones.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => { onJumpChapter(m.id); onClose(); }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.55rem 0.78rem',
                    borderRadius: 12,
                    background: m.done ? 'rgba(22,163,74,0.16)' : 'rgba(255,255,255,0.65)',
                    border: `1.5px solid ${m.done ? '#16a34a' : 'rgba(130,86,36,0.28)'}`,
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    color: '#3b240f',
                    textAlign: 'left',
                  }}
                >
                  <span>{m.icon}</span>
                  <span style={{ flex: 1 }}>{m.label}</span>
                  {m.done && <CheckCircle2 size={15} color="#16a34a" />}
                </button>
              ))}
            </div>

            {/* Quick Chapter Jump */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', justifyContent: 'center' }}>
              {STORY_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => { onJumpChapter(ch.id); onClose(); }}
                  style={{
                    padding: '0.35rem 0.72rem',
                    borderRadius: 999,
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    background: activeChapterId === ch.id ? '#8f1d2c' : 'rgba(255,255,255,0.6)',
                    color: activeChapterId === ch.id ? '#fff6dc' : '#4b2f15',
                    border: '1px solid rgba(130,86,36,0.32)',
                  }}
                >
                  {ch.icon} {ch.label}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
