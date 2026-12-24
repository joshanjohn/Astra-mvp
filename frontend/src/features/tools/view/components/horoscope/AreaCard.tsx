import { MaterialIcon } from '../../../../../components/ui/MaterialIcon';
import { HoroscopeArea, HoroscopePeriod, HoroscopePoint } from '../../../../../types/vedicTypes';
import { AREA_META, TONE_META, toneOf, whenLabel } from './horoscopeMeta';
import { ScoreColumns } from './ScoreColumns';
import { Reveal } from '../../../../../components/motion/Reveal';
import { CountUp } from '../../../../../components/motion/CountUp';

interface AreaCardProps {
  area: HoroscopeArea;
  period: HoroscopePeriod;
  timeline: HoroscopePoint[];
}

export function AreaCard({ area, period, timeline }: AreaCardProps) {
  const meta = AREA_META[area.key];
  const tone = TONE_META[toneOf(area.tone)];
  const multi = timeline.length > 1;
  const lines = [
    { icon: 'check_circle', label: 'Good for', text: area.goodFor, when: area.bestDate },
    { icon: 'error', label: 'Watch for', text: area.watchFor, when: area.toughDate },
    { icon: 'lightbulb', label: 'Tip', text: area.tip },
  ].filter((l) => l.text);

  return (
    <article className="flex flex-col gap-space-md bg-surface-card border border-border-sand rounded-xl p-space-md md:p-space-lg">
      <header className="flex items-center gap-3">
        <span className="w-10 h-10 shrink-0 rounded-[50%] bg-primary-fixed/50 flex items-center justify-center">
          <MaterialIcon name={meta.icon} className="text-primary text-[22px]" />
        </span>
        <Reveal as="h3" variant="wipe" className="flex-1 font-title-lg text-[20px] leading-7 text-on-surface">{meta.label}</Reveal>
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-label-md text-label-md ${tone.chip}`}>
          <MaterialIcon name={tone.icon} className="text-[16px]" />
          {tone.label}
        </span>
      </header>

      <div>
        <div className="flex items-baseline justify-between mb-1.5">
          <span className="font-body-sm text-body-sm text-text-muted">{multi ? 'Average score' : 'Score'}</span>
          <span className="font-headline-sm text-headline-sm text-on-surface">
            <CountUp value={area.score} />
            <span className="font-body-sm text-body-sm text-text-muted">/100</span>
          </span>
        </div>
        <div
          role="meter"
          aria-label={`${meta.label} score`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={area.score}
          className="h-2 rounded-[4px] bg-surface-container-high overflow-hidden"
        >
          <div className={`h-full rounded-[4px] ${tone.fill}`} style={{ width: `${area.score}%` }} />
        </div>
      </div>

      {multi && (
        <ScoreColumns points={timeline} period={period} area={area.key} compact label={`${meta.label} score by date`} />
      )}

      <dl className="flex flex-col gap-2.5">
        {lines.map((l) => (
          <div key={l.label} className="flex gap-2.5">
            <MaterialIcon name={l.icon} className="text-[18px] text-primary mt-0.5 shrink-0" />
            <div>
              <dt className="font-label-md text-label-md text-text-muted">
                {l.label}
                {multi && l.when ? ` · ${whenLabel(l.when, period)}` : ''}
              </dt>
              <dd className="font-body-md text-body-md text-on-surface">{l.text}</dd>
            </div>
          </div>
        ))}
      </dl>
    </article>
  );
}
