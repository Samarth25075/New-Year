import React, { useEffect, useImperativeHandle, useRef, forwardRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

/**
 * Procedural Web Audio API sound engine.
 * Synthesizes atmospheric space ambience, countdown heartbeats,
 * gravitational collapse riser, midnight boom, fireworks, wish chime,
 * and an uplifting original celebration chord progression.
 */
class MidnightAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.enabled = false;
    this.ambienceNodes = [];
    this.musicTimer = null;
    this.noiseBuffer = null;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.01;
      compressor.release.value = 0.25;

      this.masterGain.connect(compressor);
      compressor.connect(this.ctx.destination);

      // Pre-build reusable white noise buffer for fireworks & shimmer
      const len = this.ctx.sampleRate * 1.6;
      this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  enable(phase) {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    this.enabled = true;

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.55, now + 0.45);

    this.startAmbience();
    if (phase === 'celebrating') {
      this.startCelebrationMusic();
    }
    return true;
  }

  disable() {
    this.enabled = false;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    this.stopCelebrationMusic();
  }

  startAmbience() {
    if (!this.ctx || this.ambienceNodes.length > 0) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 2.2);

    filter.connect(gain);
    gain.connect(this.masterGain);

    // Lush deep space Dsus2 drone
    const freqs = [73.42, 110.0, 146.83, 164.81];
    const oscs = freqs.map((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 1.5) * 4.5;
      osc.connect(filter);
      osc.start();
      return osc;
    });

    // Subtle slow filter breathing LFO
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 110;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    this.ambienceNodes = [...oscs, lfo, gain, filter, lfoGain];
  }

  stopAmbience() {
    this.ambienceNodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
        node.disconnect();
      } catch {
        // ignore
      }
    });
    this.ambienceNodes = [];
  }

  playCountdownTick(secondsLeft) {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const intense = secondsLeft <= 3;

    // Deep sub-bass heartbeat / impact
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startFreq = intense ? 150 + (4 - secondsLeft) * 28 : 115;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + (intense ? 0.36 : 0.24));

    const peak = intense ? 0.55 : 0.32;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (intense ? 0.44 : 0.28));

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.48);

    // Crisp crystalline tick high harmonic
    const chime = ctx.createOscillator();
    const cGain = ctx.createGain();
    chime.type = 'triangle';
    const note = intense ? 880 + (4 - secondsLeft) * 140 : 587.33;
    chime.frequency.setValueAtTime(note, now);
    cGain.gain.setValueAtTime(0.001, now);
    cGain.gain.exponentialRampToValueAtTime(intense ? 0.14 : 0.06, now + 0.01);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    chime.connect(cGain);
    cGain.connect(this.masterGain);
    chime.start(now);
    chime.stop(now + 0.24);

    // Gravitational collapse riser at 1 second left
    if (secondsLeft === 1) {
      this.playCollapseRiser();
    }
  }

  playCollapseRiser() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(85, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.92);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(3600, now + 0.92);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.85);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.98);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.0);
  }

  playMidnightBoom() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Massive cinematic bass drop
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 1.5);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.exponentialRampToValueAtTime(0.75, now + 0.02);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
    sub.connect(subGain);
    subGain.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 2.0);

    // Golden shimmer burst noise
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 1.4);
      filter.Q.value = 0.8;

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.exponentialRampToValueAtTime(0.32, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.6);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      src.start(now);
      src.stop(now + 1.65);
    }

    // Uplifting golden D major 9 chord swell
    const chord = [293.66, 369.99, 440.0, 554.37, 659.25];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + 0.12);

      g.gain.setValueAtTime(0.0001, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.095, now + 0.65 + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 2400;

      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(now + 0.12);
      osc.stop(now + 4.5);
    });

    this.startCelebrationMusic();
  }

  playFirework(scale = 1) {
    if (!this.enabled || !this.ctx || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Low pop boom
    const osc = ctx.createOscillator();
    const oGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110 + Math.random() * 45, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.25);
    oGain.gain.setValueAtTime(0.001, now);
    oGain.gain.exponentialRampToValueAtTime(0.2 * scale, now + 0.012);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(oGain);
    oGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.35);

    // Filtered crackle burst
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 + Math.random() * 1400, now);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.65);
    filter.Q.value = 1.1;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.14 * scale, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random() * 0.4, 0.75);
  }

  playWishChime() {
    if (!this.enabled || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const notes = [587.33, 739.99, 880, 1174.66, 1318.51];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.085;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.11, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 1.6);
    });
  }

  startCelebrationMusic() {
    if (!this.ctx || this.musicTimer) return;

    // Gentle original uplifting progression: Dmaj9 -> Bm9 -> Gmaj9 -> Asus4
    const chords = [
      [293.66, 369.99, 440.0, 554.37, 659.25],
      [246.94, 293.66, 369.99, 440.0, 554.37],
      [196.0, 246.94, 293.66, 369.99, 440.0],
      [220.0, 293.66, 329.63, 440.0, 587.33],
    ];
    let step = 0;

    const playBar = () => {
      if (!this.enabled || !this.ctx) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;
      const chord = chords[step % chords.length];
      step++;

      // Warm evolving pad
      chord.slice(0, 4).forEach((freq) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        filter.type = 'lowpass';
        filter.frequency.value = 1100;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.032, now + 0.9);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 3.9);
        osc.connect(filter);
        filter.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 4.0);
      });

      // Delicate bell arpeggio
      chord.forEach((freq, i) => {
        const t = now + i * 0.42;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq * 2, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.028, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 1.45);
      });
    };

    playBar();
    this.musicTimer = setInterval(playBar, 4000);
  }

  stopCelebrationMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  dispose() {
    this.stopCelebrationMusic();
    this.stopAmbience();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

const AudioController = forwardRef(function AudioController({ phase, hidden = false }, ref) {
  const engineRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  if (!engineRef.current) {
    engineRef.current = new MidnightAudioEngine();
  }

  useImperativeHandle(ref, () => ({
    playTick: (s) => engineRef.current?.playCountdownTick(s),
    playMidnightBoom: () => engineRef.current?.playMidnightBoom(),
    playFirework: (scale) => engineRef.current?.playFirework(scale),
    playWishChime: () => engineRef.current?.playWishChime(),
    stopMusic: () => engineRef.current?.stopCelebrationMusic(),
    isEnabled: () => Boolean(engineRef.current?.enabled),
  }));

  useEffect(() => {
    const engine = engineRef.current;
    return () => {
      engine?.dispose();
    };
  }, []);

  useEffect(() => {
    if (enabled && phase === 'celebrating') {
      engineRef.current?.startCelebrationMusic();
    }
  }, [enabled, phase]);

  const toggleAudio = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (enabled) {
      engine.disable();
      setEnabled(false);
    } else {
      const ok = engine.enable(phase);
      setEnabled(ok);
    }
  };

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toggleAudio();
      }}
      aria-label={enabled ? 'Mute sound' : 'Enable sound'}
      aria-pressed={enabled}
      className={`fixed top-4 right-4 sm:top-6 sm:right-6 z-50 safe-pad-top group flex items-center gap-2.5 rounded-full px-3.5 py-2 sm:px-4 sm:py-2.5 glass-panel border transition-all duration-500 cursor-pointer ${
        enabled
          ? 'border-[#FFD700]/45 shadow-[0_0_24px_rgba(255,215,0,0.2)]'
          : 'border-white/15 hover:border-[#8B5CF6]/50'
      } ${hidden ? 'opacity-0 pointer-events-none scale-95' : 'opacity-100 scale-100'}`}
    >
      {enabled ? (
        <div className="flex items-end gap-[2.5px] h-3.5 w-3.5 justify-center" aria-hidden="true">
          <span
            className="eq-bar w-[2px] h-full rounded-full bg-[#FFD700]"
            style={{ animationDelay: '0s' }}
          />
          <span
            className="eq-bar w-[2px] h-full rounded-full bg-[#00D9FF]"
            style={{ animationDelay: '0.25s' }}
          />
          <span
            className="eq-bar w-[2px] h-full rounded-full bg-[#8B5CF6]"
            style={{ animationDelay: '0.45s' }}
          />
        </div>
      ) : (
        <VolumeX className="w-4 h-4 text-[#F8FAFC]/70 group-hover:text-white transition-colors" />
      )}
      <span className="hidden sm:inline font-display text-[11px] uppercase tracking-[0.22em] text-[#F8FAFC]/80 group-hover:text-white transition-colors">
        {enabled ? 'Sound On' : 'Sound'}
      </span>
      {enabled && <Volume2 className="w-3.5 h-3.5 text-[#FFD700]/80 sm:hidden" />}
    </button>
  );
});

export default AudioController;
