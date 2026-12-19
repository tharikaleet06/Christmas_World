import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, Sparkles, Clock, Orbit } from 'lucide-react';
import { chatWithAiCharacter } from '../utils/apiClient';
import { useCountdown } from '../hooks/useCountdown';
import { PLANETS } from '../data/multiverseData';
import { soundEngine } from '../utils/soundEngine';

export function MultiverseCoreWorld({ onSelectPlanet, backendStatus }) {
  const countdown = useCountdown();
  const [character, setCharacter] = useState('santa');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'ai',
      speaker: 'Quantum Santa',
      text: 'Ho ho ho, Voyager! Welcome to the Observatory Core of AlgoMas. Ask me or Nova anything about our seven Christmas planets, algorithms, or secret puzzle hints!',
    },
  ]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);
    soundEngine.playSparkle();

    const res = await chatWithAiCharacter(character, trimmed);
    setMessages((prev) => [
      ...prev,
      {
        role: 'ai',
        speaker: character === 'elf' ? 'Nova (Elf AI)' : 'Quantum Santa',
        text: res.reply,
        source: res.source,
      },
    ]);
    setLoading(false);
  };

  return (
    <motion.section
      className="world-stage"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
    >
      <div className="section-header">
        <span className="world-eyebrow">
          <Orbit size={13} /> World 01 • Core Observatory
        </span>
        <h1 className="section-title">Christmas Multiverse</h1>
        <p className="section-subtitle">
          Converse with Quantum Santa & Nova, track the live Christmas countdown, and warp directly into any planet.
        </p>
      </div>

      <div className="chat-shell">
        <div className="glass-panel-gold" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button
                type="button"
                className={`btn-ghost ${character === 'santa' ? 'active' : ''}`}
                style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                onClick={() => setCharacter('santa')}
              >
                🎅 Quantum Santa
              </button>
              <button
                type="button"
                className={`btn-ghost ${character === 'elf' ? 'active' : ''}`}
                style={{ padding: '0.45rem 0.9rem', fontSize: '0.82rem' }}
                onClick={() => setCharacter('elf')}
              >
                🧝 Nova (Elf AI)
              </button>
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: backendStatus.geminiConfigured ? '#34d399' : '#ffe08a' }}>
              <Bot size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {backendStatus.geminiConfigured ? 'GEMINI LIVE' : 'OFFLINE AI READY'}
            </span>
          </div>

          <div className="chat-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`chat-bubble ${m.role}`}>
                {m.speaker && (
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#ffe38a', marginBottom: 3 }}>
                    {m.speaker}
                  </div>
                )}
                {m.text}
              </div>
            ))}
            {loading && <div className="chat-bubble ai">✨ Consulting the aurora neural net...</div>}
          </div>

          <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.55rem' }}>
            <input
              type="text"
              placeholder="Ask about algorithms, sleigh hints, or Christmas magic..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{
                flex: 1,
                padding: '0.75rem 1rem',
                borderRadius: 12,
                background: 'rgba(4, 10, 24, 0.85)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                color: '#fff',
              }}
            />
            <button type="submit" className="btn-magic" style={{ padding: '0.7rem 1.2rem' }} disabled={loading}>
              <Send size={16} />
            </button>
          </form>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div className="glass-panel-gold" style={{ padding: '1.35rem', textAlign: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.78rem', color: '#38bdf8', fontFamily: 'var(--font-mono)', marginBottom: '0.75rem' }}>
              <Clock size={14} />
              <span>{countdown.isChristmasDay ? 'CELEBRATION MODE' : 'NEXT CHRISTMAS DAY'}</span>
            </div>
            {countdown.isChristmasDay ? (
              <h2 className="section-title" style={{ fontSize: '1.9rem' }}>Merry Christmas!</h2>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.45rem' }}>
                {[
                  ['DAYS', countdown.days],
                  ['HRS', countdown.hours],
                  ['MIN', countdown.minutes],
                  ['SEC', countdown.seconds],
                ].map(([label, val]) => (
                  <div key={label} className="mini-time-pill" style={{ minWidth: 0 }}>
                    <strong>{String(val).padStart(2, '0')}</strong>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <div className="control-group-title">
              <span>Jump To Sector</span>
              <Sparkles size={14} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {PLANETS.filter((p) => p.id !== 'core').map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="btn-ghost"
                  style={{ justifyContent: 'space-between', padding: '0.58rem 0.9rem', borderColor: `${p.accent}55` }}
                  onClick={() => onSelectPlanet(p)}
                >
                  <span>{p.number} • {p.shortName}</span>
                  <span style={{ fontSize: '0.72rem', color: p.accent }}>WARP →</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
