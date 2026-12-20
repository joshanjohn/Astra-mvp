/** "manglik_requires_review" → "Manglik requires review". */
export function humanize(value: string | null | undefined): string {
  if (!value) return '';
  const text = value.replace(/[_-]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "venus" → "Venus". */
export function titleCase(value: string | null | undefined): string {
  if (!value) return '';
  return value.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Local calendar date as YYYY-MM-DD. */
export function isoDate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

/** "30:46:56" (past midnight) → "06:46 (+1 day)". */
export function clockTime(value: string | undefined): string {
  if (!value) return '';
  const [h, m] = value.split(':').map(Number);
  if (Number.isNaN(h)) return value;
  const day = Math.floor(h / 24);
  const hh = String(h % 24).padStart(2, '0');
  const mm = String(m ?? 0).padStart(2, '0');
  return day > 0 ? `${hh}:${mm} (+${day} day)` : `${hh}:${mm}`;
}

/** Tailwind classes for a score band or quality word. Negative words are
 * checked first so "inauspicious" is not read as "auspicious". */
export function toneClasses(tone: string | undefined): string {
  const t = (tone ?? '').toLowerCase();
  const has = (words: string[]) => words.some((w) => t.includes(w));
  if (has(['inauspicious', 'difficult', 'weak', 'challenging', 'avoid', 'caution', 'bad', 'unfavorable', 'unfavourable', 'dosha', 'none']))
    return 'bg-status-danger/15 text-status-danger';
  if (has(['favorable', 'favourable', 'supportive', 'strong', 'auspicious', 'excellent', 'good', 'positive', 'full']))
    return 'bg-status-success/15 text-status-success';
  return 'bg-status-warning/15 text-status-warning';
}
