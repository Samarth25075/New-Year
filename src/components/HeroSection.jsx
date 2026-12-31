import React, { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import CountdownTimer from './CountdownTimer';
import { isTouchDevice, usePrefersReducedMotion } from '../utils/webgl';

export default function HeroSection({ snapshot, greetingName, visible = true }) {
  const yearRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  // Subtle interactive 3D tilt for metallic 2026 on desktop
  useEffect(() => {
    if (isTouchDevice() || reducedMotion) return;
    const onMove = (e) => {
      if (!yearRef.current) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      yearRef.current.style.transform = `perspective(900px) rotateY(${nx * 7}deg) rotateX(${-ny * 5}deg)`;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [reducedMotion]);

  // Ambient floating glints around 2026
  const glints = [
    { top: '8%', left: '6%', size: 3.5, delay: '0s', color: '#FFD700' },
    { top: '20%', right: '8%', size: 3, delay: '1.1s', color: '#00D9FF' },
    { bottom: '14%', left: '14%', size: 2.5, delay: '2.2s', color: '#8B5CF6' },
    { bottom: '10%', right: '15%', size: 4, delay: '0.6s', color: '#FFD700' },
    { top: '44%', left: '-4%', size: 2.5, delay: '1.8s', color: '#F8FAFC' },
    { top: '38%', right: '-3%', size: 3, delay: '2.7s', color: '#8B5CF6' },
  ];

  return (
    <main
      className={`relative z-20 min-h-[100dvh] w-full flex flex-col items-center justify-center px-4 sm:px-6 pt-16 pb-20 text-center transition-all duration-700 ${
        visible
          ? 'opacity-100 scale-100 pointer-events-auto'
          : 'opacity-0 scale-95 pointer-events-none'
      }`}
    >
      {/* Subtle personalized welcome badge if ?name= is present */}
      {greetingName && (
        <div className="mb-4 sm:mb-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 glass-panel border border-[#FFD700]/30 text-[11px] sm:text-xs font-display tracking-[0.14em] uppercase text-[#FFE885]">
          <Sparkles className="w-3.5 h-3.5 text-[#FFD700]" />
          <span>Special invitation for {greetingName}</span>
        </div>
      )}

      {/* Top elegance label */}
      <div className="flex items-center gap-3 mb-2 sm:mb-3">
        <span className="h-px w-6 sm:w-10 bg-gradient-to-r from-transparent to-[#8B5CF6]/70" />
        <p className="font-display text-[11px] sm:text-xs md:text-[13px] font-medium uppercase tracking-[0.42em] text-[#F8FAFC]/75">
          THE NEXT CHAPTER
        </p>
        <span className="h-px w-6 sm:w-10 bg-gradient-to-l from-transparent to-[#00D9FF]/70" />
      </div>

      {/* Massive 3D metallic 2026 */}
      <div className="relative my-1 sm:my-2 md:my-3 select-none">
        {/* Ambient radial purple/cyan halo behind 2026 */}
        <div
          className="absolute inset-0 -inset-x-10 blur-3xl opacity-55 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 52%, rgba(139,92,246,0.42) 0%, rgba(0,217,255,0.14) 44%, transparent 72%)',
          }}
          aria-hidden="true"
        />

        {/* Floating luminous glint particles around 2026 */}
        {glints.map((g, i) => (
          <span
            key={i}
            className="animate-float-slow absolute rounded-full pointer-events-none"
            style={{
              top: g.top,
              left: g.left,
              right: g.right,
              bottom: g.bottom,
              width: `${g.size}px`,
              height: `${g.size}px`,
              backgroundColor: g.color,
              boxShadow: `0 0 12px ${g.color}, 0 0 24px ${g.color}`,
              animationDelay: g.delay,
            }}
            aria-hidden="true"
          />
        ))}

        <div
          ref={yearRef}
          className="metal-3d-wrap transition-transform duration-300 ease-out will-change-transform"
        >
          <span
            className="metal-3d-depth font-sora font-bold leading-[0.95] tracking-[-0.04em]"
            style={{ fontSize: 'clamp(5.1rem, 22vw, 13.5rem)' }}
            aria-hidden="true"
          >
            2026
          </span>
          <h1
            className="metal-chrome-2026 relative z-10 font-sora font-bold leading-[0.95] tracking-[-0.04em]"
            data-text="2026"
            style={{ fontSize: 'clamp(5.1rem, 22vw, 13.5rem)' }}
          >
            2026
          </h1>
        </div>
      </div>

      {/* Emotional anticipation tagline */}
      <p
        className="font-sora font-light text-[#F8FAFC]/82 max-w-xl mx-auto mt-1 sm:mt-2 mb-8 sm:mb-10 tracking-[0.02em]"
        style={{ fontSize: 'clamp(0.95rem, 2.3vw, 1.3rem)' }}
      >
        Something extraordinary is about to begin.
      </p>

      {/* Glassmorphic real-time countdown */}
      <CountdownTimer
        days={snapshot.days}
        hours={snapshot.hours}
        minutes={snapshot.minutes}
        seconds={snapshot.seconds}
      />

      {/* Celebration destination label */}
      <div className="mt-7 sm:mt-9 flex items-center gap-2.5 text-[10.5px] sm:text-xs font-display uppercase tracking-[0.26em] sm:tracking-[0.34em] text-[#F8FAFC]/58">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#FFD700] shadow-[0_0_8px_#FFD700]" />
        <span>WELCOME 2027 • A NEW BEGINNING</span>
      </div>
    </main>
  );
}
