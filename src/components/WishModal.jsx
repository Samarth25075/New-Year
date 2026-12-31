import React, { useEffect, useRef, useState } from 'react';
import { X, Sparkles, Lock, Trash2 } from 'lucide-react';

const STORAGE_KEY = 'midnight_2027_wishes_v1';

function loadWishes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function WishModal({ open, onClose, onWishSent }) {
  const [wish, setWish] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [savedWishes, setSavedWishes] = useState(() => loadWishes());
  const [showSaved, setShowSaved] = useState(false);
  const canvasRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (open) {
      setSent(false);
      setSending(false);
      setWish('');
      setShowSaved(false);
      setSavedWishes(loadWishes());
      setTimeout(() => textareaRef.current?.focus(), 120);
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const launchWishParticles = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;
    const colors = ['#FFD700', '#FFF2A6', '#00D9FF', '#C4B5FD', '#FFFFFF'];

    const particles = Array.from({ length: 120 }, () => ({
      x: w * (0.2 + Math.random() * 0.6),
      y: h * (0.48 + Math.random() * 0.2),
      vx: (Math.random() - 0.5) * 2.1,
      vy: -(1.8 + Math.random() * 4.4),
      size: 1.4 + Math.random() * 2.8,
      life: 1,
      decay: 0.008 + Math.random() * 0.009,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx + Math.sin(p.y * 0.04) * 0.35;
        p.y += p.vy;
        p.vy *= 0.992;
        p.life -= p.decay;
        if (p.life <= 0) continue;
        alive = true;
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      if (alive) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = wish.trim();
    if (!cleaned || sending) return;

    setSending(true);
    onWishSent?.();

    const updated = [
      { id: Date.now(), text: cleaned.slice(0, 280), at: new Date().toISOString() },
      ...savedWishes,
    ].slice(0, 12);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore quota errors
    }
    setSavedWishes(updated);

    launchWishParticles();
    setTimeout(() => {
      setSending(false);
      setSent(true);
    }, 950);
  };

  const clearWishes = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setSavedWishes([]);
    setShowSaved(false);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wish-modal-title"
      onClick={(e) => {
        e.stopPropagation();
        onClose?.();
      }}
    >
      {/* Dimmed backdrop */}
      <div className="absolute inset-0 bg-[#030305]/78 backdrop-blur-md" />

      {/* Modal panel */}
      <div
        className="relative z-10 w-full max-w-md glass-panel-gold rounded-3xl p-6 sm:p-8 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Particle ascent overlay inside modal */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
          aria-hidden="true"
        />

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close wish modal"
          className="absolute top-4 right-4 z-30 w-9 h-9 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/12 border border-white/10 text-[#F8FAFC]/70 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {!sent ? (
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 text-[#FFD700] mb-3">
              <Sparkles className="w-4 h-4" />
              <span className="font-display text-[11px] uppercase tracking-[0.28em]">
                Wish for 2027
              </span>
            </div>

            <h2
              id="wish-modal-title"
              className="font-sora text-xl sm:text-2xl font-semibold text-[#F8FAFC] leading-snug"
            >
              Send a wish to the stars
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-[#F8FAFC]/62 leading-relaxed">
              Write a dream, intention, or blessing for the year ahead.
            </p>

            {!showSaved ? (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div className={`transition-all duration-700 ${sending ? 'opacity-20 scale-95 blur-sm' : 'opacity-100'}`}>
                  <textarea
                    ref={textareaRef}
                    value={wish}
                    onChange={(e) => setWish(e.target.value)}
                    maxLength={280}
                    rows={4}
                    placeholder="In 2027, I wish for..."
                    className="w-full rounded-2xl bg-[#07050F]/80 border border-white/15 focus:border-[#FFD700]/60 focus:ring-2 focus:ring-[#FFD700]/20 px-4 py-3 text-sm text-[#F8FAFC] placeholder:text-[#F8FAFC]/35 outline-none resize-none transition-all"
                  />
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#F8FAFC]/45">
                    <span className="inline-flex items-center gap-1.5">
                      <Lock className="w-3 h-3" />
                      Private — stored locally on your device only
                    </span>
                    <span className="tabular-nums">{wish.length}/280</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={!wish.trim() || sending}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full py-3 px-5 font-display text-sm font-semibold tracking-[0.06em] text-[#05040A] transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed hover:brightness-110"
                    style={{
                      background:
                        'linear-gradient(125deg, #FFF5C0 0%, #FFD700 45%, #F5B92A 100%)',
                      boxShadow: '0 8px 26px rgba(255,215,0,0.28)',
                    }}
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>{sending ? 'Sending...' : 'Release to the Stars'}</span>
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-5 space-y-3 max-h-56 overflow-y-auto pr-1">
                {savedWishes.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white/5 border border-white/10 p-3.5 text-left"
                  >
                    <p className="text-sm text-[#F8FAFC]/90 leading-relaxed whitespace-pre-wrap break-words">
                      {item.text}
                    </p>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={clearWishes}
                  className="inline-flex items-center gap-1.5 text-xs text-red-300/80 hover:text-red-200 transition-colors cursor-pointer pt-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear local wishes
                </button>
              </div>
            )}

            {savedWishes.length > 0 && (
              <button
                type="button"
                onClick={() => setShowSaved((s) => !s)}
                className="mt-4 w-full text-center text-xs text-[#FFE885]/75 hover:text-[#FFE885] transition-colors cursor-pointer"
              >
                {showSaved
                  ? 'Write a new wish'
                  : `View your ${savedWishes.length} saved local ${
                      savedWishes.length === 1 ? 'wish' : 'wishes'
                    }`}
              </button>
            )}
          </div>
        ) : (
          <div className="relative z-10 py-8 text-center flex flex-col items-center">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mb-5"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,215,0,0.34) 0%, rgba(139,92,246,0.18) 65%, transparent 100%)',
                boxShadow: '0 0 40px rgba(255,215,0,0.38)',
              }}
            >
              <Sparkles className="w-8 h-8 text-[#FFD700]" />
            </div>
            <h3 className="font-sora text-xl sm:text-2xl font-medium text-[#FFF4C2]">
              Your wish has been sent to the universe.
            </h3>
            <p className="mt-2.5 text-xs sm:text-sm text-[#F8FAFC]/65 max-w-xs leading-relaxed">
              May every dream you carry into 2027 shine brighter than the stars.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-7 rounded-full px-6 py-2.5 glass-panel border border-[#FFD700]/35 text-xs font-display uppercase tracking-[0.22em] text-[#FFE885] hover:border-[#FFD700]/70 transition-colors cursor-pointer"
            >
              Return to the Sky
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
