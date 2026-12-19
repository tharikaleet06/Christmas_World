import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Line } from '@react-three/drei';
import { motion } from 'framer-motion';
import { Search, Play, Pause, AlertCircle, Package, UserCheck, Clock } from 'lucide-react';
import * as THREE from 'three';
import { GLOBAL_DELIVERIES, DELIVERY_STATUSES } from '../data/northPoleData';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { soundEngine } from '../utils/soundEngine';

const GLOBE_R = 2.4;

function latLngToVec3(lat, lng, radius = GLOBE_R) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

const STATUS_COLORS = {
  Delivered: '#34d399',
  'In Transit': '#f5c542',
  Loaded: '#38bdf8',
  Packed: '#c084fc',
  Preparing: '#f87171',
};

function EarthGlobe3D({ deliveries, selectedId, onSelectCity, liveMode, sleighRouteIdx }) {
  const sleighRef = useRef();
  const northPole = useMemo(() => latLngToVec3(89, 0, GLOBE_R + 0.06), []);

  const routes = useMemo(
    () =>
      deliveries.map((d) => {
        const end = latLngToVec3(d.lat, d.lng, GLOBE_R + 0.05);
        const mid = northPole.clone().lerp(end, 0.5).normalize().multiplyScalar(GLOBE_R + 0.85);
        const curve = new THREE.QuadraticBezierCurve3(northPole, mid, end);
        return { id: d.id, curve, points: curve.getPoints(32), status: d.status, end };
      }),
    [deliveries, northPole]
  );

  useFrame(({ clock }) => {
    if (!sleighRef.current || routes.length === 0) return;
    const active = routes[sleighRouteIdx % routes.length];
    const progress = liveMode ? (clock.getElapsedTime() * 0.28) % 1 : 0.65;
    const pt = active.curve.getPoint(progress);
    sleighRef.current.position.copy(pt);
    sleighRef.current.lookAt(active.end);
  });

  return (
    <group>
      <color attach="background" args={['#030918']} />
      <ambientLight intensity={0.62} color="#b7d7ff" />
      <directionalLight position={[8, 6, 8]} intensity={1.35} color="#fff1c4" />
      <pointLight position={[-6, -4, -5]} intensity={1.8} color="#38bdf8" />
      <Stars radius={42} depth={20} count={1400} factor={2.8} fade />

      {/* Ocean sphere */}
      <mesh>
        <sphereGeometry args={[GLOBE_R, 48, 48]} />
        <meshStandardMaterial color="#0b2a5b" roughness={0.55} metalness={0.25} />
      </mesh>
      {/* Holographic latitude/longitude grid */}
      <mesh scale={1.008}>
        <sphereGeometry args={[GLOBE_R, 24, 18]} />
        <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.18} />
      </mesh>
      {/* Atmosphere halo */}
      <mesh scale={1.12}>
        <sphereGeometry args={[GLOBE_R, 32, 32]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.12} side={THREE.BackSide} />
      </mesh>

      {/* North Pole Beacon */}
      <mesh position={northPole}>
        <sphereGeometry args={[0.1, 14, 14]} />
        <meshBasicMaterial color="#ffe38a" />
      </mesh>

      {/* Glowing Delivery Route Arcs & City Markers */}
      {routes.map((r) => {
        const isSel = r.id === selectedId;
        const col = STATUS_COLORS[r.status] || '#38bdf8';
        return (
          <group key={r.id}>
            <Line
              points={r.points}
              color={isSel ? '#ffe38a' : col}
              lineWidth={isSel ? 2.4 : 1.1}
              transparent
              opacity={isSel ? 0.95 : 0.42}
            />
            <mesh
              position={r.end}
              onClick={(e) => {
                e.stopPropagation();
                onSelectCity(r.id);
              }}
              onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
              onPointerOut={() => { document.body.style.cursor = 'auto'; }}
            >
              <sphereGeometry args={[isSel ? 0.12 : 0.075, 12, 12]} />
              <meshBasicMaterial color={isSel ? '#ffffff' : col} />
            </mesh>
          </group>
        );
      })}

      {/* Animated Santa Sleigh Marker */}
      <group ref={sleighRef}>
        <mesh>
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial color="#ffe38a" emissive="#e63946" emissiveIntensity={1.2} />
        </mesh>
        <pointLight intensity={2.4} distance={3} color="#ffe38a" />
      </group>

      <OrbitControls enablePan={false} minDistance={4.1} maxDistance={9.5} autoRotate={liveMode} autoRotateSpeed={0.35} />
    </group>
  );
}

export function GlobalGiftTracker({ webglSupported }) {
  const [deliveries, setDeliveries] = useState(GLOBAL_DELIVERIES);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState('nyc');
  const [liveMode, setLiveMode] = useState(true);
  const [routeIdx, setRouteIdx] = useState(0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return deliveries;
    return deliveries.filter(
      (d) =>
        d.city.toLowerCase().includes(q) ||
        d.country.toLowerCase().includes(q) ||
        d.status.toLowerCase().includes(q)
    );
  }, [deliveries, query]);

  const selected = deliveries.find((d) => d.id === selectedId) || deliveries[0];

  useEffect(() => {
    if (!liveMode) return;
    const timer = setInterval(() => {
      setRouteIdx((prev) => (prev + 1) % deliveries.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [liveMode, deliveries.length]);

  const advanceStatus = (id) => {
    setDeliveries((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const idx = DELIVERY_STATUSES.indexOf(d.status);
        const nextStatus = DELIVERY_STATUSES[(idx + 1) % DELIVERY_STATUSES.length];
        return {
          ...d,
          status: nextStatus,
          eta: nextStatus === 'Delivered' ? 'Completed' : d.eta === 'Completed' ? '00:45 UTC' : d.eta,
        };
      })
    );
    soundEngine.playSparkle();
  };

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mod-header">
        <div>
          <h1 className="mod-title">Global Gift Tracker</h1>
          <p className="mod-sub">Rotatable 3D holographic globe tracking Santa’s worldwide sleigh routes.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="sim-warning-pill">
            <AlertCircle size={13} /> FICTIONAL SIMULATION — DEMO DATA
          </span>
          <button
            type="button"
            className="btn-magic"
            style={{ padding: '0.58rem 1.1rem', fontSize: '0.82rem' }}
            onClick={() => setLiveMode((v) => !v)}
          >
            {liveMode ? <Pause size={15} /> : <Play size={15} />}
            <span>{liveMode ? 'Pause Live Sim' : 'Start Live Sim'}</span>
          </button>
        </div>
      </div>

      <div className="tracker-grid">
        <div className="globe-viewport glass-panel-gold">
          {webglSupported ? (
            <ErrorBoundary fallback={<div style={{ padding: '2rem' }}>3D Globe unavailable</div>}>
              <Canvas camera={{ position: [0, 1.8, 6.2], fov: 44 }} dpr={[1, 1.8]}>
                <EarthGlobe3D
                  deliveries={deliveries}
                  selectedId={selectedId}
                  onSelectCity={(id) => {
                    setSelectedId(id);
                    soundEngine.playSparkle();
                  }}
                  liveMode={liveMode}
                  sleighRouteIdx={routeIdx}
                />
              </Canvas>
            </ErrorBoundary>
          ) : (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#cfe0f5' }}>
              WebGL unavailable — select any city from the directory to inspect its delivery telemetry!
            </div>
          )}
          <div className="canvas-hint-chip">Drag to rotate Earth • Scroll to zoom • Click city beacons</div>
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {/* Selected city details */}
          {selected && (
            <div className="glass-panel-gold" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-scifi)', fontSize: '1.15rem', color: '#ffe38a' }}>
                    {selected.city}
                  </h2>
                  <span style={{ fontSize: '0.82rem', color: '#b7c9e2' }}>{selected.country}</span>
                </div>
                <span className={`status-badge status-${selected.status.replace(/\s+/g, '-')}`}>{selected.status}</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem', margin: '0.85rem 0' }}>
                <div className="material-chip">
                  <Package size={13} style={{ margin: '0 auto 3px', color: '#38bdf8' }} />
                  <strong>{(selected.gifts / 1_000_000).toFixed(2)}M</strong>
                  <span>Gifts</span>
                </div>
                <div className="material-chip">
                  <Clock size={13} style={{ margin: '0 auto 3px', color: '#34d399' }} />
                  <strong style={{ fontSize: '0.85rem' }}>{selected.eta}</strong>
                  <span>ETA</span>
                </div>
              </div>

              <div style={{ fontSize: '0.84rem', color: '#e2efff', display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '0.5rem' }}>
                <UserCheck size={14} color="#ffe38a" />
                <span>Assigned Elf: <strong>{selected.elf}</strong></span>
              </div>
              <p style={{ fontSize: '0.82rem', color: '#c8d7ee', lineHeight: 1.48, marginBottom: '0.85rem' }}>
                “{selected.notes}”
              </p>
              <button
                type="button"
                className="btn-ghost"
                style={{ width: '100%', fontSize: '0.8rem', padding: '0.55rem' }}
                onClick={() => advanceStatus(selected.id)}
              >
                Update Delivery Status →
              </button>
            </div>
          )}

          {/* City/Country Search + List */}
          <div className="glass-panel" style={{ padding: '1.1rem' }}>
            <div style={{ position: 'relative', marginBottom: '0.7rem' }}>
              <Search size={15} style={{ position: 'absolute', left: 11, top: 11, color: '#7dd3fc' }} />
              <input
                type="text"
                placeholder="Search city or country..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.58rem 0.8rem 0.58rem 2.15rem',
                  borderRadius: 11,
                  background: 'rgba(4,10,24,0.8)',
                  border: '1px solid rgba(56,189,248,0.3)',
                  color: '#fff',
                  fontSize: '0.84rem',
                }}
              />
            </div>

            <div className="delivery-list">
              {filtered.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className={`delivery-row ${d.id === selectedId ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedId(d.id);
                    soundEngine.playSparkle();
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#fff' }}>{d.city}</div>
                    <div style={{ fontSize: '0.72rem', color: '#9eb6d6' }}>{d.country}</div>
                  </div>
                  <span className={`status-badge status-${d.status.replace(/\s+/g, '-')}`}>{d.status}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </motion.section>
  );
}
