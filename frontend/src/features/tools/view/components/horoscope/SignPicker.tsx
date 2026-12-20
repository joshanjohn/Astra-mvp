import { useEffect, useRef } from 'react';

import { ZODIAC } from '../../../../../components/sacred/ZodiacWheel';

const TEXT = '\uFE0E';

interface SignPickerProps {
  value: string;
  onChange: (sign: string) => void;
}

/** Twelve signs in a row; scrolls sideways on small screens and keeps the chosen sign in view. */
export function SignPicker({ value, onChange }: SignPickerProps) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>('[aria-checked="true"]');
    el?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [value]);

  const move = (step: number) => {
    const i = ZODIAC.findIndex((z) => z.key === value);
    const next = ZODIAC[(i + step + ZODIAC.length) % ZODIAC.length];
    onChange(next.key);
    requestAnimationFrame(() =>
      listRef.current?.querySelector<HTMLElement>(`[data-sign="${next.key}"]`)?.focus(),
    );
  };

  return (
    <div
      ref={listRef}
      role="radiogroup"
      aria-label="Your Moon sign"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          move(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          move(-1);
        }
      }}
      className="no-scrollbar flex gap-1.5 overflow-x-auto snap-x snap-mandatory -mx-gutter-mobile px-gutter-mobile md:mx-0 md:px-0 lg:grid lg:grid-cols-12 lg:overflow-visible pb-1"
    >
      {ZODIAC.map((z) => {
        const active = z.key === value;
        return (
          <button
            key={z.key}
            type="button"
            role="radio"
            aria-checked={active}
            data-sign={z.key}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(z.key)}
            className={`snap-center shrink-0 w-[76px] lg:w-auto min-h-[72px] flex flex-col items-center justify-center gap-0.5 rounded-lg border transition-colors ${
              active
                ? 'border-primary bg-primary text-on-primary'
                : 'border-border-sand bg-surface-card text-on-surface hover:border-primary'
            }`}
          >
            <span
              aria-hidden="true"
              className={`text-[22px] leading-none ${active ? 'text-on-primary' : 'text-primary'}`}
              style={{ fontFamily: "'Apple Symbols', 'Segoe UI Symbol', 'Noto Sans Symbols 2', serif" }}
            >
              {z.glyph + TEXT}
            </span>
            <span className="font-label-md text-label-md">{z.name}</span>
          </button>
        );
      })}
    </div>
  );
}
