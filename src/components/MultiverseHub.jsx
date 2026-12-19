import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Html, Line, Sparkles } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, CheckCircle2, Sparkles as SparkleIcon } from 'lucide-react';
import * as THREE from 'three';
import { PLANETS, PLANET_CONNECTIONS } from '../data/multiverseData';
import { ErrorBoundary } from './ErrorBoundary';

function PlanetMesh({ planet, isHovered, isExplored, onHover, onSelect }) {
  const meshRef = useRef();
  const ringRef = useRef();

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * (isHovered ? 0.55 : 0.18);
      const targetScale = isHovered ? 1.16 : 1.0;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.25;
    }
  });

  return (
    <group position={planet.position}>
      <group
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = 'pointer';
          onHover(planet);
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
          onHover(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(planet);
        }}
      >
        {/* Core sphere */}
        <mesh>
          <sphereGeometry args={[planet.radius, 36, 36]} />
          <meshStandardMaterial
            color={planet.color}
            emissive={planet.emissive}
            emissiveIntensity={isHovered ? 0.65 : 0.28}
            roughness={planet.style === 'crystal' ? 0.2 : 0.45}
            metalness={planet.style === 'core' ? 0.45 : 0.22}
          />
        </mesh>

        {/* Distinct planet styling overlay */}
        {(planet.style === 'wireframe' || planet.style === 'runic') && (
          <mesh scale={1.06}>
            <icosahedronGeometry args={[planet.radius, 1]} />
            <meshBasicMaterial color={planet.atmosphere} wireframe transparent opacity={0.45} />
          </mesh>
        )}

        {planet.style === 'striped' && (
          <mesh rotation={[0.2, 0, 0.35]}>
            <torusGeometry args={[planet.radius * 1.01, 0.08, 10, 40]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        )}

        {/* Atmospheric glow shell */}
        <mesh scale={isHovered ? 1.32 : 1.2}>
          <sphereGeometry args={[planet.radius, 24, 24]} />
          <meshBasicMaterial
            color={planet.atmosphere}
            transparent
            opacity={isHovered ? 0.26 : 0.14}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Orbital ring */}
        {planet.hasRings && (
          <mesh ref={ringRef} rotation={[Math.PI * 0.42, 0.18, 0]}>
            <torusGeometry args={[planet.radius * 1.48, 0.055, 10, 64]} />
            <meshStandardMaterial
              color={planet.ringColor}
              emissive={planet.ringColor}
              emissiveIntensity={0.65}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        )}
      </group>

      {/* Floating holographic planet label */}
      <Html
        position={[0, planet.radius + 0.62, 0]}
        center
        distanceFactor={15}
        style={{ pointerEvents: 'auto' }}
      >
        <button
          type="button"
          className="planet-label-chip"
          style={{ '--planet-accent': planet.accent }}
          onClick={() => onSelect(planet)}
          onMouseEnter={() => onHover(planet)}
          onMouseLeave={() => onHover(null)}
        >
          <span className="planet-num">{planet.number}</span>
          <span>{planet.shortName}</span>
          {isExplored && <CheckCircle2 size={12} color="#34d399" />}
        </button>
      </Html>
    </group>
  );
}

function CosmicPathways() {
  const curves = useMemo(() => {
    const planetMap = Object.fromEntries(PLANETS.map((p) => [p.id, p]));
    return PLANET_CONNECTIONS.map(([aId, bId], idx) => {
      const a = new THREE.Vector3(...planetMap[aId].position);
      const b = new THREE.Vector3(...planetMap[bId].position);
      const mid = a.clone().lerp(b, 0.5);
      mid.y += idx % 2 === 0 ? 0.9 : -0.7;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      return { id: `${aId}-${bId}`, points: curve.getPoints(32), color: planetMap[bId].accent };
    });
  }, []);

  return (
    <group>
      {curves.map((c) => (
        <Line
          key={c.id}
          points={c.points}
          color={c.color}
          lineWidth={1.3}
          transparent
          opacity={0.42}
          dashed
          dashSize={0.35}
          gapSize={0.2}
        />
      ))}
    </group>
  );
}

export function MultiverseHub({
  exploredWorlds = [],
  onSelectPlanet,
  webglSupported,
  reducedMotion,
}) {
  const [hoveredPlanet, setHoveredPlanet] = useState(null);

  return (
    <div className="multiverse-hub-shell" aria-label="AlgoMas 3D Multiverse Hub">
      {webglSupported ? (
        <ErrorBoundary fallback={null}>
          <Canvas camera={{ position: [0, 4.8, 15.5], fov: 46 }} dpr={[1, 1.8]}>
            <color attach="background" args={['#020714']} />
            <ambientLight intensity={0.48} color="#b8d5ff" />
            <directionalLight position={[12, 10, 8]} intensity={1.25} color="#fff3d1" />
            <pointLight position={[0, 0, 0]} intensity={4} distance={18} color="#38bdf8" />
            <Stars radius={65} depth={30} count={2400} factor={3.2} saturation={0.25} fade speed={reducedMotion ? 0 : 0.45} />
            <Sparkles count={70} scale={[22, 12, 18]} size={2} speed={0.25} color="#ffe38a" />

            <CosmicPathways />

            {PLANETS.map((planet) => (
              <PlanetMesh
                key={planet.id}
                planet={planet}
                isHovered={hoveredPlanet?.id === planet.id}
                isExplored={exploredWorlds.includes(planet.id)}
                onHover={setHoveredPlanet}
                onSelect={onSelectPlanet}
              />
            ))}

            <OrbitControls
              enablePan={false}
              minDistance={8}
              maxDistance={24}
              autoRotate={!reducedMotion && !hoveredPlanet}
              autoRotateSpeed={0.32}
            />
          </Canvas>
        </ErrorBoundary>
      ) : (
        <div
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '6rem 1.5rem 3rem',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', width: 'min(94vw, 960px)' }}>
            {PLANETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className="glass-panel-gold"
                style={{ padding: '1.2rem', textAlign: 'left', borderColor: p.accent }}
                onClick={() => onSelectPlanet(p)}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: p.accent }}>
                  WORLD {p.number}
                </span>
                <div style={{ fontFamily: 'var(--font-scifi)', fontSize: '0.96rem', color: '#fff', margin: '0.35rem 0' }}>
                  {p.name}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#c8d7ee' }}>{p.tagline}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Left quick-warp rail */}
      <aside className="hub-quick-rail" aria-label="Quick warp to planets">
        {PLANETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className="hub-rail-btn"
            onMouseEnter={() => setHoveredPlanet(p)}
            onMouseLeave={() => setHoveredPlanet(null)}
            onClick={() => onSelectPlanet(p)}
          >
            <span className="hub-rail-dot" style={{ background: p.accent, color: p.accent }} />
            <span>{p.shortName}</span>
            {exploredWorlds.includes(p.id) && <CheckCircle2 size={12} color="#34d399" />}
          </button>
        ))}
      </aside>

      {/* Bottom hover preview card */}
      <AnimatePresence>
        {hoveredPlanet ? (
          <motion.div
            key={hoveredPlanet.id}
            className="planet-preview-card glass-panel-gold"
            initial={{ opacity: 0, y: 18, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 14, x: '-50%' }}
            transition={{ duration: 0.2 }}
            style={{ borderColor: hoveredPlanet.accent }}
          >
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.72rem', color: hoveredPlanet.accent, marginBottom: 4 }}>
                WORLD {hoveredPlanet.number} • +{hoveredPlanet.xp} XP
              </div>
              <h2 style={{ fontFamily: 'var(--font-scifi)', fontSize: '1.08rem', color: '#fff' }}>
                {hoveredPlanet.name}
              </h2>
              <p style={{ fontSize: '0.84rem', color: '#cfe0f5', marginTop: 4 }}>
                {hoveredPlanet.description}
              </p>
            </div>
            <button
              type="button"
              className="btn-magic"
              style={{ padding: '0.68rem 1.25rem', fontSize: '0.84rem' }}
              onClick={() => onSelectPlanet(hoveredPlanet)}
            >
              <span>Explore</span>
              <ArrowRight size={15} />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="hint"
            className="planet-preview-card glass-panel"
            initial={{ opacity: 0, x: '-50%' }}
            animate={{ opacity: 1, x: '-50%' }}
            exit={{ opacity: 0, x: '-50%' }}
            style={{ justifyContent: 'center', padding: '0.72rem 1.35rem', width: 'auto' }}
          >
            <SparkleIcon size={15} color="#ffe08a" />
            <span style={{ fontSize: '0.84rem', color: '#d8e9ff' }}>
              Drag to orbit • Scroll to zoom • Click any glowing planet to open its portal
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
