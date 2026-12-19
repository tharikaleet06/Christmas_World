import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { Sparkles as SparkleIcon } from 'lucide-react';
import { ErrorBoundary } from './ErrorBoundary';

function DistantChristmasPlanet({ warping }) {
  const planetRef = useRef();
  const ringRef = useRef();
  const auroraRef = useRef();
  const sleighRef = useRef();

  useFrame(({ camera, clock }, delta) => {
    const t = clock.getElapsedTime();
    if (planetRef.current) {
      planetRef.current.rotation.y += delta * 0.14;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = Math.sin(t * 0.35) * 0.08 + 0.35;
    }
    if (auroraRef.current) {
      auroraRef.current.rotation.y = -t * 0.18;
    }
    if (sleighRef.current) {
      const x = ((t * 1.45) % 18) - 9;
      sleighRef.current.position.set(x, 2.35 + Math.sin(t * 1.3) * 0.32, -2.5);
    }
    // Slow cinematic approach toward the planet
    const targetZ = warping ? 2.4 : 8.4 + Math.sin(t * 0.25) * 0.7;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, warping ? 0.06 : 0.015);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, warping ? 0 : 0.65, 0.02);
    camera.lookAt(0, 0.2, -3);
  });

  return (
    <group>
      {/* Distant glowing Christmas planet */}
      <group position={[0, -0.35, -3.5]}>
        <mesh ref={planetRef}>
          <sphereGeometry args={[2.55, 48, 48]} />
          <meshStandardMaterial
            color="#0e3a6e"
            emissive="#1b6cb8"
            emissiveIntensity={0.45}
            roughness={0.4}
            metalness={0.3}
          />
        </mesh>

        {/* Snow cap continents shimmer */}
        <mesh>
          <sphereGeometry args={[2.58, 28, 28]} />
          <meshBasicMaterial color="#9ee6ff" wireframe transparent opacity={0.14} />
        </mesh>

        {/* Atmospheric aura shell */}
        <mesh scale={1.16}>
          <sphereGeometry args={[2.55, 32, 32]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.16} side={THREE.BackSide} />
        </mesh>

        {/* Golden orbital ring */}
        <mesh ref={ringRef} rotation={[Math.PI * 0.42, 0.2, 0.35]}>
          <torusGeometry args={[3.95, 0.06, 16, 100]} />
          <meshStandardMaterial
            color="#ffe08a"
            emissive="#f5c542"
            emissiveIntensity={1.1}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>

        {/* Aurora ribbon halo */}
        <mesh ref={auroraRef} position={[0, 1.35, 0]} rotation={[Math.PI * 0.47, 0, 0]}>
          <torusGeometry args={[3.15, 0.12, 8, 64]} />
          <meshBasicMaterial color="#34d399" transparent opacity={0.28} />
        </mesh>
      </group>

      {/* Flying cosmic Santa sleigh silhouette */}
      <group ref={sleighRef} scale={0.42}>
        <mesh>
          <boxGeometry args={[1.4, 0.42, 0.6]} />
          <meshBasicMaterial color="#ffe49e" />
        </mesh>
        <mesh position={[1.45, 0.12, 0]}>
          <sphereGeometry args={[0.24, 8, 8]} />
          <meshBasicMaterial color="#fff3d1" />
        </mesh>
        <mesh position={[1.78, 0.18, 0]}>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshBasicMaterial color="#ff3b47" />
        </mesh>
        <pointLight position={[1.8, 0.18, 0]} intensity={2.2} distance={3} color="#ff4757" />
      </group>

      <Sparkles count={90} scale={[18, 12, 14]} size={2.2} speed={0.35} color="#ffe38a" />
    </group>
  );
}

function CosmicSnow() {
  const ref = useRef();
  const count = 240;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 26;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] -= delta * 0.6;
      if (pos[i * 3 + 1] < -8) pos[i * 3 + 1] = 8;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.09} color="#eaf4ff" transparent opacity={0.85} depthWrite={false} />
    </points>
  );
}

export function OpeningCinematic({ onEnter, webglSupported, reducedMotion }) {
  const [warping, setWarping] = useState(false);
  const titleRef = useRef(null);
  const subRef = useRef(null);
  const tagRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) return;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo(titleRef.current, { opacity: 0, y: 36, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 1.15 })
      .fromTo(subRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8 }, '-=0.55')
      .fromTo(tagRef.current, { opacity: 0, letterSpacing: '0.32em' }, { opacity: 1, letterSpacing: '0.14em', duration: 0.9 }, '-=0.4')
      .fromTo(btnRef.current, { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.65 }, '-=0.35');
    return () => tl.kill();
  }, [reducedMotion]);

  const handleEnter = () => {
    setWarping(true);
    setTimeout(() => {
      onEnter();
    }, reducedMotion ? 120 : 1050);
  };

  return (
    <div className="opening-cinematic" role="dialog" aria-modal="true" aria-label="AlgoMas Opening Sequence">
      {webglSupported && (
        <div className="opening-canvas-layer">
          <ErrorBoundary fallback={null}>
            <Canvas camera={{ position: [0, 0.9, 11.8], fov: 48 }} dpr={[1, 1.8]}>
              <color attach="background" args={['#020611']} />
              <ambientLight intensity={0.45} color="#a9d1ff" />
              <directionalLight position={[8, 6, 8]} intensity={1.35} color="#fff2c8" />
              <pointLight position={[-6, -2, 2]} intensity={2.2} color="#34d399" />
              <Stars radius={55} depth={35} count={2800} factor={3.6} saturation={0.2} fade speed={warping ? 6 : 0.8} />
              <DistantChristmasPlanet warping={warping} />
              {!reducedMotion && <CosmicSnow />}
            </Canvas>
          </ErrorBoundary>
        </div>
      )}

      <div className="opening-vignette" aria-hidden="true" />

      <div className="opening-content">
        <h1 ref={titleRef} className="algomas-wordmark">
          ALGOMAS
        </h1>
        <p ref={subRef} className="algomas-subtitle">
          The Christmas Multiverse
        </p>
        <p ref={tagRef} className="algomas-tagline">
          One universe. Seven worlds. Infinite possibilities.
        </p>

        <div ref={btnRef}>
          <motion.button
            type="button"
            className="btn-magic enter-multiverse-btn"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleEnter}
            disabled={warping}
          >
            <SparkleIcon size={18} />
            <span>{warping ? 'ENTERING HYPERSPACE…' : 'ENTER THE MULTIVERSE'}</span>
          </motion.button>
        </div>
      </div>

      {/* Hyperspace Warp Streaks */}
      {warping && !reducedMotion && (
        <motion.div
          className="hyperspace-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.4, 0.95] }}
          transition={{ duration: 1.02 }}
        >
          {Array.from({ length: 32 }).map((_, i) => (
            <motion.span
              key={i}
              className="hyperspace-streak"
              style={{ transform: `rotate(${(360 / 32) * i}deg)` }}
              initial={{ scaleX: 0.1, x: 0, opacity: 0.8 }}
              animate={{ scaleX: 4.5, opacity: 1 }}
              transition={{ duration: 0.95, ease: 'easeIn' }}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
}
