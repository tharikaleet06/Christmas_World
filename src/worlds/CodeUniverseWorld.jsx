import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Code2, Play, Shuffle, Snowflake, TreePine, BarChart3 } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

function buildKochPoints(depth) {
  const size = 210;
  const h = (size * Math.sqrt(3)) / 2;
  let pts = [
    [160, 42],
    [160 + size / 2, 42 + h],
    [160 - size / 2, 42 + h],
    [160, 42],
  ];

  for (let d = 0; d < depth; d++) {
    const next = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i];
      const [x2, y2] = pts[i + 1];
      const dx = (x2 - x1) / 3;
      const dy = (y2 - y1) / 3;
      const p1 = [x1 + dx, y1 + dy];
      const p3 = [x1 + 2 * dx, y1 + 2 * dy];
      const angle = -Math.PI / 3;
      const px = p1[0] + dx * Math.cos(angle) - dy * Math.sin(angle);
      const py = p1[1] + dx * Math.sin(angle) + dy * Math.cos(angle);
      next.push([x1, y1], p1, [px, py], p3);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
  }
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
}

function buildTreeBranches(depth, angleDeg) {
  const branches = [];
  const rad = (angleDeg * Math.PI) / 180;
  function grow(x, y, len, angle, d) {
    if (d === 0) return;
    const x2 = x + Math.sin(angle) * len;
    const y2 = y - Math.cos(angle) * len;
    branches.push({ x1: x, y1: y, x2, y2, depth: d });
    grow(x2, y2, len * 0.72, angle - rad, d - 1);
    grow(x2, y2, len * 0.72, angle + rad, d - 1);
  }
  grow(160, 290, 62, 0, depth);
  return branches;
}

const randomBars = () =>
  Array.from({ length: 18 }, (_, i) => 22 + ((i * 37) % 100))
    .map((v) => ({ v, r: Math.random() }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.v);

export function CodeUniverseWorld({ onExperiment }) {
  const [lab, setLab] = useState('sort'); // 'sort' | 'fractal' | 'tree'
  const [depth, setDepth] = useState(3);
  const [treeAngle, setTreeAngle] = useState(26);
  const [bars, setBars] = useState(() => randomBars());
  const [activeIndices, setActiveIndices] = useState([]);
  const [sorting, setSorting] = useState(false);
  const [algo, setAlgo] = useState('bubble');
  const stopRef = useRef(false);

  const kochPoints = useMemo(() => buildKochPoints(depth), [depth]);
  const treeBranches = useMemo(() => buildTreeBranches(Math.min(depth + 3, 8), treeAngle), [depth, treeAngle]);

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const runSort = async () => {
    if (sorting) return;
    setSorting(true);
    stopRef.current = false;
    onExperiment?.();
    const arr = [...bars];

    const chime = (val) => {
      soundEngine.playChime([280 + val * 5.2], 0.01);
    };

    if (algo === 'bubble') {
      for (let i = 0; i < arr.length; i++) {
        for (let j = 0; j < arr.length - i - 1; j++) {
          if (stopRef.current) break;
          setActiveIndices([j, j + 1]);
          if (arr[j] > arr[j + 1]) {
            [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
            setBars([...arr]);
            chime(arr[j]);
          }
          await sleep(42);
        }
      }
    } else if (algo === 'insertion') {
      for (let i = 1; i < arr.length; i++) {
        const key = arr[i];
        let j = i - 1;
        while (j >= 0 && arr[j] > key && !stopRef.current) {
          setActiveIndices([j, j + 1]);
          arr[j + 1] = arr[j];
          j--;
          setBars([...arr]);
          chime(key);
          await sleep(48);
        }
        arr[j + 1] = key;
        setBars([...arr]);
      }
    } else {
      async function quickSort(low, high) {
        if (low >= high || stopRef.current) return;
        const pivot = arr[high];
        let i = low;
        for (let j = low; j < high; j++) {
          setActiveIndices([j, high]);
          if (arr[j] < pivot) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            i++;
            setBars([...arr]);
            chime(arr[j]);
          }
          await sleep(50);
        }
        [arr[i], arr[high]] = [arr[high], arr[i]];
        setBars([...arr]);
        await quickSort(low, i - 1);
        await quickSort(i + 1, high);
      }
      await quickSort(0, arr.length - 1);
    }

    setActiveIndices([]);
    setSorting(false);
    soundEngine.playStarPlaced();
  };

  return (
    <motion.section
      className="world-stage"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
    >
      <div className="section-header">
        <span className="world-eyebrow" style={{ color: '#6ee7b7', borderColor: 'rgba(52,211,153,0.45)', background: 'rgba(16,185,129,0.14)' }}>
          <Code2 size={13} /> World 03 • Creative Coding Lab
        </span>
        <h1 className="section-title">Christmas Code Universe</h1>
        <p className="section-subtitle">
          Play with musical sorting algorithms, recursive Koch snowflakes, and procedural L-system evergreens.
        </p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.25rem' }}>
        <div className="mode-tabs">
          <button type="button" className={`mode-tab-btn ${lab === 'sort' ? 'active' : ''}`} onClick={() => setLab('sort')}>
            <BarChart3 size={15} /> Sorting Lights
          </button>
          <button type="button" className={`mode-tab-btn ${lab === 'fractal' ? 'active' : ''}`} onClick={() => { setLab('fractal'); onExperiment?.(); }}>
            <Snowflake size={15} /> Koch Snowflake
          </button>
          <button type="button" className={`mode-tab-btn ${lab === 'tree' ? 'active' : ''}`} onClick={() => { setLab('tree'); onExperiment?.(); }}>
            <TreePine size={15} /> L-System Pine
          </button>
        </div>
      </div>

      <div className="code-lab-grid">
        <div className="glass-panel-gold" style={{ padding: '1.4rem' }}>
          {lab === 'sort' && (
            <div className="sort-stage">
              {bars.map((val, idx) => {
                const isActive = activeIndices.includes(idx);
                return (
                  <div
                    key={idx}
                    className="sort-bar"
                    style={{
                      height: `${(val / 122) * 100}%`,
                      background: isActive
                        ? 'linear-gradient(180deg, #ffe79e, #f59e0b)'
                        : idx % 2 === 0
                          ? 'linear-gradient(180deg, #34d399, #065f46)'
                          : 'linear-gradient(180deg, #f87171, #991b1b)',
                      boxShadow: isActive ? '0 0 18px #f5c542' : 'none',
                    }}
                  />
                );
              })}
            </div>
          )}

          {lab === 'fractal' && (
            <svg viewBox="0 0 320 300" style={{ width: '100%', maxHeight: 330 }}>
              <polygon
                points={kochPoints}
                fill="rgba(56, 189, 248, 0.16)"
                stroke="#7dd3fc"
                strokeWidth={depth >= 4 ? '1.1' : '1.8'}
              />
            </svg>
          )}

          {lab === 'tree' && (
            <svg viewBox="0 0 320 310" style={{ width: '100%', maxHeight: 330 }}>
              {treeBranches.map((b, idx) => (
                <line
                  key={idx}
                  x1={b.x1}
                  y1={b.y1}
                  x2={b.x2}
                  y2={b.y2}
                  stroke={b.depth <= 2 ? '#ffe08a' : '#34d399'}
                  strokeWidth={Math.max(1, b.depth * 0.9)}
                  strokeLinecap="round"
                />
              ))}
            </svg>
          )}
        </div>

        <aside className="glass-panel-gold" style={{ padding: '1.4rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="control-group-title" style={{ marginBottom: 0 }}>
            <span>Parameters</span>
          </div>

          {lab === 'sort' ? (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {[
                  ['bubble', 'Bubble Sort'],
                  ['insertion', 'Insertion Sort'],
                  ['quick', 'Quick Sort'],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={`btn-ghost ${algo === id ? 'active' : ''}`}
                    style={{ fontSize: '0.8rem', padding: '0.48rem 0.85rem' }}
                    onClick={() => setAlgo(id)}
                    disabled={sorting}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button type="button" className="btn-magic" onClick={runSort} disabled={sorting}>
                <Play size={16} />
                <span>{sorting ? 'Sorting…' : 'Run Visualizer'}</span>
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  stopRef.current = true;
                  setBars(randomBars());
                  setActiveIndices([]);
                  setSorting(false);
                }}
              >
                <Shuffle size={16} />
                <span>Shuffle Lights</span>
              </button>
            </>
          ) : (
            <>
              <div>
                <label style={{ fontSize: '0.84rem', color: '#ffe38a', display: 'block', marginBottom: 6 }}>
                  Recursion Depth: <strong>{depth}</strong>
                </label>
                <input
                  type="range"
                  min={lab === 'fractal' ? 0 : 1}
                  max={lab === 'fractal' ? 4 : 5}
                  value={depth}
                  onChange={(e) => setDepth(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#34d399' }}
                />
              </div>
              {lab === 'tree' && (
                <div>
                  <label style={{ fontSize: '0.84rem', color: '#ffe38a', display: 'block', marginBottom: 6 }}>
                    Branch Angle: <strong>{treeAngle}°</strong>
                  </label>
                  <input
                    type="range"
                    min="14"
                    max="48"
                    value={treeAngle}
                    onChange={(e) => setTreeAngle(Number(e.target.value))}
                    style={{ width: '100%', accentColor: '#f5c542' }}
                  />
                </div>
              )}
            </>
          )}
        </aside>
      </div>
    </motion.section>
  );
}
