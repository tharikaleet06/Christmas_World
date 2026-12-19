import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { STORY_CHAPTERS, VILLAGE_HOUSES } from './storyScript';
import {
  WoodlandCreature3D,
  Elf3D,
  SleighWithReindeer3D,
  Santa3D,
  Snowman3D,
} from './WoodlandCharacters';

// Single continuous procedural mountain ring with verified outward/upward winding normals (zero z-fighting!)
function MountainRing({
  innerR = 22.4,
  outerR = 44,
  baseHeight = 6.2,
  heightScale = 1.55,
  freqOffset = 0,
  rockHex = '#182a4c',
  midHex = '#2c4775',
  snowHex = '#eef5ff',
  peakHex = '#ffffff',
}) {
  const geometry = useMemo(() => {
    const segAngle = 112;
    const segRad = 20;
    const positions = [];
    const colors = [];
    const indices = [];

    const rockColor = new THREE.Color(rockHex);
    const midRock = new THREE.Color(midHex);
    const snowColor = new THREE.Color(snowHex);
    const peakGlow = new THREE.Color(peakHex);

    const getHeight = (angle, t) => {
      // Smooth rounded ridge with skirt sunk strictly below y=0 at both inner and outer edges
      const ridgeProfile = Math.sin(t * Math.PI);
      const backMask = Math.max(0.32, (Math.sin(angle - Math.PI * 0.12) + 1.18) * 0.52);
      const macro =
        Math.sin(angle * 3.0 + freqOffset) * 3.0 +
        Math.sin(angle * 5.0 + 1.2 + freqOffset) * 2.2 +
        Math.cos(angle * 7.0 + 0.6) * 1.45;
      const micro = Math.sin(angle * 13.0 + t * 4.0) * 0.4;
      const peak = Math.max(0, (baseHeight + macro + micro) * Math.pow(ridgeProfile, 1.7) * backMask * heightScale);
      return peak - 0.42;
    };

    for (let ir = 0; ir <= segRad; ir++) {
      const t = ir / segRad;
      const r = innerR + t * (outerR - innerR);
      for (let ia = 0; ia <= segAngle; ia++) {
        const angle = (ia / segAngle) * Math.PI * 2;
        const x = Math.cos(angle) * r;
        const z = -Math.sin(angle) * r;
        const y = getHeight(angle, t);
        positions.push(x, y, z);

        const c = new THREE.Color();
        const snowStart = 2.6 + Math.sin(angle * 4.0 + freqOffset) * 0.85;
        if (y < snowStart) {
          c.lerpColors(rockColor, midRock, Math.max(0, (y + 0.4) / Math.max(1, snowStart + 0.4)));
        } else if (y < snowStart + 2.3) {
          c.lerpColors(midRock, snowColor, (y - snowStart) / 2.3);
        } else {
          c.lerpColors(snowColor, peakGlow, Math.min(1, (y - snowStart - 2.3) / 5.2));
        }
        colors.push(c.r, c.g, c.b);
      }
    }

    const row = segAngle + 1;
    // Winding verified via cross product: (c - a) x (b - a) = (+X) x (-Z) = +Y (upward normals!)
    for (let ir = 0; ir < segRad; ir++) {
      for (let ia = 0; ia < segAngle; ia++) {
        const a = ir * row + ia;
        const b = a + 1;
        const c = (ir + 1) * row + ia;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }, [innerR, outerR, baseHeight, heightScale, freqOffset, rockHex, midHex, snowHex, peakHex]);

  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <meshStandardMaterial vertexColors roughness={0.88} metalness={0.03} side={THREE.FrontSide} />
    </mesh>
  );
}

// Two non-overlapping mountain rings for rich atmospheric depth and zero flickering
function MountainRanges3D() {
  return (
    <group>
      <MountainRing
        innerR={22.4}
        outerR={44}
        baseHeight={6.0}
        heightScale={1.45}
        freqOffset={0}
        rockHex="#192c50"
        midHex="#304e80"
        snowHex="#eff6ff"
        peakHex="#ffffff"
      />
      <MountainRing
        innerR={46.5}
        outerR={68}
        baseHeight={9.0}
        heightScale={1.55}
        freqOffset={1.9}
        rockHex="#12213d"
        midHex="#263e6b"
        snowHex="#cfe0f7"
        peakHex="#eaf2ff"
      />
    </group>
  );
}

// Multi-layered 3D Snowfall
function LayeredSnow3D({ stormBoost = false, magicGolden = false, reducedMotion = false }) {
  const farRef = useRef();
  const nearRef = useRef();

  const farPos = useMemo(() => {
    const arr = new Float32Array(300 * 3);
    for (let i = 0; i < 300; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 44;
      arr[i * 3 + 1] = Math.random() * 21;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    return arr;
  }, []);

  const nearPos = useMemo(() => {
    const arr = new Float32Array(120 * 3);
    for (let i = 0; i < 120; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 1] = Math.random() * 14;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 18;
    }
    return arr;
  }, []);

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    const mult = stormBoost ? 2.8 : 1.0;
    const wind = stormBoost ? 2.2 : Math.sin(t * 0.25) * 0.35;
    const dt = Math.min(delta, 0.05);
    const step = (ref, speed, h, w) => {
      if (!ref.current) return;
      const a = ref.current.geometry.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) {
        a[i + 1] -= dt * speed * mult;
        a[i] += dt * wind;
        if (a[i + 1] < 0) a[i + 1] = h;
        if (a[i] > w) a[i] = -w;
        if (a[i] < -w) a[i] = w;
      }
      ref.current.geometry.attributes.position.needsUpdate = true;
    };
    step(farRef, 0.85, 21, 22);
    step(nearRef, 1.5, 14, 10);
  });

  return (
    <group>
      <points ref={farRef}>
        <bufferGeometry><bufferAttribute attach="attributes-position" count={300} array={farPos} itemSize={3} /></bufferGeometry>
        <pointsMaterial size={0.09} color={magicGolden ? '#fff5d1' : '#dbeeff'} transparent opacity={0.74} depthWrite={false} />
      </points>
      <points ref={nearRef}>
        <bufferGeometry><bufferAttribute attach="attributes-position" count={120} array={nearPos} itemSize={3} /></bufferGeometry>
        <pointsMaterial size={0.18} color={magicGolden ? '#ffe8a8' : '#ffffff'} transparent opacity={0.86} depthWrite={false} />
      </points>
    </group>
  );
}

// Aurora appears brighter as Christmas magic returns!
function NorthernLights({ magicRatio = 0 }) {
  const r1 = useRef();
  const r2 = useRef();
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (r1.current) {
      r1.current.position.x = Math.sin(t * 0.14) * 2.4;
      r1.current.rotation.z = -0.05 + Math.sin(t * 0.2) * 0.03;
    }
    if (r2.current) {
      r2.current.position.x = Math.cos(t * 0.11) * 2.6;
      r2.current.rotation.z = 0.06 + Math.cos(t * 0.16) * 0.03;
    }
  });
  return (
    <group position={[0, 16.5, -36]}>
      <mesh ref={r1} renderOrder={-2}>
        <planeGeometry args={[52, 6.2]} />
        <meshBasicMaterial color="#34d399" transparent opacity={magicRatio * 0.22 + 0.01} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh ref={r2} position={[0, 2.3, -4]} renderOrder={-3}>
        <planeGeometry args={[48, 5.2]} />
        <meshBasicMaterial color="#c4b5fd" transparent opacity={magicRatio * 0.18 + 0.01} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

// Soft cloudy winter sky wisps during the forgotten opening
function WinterClouds({ visibleRatio = 1 }) {
  if (visibleRatio <= 0.04) return null;
  return (
    <group position={[0, 14, -22]}>
      {[[-10, 0, 0, 4.2], [-2, 1.1, -2, 5.0], [8, 0.4, 1, 4.5], [14, -0.5, -3, 3.8]].map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} scale={[s * 1.6, s * 0.45, 1]}>
          <sphereGeometry args={[1, 10, 10]} />
          <meshBasicMaterial color="#475569" transparent opacity={0.22 * visibleRatio} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

// Village Cottage with ALL 11 distinct visible 3D decorations + species woodland resident!
function TransformHouse({ house, decorList = [], delivered, giftColor, celebrating, onHouseClick }) {
  const smokeRef = useRef();
  const giftRef = useRef();
  const starRef = useRef();

  const has = (id) => decorList.includes(id);
  const decorated = decorList.length > 0;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (smokeRef.current && decorated) {
      smokeRef.current.children.forEach((p, idx) => {
        const c = (t * 0.38 + idx * 0.33) % 1;
        p.position.set(Math.sin(t + idx) * 0.1 + c * 0.26, c * 1.45, 0);
        const s = 0.55 + c * 1.05;
        p.scale.set(s, s, s);
        p.material.opacity = (1 - c) * 0.38;
      });
    }
    if (giftRef.current && delivered) {
      giftRef.current.rotation.y = t * 1.45;
      giftRef.current.position.y = 0.88 + Math.sin(t * 3.4) * 0.12;
    }
    if (starRef.current) {
      starRef.current.rotation.y = t * 1.1;
    }
  });

  const windowColor = decorated ? '#ffe08a' : '#1b283f';
  const doorColor = decorated ? '#991b2a' : '#334155';

  return (
    <group
      position={house.pos}
      rotation={[0, house.rot, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onHouseClick?.(house);
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = 'auto'; }}
    >
      {/* Main cabin */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 1.44, 1.4]} />
        <meshStandardMaterial color={decorated ? house.wallColor : '#6b7a90'} roughness={0.86} />
      </mesh>
      {/* Solid roof + raised non-overlapping snow cap */}
      <mesh position={[0, 1.76, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[1.52, 0.96, 4]} />
        <meshStandardMaterial color={decorated ? house.roofColor : '#2c3a4f'} roughness={0.78} />
      </mesh>
      <mesh position={[0, 1.98, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.6, 0.82, 4]} />
        <meshStandardMaterial color={decorated ? '#f4f8ff' : '#c6d2e4'} roughness={0.72} />
      </mesh>
      {/* Chimney */}
      <mesh position={[0.45, 2.25, -0.25]}>
        <boxGeometry args={[0.26, 0.75, 0.26]} />
        <meshStandardMaterial color={decorated ? '#6e3b2e' : '#3d4859'} />
      </mesh>

      {decorated && (
        <group ref={smokeRef} position={[0.45, 2.7, -0.25]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i}>
              <sphereGeometry args={[0.12, 8, 8]} />
              <meshBasicMaterial color="#eef5ff" transparent opacity={0.34} depthWrite={false} />
            </mesh>
          ))}
        </group>
      )}

      {/* Windows & Door (proud of wall to avoid z-fighting) */}
      <mesh position={[-0.46, 0.78, 0.72]}><boxGeometry args={[0.38, 0.38, 0.04]} /><meshBasicMaterial color={windowColor} /></mesh>
      <mesh position={[0.46, 0.78, 0.72]}><boxGeometry args={[0.38, 0.38, 0.04]} /><meshBasicMaterial color={windowColor} /></mesh>
      <mesh position={[0, 0.42, 0.72]}><boxGeometry args={[0.36, 0.72, 0.05]} /><meshStandardMaterial color={doorColor} /></mesh>

      {/* 1. LIGHTS */}
      {has('lights') && (
        <>
          {[-0.82, -0.58, -0.34, -0.1, 0.14, 0.38, 0.62, 0.84].map((lx, idx) => (
            <mesh key={idx} position={[lx, 1.44, 0.84]}>
              <sphereGeometry args={[0.085, 10, 10]} />
              <meshBasicMaterial color={['#ffe38a', '#ff4d6d', '#34d399', '#7dd3fc'][idx % 4]} />
            </mesh>
          ))}
          <pointLight position={[0, 1.38, 1.65]} intensity={3.2} distance={6.2} color="#ffd06b" />
        </>
      )}

      {/* 2. WREATH */}
      {has('wreath') && (
        <group position={[0, 0.62, 0.79]}>
          <mesh><torusGeometry args={[0.19, 0.058, 10, 20]} /><meshStandardMaterial color="#15803d" /></mesh>
          <mesh position={[0, 0.19, 0.03]}><boxGeometry args={[0.16, 0.09, 0.06]} /><meshStandardMaterial color="#dc2626" /></mesh>
          <mesh position={[-0.14, -0.05, 0.05]}><sphereGeometry args={[0.035, 6, 6]} /><meshStandardMaterial color="#dc2626" /></mesh>
          <mesh position={[0.14, -0.05, 0.05]}><sphereGeometry args={[0.035, 6, 6]} /><meshStandardMaterial color="#dc2626" /></mesh>
        </group>
      )}

      {/* 3. GARLAND */}
      {has('garland') && (
        <group position={[0, 1.18, 0.79]}>
          {[-0.68, -0.34, 0, 0.34, 0.68].map((gx, i) => (
            <group key={i} position={[gx, i % 2 === 0 ? 0.05 : -0.04, 0]}>
              <mesh><sphereGeometry args={[0.12, 8, 8]} /><meshStandardMaterial color="#166534" /></mesh>
              <mesh position={[0, 0, 0.1]}><sphereGeometry args={[0.04, 6, 6]} /><meshStandardMaterial color="#ef4444" /></mesh>
            </group>
          ))}
        </group>
      )}

      {/* 4. ROOF STAR */}
      {has('star') && (
        <group ref={starRef} position={[0, 2.74, 0]}>
          <mesh><octahedronGeometry args={[0.32, 0]} /><meshStandardMaterial color="#ffe38a" emissive="#f5c542" emissiveIntensity={1.85} metalness={0.85} /></mesh>
          <pointLight intensity={3.8} distance={5.8} color="#ffe38a" />
        </group>
      )}

      {/* 5. CANDY CANES */}
      {has('candy') && (
        <>
          {[-0.31, 0.31].map((cx, i) => (
            <group key={i} position={[cx, 0.42, 0.86]}>
              <mesh><cylinderGeometry args={[0.052, 0.052, 0.84, 8]} /><meshStandardMaterial color="#dc2626" /></mesh>
              <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.056, 0.056, 0.14, 8]} /><meshStandardMaterial color="#ffffff" /></mesh>
              <mesh position={[0, -0.1, 0]}><cylinderGeometry args={[0.056, 0.056, 0.14, 8]} /><meshStandardMaterial color="#ffffff" /></mesh>
              <mesh position={[i === 0 ? -0.08 : 0.08, 0.42, 0]} rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.09, 0.042, 8, 12, Math.PI]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            </group>
          ))}
        </>
      )}

      {/* 6. GOLD BELLS */}
      {has('bell') && (
        <>
          {[-0.46, 0.46].map((bx, i) => (
            <group key={i} position={[bx, 1.07, 0.82]}>
              <mesh><coneGeometry args={[0.12, 0.2, 10]} /><meshStandardMaterial color="#f5c542" emissive="#d97706" emissiveIntensity={0.45} metalness={0.88} roughness={0.18} /></mesh>
              <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.045, 6, 6]} /><meshStandardMaterial color="#dc2626" /></mesh>
            </group>
          ))}
        </>
      )}

      {/* 7. RIBBONS & BOWS */}
      {has('ribbon') && (
        <group position={[0, 0.92, 0.82]}>
          {/* Big festive crimson bow atop doorway + draping vertical ribbons */}
          <mesh><sphereGeometry args={[0.075, 8, 8]} /><meshStandardMaterial color="#e11d48" /></mesh>
          <mesh position={[-0.14, 0.03, 0]} rotation={[0, 0, 0.35]}><boxGeometry args={[0.2, 0.11, 0.06]} /><meshStandardMaterial color="#f43f5e" /></mesh>
          <mesh position={[0.14, 0.03, 0]} rotation={[0, 0, -0.35]}><boxGeometry args={[0.2, 0.11, 0.06]} /><meshStandardMaterial color="#f43f5e" /></mesh>
          <mesh position={[-0.08, -0.16, 0]} rotation={[0, 0, 0.18]}><boxGeometry args={[0.06, 0.28, 0.04]} /><meshStandardMaterial color="#e11d48" /></mesh>
          <mesh position={[0.08, -0.16, 0]} rotation={[0, 0, -0.18]}><boxGeometry args={[0.06, 0.28, 0.04]} /><meshStandardMaterial color="#e11d48" /></mesh>
          {/* Corner roof ribbons */}
          <mesh position={[-0.75, 0.44, 0.02]}><boxGeometry args={[0.22, 0.12, 0.08]} /><meshStandardMaterial color="#f43f5e" /></mesh>
          <mesh position={[0.75, 0.44, 0.02]}><boxGeometry args={[0.22, 0.12, 0.08]} /><meshStandardMaterial color="#f43f5e" /></mesh>
        </group>
      )}

      {/* 8. SNOWFLAKES */}
      {has('snowflake') && (
        <group position={[0, 1.88, 0.88]}>
          <mesh><octahedronGeometry args={[0.24, 0]} /><meshStandardMaterial color="#bae6fd" emissive="#7dd3fc" emissiveIntensity={1.2} /></mesh>
          <mesh rotation={[0, 0, Math.PI / 4]}><boxGeometry args={[0.48, 0.07, 0.07]} /><meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.9} /></mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]}><boxGeometry args={[0.48, 0.07, 0.07]} /><meshStandardMaterial color="#e0f2fe" emissive="#bae6fd" emissiveIntensity={0.9} /></mesh>
        </group>
      )}

      {/* 9. FESTIVE LANTERNS */}
      {has('lantern') && (
        <>
          {[-0.58, 0.58].map((lx, i) => (
            <group key={i} position={[lx, 0.26, 0.98]}>
              <mesh><boxGeometry args={[0.22, 0.34, 0.22]} /><meshBasicMaterial color="#ffe79e" /></mesh>
              <mesh position={[0, 0.2, 0]}><coneGeometry args={[0.18, 0.14, 4]} /><meshStandardMaterial color="#1f2937" /></mesh>
              <pointLight position={[0, 0.12, 0.22]} intensity={2.2} distance={3.8} color="#ffd570" />
            </group>
          ))}
        </>
      )}

      {/* 10. WINDOW DECORATIONS (wooden window frames, muntins, glowing windowsill candles!) */}
      {has('windowDecor') && (
        <>
          {[-0.46, 0.46].map((wx, i) => (
            <group key={i} position={[wx, 0.78, 0.76]}>
              {/* Cross muntin bars */}
              <mesh><boxGeometry args={[0.42, 0.04, 0.04]} /><meshStandardMaterial color="#fef3c7" /></mesh>
              <mesh><boxGeometry args={[0.04, 0.42, 0.04]} /><meshStandardMaterial color="#fef3c7" /></mesh>
              {/* Festive windowsill box & tiny glowing candle */}
              <mesh position={[0, -0.22, 0.04]}><boxGeometry args={[0.48, 0.07, 0.1]} /><meshStandardMaterial color="#7f1d1d" /></mesh>
              <mesh position={[0, -0.14, 0.05]}><cylinderGeometry args={[0.025, 0.025, 0.1, 6]} /><meshStandardMaterial color="#fffbeb" /></mesh>
              <mesh position={[0, -0.07, 0.05]}><sphereGeometry args={[0.032, 6, 6]} /><meshBasicMaterial color="#fde047" /></mesh>
            </group>
          ))}
        </>
      )}

      {/* 11. LITTLE CHRISTMAS TREE right beside the cottage porch */}
      {has('miniTree') && (
        <group position={[-0.98, 0, 0.88]} scale={0.58}>
          <mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.09, 0.11, 0.48, 6]} /><meshStandardMaterial color="#5c311b" /></mesh>
          <mesh position={[0, 0.72, 0]}><coneGeometry args={[0.56, 0.9, 8]} /><meshStandardMaterial color="#15803d" /></mesh>
          <mesh position={[0, 1.24, 0]}><coneGeometry args={[0.38, 0.7, 8]} /><meshStandardMaterial color="#16a34a" /></mesh>
          <mesh position={[0, 1.66, 0]}><octahedronGeometry args={[0.16, 0]} /><meshStandardMaterial color="#ffe38a" emissive="#f5c542" emissiveIntensity={1.6} /></mesh>
          <mesh position={[0.25, 0.72, 0.28]}><sphereGeometry args={[0.07, 6, 6]} /><meshBasicMaterial color="#ef4444" /></mesh>
          <mesh position={[-0.22, 0.92, 0.24]}><sphereGeometry args={[0.07, 6, 6]} /><meshBasicMaterial color="#fde047" /></mesh>
          <mesh position={[0.16, 1.18, 0.18]}><sphereGeometry args={[0.06, 6, 6]} /><meshBasicMaterial color="#7dd3fc" /></mesh>
        </group>
      )}

      {decorated && <pointLight position={[0, 1.0, 1.55]} intensity={2.1} distance={5.4} color="#ffd06b" />}

      {/* Adorable Unique Woodland Resident(s) outside their cottage! */}
      <WoodlandCreature3D
        species={house.species}
        position={[0.88, 0, 1.15]}
        cheerful={decorated}
        celebrating={delivered || celebrating}
        phase={house.pos[0]}
      />
      {(house.species === 'rabbits' || house.species === 'penguins' || house.species === 'bears' || house.species === 'deer') && (
        <WoodlandCreature3D
          species={house.species}
          position={[1.38, 0, 0.95]}
          scale={0.72}
          cheerful={decorated}
          celebrating={delivered || celebrating}
          phase={house.pos[0] + 1.4}
        />
      )}

      {/* Enchanted Glowing Gift Box & Magic Burst on Doorstep when Delivered! */}
      {delivered && (
        <group ref={giftRef} position={[0, 0.88, 1.32]}>
          <mesh>
            <octahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial color={giftColor || '#fde68a'} emissive={giftColor || '#fde68a'} emissiveIntensity={1.6} />
          </mesh>
          <pointLight intensity={3.8} distance={5.2} color={giftColor || '#fde68a'} />
          <Sparkles count={18} scale={1.4} size={2.2} speed={0.8} color={giftColor || '#ffe38a'} />
        </group>
      )}
    </group>
  );
}

function Pine({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.12, 0.16, 0.7, 7]} /><meshStandardMaterial color="#4e2e1a" /></mesh>
      <mesh position={[0, 1.15, 0]}><coneGeometry args={[0.92, 1.5, 8]} /><meshStandardMaterial color="#0f4730" /></mesh>
      <mesh position={[0, 1.95, 0]}><coneGeometry args={[0.72, 1.25, 8]} /><meshStandardMaterial color="#145c3f" /></mesh>
      <mesh position={[0, 2.6, 0]}><coneGeometry args={[0.48, 0.95, 8]} /><meshStandardMaterial color="#1b6f4c" /></mesh>
      <mesh position={[0, 3.04, 0]}><coneGeometry args={[0.3, 0.36, 8]} /><meshStandardMaterial color="#f5f9ff" /></mesh>
    </group>
  );
}

function StreetLamp({ position, lit, onSpark }) {
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSpark?.('✨ Tiny golden stars sparkle around the lantern!');
      }}
    >
      <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.045, 0.065, 1.85, 6]} /><meshStandardMaterial color="#1f2937" metalness={0.7} /></mesh>
      <mesh position={[0, 1.94, 0]}><sphereGeometry args={[0.16, 10, 10]} /><meshBasicMaterial color={lit ? '#ffe79e' : '#475569'} /></mesh>
      {lit && <pointLight position={[0, 1.88, 0]} intensity={2.4} distance={5.4} color="#ffd570" />}
    </group>
  );
}

function GiantTree3D({ ornaments, litUp, topStarPlaced, canDecorate, onPlaceOrnament }) {
  const groupRef = useRef();
  const starRef = useRef();
  const lightsRef = useRef();

  const fairyLights = useMemo(() => {
    const arr = [];
    const cols = ['#ffe38a', '#f9a8d4', '#7dd3fc', '#fde68a', '#6ee7b7'];
    for (let i = 0; i < 72; i++) {
      const t = i / 72;
      const a = t * Math.PI * 16;
      const y = 0.9 + t * 4.75;
      const r = (1 - t * 0.86) * 2.45;
      arr.push({ pos: [Math.cos(a) * r, y, Math.sin(a) * r], color: cols[i % cols.length] });
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (starRef.current) starRef.current.rotation.y = t * 0.7;
    if (lightsRef.current && litUp) {
      lightsRef.current.children.forEach((b, i) => {
        const s = 0.85 + Math.sin(t * 3.8 + i) * 0.3;
        b.scale.set(s, s, s);
      });
    }
  });

  const handleConeClick = (e) => {
    if (!canDecorate || !groupRef.current) return;
    e.stopPropagation();
    const localPt = groupRef.current.worldToLocal(e.point.clone());
    const len = Math.hypot(localPt.x, localPt.z) || 1;
    onPlaceOrnament?.([localPt.x + (localPt.x / len) * 0.1, localPt.y, localPt.z + (localPt.z / len) * 0.1]);
  };

  return (
    <group ref={groupRef} position={[0, 0, -1]}>
      <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.3, 0.38, 1.1, 10]} /><meshStandardMaterial color="#4e2e1a" /></mesh>
      {[
        { y: 1.9, r: 2.55, h: 2.6, c: '#0d472e' },
        { y: 3.2, r: 2.0, h: 2.3, c: '#11583a' },
        { y: 4.35, r: 1.45, h: 1.95, c: '#166a46' },
        { y: 5.35, r: 0.88, h: 1.45, c: '#1d7d54' },
      ].map((t, idx) => (
        <mesh
          key={idx}
          position={[0, t.y, 0]}
          onClick={handleConeClick}
          onPointerOver={() => { if (canDecorate) document.body.style.cursor = 'crosshair'; }}
          onPointerOut={() => { document.body.style.cursor = 'auto'; }}
          castShadow
        >
          <coneGeometry args={[t.r, t.h, 14]} />
          <meshStandardMaterial color={t.c} roughness={0.78} />
        </mesh>
      ))}
      {(topStarPlaced || litUp) && (
        <group ref={starRef} position={[0, 6.24, 0]}>
          <mesh>
            <octahedronGeometry args={[litUp ? 0.52 : 0.34, 0]} />
            <meshStandardMaterial color="#ffe38a" emissive="#f5c542" emissiveIntensity={litUp ? 2.2 : 0.9} metalness={0.85} />
          </mesh>
          <pointLight intensity={litUp ? 8.0 : 3.0} distance={litUp ? 18 : 8} color="#ffe38a" />
        </group>
      )}
      {ornaments.map((orn) => (
        <mesh key={orn.id} position={orn.pos}>
          {orn.shape === 'octa' ? <octahedronGeometry args={[0.14, 0]} /> : orn.shape === 'box' ? <boxGeometry args={[0.19, 0.19, 0.19]} /> : orn.shape === 'cone' ? <coneGeometry args={[0.12, 0.22, 8]} /> : orn.shape === 'torus' ? <torusGeometry args={[0.11, 0.04, 8, 16]} /> : <sphereGeometry args={[0.14, 12, 12]} />}
          <meshStandardMaterial color={orn.color} metalness={0.72} roughness={0.2} emissive={orn.color} emissiveIntensity={litUp ? 0.32 : 0.08} />
        </mesh>
      ))}
      {litUp && (
        <group ref={lightsRef}>
          {fairyLights.map((l, idx) => (
            <mesh key={idx} position={l.pos}><sphereGeometry args={[0.072, 8, 8]} /><meshBasicMaterial color={l.color} /></mesh>
          ))}
        </group>
      )}
    </group>
  );
}

// Playful Snow Playground Props (hill, animated sled, snow angel, flying snowballs, playmates!)
function SnowPlaygroundProps({ showAngel, sledNonce, snowballNonce }) {
  const sledRef = useRef();
  const ballRef = useRef();
  const sledTimer = useRef(0);
  const ballTimer = useRef(0);
  const lastSled = useRef(0);
  const lastBall = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (sledNonce !== lastSled.current) {
      lastSled.current = sledNonce;
      sledTimer.current = 1.6;
    }
    if (sledRef.current) {
      if (sledTimer.current > 0) {
        sledTimer.current = Math.max(0, sledTimer.current - dt);
        const p = 1 - sledTimer.current / 1.6;
        sledRef.current.position.set(
          THREE.MathUtils.lerp(7.2, 4.9, p),
          THREE.MathUtils.lerp(1.7, 0.14, p * p),
          THREE.MathUtils.lerp(2.5, 3.6, p)
        );
      } else {
        sledRef.current.position.set(7.2, 1.72, 2.5);
      }
    }

    if (snowballNonce !== lastBall.current) {
      lastBall.current = snowballNonce;
      ballTimer.current = 0.85;
    }
    if (ballRef.current) {
      if (ballTimer.current > 0) {
        ballTimer.current = Math.max(0, ballTimer.current - dt);
        const p = 1 - ballTimer.current / 0.85;
        ballRef.current.visible = true;
        ballRef.current.position.set(
          THREE.MathUtils.lerp(6.4, 3.2, p),
          1.1 + Math.sin(p * Math.PI) * 1.9,
          THREE.MathUtils.lerp(4.8, 1.4, p)
        );
      } else {
        ballRef.current.visible = false;
      }
    }
  });

  return (
    <group>
      {/* Gentle snow sledding hill */}
      <mesh position={[7.4, 0.15, 2.2]} scale={[1.6, 1.0, 1.4]} receiveShadow>
        <sphereGeometry args={[1.6, 16, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#edf4ff" roughness={0.85} />
      </mesh>
      {/* Animated wooden sled */}
      <group ref={sledRef} position={[7.2, 1.72, 2.5]} rotation={[0.25, -0.5, 0.25]}>
        <mesh><boxGeometry args={[0.78, 0.12, 0.44]} /><meshStandardMaterial color="#b45309" /></mesh>
        <mesh position={[0, -0.1, -0.16]}><boxGeometry args={[0.9, 0.05, 0.05]} /><meshStandardMaterial color="#cbd5e1" metalness={0.7} /></mesh>
        <mesh position={[0, -0.1, 0.16]}><boxGeometry args={[0.9, 0.05, 0.05]} /><meshStandardMaterial color="#cbd5e1" metalness={0.7} /></mesh>
      </group>
      {/* Glowing Snow Angel Imprint */}
      {showAngel && (
        <group position={[5.1, 0.05, 3.1]} rotation={[-Math.PI / 2, 0, 0.4]}>
          <mesh><circleGeometry args={[0.22, 14]} /><meshBasicMaterial color="#bae6fd" transparent opacity={0.8} /></mesh>
          <mesh position={[0, -0.45, 0]}><circleGeometry args={[0.3, 14]} /><meshBasicMaterial color="#bae6fd" transparent opacity={0.7} /></mesh>
          <mesh position={[-0.42, -0.24, 0]} rotation={[0, 0, 0.45]}><planeGeometry args={[0.62, 0.36]} /><meshBasicMaterial color="#bae6fd" transparent opacity={0.72} /></mesh>
          <mesh position={[0.42, -0.24, 0]} rotation={[0, 0, -0.45]}><planeGeometry args={[0.62, 0.36]} /><meshBasicMaterial color="#bae6fd" transparent opacity={0.72} /></mesh>
          <Sparkles count={16} scale={[1.8, 1.2, 0.4]} size={2} speed={0.6} color="#fff7ed" />
        </group>
      )}
      {/* Flying Snowball projectile */}
      <mesh ref={ballRef} visible={false}>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshStandardMaterial color="#ffffff" emissive="#dbeafe" emissiveIntensity={0.4} />
      </mesh>
      {/* Playful woodland friends in clearing */}
      <WoodlandCreature3D species="rabbits" position={[3.3, 0, 2.8]} cheerful phase={0.4} />
      <WoodlandCreature3D species="penguins" position={[5.4, 0, 0.8]} cheerful phase={1.7} />
    </group>
  );
}

// Elves & Glowing Wrapped Gifts around Santa's Gift Workshop!
function WorkshopShowcase3D({ visible }) {
  if (!visible) return null;
  return (
    <group position={[-4.5, 0, 0.2]}>
      <mesh position={[0, 0.42, -0.6]} castShadow>
        <boxGeometry args={[2.6, 0.84, 0.9]} />
        <meshStandardMaterial color="#78350f" roughness={0.78} />
      </mesh>
      {[-0.85, -0.25, 0.35, 0.9].map((gx, i) => (
        <mesh key={i} position={[gx, 0.98, -0.6]}>
          <boxGeometry args={[0.38, 0.38, 0.38]} />
          <meshStandardMaterial color={['#f43f5e', '#f5c542', '#38bdf8', '#a855f7'][i]} emissive={['#f43f5e', '#f5c542', '#38bdf8', '#a855f7'][i]} emissiveIntensity={0.35} />
        </mesh>
      ))}
      <Elf3D position={[-1.4, 0, 0.25]} color="#16a34a" hatColor="#dc2626" phase={0} />
      <Elf3D position={[1.35, 0, 0.2]} color="#0284c7" hatColor="#f5c542" phase={1.8} />
      <Sparkles count={28} scale={[3.4, 2.2, 2.2]} position={[0, 1.3, -0.3]} size={2.5} speed={0.5} color="#ffe38a" />
    </group>
  );
}

// In-world 3D Celebration Gathering (elves + woodland creatures dancing around the tree!)
function CelebrationGathering3D({ visible }) {
  if (!visible) return null;
  const party = [
    { type: 'elf', pos: [-2.1, 0, 1.5], color: '#16a34a', hat: '#dc2626', p: 0.2 },
    { type: 'elf', pos: [2.2, 0, 1.6], color: '#dc2626', hat: '#16a34a', p: 1.1 },
    { type: 'elf', pos: [0.3, 0, 2.6], color: '#0284c7', hat: '#f5c542', p: 2.3 },
    { type: 'creature', species: 'rabbits', pos: [-2.9, 0, 0.4], p: 0.5 },
    { type: 'creature', species: 'fox', pos: [-1.4, 0, 3.0], p: 1.5 },
    { type: 'creature', species: 'penguins', pos: [1.5, 0, 2.8], p: 2.1 },
    { type: 'creature', species: 'bears', pos: [2.9, 0, 0.2], p: 0.9 },
    { type: 'creature', species: 'deer', pos: [-0.8, 0, -4.1], p: 1.8 },
    { type: 'creature', species: 'mouse', pos: [1.1, 0, -4.0], p: 2.7 },
  ];
  return (
    <group>
      {party.map((item, idx) =>
        item.type === 'elf' ? (
          <Elf3D key={idx} position={item.pos} color={item.color} hatColor={item.hat} phase={item.p} dancing />
        ) : (
          <WoodlandCreature3D key={idx} species={item.species} position={item.pos} celebrating phase={item.p} />
        )
      )}
    </group>
  );
}

// Smooth Cinematic Camera Director
function CameraDirector({ chapterId, activeHouse, deliveryPhase, reducedMotion }) {
  const chapter = STORY_CHAPTERS.find((s) => s.id === chapterId) || STORY_CHAPTERS[0];
  let goalPos = chapter.camPos;
  let goalTarget = chapter.target;

  if (chapterId === 'decorate-houses' && activeHouse) {
    goalPos = activeHouse.camPos;
    goalTarget = activeHouse.target;
  } else if (chapterId === 'village-delivery') {
    if (deliveryPhase === 'takeoff') {
      goalPos = [0, 10.2, 16.2];
      goalTarget = [0, 1.4, -1.5];
    } else if (activeHouse) {
      goalPos = deliveryPhase === 'opening' ? activeHouse.closeCamPos : activeHouse.camPos;
      goalTarget = activeHouse.target;
    }
  }

  const lookTarget = useRef(new THREE.Vector3(...goalTarget));

  useFrame(({ camera, clock }) => {
    const t = clock.getElapsedTime();
    let driftX = reducedMotion ? 0 : Math.sin(t * 0.2) * 0.25;
    let driftZ = 0;
    if (!reducedMotion && chapterId === 'forgotten') {
      driftX = Math.sin(t * 0.16) * 2.4;
      driftZ = Math.cos(t * 0.16) * 0.9;
    } else if (!reducedMotion && chapterId === 'goodbye') {
      driftX = Math.sin(t * 0.18) * 3.8;
    }
    camera.position.lerp(new THREE.Vector3(goalPos[0] + driftX, goalPos[1], goalPos[2] + driftZ), reducedMotion ? 0.25 : 0.036);
    lookTarget.current.lerp(new THREE.Vector3(...goalTarget), reducedMotion ? 0.25 : 0.045);
    camera.lookAt(lookTarget.current);
  });
  return null;
}

export function EnchantedWorldCanvas({
  chapterId,
  activeHouseIdx = 0,
  deliveryPhase = 'approach',
  houseDecorMap = {},
  deliveredHouses = [],
  houseGiftColors = {},
  ornaments,
  treeLit,
  topStarPlaced = false,
  snowmanConfig,
  showAngel = false,
  sledNonce = 0,
  snowballNonce = 0,
  stormBoost,
  happyBounce,
  reducedMotion,
  onPlaceOrnament,
  onHouseClick,
  onCharacterClick,
  onLampSpark,
}) {
  const activeHouse = VILLAGE_HOUSES[activeHouseIdx] || VILLAGE_HOUSES[0];
  const decoratedCount = VILLAGE_HOUSES.filter((h) => (houseDecorMap[h.id]?.length || 0) > 0).length;
  const celebrating = chapterId === 'goodbye' || (chapterId === 'tree' && treeLit);
  const magicRatio = celebrating
    ? 1
    : Math.min(1, (decoratedCount + (treeLit ? 2 : 0)) / (VILLAGE_HOUSES.length + 2));

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 4.9, 15.6], fov: 46, near: 0.5, far: 180 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      {/* Sky transitions from cold forgotten overcast → deep starlit aurora night */}
      <color attach="background" args={[magicRatio > 0.45 ? '#07142f' : '#091122']} />
      <fog attach="fog" args={[magicRatio > 0.45 ? '#07142f' : '#091122', 26, 78]} />
      <ambientLight intensity={0.28 + magicRatio * 0.34} color={magicRatio > 0.4 ? '#bfd9ff' : '#8ea4c2'} />
      <directionalLight
        position={[12, 18, 10]}
        intensity={0.58 + magicRatio * 0.6}
        color="#fff1c4"
        castShadow
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <hemisphereLight args={['#3b5998', '#0e1d36', 0.34 + magicRatio * 0.25]} />

      <CameraDirector
        chapterId={chapterId}
        activeHouse={activeHouse}
        deliveryPhase={deliveryPhase}
        reducedMotion={reducedMotion}
      />
      <Stars radius={74} depth={32} count={1500} factor={3.3} fade speed={0.4} />
      <WinterClouds visibleRatio={Math.max(0, 1 - magicRatio * 1.4)} />
      <NorthernLights magicRatio={magicRatio} />

      <mesh position={[12, 14.5, -42]}>
        <sphereGeometry args={[3.1, 28, 28]} />
        <meshBasicMaterial color={magicRatio > 0.3 ? '#fff3c7' : '#d2dfed'} />
      </mesh>

      <MountainRanges3D />

      {/* Ground disk strictly bounded inside mountain skirt (zero overlap flicker!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[22.8, 64]} />
        <meshStandardMaterial color="#e8f0fc" roughness={0.92} />
      </mesh>

      {/* Banked frozen lake with strict vertical separation */}
      <group position={[6.2, 0, -4.6]}>
        <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[3.55, 3.8, 0.1, 40]} /><meshStandardMaterial color="#dce8fa" roughness={0.9} /></mesh>
        <mesh position={[0, 0.125, 0]}><cylinderGeometry args={[3.22, 3.22, 0.03, 40]} /><meshPhysicalMaterial color="#8ecae6" roughness={0.08} metalness={0.28} reflectivity={0.95} clearcoat={1} /></mesh>
      </group>

      <GiantTree3D
        ornaments={ornaments}
        litUp={treeLit}
        topStarPlaced={topStarPlaced}
        canDecorate={chapterId === 'tree'}
        onPlaceOrnament={onPlaceOrnament}
      />

      {/* All 6 Transformable Village Houses with 11 distinct props + species residents! */}
      {VILLAGE_HOUSES.map((house) => (
        <TransformHouse
          key={house.id}
          house={house}
          decorList={houseDecorMap[house.id] || []}
          delivered={deliveredHouses.includes(house.id)}
          giftColor={houseGiftColors[house.id]}
          celebrating={celebrating}
          onHouseClick={onHouseClick}
        />
      ))}

      {[[-3.4, 0, -6.0, 1.1], [3.6, 0, -6.2, 1.2], [-7.8, 0, -0.5, 0.95], [8.2, 0, 0.8, 1.05], [-10.8, 0, -3.2, 1.25], [11.2, 0, -3.4, 1.2]].map(([x, y, z, s], i) => (
        <Pine key={i} position={[x, y, z]} scale={s} />
      ))}

      {[[-2.6, 0, 2.2], [2.6, 0, 2.2], [-6.2, 0, 0.9]].map((pos, i) => (
        <StreetLamp key={i} position={pos} lit={magicRatio > 0.18 || treeLit} onSpark={onLampSpark} />
      ))}

      <SnowPlaygroundProps
        showAngel={showAngel}
        sledNonce={sledNonce}
        snowballNonce={snowballNonce}
      />
      <WorkshopShowcase3D visible={chapterId === 'workshop'} />
      <CelebrationGathering3D visible={celebrating} />

      <Santa3D
        chapterId={chapterId}
        activeHouse={activeHouse}
        happyBounce={happyBounce}
        celebrating={celebrating}
        onInteract={onCharacterClick}
      />
      <Snowman3D
        config={snowmanConfig}
        position={[4.2, 0, 1.4]}
        celebrating={celebrating}
        onInteract={onCharacterClick}
      />
      <SleighWithReindeer3D
        chapterId={chapterId}
        activeHouse={activeHouse}
        deliveryPhase={deliveryPhase}
      />
      <LayeredSnow3D
        stormBoost={stormBoost}
        magicGolden={celebrating}
        reducedMotion={reducedMotion}
      />

      {magicRatio > 0.45 && !reducedMotion && (
        <Sparkles
          count={celebrating ? 120 : 75}
          scale={[18, 8.5, 14]}
          position={[0, 4, 0]}
          size={celebrating ? 2.8 : 2.3}
          speed={0.45}
          color="#ffe38a"
        />
      )}
    </Canvas>
  );
}
