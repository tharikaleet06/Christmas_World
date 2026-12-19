import React, { useMemo, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';

function MiniCottage({ position, rotation = 0, roofColor = '#7d202b' }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.56, 0.44, 0.48]} />
        <meshStandardMaterial color="#e8d4b5" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.56, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.5, 0.34, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.61, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[0.46, 0.28, 4]} />
        <meshStandardMaterial color="#f5f9ff" roughness={0.65} />
      </mesh>
      {/* Glowing windows */}
      <mesh position={[-0.14, 0.24, 0.246]}>
        <planeGeometry args={[0.12, 0.12]} />
        <meshBasicMaterial color="#ffe085" />
      </mesh>
      <mesh position={[0.14, 0.24, 0.246]}>
        <planeGeometry args={[0.12, 0.12]} />
        <meshBasicMaterial color="#ffe085" />
      </mesh>
      <mesh position={[0, 0.12, 0.246]}>
        <planeGeometry args={[0.12, 0.22]} />
        <meshStandardMaterial color="#8d1f2b" />
      </mesh>
    </group>
  );
}

function MiniPine({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.04, 0.055, 0.28, 6]} />
        <meshStandardMaterial color="#4e2e1a" />
      </mesh>
      <mesh position={[0, 0.42, 0]}>
        <coneGeometry args={[0.26, 0.48, 8]} />
        <meshStandardMaterial color="#115437" />
      </mesh>
      <mesh position={[0, 0.68, 0]}>
        <coneGeometry args={[0.19, 0.38, 8]} />
        <meshStandardMaterial color="#196b48" />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <coneGeometry args={[0.1, 0.16, 8]} />
        <meshStandardMaterial color="#f4f8ff" />
      </mesh>
    </group>
  );
}

function GlobeSnowParticles({ stormKey, reducedMotion }) {
  const ref = useRef();
  const energyRef = useRef(0.3);
  const count = 360;

  const { positions, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const s = [];
    for (let i = 0; i < count; i++) {
      const r = Math.cbrt(Math.random()) * 1.72;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = Math.max(-0.55, r * Math.cos(phi) + 0.15);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      s.push({ speed: 0.4 + Math.random() * 0.9, angle: Math.random() * Math.PI * 2 });
    }
    return { positions: pos, seeds: s };
  }, []);

  useEffect(() => {
    if (stormKey > 0) {
      energyRef.current = 1.0;
    }
  }, [stormKey]);

  useFrame((_, delta) => {
    if (!ref.current || reducedMotion) return;
    // Gradually calm storm back to gentle snowfall
    energyRef.current = Math.max(0.14, energyRef.current - delta * 0.16);
    const energy = energyRef.current;

    const pos = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      let x = pos[idx];
      let y = pos[idx + 1];
      let z = pos[idx + 2];
      const seed = seeds[i];

      if (energy > 0.32) {
        // Swirling snowstorm vortex inside sphere
        const swirl = delta * (energy * 3.2) * (0.7 + seed.speed * 0.5);
        const cos = Math.cos(swirl);
        const sin = Math.sin(swirl);
        const nx = x * cos - z * sin;
        const nz = x * sin + z * cos;
        x = nx;
        z = nz;
        y += Math.sin(seed.angle + x * 2) * delta * energy * 2.1 + delta * energy * 0.35;
      } else {
        // Gentle settling snow
        y -= delta * (0.38 * seed.speed);
        x += Math.sin(y * 3 + seed.angle) * delta * 0.1;
      }

      // Keep inside spherical glass dome
      const dist = Math.hypot(x, y - 0.1, z);
      if (dist > 1.82 || y < -0.68) {
        const r = Math.random() * 1.4;
        const a = Math.random() * Math.PI * 2;
        x = Math.cos(a) * r;
        z = Math.sin(a) * r;
        y = 1.45 - Math.random() * 0.45;
      }

      pos[idx] = x;
      pos[idx + 1] = y;
      pos[idx + 2] = z;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.075}
        color="#ffffff"
        transparent
        opacity={0.92}
        depthWrite={false}
      />
    </points>
  );
}

function SnowGlobeAssembly({ stormKey, onShake, reducedMotion }) {
  const globeRef = useRef();
  const shakeTimerRef = useRef(0);

  useEffect(() => {
    if (stormKey > 0) {
      shakeTimerRef.current = 0.65;
    }
  }, [stormKey]);

  useFrame((_, delta) => {
    if (!globeRef.current) return;
    if (shakeTimerRef.current > 0 && !reducedMotion) {
      shakeTimerRef.current = Math.max(0, shakeTimerRef.current - delta);
      const amt = shakeTimerRef.current * 0.24;
      globeRef.current.rotation.z = Math.sin(shakeTimerRef.current * 38) * amt;
      globeRef.current.position.y = Math.abs(Math.sin(shakeTimerRef.current * 24)) * amt * 0.6;
    } else {
      globeRef.current.rotation.z = THREE.MathUtils.lerp(globeRef.current.rotation.z, 0, 0.12);
      globeRef.current.position.y = THREE.MathUtils.lerp(globeRef.current.position.y, 0, 0.12);
    }
  });

  return (
    <group ref={globeRef} position={[0, 0.15, 0]}>
      {/* Snow mound floor inside the globe */}
      <mesh position={[0, -0.82, 0]}>
        <cylinderGeometry args={[1.64, 1.56, 0.28, 36]} />
        <meshStandardMaterial color="#edf4ff" roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.72, 0]} scale={[1, 0.26, 1]}>
        <sphereGeometry args={[1.58, 32, 16]} />
        <meshStandardMaterial color="#f5f9ff" roughness={0.8} />
      </mesh>

      {/* Miniature Christmas village inside */}
      <MiniCottage position={[-0.45, -0.58, -0.15]} rotation={0.35} roofColor="#8f1e2c" />
      <MiniCottage position={[0.48, -0.58, -0.35]} rotation={-0.42} roofColor="#1c5c42" />
      <MiniPine position={[0.06, -0.58, 0.52]} scale={0.95} />
      <MiniPine position={[-0.95, -0.62, 0.28]} scale={0.78} />
      <MiniPine position={[0.98, -0.62, 0.2]} scale={0.86} />
      <MiniPine position={[0.0, -0.58, -0.82]} scale={1.15} />

      {/* Warm miniature lantern glow */}
      <mesh position={[0.02, -0.25, 0.18]}>
        <sphereGeometry args={[0.065, 10, 10]} />
        <meshBasicMaterial color="#ffe599" />
      </mesh>
      <mesh position={[0.02, -0.44, 0.18]}>
        <cylinderGeometry args={[0.015, 0.02, 0.36, 6]} />
        <meshStandardMaterial color="#273240" metalness={0.7} />
      </mesh>
      <pointLight position={[0, -0.05, 0.35]} intensity={3.4} distance={4} color="#ffd570" />

      {/* Swirling 3D Snowstorm */}
      <GlobeSnowParticles stormKey={stormKey} reducedMotion={reducedMotion} />

      {/* Outer Glass Dome */}
      <mesh
        position={[0, 0.15, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onShake();
        }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        <sphereGeometry args={[1.98, 48, 48]} />
        <meshPhysicalMaterial
          color="#d8ecff"
          transparent
          opacity={0.22}
          roughness={0.08}
          metalness={0.1}
          reflectivity={0.9}
          clearcoat={1}
          clearcoatRoughness={0.06}
          depthWrite={false}
        />
      </mesh>

      {/* Ornate Carved Wood & Gold Base */}
      <group position={[0, -1.32, 0]}>
        <mesh>
          <cylinderGeometry args={[1.56, 1.88, 0.88, 40]} />
          <meshStandardMaterial color="#5c311b" roughness={0.42} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.56, 0.07, 14, 48]} />
          <meshStandardMaterial color="#f5c542" metalness={0.86} roughness={0.18} />
        </mesh>
        <mesh position={[0, -0.38, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.86, 0.08, 14, 48]} />
          <meshStandardMaterial color="#d49f28" metalness={0.82} roughness={0.22} />
        </mesh>
        {/* Brass plaque on front */}
        <mesh position={[0, 0.02, 1.72]}>
          <boxGeometry args={[0.92, 0.28, 0.06]} />
          <meshStandardMaterial color="#f5c542" metalness={0.88} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

export function SnowGlobeScene({ stormKey, onShake, reducedMotion = false }) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.65, 6.9], fov: 42 }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#08142b']} />
      <ambientLight intensity={0.62} color="#d6e6ff" />
      <directionalLight position={[5, 8, 6]} intensity={1.4} color="#fff2ce" />
      <pointLight position={[-4, 4, 3]} intensity={2.2} color="#82d4ff" />
      <pointLight position={[4, -1, 4]} intensity={1.6} color="#ffcf75" />
      <Stars radius={26} depth={12} count={360} factor={2.4} fade />

      <SnowGlobeAssembly stormKey={stormKey} onShake={onShake} reducedMotion={reducedMotion} />

      <OrbitControls
        enablePan={false}
        minDistance={5.2}
        maxDistance={9.2}
        minPolarAngle={Math.PI * 0.25}
        maxPolarAngle={Math.PI * 0.6}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.5}
      />
    </Canvas>
  );
}
