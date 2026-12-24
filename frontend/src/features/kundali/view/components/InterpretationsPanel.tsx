import { InterpretationData } from '../../../../types/kundaliTypes';
import { Reveal } from '../../../../components/motion/Reveal';

interface InterpretationsPanelProps {
  interpretations: InterpretationData;
}

export function InterpretationsPanel({ interpretations }: InterpretationsPanelProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-surface-container-low p-4 border border-border-sand/70">
        <p className="font-body-sm text-body-sm text-text-muted">
          <strong>Traditional Jyotish Note:</strong> {interpretations.disclaimer}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {interpretations.lifeAreas.map((area) => (
          <article
            key={area.area}
            className="bg-surface-card rounded-xl p-space-md shadow-sm border border-border-sand/60 flex flex-col gap-2"
          >
            <Reveal as="h3" variant="wipe" className="font-title-lg text-title-lg text-primary">{area.area}</Reveal>
            <p className="font-label-sm text-label-sm text-secondary bg-surface-container-low p-2 rounded">
              {area.keyFactors}
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              {area.narrative}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
