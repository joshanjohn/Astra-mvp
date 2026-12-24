import React, { useState } from 'react';

import { PageShell } from '../../../../components/layout/PageShell';
import { ApiNotice, CachedBadge } from '../../../../components/vedic/ApiNotice';
import { addDays, clockTime, humanize, isoDate, toneClasses } from '../../../../components/vedic/format';
import { PlaceSearchField, PlaceValue } from '../../../../components/vedic/PlaceSearchField';
import { useApiAction } from '../../../../components/vedic/useApiResource';
import { searchMuhuratApi } from '../../../../services/vedicApiService';
import { MuhuratPurpose } from '../../../../types/vedicTypes';
import { usePageMetadata } from '../../../../utils/seoHelper';
import { routeMeta } from '../../../../seo/routes';
import {
  BirthPersonFields,
  BirthPersonValue,
  cardClass,
  emptyPerson,
  missingBirthDetails,
  inputClass,
  labelClass,
  SubmitButton,
  toMatchPerson,
  ToolHeader,
} from '../components/ToolsShared';
import { Reveal } from '../../../../components/motion/Reveal';

const PURPOSES: Array<{ id: MuhuratPurpose; label: string }> = [
  { id: 'general_work', label: 'New work or important task' },
  { id: 'vehicle_purchase', label: 'Vehicle purchase' },
  { id: 'property_purchase', label: 'Property purchase' },
  { id: 'griha_pravesh', label: 'Griha Pravesh (house warming)' },
  { id: 'namkaran', label: 'Namkaran (naming ceremony)' },
  { id: 'mundan', label: 'Mundan (first haircut)' },
];

export function MuhuratPage() {
  usePageMetadata(routeMeta('/muhurat'));
  const today = isoDate();
  const [purpose, setPurpose] = useState<MuhuratPurpose>('general_work');
  const [start, setStart] = useState(today);
  const [end, setEnd] = useState(addDays(today, 30));
  const [place, setPlace] = useState<PlaceValue | null>(null);
  const [personal, setPersonal] = useState(false);
  const [subject, setSubject] = useState<BirthPersonValue>(emptyPerson());
  const [formError, setFormError] = useState<string | null>(null);
  const [attempted, setAttempted] = useState(false);
  const search = useApiAction(searchMuhuratApi);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    const days = (new Date(end).getTime() - new Date(start).getTime()) / 86400000;
    if (Number.isNaN(days) || days < 0 || days > 30) {
      setFormError('Choose an end date on or after the start date, at most 31 days in all.');
      return;
    }
    if (!place) {
      setFormError('Enter the place of the event and pick it from the list.');
      return;
    }
    const subjectError = personal ? missingBirthDetails(subject, 'Your birth details') : null;
    if (subjectError) {
      setFormError(subjectError);
      return;
    }
    setFormError(null);
    search.run({
      purpose,
      startDate: start,
      endDate: end,
      latitude: place.latitude,
      longitude: place.longitude,
      timezoneOverride: place.timezone,
      limit: 10,
      subject: personal && subject.place ? toMatchPerson({ ...subject, place: subject.place }) : undefined,
    });
  };

  const result = search.data?.data;
  const windows = result?.best_windows ?? result?.windows ?? [];

  return (
    <PageShell mobileHeaderTitle="Muhurat">
      <div className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin py-space-md md:py-space-xl space-y-space-lg">
        <ToolHeader scene="muhurat" title="Muhurat Finder" intro="Ranked auspicious windows over up to a month, checked for tithi, nakshatra, weekday, lunar month and inauspicious periods. Add your birth details to weigh them against your own chart." />

        <form onSubmit={submit} className={`${cardClass} space-y-space-lg`}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-4 flex flex-col gap-1.5">
              <label htmlFor="muhurat-purpose" className={labelClass}>Purpose</label>
              <select id="muhurat-purpose" value={purpose} onChange={(e) => setPurpose(e.target.value as MuhuratPurpose)} className={inputClass}>
                {PURPOSES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </div>
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label htmlFor="muhurat-start" className={labelClass}>From</label>
              <input id="muhurat-start" type="date" required value={start} onChange={(e) => setStart(e.target.value)} className={inputClass} />
            </div>
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label htmlFor="muhurat-end" className={labelClass}>To</label>
              <input id="muhurat-end" type="date" required value={end} onChange={(e) => setEnd(e.target.value)} className={inputClass} />
            </div>
            <div className="md:col-span-4">
              <PlaceSearchField id="muhurat-place" label="Place of the event" value={place} onChange={setPlace} invalid={attempted && !place} />
            </div>
          </div>

          <label className="flex w-fit items-center gap-2 min-h-[44px] font-label-lg text-label-lg text-on-surface">
            <input type="checkbox" checked={personal} onChange={(e) => setPersonal(e.target.checked)} className="w-5 h-5 accent-primary" />
            Personalise with my birth details
          </label>
          {personal && (
            <div className="max-w-xl">
              <BirthPersonFields idPrefix="muhurat-subject" legend="Your birth details" value={subject} onChange={setSubject} showErrors={attempted} />
            </div>
          )}

          {formError && <p role="alert" className="text-error font-label-md text-label-md">{formError}</p>}
          <SubmitButton busy={search.loading}>Find muhurat</SubmitButton>
        </form>

        <ApiNotice error={search.error} />

        {result && (
          <div className="space-y-space-lg">
            {result.best_moment && (
              <div className={`${cardClass} border-gold-hairline/60`}>
                <p className="font-label-sm text-label-sm text-text-muted">Best single moment for you</p>
                <p className="font-headline-md text-title-lg md:text-headline-md text-on-surface">
                  {result.best_moment.datetime.slice(0, 10)} at {result.best_moment.time.slice(0, 5)}
                </p>
                <span className={`px-2 py-0.5 rounded text-label-sm font-semibold ${toneClasses(result.best_moment.quality)}`}>
                  {humanize(result.best_moment.quality)} · score {result.best_moment.score}
                </span>
              </div>
            )}
            <div className={`${cardClass} space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Reveal as="h2" variant="wipe" className="font-title-lg text-title-lg text-on-surface">Best windows</Reveal>
                <CachedBadge cached={search.data!.cached} />
              </div>
              {windows.length === 0 && (
                <p className="font-body-sm text-body-sm text-text-muted">No suitable windows in this range. Try a wider or later range.</p>
              )}
              <ol className="divide-y divide-surface-container">
                {windows.map((w, i) => (
                  <li key={`${w.start}-${i}`} className="py-3 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-label-lg text-label-lg font-semibold text-on-surface">
                        {w.date} · {clockTime(w.start_time)} – {clockTime(w.end_time)}
                      </p>
                      <span className={`px-2 py-0.5 rounded text-label-sm font-semibold ${toneClasses(w.quality)}`}>
                        {humanize(w.quality)} · {w.score}
                        {w.personal_score != null ? ` (personal ${w.personal_score})` : ''}
                      </span>
                    </div>
                    {w.reasons?.length ? <p className="font-body-sm text-body-sm text-text-muted">{w.reasons.join(' · ')}</p> : null}
                    {w.warnings?.length ? <p className="font-body-sm text-body-sm text-status-warning">{w.warnings.join(' ')}</p> : null}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
