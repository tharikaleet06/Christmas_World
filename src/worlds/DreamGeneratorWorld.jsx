import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Wand2, Trash2 } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { generateAiDream, saveCreationToBackend } from '../utils/apiClient';
import { soundEngine } from '../utils/soundEngine';

const VIBES = ['Cosmic Sci-Fi', 'Cozy Cabin', 'Cyberpunk North Pole', 'Enchanted Aurora'];
const FORMATS = [
  { id: 'story', label: 'Short Story' },
  { id: 'poem', label: 'Poem' },
  { id: 'planet', label: 'New Planet Concept' },
];

export function DreamGeneratorWorld({ playerId, backendStatus, onDreamCreated, showToast }) {
  const [dreams, setDreams] = useLocalStorage('algomas-dreams-v1', []);
  const [prompt, setPrompt] = useState('A floating crystal library where snowflakes sing melodies');
  const [vibe, setVibe] = useState(VIBES[0]);
  const [format, setFormat] = useState('story');
  const [loading, setLoading] = useState(false);
  const [activeDream, setActiveDream] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;
    setLoading(true);
    soundEngine.playSparkle();

    const result = await generateAiDream(prompt.trim(), vibe, format);
    const saved = {
      id: `dream-${Date.now()}`,
      ...result,
      createdAt: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    };

    setActiveDream(saved);
    setDreams((prev) => [saved, ...prev.slice(0, 11)]);
    await saveCreationToBackend(playerId, 'dream', saved.title, saved);
    setLoading(false);
    soundEngine.playChime([523.25, 659.25, 783.99, 1046.5], 0.06);
    onDreamCreated?.();
  };

  return (
    <motion.section
      className="world-stage"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
    >
      <div className="section-header">
        <span className="world-eyebrow" style={{ color: '#f9a8d4', borderColor: 'rgba(244,114,182,0.48)', background: 'rgba(190,24,93,0.18)' }}>
          <Wand2 size={13} /> World 07 • {backendStatus.geminiConfigured ? 'Gemini AI Live' : 'AI Forge (Offline Fallback Ready)'}
        </span>
        <h1 className="section-title">AI Dream Generator</h1>
        <p className="section-subtitle">
          Conjure new Christmas planets, cosmic winter poems, and enchanted stories powered securely through our backend Gemini API.
        </p>
      </div>

      <div className="dream-grid">
        <form onSubmit={handleGenerate} className="glass-panel-gold" style={{ padding: '1.45rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#ffe38a', marginBottom: 6 }}>
              Dream Prompt
            </label>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe a magical Christmas dream or planet..."
              style={{
                width: '100%',
                padding: '0.78rem 0.95rem',
                borderRadius: 12,
                background: 'rgba(5,11,27,0.82)',
                border: '1px solid rgba(244,114,182,0.35)',
                color: '#fff',
                resize: 'vertical',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#ffe38a', marginBottom: 6 }}>
              Atmosphere Vibe
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {VIBES.map((v) => (
                <button
                  key={v}
                  type="button"
                  className={`btn-ghost ${vibe === v ? 'active' : ''}`}
                  style={{ fontSize: '0.78rem', padding: '0.45rem 0.85rem' }}
                  onClick={() => setVibe(v)}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#ffe38a', marginBottom: 6 }}>
              Output Format
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`btn-ghost ${format === f.id ? 'active' : ''}`}
                  style={{ fontSize: '0.78rem', padding: '0.45rem 0.85rem' }}
                  onClick={() => setFormat(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="btn-magic" disabled={loading}>
            <Sparkles size={17} />
            <span>{loading ? 'Weaving Cosmic Dream…' : 'Generate Dream'}</span>
          </button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          <div className="glass-panel-gold" style={{ padding: '1.4rem' }}>
            {activeDream ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: '#ffe38a' }}>
                    {activeDream.title}
                  </h2>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: activeDream.source === 'gemini' ? '#34d399' : '#f9a8d4' }}>
                    {activeDream.source === 'gemini' ? 'GEMINI API' : 'PROCEDURAL ENGINE'}
                  </span>
                </div>
                <div className="dream-output">{activeDream.content}</div>
              </>
            ) : (
              <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.28rem', color: '#cfe0f5', textAlign: 'center', padding: '2rem 0.5rem' }}>
                Enter a spark of imagination on the left and press <strong>Generate Dream</strong> to forge a brand-new corner of AlgoMas.
              </p>
            )}
          </div>

          {dreams.length > 0 && (
            <div className="glass-panel" style={{ padding: '1.2rem' }}>
              <div className="control-group-title" style={{ marginBottom: '0.6rem' }}>
                <span>Saved Dream Archive ({dreams.length})</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', maxHeight: 190, overflowY: 'auto' }}>
                {dreams.map((d) => (
                  <div key={d.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', padding: '0.55rem 0.75rem', borderRadius: 10, background: 'rgba(255,255,255,0.05)' }}>
                    <button
                      type="button"
                      style={{ textAlign: 'left', color: '#eef5ff', fontSize: '0.84rem', flex: 1 }}
                      onClick={() => setActiveDream(d)}
                    >
                      {d.title}
                    </button>
                    <button
                      type="button"
                      aria-label="Delete dream"
                      onClick={() => {
                        setDreams((prev) => prev.filter((x) => x.id !== d.id));
                        showToast?.('Dream removed.');
                      }}
                      style={{ color: 'rgba(255,160,170,0.8)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}
