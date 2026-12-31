import React, { useEffect, useRef, useState } from 'react';
import { isTouchDevice, usePrefersReducedMotion } from '../utils/webgl';

/**
 * Interactive foreground desktop sparkle cursor trail.
 * Automatically disables custom cursor effects on touch devices and
 * respects prefers-reduced-motion.
 */
export default function ParticleSystem({ phase }) {
  const canvasRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [desktopCursor, setDesktopCursor] = useState(false);

  useEffect(() => {
    const touch = isTouchDevice();
    setDesktopCursor(!touch && !reducedMotion);
    if (reducedMotion || touch) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    document.body.classList.add('custom-cursor-active');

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

    const trail = [];
    const maxTrail = 36;
    const colors = ['#FFD700', '#FFE885', '#00D9FF', '#8B5CF6', '#F8FAFC'];

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let hasMoved = false;

    const spawnTrail = (x, y) => {
      for (let i = 0; i < 2; i++) {
        if (trail.length >= maxTrail) trail.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.22 + Math.random() * 0.85;
        trail.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          life: 1,
          decay: 0.026 + Math.random() * 0.025,
          size: 1.2 + Math.random() * 2,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    };

    const onMouseMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      hasMoved = true;
      if (dotRef.current) {
        dotRef.current.style.opacity = '1';
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = '1';
      }
      spawnTrail(mx, my);
    };

    const onMouseLeave = () => {
      if (dotRef.current) dotRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('resize', resize, { passive: true });

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, w, h);

      if (hasMoved && ringRef.current) {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }

      if (phase !== 'final') {
        for (let i = trail.length - 1; i >= 0; i--) {
          const p = trail[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= p.decay;
          if (p.life <= 0) {
            trail.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = p.life * 0.85;
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      } else {
        trail.length = 0;
      }

      rafId = requestAnimationFrame(render);
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('resize', resize);
    };
  }, [phase, reducedMotion]);

  if (reducedMotion || !desktopCursor) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-[60] pointer-events-none"
        aria-hidden="true"
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 z-[61] pointer-events-none w-2 h-2 rounded-full bg-[#FFD700] opacity-0 transition-opacity duration-200"
        style={{
          boxShadow: '0 0 12px #FFD700, 0 0 24px rgba(0,217,255,0.65)',
        }}
        aria-hidden="true"
      />
      <div
        ref={ringRef}
        className="fixed top-0 left-0 z-[60] pointer-events-none w-8 h-8 rounded-full border border-[#FFD700]/45 opacity-0 transition-opacity duration-300"
        style={{
          boxShadow: '0 0 20px rgba(139,92,246,0.28), inset 0 0 10px rgba(255,215,0,0.12)',
        }}
        aria-hidden="true"
      />
    </>
  );
}
