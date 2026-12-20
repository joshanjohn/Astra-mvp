import { useState } from 'react';

import { HoroscopeAreaKey, HoroscopePeriod, HoroscopePoint } from '../../../../../types/vedicTypes';
import { AREA_META, shortDay, tickLabel } from './horoscopeMeta';

interface ScoreColumnsProps {
  points: HoroscopePoint[];
  period: HoroscopePeriod;
  /** Which score to plot; omit for the overall score. */
  area?: HoroscopeAreaKey;
  /** Small-multiple size for area cards: shorter, no y axis. */
  compact?: boolean;
  label: string;
}

const AREAS: HoroscopeAreaKey[] = ['health', 'finance', 'love', 'career'];

/**
 * Scores (0–100) across a period as columns in one hue. The strongest column is
 * drawn solid and labelled; hover or focus any column for its numbers. A
 * hidden table carries the same values for screen readers.
 */
export function ScoreColumns({ points, period, area, compact = false, label }: ScoreColumnsProps) {
  const [hover, setHover] = useState<number | null>(null);
  const value = (p: HoroscopePoint) => (area ? p.scores[area] ?? 0 : p.overall);
  const values = points.map(value);
  const best = values.indexOf(Math.max(...values));
  const height = compact ? 'h-16' : 'h-40';

  return (
    <figure className="relative">
      <figcaption className="visually-hidden">{label}</figcaption>
      <div className={`relative flex ${compact ? '' : 'pl-7'}`}>
        {!compact && (
          <div aria-hidden="true" className={`absolute left-0 top-0 ${height} w-6 flex flex-col justify-between text-right font-body-sm text-[11px] leading-none text-text-muted`}>
            <span>100</span>
            <span>50</span>
            <span>0</span>
          </div>
        )}
        <div className={`relative flex-1 ${height}`}>
          {/* recessive grid: top, middle and baseline */}
          {!compact && (
            <>
              <div aria-hidden="true" className="absolute inset-x-0 top-0 border-t border-border-sand/70" />
              <div aria-hidden="true" className="absolute inset-x-0 top-1/2 border-t border-dashed border-border-sand" />
            </>
          )}
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 border-t border-outline-variant" />
          <div className="absolute inset-0 flex items-end gap-[2px]">
            {points.map((p, i) => {
              const v = values[i];
              const isBest = i === best;
              return (
                <button
                  key={p.date}
                  type="button"
                  aria-label={`${shortDay(p.date)}: ${v} out of 100`}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  className="group relative flex-1 h-full flex items-end justify-center focus-visible:outline-offset-0"
                >
                  {isBest && !compact && (
                    <span className="absolute font-label-md text-label-md text-on-surface" style={{ bottom: `calc(${v}% + 4px)` }}>
                      {v}
                    </span>
                  )}
                  <span
                    className={`w-full max-w-[24px] rounded-t-[4px] transition-colors ${
                      isBest ? 'bg-primary' : hover === i ? 'bg-primary/60' : 'bg-primary/30'
                    }`}
                    style={{ height: `${Math.max(v, 2)}%` }}
                  />
                </button>
              );
            })}
          </div>
          {hover !== null && (
            <div
              role="status"
              className="absolute z-10 -top-2 -translate-y-full px-3 py-2 rounded-lg bg-inverse-surface text-inverse-on-surface shadow-lg font-body-sm text-body-sm whitespace-nowrap pointer-events-none"
              style={{
                left: `${((hover + 0.5) / points.length) * 100}%`,
                transform: `translate(${hover / points.length > 0.6 ? '-100%' : hover / points.length < 0.25 ? '0' : '-50%'}, -100%)`,
              }}
            >
              <p className="font-label-md text-label-md">{shortDay(points[hover].date)}</p>
              {area ? (
                <p>
                  {AREA_META[area].label}: {values[hover]}
                </p>
              ) : (
                <>
                  <p>Overall: {values[hover]}</p>
                  {AREAS.map((a) =>
                    points[hover].scores[a] != null ? (
                      <p key={a} className="opacity-80">
                        {AREA_META[a].label}: {points[hover].scores[a]}
                      </p>
                    ) : null,
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <div aria-hidden="true" className={`flex gap-[2px] mt-1 ${compact ? '' : 'pl-7'}`}>
        {points.map((p, i) => (
          <span
            key={p.date}
            className={`flex-1 text-center font-body-sm text-[11px] leading-tight ${
              i === best ? 'text-on-surface font-semibold' : 'text-text-muted'
            } ${compact && points.length > 7 && i % 2 === 1 ? 'invisible' : ''}`}
          >
            {tickLabel(p.date, period)}
          </span>
        ))}
      </div>
      <table className="visually-hidden">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">Date</th>
            <th scope="col">Score out of 100</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p, i) => (
            <tr key={p.date}>
              <td>{shortDay(p.date)}</td>
              <td>{values[i]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
