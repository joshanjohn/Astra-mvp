import { useState } from 'react';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';

export function TransitPulseCard() {
  const [subscribed, setSubscribed] = useState(false);

  return (
    <div className="bg-surface-card rounded-xl p-space-lg shadow-sm flex flex-col justify-between gap-3 h-full border border-border-sand/40">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-on-primary-fixed shrink-0 shadow-sm">
          <MaterialIcon name="orbit" className="text-[24px]" />
        </div>
        <div className="flex flex-col">
          <span className="font-label-sm text-label-sm text-primary font-bold uppercase tracking-wider">
            Daily Planetary Alignment
          </span>
          <h3 className="font-title-lg text-title-lg text-on-surface">Astra Transit Pulse</h3>
          <p className="font-body-sm text-body-sm text-text-muted">
            Personalized daily micro-transits delivered to your morning inbox &amp; phone.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <span className="font-title-md text-title-md font-bold text-on-surface">
              ₹365
              <span className="font-body-sm text-body-sm font-normal text-text-muted">/year</span>
            </span>
            <span className="px-2 py-0.5 rounded bg-surface-container font-label-sm text-label-sm text-primary font-semibold">
              Just ₹1/day
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSubscribed((prev) => !prev)}
            className={`h-10 px-4 rounded-lg font-label-md text-label-md font-semibold transition-colors ${
              subscribed
                ? 'bg-status-success text-on-primary'
                : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
            }`}
          >
            {subscribed ? 'Subscribed ✓' : 'Subscribe Daily'}
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-text-muted font-label-sm text-label-sm pt-0.5">
          <MaterialIcon name="mail" className="text-[14px] text-secondary" />
          <span>Or get our free weekly 12-sign horoscope newsletter</span>
        </div>
      </div>
    </div>
  );
}
