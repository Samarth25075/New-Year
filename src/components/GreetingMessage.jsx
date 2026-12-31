import React from 'react';
import { Sparkles } from 'lucide-react';
import ShareButtons from './ShareButtons';

export default function GreetingMessage({
  greetingName,
  onOpenWish,
  onReplay,
}) {
  return (
    <section className="mt-4 sm:mt-6 w-full max-w-2xl mx-auto flex flex-col items-center">
      {/* Three poetic opener lines */}
      <div
        className="font-sora font-medium text-[#FFE885] leading-relaxed tracking-[0.02em] space-y-0.5 mb-5 sm:mb-6"
        style={{
          fontSize: 'clamp(1.02rem, 2.6vw, 1.38rem)',
          textShadow: '0 0 24px rgba(255,215,0,0.28)',
        }}
      >
        <p>365 new days.</p>
        <p>365 new opportunities.</p>
        <p>A million reasons to smile.</p>
      </div>

      {/* Heartfelt glassmorphic message card */}
      <div className="glass-panel rounded-3xl px-5 py-6 sm:px-9 sm:py-8 border border-white/12 text-center space-y-4 sm:space-y-5 shadow-[0_24px_70px_rgba(0,0,0,0.62)]">
        <p className="text-[13.5px] sm:text-[15.5px] leading-[1.82] text-[#F8FAFC]/86 font-light">
          May 2027 bring you the courage to chase your dreams, the strength to
          overcome every challenge, and the happiness you truly deserve.
        </p>

        <p className="text-[13.5px] sm:text-[15.5px] leading-[1.82] text-[#F8FAFC]/82 font-light">
          May every sunrise bring hope,
          <br />
          every sunset bring peace,
          <br />
          and every moment become a beautiful memory.
        </p>

        <p className="text-[13.5px] sm:text-[15.5px] leading-[1.82] text-[#F8FAFC]/90 font-normal">
          Here&apos;s to new beginnings, unforgettable memories and the best
          version of ourselves.
        </p>

        <div className="pt-2">
          <span
            className="inline-block h-px w-16 mb-3"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(255,215,0,0.65), transparent)',
            }}
          />
          <p className="font-sora text-xs sm:text-sm tracking-[0.12em] text-[#FFE885]/90">
            With love,
          </p>
          <p className="font-display text-sm sm:text-base font-medium tracking-[0.06em] text-[#F8FAFC] mt-0.5">
            Samarth Patel
          </p>
        </div>
      </div>

      {/* Make a Wish Primary Glowing Button */}
      <div className="mt-7 sm:mt-8 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenWish?.();
          }}
          className="group relative inline-flex items-center gap-2.5 rounded-full px-7 py-3.5 sm:px-8 sm:py-4 font-display text-sm sm:text-[15px] font-semibold tracking-[0.08em] text-[#05040A] transition-all duration-300 hover:scale-[1.04] active:scale-[0.98] cursor-pointer"
          style={{
            background:
              'linear-gradient(125deg, #FFF5C0 0%, #FFD700 45%, #F5B92A 100%)',
            boxShadow:
              '0 10px 35px rgba(255,215,0,0.34), 0 0 28px rgba(139,92,246,0.22), inset 0 1px 0 rgba(255,255,255,0.85)',
          }}
        >
          <Sparkles className="w-4 h-4 text-[#3b2200] transition-transform duration-300 group-hover:rotate-12" />
          <span>Make a Wish ✨</span>
        </button>

        <p className="text-[11px] sm:text-xs font-display uppercase tracking-[0.22em] text-[#F8FAFC]/45">
          Tap anywhere in the sky to launch fireworks
        </p>
      </div>

      {/* Share & Personalize Controls */}
      <ShareButtons greetingName={greetingName} onReplay={onReplay} />
    </section>
  );
}
