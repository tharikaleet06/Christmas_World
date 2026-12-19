import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function SnowMountains() {
  const peaks = useMemo(
    () => [
      { pos: [-14, 3.2, -16], radius: 7.5, height: 11.5 },
      { pos: [-6, 4.4, -20], radius: 9.2, height: 14.5 },
      { pos: [4, 3.8, -19], radius: 8.6, height: 13.0 },
      { pos: [14, 4.2, -16], radius: 8.2, height: 12.2 },
      { pos: [22, 2.8, -12], radius: 6.5, height: 9.8 },
      { pos: [-22, 2.5, -11], radius: 6.4, height: 9.2 },
    ],
    []
  );

  return (
    <group>
      {peaks.map((m, i) => (
        <group key={i} position={m.pos}>
          <mesh>
            <coneGeometry args={[m.radius, m.height, 7]} />
            <meshStandardMaterial color="#1a2c4f" roughness={0.95} flatShading />
          </mesh>
          <mesh position={[0, m.height * 0.25, 0]}>
            <coneGeometry args={[m.radius * 0.51, m.height * 0.51, 7]} />
            <meshStandardMaterial color="#e8f1ff" roughness={0.8} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function PineTree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 0.7, 7]} />
        <meshStandardMaterial color="#4e2e1a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.15, 0]}>
        <coneGeometry args={[0.92, 1.5, 8]} />
        <meshStandardMaterial color="#0f4730" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.95, 0]}>
        <coneGeometry args={[0.72, 1.25, 8]} />
        <meshStandardMaterial color="#145c3f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.6, 0]}>
        <coneGeometry args={[0.48, 0.95, 8]} />
        <meshStandardMaterial color="#1b6f4c" roughness={0.78} />
      </mesh>
      {/* Snow dusting caps */}
      <mesh position={[0, 2.95, 0]}>
        <coneGeometry args={[0.28, 0.42, 8]} />
        <meshStandardMaterial color="#f2f7ff" roughness={0.7} />
      </mesh>
    </group>
  );
}

function Cottage({ position, rotation = 0, roofColor = '#6b2029', wallColor = '#d7c3a8' }) {
  const smokeRef = useRef();
  useFrame(({ clock }) => {
    if (!smokeRef.current) return;
    const t = clock.getElapsedTime();
    smokeRef.current.children.forEach((puff, idx) => {
      const cycle = (t * 0.45 + idx * 0.33) % 1;
      puff.position.y = cycle * 1.45;
      puff.position.x = Math.sin(t + idx) * 0.12 + cycle * 0.3;
      const s = 0.6 + cycle * 1.2;
      puff.scale.set(s, s, s);
      puff.material.opacity = (1 - cycle) * 0.42;
    });
  });

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Main cottage wall */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 1.35, 1.35]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      {/* Pitched roof */}
      <mesh position={[0, 1.72, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.45, 0.98, 4]} />
        <meshStandardMaterial color={roofColor} roughness={0.75} />
      </mesh>
      {/* Snow blanket on roof */}
      <mesh position={[0, 1.82, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.38, 0.88, 4]} />
        <meshStandardMaterial color="#f2f7ff" roughness={0.68} />
      </mesh>
      {/* Chimney */}
      <mesh position={[0.42, 2.02, -0.25]}>
        <boxGeometry args={[0.26, 0.65, 0.26]} />
        <meshStandardMaterial color="#6e3c2e" roughness={0.9} />
      </mesh>
      {/* Smoke puffs */}
      <group ref={smokeRef} position={[0.42, 2.42, -0.25]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.11, 8, 8]} />
            <meshBasicMaterial color="#e6eef9" transparent opacity={0.35} />
          </mesh>
        ))}
      </group>
      {/* Glowing windows */}
      <mesh position={[-0.4, 0.78, 0.685]}>
        <planeGeometry args={[0.36, 0.36]} />
        <meshBasicMaterial color="#ffd97a" />
      </mesh>
      <mesh position={[0.4, 0.78, 0.685]}>
        <planeGeometry args={[0.36, 0.36]} />
        <meshBasicMaterial color="#ffd97a" />
      </mesh>
      {/* Door */}
      <mesh position={[0, 0.42, 0.685]}>
        <planeGeometry args={[0.34, 0.68]} />
        <meshStandardMaterial color="#7d1f2a" roughness={0.7} />
      </mesh>
      {/* Warm window light glow */}
      <pointLight position={[0, 0.9, 1.25]} intensity={2.2} distance={5.2} color="#ffcf6b" />
    </group>
  );
}

function StreetLamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.04, 0.06, 1.7, 6]} />
        <meshStandardMaterial color="#1f2937" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.78, 0]}>
        <sphereGeometry args={[0.14, 10, 10]} />
        <meshBasicMaterial color="#ffe49e" />
      </mesh>
      <pointLight position={[0, 1.75, 0]} intensity={2.0} distance={4.5} color="#ffd570" />
    </group>
  );
}

function HeroGiftBox({ position, boxColor, ribbonColor, size = [0.65, 0.52, 0.65], rotY = 0 }) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={boxColor} roughness={0.38} metalness={0.18} />
      </mesh>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w * 1.03, h * 1.03, d * 0.22]} />
        <meshStandardMaterial color={ribbonColor} roughness={0.28} metalness={0.65} />
      </mesh>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w * 0.22, h * 1.03, d * 1.03]} />
        <meshStandardMaterial color={ribbonColor} roughness={0.28} metalness={0.65} />
      </mesh>
    </group>
  );
}

function HeroTree() {
  const lightsRef = useRef();
  const starRef = useRef();

  const lights = useMemo(() => {
    const arr = [];
    const palette = ['#ffe394', '#ff6464', '#5ad2ff', '#ffda5c', '#5ce6a0'];
    for (let i = 0; i < 42; i++) {
      const t = i / 42;
      const angle = t * Math.PI * 10;
      const y = 0.9 + t * 4.4;
      const r = (1 - t * 0.86) * 2.18;
      arr.push({
        pos: [Math.cos(angle) * r, y, Math.sin(angle) * r],
        color: palette[i % palette.length],
        phase: i * 0.5,
      });
    }
    return arr;
  }, []);

  const ornaments = useMemo(() => {
    const arr = [];
    const colors = ['#d62839', '#f5c542', '#dce7f5', '#2e6fe6', '#e8a09d'];
    for (let i = 0; i < 24; i++) {
      const t = (i + 0.5) / 24;
      const angle = i * 2.399;
      const y = 1.05 + t * 4.05;
      const r = (1 - t * 0.86) * 2.02;
      arr.push({
        pos: [Math.cos(angle) * r, y, Math.sin(angle) * r],
        color: colors[i % colors.length],
      });
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (lightsRef.current) {
      lightsRef.current.children.forEach((mesh, idx) => {
        const s = 0.85 + Math.sin(t * 3.5 + idx) * 0.25;
        mesh.scale.set(s, s, s);
      });
    }
    if (starRef.current) {
      starRef.current.rotation.y = t * 0.65;
    }
  });

  return (
    <group position={[0, 0, -1]}>
      {/* Trunk */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.26, 0.34, 1.0, 10]} />
        <meshStandardMaterial color="#4e2e1a" roughness={0.9} />
      </mesh>
      {/* Tree tiers */}
      {[
        { y: 1.85, r: 2.35, h: 2.4, c: '#0d472e' },
        { y: 3.05, r: 1.85, h: 2.15, c: '#11583a' },
        { y: 4.15, r: 1.32, h: 1.85, c: '#176b47' },
        { y: 5.1, r: 0.78, h: 1.35, c: '#1d7d54' },
      ].map((tier, idx) => (
        <mesh key={idx} position={[0, tier.y, 0]} castShadow>
          <coneGeometry args={[tier.r, tier.h, 12]} />
          <meshStandardMaterial color={tier.c} roughness={0.78} />
        </mesh>
      ))}
      {/* Golden star */}
      <group ref={starRef} position={[0, 5.95, 0]}>
        <mesh>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial
            color="#ffe38a"
            emissive="#f5b82e"
            emissiveIntensity={1.6}
            metalness={0.85}
            roughness={0.18}
          />
        </mesh>
        <pointLight intensity={6} distance={10} color="#ffd966" />
      </group>
      {/* Ornaments */}
      {ornaments.map((o, idx) => (
        <mesh key={idx} position={o.pos}>
          <sphereGeometry args={[0.13, 12, 12]} />
          <meshStandardMaterial color={o.color} metalness={0.78} roughness={0.18} />
        </mesh>
      ))}
      {/* Twinkling fairy lights */}
      <group ref={lightsRef}>
        {lights.map((l, idx) => (
          <mesh key={idx} position={l.pos}>
            <sphereGeometry args={[0.065, 8, 8]} />
            <meshBasicMaterial color={l.color} />
          </mesh>
        ))}
      </group>
      {/* Gifts under the hero tree */}
      <HeroGiftBox position={[-1.35, 0, 1.35]} boxColor="#c82333" ribbonColor="#f5c542" size={[0.78, 0.56, 0.78]} rotY={0.35} />
      <HeroGiftBox position={[1.25, 0, 1.2]} boxColor="#1d6a49" ribbonColor="#ffe08a" size={[0.72, 0.68, 0.62]} rotY={-0.4} />
      <HeroGiftBox position={[0.15, 0, 1.85]} boxColor="#2354a3" ribbonColor="#e6f0ff" size={[0.85, 0.48, 0.58]} rotY={0.12} />
      <HeroGiftBox position={[-0.75, 0, 2.05]} boxColor="#d6a026" ribbonColor="#c82333" size={[0.52, 0.46, 0.52]} rotY={0.62} />
      <pointLight position={[0, 2.6, 2.4]} intensity={4.5} distance={10} color="#ffdfa0" />
    </group>
  );
}

function AuroraRibbons() {
  const mesh1 = useRef();
  const mesh2 = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (mesh1.current) {
      mesh1.current.position.x = Math.sin(t * 0.18) * 2.2;
      mesh1.current.rotation.z = -0.08 + Math.sin(t * 0.25) * 0.04;
    }
    if (mesh2.current) {
      mesh2.current.position.x = Math.cos(t * 0.14) * 2.4;
      mesh2.current.rotation.z = 0.06 + Math.cos(t * 0.22) * 0.04;
    }
  });

  return (
    <group position={[0, 11.5, -22]}>
      <mesh ref={mesh1}>
        <planeGeometry args={[34, 4.8, 12, 1]} />
        <meshBasicMaterial
          color="#34d399"
          transparent
          opacity={0.16}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={mesh2} position={[0, 1.5, -2]}>
        <planeGeometry args={[32, 4.2, 12, 1]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.14}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function FallingSnow3D() {
  const ref = useRef();
  const count = 320;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 32;
      arr[i * 3 + 1] = Math.random() * 18;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 28;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] -= delta * (1.1 + (i % 5) * 0.2);
      pos[i * 3] += Math.sin(pos[i * 3 + 1] * 0.6 + i) * delta * 0.25;
      if (pos[i * 3 + 1] < 0) {
        pos[i * 3 + 1] = 17;
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.14} color="#f5f9ff" transparent opacity={0.85} depthWrite={false} />
    </points>
  );
}

export function WonderlandScene({ reducedMotion = false }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.8]}
      camera={{ position: [0, 4.4, 13.5], fov: 44 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#071229']} />
      <fog attach="fog" args={['#071229', 16, 38]} />

      <ambientLight intensity={0.45} color="#a9c6ff" />
      <directionalLight position={[10, 14, 6]} intensity={0.85} color="#fff1c9" castShadow />
      <hemisphereLight args={['#3b5998', '#0d1a33', 0.48]} />

      {/* Moon */}
      <mesh position={[9, 10.5, -20]}>
        <sphereGeometry args={[2.1, 24, 24]} />
        <meshBasicMaterial color="#fff1bf" />
      </mesh>

      <Stars radius={42} depth={20} count={900} factor={3.2} saturation={0.1} fade speed={reducedMotion ? 0 : 0.6} />
      <AuroraRibbons />
      <SnowMountains />

      {/* Snowy ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[30, 48]} />
        <meshStandardMaterial color="#e8f0fc" roughness={0.9} metalness={0.02} />
      </mesh>

      {/* Cozy Christmas Village */}
      <HeroTree />
      <Cottage position={[-5.2, 0, -2.6]} rotation={0.45} roofColor="#7a202c" wallColor="#ebd7bc" />
      <Cottage position={[5.4, 0, -2.2]} rotation={-0.48} roofColor="#1f5c43" wallColor="#dfd0bd" />
      <Cottage position={[-8.8, 0, -6.5]} rotation={0.28} roofColor="#612332" wallColor="#e0cab0" />
      <Cottage position={[8.6, 0, -6.8]} rotation={-0.32} roofColor="#264b75" wallColor="#e8dac7" />

      <StreetLamp position={[-2.9, 0, 2.2]} />
      <StreetLamp position={[2.9, 0, 2.1]} />
      <StreetLamp position={[-6.4, 0, 0.8]} />
      <StreetLamp position={[6.5, 0, 0.6]} />

      {/* Snow-dusted pine forest */}
      {[
        [-3.4, 0, -5.8, 1.05],
        [3.6, 0, -6.1, 1.15],
        [-7.6, 0, -0.8, 0.92],
        [7.9, 0, -0.4, 0.98],
        [-11.2, 0, -3.2, 1.25],
        [11.4, 0, -3.5, 1.2],
        [-1.8, 0, -8.5, 1.3],
        [1.9, 0, -8.2, 1.28],
        [-5.8, 0, -9.8, 1.18],
        [6.1, 0, -10.2, 1.32],
      ].map(([x, y, z, s], idx) => (
        <PineTree key={idx} position={[x, y, z]} scale={s} />
      ))}

      {!reducedMotion && (
        <>
          <FallingSnow3D />
          <Sparkles count={45} scale={[16, 7, 12]} position={[0, 3.5, 0]} size={2.2} speed={0.25} color="#ffe394" />
        </>
      )}

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.38}
        minPolarAngle={Math.PI * 0.34}
        maxPolarAngle={Math.PI * 0.48}
        target={[0, 2.4, -1]}
      />
    </Canvas>
  );
}
