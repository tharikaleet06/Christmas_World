import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { LIGHT_MODES } from '../../data/christmasData';

function SparkleBurst({ burst }) {
  const ref = useRef();
  const count = 24;
  const { directions, colors } = useMemo(() => {
    const dirs = [];
    const cols = new Float32Array(count * 3);
    const palette = [new THREE.Color('#ffe38a'), new THREE.Color('#ffffff'), new THREE.Color(burst?.color || '#f5c542')];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      dirs.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta),
          Math.sin(phi) * Math.sin(theta),
          Math.cos(phi)
        ).multiplyScalar(0.8 + Math.random() * 1.1)
      );
      const c = palette[i % palette.length];
      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    return { directions: dirs, colors: cols };
  }, [burst?.id, burst?.color]);

  const startRef = useRef(0);
  const positions = useMemo(() => new Float32Array(count * 3), []);

  useFrame(({ clock }) => {
    if (!ref.current || !burst) return;
    if (startRef.current === 0) startRef.current = clock.getElapsedTime();
    const age = clock.getElapsedTime() - startRef.current;
    const progress = Math.min(1, age / 0.9);
    const pos = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      pos[i * 3] = burst.pos[0] + directions[i].x * progress;
      pos[i * 3 + 1] = burst.pos[1] + directions[i].y * progress + 0.25 * progress * progress;
      pos[i * 3 + 2] = burst.pos[2] + directions[i].z * progress;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
    ref.current.material.opacity = Math.max(0, 1 - progress);
  });

  if (!burst) return null;

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.14} vertexColors transparent opacity={1} depthWrite={false} />
    </points>
  );
}

function TreeStar() {
  const starRef = useRef();
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const outer = 0.42;
    const inner = 0.18;
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    return s;
  }, []);

  useFrame(({ clock }) => {
    if (!starRef.current) return;
    starRef.current.rotation.y = clock.getElapsedTime() * 0.75;
    const s = 1 + Math.sin(clock.getElapsedTime() * 3.2) * 0.04;
    starRef.current.scale.set(s, s, s);
  });

  return (
    <group ref={starRef} position={[0, 4.92, 0]}>
      <mesh position={[0, 0, -0.06]} rotation={[0, 0, Math.PI]}>
        <extrudeGeometry args={[shape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2 }]} />
        <meshStandardMaterial
          color="#ffe38a"
          emissive="#f5b82e"
          emissiveIntensity={1.25}
          metalness={0.88}
          roughness={0.16}
        />
      </mesh>
      <pointLight intensity={5.2} distance={7.5} color="#ffd966" />
    </group>
  );
}

function InteractiveTreeContent({
  ornaments,
  lightMode,
  hasStar,
  bursts,
  onPlaceOrnament,
  reducedMotion,
}) {
  const lightsRef = useRef();

  const lightConfig = LIGHT_MODES.find((m) => m.id === lightMode) || LIGHT_MODES[0];

  const fairyLights = useMemo(() => {
    if (!lightConfig.colors.length) return [];
    const arr = [];
    const total = 56;
    for (let i = 0; i < total; i++) {
      const t = i / total;
      const angle = t * Math.PI * 13;
      const y = 0.78 + t * 3.72;
      const r = (1 - t * 0.87) * 1.72;
      arr.push({
        pos: [Math.cos(angle) * r, y, Math.sin(angle) * r],
        color: lightConfig.colors[i % lightConfig.colors.length],
        phase: i * 0.65,
      });
    }
    return arr;
  }, [lightConfig]);

  useFrame(({ clock }) => {
    if (lightsRef.current && !reducedMotion) {
      const t = clock.getElapsedTime();
      lightsRef.current.children.forEach((bulb, idx) => {
        const pulse = 0.75 + Math.sin(t * 3.8 + idx * 0.7) * 0.35;
        bulb.scale.set(pulse, pulse, pulse);
      });
    }
  });

  const handleConeClick = (event) => {
    event.stopPropagation();
    const pt = event.point;
    // Slight outward push so ornament sits on surface instead of sinking inside
    const radialLen = Math.hypot(pt.x, pt.z) || 1;
    const ox = pt.x + (pt.x / radialLen) * 0.08;
    const oz = pt.z + (pt.z / radialLen) * 0.08;
    onPlaceOrnament([ox, pt.y, oz]);
  };

  const tiers = [
    { y: 1.48, r: 1.78, h: 1.85, c: '#0d472e' },
    { y: 2.38, r: 1.42, h: 1.65, c: '#11583a' },
    { y: 3.18, r: 1.06, h: 1.42, c: '#166a46' },
    { y: 3.9, r: 0.72, h: 1.18, c: '#1d7d54' },
    { y: 4.46, r: 0.42, h: 0.85, c: '#238e60' },
  ];

  return (
    <group position={[0, -2.05, 0]}>
      {/* Red & gold tree skirt */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.35, 0.08, 36]} />
        <meshStandardMaterial color="#8f1c29" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.08, 0]}>
        <torusGeometry args={[2.22, 0.05, 10, 48]} />
        <meshStandardMaterial color="#f5c542" metalness={0.78} roughness={0.28} />
      </mesh>

      {/* Trunk */}
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[0.24, 0.3, 0.88, 12]} />
        <meshStandardMaterial color="#4e2e1a" roughness={0.92} />
      </mesh>

      {/* Interactive Cone Branches */}
      {tiers.map((tier, idx) => (
        <mesh
          key={idx}
          position={[0, tier.y, 0]}
          onClick={handleConeClick}
          onPointerOver={() => { document.body.style.cursor = 'crosshair'; }}
          onPointerOut={() => { document.body.style.cursor = 'auto'; }}
          castShadow
        >
          <coneGeometry args={[tier.r, tier.h, 16]} />
          <meshStandardMaterial color={tier.c} roughness={0.78} />
        </mesh>
      ))}

      {/* Golden Topper Star */}
      {hasStar && <TreeStar />}

      {/* Fairy Lights */}
      {fairyLights.length > 0 && (
        <group ref={lightsRef}>
          {fairyLights.map((l, idx) => (
            <mesh key={idx} position={l.pos}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshBasicMaterial color={l.color} />
            </mesh>
          ))}
        </group>
      )}

      {/* User-placed & default Ornaments */}
      {ornaments.map((orn) => (
        <group key={orn.id} position={orn.pos}>
          <mesh castShadow>
            <sphereGeometry args={[orn.scale || 0.11, 16, 16]} />
            <meshStandardMaterial
              color={orn.color}
              metalness={0.78}
              roughness={0.18}
              emissive={orn.color}
              emissiveIntensity={0.08}
            />
          </mesh>
          {/* Golden ornament cap */}
          <mesh position={[0, (orn.scale || 0.11) * 0.92, 0]}>
            <cylinderGeometry args={[0.025, 0.032, 0.04, 8]} />
            <meshStandardMaterial color="#f5c542" metalness={0.9} roughness={0.18} />
          </mesh>
        </group>
      ))}

      {/* Sparkle bursts */}
      {bursts.map((b) => (
        <SparkleBurst key={b.id} burst={b} />
      ))}

      {/* Cozy wrapped presents beneath the tree */}
      {[
        { pos: [-1.15, 0.25, 1.0], size: [0.62, 0.45, 0.62], c: '#c82333', r: '#f5c542', ry: 0.35 },
        { pos: [1.05, 0.3, 0.92], size: [0.58, 0.54, 0.5], c: '#1f6e4b', r: '#ffe08a', ry: -0.45 },
        { pos: [0.1, 0.21, 1.38], size: [0.68, 0.38, 0.48], c: '#2354a3', r: '#dce7f5', ry: 0.15 },
        { pos: [-0.62, 0.22, 1.5], size: [0.42, 0.4, 0.42], c: '#c99622', r: '#c82333', ry: 0.65 },
      ].map((g, idx) => (
        <group key={idx} position={g.pos} rotation={[0, g.ry, 0]}>
          <mesh castShadow>
            <boxGeometry args={g.size} />
            <meshStandardMaterial color={g.c} roughness={0.35} metalness={0.16} />
          </mesh>
          <mesh>
            <boxGeometry args={[g.size[0] * 1.03, g.size[1] * 1.03, g.size[2] * 0.2]} />
            <meshStandardMaterial color={g.r} metalness={0.72} roughness={0.25} />
          </mesh>
          <mesh>
            <boxGeometry args={[g.size[0] * 0.2, g.size[1] * 1.03, g.size[2] * 1.03]} />
            <meshStandardMaterial color={g.r} metalness={0.72} roughness={0.25} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function TreeScene({
  ornaments,
  lightMode,
  hasStar,
  bursts,
  onPlaceOrnament,
  reducedMotion = false,
}) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0, 1.15, 7.6], fov: 44 }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={['#08142b']} />
      <ambientLight intensity={0.58} color="#d6e6ff" />
      <directionalLight position={[5, 8, 6]} intensity={1.35} color="#fff1cc" castShadow />
      <pointLight position={[-4, 3, -3]} intensity={1.8} color="#58b8ff" />
      <pointLight position={[4, 2, 4]} intensity={1.6} color="#ffd370" />
      <Stars radius={28} depth={15} count={420} factor={2.5} fade />

      <InteractiveTreeContent
        ornaments={ornaments}
        lightMode={lightMode}
        hasStar={hasStar}
        bursts={bursts}
        onPlaceOrnament={onPlaceOrnament}
        reducedMotion={reducedMotion}
      />

      <OrbitControls
        enablePan={false}
        minDistance={4.8}
        maxDistance={11}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.56}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.45}
      />
    </Canvas>
  );
}
