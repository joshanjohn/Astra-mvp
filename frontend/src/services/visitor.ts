const STORAGE_KEY = 'astra:visitor';

let current: string | null = null;

/**
 * This browser's secret key. The API uses it to keep saved charts private to
 * whoever made them, so treat it like a password: never log it or put it in a URL.
 */
function visitorKey(): string {
  if (current) return current;
  try {
    current = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage is blocked: the key lasts until the page is closed.
  }
  if (!current) {
    current = Array.from(crypto.getRandomValues(new Uint8Array(32)), (b) => b.toString(16).padStart(2, '0')).join('');
    try {
      localStorage.setItem(STORAGE_KEY, current);
    } catch {
      // Same as above.
    }
  }
  return current;
}

/** Headers for every `/api/kundali` request. */
export const visitorHeaders = (): Record<string, string> => ({ 'X-Astra-Visitor': visitorKey() });
