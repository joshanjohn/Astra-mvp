import { MandalaSpinner } from '../sacred/MandalaSpinner';
import { ApiError } from '../../services/kundaliApiService';
import { MaterialIcon } from '../ui/MaterialIcon';

interface ApiNoticeProps {
  error: unknown;
}

/**
 * Shows an Astra API error. A 503 means the shared daily calculation limit
 * was reached or the calculation service is busy, so it is shown as a calm
 * notice rather than an error.
 */
export function ApiNotice({ error }: ApiNoticeProps) {
  if (!error) return null;
  const message = error instanceof Error ? error.message : 'Something went wrong. Please try again.';
  const isQuota = error instanceof ApiError && error.status === 503;

  if (isQuota) {
    return (
      <div
        role="status"
        className="p-4 rounded-lg bg-status-warning/10 border border-status-warning/30 text-on-surface flex items-start gap-3"
      >
        <MaterialIcon name="hourglass_top" className="text-status-warning text-[22px] shrink-0" />
        <div className="space-y-0.5">
          <p className="font-label-lg text-label-lg font-semibold">Calculations paused for now</p>
          <p className="font-body-sm text-body-sm text-text-muted">{message}</p>
          <p className="font-body-sm text-body-sm text-text-muted">
            Results you have already opened stay available.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      role="alert"
      className="p-3 rounded-lg bg-error-container/60 text-error font-label-md text-label-md flex items-center gap-2"
    >
      <MaterialIcon name="error" className="text-[18px] shrink-0" />
      <span>{message}</span>
    </div>
  );
}

export function LoadingBlock({ label }: { label: string }) {
  return (
    <div
      role="status"
      className="p-space-lg rounded-xl bg-surface-card border border-border-sand/60 flex items-center gap-3 text-text-muted"
    >
      <MandalaSpinner className="w-6 h-6 shrink-0" />
      <span className="font-body-sm text-body-sm">{label}</span>
    </div>
  );
}

export function CachedBadge({ cached }: { cached: boolean }) {
  if (!cached) return null;
  return (
    <span className="px-2 py-0.5 rounded-full bg-surface-container text-text-muted font-label-sm text-label-sm">
      Saved result
    </span>
  );
}
