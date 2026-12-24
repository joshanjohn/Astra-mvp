import { DignityMetric } from '../../../../types/astraTypes';
import { Reveal } from '../../../../components/motion/Reveal';

interface EssentialDignitiesListProps {
  dignities: DignityMetric[];
}

const BADGE_CLASSES: Record<DignityMetric['badgeTone'], string> = {
  primary: 'font-mono text-label-sm bg-surface-card px-2 py-1 rounded text-primary font-bold',
  secondary: 'font-mono text-label-sm bg-surface-card px-2 py-1 rounded text-secondary font-bold',
  success: 'px-2 py-0.5 rounded text-label-sm bg-status-success/15 text-status-success font-semibold',
  neutral: 'text-label-sm text-secondary font-medium',
};

export function EssentialDignitiesList({ dignities }: EssentialDignitiesListProps) {
  return (
    <div className="space-y-space-xs">
      <Reveal as="h3" variant="wipe" className="font-title-md text-title-md text-on-surface pb-1">Essential Dignities</Reveal>
      <div className="space-y-2">
        {dignities.map((metric) => (
          <div
            key={metric.label}
            className="p-2.5 rounded-lg bg-surface-container-low flex items-center justify-between gap-2"
          >
            <div>
              <p className="font-label-sm text-label-sm text-text-muted uppercase">
                {metric.label}
              </p>
              <p className="font-title-md text-title-md text-on-surface">{metric.value}</p>
            </div>
            <div className="text-right shrink-0">
              <span className={BADGE_CLASSES[metric.badgeTone]}>{metric.badgeText}</span>
              {metric.subtext && (
                <p className="font-label-sm text-label-sm text-text-muted mt-0.5">
                  {metric.subtext}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
