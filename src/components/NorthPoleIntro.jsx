import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Sparkles } from '@react-three/drei';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import * as THREE from 'three';
import { ErrorBoundary } from './ErrorBoundary';

function IntroScene({ entering }) {
  const sleighRef = useRef();
  const auroraRef = useRef();

  useFrame(({ camera, clock }) => {
    const t = clock.getElapsedTime();
    if (sleighRef.current) {
      const x = ((t * 2.1) % 24) - 12;
      sleighRef.current.position.set(x, 4.9 + Math.sin(t * 1.4) * 0.35, -7);
    }
    if (auroraRef.current) {
      auroraRef.current.rotation.z = Math.sin(t * 0.25) * 0.05;
      auroraRef.current.position.x = Math.sin(t * 0.2) * 1.4;
    }
    const targetZ = entering ? 3.5 : 13.8;
    const targetY = entering ? 2.4 : 3.6;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, entering ? 0.055 : 0.015);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, entering ? 0.05 : 0.015);
    camera.lookAt(0, 1.8, -6);
  });

  const snowPositions = useMemo(() => {
    const arr = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 30;
      arr[i * 3 + 1] = Math.random() * 14;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return arr;
  }, []);

  const mountains = [
    [-12, 3.2, -16, 6.8, 10.5],
    [-4, 4.2, -19, 8.4, 13.2],
    [5, 3.8, -18, 7.6, 12.1],
    [13, 3.1, -15, 6.5, 9.8],
  ];

  return (
    <group>
      <color attach="background" args={['#040c1f']} />
      <fog attach="fog" args={['#040c1f', 15, 34]} />
      <ambientLight intensity={0.42} color="#9fc4ff" />
      <directionalLight position={[10, 12, 4]} intensity={0.9} color="#fff1c4" />
      <Stars radius={55} depth={25} count={1800} factor={3.2} fade speed={0.5} />

      {/* Giant glowing Christmas Moon */}
      <mesh position={[8.5, 8.5, -20]}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshBasicMaterial color="#fff3c7" />
      </mesh>
      <mesh position={[8.5, 8.5, -20]} scale={1.25}>
        <sphereGeometry args={[2.5, 24, 24]} />
        <meshBasicMaterial color="#ffe599" transparent opacity={0.18} />
      </mesh>

      {/* Aurora Borealis ribbons */}
      <group ref={auroraRef} position={[0, 8.2, -17]}>
        <mesh>
          <planeGeometry args={[28, 3.6]} />
          <meshBasicMaterial color="#34d399" transparent opacity={0.2} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
        <mesh position={[2, 1.3, -1]}>
          <planeGeometry args={[24, 3]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>

      {/* Snow-covered mountains */}
      {mountains.map(([x, y, z, r, h], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh>
            <coneGeometry args={[r, h, 7]} />
            <meshStandardMaterial color="#162849" flatShading roughness={0.92} />
          </mesh>
          <mesh position={[0, h * 0.25, 0]}>
            <coneGeometry args={[r * 0.5, h * 0.5, 7]} />
            <meshStandardMaterial color="#e8f1ff" flatShading roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Snowy ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]}>
        <circleGeometry args={[28, 48]} />
        <meshStandardMaterial color="#e7effc" roughness={0.88} />
      </mesh>

      {/* Glowing Santa's Workshop HQ in the distance */}
      <group position={[0, 0, -6.2]}>
        <mesh position={[0, 1.3, 0]}>
          <boxGeometry args={[4.4, 2.6, 2.8]} />
          <meshStandardMaterial color="#7d1f2b" roughness={0.75} />
        </mesh>
        <mesh position={[0, 3.2, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[3.4, 1.6, 4]} />
          <meshStandardMaterial color="#eef5ff" roughness={0.72} />
        </mesh>
        {/* Glowing Command Windows */}
        {[-1.3, -0.45, 0.45, 1.3].map((wx, idx) => (
          <mesh key={idx} position={[wx, 1.45, 1.42]}>
            <planeGeometry args={[0.55, 0.72]} />
            <meshBasicMaterial color={idx % 2 === 0 ? '#ffe085' : '#7dd3fc'} />
          </mesh>
        ))}
        {/* Lighthouse Beacon Tower */}
        <mesh position={[0, 4.1, 0]}>
          <cylinderGeometry args={[0.25, 0.42, 1.6, 8]} />
          <meshStandardMaterial color="#f5c542" emissive="#f5c542" emissiveIntensity={0.4} />
        </mesh>
        <pointLight position={[0, 4.8, 1]} intensity={5} distance={14} color="#ffd570" />
        <pointLight position={[0, 1.8, 3.2]} intensity={4.2} distance={12} color="#38bdf8" />
      </group>

      {/* Side glowing village cottages */}
      {[-5.2, 5.2].map((cx, idx) => (
        <group key={idx} position={[cx, 0, -4.6]}>
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[1.6, 1.3, 1.4]} />
            <meshStandardMaterial color="#e0ccb2" />
          </mesh>
          <mesh position={[0, 1.65, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.45, 0.9, 4]} />
            <meshStandardMaterial color="#eef5ff" />
          </mesh>
          <mesh position={[0, 0.7, 0.72]}>
            <planeGeometry args={[0.45, 0.45]} />
            <meshBasicMaterial color="#ffe085" />
          </mesh>
        </group>
      ))}

      {/* Flying Sleigh */}
      <group ref={sleighRef} scale={0.48}>
        <mesh>
          <boxGeometry args={[1.4, 0.42, 0.6]} />
          <meshBasicMaterial color="#ffe394" />
        </mesh>
        <mesh position={[1.7, 0.14, 0]}>
          <sphereGeometry args={[0.14, 8, 8]} />
          <meshBasicMaterial color="#ff3b47" />
        </mesh>
        <pointLight position={[1.7, 0.14, 0]} intensity={3} distance={4} color="#ff4757" />
      </group>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={260} array={snowPositions} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial size={0.12} color="#ffffff" transparent opacity={0.85} depthWrite={false} />
      </points>
      <Sparkles count={70} scale={[18, 9, 14]} position={[0, 4, -5]} size={2.2} speed={0.3} color="#ffe38a" />
    </group>
  );
}

export function NorthPoleIntro({ onEnter, webglSupported, reducedMotion }) {
  const [entering, setEntering] = useState(false);
  const titleRef = useRef(null);
  const subRef = useRef(null);
  const quoteRef = useRef(null);
  const btnRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) return;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo(titleRef.current, { opacity: 0, y: 30, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 1.0 })
      .fromTo(subRef.current, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7 }, '-=0.5')
      .fromTo(quoteRef.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7 }, '-=0.35')
      .fromTo(btnRef.current, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.6 }, '-=0.3');
    return () => tl.kill();
  }, [reducedMotion]);

  const handleEnter = () => {
    setEntering(true);
    setTimeout(() => onEnter(), reducedMotion ? 80 : 900);
  };

  return (
    <div className="npos-intro" role="dialog" aria-modal="true" aria-label="North Pole OS Intro">
      <button type="button" className="npos-intro-skip" onClick={onEnter}>
        Skip Intro →
      </button>

      {webglSupported && (
        <div className="opening-canvas-layer">
          <ErrorBoundary fallback={null}>
            <Canvas camera={{ position: [0, 3.6, 13.8], fov: 46 }} dpr={[1, 1.8]}>
              <IntroScene entering={entering} />
            </Canvas>
          </ErrorBoundary>
        </div>
      )}

      <div className="opening-vignette" aria-hidden="true" />

      <div className="npos-intro-overlay">
        <h1 ref={titleRef} className="npos-intro-title">
          NORTH POLE OS
        </h1>
        <p ref={subRef} className="npos-intro-sub">
          Santa’s Christmas Command Center
        </p>
        <p ref={quoteRef} className="npos-intro-quote">
          “Christmas is not a miracle. It’s a well-managed operation.”
        </p>

        <div ref={btnRef}>
          <motion.button
            type="button"
            className="btn-magic enter-multiverse-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleEnter}
            disabled={entering}
          >
            {entering ? 'INITIALIZING HQ…' : '[ ENTER HEADQUARTERS ]'}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
