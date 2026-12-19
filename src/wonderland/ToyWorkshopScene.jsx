import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Gift, Sparkles } from 'lucide-react';
import { WRAP_PATTERNS } from './enchantedGifts';
import { soundEngine } from '../utils/soundEngine';

const BOWS = ['🎀', '⭐', '🌸', '🔔'];

export function ToyWorkshopScene({ onNext, showToast }) {
  const [wrap, setWrap] = useState(WRAP_PATTERNS[0]);
  const [bow, setBow] = useState(BOWS[0]);
  const [tag, setTag] = useState('With Starlight');
  const [shelf, setShelf] = useState([]);

  const handlePlaceOnShelf = () => {
    const newGift = {
      id: Date.now(),
      wrap,
      bow,
      tag: tag.trim() || 'Merry Christmas',
    };
    setShelf((prev) => [newGift, ...prev.slice(0, 7)]);
    soundEngine.playGiftOpen();
    showToast?.('🎁 Placed your beautifully wrapped gift on the workshop shelf!');
  };

  return (
    <motion.section className="wl-scene" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <h1 className="wl-title">Elf’s Magical Toy Workshop</h1>
      <p className="wl-subtitle">
        Elves are humming by the fireplace! Wrap a celestial present and place it on the enchanted shelf.
      </p>

      <div className="tree-studio-layout" style={{ width: 'min(96vw, 980px)' }}>
        <div className="glass-panel-gold" style={{ padding: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ fontSize: '1.7rem' }} aria-hidden="true">🧝 🔥 ⚙️ 🧝‍♀️</div>

          {/* Live Wrapped Gift Preview */}
          <motion.div
            key={`${wrap.id}-${bow}`}
            initial={{ scale: 0.9, rotate: -4 }}
            animate={{ scale: 1, rotate: 0 }}
            style={{
              position: 'relative',
              width: 170,
              height: 150,
              borderRadius: 18,
              background: wrap.bg,
              boxShadow: '0 20px 50px rgba(0,0,0,0.48), 0 0 32px rgba(245,217,150,0.28)',
              border: '2px solid rgba(255,255,255,0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: 22, transform: 'translateX(-50%)', background: wrap.ribbon }} />
            <span style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 22, transform: 'translateY(-50%)', background: wrap.ribbon }} />
            <span style={{ position: 'absolute', top: -22, fontSize: '2.8rem' }}>{bow}</span>
            <span style={{ position: 'relative', zIndex: 3, background: '#fff7e6', color: '#5b2b18', padding: '0.28rem 0.7rem', borderRadius: 99, fontFamily: 'var(--font-hand)', fontSize: '1.2rem', fontWeight: 700, border: '1.5px solid #c9972e' }}>
              {tag || 'For You'}
            </span>
          </motion.div>

          <button type="button" className="btn-magic" onClick={handlePlaceOnShelf}>
            <Gift size={17} /> Wrap & Place on Shelf
          </button>
        </div>

        <aside className="tree-tray-panel">
          <div>
            <div className="control-group-title" style={{ marginBottom: 8 }}><span>Wrapping Paper</span></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
              {WRAP_PATTERNS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`btn-ghost ${wrap.id === p.id ? 'active' : ''}`}
                  style={{ fontSize: '0.76rem', padding: '0.5rem' }}
                  onClick={() => setWrap(p)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="control-group-title" style={{ marginBottom: 8 }}><span>Bow / Topper</span></div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {BOWS.map((b) => (
                <button key={b} type="button" className={`stamp-btn ${bow === b ? 'active' : ''}`} onClick={() => setBow(b)}>
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: '#ffe38a', fontWeight: 700, display: 'block', marginBottom: 6 }}>
              Decorative Gift Tag
            </label>
            <input
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              maxLength={24}
              style={{ width: '100%', padding: '0.6rem 0.85rem', borderRadius: 12, background: 'rgba(5,11,27,0.8)', border: '1px solid rgba(255,255,255,0.2)', color: '#fff' }}
            />
          </div>

          <button type="button" className="btn-festive" onClick={onNext}>
            <Sparkles size={16} /> Write Letter to Santa <ArrowRight size={16} />
          </button>
        </aside>
      </div>

      {/* Decorated Workshop Shelf */}
      <div style={{ width: 'min(96vw, 980px)', marginTop: '1.25rem' }}>
        <div style={{ fontSize: '0.8rem', color: '#ffe38a', marginBottom: 6, textAlign: 'center', fontFamily: 'var(--font-serif)' }}>
          Enchanted Workshop Shelf ({shelf.length} gifts wrapped)
        </div>
        <div className="wl-shelf-row">
          {shelf.length === 0 ? (
            <span style={{ color: '#e6d2be', fontSize: '0.88rem', alignSelf: 'center' }}>Your finished wrapped presents will shimmer right here!</span>
          ) : (
            shelf.map((g) => (
              <div key={g.id} style={{ textAlign: 'center' }}>
                <div style={{ width: 52, height: 48, borderRadius: 9, background: g.wrap.bg, margin: '0 auto 4px', position: 'relative', border: '1px solid rgba(255,255,255,0.4)' }}>
                  <span style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 8, transform: 'translateX(-50%)', background: g.wrap.ribbon }} />
                  <span style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', fontSize: '1.15rem' }}>{g.bow}</span>
                </div>
                <div style={{ fontSize: '0.68rem', color: '#fef3c7' }}>{g.tag}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </motion.section>
  );
}
