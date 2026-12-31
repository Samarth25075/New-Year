import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function IntroLoader({ onComplete }) {
  const overlayRef = useRef(null);
  const textRef = useRef(null);
  const lineRef = useRef(null);
  const starsRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          onComplete?.();
        },
      });

      // Keep total intro strictly under 3 seconds (~2.75s)
      tl.fromTo(
        starsRef.current,
        { opacity: 0, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 0.7, ease: 'power2.out' }
      )
        .fromTo(
          textRef.current,
          { opacity: 0, y: 14, filter: 'blur(8px)' },
          { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, ease: 'power3.out' },
          '-=0.35'
        )
        .fromTo(
          lineRef.current,
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 0.85, duration: 0.65, ease: 'power2.out' },
          '-=0.55'
        )
        .to(
          [textRef.current, lineRef.current],
          { opacity: 0, y: -10, filter: 'blur(6px)', duration: 0.55, ease: 'power2.in' },
          '+=0.45'
        )
        .to(
          overlayRef.current,
          { opacity: 0, duration: 0.55, ease: 'power2.inOut' },
          '-=0.3'
        );
    }, overlayRef);

    return () => ctx.revert();
  }, [onComplete]);

  // Deterministic lightweight cosmic dots for intro
  const introStars = Array.from({ length: 42 }, (_, i) => {
    const x = ((i * 73.17) % 100).toFixed(2);
    const y = ((i * 41.89) % 100).toFixed(2);
    const size = i % 5 === 0 ? 2.5 : i % 3 === 0 ? 1.8 : 1.1;
    const opacity = (0.3 + ((i * 19) % 70) / 100).toFixed(2);
    const color = i % 7 === 0 ? '#FFD700' : i % 4 === 0 ? '#00D9FF' : '#F8FAFC';
    return { id: i, x, y, size, opacity, color };
  });

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-[100] bg-[#030305] flex flex-col items-center justify-center px-6 select-none overflow-hidden"
      aria-live="polite"
    >
      {/* Subtle emerging star field */}
      <div ref={starsRef} className="absolute inset-0 pointer-events-none opacity-0">
        {introStars.map((s) => (
          <span
            key={s.id}
            className="absolute rounded-full"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              opacity: s.opacity,
              backgroundColor: s.color,
              boxShadow: `0 0 ${s.size * 4}px ${s.color}`,
            }}
          />
        ))}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(139,92,246,0.16) 0%, rgba(16,8,37,0.08) 38%, rgba(3,3,5,0) 70%)',
          }}
        />
      </div>

      {/* Opening quote */}
      <div className="relative z-10 text-center max-w-2xl">
        <p
          ref={textRef}
          className="font-sora text-lg sm:text-2xl md:text-[28px] font-light tracking-[0.08em] text-[#F8FAFC] opacity-0"
          style={{
            textShadow: '0 0 28px rgba(139, 92, 246, 0.45), 0 0 60px rgba(0, 217, 255, 0.14)',
          }}
        >
          Every ending is a new beginning.
        </p>
        <div
          ref={lineRef}
          className="mx-auto mt-5 h-px w-28 sm:w-40 origin-center opacity-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(139,92,246,0) 0%, rgba(255,215,0,0.85) 50%, rgba(0,217,255,0) 100%)',
          }}
        />
      </div>
    </div>
  );
}
