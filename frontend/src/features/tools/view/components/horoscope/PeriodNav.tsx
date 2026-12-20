import { useEffect, useRef } from 'react';

import { HoroscopePeriod } from '../../../../../types/vedicTypes';
import { MaterialIcon } from '../../../../../components/ui/MaterialIcon';
import { PERIODS } from './horoscopeMeta';

interface PeriodNavProps {
  sign: string;
  value: HoroscopePeriod;
  onChange: (p: HoroscopePeriod) => void;
}

/** A list of time ranges on wide screens, a row of tabs on small ones. */
export function PeriodNav({ sign, value, onChange }: PeriodNavProps) {
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!list || !el || list.scrollWidth <= list.clientWidth) return;
    const offset = el.getBoundingClientRect().left - list.getBoundingClientRect().left + list.scrollLeft;
    list.scrollTo({ left: offset - (list.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
  }, [value]);

  return (
    <nav aria-label={`${sign} horoscope period`}>
      <ul ref={listRef} className="no-scrollbar flex lg:flex-col gap-1.5 lg:gap-0 overflow-x-auto -mx-gutter-mobile px-gutter-mobile md:mx-0 md:px-0 lg:divide-y lg:divide-border-sand">
        {PERIODS.map((p) => {
          const active = p.key === value;
          return (
            <li key={p.key} className="shrink-0">
              <button
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => onChange(p.key)}
                className={`w-full flex items-center justify-between gap-4 min-h-[44px] px-4 lg:px-1 lg:py-3.5 rounded-full lg:rounded-none font-body-md text-body-md lg:text-body-lg whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-secondary text-on-secondary lg:bg-transparent lg:text-primary lg:font-semibold'
                    : 'bg-surface-container-low text-on-surface-variant lg:bg-transparent hover:text-primary'
                }`}
              >
                <span>{p.label}</span>
                <MaterialIcon name="arrow_forward" className="hidden lg:inline text-[18px] text-gold-hairline" />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
