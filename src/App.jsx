import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AudioController from './components/AudioController';
import ConfettiEffect from './components/ConfettiEffect';
import FinalCountdown from './components/FinalCountdown';
import FireworksCanvas from './components/FireworksCanvas';
import GalaxyBackground from './components/GalaxyBackground';
import GreetingMessage from './components/GreetingMessage';
import HeroSection from './components/HeroSection';
import IntroLoader from './components/IntroLoader';
import ParticleSystem from './components/ParticleSystem';
import WishModal from './components/WishModal';
import YearTransformation from './components/YearTransformation';
import { getGreetingNameFromUrl } from './utils/name';
import {
  SESSION_COUNTDOWN_MS,
  computeCountdown,
  getModeFlags,
} from './utils/time';
import { usePrefersReducedMotion } from './utils/webgl';

export default function App() {
  const modeFlags = useMemo(() => getModeFlags(), []);
  const greetingName = useMemo(() => getGreetingNameFromUrl(), []);
  const reducedMotion = usePrefersReducedMotion();

  // Show cinematic opening intro unless ?celebrate=true or reduced motion
  const [showIntro, setShowIntro] = useState(
    () => !modeFlags.celebrate && !reducedMotion
  );

  // Per-visit countdown target — starts fresh when the visitor opens the link
  // (holds at 15s during the short opening intro so they experience the full countdown!)
  const [targetMs, setTargetMs] = useState(() => {
    if (modeFlags.celebrate) return Date.now() - 1000;
    if (!reducedMotion) return Date.now() + SESSION_COUNTDOWN_MS + 60_000;
    return Date.now() + SESSION_COUNTDOWN_MS;
  });

  const targetMsRef = useRef(targetMs);
  targetMsRef.current = targetMs;

  const introActiveRef = useRef(showIntro);
  introActiveRef.current = showIntro;

  const getInitialSnapshot = () => {
    if (modeFlags.celebrate) {
      return computeCountdown(Date.now() - 1000);
    }
    return {
      now: Date.now(),
      remainingMs: SESSION_COUNTDOWN_MS,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: Math.round(SESSION_COUNTDOWN_MS / 1000),
      finalSecond: 0,
      phase: 'counting',
    };
  };

  const [snapshot, setSnapshot] = useState(getInitialSnapshot);
  const remainingMsRef = useRef(snapshot.remainingMs);
  remainingMsRef.current = snapshot.remainingMs;

  // Celebration choreography flags
  const midnightTriggeredRef = useRef(modeFlags.celebrate);
  const lastFinalSecondRef = useRef(0);

  const [instantCelebrate, setInstantCelebrate] = useState(modeFlags.celebrate);
  const [fireworksActive, setFireworksActive] = useState(modeFlags.celebrate);
  const [confettiActive, setConfettiActive] = useState(modeFlags.celebrate);
  const [sequenceKey, setSequenceKey] = useState(1);
  const [wishOpen, setWishOpen] = useState(false);

  const audioRef = useRef(null);
  const fireworksRef = useRef(null);

  // Start the live countdown right as the opening intro finishes
  const handleIntroComplete = useCallback(() => {
    const freshTarget = Date.now() + SESSION_COUNTDOWN_MS;
    introActiveRef.current = false;
    targetMsRef.current = freshTarget;
    midnightTriggeredRef.current = false;
    lastFinalSecondRef.current = 0;
    setShowIntro(false);
    setTargetMs(freshTarget);
    setSnapshot(computeCountdown(freshTarget));
  }, []);

  // Timestamp-driven requestAnimationFrame + visibilitychange loop
  useEffect(() => {
    let rafId = 0;
    let prevKey = '';

    const update = () => {
      if (introActiveRef.current) {
        rafId = requestAnimationFrame(update);
        return;
      }

      const snap = computeCountdown(targetMsRef.current);
      remainingMsRef.current = snap.remainingMs;

      // Audio tick strictly on each new final second (10..1)
      if (snap.phase === 'final' && snap.finalSecond !== lastFinalSecondRef.current) {
        lastFinalSecondRef.current = snap.finalSecond;
        audioRef.current?.playTick(snap.finalSecond);
      }

      // Celebration transition triggers strictly once per countdown run
      if (snap.phase === 'celebrating' && !midnightTriggeredRef.current) {
        midnightTriggeredRef.current = true;
        setInstantCelebrate(false);
        setSequenceKey((k) => k + 1);
        audioRef.current?.playMidnightBoom();
      }

      // Update React state only when visible display unit or phase changes
      const key = `${snap.phase}-${snap.days}-${snap.hours}-${snap.minutes}-${snap.seconds}-${snap.finalSecond}`;
      if (key !== prevKey) {
        prevKey = key;
        setSnapshot(snap);
      }

      rafId = requestAnimationFrame(update);
    };

    const handleWake = () => {
      if (introActiveRef.current) return;
      const snap = computeCountdown(targetMsRef.current);
      remainingMsRef.current = snap.remainingMs;
      setSnapshot(snap);
      if (snap.phase === 'celebrating' && !midnightTriggeredRef.current) {
        midnightTriggeredRef.current = true;
        setInstantCelebrate(false);
        setSequenceKey((k) => k + 1);
        audioRef.current?.playMidnightBoom();
      }
    };

    rafId = requestAnimationFrame(update);
    document.addEventListener('visibilitychange', handleWake);
    window.addEventListener('focus', handleWake);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleWake);
      window.removeEventListener('focus', handleWake);
    };
  }, []);

  const handleTriggerFireworks = useCallback(() => {
    setFireworksActive(true);
    fireworksRef.current?.launchVolley(5);
  }, []);

  const handleTriggerConfetti = useCallback(() => {
    setConfettiActive(true);
  }, []);

  const handleFireworkExplode = useCallback((scale) => {
    audioRef.current?.playFirework(scale);
  }, []);

  const handleWishSent = useCallback(() => {
    audioRef.current?.playWishChime();
    setTimeout(() => {
      fireworksRef.current?.launchVolley(3);
    }, 350);
  }, []);

  const startFreshCountdown = useCallback(() => {
    const newTarget = Date.now() + SESSION_COUNTDOWN_MS;
    introActiveRef.current = false;
    targetMsRef.current = newTarget;
    midnightTriggeredRef.current = false;
    lastFinalSecondRef.current = 0;
    setShowIntro(false);
    setTargetMs(newTarget);
    setInstantCelebrate(false);
    setFireworksActive(false);
    setConfettiActive(false);
    audioRef.current?.stopMusic();
    setSnapshot(computeCountdown(newTarget));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Click / tap anywhere during celebration launches a colorful firework
  const handleBackgroundClick = (e) => {
    if (snapshot.phase !== 'celebrating' || wishOpen) return;
    if (e.target.closest('button, a, input, textarea, [role="dialog"]')) return;
    fireworksRef.current?.launchAt(e.clientX, e.clientY);
  };

  return (
    <div
      className="relative min-h-[100dvh] w-full bg-[#030305] text-[#F8FAFC]"
      onClick={handleBackgroundClick}
    >
      {/* Opening cinematic loader (< 3s) */}
      {showIntro && <IntroLoader onComplete={handleIntroComplete} />}

      {/* Full-screen 3D Galaxy & Nebulas (with lightweight Canvas 2D fallback) */}
      <GalaxyBackground phase={snapshot.phase} remainingMsRef={remainingMsRef} />

      {/* Rich cosmic nebula aurora & subtle luxury micro-dot texture */}
      <div className="cosmic-texture" aria-hidden="true" />

      {/* Realistic Canvas Fireworks */}
      <FireworksCanvas
        ref={fireworksRef}
        active={fireworksActive}
        onExplode={handleFireworkExplode}
      />

      {/* Falling Golden Champagne Confetti */}
      <ConfettiEffect active={confettiActive} />

      {/* Interactive Desktop Glowing Cursor Trail */}
      <ParticleSystem phase={snapshot.phase} />

      {/* Subtle Cinematic Film Grain */}
      <div className="film-grain" aria-hidden="true" />

      {/* Minimal Top-Right Sound Control */}
      <AudioController
        ref={audioRef}
        phase={snapshot.phase}
        hidden={snapshot.phase === 'final' || showIntro}
      />

      {/* Subtle Preview Mode badge (only shown if ?preview=true is explicitly passed) */}
      {modeFlags.preview && (
        <div
          className="fixed top-4 left-4 sm:top-6 sm:left-6 z-50 safe-pad-top flex items-center gap-2 rounded-full px-3 py-1.5 glass-panel border border-[#00D9FF]/35 text-[10px] font-display uppercase tracking-[0.2em] text-[#00D9FF]"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#00D9FF] animate-pulse" />
          <span>Preview</span>
          <button
            type="button"
            onClick={startFreshCountdown}
            className="ml-1 underline underline-offset-2 text-[#F8FAFC]/80 hover:text-white cursor-pointer"
          >
            Restart 15s
          </button>
        </div>
      )}

      {/* Main Countdown Hero (fades cleanly out at final 10s and celebration) */}
      {snapshot.phase !== 'celebrating' && (
        <HeroSection
          snapshot={snapshot}
          greetingName={greetingName}
          visible={snapshot.phase === 'counting'}
        />
      )}

      {/* Final 10-Second Dramatic Experience */}
      <FinalCountdown
        finalSecond={snapshot.finalSecond}
        active={snapshot.phase === 'final'}
      />

      {/* Celebration Sequence (0.0s -> 3.5s) & Emotional Message */}
      {snapshot.phase === 'celebrating' && (
        <YearTransformation
          sequenceKey={sequenceKey}
          instantSettle={instantCelebrate}
          greetingName={greetingName}
          onTriggerFireworks={handleTriggerFireworks}
          onTriggerConfetti={handleTriggerConfetti}
        >
          <GreetingMessage
            greetingName={greetingName}
            onOpenWish={() => setWishOpen(true)}
            onReplay={startFreshCountdown}
          />
        </YearTransformation>
      )}

      {/* Wish Modal (private localStorage + ascending star particles) */}
      <WishModal
        open={wishOpen}
        onClose={() => setWishOpen(false)}
        onWishSent={handleWishSent}
      />

      {/* Subtle Bottom Signature — always anchored cleanly at bottom without causing scroll */}
      <footer
        className={`fixed bottom-0 inset-x-0 z-20 py-2.5 sm:py-3 safe-pad-bottom text-center pointer-events-none transition-opacity duration-700 ${
          snapshot.phase === 'final' ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <p className="font-display text-[10.5px] sm:text-[11.5px] tracking-[0.18em] text-[#F8FAFC]/48">
          Made with <span className="text-[#FFD700]">♥</span> for a brighter 2027
        </p>
      </footer>
    </div>
  );
}
