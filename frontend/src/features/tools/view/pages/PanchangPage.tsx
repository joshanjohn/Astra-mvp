import React, { useState } from 'react';

import { PageShell } from '../../../../components/layout/PageShell';
import { ApiNotice, CachedBadge, LoadingBlock } from '../../../../components/vedic/ApiNotice';
import { clockTime, isoDate, toneClasses } from '../../../../components/vedic/format';
import { DEFAULT_PLACE, PlaceSearchField, PlaceValue } from '../../../../components/vedic/PlaceSearchField';
import { useApiResource } from '../../../../components/vedic/useApiResource';
import { askMuhuratQuestionApi, getPanchangApi, PlaceAndDate } from '../../../../services/vedicApiService';
import { PanchangElement, QaQuestion } from '../../../../types/vedicTypes';
import { usePageMetadata } from '../../../../utils/seoHelper';
import { routeMeta } from '../../../../seo/routes';
import { cardClass, inputClass, labelClass, LanguageToggle, ToolHeader, ToolLanguage } from '../components/ToolsShared';
import { Reveal } from '../../../../components/motion/Reveal';

const QUESTIONS: Array<{ id: QaQuestion; label: string }> = [
  { id: 'chaughadia', label: 'Chaughadia' },
  { id: 'hora', label: 'Hora' },
  { id: 'abhijit_muhurat_today', label: 'Abhijit Muhurat' },
  { id: 'rahu_kaal_today', label: 'Rahu Kaal' },
  { id: 'brahma_muhurat', label: 'Brahma Muhurat' },
  { id: 'do_ghati_muhurat', label: 'Do Ghati Muhurat' },
  { id: 'gowri_panchangam', label: 'Gowri Panchangam' },
  { id: 'panchak_today', label: 'Panchak' },
  { id: 'bhadra_today', label: 'Bhadra' },
];

function Element({ label, el }: { label: string; el?: PanchangElement }) {
  if (!el) return null;
  return (
    <div className="p-3 rounded-lg bg-surface-container-low">
      <p className="font-label-sm text-label-sm uppercase text-text-muted">{label}</p>
      <p className="font-title-md text-title-md text-on-surface font-semibold">
        {el.paksha ? `${el.paksha} ` : ''}
        {el.name}
        {el.pada ? ` (pada ${el.pada})` : ''}
      </p>
      {el.ends_at && <p className="font-label-sm text-label-sm text-primary">until {clockTime(el.ends_at)}</p>}
      {el.lord && <p className="font-label-sm text-label-sm text-text-muted">Lord: {el.lord}</p>}
    </div>
  );
}

function QuestionPanel({ question, place, lang }: { question: QaQuestion; place: PlaceAndDate; lang: ToolLanguage }) {
  const key = `${question}-${place.date}-${place.latitude}-${place.longitude}-${lang}`;
  const { data, error, loading } = useApiResource(key, () => askMuhuratQuestionApi(question, place, lang));
  if (loading && !data) return <LoadingBlock label="Working out the periods…" />;
  if (error) return <ApiNotice error={error} />;
  if (!data) return null;
  const qa = data.data;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-body-md text-body-md text-on-surface">{qa.answer}</p>
        <CachedBadge cached={data.cached} />
      </div>
      {qa.warnings?.length ? <p className="font-body-sm text-body-sm text-status-warning">{qa.warnings.join(' ')}</p> : null}
      {qa.periods?.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[480px]">
            <thead>
              <tr className="border-b border-border-sand bg-surface-container-low font-label-sm text-label-sm uppercase text-secondary">
                <th scope="col" className="py-2 px-2.5">Period</th>
                <th scope="col" className="py-2 px-2.5">Time</th>
                <th scope="col" className="py-2 px-2.5">Quality</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container font-body-sm text-body-sm">
              {qa.periods.map((p, i) => {
                const current = qa.current_period && qa.current_period.id === p.id;
                return (
                  <tr key={`${p.id ?? p.name}-${i}`} className={current ? 'bg-primary-fixed/40' : undefined}>
                    <th scope="row" className="py-2 px-2.5 font-semibold">
                      {p.name}
                      {p.section ? <span className="text-text-muted font-normal"> · {p.section}</span> : null}
                      {current ? <span className="ml-1 text-primary">(now)</span> : null}
                    </th>
                    <td className="py-2 px-2.5 font-mono whitespace-nowrap">
                      {clockTime(p.start_time)} – {clockTime(p.end_time)}
                    </td>
                    <td className="py-2 px-2.5">
                      {p.quality && <span className={`px-2 py-0.5 rounded text-label-sm font-semibold ${toneClasses(p.quality)}`}>{p.quality}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

export function PanchangPage() {
  usePageMetadata(routeMeta('/panchang'));
  const [date, setDate] = useState(isoDate());
  const [place, setPlace] = useState<PlaceValue>(DEFAULT_PLACE);
  const [lang, setLang] = useState<ToolLanguage>('en');
  const [question, setQuestion] = useState<QaQuestion>('chaughadia');
  const [submitted, setSubmitted] = useState<PlaceAndDate>({
    date: isoDate(),
    latitude: DEFAULT_PLACE.latitude,
    longitude: DEFAULT_PLACE.longitude,
    timezoneOverride: DEFAULT_PLACE.timezone,
  });
  const key = `${submitted.date}-${submitted.latitude}-${submitted.longitude}-${lang}`;
  const { data, error, loading } = useApiResource(key, () => getPanchangApi(submitted, lang));
  const p = data?.data;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted({ date, latitude: place.latitude, longitude: place.longitude, timezoneOverride: place.timezone });
  };

  return (
    <PageShell mobileHeaderTitle="Panchang">
      <div className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin py-space-md md:py-space-xl space-y-space-lg">
        <ToolHeader title="Panchang & Daily Muhurat" intro="The five limbs of the day — tithi, vara, nakshatra, yoga and karana — with sunrise, Rahu Kalam and the traditional daily timing systems for any place." />

        <form onSubmit={submit} className={`${cardClass} grid grid-cols-1 md:grid-cols-12 gap-4 items-end`}>
          <div className="md:col-span-3 flex flex-col gap-1.5">
            <label htmlFor="panchang-date" className={labelClass}>Date</label>
            <input id="panchang-date" type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
          </div>
          <div className="md:col-span-5">
            <PlaceSearchField id="panchang-place" label="Place" value={place} onChange={(p) => p && setPlace(p)} />
          </div>
          <div className="md:col-span-2"><LanguageToggle value={lang} onChange={setLang} /></div>
          <div className="md:col-span-2">
            <button type="submit" className="h-12 w-full px-4 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg font-semibold uppercase tracking-wider">
              Show
            </button>
          </div>
        </form>

        {loading && !p && <LoadingBlock label="Calculating the Panchang…" />}
        <ApiNotice error={error} />

        {p && (
          <div className={`${cardClass} space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Reveal as="h2" variant="wipe" className="font-title-lg text-title-lg text-on-surface">
                {p.weekday.name}, {p.date}
                {p.lunar_month ? ` · ${p.lunar_month.name}${p.lunar_month.vikram_samvat ? ` (VS ${p.lunar_month.vikram_samvat})` : ''}` : ''}
              </Reveal>
              <CachedBadge cached={data!.cached} />
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Element label="Tithi" el={p.tithi} />
              <Element label="Nakshatra" el={p.nakshatra} />
              <Element label="Yoga" el={p.yoga} />
              <Element label="Karana" el={p.karanas?.[0]} />
            </div>
            <div className="flex flex-wrap gap-2 font-label-md text-label-md">
              <span className="px-3 py-1.5 rounded-lg bg-surface-container-low">Sunrise {clockTime(p.sunrise)}</span>
              <span className="px-3 py-1.5 rounded-lg bg-surface-container-low">Sunset {clockTime(p.sunset)}</span>
              {p.rahu_kalam && (
                <span className="px-3 py-1.5 rounded-lg bg-status-danger/10 text-status-danger">
                  Rahu Kalam {p.rahu_kalam.start}–{p.rahu_kalam.end}
                </span>
              )}
            </div>
          </div>
        )}

        <div className={`${cardClass} space-y-4`}>
          <Reveal as="h2" variant="wipe" className="font-title-lg text-title-lg text-on-surface">Timings for {submitted.date}</Reveal>
          <div role="tablist" aria-label="Timing system" className="flex overflow-x-auto gap-1">
            {QUESTIONS.map((q) => (
              <button key={q.id} type="button" role="tab" aria-selected={question === q.id} onClick={() => setQuestion(q.id)}
                className={`flex-none px-3 py-1.5 rounded-lg text-label-md font-semibold ${question === q.id ? 'bg-secondary text-on-secondary' : 'bg-surface-container-low text-text-muted hover:text-on-surface'}`}>
                {q.label}
              </button>
            ))}
          </div>
          <QuestionPanel question={question} place={submitted} lang={lang} />
        </div>
      </div>
    </PageShell>
  );
}
