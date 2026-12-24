import React, { useEffect, useState } from 'react';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import {
  previewTimezoneApi,
  searchLocationsApi,
} from '../../../../services/kundaliApiService';
import {
  AyanamsaChoice,
  BirthInputPayload,
  ChartStyleChoice,
  HouseSystemChoice,
  LocationSuggestion,
  NodeTypeChoice,
  TimezonePreviewResponse,
} from '../../../../types/kundaliTypes';
import { Reveal } from '../../../../components/motion/Reveal';

interface BirthDetailsFormProps {
  initialValues?: BirthInputPayload | null;
  editingId?: string | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmit: (payload: BirthInputPayload) => void;
  onCancelEdit?: () => void;
}

// Birth details always start blank: the user types their own. Only the
// calculation settings (dropdowns that need a value) carry standard defaults.
const DEFAULT_FORM_VALUES: BirthInputPayload = {
  userId: 'astra-member',
  fullName: '',
  gender: '',
  birthDate: '',
  birthTime: '',
  country: '',
  state: '',
  city: '',
  latitude: undefined,
  longitude: undefined,
  timezoneOverride: '',
  ayanamsa: 'lahiri',
  chartStyle: 'north',
  houseSystem: 'wholeSign',
  nodeType: 'mean',
  language: 'en-IN',
};

export function BirthDetailsForm({
  initialValues,
  editingId,
  isSubmitting,
  errorMessage,
  onSubmit,
  onCancelEdit,
}: BirthDetailsFormProps) {
  const [form, setForm] = useState<BirthInputPayload>(initialValues ?? DEFAULT_FORM_VALUES);
  const [locationQuery, setLocationQuery] = useState<string>(
    initialValues ? `${initialValues.city}, ${initialValues.country}` : '',
  );
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [tzPreview, setTzPreview] = useState<TimezonePreviewResponse | null>(null);
  const [tzError, setTzError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialValues) {
      setForm(initialValues);
      setLocationQuery(`${initialValues.city}, ${initialValues.country}`);
    }
  }, [initialValues]);

  // Live historical timezone & UTC conversion preview whenever date/time/coordinates/override change
  useEffect(() => {
    if (!form.birthDate || !form.birthTime) return;
    if (form.latitude == null || form.longitude == null) {
      setTzPreview(null);
      setTzError(null);
      return;
    }
    const latitude = form.latitude;
    const longitude = form.longitude;

    const timer = window.setTimeout(async () => {
      try {
        const res = await previewTimezoneApi({
          birthDate: form.birthDate,
          birthTime: form.birthTime,
          latitude,
          longitude,
          timezoneOverride: form.timezoneOverride || undefined,
        });
        setTzPreview(res);
        setTzError(null);
      } catch (err) {
        setTzPreview(null);
        setTzError(err instanceof Error ? err.message : 'Unable to resolve timezone');
      }
    }, 250);

    return () => window.clearTimeout(timer);
  }, [form.birthDate, form.birthTime, form.latitude, form.longitude, form.timezoneOverride]);

  const handleLocationInput = async (value: string) => {
    setLocationQuery(value);
    setShowSuggestions(true);
    try {
      const items = await searchLocationsApi(value);
      setSuggestions(items);
    } catch {
      setSuggestions([]);
    }
  };

  const handleSelectSuggestion = (loc: LocationSuggestion) => {
    setLocationQuery(loc.displayName);
    setShowSuggestions(false);
    setForm((prev) => ({
      ...prev,
      city: loc.city,
      state: loc.state,
      country: loc.country,
      latitude: loc.latitude,
      longitude: loc.longitude,
      timezoneOverride: loc.timezone,
    }));
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);

    if (
      !form.fullName.trim() ||
      !form.birthDate ||
      !form.birthTime ||
      !form.city.trim() ||
      !form.country.trim() ||
      (form.latitude == null) !== (form.longitude == null) ||
      tzError
    ) {
      const firstInvalid = e.currentTarget.querySelector<HTMLElement>(
        '[aria-invalid="true"], :invalid',
      );
      firstInvalid?.focus();
      return;
    }

    onSubmit({
      ...form,
      fullName: form.fullName.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      country: form.country.trim(),
      timezoneOverride: form.timezoneOverride?.trim() || undefined,
    });
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      noValidate
      className="bg-surface-card rounded-xl p-space-lg md:p-space-xl shadow-sm border border-border-sand/60 space-y-space-lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-space-sm border-b border-surface-container">
        <div>
          <Reveal as="h2" variant="wipe" className="font-headline-md text-headline-md text-on-surface">
            {editingId ? 'Edit Birth Details & Recalculate Kundali' : 'Enter Birth Coordinates'}
          </Reveal>
        </div>

        {editingId && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-container-high"
          >
            Cancel Edit
          </button>
        )}
      </div>

      {/* Section 1: Personal & Birth Timestamp */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex flex-col gap-1.5 lg:col-span-2">
          <label htmlFor="kundali-fullname" className="font-label-md text-label-md text-secondary">
            Full Name <span aria-hidden="true" className="text-primary">*</span>
          </label>
          <input
            id="kundali-fullname"
            type="text"
            required
            autoComplete="name"
            value={form.fullName}
            aria-invalid={submitted && !form.fullName.trim()}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            placeholder="Your full name"
            className="input-field h-12 px-3.5 rounded-lg bg-surface-container-lowest border border-border-sand font-body-md text-body-md text-on-surface"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="kundali-gender" className="font-label-md text-label-md text-secondary">
            Gender (Optional)
          </label>
          <select
            id="kundali-gender"
            value={form.gender ?? ''}
            onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
            className="h-12 px-3 rounded-lg bg-surface-container-lowest border border-border-sand font-body-md text-body-md text-on-surface"
          >
            <option value="">Prefer not to say</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Non-binary">Non-binary</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="kundali-language" className="font-label-md text-label-md text-secondary">
            Report Language
          </label>
          <select
            id="kundali-language"
            value={form.language}
            onChange={(e) => setForm((p) => ({ ...p, language: e.target.value }))}
            className="h-12 px-3 rounded-lg bg-surface-container-lowest border border-border-sand font-body-md text-body-md text-on-surface"
          >
            <option value="en-IN">English (en-IN)</option>
            <option value="te-IN">తెలుగు (Telugu)</option>
            <option value="hi-IN">हिन्दी (Hindi)</option>
            <option value="sa-IN">संस्कृतम् (Sanskrit Terms)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="kundali-dob" className="font-label-md text-label-md text-secondary">
            Date of Birth <span aria-hidden="true" className="text-primary">*</span>
          </label>
          <input
            id="kundali-dob"
            type="date"
            required
            value={form.birthDate}
            aria-invalid={submitted && !form.birthDate}
            onChange={(e) => setForm((p) => ({ ...p, birthDate: e.target.value }))}
            className="input-field h-12 px-3 rounded-lg bg-surface-container-lowest border border-border-sand font-body-md text-body-md text-on-surface"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="kundali-tob" className="font-label-md text-label-md text-secondary">
            Local Time of Birth (24h) <span aria-hidden="true" className="text-primary">*</span>
          </label>
          <input
            id="kundali-tob"
            type="time"
            step="1"
            required
            value={form.birthTime}
            aria-invalid={submitted && !form.birthTime}
            onChange={(e) => setForm((p) => ({ ...p, birthTime: e.target.value }))}
            className="input-field h-12 px-3 rounded-lg bg-surface-container-lowest border border-border-sand font-body-md text-body-md text-on-surface"
          />
        </div>

        {/* Autocomplete Birthplace Search */}
        <div className="flex flex-col gap-1.5 lg:col-span-2 relative">
          <label htmlFor="kundali-place-search" className="font-label-md text-label-md text-secondary">
            Birthplace Search (Autocomplete) <span aria-hidden="true" className="text-primary">*</span>
          </label>
          <div className="relative flex items-center">
            <MaterialIcon
              name="travel_explore"
              className="text-primary text-[20px] absolute left-3 pointer-events-none"
            />
            <input
              id="kundali-place-search"
              type="text"
              value={locationQuery}
              onFocus={() => handleLocationInput(locationQuery)}
              onChange={(e) => handleLocationInput(e.target.value)}
              placeholder="Search city, state, or country..."
              className="w-full h-12 pl-10 pr-3.5 rounded-lg bg-surface-container-lowest border border-border-sand font-body-md text-body-md text-on-surface"
            />
          </div>

          {showSuggestions && suggestions.length > 0 && (
            <ul
              role="listbox"
              aria-label="Matching birth locations"
              className="absolute z-30 top-[76px] inset-x-0 bg-surface-card border border-border-sand rounded-lg shadow-xl max-h-60 overflow-y-auto divide-y divide-surface-container"
            >
              {suggestions.map((loc) => (
                <li key={loc.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectSuggestion(loc)}
                    className="w-full text-left px-3.5 py-2.5 hover:bg-surface-container-low flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-label-lg text-label-lg text-on-surface">{loc.displayName}</p>
                      <p className="font-label-sm text-label-sm text-text-muted">
                        {loc.latitude.toFixed(4)}°, {loc.longitude.toFixed(4)}° • {loc.timezone}
                      </p>
                    </div>
                    <MaterialIcon name="south_east" className="text-[16px] text-primary" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Section 2: Location Details & Coordinate/Timezone Manual Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 pt-1">
        <div className="flex flex-col gap-1">
          <label htmlFor="kundali-city" className="font-label-sm text-label-sm text-text-muted">
            City *
          </label>
          <input
            id="kundali-city"
            type="text"
            required
            value={form.city}
            aria-invalid={submitted && !form.city.trim()}
            onChange={(e) => setForm((p) => ({ ...p, city: e.target.value, latitude: undefined, longitude: undefined, timezoneOverride: '' }))}
            className="h-11 px-3 rounded-lg bg-surface-container-low border border-border-sand text-body-sm"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="kundali-state" className="font-label-sm text-label-sm text-text-muted">
            State / Region
          </label>
          <input
            id="kundali-state"
            type="text"
            value={form.state}
            onChange={(e) => setForm((p) => ({ ...p, state: e.target.value, latitude: undefined, longitude: undefined, timezoneOverride: '' }))}
            className="h-11 px-3 rounded-lg bg-surface-container-low border border-border-sand text-body-sm"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="kundali-country" className="font-label-sm text-label-sm text-text-muted">
            Country *
          </label>
          <input
            id="kundali-country"
            type="text"
            required
            value={form.country}
            aria-invalid={submitted && !form.country.trim()}
            onChange={(e) => setForm((p) => ({ ...p, country: e.target.value, latitude: undefined, longitude: undefined, timezoneOverride: '' }))}
            className="h-11 px-3 rounded-lg bg-surface-container-low border border-border-sand text-body-sm"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="kundali-lat" className="font-label-sm text-label-sm text-text-muted">
            Latitude (optional)
          </label>
          <input
            id="kundali-lat"
            type="number"
            step="0.0001"
            min={-90}
            max={90}
            placeholder="Found from city"
            value={form.latitude ?? ''}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                latitude: Number.isFinite(parseFloat(e.target.value)) ? parseFloat(e.target.value) : undefined,
                timezoneOverride: '',
              }))
            }
            className="h-11 px-3 rounded-lg bg-surface-container-low border border-border-sand text-body-sm font-mono"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="kundali-lon" className="font-label-sm text-label-sm text-text-muted">
            Longitude (optional)
          </label>
          <input
            id="kundali-lon"
            type="number"
            step="0.0001"
            min={-180}
            max={180}
            placeholder="Found from city"
            value={form.longitude ?? ''}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                longitude: Number.isFinite(parseFloat(e.target.value)) ? parseFloat(e.target.value) : undefined,
                timezoneOverride: '',
              }))
            }
            className="h-11 px-3 rounded-lg bg-surface-container-low border border-border-sand text-body-sm font-mono"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="kundali-tz" className="font-label-sm text-label-sm text-text-muted">
            Time Zone (Auto / Override)
          </label>
          <input
            id="kundali-tz"
            type="text"
            value={form.timezoneOverride ?? ''}
            onChange={(e) => setForm((p) => ({ ...p, timezoneOverride: e.target.value }))}
            placeholder="Auto-detect"
            className="h-11 px-3 rounded-lg bg-surface-container-low border border-border-sand text-body-sm font-mono"
          />
        </div>
      </div>

      {/* Live Historical UTC Transparency Strip */}
      {tzPreview && (
        <div className="rounded-lg bg-surface-container-low p-3.5 border border-border-sand/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-body-sm">
            <MaterialIcon name="public" className="text-[18px] text-status-success" />
            <span>
              <strong>Resolved Zone:</strong> {tzPreview.timezoneName} ({tzPreview.utcOffsetLabel})
              {' • '}
              <strong>DST on Birth Date:</strong>{' '}
              {tzPreview.isDstActive
                ? `Active (${tzPreview.dstOffsetMinutes} min)`
                : 'Inactive (Standard Time)'}
            </span>
          </div>
          <div className="font-mono text-label-md bg-surface-card px-3 py-1 rounded border border-border-sand">
            UTC: {tzPreview.utcIso}
          </div>
        </div>
      )}

      {(form.latitude == null || form.longitude == null) && (
        <p className="flex items-center gap-1.5 text-text-muted font-label-md text-label-md">
          <MaterialIcon name="info" className="text-[18px]" />
          <span>
            {form.latitude == null && form.longitude == null
              ? `Latitude and longitude will be looked up from ${[form.city, form.country].filter(Boolean).join(', ') || 'the city'} when you generate.`
              : 'Enter both latitude and longitude, or clear both to look them up from the city.'}
          </span>
        </p>
      )}

      {tzError && (
        <p role="alert" className="flex items-center gap-1.5 text-error font-label-md text-label-md bg-error-container/40 p-3 rounded-lg">
          <MaterialIcon name="error" className="text-[18px]" />
          <span>{tzError}</span>
        </p>
      )}

      {/* Section 3: Astronomical Settings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
        <div className="flex flex-col gap-1">
          <label htmlFor="kundali-ayanamsa" className="font-label-sm text-label-sm text-secondary">
            Ayanamsa
          </label>
          <select
            id="kundali-ayanamsa"
            value={form.ayanamsa}
            onChange={(e) =>
              setForm((p) => ({ ...p, ayanamsa: e.target.value as AyanamsaChoice }))
            }
            className="h-11 px-3 rounded-lg bg-surface-container-lowest border border-border-sand text-body-sm"
          >
            <option value="lahiri">Lahiri (Chitrapaksha) — Default</option>
            <option value="kp">Krishnamurti (KP)</option>
            <option value="raman">B.V. Raman</option>
            <option value="faganBradley">Fagan-Bradley</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="kundali-chart-style" className="font-label-sm text-label-sm text-secondary">
            Chart Style
          </label>
          <select
            id="kundali-chart-style"
            value={form.chartStyle}
            onChange={(e) =>
              setForm((p) => ({ ...p, chartStyle: e.target.value as ChartStyleChoice }))
            }
            className="h-11 px-3 rounded-lg bg-surface-container-lowest border border-border-sand text-body-sm"
          >
            <option value="north">North Indian (Diamond)</option>
            <option value="south">South Indian (Square)</option>
            <option value="east">East Indian (Bengali)</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="kundali-house-sys" className="font-label-sm text-label-sm text-secondary">
            House System
          </label>
          <select
            id="kundali-house-sys"
            value={form.houseSystem}
            onChange={(e) =>
              setForm((p) => ({ ...p, houseSystem: e.target.value as HouseSystemChoice }))
            }
            className="h-11 px-3 rounded-lg bg-surface-container-lowest border border-border-sand text-body-sm"
          >
            <option value="wholeSign">Whole Sign (Rashi) — Default</option>
            <option value="equal">Equal House (30° from Lagna)</option>
            <option value="sripati">Sripati Bhava</option>
            <option value="placidus">Porphyry / Placidus Cusps</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="kundali-nodes" className="font-label-sm text-label-sm text-secondary">
            Rahu / Ketu Nodes
          </label>
          <select
            id="kundali-nodes"
            value={form.nodeType}
            onChange={(e) =>
              setForm((p) => ({ ...p, nodeType: e.target.value as NodeTypeChoice }))
            }
            className="h-11 px-3 rounded-lg bg-surface-container-lowest border border-border-sand text-body-sm"
          >
            <option value="mean">Mean Nodes (Default)</option>
            <option value="true">True (Osculating) Nodes</option>
          </select>
        </div>
      </div>

      {errorMessage && (
        <div role="alert" className="p-3 rounded-lg bg-error-container/60 text-error font-label-md text-label-md flex items-center gap-2">
          <MaterialIcon name="error" className="text-[18px]" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <p className="font-body-sm text-body-sm text-text-muted">
          Computes D1–D60 divisional charts, 120-year Vimshottari Dasha, Yogas, Doshas, Shadbala,
          Ashtakavarga &amp; Gochar.
        </p>

        <button
          type="submit"
          disabled={isSubmitting || Boolean(tzError)}
          className="h-12 px-7 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg uppercase tracking-wider shadow-md flex items-center gap-2 transition-colors disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <MaterialIcon name="sync" className="animate-spin text-[20px]" />
              <span>Calculating Kundali...</span>
            </>
          ) : (
            <>
              <MaterialIcon name="auto_awesome" className="text-[18px]" />
              <span>{editingId ? 'Recalculate Kundali' : 'Generate Complete Kundali'}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
