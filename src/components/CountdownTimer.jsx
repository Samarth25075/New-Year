import React, { useEffect, useState } from 'react';
import { pad2 } from '../utils/time';

function RollingDigit({ value }) {
  const [state, setState] = useState({ current: value, previous: null, key: 0 });

  useEffect(() => {
    if (value !== state.current) {
      setState((prev) => ({
        current: value,
        previous: prev.current,
        key: prev.key + 1,
      }));
    }
  }, [value, state.current]);

  return (
    <span className="digit-reel-window">
      {state.previous !== null && (
        <span key={`prev-${state.key}`} className="digit-reel-exit" aria-hidden="true">
          {state.previous}
        </span>
      )}
      <span key={`curr-${state.key}`} className="digit-reel-enter">
        {state.current}
      </span>
    </span>
  );
}

function TimeUnit({ value, label, accentColor }) {
  const formatted = value >= 100 ? String(value) : pad2(value);
  const digits = formatted.split('');

  return (
    <div className="relative group flex flex-col items-center">
      {/* Subtle illuminated border halo */}
      <div
        className="card-border-glow absolute -inset-px rounded-2xl sm:rounded-3xl pointer-events-none opacity-60 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `linear-gradient(155deg, ${accentColor}55, rgba(255,255,255,0.06) 45%, rgba(139,92,246,0.38))`,
          padding: '1px',
        }}
      />
      <div className="relative glass-panel rounded-2xl sm:rounded-3xl w-full min-w-0 sm:min-w-[104px] md:min-w-[126px] lg:min-w-[144px] px-2 py-3.5 sm:px-4 sm:py-5 md:py-6 flex flex-col items-center justify-center overflow-hidden">
        {/* Top glass specular highlight */}
        <div
          className="absolute inset-x-3 top-0 h-px pointer-events-none"
          style={{
            background: `linear-gradient(90deg, transparent, ${accentColor}88, transparent)`,
          }}
        />
        {/* Soft inner ambient glow */}
        <div
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-24 h-12 rounded-full blur-2xl pointer-events-none opacity-35"
          style={{ backgroundColor: accentColor }}
        />

        <div
          className="font-orbitron font-semibold tabular-nums text-[#F8FAFC] flex items-center justify-center leading-none select-none"
          style={{
            fontSize: 'clamp(1.75rem, 5.2vw, 3.85rem)',
            textShadow: `0 0 22px ${accentColor}55, 0 4px 18px rgba(0,0,0,0.8)`,
          }}
          aria-label={`${value} ${label}`}
        >
          {digits.map((d, idx) => (
            <RollingDigit key={`${label}-${digits.length}-${idx}`} value={d} />
          ))}
        </div>

        <span className="mt-2 sm:mt-3 font-display text-[9px] sm:text-[10.5px] md:text-[11px] font-medium uppercase tracking-[0.22em] sm:tracking-[0.28em] text-[#F8FAFC]/62 select-none">
          {label}
        </span>
      </div>
    </div>
  );
}

export default function CountdownTimer({ days, hours, minutes, seconds }) {
  return (
    <div
      className="grid grid-cols-4 gap-2 sm:gap-3.5 md:gap-5 w-full max-w-[348px] sm:max-w-[520px] md:max-w-[640px] lg:max-w-[700px] mx-auto"
      role="timer"
      aria-live="off"
      aria-label="Countdown to New Year 2027"
    >
      <TimeUnit value={days} label="Days" accentColor="#8B5CF6" />
      <TimeUnit value={hours} label="Hours" accentColor="#00D9FF" />
      <TimeUnit value={minutes} label="Minutes" accentColor="#A78BFA" />
      <TimeUnit value={seconds} label="Seconds" accentColor="#FFD700" />
    </div>
  );
}
