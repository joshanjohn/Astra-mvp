import { useState } from 'react';

import { YogaResult } from '../../../../types/kundaliTypes';
import { Reveal } from '../../../../components/motion/Reveal';

interface YogaAnalysisProps {
  yogas: YogaResult[];
}

export function YogaAnalysis({ yogas }: YogaAnalysisProps) {
  const [onlyActive, setOnlyActive] = useState(true);
  const activeCount = yogas.filter((y) => y.present).length;
  const visible = onlyActive ? yogas.filter((y) => y.present) : yogas;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Reveal as="h3" variant="wipe" className="font-headline-sm text-headline-sm text-on-surface">
            Classical Vedic Yogas ({activeCount} Active of {yogas.length} Evaluated)
          </Reveal>
          <p className="font-body-sm text-body-sm text-text-muted">
            Rule-based Parashari combinations verified against natal house lords and dignities.
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-surface-container-low p-1">
          <button
            type="button"
            onClick={() => setOnlyActive(true)}
            className={`px-3 py-1 rounded text-label-sm font-semibold ${
              onlyActive ? 'bg-secondary text-on-secondary' : 'text-text-muted'
            }`}
          >
            Active ({activeCount})
          </button>
          <button
            type="button"
            onClick={() => setOnlyActive(false)}
            className={`px-3 py-1 rounded text-label-sm font-semibold ${
              !onlyActive ? 'bg-secondary text-on-secondary' : 'text-text-muted'
            }`}
          >
            All ({yogas.length})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visible.map((yoga) => (
          <article
            key={yoga.name}
            className={`rounded-xl p-space-md shadow-sm border space-y-2 ${
              yoga.present
                ? 'bg-surface-card border-gold-hairline/70'
                : 'bg-surface-container-low/70 border-border-sand/50 opacity-80'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-title-lg text-title-lg text-on-surface">{yoga.name}</h4>
              <span
                className={`px-2.5 py-0.5 rounded-full text-label-sm font-semibold shrink-0 ${
                  yoga.present
                    ? 'bg-status-success/15 text-status-success'
                    : 'bg-surface-container text-text-muted'
                }`}
              >
                {yoga.strength}
              </span>
            </div>

            <p className="font-label-sm text-label-sm text-secondary">
              <strong>Rule:</strong> {yoga.rule}
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              <strong>Qualifying Condition:</strong> {yoga.qualifyingConditions}
            </p>
            <p className="font-body-sm text-body-sm text-text-muted">{yoga.interpretation}</p>

            {(yoga.supportingPlanets.length > 0 || yoga.housesInvolved.length > 0) && (
              <div className="flex flex-wrap gap-1.5 pt-1 text-label-sm">
                {yoga.supportingPlanets.map((pl) => (
                  <span key={pl} className="px-2 py-0.5 rounded bg-surface-container text-on-surface">
                    {pl}
                  </span>
                ))}
                {yoga.housesInvolved.map((h) => (
                  <span key={h} className="px-2 py-0.5 rounded bg-primary-fixed/40 text-on-primary-fixed">
                    House {h}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
