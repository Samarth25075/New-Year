const MAX_NAME_LENGTH = 32;

/**
 * Safely sanitize a user-provided name for display (never used as raw HTML).
 */
export function sanitizeName(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_NAME_LENGTH);
}

/**
 * Read personalized name from URL query ?name=
 */
export function getGreetingNameFromUrl() {
  if (typeof window === 'undefined') return '';
  try {
    const params = new URLSearchParams(window.location.search);
    return sanitizeName(params.get('name') || '');
  } catch {
    return '';
  }
}

/**
 * Build a clean shareable URL strictly excluding preview / celebrate params.
 */
export function buildShareUrl(name = '') {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin + window.location.pathname);
  const cleanName = sanitizeName(name);
  if (cleanName) {
    url.searchParams.set('name', cleanName);
  }
  return url.toString();
}

/**
 * Build WhatsApp share URL with heartfelt greeting message and clean link.
 */
export function buildWhatsAppUrl(name = '') {
  const cleanName = sanitizeName(name);
  const link = buildShareUrl(cleanName);
  const message = cleanName
    ? `✨ Happy New Year 2027, ${cleanName}! ✨\n\nI sent you a special New Year experience. Open this to celebrate together:\n${link}`
    : `✨ Happy New Year 2027! ✨\n\nStep into a magical midnight countdown, fireworks & heartfelt wishes:\n${link}`;
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
