import React, { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../utils/webgl';

/**
 * Full-screen atmospheric transformation for the final 10 seconds before midnight.
 * Synchronized strictly to exact timestamp-derived finalSecond (10..1).
 */
export default function FinalCountdown({ finalSecond, active }) {
  const [pulseKey, setPulseKey] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (active && finalSecond > 0) {
      setPulseKey(finalSecond);
    }
  }, [active, finalSecond]);

  if (!active || finalSecond <= 0) return null;

  const intense = finalSecond <= 3;
  const isCollapse = finalSecond === 1;
  const intensityRatio = (11 - finalSecond) / 10; // 0.1 at 10s -> 1.0 at 1s

  const glowColor = isCollapse
    ? '#FFD700'
    : intense
    ? '#FFD700'
    : finalSecond % 2 === 0
    ? '#8B5CF6'
    : '#00D9FF';

  return (
    <div
      key={`stage-${pulseKey}`}
      className={`fixed inset-0 z-30 flex items-center justify-center pointer-events-none select-none overflow-hidden ${
        !reducedMotion ? (intense ? 'shake-intense' : 'shake-subtle') : ''
      }`}
      aria-live="assertive"
      aria-atomic="true"
    >
      {/* Rising radial ambient energy behind the number */}
      <div
        className="absolute inset-0 transition-all duration-300"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${glowColor}${
            intense ? '48' : '28'
          } 0%, rgba(139,92,246,${0.12 + intensityRatio * 0.16}) 28%, rgba(3,3,5,0) 68%)`,
        }}
      />

      {/* Expanding circular energy waves */}
      {!reducedMotion && (
        <>
          <div
            className="final-wave-ring absolute w-[180px] h-[180px] sm:w-[260px] sm:h-[260px] rounded-full border-2"
            style={{
              borderColor: glowColor,
              boxShadow: `0 0 38px ${glowColor}, inset 0 0 24px ${glowColor}55`,
            }}
          />
          {intense && (
            <div
              className="final-wave-ring absolute w-[140px] h-[140px] sm:w-[200px] sm:h-[200px] rounded-full border"
              style={{
                borderColor: '#FFFFFF',
                animationDelay: '0.12s',
                boxShadow: '0 0 30px rgba(255,215,0,0.8)',
              }}
            />
          )}
        </>
      )}

      {/* Gravitational collapse vortex at 1 second left */}
      {isCollapse && !reducedMotion && (
        <div
          className="collapse-ring absolute w-[360px] h-[360px] sm:w-[620px] sm:h-[620px] rounded-full border-2 border-dashed border-[#FFD700]/80"
          style={{
            boxShadow: '0 0 70px rgba(255,215,0,0.5), inset 0 0 70px rgba(139,92,246,0.45)',
          }}
        />
      )}

      {/* Single massive glowing countdown digit */}
      <div
        className="relative z-10 font-orbitron font-extrabold leading-none tabular-nums"
        style={{
          fontSize: intense
            ? 'clamp(9.5rem, 42vw, 24rem)'
            : 'clamp(8rem, 36vw, 20rem)',
          background: intense
            ? 'linear-gradient(180deg, #FFFFFF 0%, #FFF2B2 36%, #FFD700 72%, #F59E0B 100%)'
            : 'linear-gradient(180deg, #FFFFFF 0%, #E0E7FF 45%, #A78BFA 100%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          filter: `drop-shadow(0 0 ${intense ? '55px' : '38px'} ${glowColor}) drop-shadow(0 0 110px rgba(139,92,246,0.45))`,
          transform: `scale(${intense ? 1.06 : 1})`,
          animation: reducedMotion ? 'none' : `digitPulseBoom_${finalSecond} 0.92s cubic-bezier(0.16, 1, 0.3, 1) both`,
        }}
      >
        {finalSecond}
      </div>

      {/* Inline keyframe for exact punchy second pop */}
      <style>{`
        @keyframes digitPulseBoom_${finalSecond} {
          0% {
            transform: scale(${intense ? 1.55 : 1.32});
            opacity: 0;
            filter: blur(12px) drop-shadow(0 0 70px ${glowColor});
          }
          18% {
            transform: scale(1);
            opacity: 1;
            filter: blur(0px) drop-shadow(0 0 ${intense ? '58px' : '36px'} ${glowColor});
          }
          82% {
            transform: scale(${isCollapse ? 0.84 : 0.96});
            opacity: 0.95;
          }
          100% {
            transform: scale(${isCollapse ? 0.32 : 0.86});
            opacity: ${isCollapse ? 0 : 0.15};
            filter: blur(${isCollapse ? '10px' : '4px'}) drop-shadow(0 0 30px ${glowColor});
          }
        }
      `}</style>
    </div>
  );
}
