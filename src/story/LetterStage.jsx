import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, ArrowLeft } from 'lucide-react';
import { GIFT_CATEGORIES } from './storyData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { soundEngine } from '../utils/soundEngine';

export function LetterStage({ onSend, onBack }) {
  const [savedLetter, setSavedLetter] = useLocalStorage('christmas-wish-letter-v1', {
    name: '',
    age: '',
    wish: '',
    message: '',
    category: 'Something magical',
  });

  const [name, setName] = useState(savedLetter.name || '');
  const [age, setAge] = useState(savedLetter.age || '');
  const [wish, setWish] = useState(savedLetter.wish || '');
  const [message, setMessage] = useState(savedLetter.message || '');
  const [category, setCategory] = useState(savedLetter.category || 'Something magical');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !wish.trim()) {
      setError('Please write your name and your Christmas wish so Santa knows where to fly!');
      return;
    }
    setError('');
    const letter = {
      name: name.trim(),
      age: age.trim(),
      wish: wish.trim(),
      message: message.trim() || 'Thank you for bringing magic and warmth to Christmas night!',
      category,
    };
    setSavedLetter(letter);
    soundEngine.playSendLetter();
    onSend(letter);
  };

  return (
    <motion.section
      className="fairy-stage"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.5 }}
    >
      <div className="post-office-scene">
        <div className="hearth-glow" style={{ left: '-40px' }} aria-hidden="true" />
        <div className="hearth-glow" style={{ right: '-40px', opacity: 0.65 }} aria-hidden="true" />

        <div className="cozy-decor-bar" aria-hidden="true">
          <span>🕯️ 🔥 🧝</span>
          <span style={{ fontFamily: 'var(--font-serif)', fontSize: '0.98rem', color: '#ffe38a', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            North Pole Post Office
          </span>
          <span>📮 ❄️ 🎄</span>
        </div>

        <form onSubmit={handleSubmit} className="stationery-paper">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <h1 className="stationery-greeting">Dear Santa...</h1>
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.15rem', color: '#6b3e1b', marginBottom: '1rem' }}>
                Have you been dreaming of something special this Christmas?
              </p>
            </div>
            <span className="north-pole-stamp">Official Air Mail • Dec 25</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 120px', gap: '0.75rem', marginBottom: '0.85rem' }}>
            <div>
              <label htmlFor="wish-name" style={{ fontSize: '0.84rem', fontWeight: 700, color: '#6d3b18' }}>
                Your Name
              </label>
              <input
                id="wish-name"
                className="stationery-input"
                type="text"
                placeholder="e.g., Tharika"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={50}
              />
            </div>
            <div>
              <label htmlFor="wish-age" style={{ fontSize: '0.84rem', fontWeight: 700, color: '#6d3b18' }}>
                Age (opt.)
              </label>
              <input
                id="wish-age"
                className="stationery-input"
                type="number"
                min="1"
                max="120"
                placeholder="✨"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
            </div>
          </div>

          <div style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="wish-item" style={{ fontSize: '0.84rem', fontWeight: 700, color: '#6d3b18' }}>
              My Christmas Wish
            </label>
            <input
              id="wish-item"
              className="stationery-input"
              type="text"
              placeholder="A cozy sweater, a snowy puppy, a magical adventure..."
              value={wish}
              onChange={(e) => setWish(e.target.value)}
              maxLength={120}
            />
          </div>

          <div>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#6d3b18' }}>
              Optional Gift Type
            </span>
            <div className="gift-cat-row">
              {GIFT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`gift-cat-pill ${category === cat.id ? 'active' : ''}`}
                  onClick={() => setCategory(cat.id)}
                >
                  {cat.icon} {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: '0.75rem' }}>
            <label htmlFor="wish-msg" style={{ fontSize: '0.84rem', fontWeight: 700, color: '#6d3b18' }}>
              A Personal Message to Santa
            </label>
            <textarea
              id="wish-msg"
              className="stationery-textarea"
              placeholder="Write anything from your heart..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={500}
            />
          </div>

          {error && (
            <p style={{ color: '#a61c28', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.75rem' }} role="alert">
              {error}
            </p>
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.8rem' }}>
            <button
              type="button"
              onClick={onBack}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                color: '#6b3e1b',
                fontWeight: 600,
                fontSize: '0.9rem',
              }}
            >
              <ArrowLeft size={16} /> Back to My Tree
            </button>

            <motion.button
              type="submit"
              className="btn-festive"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              style={{ padding: '0.92rem 1.9rem', fontSize: '0.96rem' }}
            >
              <Send size={17} />
              <span>[ SEND MY LETTER TO SANTA ]</span>
            </motion.button>
          </div>
        </form>
      </div>
    </motion.section>
  );
}
