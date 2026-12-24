import { useState } from 'react';

import { ApiNotice, CachedBadge, LoadingBlock } from '../../../../../components/vedic/ApiNotice';
import { addDays, humanize, isoDate, titleCase, toneClasses } from '../../../../../components/vedic/format';
import { useApiResource } from '../../../../../components/vedic/useApiResource';
import { getGocharTimelineApi } from '../../../../../services/vedicApiService';
import { Reveal } from '../../../../../components/motion/Reveal';

/** Transit windows of the slow planets against the birth chart over up to 31 days. */
export function GocharTimelinePanel({ kundaliId }: { kundaliId: string }) {
  const [start, setStart] = useState(isoDate());
  const end = addDays(start, 30);
  const { data, error, loading } = useApiResource(`gochar-${kundaliId}-${start}`, () =>
    getGocharTimelineApi(kundaliId, start, end),
  );
  const windows = (data?.data.windows ?? [])
    .filter((w) => w.kind !== 'gochar_phase_marker')
    .sort((a, b) => a.start_date.localeCompare(b.start_date));

  return (
    <div className="bg-surface-card rounded-xl p-space-lg shadow-sm border border-border-sand/60 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-on-surface">Gochar timeline</Reveal>
          <p className="font-body-sm text-body-sm text-text-muted">
            Saturn, Jupiter, Rahu, Ketu and Mars against your chart, {start} → {end}.
          </p>
        </div>
        <div className="flex items-end gap-2">
          {data && <CachedBadge cached={data.cached} />}
          <div className="flex flex-col gap-1">
            <label htmlFor="gochar-start" className="font-label-sm text-label-sm text-text-muted">From</label>
            <input
              id="gochar-start"
              type="date"
              value={start}
              onChange={(e) => e.target.value && setStart(e.target.value)}
              className="h-11 px-3 rounded-lg bg-surface-container-lowest border border-border-sand text-body-sm"
            />
          </div>
        </div>
      </div>

      {loading && !data && <LoadingBlock label="Scanning transits…" />}
      {error ? <ApiNotice error={error} /> : null}
      {data && windows.length === 0 && (
        <p className="font-body-sm text-body-sm text-text-muted">No notable transit windows in this range.</p>
      )}
      {windows.length > 0 && (
        <ol className="divide-y divide-surface-container">
          {windows.map((w, i) => (
            <li key={`${w.label}-${w.start_date}-${i}`} className="py-3 flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-label-lg text-label-lg font-semibold text-on-surface">{w.label}</p>
                <p className="font-body-sm text-body-sm text-text-muted">
                  {titleCase(w.transit_planet)}
                  {w.reference_point ? ` → ${humanize(w.reference_point)}` : ''} • {w.start_date}
                  {w.end_date !== w.start_date ? ` to ${w.end_date}` : ''}
                  {w.peak_dates?.length && w.peak_dates.length <= 3 ? ` • peak ${w.peak_dates.join(', ')}` : ''}
                </p>
              </div>
              {w.evidence?.polarity && (
                <span className={`px-2 py-0.5 rounded text-label-sm font-semibold ${toneClasses(w.evidence.polarity)}`}>
                  {humanize(w.evidence.polarity)}
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
