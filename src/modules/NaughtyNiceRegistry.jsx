import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Plus, Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';
import { INITIAL_REGISTRY } from '../data/northPoleData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { soundEngine } from '../utils/soundEngine';

export function NaughtyNiceRegistry({ showToast }) {
  const [entries, setEntries] = useLocalStorage('npos-registry-v1', INITIAL_REGISTRY);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [newName, setNewName] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newDeed, setNewDeed] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      const matchFilter = filter === 'All' || e.status === filter;
      const matchQuery = !q || e.name.toLowerCase().includes(q) || e.city.toLowerCase().includes(q);
      return matchFilter && matchQuery;
    });
  }, [entries, query, filter]);

  const toggleStatus = (id) => {
    setEntries((prev) =>
      prev.map((e) => {
        if (e.id !== id) return e;
        const nextStatus = e.status === 'Nice' ? 'Under Review' : e.status === 'Under Review' ? 'Naughty' : 'Nice';
        const nextScore = nextStatus === 'Nice' ? Math.max(85, e.score) : nextStatus === 'Under Review' ? 50 : 30;
        return { ...e, status: nextStatus, score: nextScore };
      })
    );
    soundEngine.playSparkle();
  };

  const handleAddEntry = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const item = {
      id: `reg-${Date.now()}`,
      name: newName.trim(),
      city: newCity.trim() || 'North Pole',
      score: 92,
      status: 'Nice',
      deeds: [newDeed.trim() || 'Spread Christmas cheer!'],
    };
    setEntries((prev) => [item, ...prev]);
    setNewName('');
    setNewCity('');
    setNewDeed('');
    soundEngine.playStarPlaced();
    showToast?.(`${item.name} added to the Nice List! ✨`);
  };

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mod-header">
        <div>
          <h1 className="mod-title">Naughty or Nice Registry</h1>
          <p className="mod-sub">Fictional holiday kindness archive saved locally in your browser.</p>
        </div>
        <span className="sim-warning-pill">
          <Sparkles size={13} /> DEMO REGISTRY • LOCAL STORAGE
        </span>
      </div>

      {/* Add new record */}
      <form
        onSubmit={handleAddEntry}
        className="glass-panel-gold"
        style={{
          padding: '1.1rem',
          marginBottom: '1.15rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: '0.6rem',
          alignItems: 'center',
        }}
      >
        <input
          type="text"
          placeholder="Name (e.g., Sam)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          style={{ padding: '0.62rem 0.85rem', borderRadius: 11, background: 'rgba(4,10,24,0.8)', border: '1px solid rgba(255,255,255,0.18)', color: '#fff' }}
        />
        <input
          type="text"
          placeholder="City"
          value={newCity}
          onChange={(e) => setNewCity(e.target.value)}
          style={{ padding: '0.62rem 0.85rem', borderRadius: 11, background: 'rgba(4,10,24,0.8)', border: '1px solid rgba(255,255,255,0.18)', color: '#fff' }}
        />
        <input
          type="text"
          placeholder="Kind deed note..."
          value={newDeed}
          onChange={(e) => setNewDeed(e.target.value)}
          style={{ padding: '0.62rem 0.85rem', borderRadius: 11, background: 'rgba(4,10,24,0.8)', border: '1px solid rgba(255,255,255,0.18)', color: '#fff' }}
        />
        <button type="submit" className="btn-magic" style={{ padding: '0.62rem 1rem' }}>
          <Plus size={16} /> Add Entry
        </button>
      </form>

      {/* Search + Filters */}
      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px' }}>
          <Search size={15} style={{ position: 'absolute', left: 11, top: 11, color: '#7dd3fc' }} />
          <input
            type="text"
            placeholder="Search registry..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: '100%', padding: '0.58rem 0.8rem 0.58rem 2.15rem', borderRadius: 11, background: 'rgba(4,10,24,0.8)', border: '1px solid rgba(56,189,248,0.3)', color: '#fff' }}
          />
        </div>
        {['All', 'Nice', 'Under Review', 'Naughty'].map((f) => (
          <button
            key={f}
            type="button"
            className={`btn-ghost ${filter === f ? 'active' : ''}`}
            style={{ fontSize: '0.8rem', padding: '0.48rem 0.9rem' }}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Registry Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {filtered.map((entry) => (
          <div key={entry.id} className="registry-card">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                {entry.status === 'Nice' ? (
                  <CheckCircle2 size={17} color="#34d399" />
                ) : (
                  <AlertTriangle size={17} color={entry.status === 'Naughty' ? '#f87171' : '#f5c542'} />
                )}
                <strong style={{ fontSize: '1rem', color: '#fff' }}>{entry.name}</strong>
                <span style={{ fontSize: '0.78rem', color: '#9eb6d6' }}>• {entry.city}</span>
              </div>
              <div style={{ fontSize: '0.82rem', color: '#c8d7ee', marginTop: 4 }}>
                {entry.deeds.join(' • ')}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.86rem', color: '#ffe38a' }}>
                Score: {entry.score}
              </span>
              <span
                className={`status-badge ${
                  entry.status === 'Nice'
                    ? 'status-Delivered'
                    : entry.status === 'Under Review'
                      ? 'status-Under-Review'
                      : 'status-Preparing'
                }`}
              >
                {entry.status}
              </span>
              <button
                type="button"
                className="btn-ghost"
                style={{ fontSize: '0.75rem', padding: '0.4rem 0.72rem' }}
                onClick={() => toggleStatus(entry.id)}
              >
                Toggle
              </button>
            </div>
          </div>
        ))}
      </div>
    </motion.section>
  );
}
