import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars, Sparkles } from '@react-three/drei';
import { Camera, RotateCcw, Sparkles as SparkleIcon } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { soundEngine } from '../utils/soundEngine';

function Flight3DScene() {
  const sleighRef = useRef();
  const worldRef = useRef();

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (sleighRef.current) {
      sleighRef.current.position.y = 1.65 + Math.sin(t * 2.2) * 0.25;
      sleighRef.current.rotation.z = Math.sin(t * 1.6) * 0.06;
    }
    if (worldRef.current) {
      worldRef.current.position.z += delta * 4.5;
      if (worldRef.current.position.z > 8) worldRef.current.position.z = -8;
    }
  });

  return (
    <group>
      <color attach="background" args={['#040c1f']} />
      <fog attach="fog" args={['#040c1f', 8, 22]} />
      <ambientLight intensity={0.48} color="#b5d3ff" />
      <directionalLight position={[6, 8, 4]} intensity={1.1} color="#fff1c4" />
      <Stars radius={40} depth={20} count={1400} factor={3} fade speed={2.5} />

      {/* Glowing moon */}
      <mesh position={[6.5, 5.5, -16]}>
        <sphereGeometry args={[2.0, 24, 24]} />
        <meshBasicMaterial color="#fff3c7" />
      </mesh>

      {/* Passing snowy mountains & glowing village */}
      <group ref={worldRef} position={[0, -2.5, -4]}>
        {[-6, -2.5, 2.5, 6].map((x, i) => (
          <group key={i} position={[x, 1.5, -i * 2.2]}>
            <mesh>
              <coneGeometry args={[2.5, 4.2, 6]} />
              <meshStandardMaterial color="#172b50" flatShading />
            </mesh>
            <mesh position={[0, 1.1, 0]}>
              <coneGeometry args={[1.3, 2.1, 6]} />
              <meshStandardMaterial color="#f2f7ff" flatShading />
            </mesh>
          </group>
        ))}
        {[-3.5, 0, 3.5].map((x, i) => (
          <mesh key={`v-${i}`} position={[x, -0.4, 2.5 - i * 1.6]}>
            <boxGeometry args={[0.9, 0.7, 0.9]} />
            <meshBasicMaterial color="#ffd97a" />
          </mesh>
        ))}
      </group>

      {/* Santa's Sleigh + Reindeer glowing trail */}
      <group ref={sleighRef} position={[0, 1.65, 2.2]}>
        <mesh position={[-0.6, 0, 0]}>
          <boxGeometry args={[1.3, 0.55, 0.75]} />
          <meshStandardMaterial color="#c82333" roughness={0.3} />
        </mesh>
        <mesh position={[-0.6, 0.42, 0]}>
          <sphereGeometry args={[0.25, 12, 12]} />
          <meshStandardMaterial color="#ffe08a" />
        </mesh>
        {/* Gift sack */}
        <mesh position={[-1.0, 0.45, 0]}>
          <sphereGeometry args={[0.35, 12, 12]} />
          <meshStandardMaterial color="#f5c542" />
        </mesh>
        {/* Reindeer */}
        <mesh position={[1.1, 0.12, 0]}>
          <boxGeometry args={[0.65, 0.34, 0.32]} />
          <meshStandardMaterial color="#8c5a35" />
        </mesh>
        <mesh position={[1.52, 0.22, 0]}>
          <sphereGeometry args={[0.14, 10, 10]} />
          <meshBasicMaterial color="#ff3b47" />
        </mesh>
        <pointLight position={[1.6, 0.22, 0]} intensity={4} distance={5} color="#ff4757" />
        <Sparkles count={45} scale={[4, 1.5, 1.5]} position={[-2.2, 0, 0]} size={2.6} speed={1.5} color="#ffe38a" />
      </group>
    </group>
  );
}

function downloadKeepsakeCard(letter) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 680;
  const ctx = canvas.getContext('2d');

  // Midnight sky gradient
  const bg = ctx.createLinearGradient(0, 0, 0, 680);
  bg.addColorStop(0, '#07142e');
  bg.addColorStop(0.55, '#132d5e');
  bg.addColorStop(1, '#0c2b22');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1080, 680);

  // Stars
  ctx.fillStyle = 'rgba(255,248,220,0.85)';
  for (let i = 0; i < 90; i++) {
    ctx.beginPath();
    ctx.arc(Math.random() * 1080, Math.random() * 440, Math.random() * 2.2 + 0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moon
  ctx.fillStyle = '#fff2be';
  ctx.beginPath();
  ctx.arc(920, 120, 56, 0, Math.PI * 2);
  ctx.fill();

  // Golden border frame
  ctx.strokeStyle = '#f5c542';
  ctx.lineWidth = 5;
  ctx.strokeRect(36, 36, 1008, 608);

  // Text
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe38a';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText('A CHRISTMAS WISH', 540, 160);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic 34px Georgia, serif';
  ctx.fillText(`To ${letter.name}, with love from Santa ❤️`, 540, 265);

  ctx.fillStyle = '#ffd97a';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`Wish: “${letter.wish}”`, 540, 345);

  ctx.fillStyle = '#e5f0ff';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('YOUR CHRISTMAS WISH HAS COME TRUE!', 540, 445);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Merry Christmas! May your days be filled with magic, love and happiness.', 540, 500);

  ctx.fillStyle = '#9fd8cb';
  ctx.font = '18px sans-serif';
  ctx.fillText('Delivered from the North Pole • Christmas 2026', 540, 590);

  const link = document.createElement('a');
  link.download = `christmas-wish-${letter.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function SantaJourneyStage({ letter, webglSupported, onRestart, showToast }) {
  // steps: 0=folding/stamp, 1=elf/flight-to-pole, 2=santa-reads, 3=workshop-wrap, 4=sky-flight, 5=gift-arrives, 6=opened-celebration
  const [step, setStep] = useState(0);
  const [confetti, setConfetti] = useState([]);

  useEffect(() => {
    const schedule = [
      [1900, 1],
      [4200, 2],
      [7800, 3],
      [10600, 4],
      [14800, 5],
    ];
    const timers = schedule.map(([ms, nextStep]) =>
      setTimeout(() => {
        setStep(nextStep);
        if (nextStep === 1) soundEngine.playSparkle();
        if (nextStep === 2) soundEngine.playChime([523.25, 659.25, 783.99], 0.08);
        if (nextStep === 4) soundEngine.playSleighBells();
        if (nextStep === 5) soundEngine.playStarPlaced();
      }, ms)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  const handleOpenGift = () => {
    setStep(6);
    soundEngine.playStarPlaced();
    soundEngine.playSleighBells();
    const colors = ['#f5c542', '#e63946', '#34d399', '#38bdf8', '#fff8e6'];
    const batch = Array.from({ length: 44 }).map((_, i) => {
      const a = (Math.PI * 2 * i) / 44 + Math.random() * 0.25;
      const dist = 120 + Math.random() * 260;
      return {
        id: i,
        cx: `${Math.cos(a) * dist}px`,
        cy: `${Math.sin(a) * dist + 80}px`,
        rot: `${(Math.random() - 0.5) * 720}deg`,
        color: colors[i % colors.length],
      };
    });
    setConfetti(batch);
  };

  return (
    <motion.section
      className="fairy-stage"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="story-theater">
        <div className="hearth-glow" aria-hidden="true" />

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="s0" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0, y: -40 }}>
              <motion.div
                className="envelope-object"
                style={{ margin: '0 auto 1.4rem' }}
                animate={{ rotate: [0, -3, 2, 0] }}
                transition={{ duration: 0.8, repeat: 1 }}
              >
                <div className="envelope-flap" />
                <motion.div
                  className="wax-seal"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.45, type: 'spring' }}
                >
                  ❤️
                </motion.div>
              </motion.div>
              <h2 className="fairy-heading" style={{ fontSize: '2rem' }}>Sealing Your Letter…</h2>
              <p className="fairy-subheading">An official North Pole Christmas stamp glows across your envelope.</p>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: -60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 100 }}>
              <motion.div
                style={{ fontSize: '4.5rem', marginBottom: '0.8rem' }}
                animate={{ y: [0, -18, 0], x: [0, 35, 0] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              >
                🧝‍♂️ 💌 ✨
              </motion.div>
              <h2 className="fairy-heading" style={{ fontSize: '2.1rem' }}>
                Your wish has reached the North Pole! ❤️
              </h2>
              <p className="fairy-subheading">A cheerful elf rushes your glowing envelope straight to Santa’s desk…</p>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <motion.div
                style={{ fontSize: '4.6rem', marginBottom: '0.4rem' }}
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 1.6, repeat: Infinity }}
              >
                🎅 📜 🔥
              </motion.div>
              <div className="santa-dialogue-card">
                “{letter.name}, your Christmas wish has made it all the way to the North Pole!
                <br />
                <strong>Ho Ho Ho!</strong> What a wonderful wish for <em>{letter.wish}</em>! I think I know just what to do!”
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <motion.div
                style={{ fontSize: '4.6rem', marginBottom: '0.8rem' }}
                animate={{ rotate: [0, -8, 8, 0] }}
                transition={{ duration: 1.2, repeat: Infinity }}
              >
                🧝‍♀️ 🎀 🎁 🦌
              </motion.div>
              <h2 className="fairy-heading" style={{ fontSize: '2rem' }}>Preparing Your Special Gift…</h2>
              <p className="fairy-subheading">
                Elves tie a golden ribbon around your <strong>{letter.category}</strong> surprise and load it onto Santa’s sleigh!
              </p>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div key="s4" style={{ width: '100%' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="flight-3d-frame">
                {webglSupported ? (
                  <ErrorBoundary fallback={<div style={{ fontSize: '4rem', paddingTop: '5rem' }}>🛷✨🦌</div>}>
                    <Canvas camera={{ position: [0, 2.2, 8.2], fov: 46 }}>
                      <Flight3DScene />
                    </Canvas>
                  </ErrorBoundary>
                ) : (
                  <div style={{ fontSize: '4rem', paddingTop: '6rem' }}>🛷 ✨ 🦌</div>
                )}
              </div>
              <h2 className="fairy-heading" style={{ fontSize: '1.9rem', marginTop: '1rem' }}>
                Santa Is Flying Across the Snowy Sky!
              </h2>
              <p className="fairy-subheading">Over snowy mountains and glowing villages, heading straight to {letter.name}…</p>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div key="s5" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              <motion.button
                type="button"
                onClick={handleOpenGift}
                animate={{ y: [0, -10, 0], rotate: [0, -3, 3, 0] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                style={{ fontSize: '5.5rem', lineHeight: 1, filter: 'drop-shadow(0 0 32px rgba(245,197,66,0.75))' }}
                aria-label="Open your gift from Santa"
              >
                🎁
              </motion.button>
              <div className="gift-tag-label">
                To {letter.name}, with love from Santa ❤️
              </div>
              <p className="fairy-subheading" style={{ marginTop: '1rem' }}>
                Santa placed this gently beneath your Christmas tree. Tap the gift to open it!
              </p>
              <button type="button" className="btn-magic anim-gold-pulse" onClick={handleOpenGift}>
                <SparkleIcon size={18} />
                <span>Open My Gift!</span>
              </button>
            </motion.div>
          )}

          {step === 6 && (
            <motion.div key="s6" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }}>
              <div style={{ fontSize: '4.4rem', marginBottom: '0.5rem', filter: 'drop-shadow(0 0 28px #ffe38a)' }}>
                ✨🎄✨
              </div>
              <h1 className="fairy-heading" style={{ fontSize: 'clamp(1.9rem, 4.5vw, 3.1rem)' }}>
                YOUR CHRISTMAS WISH HAS COME TRUE!
              </h1>
              <div className="gift-tag-label" style={{ marginBottom: '1rem' }}>
                To {letter.name}, with love from Santa ❤️
              </div>
              <p className="fairy-subheading" style={{ maxWidth: 560, margin: '0 auto 1.6rem' }}>
                Merry Christmas! May your days be filled with magic, love and happiness.
                <br />
                <em style={{ color: '#ffe38a' }}>“{letter.wish}”</em>
              </p>
              <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn-magic"
                  onClick={() => {
                    downloadKeepsakeCard(letter);
                    soundEngine.playSparkle();
                    showToast?.('Saved your personalized Christmas Photo Keepsake! 📸');
                  }}
                >
                  <Camera size={17} />
                  <span>Save Photo Keepsake</span>
                </button>
                <button type="button" className="btn-festive" onClick={onRestart}>
                  <RotateCcw size={17} />
                  <span>[ EXPERIENCE THE MAGIC AGAIN ]</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Confetti celebration overlay */}
      <div className="confetti-layer" aria-hidden="true">
        {confetti.map((p) => (
          <span
            key={p.id}
            className="confetti-piece"
            style={{
              left: '50%',
              top: '50%',
              background: p.color,
              '--cx': p.cx,
              '--cy': p.cy,
              '--rot': p.rot,
            }}
          />
        ))}
      </div>
    </motion.section>
  );
}
