import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { usePrefersReducedMotion } from '../utils/webgl';

/**
 * Sample pixel coordinates of a rendered glyph on an offscreen canvas
 * so thousands of glowing metallic fragments can shatter "6" and reform "7".
 */
function sampleDigitPoints(char, width, height, fontSize, count = 420) {
  const off = document.createElement('canvas');
  off.width = width;
  off.height = height;
  const ctx = off.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 ${fontSize}px "Sora", "Space Grotesk", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char, width / 2, height / 2);

  const img = ctx.getImageData(0, 0, width, height).data;
  const candidates = [];
  const step = width < 220 ? 3 : 4;

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (img[(y * width + x) * 4 + 3] > 140) {
        candidates.push({ x, y });
      }
    }
  }

  if (candidates.length === 0) return [];
  const sampled = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor((i / count) * candidates.length);
    const p = candidates[idx];
    sampled.push({
      x: p.x + (Math.random() - 0.5) * 1.6,
      y: p.y + (Math.random() - 0.5) * 1.6,
    });
  }
  return sampled;
}

/**
 * Orchestrates the exact 0.0s -> 3.5s midnight celebration transformation.
 */
export default function YearTransformation({
  sequenceKey,
  instantSettle = false,
  greetingName = '',
  onTriggerFireworks,
  onTriggerConfetti,
  onShowMessage,
  children,
}) {
  const [stage, setStage] = useState(instantSettle ? 'revealed' : 'flash');
  const [showFlash, setShowFlash] = useState(!instantSettle);
  const [showShockwave, setShowShockwave] = useState(false);
  const [showMorph, setShowMorph] = useState(false);
  const [showHeading, setShowHeading] = useState(instantSettle);
  const [showMessage, setShowMessage] = useState(instantSettle);

  const morphCanvasRef = useRef(null);
  const prefixRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (instantSettle) {
      setStage('revealed');
      setShowFlash(false);
      setShowShockwave(false);
      setShowMorph(false);
      setShowHeading(true);
      setShowMessage(true);
      onTriggerFireworks?.();
      onTriggerConfetti?.();
      onShowMessage?.();
      return;
    }

    setStage('flash');
    setShowFlash(true);
    setShowShockwave(false);
    setShowMorph(true);
    setShowHeading(false);
    setShowMessage(false);

    const timers = [];

    // 0.3s: Expanding shockwave ring
    timers.push(setTimeout(() => setShowShockwave(true), 300));

    // 0.6s: Shatter "6" -> fragments
    timers.push(setTimeout(() => setStage('shatter'), 600));

    // 1.0s: Reconstruct into "7"
    timers.push(setTimeout(() => setStage('reform'), 1000));

    // 1.5s: Realistic multicoloured fireworks
    timers.push(setTimeout(() => onTriggerFireworks?.(), 1500));

    // 2.0s: Golden confetti & sparkles begin falling
    timers.push(setTimeout(() => onTriggerConfetti?.(), 2000));

    // 2.5s: Reveal enormous 3D golden HAPPY NEW YEAR / 2027
    timers.push(
      setTimeout(() => {
        setShowMorph(false);
        setShowHeading(true);
        setStage('revealed');
      }, 2500)
    );

    // 3.5s: Reveal emotional greeting message
    timers.push(
      setTimeout(() => {
        setShowMessage(true);
        onShowMessage?.();
      }, 3500)
    );

    // Hide brief flash & shockwave cleanly after animation
    timers.push(setTimeout(() => setShowFlash(false), 1350));
    timers.push(setTimeout(() => setShowShockwave(false), 1900));

    return () => {
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sequenceKey, instantSettle]);

  // Canvas metallic fragment shatter ("6") and magnetic reconstruction ("7")
  useEffect(() => {
    if (!showMorph || reducedMotion) return;
    const canvas = morphCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const computedPx = prefixRef.current
      ? parseFloat(window.getComputedStyle(prefixRef.current).fontSize)
      : window.innerWidth < 640
      ? 92
      : 185;
    const fontSize = Math.max(68, Math.min(220, computedPx));
    const boxW = Math.round(fontSize * 1.15);
    const boxH = Math.round(fontSize * 1.25);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = boxW * dpr;
    canvas.height = boxH * dpr;
    canvas.style.width = `${boxW}px`;
    canvas.style.height = `${boxH}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = fontSize < 120 ? 320 : 520;
    const pts6 = sampleDigitPoints('6', boxW, boxH, fontSize, count);
    const pts7 = sampleDigitPoints('7', boxW, boxH, fontSize, count);
    if (pts6.length === 0 || pts7.length === 0) return;

    const colors = ['#FFD700', '#FFF2B2', '#F8FAFC', '#C4B5FD', '#00D9FF'];
    const particles = pts6.map((p, i) => {
      const target = pts7[i % pts7.length];
      const angle = Math.random() * Math.PI * 2;
      const blast = 120 + Math.random() * 200;
      return {
        sx: p.x,
        sy: p.y,
        bx: p.x + Math.cos(angle) * blast,
        by: p.y + Math.sin(angle) * blast,
        tx: target.x,
        ty: target.y,
        size: 1.5 + Math.random() * 2.2,
        color: colors[i % colors.length],
        spin: Math.random() * Math.PI * 2,
      };
    });

    const startTime = performance.now();
    let rafId = 0;

    const render = (now) => {
      const elapsed = now - startTime; // 0..2500ms
      ctx.clearRect(0, 0, boxW, boxH);

      const easeOut = (t) => 1 - Math.pow(1 - t, 3);
      const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

      for (const p of particles) {
        let x = p.sx;
        let y = p.sy;
        let alpha = 1;
        let glow = false;

        if (elapsed < 600) {
          // Hold intact gleaming "6" briefly
          const jitter = elapsed > 420 ? (elapsed - 420) / 180 : 0;
          x = p.sx + (Math.random() - 0.5) * jitter * 5;
          y = p.sy + (Math.random() - 0.5) * jitter * 5;
          alpha = Math.min(1, elapsed / 220);
        } else if (elapsed < 1000) {
          // 0.6s -> 1.0s: Explosive shatter outward
          const t = easeOut((elapsed - 600) / 400);
          x = p.sx + (p.bx - p.sx) * t;
          y = p.sy + (p.by - p.sy) * t;
          glow = true;
        } else if (elapsed < 1750) {
          // 1.0s -> 1.75s: Magnetic reconstruction into golden "7"
          const t = easeInOut(Math.min(1, (elapsed - 1000) / 750));
          x = p.bx + (p.tx - p.bx) * t;
          y = p.by + (p.ty - p.by) * t;
          glow = t < 0.9;
        } else {
          // 1.75s -> 2.5s: Hold shimmering "7" then dissolve smoothly into full 2027 reveal
          x = p.tx;
          y = p.ty;
          const fadeOut = Math.max(0, Math.min(1, (elapsed - 2050) / 450));
          alpha = 1 - fadeOut;
          glow = true;
        }

        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = elapsed >= 1000 ? '#FFD700' : p.color;
        if (glow) {
          ctx.shadowBlur = 8;
          ctx.shadowColor = elapsed >= 1000 ? '#FFD700' : p.color;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      if (elapsed < 2520) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [showMorph, sequenceKey, reducedMotion]);

  return (
    <div className="relative z-20 min-h-[100dvh] w-full flex flex-col items-center justify-center px-3.5 sm:px-6 pt-11 pb-11 sm:pt-8 sm:pb-10 text-center">
      {/* 0.0s: Brilliant brief golden light burst */}
      {showFlash && !reducedMotion && (
        <div
          className="midnight-flash fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[130vmax] h-[130vmax] rounded-full pointer-events-none z-40"
          style={{
            background:
              'radial-gradient(circle, rgba(255,250,220,0.92) 0%, rgba(255,215,0,0.52) 22%, rgba(139,92,246,0.2) 48%, rgba(3,3,5,0) 70%)',
          }}
          aria-hidden="true"
        />
      )}

      {/* 0.3s: Expanding luminous shockwave ring */}
      {showShockwave && !reducedMotion && (
        <div
          className="midnight-shockwave fixed left-1/2 top-1/2 w-[50vmin] h-[50vmin] rounded-full border-[#FFD700] pointer-events-none z-30"
          style={{
            boxShadow: '0 0 65px rgba(255,215,0,0.85), inset 0 0 50px rgba(0,217,255,0.45)',
          }}
          aria-hidden="true"
        />
      )}

      {/* 0.6s -> 2.5s: 202[6 -> 7] Metallic Fragment Morph Sequence */}
      {showMorph && !instantSettle && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center pointer-events-none select-none"
          aria-live="polite"
        >
          <div className="flex items-center justify-center">
            <span
              ref={prefixRef}
              className="metal-gold-2027 font-sora font-bold leading-none tracking-[-0.04em] transition-all duration-700"
              data-text="202"
              style={{
                fontSize: 'clamp(4.6rem, 20vw, 12.2rem)',
                opacity: stage === 'flash' ? 0.9 : 1,
                transform: stage === 'shatter' ? 'scale(1.03)' : 'scale(1)',
              }}
            >
              202
            </span>
            {reducedMotion ? (
              <span
                className="metal-gold-2027 font-sora font-bold leading-none"
                data-text="7"
                style={{ fontSize: 'clamp(4.6rem, 20vw, 12.2rem)' }}
              >
                7
              </span>
            ) : (
              <div className="relative flex items-center justify-center -ml-[0.22em]" style={{ fontSize: 'clamp(4.6rem, 20vw, 12.2rem)' }}>
                <canvas ref={morphCanvasRef} className="block" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2.5s+: Compact single-viewport luxurious 3D metallic golden HAPPY NEW YEAR / 2027 */}
      <div
        className={`w-full max-w-3xl mx-auto flex flex-col items-center justify-center transition-all duration-1000 ease-out ${
          showHeading
            ? 'opacity-100 translate-y-0 scale-100'
            : 'opacity-0 translate-y-6 scale-95 pointer-events-none'
        }`}
      >
        {/* Personalized greeting line when ?name= is present */}
        {greetingName ? (
          <div className="mb-1.5 inline-flex items-center gap-2 rounded-full px-3.5 py-1 glass-panel-gold text-[11px] sm:text-xs font-sora font-medium text-[#FFF4C2] shadow-[0_0_24px_rgba(255,215,0,0.2)]">
            <Sparkles className="w-3.5 h-3.5 text-[#FFD700] shrink-0" />
            <span>Happy New Year, {greetingName}!</span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2.5 mb-1">
            <span className="h-px w-7 sm:w-12 bg-gradient-to-r from-transparent to-[#FFD700]/75" />
            <span className="font-display text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.38em] text-[#FFE885]/88">
              A NEW BEGINNING
            </span>
            <span className="h-px w-7 sm:w-12 bg-gradient-to-l from-transparent to-[#FFD700]/75" />
          </div>
        )}

        <h1
          className="font-display font-semibold uppercase tracking-[0.26em] sm:tracking-[0.34em] text-[#F8FAFC]"
          style={{
            fontSize: 'clamp(1rem, 2.8vw, 1.85rem)',
            textShadow:
              '0 0 24px rgba(255,215,0,0.4), 0 0 50px rgba(139,92,246,0.28), 0 4px 18px rgba(0,0,0,0.85)',
          }}
        >
          HAPPY NEW YEAR
        </h1>

        <div className="relative my-0.5 sm:my-1 select-none inline-block">
          {/* Luminous champagne radial backdrop + anamorphic flare */}
          <div
            className="absolute inset-0 -inset-x-10 blur-3xl opacity-65 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at 50% 52%, rgba(255,215,0,0.38) 0%, rgba(139,92,246,0.26) 48%, transparent 74%)',
            }}
            aria-hidden="true"
          />
          <div
            className="anamorphic-flare"
            style={{
              background:
                'linear-gradient(90deg, transparent 0%, rgba(255,215,0,0.35) 28%, rgba(255,245,190,0.85) 50%, rgba(255,215,0,0.35) 72%, transparent 100%)',
            }}
            aria-hidden="true"
          />
          <div className="metal-3d-wrap">
            <span
              className="metal-gold-depth font-sora font-bold leading-[0.94] tracking-[-0.04em]"
              style={{ fontSize: 'clamp(3.75rem, 12.5vw, 7.2rem)' }}
              aria-hidden="true"
            >
              2027
            </span>
            <span
              className="metal-gold-2027 relative z-10 block font-sora font-bold leading-[0.94] tracking-[-0.04em]"
              data-text="2027"
              style={{ fontSize: 'clamp(3.75rem, 12.5vw, 7.2rem)' }}
            >
              2027
            </span>
          </div>
        </div>

        {/* 3.5s+: Emotional Greeting Message & Interactive Controls */}
        <div
          className={`transition-all duration-1000 ease-out ${
            showMessage ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 pointer-events-none'
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
