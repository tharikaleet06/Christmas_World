import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { motion } from 'framer-motion';
import { Play, Pause, ArrowUpCircle, Gift, PackagePlus, Factory } from 'lucide-react';
import { WORKSHOP_TOYS, INITIAL_ELVES } from '../data/northPoleData';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { soundEngine } from '../utils/soundEngine';

function Workshop3DScene({ isRunning, machineLevel, activeToyColor }) {
  const giftsRef = useRef();
  const elvesRef = useRef();

  useFrame(({ clock }, delta) => {
    if (giftsRef.current && isRunning) {
      const speed = 1.15 + machineLevel * 0.28;
      giftsRef.current.children.forEach((box) => {
        box.position.x += delta * speed;
        if (box.position.x > 4.2) box.position.x = -4.2;
      });
    }
    if (elvesRef.current) {
      const t = clock.getElapsedTime();
      elvesRef.current.children.forEach((elf, i) => {
        elf.position.y = isRunning ? Math.abs(Math.sin(t * 4.5 + i)) * 0.14 : 0;
      });
    }
  });

  return (
    <group>
      <color attach="background" args={['#091428']} />
      <ambientLight intensity={0.62} />
      <directionalLight position={[6, 10, 6]} intensity={1.35} color="#fff1c4" />
      <pointLight position={[-3, 3.2, 2]} intensity={3.2} distance={10} color="#ffd570" />
      <pointLight position={[3.2, 2.8, 2]} intensity={2.4} distance={9} color="#38bdf8" />

      {/* Workshop warm wood floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial color="#3c2618" roughness={0.85} />
      </mesh>

      {/* Main Conveyor Belt */}
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[9.2, 0.3, 1.35]} />
        <meshStandardMaterial color="#1f2937" metalness={0.55} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <boxGeometry args={[9.1, 0.06, 1.05]} />
        <meshStandardMaterial color="#374151" />
      </mesh>

      {/* Toy Manufacturing Machine (Left) */}
      <group position={[-3.2, 0, -0.1]}>
        <mesh position={[0, 1.55, 0]}>
          <boxGeometry args={[1.65, 2.4, 2.2]} />
          <meshStandardMaterial color="#7d1f2b" metalness={0.35} roughness={0.45} />
        </mesh>
        <mesh position={[0, 2.85, 0]}>
          <cylinderGeometry args={[0.35, 0.45, 0.6, 12]} />
          <meshStandardMaterial color="#f5c542" metalness={0.82} roughness={0.22} />
        </mesh>
      </group>

      {/* Wrapping Station (Right) */}
      <group position={[3.2, 0, -0.1]}>
        <mesh position={[0, 1.4, 0]}>
          <boxGeometry args={[1.55, 2.0, 2.0]} />
          <meshStandardMaterial color="#145a3d" metalness={0.35} roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.52, 0]}>
          <octahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color="#ffe38a" emissive="#f5c542" emissiveIntensity={1.4} />
        </mesh>
      </group>

      {/* Moving Presents on the Belt */}
      <group ref={giftsRef} position={[0, 0.98, 0]}>
        {[-3.2, -1.6, 0, 1.6, 3.2].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            <mesh>
              <boxGeometry args={[0.52, 0.46, 0.52]} />
              <meshStandardMaterial color={idx % 2 === 0 ? activeToyColor : '#f5c542'} roughness={0.35} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.54, 0.48, 0.12]} />
              <meshStandardMaterial color="#fff8dc" metalness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Animated Elves working along the conveyor */}
      <group ref={elvesRef}>
        {[-1.5, 0, 1.5].map((ex, i) => (
          <group key={i} position={[ex, 0, -1.55]}>
            <mesh position={[0, 0.36, 0]}>
              <coneGeometry args={[0.24, 0.65, 8]} />
              <meshStandardMaterial color={i === 1 ? '#e63946' : '#10b981'} />
            </mesh>
            <mesh position={[0, 0.78, 0]}>
              <sphereGeometry args={[0.16, 10, 10]} />
              <meshStandardMaterial color="#f6d5b8" />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
              <coneGeometry args={[0.18, 0.3, 8]} />
              <meshStandardMaterial color="#dc2626" />
            </mesh>
          </group>
        ))}
      </group>

      <OrbitControls enablePan={false} minDistance={5} maxDistance={13} maxPolarAngle={Math.PI * 0.47} />
    </group>
  );
}

export function SantasWorkshop({ webglSupported, onWrapGift, showToast }) {
  const [selectedToyId, setSelectedToyId] = useState(WORKSHOP_TOYS[0].id);
  const [elves, setElves] = useState(INITIAL_ELVES);
  const [isRunning, setIsRunning] = useState(true);
  const [machineLevel, setMachineLevel] = useState(1);
  const [materials, setMaterials] = useState({ wood: 45, fabric: 38, dust: 50, paper: 40 });
  const [progress, setProgress] = useState(25);
  const [completedToys, setCompletedToys] = useState(14);
  const [wrappedGifts, setWrappedGifts] = useState(42);

  const toy = WORKSHOP_TOYS.find((t) => t.id === selectedToyId) || WORKSHOP_TOYS[0];
  const assignedCount = elves.filter((e) => e.station !== 'Idle').length;
  const speedMultiplier = (1 + machineLevel * 0.32) * (0.65 + assignedCount * 0.28);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + (4.5 * speedMultiplier) / toy.buildSec;
        if (next >= 100) {
          setCompletedToys((c) => c + 1);
          setMaterials((m) => ({
            wood: Math.max(0, m.wood - toy.wood),
            fabric: Math.max(0, m.fabric - toy.fabric),
            dust: Math.max(0, m.dust - toy.dust),
            paper: m.paper,
          }));
          soundEngine.playSparkle();
          return 0;
        }
        return next;
      });
    }, 220);
    return () => clearInterval(timer);
  }, [isRunning, speedMultiplier, toy]);

  const cycleStation = (elfId) => {
    const stations = ['Assembly', 'Painting', 'Wrapping', 'Idle'];
    setElves((prev) =>
      prev.map((e) =>
        e.id === elfId
          ? { ...e, station: stations[(stations.indexOf(e.station) + 1) % stations.length] }
          : e
      )
    );
    soundEngine.playSparkle();
  };

  const handleWrap = () => {
    if (completedToys <= 0 || materials.paper <= 0) {
      showToast?.('Craft a toy or restock wrapping paper first!');
      return;
    }
    setCompletedToys((c) => c - 1);
    setWrappedGifts((g) => g + 1);
    setMaterials((m) => ({ ...m, paper: Math.max(0, m.paper - 1) }));
    soundEngine.playGiftOpen();
    onWrapGift?.();
  };

  const handleUpgrade = () => {
    if (machineLevel >= 5) return;
    setMachineLevel((l) => l + 1);
    soundEngine.playStarPlaced();
    showToast?.(`Upgraded factory machines to Level ${machineLevel + 1}! ⚡`);
  };

  return (
    <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
      <div className="mod-header">
        <div>
          <h1 className="mod-title">Santa’s Workshop</h1>
          <p className="mod-sub">Interactive 3D toy factory — assign elves, craft toys, upgrade machines & wrap gifts.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn-magic" onClick={() => setIsRunning((r) => !r)}>
            {isRunning ? <Pause size={16} /> : <Play size={16} />}
            <span>{isRunning ? 'Pause Line' : 'Start Line'}</span>
          </button>
          <button type="button" className="btn-festive" onClick={handleWrap}>
            <Gift size={16} /> Wrap Completed Gift ({completedToys})
          </button>
        </div>
      </div>

      <div className="workshop-grid">
        <div className="workshop-canvas-box glass-panel-gold">
          {webglSupported ? (
            <ErrorBoundary fallback={<div style={{ padding: '2rem' }}>3D Workshop unavailable</div>}>
              <Canvas camera={{ position: [0, 3.6, 8.2], fov: 46 }} dpr={[1, 1.8]}>
                <Workshop3DScene
                  isRunning={isRunning}
                  machineLevel={machineLevel}
                  activeToyColor={toy.color}
                />
              </Canvas>
            </ErrorBoundary>
          ) : (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#cfe0f5' }}>
              Workshop running in lightweight mode — manage production on the right panel!
            </div>
          )}
          <div className="canvas-hint-chip">
            <Factory size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />
            Machine Lv.{machineLevel} • Speed {speedMultiplier.toFixed(1)}x • Wrapped Today: {wrappedGifts}
          </div>
        </div>

        <aside className="glass-panel-gold" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          {/* Production Progress Board */}
          <div>
            <div className="control-group-title" style={{ marginBottom: 6 }}>
              <span>Manufacturing: {toy.name}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="progress-track" style={{ marginTop: 0 }}>
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>

          {/* Toy Selector */}
          <div>
            <div className="control-group-title" style={{ marginBottom: 6 }}><span>Select Toy</span></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
              {WORKSHOP_TOYS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`btn-ghost ${selectedToyId === item.id ? 'active' : ''}`}
                  style={{ fontSize: '0.75rem', padding: '0.45rem 0.55rem' }}
                  onClick={() => {
                    setSelectedToyId(item.id);
                    setProgress(0);
                  }}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          {/* Materials & Restock */}
          <div>
            <div className="control-group-title" style={{ marginBottom: 6 }}>
              <span>Materials</span>
              <button
                type="button"
                style={{ color: '#6ee7b7', fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: 3 }}
                onClick={() => {
                  setMaterials({ wood: 60, fabric: 60, dust: 60, paper: 60 });
                  soundEngine.playSparkle();
                  showToast?.('Workshop materials restocked to full! 📦');
                }}
              >
                <PackagePlus size={13} /> Restock
              </button>
            </div>
            <div className="material-row">
              <div className="material-chip"><strong>{materials.wood}</strong>Wood</div>
              <div className="material-chip"><strong>{materials.fabric}</strong>Fabric</div>
              <div className="material-chip"><strong>{materials.dust}</strong>Magic</div>
              <div className="material-chip"><strong>{materials.paper}</strong>Paper</div>
            </div>
          </div>

          {/* Elf Assignments */}
          <div>
            <div className="control-group-title" style={{ marginBottom: 6 }}><span>Elf Workstations (tap to assign)</span></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.42rem' }}>
              {elves.map((elf) => (
                <button
                  key={elf.id}
                  type="button"
                  className="btn-ghost"
                  style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '0.5rem 0.65rem', gap: 2 }}
                  onClick={() => cycleStation(elf.id)}
                >
                  <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{elf.avatar} {elf.name}</span>
                  <span style={{ fontSize: '0.68rem', color: elf.station === 'Idle' ? '#94a3b8' : '#6ee7b7' }}>
                    {elf.station}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button type="button" className="btn-magic" onClick={handleUpgrade} disabled={machineLevel >= 5}>
            <ArrowUpCircle size={16} />
            <span>{machineLevel >= 5 ? 'Machines Max Level (5)' : `Upgrade Machines (Lv.${machineLevel} → ${machineLevel + 1})`}</span>
          </button>
        </aside>
      </div>
    </motion.section>
  );
}
