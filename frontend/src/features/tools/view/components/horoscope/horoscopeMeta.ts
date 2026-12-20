import { HoroscopeAreaKey, HoroscopePeriod, HoroscopeTone } from '../../../../../types/vedicTypes';

export const PERIODS: { key: HoroscopePeriod; label: string }[] = [
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'today', label: 'Today' },
  { key: 'tomorrow', label: 'Tomorrow' },
  { key: 'week', label: 'This week' },
  { key: 'month', label: 'This month' },
  { key: 'year', label: 'This year' },
];

export const AREA_META: Record<HoroscopeAreaKey, { label: string; icon: string }> = {
  health: { label: 'Health', icon: 'spa' },
  finance: { label: 'Finance', icon: 'savings' },
  love: { label: 'Love', icon: 'favorite' },
  career: { label: 'Career', icon: 'work' },
};

/** Tone label, icon and meter colour. Text always accompanies the colour. */
export const TONE_META: Record<HoroscopeTone, { label: string; icon: string; fill: string; chip: string }> = {
  supportive: {
    label: 'Favourable',
    icon: 'trending_up',
    fill: 'bg-primary',
    chip: 'bg-primary-fixed/60 text-on-primary-fixed-variant',
  },
  mixed: {
    label: 'Mixed',
    icon: 'trending_flat',
    fill: 'bg-status-warning',
    chip: 'bg-surface-container-high text-on-surface',
  },
  cautious: {
    label: 'Take care',
    icon: 'trending_down',
    fill: 'bg-status-danger',
    chip: 'bg-error-container/70 text-on-error-container',
  },
};

export function toneOf(t: string): HoroscopeTone {
  return t === 'supportive' || t === 'cautious' ? t : 'mixed';
}

const at = (iso: string) => new Date(`${iso}T12:00:00`);

export function shortDay(iso: string) {
  return new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }).format(at(iso));
}

/** Axis label for one sampled date of a period. */
export function tickLabel(iso: string, period: HoroscopePeriod) {
  if (period === 'week') return new Intl.DateTimeFormat('en-IN', { weekday: 'short' }).format(at(iso));
  if (period === 'year') return new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(at(iso));
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(at(iso));
}

/** Where a best/toughest date sits, in words that fit the period. */
export function whenLabel(iso: string, period: HoroscopePeriod) {
  if (period === 'year') return new Intl.DateTimeFormat('en-IN', { month: 'long' }).format(at(iso));
  if (period === 'month') return `week of ${new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(at(iso))}`;
  return shortDay(iso);
}

export function rangeLabel(period: HoroscopePeriod, start: string, end: string) {
  const s = at(start);
  const e = at(end);
  if (period === 'week') {
    const sameMonth = s.getMonth() === e.getMonth();
    const left = new Intl.DateTimeFormat('en-IN', sameMonth ? { day: 'numeric' } : { day: 'numeric', month: 'short' }).format(s);
    return `${left} – ${new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(e)}`;
  }
  if (period === 'month') return new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(s);
  if (period === 'year') return String(s.getFullYear());
  return new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }).format(s);
}
