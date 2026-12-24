import { DoshaResult } from '../../../../types/kundaliTypes';
import { Reveal } from '../../../../components/motion/Reveal';

interface DoshaAnalysisProps {
  doshas: DoshaResult[];
}

export function DoshaAnalysis({ doshas }: DoshaAnalysisProps) {
  return (
    <div className="space-y-4">
      <div>
        <Reveal as="h3" variant="wipe" className="font-headline-sm text-headline-sm text-on-surface">
          Dosha &amp; Cancellation Analysis
        </Reveal>
        <p className="font-body-sm text-body-sm text-text-muted">
          Distinguishes confirmed combinations from conditional/mitigated triggers using classical
          sign and aspect exceptions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {doshas.map((dosha) => {
          const badgeTone =
            dosha.status === 'Not Present'
              ? 'bg-status-success/15 text-status-success'
              : dosha.status.startsWith('Conditional')
              ? 'bg-status-warning/15 text-status-warning'
              : 'bg-status-danger/15 text-status-danger';

          return (
            <article
              key={dosha.name}
              className="bg-surface-card rounded-xl p-space-md shadow-sm border border-border-sand/60 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-title-lg text-title-lg text-on-surface">{dosha.name}</h4>
                <span className={`px-2.5 py-0.5 rounded-full text-label-sm font-semibold ${badgeTone}`}>
                  {dosha.status}
                </span>
              </div>

              <p className="font-label-sm text-label-sm text-secondary">
                <strong>Rule:</strong> {dosha.rule}
              </p>
              <p className="font-body-sm text-body-sm text-text-muted">{dosha.explanation}</p>

              {dosha.exceptionsFound.length > 0 && (
                <div className="rounded-lg bg-surface-container-low p-2.5 space-y-1">
                  <span className="font-label-sm text-label-sm font-semibold text-primary block">
                    Exceptions / Mitigating Factors
                  </span>
                  <ul className="list-disc pl-4 space-y-0.5 font-body-sm text-body-sm text-on-surface-variant">
                    {dosha.exceptionsFound.map((ex) => (
                      <li key={ex}>{ex}</li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
