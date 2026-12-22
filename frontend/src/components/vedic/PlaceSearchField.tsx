import { useEffect, useRef, useState } from 'react';

import { searchLocationsApi } from '../../services/kundaliApiService';
import { LocationSuggestion } from '../../types/kundaliTypes';
import { MaterialIcon } from '../ui/MaterialIcon';

export interface PlaceValue {
  label: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export const DEFAULT_PLACE: PlaceValue = {
  label: 'Hyderabad, Telangana, India',
  latitude: 17.385,
  longitude: 78.4867,
  timezone: 'Asia/Kolkata',
};

interface PlaceSearchFieldProps {
  id: string;
  label: string;
  /** null until the user picks a place from the suggestions. */
  value: PlaceValue | null;
  onChange: (place: PlaceValue | null) => void;
  invalid?: boolean;
}

/** City search backed by the Astra API's OpenStreetMap lookup. */
export function PlaceSearchField({ id, label, value, onChange, invalid }: PlaceSearchFieldProps) {
  const [query, setQuery] = useState(value?.label ?? '');
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => setQuery(value?.label ?? ''), [value?.label]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const search = (text: string) => {
    setQuery(text);
    setOpen(true);
    // Typing again means the earlier pick no longer matches the text.
    if (value && text !== value.label) onChange(null);
    window.clearTimeout(timer.current);
    if (text.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    timer.current = window.setTimeout(async () => {
      try {
        setSuggestions(await searchLocationsApi(text));
      } catch {
        setSuggestions([]);
      }
    }, 300);
  };

  return (
    <div className="flex flex-col gap-1.5 relative">
      <label htmlFor={id} className="font-label-md text-label-md text-secondary">
        {label}
      </label>
      <div className="relative flex items-center">
        <MaterialIcon
          name="travel_explore"
          className="text-primary text-[20px] absolute left-3 pointer-events-none"
        />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open && suggestions.length > 0}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-invalid={invalid || undefined}
          value={query}
          onChange={(e) => search(e.target.value)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          placeholder="Search city, state, or country..."
          className="w-full h-12 pl-10 pr-3.5 rounded-lg bg-surface-container-lowest border border-border-sand font-body-md text-body-md text-on-surface"
        />
      </div>
      <p className="font-label-sm text-label-sm text-text-muted">
        {value
          ? `${value.latitude.toFixed(4)}°, ${value.longitude.toFixed(4)}°${value.timezone ? ` • ${value.timezone}` : ''}`
          : 'Type a city, then pick it from the list.'}
      </p>
      {open && suggestions.length > 0 && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={`${label} suggestions`}
          className="absolute z-30 top-[76px] inset-x-0 bg-surface-card border border-border-sand rounded-lg shadow-xl max-h-60 overflow-y-auto divide-y divide-surface-container"
        >
          {suggestions.map((loc) => (
            <li key={loc.id} role="option" aria-selected={false}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onChange({
                    label: loc.displayName,
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                    timezone: loc.timezone,
                  });
                  setOpen(false);
                }}
                className="w-full text-left px-3.5 py-2.5 hover:bg-surface-container-low"
              >
                <p className="font-label-lg text-label-lg text-on-surface">{loc.displayName}</p>
                <p className="font-label-sm text-label-sm text-text-muted">
                  {loc.latitude.toFixed(4)}°, {loc.longitude.toFixed(4)}° • {loc.timezone}
                </p>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
