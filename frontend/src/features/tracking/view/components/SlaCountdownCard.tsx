import { useEffect, useState } from 'react';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';

function formatRemainingTime(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${String(hrs).padStart(2, '0')}h : ${String(mins).padStart(2, '0')}m : ${String(secs).padStart(2, '0')}s`;
}

export function SlaCountdownCard() {
  const [secondsRemaining, setSecondsRemaining] = useState(2 * 3600 + 34 * 60 + 13);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      aria-label="Delivery SLA status"
      className="rounded-xl bg-surface-container-lowest p-space-lg shadow-md relative overflow-hidden border border-border-sand/40"
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-space-lg">
        <div className="flex items-center gap-space-md">
          {/* Radial Progress Gauge (72%) */}
          <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
            <svg
              role="img"
              aria-label="72 percent report calculation complete"
              className="w-full h-full transform -rotate-90"
              viewBox="0 0 100 100"
            >
              <circle
                className="text-surface-container"
                cx="50"
                cy="50"
                fill="transparent"
                r="42"
                stroke="currentColor"
                strokeWidth="7"
              />
              <circle
                className="text-primary transition-all duration-1000 ease-out"
                cx="50"
                cy="50"
                fill="transparent"
                r="42"
                stroke="currentColor"
                strokeDasharray="263.89"
                strokeDashoffset="73.88"
                strokeLinecap="round"
                strokeWidth="7"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-headline-md text-headline-md text-on-surface leading-none">
                72<span className="text-primary text-[16px] font-sans font-bold">%</span>
              </span>
              <span className="font-label-sm text-label-sm text-text-muted uppercase mt-0.5">
                Calculated
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-primary">
              <MaterialIcon name="schedule" className="text-[18px]" />
              <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider">
                Target Delivery SLA
              </span>
            </div>
            <h2 className="font-headline-md text-headline-md text-on-surface">
              Today by 6:45 PM IST
            </h2>
            <p className="font-body-sm text-body-sm text-text-muted">
              High-precision transit overlays undergoing final manual synthesis.
            </p>
          </div>
        </div>

        {/* Live Countdown Box */}
        <div className="w-full sm:w-auto bg-surface-container-low p-space-md rounded-lg text-center shrink-0">
          <span className="font-label-sm text-label-sm text-text-muted uppercase block tracking-wider mb-1">
            Time Remaining
          </span>
          <div className="font-title-lg text-title-lg font-mono text-primary font-bold tracking-tight">
            {formatRemainingTime(secondsRemaining)}
          </div>
          <span className="font-label-sm text-label-sm text-status-success block mt-1">
            Guaranteed Delivery Window
          </span>
        </div>
      </div>
    </section>
  );
}
