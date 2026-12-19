import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { ErrorBoundary } from './ErrorBoundary';

function AnimatedElf({ orbitRadius, speed, offset, color = '#10b981' }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed + offset;
    ref.current.position.set(
      Math.cos(t) * orbitRadius,
      Math.abs(Math.sin(t * 4)) * 0.08,
      Math.sin(t) * orbitRadius
    );
    ref.current.rotation.y = -t;
  });

  return (
    <group ref={ref}>
      {/* Coat */}
      <mesh position={[0, 0.34, 0]}>
        <coneGeometry args={[0.2, 0.56, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.72, 0]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshStandardMaterial color="#f8d5b8" />
      </mesh>
      {/* Elf hat */}
      <mesh position={[0, 0.94, 0]}>
        <coneGeometry args={[0.15, 0.28, 8]} />
        <meshStandardMaterial color="#dc2626" />
      </mesh>
    </group>
  );
}

function CommandCenterInterior({ reducedMotion }) {
  const holoGlobeRef = useRef();
  const holoRingRef = useRef();

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (holoGlobeRef.current) holoGlobeRef.current.rotation.y += delta * 0.35;
    if (holoRingRef.current) {
      holoRingRef.current.rotation.z = t * 0.4;
      holoRingRef.current.position.y = 2.0 + Math.sin(t * 2) * 0.06;
    }
  });

  return (
    <group>
      <color attach="background" args={['#050d20']} />
      <ambientLight intensity={0.5} color="#b7d8ff" />
      <directionalLight position={[6, 10, 6]} intensity={1.1} color="#fff2c8" />
      <pointLight position={[0, 2.5, 0]} intensity={4} distance={10} color="#38bdf8" />
      <pointLight position={[-3.5, 3, -2]} intensity={3.5} distance={9} color="#ffd570" />

      {/* Panoramic snowy window behind command center */}
      <group position={[0, 2.9, -5.8]}>
        <mesh>
          <planeGeometry args={[12.5, 4.8]} />
          <meshBasicMaterial color="#0b1f47" />
        </mesh>
        <Stars radius={16} depth={6} count={400} factor={2} fade />
        <mesh position={[3.2, 1.3, 0.1]}>
          <sphereGeometry args={[0.75, 20, 20]} />
          <meshBasicMaterial color="#fff3c4" />
        </mesh>
        {/* Window frames */}
        {[-6.2, -2, 2, 6.2].map((fx, i) => (
          <mesh key={i} position={[fx, 0, 0.14]}>
            <boxGeometry args={[0.2, 5.1, 0.2]} />
            <meshStandardMaterial color="#1e293b" metalness={0.7} />
          </mesh>
        ))}
      </group>

      {/* Circular command floor deck */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <cylinderGeometry args={[6.4, 6.8, 0.2, 48]} />
        <meshStandardMaterial color="#0f1f3d" metalness={0.45} roughness={0.4} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.11, 0]}>
        <ringGeometry args={[3.4, 3.55, 48]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.65} />
      </mesh>

      {/* Central Holographic World Map / Pedestal */}
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[1.05, 1.35, 1.1, 24]} />
        <meshStandardMaterial color="#162b4f" metalness={0.68} roughness={0.3} />
      </mesh>
      <group ref={holoGlobeRef} position={[0, 2.0, 0]}>
        <mesh>
          <sphereGeometry args={[0.88, 24, 24]} />
          <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.58} />
        </mesh>
        <mesh scale={0.94}>
          <sphereGeometry args={[0.88, 24, 24]} />
          <meshStandardMaterial color="#0c4a6e" emissive="#38bdf8" emissiveIntensity={0.45} transparent opacity={0.48} />
        </mesh>
      </group>
      <mesh ref={holoRingRef} position={[0, 2.0, 0]} rotation={[Math.PI * 0.44, 0, 0]}>
        <torusGeometry args={[1.28, 0.03, 8, 64]} />
        <meshBasicMaterial color="#f5c542" />
      </mesh>

      {/* Glowing central Christmas Tree */}
      <group position={[-3.4, 0, -2.5]}>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.18, 0.24, 0.7, 8]} />
          <meshStandardMaterial color="#4e2e1a" />
        </mesh>
        <mesh position={[0, 1.25, 0]}>
          <coneGeometry args={[1.1, 1.5, 10]} />
          <meshStandardMaterial color="#0f5132" />
        </mesh>
        <mesh position={[0, 2.15, 0]}>
          <coneGeometry args={[0.82, 1.25, 10]} />
          <meshStandardMaterial color="#157347" />
        </mesh>
        <mesh position={[0, 2.9, 0]}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial color="#ffe38a" emissive="#f5c542" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* Santa's Command Desk */}
      <group position={[3.3, 0, -2.1]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[2.1, 0.14, 1.05]} />
          <meshStandardMaterial color="#5c311b" roughness={0.45} />
        </mesh>
        <mesh position={[-0.85, 0.27, 0]}>
          <boxGeometry args={[0.2, 0.54, 0.85]} />
          <meshStandardMaterial color="#472412" />
        </mesh>
        <mesh position={[0.85, 0.27, 0]}>
          <boxGeometry args={[0.2, 0.54, 0.85]} />
          <meshStandardMaterial color="#472412" />
        </mesh>
        {/* Holographic Desk Screen */}
        <mesh position={[0, 1.05, -0.15]}>
          <planeGeometry args={[1.5, 0.72]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.34} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Floating Holographic Mission Displays */}
      {[-2.8, 2.8].map((sx, i) => (
        <mesh key={i} position={[sx, 2.8, 1.2]} rotation={[0, i === 0 ? 0.55 : -0.55, 0]}>
          <planeGeometry args={[1.6, 0.92]} />
          <meshBasicMaterial color={i === 0 ? '#34d399' : '#f5c542'} transparent opacity={0.18} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Animated elves walking around the holographic core */}
      {!reducedMotion && (
        <>
          <AnimatedElf orbitRadius={2.5} speed={0.48} offset={0} color="#10b981" />
          <AnimatedElf orbitRadius={3.0} speed={-0.38} offset={2.1} color="#e11d48" />
          <AnimatedElf orbitRadius={2.2} speed={0.55} offset={4.2} color="#2563eb" />
          <Sparkles count={65} scale={[9, 4.5, 7]} position={[0, 2.2, 0]} size={2} speed={0.25} color="#ffe38a" />
        </>
      )}

      <OrbitControls
        enablePan={false}
        minDistance={5.5}
        maxDistance={12}
        maxPolarAngle={Math.PI * 0.48}
        minPolarAngle={Math.PI * 0.22}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.35}
        target={[0, 1.4, -0.5]}
      />
    </group>
  );
}

export function CommandCenterScene({ webglSupported, reducedMotion }) {
  if (!webglSupported) {
    return (
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', textAlign: 'center', color: '#cfe8ff' }}>
        Holographic Command Center online (Lightweight 2D mode). Use the sidebar to launch any of the 9 modules!
      </div>
    );
  }
  return (
    <ErrorBoundary fallback={null}>
      <Canvas camera={{ position: [0, 3.2, 8.2], fov: 48 }} dpr={[1, 1.8]}>
        <CommandCenterInterior reducedMotion={reducedMotion} />
      </Canvas>
    </ErrorBoundary>
  );
}
