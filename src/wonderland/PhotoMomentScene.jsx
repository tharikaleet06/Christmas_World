import React from 'react';
import { motion } from 'framer-motion';
import { Camera, Share2, RotateCcw } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

function savePostcard(visitorName, treasureName) {
  const c = document.createElement('canvas');
  c.width = 1080;
  c.height = 680;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 680);
  bg.addColorStop(0, '#0b1938');
  bg.addColorStop(0.6, '#1f2b5c');
  bg.addColorStop(1, '#103c2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 680);

  ctx.strokeStyle = '#f5d996';
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, 1016, 616);

  ctx.fillStyle = 'rgba(255,250,220,0.9)';
  for (let i = 0; i < 80; i++) {
    ctx.beginPath();
    ctx.arc(Math.random() * 1080, Math.random() * 420, Math.random() * 2 + 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('SANTA’S MAGICAL CHRISTMAS WONDERLAND', 540, 145);

  ctx.font = '68px sans-serif';
  ctx.fillText('🎅  🦌  🎄  ⛄  🧝', 540, 275);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 34px Georgia, serif';
  ctx.fillText(`With Christmas magic for ${visitorName || 'You'} ❤️`, 540, 385);

  if (treasureName) {
    ctx.fillStyle = '#f9a8d4';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(`Enchanted Gift Received: ${treasureName}`, 540, 445);
  }

  ctx.fillStyle = '#bae6fd';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('MAY YOUR CHRISTMAS BE FULL OF MAGIC, LOVE AND LITTLE SURPRISES!', 540, 535);

  ctx.fillStyle = '#fde68a';
  ctx.font = '19px sans-serif';
  ctx.fillText('Christmas Wonderland • 2026', 540, 595);

  const a = document.createElement('a');
  a.download = `christmas-wonderland-postcard.png`;
  a.href = c.toDataURL('image/png');
  a.click();
}

export function PhotoMomentScene({ visitorName, treasure, onRestart, showToast }) {
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Christmas Wonderland Postcard',
          text: 'MAY YOUR CHRISTMAS BE FULL OF MAGIC, LOVE AND LITTLE SURPRISES! ❤️',
          url: window.location.href,
        });
      } catch {
        // cancelled
      }
    } else {
      showToast?.('Click Save Postcard PNG to share your memory!');
    }
  };

  return (
    <motion.section className="wl-scene" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
      <div className="wl-postcard-frame">
        <div style={{ fontSize: '3.2rem', marginBottom: '0.8rem', filter: 'drop-shadow(0 0 18px rgba(245,217,150,0.6))' }}>
          🎅 🦌 🎄 ⛄ 🧝
        </div>

        <h1 className="wl-title" style={{ fontSize: 'clamp(1.65rem, 3.8vw, 2.5rem)' }}>
          MAY YOUR CHRISTMAS BE FULL OF MAGIC, LOVE AND LITTLE SURPRISES! ❤️
        </h1>

        <p className="wl-subtitle" style={{ marginTop: '0.75rem' }}>
          THANK YOU FOR VISITING MY CHRISTMAS WONDERLAND!
        </p>

        {treasure && (
          <p style={{ color: '#f9a8d4', fontFamily: 'var(--font-hand)', fontSize: '1.7rem', marginBottom: '1.35rem' }}>
            Enchanted Treasure: {treasure.icon} {treasure.name}
          </p>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            className="btn-magic"
            onClick={() => {
              savePostcard(visitorName, treasure?.name);
              soundEngine.playSparkle();
              showToast?.('Christmas postcard saved as PNG! 📸');
            }}
          >
            <Camera size={17} /> Save Postcard Image
          </button>
          <button type="button" className="btn-ghost" onClick={handleShare}>
            <Share2 size={17} /> Share
          </button>
          <button type="button" className="btn-festive" onClick={onRestart}>
            <RotateCcw size={17} /> Visit Again
          </button>
        </div>
      </div>
    </motion.section>
  );
}
