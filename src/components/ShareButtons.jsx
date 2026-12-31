import React, { useState } from 'react';
import {
  Check,
  Copy,
  MessageCircle,
  RotateCcw,
  Share2,
  UserPlus,
} from 'lucide-react';
import { buildShareUrl, buildWhatsAppUrl, sanitizeName } from '../utils/name';

export default function ShareButtons({ greetingName = '', onReplay }) {
  const [customName, setCustomName] = useState('');
  const [showPersonalize, setShowPersonalize] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedCustom, setCopiedCustom] = useState(false);

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const copyText = async (url, setter) => {
    try {
      await navigator.clipboard.writeText(url);
      setter(true);
      setTimeout(() => setter(false), 2200);
    } catch {
      // Clipboard fallback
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
      // User dismissed share sheet
    }
  };

  const activeName = sanitizeName(customName || greetingName);
  const waUrl = buildWhatsAppUrl(activeName);
  const generatedUrl = buildShareUrl(customName);

  return (
    <div
      className="mt-7 sm:mt-8 w-full max-w-xl mx-auto flex flex-col items-center gap-4"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Primary action row */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 glass-panel border border-emerald-400/30 hover:border-emerald-300/60 text-xs sm:text-[13px] font-display tracking-[0.06em] text-emerald-200 hover:text-white transition-all hover:scale-[1.03]"
        >
          <MessageCircle className="w-4 h-4 text-emerald-300" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={() => copyText(buildShareUrl(greetingName), setCopied)}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 glass-panel border border-white/15 hover:border-[#00D9FF]/55 text-xs sm:text-[13px] font-display tracking-[0.06em] text-[#F8FAFC]/88 hover:text-white transition-all hover:scale-[1.03] cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-[#00D9FF]" />
              <span className="text-[#00D9FF]">Link Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-[#00D9FF]/85" />
              <span>Copy Link</span>
            </>
          )}
        </button>

        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 glass-panel border border-[#8B5CF6]/35 hover:border-[#8B5CF6]/70 text-xs sm:text-[13px] font-display tracking-[0.06em] text-[#DDD6FE] hover:text-white transition-all hover:scale-[1.03] cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-[#A78BFA]" />
            <span>Share</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setShowPersonalize((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 glass-panel border border-[#FFD700]/28 hover:border-[#FFD700]/65 text-xs sm:text-[13px] font-display tracking-[0.06em] text-[#FFE885] hover:text-white transition-all hover:scale-[1.03] cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-[#FFD700]" />
          <span>Personalize</span>
        </button>

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 glass-panel border border-white/12 hover:border-white/35 text-xs sm:text-[13px] font-display tracking-[0.06em] text-[#F8FAFC]/75 hover:text-white transition-all hover:scale-[1.03] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Replay</span>
        </button>
      </div>

      {/* Personalized greeting link generator drawer */}
      {showPersonalize && (
        <div className="w-full max-w-md glass-panel rounded-2xl p-4 sm:p-5 border border-[#FFD700]/25 text-left space-y-3">
          <p className="font-display text-[11px] uppercase tracking-[0.22em] text-[#FFE885]">
            Create a personal greeting link
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              maxLength={32}
              placeholder="Enter someone's name (e.g. Priya)"
              className="flex-1 rounded-xl bg-[#06040D]/80 border border-white/15 focus:border-[#FFD700]/55 px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#F8FAFC]/35 outline-none"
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
            <div className="flex items-center justify-between gap-2 text-[11px] text-[#F8FAFC]/55">
              <span className="truncate">
                Preview: <strong className="text-[#FFE885]">Happy New Year, {sanitizeName(customName)}!</strong>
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
      )}
    </div>
  );
}
