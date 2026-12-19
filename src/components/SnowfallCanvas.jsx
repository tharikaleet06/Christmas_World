import React, { useEffect, useRef } from 'react';
import { SNOW_INTENSITY_OPTIONS } from '../data/christmasData';

export function SnowfallCanvas({
  intensity = 'cozy',
  sizeMultiplier = 1,
  wind = 0,
  reducedMotion = false,
}) {
  const canvasRef = useRef(null);
  const trailRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;

    const config =
      SNOW_INTENSITY_OPTIONS.find((item) => item.id === intensity) || SNOW_INTENSITY_OPTIONS[1];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const flakes = [];
    const targetCount = reducedMotion ? Math.min(config.count, 35) : config.count;

    for (let i = 0; i < targetCount; i++) {
      flakes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: (Math.random() * 2.8 + 0.9) * sizeMultiplier,
        vy: (Math.random() * 0.9 + 0.45) * config.speed,
        vx: (Math.random() - 0.5) * 0.45 + wind,
        drift: Math.random() * Math.PI * 2,
        opacity: Math.random() * 0.58 + 0.32,
      });
    }

    const handlePointerMove = (e) => {
      if (reducedMotion || config.id === 'off') return;
      if (e.pointerType === 'touch') return;
      trailRef.current.push({
        x: e.clientX + (Math.random() - 0.5) * 14,
        y: e.clientY + (Math.random() - 0.5) * 14,
        r: Math.random() * 2.8 + 1.2,
        vx: (Math.random() - 0.5) * 0.8,
        vy: Math.random() * 0.9 + 0.25,
        life: 1,
        gold: Math.random() > 0.55,
      });
      if (trailRef.current.length > 48) {
        trailRef.current.shift();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const drawSnowflakeSparkle = (x, y, r, alpha, gold) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = gold ? '#ffe394' : '#f4f9ff';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = gold ? 'rgba(255, 227, 148, 0.85)' : 'rgba(235, 246, 255, 0.85)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-r * 1.6, 0);
      ctx.lineTo(r * 1.6, 0);
      ctx.moveTo(0, -r * 1.6);
      ctx.lineTo(0, r * 1.6);
      ctx.stroke();
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background falling snow
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (!reducedMotion) {
          f.drift += 0.012;
          f.y += f.vy;
          f.x += f.vx + Math.sin(f.drift) * 0.35;
          if (f.y > canvas.height + 10) {
            f.y = -10;
            f.x = Math.random() * canvas.width;
          }
          if (f.x > canvas.width + 10) f.x = -10;
          if (f.x < -10) f.x = canvas.width + 10;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244, 249, 255, ${f.opacity})`;
        ctx.fill();
      }

      // Cursor snowflake sparkle trail
      const trail = trailRef.current;
      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.024;
        if (p.life <= 0) {
          trail.splice(i, 1);
          continue;
        }
        drawSnowflakeSparkle(p.x, p.y, p.r, p.life * 0.9, p.gold);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [intensity, sizeMultiplier, wind, reducedMotion]);

  return <canvas ref={canvasRef} className="snowfall-canvas" aria-hidden="true" />;
}
