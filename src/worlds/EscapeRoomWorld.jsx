import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Unlock, Sparkles, CheckCircle2 } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const CIPHER_TARGET = 'STAR'; // Shifted +3 -> VWDU
const CIPHER_TEXT = 'VWDU';

function shiftText(text, shift) {
  return text
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0) - 65;
      return String.fromCharCode(((code - shift + 26) % 26) + 65);
    })
    .join('');
}

export function EscapeRoomWorld({ onUnlockVault }) {
  const [shift, setShift] = useState(0);
  const [bulbs, setBulbs] = useState([false, false, false, false, false]); // weights 16,8,4,2,1 -> target 25 (Dec 25!)
  const [seqAnswer, setSeqAnswer] = useState('');
  const [awarded, setAwarded] = useState(false);

  const decoded = shiftText(CIPHER_TEXT, shift);
  const lock1Solved = decoded === CIPHER_TARGET;

  const weights = [16, 8, 4, 2, 1];
  const binarySum = bulbs.reduce((acc, on, i) => acc + (on ? weights[i] : 0), 0);
  const lock2Solved = binarySum === 25;

  // Fibonacci star pattern: 1, 1, 2, 3, 5, 8, ? -> 13
  const lock3Solved = seqAnswer.trim() === '13';

  const allSolved = lock1Solved && lock2Solved && lock3Solved;

  const checkCelebrate = (next1, next2, next3) => {
    if (next1 && next2 && next3 && !awarded) {
      setAwarded(true);
      soundEngine.playStarPlaced();
      onUnlockVault?.();
    }
  };

  return (
    <motion.section
      className="world-stage"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
    >
      <div className="section-header">
        <span className="world-eyebrow" style={{ color: '#d8b4fe', borderColor: 'rgba(168,85,247,0.48)', background: 'rgba(109,40,217,0.18)' }}>
          <Lock size={13} /> World 06 • Algorithmic Vault
        </span>
        <h1 className="section-title">Christmas Escape Room</h1>
        <p className="section-subtitle">
          Crack all three cryptographic holiday locks to open Santa’s Golden Star Vault and claim your reward.
        </p>
      </div>

      <div className="escape-grid">
        {/* Lock 1: Caesar Cipher */}
        <div className={`lock-card glass-panel-gold ${lock1Solved ? 'solved' : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontFamily: 'var(--font-scifi)', fontSize: '0.88rem', color: '#d8b4fe' }}>
              LOCK 01 • CAESAR CIPHER
            </strong>
            {lock1Solved ? <Unlock size={18} color="#34d399" /> : <Lock size={18} color="#f5c542" />}
          </div>
          <p style={{ fontSize: '0.86rem', color: '#dbeafe' }}>
            Rotate the shift wheel to decrypt the elf beacon <strong>{CIPHER_TEXT}</strong> into a shining holiday word:
          </p>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.1rem', textAlign: 'center', letterSpacing: '0.28em', color: lock1Solved ? '#34d399' : '#ffe38a' }}>
            {decoded}
          </div>
          <input
            type="range"
            min="0"
            max="25"
            value={shift}
            onChange={(e) => {
              const s = Number(e.target.value);
              setShift(s);
              const next1 = shiftText(CIPHER_TEXT, s) === CIPHER_TARGET;
              if (next1 && !lock1Solved) soundEngine.playChime([523, 659, 784], 0.05);
              checkCelebrate(next1, lock2Solved, lock3Solved);
            }}
            style={{ width: '100%', accentColor: '#a855f7' }}
          />
          <div style={{ fontSize: '0.78rem', color: '#b7c9e2', textAlign: 'center' }}>Shift: -{shift}</div>
        </div>

        {/* Lock 2: Binary Bulbs */}
        <div className={`lock-card glass-panel-gold ${lock2Solved ? 'solved' : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontFamily: 'var(--font-scifi)', fontSize: '0.88rem', color: '#d8b4fe' }}>
              LOCK 02 • BINARY ORNAMENTS
            </strong>
            {lock2Solved ? <Unlock size={18} color="#34d399" /> : <Lock size={18} color="#f5c542" />}
          </div>
          <p style={{ fontSize: '0.86rem', color: '#dbeafe' }}>
            Toggle the 5 tree bulbs so their binary sum equals <strong>Christmas Day (25)</strong>:
          </p>
          <div className="binary-bulb-row">
            {weights.map((w, i) => (
              <button
                key={w}
                type="button"
                className={`binary-bulb ${bulbs[i] ? 'on' : ''}`}
                onClick={() => {
                  const next = bulbs.map((b, idx) => (idx === i ? !b : b));
                  setBulbs(next);
                  const sum = next.reduce((acc, on, idx) => acc + (on ? weights[idx] : 0), 0);
                  soundEngine.playSparkle();
                  checkCelebrate(lock1Solved, sum === 25, lock3Solved);
                }}
              >
                <div style={{ fontSize: '0.68rem', opacity: 0.78 }}>{w}</div>
                <div style={{ fontSize: '1.1rem' }}>{bulbs[i] ? '1' : '0'}</div>
              </button>
            ))}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', textAlign: 'center', fontSize: '1.05rem', color: lock2Solved ? '#34d399' : '#ffe38a' }}>
            Current Sum: {binarySum} / 25
          </div>
        </div>

        {/* Lock 3: Fibonacci Star Sequence */}
        <div className={`lock-card glass-panel-gold ${lock3Solved ? 'solved' : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontFamily: 'var(--font-scifi)', fontSize: '0.88rem', color: '#d8b4fe' }}>
              LOCK 03 • STAR SEQUENCE
            </strong>
            {lock3Solved ? <Unlock size={18} color="#34d399" /> : <Lock size={18} color="#f5c542" />}
          </div>
          <p style={{ fontSize: '0.86rem', color: '#dbeafe' }}>
            Find the next glowing star count in Santa’s constellation sequence:
          </p>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.4rem', textAlign: 'center', color: '#ffe38a' }}>
            1, 1, 2, 3, 5, 8, <span style={{ color: lock3Solved ? '#34d399' : '#c084fc' }}>?</span>
          </div>
          <input
            type="text"
            placeholder="Enter next number..."
            value={seqAnswer}
            onChange={(e) => {
              const val = e.target.value;
              setSeqAnswer(val);
              const next3 = val.trim() === '13';
              if (next3 && !lock3Solved) soundEngine.playChime([587, 784, 987], 0.05);
              checkCelebrate(lock1Solved, lock2Solved, next3);
            }}
            style={{
              padding: '0.72rem 0.95rem',
              borderRadius: 12,
              background: 'rgba(4,10,24,0.85)',
              border: '1px solid rgba(168,85,247,0.45)',
              color: '#fff',
              textAlign: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: '1.05rem',
            }}
          />
        </div>
      </div>

      {allSolved && (
        <motion.div
          className="glass-panel-gold anim-gold-pulse"
          initial={{ opacity: 0, scale: 0.9, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          style={{ marginTop: '1.8rem', padding: '2rem', textAlign: 'center' }}
        >
          <CheckCircle2 size={46} color="#34d399" style={{ marginBottom: '0.75rem' }} />
          <h2 className="section-title" style={{ fontSize: '1.9rem' }}>
            Golden Star Vault Unlocked!
          </h2>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.35rem', color: '#fff8e6' }}>
            <Sparkles size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Masterful cryptography, Voyager! You unlocked the Vault Cracker badge and earned a Golden Star.
          </p>
        </motion.div>
      )}
    </motion.section>
  );
}
