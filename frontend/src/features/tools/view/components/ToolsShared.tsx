import { OmMandala } from '../../../../components/sacred/OmMandala';
import React from 'react';
import { NavLink } from 'react-router-dom';

import { VEDIC_TOOLS } from '../../../../components/layout/SiteHeader';
import { PlaceSearchField, PlaceValue } from '../../../../components/vedic/PlaceSearchField';
import { Reveal } from '../../../../components/motion/Reveal';
import { TextReveal } from '../../../../components/motion/TextReveal';

export const cardClass = 'bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60';
export const inputClass =
  'h-12 px-3 rounded-lg bg-surface-container-lowest border border-border-sand font-body-md text-body-md text-on-surface';
export const labelClass = 'font-label-md text-label-md text-secondary';

export function ToolHeader({ title, intro }: { title: string; intro: string }) {
  return (
    <div className="space-y-3">
      <nav aria-label="Vedic tools" className="no-scrollbar flex overflow-x-auto gap-1.5 -mx-1 px-1">
        {VEDIC_TOOLS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            className={({ isActive }) =>
              `flex-none px-3 py-1.5 rounded-full font-label-md text-label-md whitespace-nowrap ${
                isActive ? 'bg-secondary text-on-secondary font-semibold' : 'bg-surface-container-low text-text-muted hover:text-on-surface'
              }`
            }
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-space-md md:gap-space-lg pt-space-xs">
        <OmMandala className="w-16 h-16 md:w-24 md:h-24 shrink-0" />
        <div className="space-y-1">
          <TextReveal as="h1" className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-secondary">
            {title}
          </TextReveal>
          <Reveal as="p" delay={180} className="font-body-md text-body-md text-text-muted max-w-3xl">{intro}</Reveal>
        </div>
      </div>
    </div>
  );
}

export type ToolLanguage = 'en' | 'hi';

export function LanguageToggle({ value, onChange }: { value: ToolLanguage; onChange: (l: ToolLanguage) => void }) {
  return (
    <div role="group" aria-label="Result language" className="inline-flex rounded-lg bg-surface-container-low p-0.5">
      {(
        [
          ['en', 'English'],
          ['hi', 'हिन्दी'],
        ] as const
      ).map(([code, label]) => (
        <button
          key={code}
          type="button"
          aria-pressed={value === code}
          onClick={() => onChange(code)}
          className={`px-3 py-1.5 rounded text-label-md font-semibold ${
            value === code ? 'bg-secondary text-on-secondary' : 'text-text-muted'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export interface BirthPersonValue {
  name: string;
  birthDate: string;
  birthTime: string;
  place: PlaceValue | null;
}

export const emptyPerson = (): BirthPersonValue => ({
  name: '',
  birthDate: '',
  birthTime: '',
  place: null,
});

/** What is still missing before a person can be sent, or null when complete. */
export function missingBirthDetails(p: BirthPersonValue, who: string): string | null {
  const missing = [
    !p.birthDate && 'date of birth',
    !p.birthTime && 'time of birth',
    !p.place && 'birthplace (pick it from the list)',
  ].filter(Boolean);
  return missing.length ? `${who}: enter the ${missing.join(', ')}.` : null;
}

/** Call only after missingBirthDetails returned null. */
export function toMatchPerson(p: BirthPersonValue & { place: PlaceValue }) {
  return {
    name: p.name.trim(),
    birthDate: p.birthDate,
    birthTime: p.birthTime.slice(0, 5),
    latitude: p.place.latitude,
    longitude: p.place.longitude,
    timezoneOverride: p.place.timezone,
  };
}

export function BirthPersonFields({
  idPrefix,
  legend,
  value,
  onChange,
  showErrors = false,
}: {
  idPrefix: string;
  legend: string;
  value: BirthPersonValue;
  onChange: (v: BirthPersonValue) => void;
  showErrors?: boolean;
}) {
  const set = (patch: Partial<BirthPersonValue>) => onChange({ ...value, ...patch });
  return (
    <fieldset className="space-y-3">
      <legend className="font-title-md text-title-md text-on-surface pb-1">{legend}</legend>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${idPrefix}-name`} className={labelClass}>Name</label>
        <input id={`${idPrefix}-name`} type="text" value={value.name} maxLength={80}
          onChange={(e) => set({ name: e.target.value })} className={inputClass} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${idPrefix}-date`} className={labelClass}>Date of birth</label>
          <input id={`${idPrefix}-date`} type="date" required value={value.birthDate}
            aria-invalid={(showErrors && !value.birthDate) || undefined}
            onChange={(e) => set({ birthDate: e.target.value })} className={inputClass} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${idPrefix}-time`} className={labelClass}>Time of birth</label>
          <input id={`${idPrefix}-time`} type="time" required value={value.birthTime}
            aria-invalid={(showErrors && !value.birthTime) || undefined}
            onChange={(e) => set({ birthTime: e.target.value })} className={inputClass} />
        </div>
      </div>
      <PlaceSearchField id={`${idPrefix}-place`} label="Birthplace" value={value.place} onChange={(place) => set({ place })}
        invalid={showErrors && !value.place} />
    </fieldset>
  );
}

export function SubmitButton({ busy, children }: { busy: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="h-12 px-6 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg font-semibold uppercase tracking-wider hover:bg-primary-container disabled:opacity-60"
    >
      {busy ? 'Calculating…' : children}
    </button>
  );
}

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha',
  'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada',
  'Uttara Bhadrapada', 'Revati',
];
