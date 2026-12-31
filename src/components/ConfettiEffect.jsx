import React, { useEffect, useRef } from 'react';
import { getPerfTier, usePrefersReducedMotion } from '../utils/webgl';

/**
 * Luxury falling champagne gold confetti & sparkling foil ribbons.
 */
export default function ConfettiEffect({ active = false }) {
  const canvasRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!active || reducedMotion) return;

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

    const tier = getPerfTier();
    const count = tier === 'low' ? 42 : tier === 'medium' ? 75 : 115;
    const colors = ['#FFD700', '#FFE885', '#FFF4C2', '#D4AF37', '#C4B5FD', '#7CE8FF'];

    const pieces = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: -Math.random() * h * 1.15,
      w: 5 + Math.random() * 6,
      h: 2.5 + Math.random() * 4,
      vy: 1.1 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.65,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.08,
      tilt: Math.random() * Math.PI,
      tiltSpeed: 0.03 + Math.random() * 0.05,
      swayAmp: 0.4 + Math.random() * 0.9,
      color: colors[Math.floor(Math.random() * colors.length)],
      isSpark: Math.random() > 0.72,
    }));

    let rafId = 0;
    let time = 0;

    const render = () => {
      time += 0.016;
      ctx.clearRect(0, 0, w, h);

      for (const p of pieces) {
        p.y += p.vy;
        p.x += p.vx + Math.sin(time * 1.4 + p.tilt) * p.swayAmp * 0.45;
        p.rot += p.rotSpeed;
        p.tilt += p.tiltSpeed;

        if (p.y > h + 20) {
          p.y = -18;
          p.x = Math.random() * w;
        }
        if (p.x < -20) p.x = w + 20;
        if (p.x > w + 20) p.x = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.isSpark) {
          ctx.globalAlpha = 0.45 + 0.5 * Math.abs(Math.sin(p.tilt));
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 8;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, 1.9, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalAlpha = 0.72;
          ctx.fillStyle = p.color;
          ctx.scale(1, Math.cos(p.tilt));
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [active, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[18] pointer-events-none"
      aria-hidden="true"
    />
  );
}
