// Per-visit cinematic countdown duration (starts fresh whenever a user opens the link)
export const SESSION_COUNTDOWN_MS = 15_000;
export const PREVIEW_DURATION_MS = SESSION_COUNTDOWN_MS;

/**
 * Parse URL query parameters for celebrate / preview modes cleanly.
 */
export function getModeFlags() {
  if (typeof window === 'undefined') {
    return { preview: false, celebrate: false };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    preview: params.get('preview') === 'true',
    celebrate: params.get('celebrate') === 'true',
  };
}

/**
 * Pure timestamp-driven snapshot computation.
 * Never decrements a counter — always computes target - Date.now().
 * Switching tabs or backgrounding still tracks exact elapsed time and never goes negative.
 */
export function computeCountdown(targetMs) {
  const now = Date.now();
  const remainingMs = Math.max(0, targetMs - now);

  const totalSeconds = Math.ceil(remainingMs / 1000);
  const floorSeconds = Math.floor(remainingMs / 1000);

  const days = Math.floor(floorSeconds / 86400);
  const hours = Math.floor((floorSeconds % 86400) / 3600);
  const minutes = Math.floor((floorSeconds % 3600) / 60);
  const seconds = floorSeconds % 60;

  let phase = 'counting';
  if (remainingMs <= 0) {
    phase = 'celebrating';
  } else if (remainingMs <= 10_000) {
    phase = 'final';
  }

  return {
    now,
    remainingMs,
    days,
    hours,
    minutes,
    seconds,
    // For the final 10..1 dramatic display synchronized to exact timestamp
    finalSecond: remainingMs > 0 && remainingMs <= 10_000 ? Math.min(10, totalSeconds) : 0,
    phase,
  };
}

export function pad2(num) {
  return String(Math.max(0, Math.floor(num))).padStart(2, '0');
}
