import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  RotateCcw,
  Share2,
  UserPlus,
  X,
} from 'lucide-react';
import { buildShareUrl, buildWhatsAppUrl, sanitizeName } from '../utils/name';

export default function ShareButtons({ greetingName = '', onReplay }) {
  const [customName, setCustomName] = useState('');
  const [showPersonalize, setShowPersonalize] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedCustom, setCopiedCustom] = useState(false);

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    if (!showPersonalize) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setShowPersonalize(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showPersonalize]);

  const copyText = async (url, setter) => {
    try {
      await navigator.clipboard.writeText(url);
      setter(true);
      setTimeout(() => setter(false), 2200);
    } catch {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setter(true);
      setTimeout(() => setter(false), 2200);
    }
  };

  const handleNativeShare = async () => {
    const clean = sanitizeName(customName || greetingName);
    const url = buildShareUrl(clean);
    const title = 'Happy New Year 2027 | A New Beginning';
    const text = clean
      ? `Happy New Year 2027, ${clean}! Open this special celebration made for you.`
      : 'Celebrate the arrival of 2027 with a magical countdown, fireworks and heartfelt wishes!';
    try {
      await navigator.share({ title, text, url });
    } catch {
      // dismissed
    }
  };

  const activeName = sanitizeName(customName || greetingName);
  const waUrl = buildWhatsAppUrl(activeName);
  const generatedUrl = buildShareUrl(customName);

  return (
    <div
      className="mt-3 sm:mt-4 w-full max-w-xl mx-auto flex flex-col items-center"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Compact single-row action bar */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 glass-panel border border-emerald-400/32 hover:border-emerald-300/65 text-[11.5px] sm:text-xs font-display tracking-[0.06em] text-emerald-200 hover:text-white transition-all hover:scale-[1.03]"
        >
          <MessageCircle className="w-3.5 h-3.5 text-emerald-300" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={() => copyText(buildShareUrl(greetingName), setCopied)}
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 glass-panel border border-white/15 hover:border-[#00D9FF]/55 text-[11.5px] sm:text-xs font-display tracking-[0.06em] text-[#F8FAFC]/88 hover:text-white transition-all hover:scale-[1.03] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#00D9FF]" />
              <span className="text-[#00D9FF]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-[#00D9FF]/85" />
              <span>Copy Link</span>
            </>
          )}
        </button>

        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 glass-panel border border-[#8B5CF6]/35 hover:border-[#8B5CF6]/70 text-[11.5px] sm:text-xs font-display tracking-[0.06em] text-[#DDD6FE] hover:text-white transition-all hover:scale-[1.03] cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-[#A78BFA]" />
            <span>Share</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowPersonalize(true)}
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 glass-panel border border-[#FFD700]/30 hover:border-[#FFD700]/65 text-[11.5px] sm:text-xs font-display tracking-[0.06em] text-[#FFE885] hover:text-white transition-all hover:scale-[1.03] cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5 text-[#FFD700]" />
          <span>Personalize</span>
        </button>

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 glass-panel border border-white/14 hover:border-white/38 text-[11.5px] sm:text-xs font-display tracking-[0.06em] text-[#F8FAFC]/78 hover:text-white transition-all hover:scale-[1.03] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Replay</span>
        </button>
      </div>

      {/* Overlay modal for personalizing so the main screen never expands/scrolls */}
      {showPersonalize && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowPersonalize(false)}
        >
          <div className="absolute inset-0 bg-[#030305]/76 backdrop-blur-md" />
          <div
            className="relative z-10 w-full max-w-md glass-panel-gold rounded-3xl p-6 text-left space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowPersonalize(false)}
              aria-label="Close personalize modal"
              className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/12 border border-white/10 text-[#F8FAFC]/70 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <p className="font-display text-[11px] uppercase tracking-[0.26em] text-[#FFD700]">
                Personal Greeting
              </p>
              <h3 className="font-sora text-lg font-semibold text-[#F8FAFC] mt-1">
                Create a link for someone special
              </h3>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                autoFocus
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                maxLength={32}
                placeholder="Enter name (e.g. Priya)"
                className="flex-1 rounded-xl bg-[#06040D]/85 border border-white/15 focus:border-[#FFD700]/60 px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#F8FAFC]/35 outline-none"
              />
              <button
                type="button"
                onClick={() => copyText(generatedUrl, setCopiedCustom)}
                disabled={!sanitizeName(customName)}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#05040A] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                style={{
                  background: 'linear-gradient(125deg, #FFF5C0 0%, #FFD700 100%)',
                }}
              >
                {copiedCustom ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCustom ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {sanitizeName(customName) && (
              <div className="flex items-center justify-between gap-2 text-xs text-[#F8FAFC]/65 pt-1">
                <span className="truncate">
                  Shows: <strong className="text-[#FFE885]">Happy New Year, {sanitizeName(customName)}!</strong>
                </span>
                <a
                  href={buildWhatsAppUrl(customName)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-emerald-300 hover:text-emerald-200 font-medium"
                >
                  Send on WA →
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
