/**
 * The twelve sign symbols, drawn as strokes so they look the same on every
 * device (symbol fonts differ, and some phones swap in emoji).
 */
const PATHS: Record<string, string> = {
  aries: 'M12 21V9.5M12 9.5C12 4 5 2 4 6.5 3.5 9 6 10 7 8.3M12 9.5C12 4 19 2 20 6.5 20.5 9 18 10 17 8.3',
  taurus: 'M4 3C5 8 8 9.5 12 9.5S19 8 20 3M17.5 15A5.5 5.5 0 1 1 6.5 15 5.5 5.5 0 0 1 17.5 15',
  gemini: 'M5 3.5C9 5.5 15 5.5 19 3.5M5 20.5C9 18.5 15 18.5 19 20.5M9 5V19M15 5V19',
  cancer:
    'M10.2 9.5A2.7 2.7 0 1 1 4.8 9.5 2.7 2.7 0 0 1 10.2 9.5M19.2 14.5A2.7 2.7 0 1 1 13.8 14.5 2.7 2.7 0 0 1 19.2 14.5M4.8 9C6 4.5 14 3.5 20 7.5M19.2 15C18 19.5 10 20.5 4 16.5',
  leo: 'M10 14A3 3 0 1 1 4 14 3 3 0 0 1 10 14M9.5 12.5C8 9 7 7 9 4.8 11.5 2.2 16 3.8 16 8 16 12 13 14.5 13 18 13 21 17 21.5 19 18.5',
  virgo:
    'M3.5 5C5 5 5.5 6 5.5 7.5V18M5.5 8C6 5 9.5 4.5 9.5 8V18M9.5 8C10 5 13.5 4.5 13.5 8V17C13.5 19.5 15 21 17.5 21.5M13.5 10C16 6.5 19.5 8.5 19 12 18.5 16 15 19 11.5 21',
  libra: 'M4 20H20M4 15.5H9.5C5.5 12 7.5 5.5 12 5.5S18.5 12 14.5 15.5H20',
  scorpio:
    'M3 5C4.5 5 5 6 5 7.5V18M5 8C5.5 5 9 4.5 9 8V18M9 8C9.5 5 13 4.5 13 8V17C13 20 16 20.5 20 18.5M17.5 16L20.5 18.3 18.5 21.3',
  sagittarius: 'M4 20L20 4M12 4H20V12M6.5 11.5L12.5 17.5',
  capricorn: 'M4 5C6.5 5 7.5 7 7.5 10V17M7.5 10C8 6 13 4 13 10V16C13 19 11.5 21 9 21.5M13 16C13 13 19.5 12 19.5 16S13 19.5 13 16',
  aquarius: 'M3 10L6.5 6.5 10 10 13.5 6.5 17 10 20.5 6.5M3 17L6.5 13.5 10 17 13.5 13.5 17 17 20.5 13.5',
  pisces: 'M6 3C10 8 10 16 6 21M18 3C14 8 14 16 18 21M4 12H20',
};

export const rashiPath = (sign: string) => PATHS[sign] ?? '';

export function RashiGlyph({ sign, className = 'w-6 h-6' }: { sign: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={rashiPath(sign)} />
    </svg>
  );
}
