import React from 'react';
import { Sparkles } from 'lucide-react';
import ShareButtons from './ShareButtons';

export default function GreetingMessage({
  greetingName,
  onOpenWish,
  onReplay,
}) {
  return (
    <section className="mt-2 sm:mt-2.5 w-full max-w-2xl mx-auto flex flex-col items-center">
      {/* Poetic opener lines — compact single row on larger screens, tight stack on phones */}
      <div
        className="font-sora font-medium text-[#FFE885] leading-snug tracking-[0.02em] mb-3"
        style={{
          fontSize: 'clamp(0.84rem, 1.8vw, 1.06rem)',
          textShadow: '0 0 22px rgba(255,215,0,0.3)',
        }}
      >
        <p className="hidden sm:block">
          365 new days <span className="text-[#FFD700]/60 mx-1.5">•</span> 365 new opportunities{' '}
          <span className="text-[#FFD700]/60 mx-1.5">•</span> A million reasons to smile.
        </p>
        <div className="sm:hidden space-y-0.5">
          <p>365 new days • 365 new opportunities.</p>
          <p>A million reasons to smile.</p>
        </div>
      </div>

      {/* Heartfelt textured glassmorphic message card */}
      <div className="glass-panel rounded-2xl sm:rounded-3xl px-4 py-3.5 sm:px-7 sm:py-5 border border-white/15 text-center space-y-2.5 sm:space-y-3 overflow-hidden">
        {/* Top subtle gold edge sheen */}
        <div
          className="absolute inset-x-6 top-0 h-px pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, transparent, rgba(255,215,0,0.65), rgba(139,92,246,0.55), transparent)',
          }}
        />

        <p className="text-[12.2px] sm:text-[13.8px] leading-[1.58] sm:leading-[1.64] text-[#F8FAFC]/90 font-light">
          May 2027 wrap you in love, fill your heart with quiet joy, and give
          you the courage to chase every dream that sets your soul alight.
        </p>

        <p className="text-[12.2px] sm:text-[13.8px] leading-[1.58] sm:leading-[1.64] text-[#F8FAFC]/86 font-light">
          May every sunrise bring fresh hope, every sunset bring gentle peace,
          and every heartbeat turn into a memory worth treasuring forever.
        </p>

        <p className="text-[12.2px] sm:text-[13.8px] leading-[1.58] sm:leading-[1.64] text-[#F8FAFC]/94 font-normal">
          Here&apos;s to kind souls, warm laughter, deeper love, and the
          brightest, most beautiful chapter of our lives.
        </p>

        <div className="pt-1.5 flex items-center justify-center gap-2 text-xs sm:text-[13px]">
          <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#FFD700]/65" />
          <span className="font-sora text-[#FFE885]/95 tracking-[0.04em]">
            With endless love &amp; warmest wishes
          </span>
          <span className="text-[#FFD700]" aria-hidden="true">♥</span>
          <span className="h-px w-6 bg-gradient-to-l from-transparent to-[#FFD700]/65" />
        </div>
      </div>

      {/* Make a Wish Primary Glowing Button */}
      <div className="mt-4 sm:mt-5 flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenWish?.();
          }}
          className="group relative inline-flex items-center gap-2 rounded-full px-6 py-2.5 sm:px-7 sm:py-3 font-display text-[13px] sm:text-sm font-semibold tracking-[0.08em] text-[#05040A] transition-all duration-300 hover:scale-[1.04] active:scale-[0.98] cursor-pointer"
          style={{
            background:
              'linear-gradient(125deg, #FFF6C6 0%, #FFD700 48%, #F2B324 100%)',
            boxShadow:
              '0 8px 28px rgba(255,215,0,0.36), 0 0 24px rgba(139,92,246,0.22), inset 0 1px 0 rgba(255,255,255,0.88)',
          }}
        >
          <Sparkles className="w-4 h-4 text-[#3b2200] transition-transform duration-300 group-hover:rotate-12" />
          <span>Make a Wish ✨</span>
        </button>

        <p className="text-[10px] sm:text-[10.5px] font-display uppercase tracking-[0.22em] text-[#F8FAFC]/46">
          Tap anywhere in the sky for fireworks
        </p>
      </div>

      {/* Share & Personalize Controls (compact single row, modal popup for personalize) */}
      <ShareButtons greetingName={greetingName} onReplay={onReplay} />
    </section>
  );
}
