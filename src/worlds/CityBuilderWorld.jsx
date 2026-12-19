import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import { motion } from 'framer-motion';
import { Hammer, Save, Trash2, Sparkles } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { saveCreationToBackend } from '../utils/apiClient';
import { soundEngine } from '../utils/soundEngine';
import { ErrorBoundary } from '../components/ErrorBoundary';

const GRID_SIZE = 7;

const TOOLS = [
  { id: 'cottage', label: 'Cottage', icon: '🏠' },
  { id: 'pine', label: 'Pine Tree', icon: '🌲' },
  { id: 'grandTree', label: 'Star Tree', icon: '🎄' },
  { id: 'snowman', label: 'Snowman', icon: '⛄' },
  { id: 'lamp', label: 'Lantern', icon: '💡' },
  { id: 'gift', label: 'Gift Box', icon: '🎁' },
  { id: 'ice', label: 'Ice Pond', icon: '🧊' },
  { id: 'erase', label: 'Remove', icon: '🧹' },
];

const STARTER_VILLAGE = {
  '3,3': 'grandTree',
  '1,2': 'cottage',
  '5,2': 'cottage',
  '2,4': 'snowman',
  '4,4': 'gift',
  '2,2': 'lamp',
  '4,2': 'lamp',
  '0,0': 'pine',
  '6,0': 'pine',
  '0,6': 'pine',
  '6,6': 'pine',
  '3,5': 'ice',
};

function VoxelItem({ type }) {
  switch (type) {
    case 'cottage':
      return (
        <group>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.72, 0.56, 0.66]} />
            <meshStandardMaterial color="#e8d4b5" />
          </mesh>
          <mesh position={[0, 0.72, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.62, 0.42, 4]} />
            <meshStandardMaterial color="#b91c2c" />
          </mesh>
          <mesh position={[0, 0.28, 0.34]}>
            <planeGeometry args={[0.24, 0.22]} />
            <meshBasicMaterial color="#ffe085" />
          </mesh>
        </group>
      );
    case 'pine':
      return (
        <group>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.07, 0.09, 0.32, 6]} />
            <meshStandardMaterial color="#4e2e1a" />
          </mesh>
          <mesh position={[0, 0.52, 0]}>
            <coneGeometry args={[0.36, 0.65, 8]} />
            <meshStandardMaterial color="#145a3d" />
          </mesh>
          <mesh position={[0, 0.88, 0]}>
            <coneGeometry args={[0.24, 0.48, 8]} />
            <meshStandardMaterial color="#1d7d54" />
          </mesh>
        </group>
      );
    case 'grandTree':
      return (
        <group>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.1, 0.13, 0.44, 8]} />
            <meshStandardMaterial color="#4e2e1a" />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <coneGeometry args={[0.45, 0.9, 10]} />
            <meshStandardMaterial color="#0f4730" />
          </mesh>
          <mesh position={[0, 1.25, 0]}>
            <coneGeometry args={[0.32, 0.7, 10]} />
            <meshStandardMaterial color="#1a6e4b" />
          </mesh>
          <mesh position={[0, 1.72, 0]}>
            <octahedronGeometry args={[0.15, 0]} />
            <meshStandardMaterial color="#ffe38a" emissive="#f5c542" emissiveIntensity={1.6} />
          </mesh>
          <pointLight position={[0, 1.6, 0]} intensity={2.6} distance={4.5} color="#ffd966" />
        </group>
      );
    case 'snowman':
      return (
        <group>
          <mesh position={[0, 0.18, 0]}>
            <sphereGeometry args={[0.22, 12, 12]} />
            <meshStandardMaterial color="#f5f9ff" />
          </mesh>
          <mesh position={[0, 0.46, 0]}>
            <sphereGeometry args={[0.15, 12, 12]} />
            <meshStandardMaterial color="#f5f9ff" />
          </mesh>
          <mesh position={[0, 0.65, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 0.16, 8]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
      );
    case 'lamp':
      return (
        <group>
          <mesh position={[0, 0.36, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 0.72, 6]} />
            <meshStandardMaterial color="#1f2937" metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.76, 0]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshBasicMaterial color="#ffe49e" />
          </mesh>
          <pointLight position={[0, 0.78, 0]} intensity={1.8} distance={3.2} color="#ffd570" />
        </group>
      );
    case 'gift':
      return (
        <group>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[0.38, 0.36, 0.38]} />
            <meshStandardMaterial color="#e63946" />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[0.4, 0.38, 0.1]} />
            <meshStandardMaterial color="#f5c542" metalness={0.7} />
          </mesh>
        </group>
      );
    case 'ice':
      return (
        <mesh position={[0, 0.02, 0]}>
          <boxGeometry args={[0.92, 0.04, 0.92]} />
          <meshStandardMaterial color="#7dd3fc" metalness={0.45} roughness={0.12} />
        </mesh>
      );
    default:
      return null;
  }
}

export function CityBuilderWorld({ webglSupported, playerId, onSaveVillage, showToast }) {
  const [savedGrid, setSavedGrid] = useLocalStorage('algomas-city-grid-v1', STARTER_VILLAGE);
  const [grid, setGrid] = useState(savedGrid || STARTER_VILLAGE);
  const [activeTool, setActiveTool] = useState('cottage');
  const [cityName, setCityName] = useState('Aurora Hollow');

  const handleTileClick = (r, c) => {
    const key = `${r},${c}`;
    setGrid((prev) => {
      const next = { ...prev };
      if (activeTool === 'erase') {
        delete next[key];
      } else {
        next[key] = activeTool;
      }
      return next;
    });
    soundEngine.playSparkle();
  };

  const handleAutoGenerate = () => {
    const generated = { '3,3': 'grandTree' };
    const options = ['cottage', 'pine', 'snowman', 'lamp', 'gift', 'ice'];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (r === 3 && c === 3) continue;
        if (Math.random() < 0.42) {
          generated[`${r},${c}`] = options[Math.floor(Math.random() * options.length)];
        }
      }
    }
    setGrid(generated);
    soundEngine.playChime([523.25, 659.25, 783.99], 0.05);
    showToast?.('Generated a sparkling new winter village!');
  };

  const handleSave = async () => {
    setSavedGrid(grid);
    await saveCreationToBackend(playerId, 'city', cityName || 'My Village', grid);
    soundEngine.playStarPlaced();
    onSaveVillage?.();
  };

  const offset = (GRID_SIZE - 1) / 2;

  return (
    <motion.section
      className="world-stage"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
    >
      <div className="section-header">
        <span className="world-eyebrow" style={{ color: '#bfdbfe', borderColor: 'rgba(96,165,250,0.45)', background: 'rgba(29,78,216,0.18)' }}>
          <Hammer size={13} /> World 05 • 3D Sandbox
        </span>
        <h1 className="section-title">Christmas City Builder</h1>
        <p className="section-subtitle">
          Click any snowy tile on your floating island to sculpt cottages, lanterns, pines, ice ponds, and grand star trees.
        </p>
      </div>

      <div className="city-builder-grid">
        <div className="city-canvas-wrap glass-panel-gold">
          {webglSupported ? (
            <ErrorBoundary fallback={<div style={{ padding: '2rem', textAlign: 'center' }}>WebGL required for 3D Builder</div>}>
              <Canvas camera={{ position: [6.8, 6.4, 7.6], fov: 44 }}>
                <color attach="background" args={['#061329']} />
                <ambientLight intensity={0.62} />
                <directionalLight position={[8, 12, 6]} intensity={1.3} color="#fff2c8" />
                <Stars radius={32} depth={14} count={600} factor={2.5} fade />

                {/* Floating island base */}
                <mesh position={[0, -0.42, 0]}>
                  <boxGeometry args={[GRID_SIZE + 0.5, 0.72, GRID_SIZE + 0.5]} />
                  <meshStandardMaterial color="#1e3a5f" roughness={0.8} />
                </mesh>

                {/* 7x7 interactive snowy tiles */}
                {Array.from({ length: GRID_SIZE }).map((_, r) =>
                  Array.from({ length: GRID_SIZE }).map((__, c) => {
                    const key = `${r},${c}`;
                    const item = grid[key];
                    return (
                      <group key={key} position={[c - offset, 0, r - offset]}>
                        <mesh
                          position={[0, -0.02, 0]}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTileClick(r, c);
                          }}
                          onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
                          onPointerOut={() => { document.body.style.cursor = 'auto'; }}
                        >
                          <boxGeometry args={[0.96, 0.12, 0.96]} />
                          <meshStandardMaterial color={(r + c) % 2 === 0 ? '#eef5ff' : '#dce8fb'} roughness={0.85} />
                        </mesh>
                        {item && (
                          <group
                            position={[0, 0.04, 0]}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTileClick(r, c);
                            }}
                          >
                            <VoxelItem type={item} />
                          </group>
                        )}
                      </group>
                    );
                  })
                )}

                <OrbitControls enablePan={false} minDistance={6} maxDistance={16} maxPolarAngle={Math.PI * 0.46} />
              </Canvas>
            </ErrorBoundary>
          ) : (
            <div style={{ padding: '3rem', textAlign: 'center', color: '#cfe0f5' }}>
              WebGL is unavailable on this device. Switch to another browser to sculpt in 3D!
            </div>
          )}
          <div className="canvas-hint-chip">Click any tile to place • Drag to orbit</div>
        </div>

        <aside className="glass-panel-gold" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#ffe38a', marginBottom: 6 }}>
              Village Name
            </label>
            <input
              type="text"
              value={cityName}
              onChange={(e) => setCityName(e.target.value)}
              style={{
                width: '100%',
                padding: '0.68rem 0.9rem',
                borderRadius: 12,
                background: 'rgba(4,10,24,0.82)',
                border: '1px solid rgba(96,165,250,0.35)',
                color: '#fff',
              }}
            />
          </div>

          <div className="control-group-title" style={{ marginBottom: 0 }}>
            <span>Build Tools</span>
          </div>
          <div className="tool-palette-grid">
            {TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`tool-btn ${activeTool === t.id ? 'active' : ''}`}
                onClick={() => setActiveTool(t.id)}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          <button type="button" className="btn-magic" onClick={handleAutoGenerate}>
            <Sparkles size={16} /> Auto-Generate Village
          </button>
          <button type="button" className="btn-festive" onClick={handleSave}>
            <Save size={16} /> Save Creation
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              setGrid({});
              showToast?.('Cleared island snowfield.');
            }}
          >
            <Trash2 size={16} /> Clear Grid
          </button>

          <div style={{ fontSize: '0.8rem', color: '#c8d7ee' }}>
            Placed structures: <strong style={{ color: '#ffe38a' }}>{Object.keys(grid).length}</strong>
          </div>
        </aside>
      </div>
    </motion.section>
  );
}
