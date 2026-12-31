// Exact New Year 2027 Midnight IST target
export const TARGET_ISO = '2027-01-01T00:00:00+05:30';
export const TARGET_DATE_MS = new Date(TARGET_ISO).getTime();

// Preview countdown duration (15 seconds as requested)
export const PREVIEW_DURATION_MS = 15_000;

/**
 * Parse URL query parameters for preview/celebrate modes cleanly.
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
 * Attempt to sync clock offset against the server HTTP Date header (same origin)
 * or fallback silently to local device clock if unavailable / offline.
 */
export async function syncServerTimeOffset() {
  const candidates = [
    async () => {
      const t0 = Date.now();
      const res = await fetch(window.location.pathname, {
        method: 'HEAD',
        cache: 'no-store',
      });
      const t1 = Date.now();
      const dateHeader = res.headers.get('Date');
      if (!dateHeader) return null;
      const serverMs = new Date(dateHeader).getTime();
      if (!Number.isFinite(serverMs)) return null;
      // Only trust same-origin server time when it looks sane (within ±1 year)
      if (Math.abs(serverMs - t1) > 365 * 86400 * 1000) return null;
      const rtt = Math.max(0, t1 - t0);
      return serverMs + rtt / 2 - t1;
    },
  ];

  for (const fn of candidates) {
    try {
      const offset = await fn();
      if (typeof offset === 'number' && Number.isFinite(offset)) {
        // Ignore sub-second jitter from HTTP second-granularity headers
        return Math.abs(offset) > 1500 ? offset : 0;
      }
    } catch {
      // Offline / blocked / dev server without Date header — fall back to local clock
    }
  }
  return 0;
}

/**
 * Pure timestamp-driven snapshot computation.
 * Never decrements a counter — always computes target - now.
 */
export function computeCountdown(targetMs, clockOffsetMs = 0) {
  const now = Date.now() + clockOffsetMs;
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
