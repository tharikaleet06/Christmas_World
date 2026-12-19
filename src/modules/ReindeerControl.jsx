import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Wind, Sun, Zap, Carrot } from 'lucide-react';
import { REINDEER_ROSTER } from '../data/northPoleData';
import { soundEngine } from '../utils/soundEngine';

export function ReindeerControl({ showToast }) {
  const [team, setTeam] = useState(REINDEER_ROSTER);
  const [formation, setFormation] = useState('Delta Wedge');
  const [noseBeam, setNoseBeam] = useState(95);

  const feedCarrots = (id) => {
    setTeam((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, energy: Math.min(100, r.energy + 6), status: 'Ready' } : r
      )
    );
    soundEngine.playSleighBells();
    showToast?.('Fed enchanted North Pole carrots! Energy boosted 🥕');
  };

  const feedAll = () => {
    setTeam((prev) => prev.map((r) => ({ ...r, energy: 100, status: 'Ready' })));
    soundEngine.playStarPlaced();
    showToast?.('Full squad energized to 100%! Ready for Mach 3 launch!');
  };

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mod-header">
        <div>
          <h1 className="mod-title">Reindeer Flight Control</h1>
          <p className="mod-sub">Monitor squad stamina, Rudolph’s infrared nose beam, and sleigh aerodynamics.</p>
        </div>
        <button type="button" className="btn-magic" onClick={feedAll}>
          <Carrot size={16} /> Energize All Reindeer
        </button>
      </div>

      {/* Flight Deck Telemetry */}
      <div className="hq-kpi-grid" style={{ marginTop: 0, marginBottom: '1.25rem' }}>
        <div className="glass-panel-gold hq-kpi-card">
          <span className="hq-kpi-label"><Wind size={12} style={{ verticalAlign: 'middle' }} /> Altitude</span>
          <span className="hq-kpi-val">32,400 ft</span>
        </div>
        <div className="glass-panel-gold hq-kpi-card">
          <span className="hq-kpi-label"><Zap size={12} style={{ verticalAlign: 'middle' }} /> Cruise Speed</span>
          <span className="hq-kpi-val">Mach 3.1</span>
        </div>
        <div className="glass-panel-gold hq-kpi-card">
          <span className="hq-kpi-label"><Sun size={12} style={{ verticalAlign: 'middle' }} /> Rudolph Beam</span>
          <span className="hq-kpi-val">{noseBeam}%</span>
          <input
            type="range"
            min="20"
            max="100"
            value={noseBeam}
            onChange={(e) => setNoseBeam(Number(e.target.value))}
            style={{ accentColor: '#ef4444', marginTop: 4 }}
          />
        </div>
        <div className="glass-panel-gold hq-kpi-card">
          <span className="hq-kpi-label">Formation</span>
          <select
            value={formation}
            onChange={(e) => setFormation(e.target.value)}
            style={{
              marginTop: 4,
              padding: '0.45rem 0.65rem',
              borderRadius: 10,
              background: 'rgba(4,10,24,0.85)',
              border: '1px solid rgba(56,189,248,0.35)',
              color: '#ffe38a',
              fontSize: '0.86rem',
            }}
          >
            <option>Delta Wedge</option>
            <option>Aurora Arrow</option>
            <option>Twin Jet Stream</option>
            <option>Landing Glide</option>
          </select>
        </div>
      </div>

      <div className="reindeer-grid">
        {team.map((r) => (
          <div key={r.id} className="glass-panel reindeer-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontFamily: 'var(--font-scifi)', fontSize: '0.95rem', color: r.id === 'rudolph' ? '#ff8a95' : '#ffe38a' }}>
                {r.id === 'rudolph' ? '🔴 ' : '🦌 '}
                {r.name}
              </strong>
              <span className="status-badge status-Delivered">{r.status}</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: '#a8c3e6' }}>{r.role} • {r.speed}</div>
            <div style={{ fontSize: '0.76rem', color: '#7dd3fc' }}>Trait: {r.special}</div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', marginBottom: 4 }}>
                <span>Energy</span>
                <strong>{r.energy}%</strong>
              </div>
              <div className="progress-track" style={{ marginTop: 0, height: 8 }}>
                <div className="progress-fill" style={{ width: `${r.energy}%` }} />
              </div>
            </div>
            <button
              type="button"
              className="btn-ghost"
              style={{ fontSize: '0.76rem', padding: '0.42rem' }}
              onClick={() => feedCarrots(r.id)}
            >
              🥕 Feed Carrot Boost
            </button>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
