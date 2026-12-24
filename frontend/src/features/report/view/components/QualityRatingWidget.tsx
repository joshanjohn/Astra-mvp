import { useState } from 'react';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { RATING_LABELS } from '../../../../data/reportData';
import { Reveal } from '../../../../components/motion/Reveal';

export function QualityRatingWidget() {
  const [rating, setRating] = useState<number>(5);

  return (
    <div className="bg-surface-card rounded-xl p-space-lg shadow-sm space-y-space-sm border border-border-sand/40">
      <div className="flex items-center justify-between">
        <Reveal as="h3" variant="wipe" className="font-title-md text-title-md text-on-surface">Report Quality Assurance</Reveal>
        <span className="font-label-sm text-label-sm text-text-muted">Audit ID: #8492</span>
      </div>

      <p className="font-body-sm text-body-sm text-text-muted">
        How accurately did this 12-page executive ledger capture your historical career trajectory
        and current inflection points?
      </p>

      <div className="space-y-space-xs">
        <div
          role="group"
          aria-label="Rate report quality from 1 to 5 stars"
          className="flex items-center justify-center gap-2 py-2"
        >
          {[1, 2, 3, 4, 5].map((value) => {
            const isSelected = value <= rating;
            return (
              <button
                key={value}
                type="button"
                aria-label={`Rate ${value} out of 5 stars`}
                aria-pressed={value === rating}
                onClick={() => setRating(value)}
                className={`transition-colors text-[28px] p-1 rounded ${
                  isSelected
                    ? 'text-gold-hairline'
                    : 'text-surface-variant hover:text-gold-hairline'
                }`}
              >
                <MaterialIcon name="star" filled={isSelected} className="text-[32px]" />
              </button>
            );
          })}
        </div>

        <p aria-live="polite" className="text-center font-label-sm text-label-sm text-text-muted">
          Rated {RATING_LABELS[rating - 1]}
        </p>
      </div>
    </div>
  );
}
