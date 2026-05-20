/**
 * Normalize whatever Antonia pastes into a clean X username.
 * Accepts: "@user", "user", "https://x.com/user", "https://twitter.com/user/status/...",
 * "x.com/user", "www.x.com/user", "mobile.twitter.com/user".
 */
export function parseHandle(input: string): string | null {
  if (!input) return null;
  let s = input.trim();

  // Strip @
  s = s.replace(/^@+/, "");

  // If it looks like a URL, extract the first path segment
  const urlMatch = s.match(
    /(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})/i
  );
  if (urlMatch) {
    return urlMatch[1].toLowerCase();
  }

  // Plain username
  if (/^[A-Za-z0-9_]{1,15}$/.test(s)) return s.toLowerCase();

  return null;
}
