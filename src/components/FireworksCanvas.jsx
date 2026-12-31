import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { getPerfTier, usePrefersReducedMotion } from '../utils/webgl';

const PALETTES = [
  ['#FFD700', '#FFF2A6', '#FFA500'],
  ['#8B5CF6', '#C4B5FD', '#00D9FF'],
  ['#00D9FF', '#E0F7FF', '#FFD700'],
  ['#FFD700', '#F8FAFC', '#8B5CF6'],
  ['#FF88D1', '#FFD700', '#FFF5C2'],
];

/**
 * Realistic Canvas 2D fireworks engine with launch trails, gravity,
 * multiple shell patterns (chrysanthemum, willow, ring, double-burst),
 * sparkling embers, and click-to-launch support.
 */
const FireworksCanvas = forwardRef(function FireworksCanvas(
  { active = false, onExplode },
  ref
) {
  const canvasRef = useRef(null);
  const rocketsRef = useRef([]);
  const particlesRef = useRef([]);
  const onExplodeRef = useRef(onExplode);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    onExplodeRef.current = onExplode;
  }, [onExplode]);

  const spawnExplosion = (x, y, scale = 1, paletteOverride = null) => {
    const tier = getPerfTier();
    const maxParticles = tier === 'low' ? 650 : tier === 'medium' ? 1150 : 1800;
    if (particlesRef.current.length > maxParticles) return;

    const palette =
      paletteOverride || PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const patterns = ['chrysanthemum', 'willow', 'ring', 'double'];
    const pattern = patterns[Math.floor(Math.random() * patterns.length)];
    const baseCount = tier === 'low' ? 42 : tier === 'medium' ? 66 : 92;
    const count = Math.floor(baseCount * scale);

    if (pattern === 'ring') {
      const speed = (3.4 + Math.random() * 1.4) * scale;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.011 + Math.random() * 0.008,
          gravity: 0.04,
          drag: 0.975,
          size: 2.1 * scale,
          color: palette[i % palette.length],
          twinkle: true,
          history: [],
          maxHistory: 5,
        });
      }
    } else if (pattern === 'willow') {
      const goldSet = ['#FFD700', '#FFE885', '#FFF7D1'];
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (1.6 + Math.random() * 3.8) * scale;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          life: 1,
          decay: 0.0075 + Math.random() * 0.006,
          gravity: 0.068,
          drag: 0.972,
          size: 1.7 + Math.random() * 1.1,
          color: goldSet[Math.floor(Math.random() * goldSet.length)],
          twinkle: Math.random() > 0.35,
          history: [],
          maxHistory: 8,
        });
      }
    } else {
      // Chrysanthemum or double starburst
      const layers = pattern === 'double' ? 2 : 1;
      for (let layer = 0; layer < layers; layer++) {
        const layerCount = layer === 0 ? count : Math.floor(count * 0.45);
        const speedMult = layer === 0 ? 1 : 0.48;
        const color = layer === 0 ? null : '#FFF7D1';
        for (let i = 0; i < layerCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (1.2 + Math.random() * 4.5) * speedMult * scale;
          particlesRef.current.push({
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.011 + Math.random() * 0.011,
            gravity: 0.052,
            drag: 0.968,
            size: (1.5 + Math.random() * 1.7) * scale,
            color: color || palette[Math.floor(Math.random() * palette.length)],
            twinkle: Math.random() > 0.45,
            history: [],
            maxHistory: 6,
          });
        }
      }
    }

    onExplodeRef.current?.(scale);
  };

  const launchRocket = (targetX, targetY, instant = false) => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const x = targetX ?? w * (0.14 + Math.random() * 0.72);
    const y = targetY ?? h * (0.14 + Math.random() * 0.38);

    if (instant || reducedMotion) {
      spawnExplosion(x, y, 0.95 + Math.random() * 0.25);
      return;
    }

    const startX = x + (Math.random() - 0.5) * Math.min(180, w * 0.16);
    const startY = h + 12;
    const dist = Math.hypot(x - startX, y - startY);
    const speed = 13 + Math.random() * 4.5;
    const vx = ((x - startX) / dist) * speed;
    const vy = ((y - startY) / dist) * speed;

    rocketsRef.current.push({
      x: startX,
      y: startY,
      targetY: y,
      vx,
      vy,
      color: PALETTES[Math.floor(Math.random() * PALETTES.length)][0],
      trail: [],
    });
  };

  useImperativeHandle(ref, () => ({
    launchAt: (x, y) => launchRocket(x, y, true),
    launchVolley: (count = 5) => {
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          launchRocket(undefined, undefined, i < 2);
        }, i * 190);
      }
    },
    burstCenter: () => {
      spawnExplosion(window.innerWidth / 2, window.innerHeight * 0.36, 1.35, [
        '#FFD700',
        '#FFF5C0',
        '#F8FAFC',
      ]);
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let timer = null;
    if (active) {
      const interval = reducedMotion ? 2200 : getPerfTier() === 'low' ? 1250 : 880;
      timer = setInterval(() => {
        if (document.hidden) return;
        launchRocket();
        if (!reducedMotion && Math.random() > 0.62) {
          setTimeout(() => launchRocket(), 280);
        }
      }, interval);
    }

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'lighter';

      // Draw rockets
      for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
        const r = rocketsRef.current[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.085;

        // Draw rocket tail
        if (r.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(r.trail[0].x, r.trail[0].y);
          for (let j = 1; j < r.trail.length; j++) {
            ctx.lineTo(r.trail[j].x, r.trail[j].y);
          }
          ctx.strokeStyle = 'rgba(255, 224, 130, 0.55)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.fillStyle = '#FFF9DC';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.4) {
          spawnExplosion(r.x, r.y, 0.85 + Math.random() * 0.42);
          rocketsRef.current.splice(i, 1);
        }
      }

      // Draw burst particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.history.push({ x: p.x, y: p.y });
        if (p.history.length > p.maxHistory) p.history.shift();

        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;

        if (p.life <= 0) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        const flicker = p.twinkle && p.life < 0.45 && Math.random() > 0.68 ? 0.35 : 1;
        const alpha = Math.max(0, p.life * flicker);

        if (p.history.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.history[0].x, p.history[0].y);
          for (let j = 1; j < p.history.length; j++) {
            ctx.lineTo(p.history[j].x, p.history[j].y);
          }
          ctx.globalAlpha = alpha * 0.55;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(0.9, p.size * 0.65);
          ctx.stroke();
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.7, p.size * (0.45 + p.life * 0.55)), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      if (timer) clearInterval(timer);
      window.removeEventListener('resize', resize);
    };
  }, [active, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[15] pointer-events-none"
      aria-hidden="true"
    />
  );
});

export default FireworksCanvas;
