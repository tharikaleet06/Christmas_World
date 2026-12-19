import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';

// Expressive stylized woodland creature per village cottage (rabbits, fox, penguins, bears, mouse, deer)
export function WoodlandCreature3D({
  species = 'rabbits',
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
  cheerful = false,
  celebrating = false,
  phase = 0,
  onClick,
}) {
  const ref = useRef();

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() + phase;
    const amp = celebrating ? 0.28 : cheerful ? 0.12 : 0.025;
    const freq = celebrating ? 6.2 : cheerful ? 3.5 : 1.6;
    ref.current.position.y = position[1] + Math.abs(Math.sin(t * freq)) * amp;
    if (species === 'penguins' && (cheerful || celebrating)) {
      ref.current.rotation.z = Math.sin(t * 5.0) * 0.18;
    } else if (celebrating) {
      ref.current.rotation.z = Math.sin(t * 4.0) * 0.08;
    } else {
      ref.current.rotation.z = 0;
    }
  });

  const baseColor = useMemo(() => {
    switch (species) {
      case 'fox': return '#ea580c';
      case 'penguins': return '#1e293b';
      case 'bears': return '#78350f';
      case 'mouse': return '#94a3b8';
      case 'deer': return '#a16207';
      default: return '#f8fafc';
    }
  }, [species]);

  const muted = !cheerful && !celebrating;
  const bodyColor = muted ? '#94a3b8' : baseColor;

  return (
    <group
      ref={ref}
      position={position}
      rotation={[0, rotation, 0]}
      scale={scale}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Body */}
      <mesh position={[0, 0.24, 0]} castShadow>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial color={bodyColor} roughness={0.78} />
      </mesh>
      {/* Penguin white belly / deer cream belly */}
      {(species === 'penguins' || species === 'fox' || species === 'deer') && (
        <mesh position={[0, 0.22, 0.11]}>
          <sphereGeometry args={[0.135, 10, 10]} />
          <meshStandardMaterial color={muted ? '#cbd5e1' : '#fff8ef'} />
        </mesh>
      )}
      {/* Head */}
      <mesh position={[0, 0.5, 0.02]} castShadow>
        <sphereGeometry args={[0.16, 12, 12]} />
        <meshStandardMaterial color={bodyColor} roughness={0.72} />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.055, 0.53, 0.15]}><sphereGeometry args={[0.022, 6, 6]} /><meshBasicMaterial color="#0f172a" /></mesh>
      <mesh position={[0.055, 0.53, 0.15]}><sphereGeometry args={[0.022, 6, 6]} /><meshBasicMaterial color="#0f172a" /></mesh>

      {/* Species-specific adorable details */}
      {species === 'rabbits' && (
        <>
          <mesh position={[-0.065, 0.72, 0]} rotation={[0.1, 0, 0.12]}><capsuleGeometry args={[0.036, 0.18, 4, 8]} /><meshStandardMaterial color={bodyColor} /></mesh>
          <mesh position={[0.065, 0.72, 0]} rotation={[0.1, 0, -0.12]}><capsuleGeometry args={[0.036, 0.18, 4, 8]} /><meshStandardMaterial color={bodyColor} /></mesh>
          <mesh position={[0, 0.22, -0.19]}><sphereGeometry args={[0.06, 8, 8]} /><meshStandardMaterial color="#ffffff" /></mesh>
          <mesh position={[0, 0.49, 0.17]}><sphereGeometry args={[0.024, 6, 6]} /><meshStandardMaterial color="#f472b6" /></mesh>
        </>
      )}

      {species === 'fox' && (
        <>
          <mesh position={[-0.09, 0.64, 0]} rotation={[0, 0, 0.25]}><coneGeometry args={[0.055, 0.14, 6]} /><meshStandardMaterial color={bodyColor} /></mesh>
          <mesh position={[0.09, 0.64, 0]} rotation={[0, 0, -0.25]}><coneGeometry args={[0.055, 0.14, 6]} /><meshStandardMaterial color={bodyColor} /></mesh>
          <mesh position={[0, 0.47, 0.16]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.055, 0.12, 8]} /><meshStandardMaterial color="#fff7ed" /></mesh>
          <mesh position={[0.06, 0.18, -0.24]} rotation={[0.8, 0.3, 0]}><coneGeometry args={[0.085, 0.28, 8]} /><meshStandardMaterial color={bodyColor} /></mesh>
          <mesh position={[0.1, 0.27, -0.34]}><sphereGeometry args={[0.055, 8, 8]} /><meshStandardMaterial color="#ffffff" /></mesh>
          {/* Red winter scarf */}
          <mesh position={[0, 0.37, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.14, 0.032, 6, 14]} /><meshStandardMaterial color="#dc2626" /></mesh>
        </>
      )}

      {species === 'penguins' && (
        <>
          <mesh position={[0, 0.48, 0.17]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.036, 0.1, 6]} /><meshStandardMaterial color="#f59e0b" /></mesh>
          <mesh position={[-0.07, 0.03, 0.08]}><boxGeometry args={[0.08, 0.04, 0.12]} /><meshStandardMaterial color="#f59e0b" /></mesh>
          <mesh position={[0.07, 0.03, 0.08]}><boxGeometry args={[0.08, 0.04, 0.12]} /><meshStandardMaterial color="#f59e0b" /></mesh>
          <mesh position={[-0.21, 0.28, 0]} rotation={[0, 0, 0.45]}><boxGeometry args={[0.05, 0.22, 0.1]} /><meshStandardMaterial color={bodyColor} /></mesh>
          <mesh position={[0.21, 0.28, 0]} rotation={[0, 0, -0.45]}><boxGeometry args={[0.05, 0.22, 0.1]} /><meshStandardMaterial color={bodyColor} /></mesh>
        </>
      )}

      {species === 'bears' && (
        <>
          <mesh position={[-0.12, 0.62, 0]}><sphereGeometry args={[0.058, 8, 8]} /><meshStandardMaterial color={bodyColor} /></mesh>
          <mesh position={[0.12, 0.62, 0]}><sphereGeometry args={[0.058, 8, 8]} /><meshStandardMaterial color={bodyColor} /></mesh>
          <mesh position={[0, 0.47, 0.14]}><sphereGeometry args={[0.068, 8, 8]} /><meshStandardMaterial color="#fde6c4" /></mesh>
          <mesh position={[0, 0.485, 0.2]}><sphereGeometry args={[0.025, 6, 6]} /><meshStandardMaterial color="#1e1b18" /></mesh>
        </>
      )}

      {species === 'mouse' && (
        <>
          <mesh position={[-0.12, 0.62, 0]}><sphereGeometry args={[0.075, 10, 10]} /><meshStandardMaterial color="#f9a8d4" /></mesh>
          <mesh position={[0.12, 0.62, 0]}><sphereGeometry args={[0.075, 10, 10]} /><meshStandardMaterial color="#f9a8d4" /></mesh>
          {/* Cute baker chef hat */}
          <mesh position={[0, 0.68, 0]}><cylinderGeometry args={[0.085, 0.08, 0.1, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>
          <mesh position={[0, 0.74, 0]}><sphereGeometry args={[0.095, 10, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>
        </>
      )}

      {species === 'deer' && (
        <>
          <mesh position={[0, 0.48, 0.17]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.048, 0.12, 8]} /><meshStandardMaterial color="#fde6c4" /></mesh>
          <mesh position={[-0.08, 0.7, -0.02]} rotation={[0, 0, 0.35]}><cylinderGeometry args={[0.014, 0.02, 0.24, 5]} /><meshStandardMaterial color="#5b341c" /></mesh>
          <mesh position={[0.08, 0.7, -0.02]} rotation={[0, 0, -0.35]}><cylinderGeometry args={[0.014, 0.02, 0.24, 5]} /><meshStandardMaterial color="#5b341c" /></mesh>
          <mesh position={[-0.14, 0.76, -0.02]} rotation={[0, 0, 0.9]}><cylinderGeometry args={[0.01, 0.014, 0.12, 5]} /><meshStandardMaterial color="#5b341c" /></mesh>
          <mesh position={[0.14, 0.76, -0.02]} rotation={[0, 0, -0.9]}><cylinderGeometry args={[0.01, 0.014, 0.12, 5]} /><meshStandardMaterial color="#5b341c" /></mesh>
        </>
      )}
    </group>
  );
}

// Dancing Santa's Workshop Elf
export function Elf3D({ position = [0, 0, 0], color = '#16a34a', hatColor = '#dc2626', phase = 0, dancing = true }) {
  const ref = useRef();
  const armL = useRef();
  const armR = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() + phase;
    if (dancing) {
      ref.current.position.y = position[1] + Math.abs(Math.sin(t * 5.2)) * 0.18;
      ref.current.rotation.y = Math.sin(t * 2.2) * 0.28;
      if (armL.current) armL.current.rotation.z = 0.7 + Math.sin(t * 6.5) * 0.55;
      if (armR.current) armR.current.rotation.z = -0.7 - Math.sin(t * 6.5) * 0.55;
    }
  });
  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.34, 0]} castShadow><coneGeometry args={[0.22, 0.52, 10]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0, 0.32, 0]}><cylinderGeometry args={[0.18, 0.19, 0.07, 10]} /><meshStandardMaterial color="#f5c542" metalness={0.6} /></mesh>
      <mesh position={[0, 0.68, 0]}><sphereGeometry args={[0.16, 10, 10]} /><meshStandardMaterial color="#fcd9bd" /></mesh>
      <mesh position={[-0.05, 0.7, 0.14]}><sphereGeometry args={[0.02, 6, 6]} /><meshBasicMaterial color="#111" /></mesh>
      <mesh position={[0.05, 0.7, 0.14]}><sphereGeometry args={[0.02, 6, 6]} /><meshBasicMaterial color="#111" /></mesh>
      <mesh position={[0, 0.88, -0.02]} rotation={[-0.2, 0, 0]}><coneGeometry args={[0.16, 0.34, 10]} /><meshStandardMaterial color={hatColor} /></mesh>
      <mesh position={[0, 1.04, -0.08]}><sphereGeometry args={[0.048, 8, 8]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <group ref={armL} position={[-0.22, 0.48, 0]}>
        <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.04, 0.045, 0.24, 6]} /><meshStandardMaterial color={color} /></mesh>
      </group>
      <group ref={armR} position={[0.22, 0.48, 0]}>
        <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.04, 0.045, 0.24, 6]} /><meshStandardMaterial color={color} /></mesh>
      </group>
    </group>
  );
}

// Stylized 3D Reindeer (optional Rudolph glowing red nose!)
export function Reindeer3D({ position = [0, 0, 0], rudolph = false, flying = false, phase = 0 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() + phase;
    if (flying) {
      ref.current.rotation.x = Math.sin(t * 5.2) * 0.14;
      ref.current.position.y = position[1] + Math.sin(t * 5.2) * 0.08;
    }
  });
  return (
    <group ref={ref} position={position}>
      {/* Body */}
      <mesh position={[0, 0.48, 0]} castShadow><boxGeometry args={[0.78, 0.34, 0.34]} /><meshStandardMaterial color="#8c5a35" roughness={0.8} /></mesh>
      {/* Legs */}
      {[[-0.28, 0.18, -0.11], [-0.28, 0.18, 0.11], [0.28, 0.18, -0.11], [0.28, 0.18, 0.11]].map((lp, i) => (
        <mesh key={i} position={lp}><cylinderGeometry args={[0.04, 0.032, 0.36, 6]} /><meshStandardMaterial color="#6d4325" /></mesh>
      ))}
      {/* Neck & Head */}
      <mesh position={[0.36, 0.72, 0]} rotation={[0, 0, -0.35]}><cylinderGeometry args={[0.09, 0.12, 0.32, 8]} /><meshStandardMaterial color="#8c5a35" /></mesh>
      <mesh position={[0.5, 0.86, 0]}><boxGeometry args={[0.3, 0.18, 0.18]} /><meshStandardMaterial color="#9c6640" /></mesh>
      {/* Nose */}
      <mesh position={[0.67, 0.86, 0]}>
        <sphereGeometry args={[rudolph ? 0.068 : 0.045, 8, 8]} />
        <meshBasicMaterial color={rudolph ? '#ff2a3d' : '#1e1b18'} />
      </mesh>
      {rudolph && <pointLight position={[0.74, 0.86, 0]} intensity={4.5} distance={6} color="#ff4757" />}
      {/* Antlers */}
      <mesh position={[0.43, 1.06, -0.08]} rotation={[0.3, 0, 0.2]}><cylinderGeometry args={[0.015, 0.022, 0.28, 5]} /><meshStandardMaterial color="#5c381f" /></mesh>
      <mesh position={[0.43, 1.06, 0.08]} rotation={[-0.3, 0, 0.2]}><cylinderGeometry args={[0.015, 0.022, 0.28, 5]} /><meshStandardMaterial color="#5c381f" /></mesh>
      {/* Golden Harness Collar */}
      <mesh position={[0.32, 0.56, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.16, 0.025, 6, 12]} /><meshStandardMaterial color="#f5c542" metalness={0.85} /></mesh>
    </group>
  );
}

// Grand Curved Santa Sleigh + 3 Reindeer Team (arrives in intro, takes off in delivery, circles finale!)
export function SleighWithReindeer3D({ chapterId, activeHouse, deliveryPhase }) {
  const ref = useRef();
  const initialized = useRef(false);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    let gx = 0;
    let gy = 8.4;
    let gz = -13;
    let rotY = 0;

    if (chapterId === 'forgotten') {
      // Smooth dramatic arrival curving down near the snowy village square
      const swoop = Math.min(1, t * 0.22);
      const ease = 1 - Math.pow(1 - swoop, 3);
      gx = THREE.MathUtils.lerp(-22, 2.2, ease) + Math.sin(t * 0.55) * 1.1;
      gy = THREE.MathUtils.lerp(13.5, 4.4, ease) + Math.sin(t * 1.4) * 0.25;
      gz = THREE.MathUtils.lerp(-18, -4.8, ease);
      rotY = Math.sin(t * 0.4) * 0.14;
    } else if (chapterId === 'village-delivery') {
      if (deliveryPhase === 'takeoff') {
        gx = Math.sin(t * 0.65) * 4.5;
        gy = 5.4 + Math.sin(t * 1.2) * 0.9;
        gz = -2.0 + Math.cos(t * 0.45) * 3.5;
        rotY = Math.cos(t * 0.65) * 0.5;
      } else if (activeHouse) {
        // Hover gracefully approaching the active cottage!
        gx = activeHouse.pos[0] + 2.4;
        gy = 2.6 + Math.sin(t * 1.9) * 0.18;
        gz = activeHouse.pos[2] + 0.6;
        rotY = activeHouse.rot + Math.PI * 0.15;
      }
    } else if (chapterId === 'goodbye') {
      const a = t * 0.36;
      gx = Math.cos(a) * 10.5;
      gy = 7.4 + Math.sin(t * 1.1) * 0.6;
      gz = Math.sin(a) * 8.5 - 3.5;
      rotY = -a - Math.PI / 2;
    } else {
      const a = t * 0.28;
      gx = Math.sin(a) * 9.5;
      gy = 9.2 + Math.sin(t * 0.9) * 0.5;
      gz = -13 + Math.cos(a) * 2.5;
      rotY = Math.cos(a) * 0.25;
    }

    if (!initialized.current) {
      ref.current.position.set(gx, gy, gz);
      initialized.current = true;
    } else {
      ref.current.position.lerp(new THREE.Vector3(gx, gy, gz), 0.04);
    }
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, rotY, 0.05);
  });

  return (
    <group ref={ref} scale={0.78}>
      {/* Sleigh Golden Runners */}
      <mesh position={[0, -0.35, -0.44]}><boxGeometry args={[2.0, 0.08, 0.08]} /><meshStandardMaterial color="#f5c542" metalness={0.85} roughness={0.2} /></mesh>
      <mesh position={[0, -0.35, 0.44]}><boxGeometry args={[2.0, 0.08, 0.08]} /><meshStandardMaterial color="#f5c542" metalness={0.85} roughness={0.2} /></mesh>
      {/* Sleigh Red Body & High Back */}
      <mesh position={[0, 0.0, 0]} castShadow><boxGeometry args={[1.65, 0.52, 0.92]} /><meshStandardMaterial color="#c82333" roughness={0.34} /></mesh>
      <mesh position={[-0.72, 0.42, 0]}><boxGeometry args={[0.26, 0.52, 0.96]} /><meshStandardMaterial color="#991b2a" /></mesh>
      <mesh position={[0, 0.28, 0]}><boxGeometry args={[1.7, 0.08, 0.98]} /><meshStandardMaterial color="#f5c542" metalness={0.8} /></mesh>
      {/* Overflowing Colorful Gift Sack inside Sleigh */}
      <mesh position={[-0.36, 0.48, 0]}><sphereGeometry args={[0.38, 10, 10]} /><meshStandardMaterial color="#854d0e" roughness={0.9} /></mesh>
      <mesh position={[-0.12, 0.42, 0.2]}><boxGeometry args={[0.24, 0.24, 0.24]} /><meshStandardMaterial color="#38bdf8" /></mesh>
      <mesh position={[-0.22, 0.42, -0.22]}><boxGeometry args={[0.24, 0.24, 0.24]} /><meshStandardMaterial color="#fde68a" /></mesh>
      {/* Tiny seated Santa inside sleigh during sky ride */}
      <mesh position={[0.3, 0.52, 0]}><coneGeometry args={[0.24, 0.48, 10]} /><meshStandardMaterial color="#dc2626" /></mesh>
      <mesh position={[0.3, 0.84, 0]}><sphereGeometry args={[0.15, 10, 10]} /><meshStandardMaterial color="#fcd9bd" /></mesh>
      <mesh position={[0.3, 1.0, -0.02]}><coneGeometry args={[0.14, 0.24, 8]} /><meshStandardMaterial color="#dc2626" /></mesh>
      {/* Golden Reins connecting to reindeer */}
      <mesh position={[1.4, 0.22, -0.26]} rotation={[0, 0, -0.08]}><boxGeometry args={[2.1, 0.03, 0.03]} /><meshStandardMaterial color="#f5c542" /></mesh>
      <mesh position={[1.4, 0.22, 0.26]} rotation={[0, 0, -0.08]}><boxGeometry args={[2.1, 0.03, 0.03]} /><meshStandardMaterial color="#f5c542" /></mesh>
      {/* Reindeer Team (2 rear + Rudolph leading!) */}
      <Reindeer3D position={[1.8, -0.3, -0.45]} flying phase={0} />
      <Reindeer3D position={[1.8, -0.3, 0.45]} flying phase={1.2} />
      <Reindeer3D position={[3.05, -0.26, 0]} rudolph flying phase={2.1} />
      {/* Magical golden stardust trail */}
      <Sparkles count={40} scale={[4.4, 1.8, 1.8]} position={[-2.1, 0.1, 0]} size={2.8} speed={1.2} color="#ffe38a" />
    </group>
  );
}

export function Santa3D({ chapterId, activeHouse, happyBounce, celebrating, onInteract }) {
  const santaRef = useRef();
  const armRef = useRef();

  const targetPos = useMemo(() => {
    if ((chapterId === 'decorate-houses' || chapterId === 'village-delivery') && activeHouse) {
      return new THREE.Vector3(activeHouse.pos[0] + 0.95, 0, activeHouse.pos[2] + 1.95);
    }
    switch (chapterId) {
      case 'tree': return new THREE.Vector3(-2.3, 0, 1.4);
      case 'snowman': return new THREE.Vector3(2.8, 0, 1.9);
      case 'workshop': return new THREE.Vector3(-4.1, 0, 0.6);
      case 'bakery': return new THREE.Vector3(2.1, 0, 5.2);
      case 'goodbye': return new THREE.Vector3(-1.4, 0, 2.3);
      default: return new THREE.Vector3(0, 0, 2.7);
    }
  }, [chapterId, activeHouse]);

  useFrame(({ clock }) => {
    if (!santaRef.current) return;
    const t = clock.getElapsedTime();
    santaRef.current.position.x = THREE.MathUtils.lerp(santaRef.current.position.x, targetPos.x, 0.05);
    santaRef.current.position.z = THREE.MathUtils.lerp(santaRef.current.position.z, targetPos.z, 0.05);
    const bounce = happyBounce || celebrating;
    santaRef.current.position.y = Math.abs(Math.sin(t * (bounce ? 6.8 : 2.6))) * (bounce ? 0.34 : 0.04);
    if (armRef.current) armRef.current.rotation.z = Math.sin(t * (bounce ? 7 : 4.5)) * 0.45 + 0.9;
  });

  return (
    <group ref={santaRef} position={[0, 0, 2.7]} onClick={(e) => { e.stopPropagation(); onInteract?.('santa'); }}>
      <mesh position={[-0.16, 0.12, 0]}><boxGeometry args={[0.18, 0.24, 0.26]} /><meshStandardMaterial color="#1f1f1f" /></mesh>
      <mesh position={[0.16, 0.12, 0]}><boxGeometry args={[0.18, 0.24, 0.26]} /><meshStandardMaterial color="#1f1f1f" /></mesh>
      <mesh position={[0, 0.65, 0]} castShadow><coneGeometry args={[0.45, 0.95, 14]} /><meshStandardMaterial color="#c82333" roughness={0.6} /></mesh>
      <mesh position={[0, 0.56, 0]}><cylinderGeometry args={[0.38, 0.4, 0.12, 14]} /><meshStandardMaterial color="#1c1917" /></mesh>
      <mesh position={[0, 1.24, 0]}><sphereGeometry args={[0.28, 14, 14]} /><meshStandardMaterial color="#fcd9bd" /></mesh>
      <mesh position={[0, 1.12, 0.18]}><sphereGeometry args={[0.22, 12, 12]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 1.24, 0.27]}><sphereGeometry args={[0.055, 8, 8]} /><meshStandardMaterial color="#e63946" /></mesh>
      <mesh position={[0, 1.54, -0.02]} rotation={[-0.18, 0, 0]}><coneGeometry args={[0.27, 0.48, 12]} /><meshStandardMaterial color="#c82333" /></mesh>
      <mesh position={[0, 1.76, -0.1]}><sphereGeometry args={[0.08, 8, 8]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <group ref={armRef} position={[0.36, 0.9, 0]}>
        <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.08, 0.09, 0.42, 8]} /><meshStandardMaterial color="#c82333" /></mesh>
        <mesh position={[0, 0.4, 0]}><sphereGeometry args={[0.09, 8, 8]} /><meshStandardMaterial color="#ffffff" /></mesh>
      </group>
    </group>
  );
}

export function Snowman3D({ config, position, celebrating = false, onInteract }) {
  const ref = useRef();
  const isAlive = (config.balls >= 3 && config.nose && config.face) || celebrating;
  useFrame(({ clock }) => {
    if (!ref.current) return;
    if (isAlive) {
      const t = clock.getElapsedTime();
      ref.current.rotation.z = Math.sin(t * 3.1) * 0.1;
      ref.current.position.y = Math.abs(Math.sin(t * 3.1)) * (celebrating ? 0.18 : 0.1);
    }
  });
  return (
    <group ref={ref} position={position} onClick={(e) => { e.stopPropagation(); onInteract?.('snowman'); }}>
      {config.balls >= 1 && <mesh position={[0, 0.48, 0]} castShadow><sphereGeometry args={[0.52, 16, 16]} /><meshStandardMaterial color="#f5f9ff" /></mesh>}
      {config.balls >= 2 && <mesh position={[0, 1.15, 0]} castShadow><sphereGeometry args={[0.38, 16, 16]} /><meshStandardMaterial color="#f5f9ff" /></mesh>}
      {config.balls >= 3 && (
        <group position={[0, 1.66, 0]}>
          <mesh castShadow><sphereGeometry args={[0.26, 16, 16]} /><meshStandardMaterial color="#f5f9ff" /></mesh>
          {config.face && (
            <>
              <mesh position={[-0.08, 0.06, 0.23]}><sphereGeometry args={[0.032, 8, 8]} /><meshBasicMaterial color="#111" /></mesh>
              <mesh position={[0.08, 0.06, 0.23]}><sphereGeometry args={[0.032, 8, 8]} /><meshBasicMaterial color="#111" /></mesh>
            </>
          )}
          {config.nose && <mesh position={[0, 0, 0.31]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.045, 0.24, 8]} /><meshStandardMaterial color="#f97316" /></mesh>}
          {config.hat && (
            <group position={[0, 0.26, 0]}>
              <mesh><cylinderGeometry args={[0.28, 0.28, 0.05, 14]} /><meshStandardMaterial color="#1e293b" /></mesh>
              <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.18, 0.2, 0.3, 14]} /><meshStandardMaterial color="#1e293b" /></mesh>
            </group>
          )}
          {config.scarf && <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.24, 0.06, 8, 20]} /><meshStandardMaterial color={config.scarfColor || '#dc2626'} /></mesh>}
        </group>
      )}
      {config.balls >= 2 && config.arms && (
        <>
          <mesh position={[-0.5, 1.24, 0]} rotation={[0, 0, 1.0]}><cylinderGeometry args={[0.03, 0.035, 0.65, 6]} /><meshStandardMaterial color="#5b341c" /></mesh>
          <mesh position={[0.5, 1.24, 0]} rotation={[0, 0, -1.0]}><cylinderGeometry args={[0.03, 0.035, 0.65, 6]} /><meshStandardMaterial color="#5b341c" /></mesh>
        </>
      )}
    </group>
  );
}
