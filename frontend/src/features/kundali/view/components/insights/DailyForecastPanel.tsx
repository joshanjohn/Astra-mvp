import { useState } from 'react';

import { ApiNotice, CachedBadge, LoadingBlock } from '../../../../../components/vedic/ApiNotice';
import { humanize, isoDate, toneClasses } from '../../../../../components/vedic/format';
import { useApiResource } from '../../../../../components/vedic/useApiResource';
import { getDailyPersonalApi } from '../../../../../services/vedicApiService';
import { TimingWindow } from '../../../../../types/vedicTypes';
import { Reveal } from '../../../../../components/motion/Reveal';

const SCORE_LABELS: Record<string, string> = {
  overall: 'Overall',
  career: 'Career',
  wealth: 'Wealth',
  relationships: 'Relationships',
  health: 'Health',
  mind: 'Mind',
  spiritual: 'Spiritual',
};

function WindowList({ title, items }: { title: string; items: Array<TimingWindow | null | undefined> }) {
  const list = items.filter((w): w is TimingWindow => Boolean(w));
  if (!list.length) return null;
  return (
    <div className="space-y-2">
      <h4 className="font-label-lg text-label-lg text-secondary">{title}</h4>
      <ul className="space-y-1.5">
        {list.map((w) => (
          <li key={`${w.key}-${w.start}`} className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-surface-container-low">
            <span className="font-body-sm text-body-sm text-on-surface">{w.label}</span>
            <span className="font-mono text-label-sm text-text-muted whitespace-nowrap">
              {w.start}–{w.end}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DailyForecastPanel({ kundaliId }: { kundaliId: string }) {
  const [date, setDate] = useState(isoDate());
  const { data, error, loading } = useApiResource(`daily-${kundaliId}-${date}`, () =>
    getDailyPersonalApi(kundaliId, date),
  );
  const d = data?.data;

  return (
    <div className="space-y-space-lg">
      <div className="bg-surface-card rounded-xl p-space-md shadow-sm border border-border-sand/60 flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="daily-date" className="font-label-sm text-label-sm text-text-muted">
            Forecast date
          </label>
          <input
            id="daily-date"
            type="date"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="h-11 px-3 rounded-lg bg-surface-container-lowest border border-border-sand text-body-sm"
          />
        </div>
        {data && <CachedBadge cached={data.cached} />}
      </div>

      {loading && !d && <LoadingBlock label="Preparing your day…" />}
      {error ? <ApiNotice error={error} /> : null}

      {d && (
        <>
          <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-gold-hairline/60 space-y-3">
            <Reveal as="h3" variant="wipe" className="font-headline-md text-title-lg md:text-headline-md text-on-surface">{d.theme.headline}</Reveal>
            <p className="font-body-md text-body-md text-on-surface">{d.narrative.summary}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {d.narrative.opportunity && (
                <div className="p-3 rounded-lg bg-status-success/10">
                  <p className="font-label-sm text-label-sm uppercase text-status-success font-semibold">Opportunity</p>
                  <p className="font-body-sm text-body-sm">{d.narrative.opportunity}</p>
                </div>
              )}
              {d.narrative.caution && (
                <div className="p-3 rounded-lg bg-status-danger/10">
                  <p className="font-label-sm text-label-sm uppercase text-status-danger font-semibold">Caution</p>
                  <p className="font-body-sm text-body-sm">{d.narrative.caution}</p>
                </div>
              )}
              {d.narrative.best_use && (
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <p className="font-label-sm text-label-sm uppercase text-secondary font-semibold">Best use of the day</p>
                  <p className="font-body-sm text-body-sm">{d.narrative.best_use}</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {Object.entries(d.scores).map(([key, s]) => (
              <div key={key} className="p-3 rounded-xl bg-surface-card border border-border-sand/60 text-center">
                <p className="font-label-sm text-label-sm uppercase text-text-muted">{SCORE_LABELS[key] ?? humanize(key)}</p>
                <p className="font-headline-md text-headline-md text-on-surface">{s.score}</p>
                <span className={`px-2 py-0.5 rounded text-label-sm font-semibold ${toneClasses(s.band)}`}>{humanize(s.band)}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            <div className="lg:col-span-7 bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60">
              <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface pb-2">Life areas today</Reveal>
              <ul className="divide-y divide-surface-container">
                {d.sections.map((s) => (
                  <li key={s.key} className="py-3 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-label-lg text-label-lg font-semibold text-on-surface">{s.title}</p>
                      <span className={`px-2 py-0.5 rounded text-label-sm font-semibold ${toneClasses(s.band)}`}>
                        {s.score}/100
                      </span>
                    </div>
                    {s.advice && <p className="font-body-sm text-body-sm text-on-surface">{s.advice}</p>}
                    <p className="font-body-sm text-body-sm text-text-muted">{s.summary}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 space-y-space-lg">
              <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-4">
                <div className="flex items-center justify-between">
                  <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">Timing</Reveal>
                  <span className="font-label-sm text-label-sm text-text-muted">
                    Sunrise {d.timing.sunrise} • Sunset {d.timing.sunset}
                  </span>
                </div>
                <WindowList title="Favourable periods" items={d.timing.favorable_periods ?? []} />
                <WindowList
                  title="Periods to avoid"
                  items={[d.timing.rahu_kalam, d.timing.yamaganda, d.timing.gulika, ...(d.timing.caution_periods ?? [])].filter(
                    (w, i, all) => w && all.findIndex((x) => x?.key === w.key) === i,
                  )}
                />
              </div>

              {d.remedy && (
                <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-2">
                  <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">Remedy — {d.remedy.focus}</Reveal>
                  {d.remedy.simple_action && <p className="font-body-sm text-body-sm"><strong>Do:</strong> {d.remedy.simple_action}</p>}
                  {d.remedy.avoid && <p className="font-body-sm text-body-sm"><strong>Avoid:</strong> {d.remedy.avoid}</p>}
                  {d.remedy.reflection && <p className="font-body-sm text-body-sm text-text-muted italic">{d.remedy.reflection}</p>}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
