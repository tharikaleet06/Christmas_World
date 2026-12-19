import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Navigation, RotateCcw, Zap, Trophy } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const CITIES = [
  { id: 'NP', name: 'North Pole', x: 50, y: 14, isHub: true },
  { id: 'A', name: 'Aurora Heights', x: 20, y: 34 },
  { id: 'B', name: 'Pine Hollow', x: 78, y: 28 },
  { id: 'C', name: 'Gingerbread Bay', x: 18, y: 74 },
  { id: 'D', name: 'Starlight Square', x: 48, y: 54 },
  { id: 'E', name: 'Frostbite Ridge', x: 82, y: 66 },
  { id: 'F', name: 'Candy Cane Lane', x: 54, y: 86 },
];

function dist(a, b) {
  return Math.round(Math.hypot(a.x - b.x, a.y - b.y) * 12);
}

function routeLength(ids) {
  let total = 0;
  for (let i = 0; i < ids.length - 1; i++) {
    const a = CITIES.find((c) => c.id === ids[i]);
    const b = CITIES.find((c) => c.id === ids[i + 1]);
    if (a && b) total += dist(a, b);
  }
  return total;
}

function solveGreedyNearestNeighbor() {
  const visited = ['NP'];
  const remaining = CITIES.filter((c) => !c.isHub).map((c) => c.id);
  while (remaining.length > 0) {
    const curr = CITIES.find((c) => c.id === visited[visited.length - 1]);
    let bestIdx = 0;
    let bestD = Infinity;
    remaining.forEach((id, idx) => {
      const target = CITIES.find((c) => c.id === id);
      const d = dist(curr, target);
      if (d < bestD) {
        bestD = d;
        bestIdx = idx;
      }
    });
    visited.push(remaining.splice(bestIdx, 1)[0]);
  }
  visited.push('NP');
  return visited;
}

export function DeliverySimulatorWorld({ onComplete }) {
  const [route, setRoute] = useState(['NP']);
  const [status, setStatus] = useState('Click each snowy district to plot Santa’s delivery loop!');
  const [showOptimal, setShowOptimal] = useState(false);
  const [completedOnce, setCompletedOnce] = useState(false);

  const optimalRoute = useMemo(() => solveGreedyNearestNeighbor(), []);
  const optimalDist = useMemo(() => routeLength(optimalRoute), [optimalRoute]);
  const currentDist = useMemo(() => routeLength(route), [route]);

  const handleSelectCity = (city) => {
    if (city.isHub) {
      if (route.length === CITIES.length) {
        const finalRoute = [...route, 'NP'];
        const finalDist = routeLength(finalRoute);
        setRoute(finalRoute);
        soundEngine.playStarPlaced();
        const beat = finalDist <= optimalDist + 80;
        setStatus(
          beat
            ? `🎉 Brilliant route! ${finalDist} km vs Greedy AI ${optimalDist} km!`
            : `Delivered all gifts in ${finalDist} km! Try matching the AI’s ${optimalDist} km.`
        );
        if (!completedOnce) {
          setCompletedOnce(true);
          onComplete?.({
            xp: beat ? 110 : 75,
            star: 1,
            achievementId: 'route_master',
            label: 'Shortest-Path Ace unlocked! +1 Golden Star',
          });
        }
      }
      return;
    }

    if (route.includes(city.id) || route[route.length - 1] === 'NP' && route.length > 1) return;
    const next = [...route, city.id];
    setRoute(next);
    soundEngine.playSparkle();
    if (next.length === CITIES.length) {
      setStatus('All districts visited! Click North Pole to return Santa home.');
    } else {
      setStatus(`Stop ${next.length - 1}/${CITIES.length - 1}: ${city.name} added!`);
    }
  };

  const handleReset = () => {
    setRoute(['NP']);
    setShowOptimal(false);
    setStatus('Click each snowy district to plot Santa’s delivery loop!');
  };

  const activeTip = CITIES.find((c) => c.id === route[route.length - 1]) || CITIES[0];

  return (
    <motion.section
      className="world-stage"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
    >
      <div className="section-header">
        <span className="world-eyebrow" style={{ color: '#fda4af', borderColor: 'rgba(248,113,113,0.45)', background: 'rgba(185,28,44,0.16)' }}>
          <Navigation size={13} /> World 02 • TSP Routing Lab
        </span>
        <h1 className="section-title">Santa Delivery Simulator</h1>
        <p className="section-subtitle">
          Plot the shortest round-trip delivery route from the North Pole and race the Nearest-Neighbor routing algorithm.
        </p>
      </div>

      <div className="delivery-grid">
        <div className="delivery-map-card glass-panel-gold">
          <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', minHeight: 390 }}>
            {/* Faint grid edges */}
            {CITIES.map((a, i) =>
              CITIES.slice(i + 1).map((b) => (
                <line
                  key={`${a.id}-${b.id}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="rgba(148, 197, 255, 0.14)"
                  strokeWidth="0.35"
                />
              ))
            )}

            {/* Greedy Optimal Route overlay */}
            {showOptimal &&
              optimalRoute.slice(0, -1).map((id, idx) => {
                const a = CITIES.find((c) => c.id === id);
                const b = CITIES.find((c) => c.id === optimalRoute[idx + 1]);
                return (
                  <line
                    key={`opt-${idx}`}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke="#34d399"
                    strokeWidth="0.85"
                    strokeDasharray="2 1.4"
                  />
                );
              })}

            {/* Player route */}
            {route.slice(0, -1).map((id, idx) => {
              const a = CITIES.find((c) => c.id === id);
              const b = CITIES.find((c) => c.id === route[idx + 1]);
              return (
                <line
                  key={`p-${idx}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="#f5c542"
                  strokeWidth="1.25"
                />
              );
            })}

            {/* City Nodes */}
            {CITIES.map((city) => {
              const visited = route.includes(city.id);
              const canClose = city.isHub && route.length === CITIES.length;
              return (
                <g
                  key={city.id}
                  onClick={() => handleSelectCity(city)}
                  style={{ cursor: 'pointer' }}
                >
                  <circle
                    cx={city.x}
                    cy={city.y}
                    r={city.isHub ? 4.4 : 3.4}
                    fill={city.isHub ? '#f5c542' : visited ? '#34d399' : '#e63946'}
                    stroke={canClose ? '#ffffff' : 'rgba(255,255,255,0.65)'}
                    strokeWidth={canClose ? 1.2 : 0.6}
                  />
                  <text
                    x={city.x}
                    y={city.y + (city.isHub ? -5.8 : 6.2)}
                    textAnchor="middle"
                    fill="#f1f7ff"
                    fontSize="2.75"
                    fontWeight="600"
                  >
                    {city.name}
                  </text>
                </g>
              );
            })}

            {/* Santa Sleigh indicator */}
            <text x={activeTip.x} y={activeTip.y + 1.2} textAnchor="middle" fontSize="4.2">
              🛷
            </text>
          </svg>
        </div>

        <aside className="glass-panel-gold" style={{ padding: '1.45rem', display: 'flex', flexDirection: 'column', gap: '1.05rem' }}>
          <div className="control-group-title" style={{ marginBottom: 0 }}>
            <span>Telemetry</span>
            <Trophy size={15} color="#ffe08a" />
          </div>

          <p style={{ fontSize: '0.9rem', color: '#ffe38a', lineHeight: 1.5 }}>{status}</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
            <div className="mini-time-pill">
              <strong>{currentDist}</strong>
              <span>Your km</span>
            </div>
            <div className="mini-time-pill">
              <strong>{showOptimal ? optimalDist : '???'}</strong>
              <span>AI Greedy km</span>
            </div>
          </div>

          <div style={{ fontSize: '0.8rem', color: '#c8d7ee', fontFamily: 'var(--font-mono)' }}>
            Route: {route.join(' → ')}
          </div>

          <button
            type="button"
            className="btn-magic"
            onClick={() => {
              setShowOptimal((s) => !s);
              soundEngine.playSparkle();
            }}
          >
            <Zap size={16} />
            <span>{showOptimal ? 'Hide AI Route' : 'Show Greedy AI Route'}</span>
          </button>

          <button type="button" className="btn-ghost" onClick={handleReset}>
            <RotateCcw size={16} />
            <span>Reset Sleigh Path</span>
          </button>
        </aside>
      </div>
    </motion.section>
  );
}
