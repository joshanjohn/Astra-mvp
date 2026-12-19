import { MaterialIcon } from '../../../../components/ui/MaterialIcon';

interface ScholarVerificationBannerProps {
  docketReference: string;
}

export function ScholarVerificationBanner({ docketReference }: ScholarVerificationBannerProps) {
  return (
    <section
      aria-label="Scholar verification and provenance"
      className="w-full bg-surface-card rounded-xl p-space-lg mb-space-lg shadow-sm relative overflow-hidden border border-border-sand/40"
    >
      <div
        aria-hidden="true"
        className="absolute right-0 top-0 w-44 h-44 opacity-[0.035] pointer-events-none text-on-surface"
      >
        <svg className="w-full h-full fill-current" viewBox="0 0 100 100">
          <polygon points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35" />
          <circle cx="50" cy="50" fill="none" r="30" stroke="currentColor" strokeWidth="2" />
          <polygon points="50,15 58,38 82,38 63,53 70,76 50,62 30,76 37,53 18,38 42,38" />
        </svg>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md relative z-10">
        <div className="flex items-center gap-space-md">
          <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-surface-container shadow-sm shrink-0">
            <img
              src="/images/astrologer-ramakrishna-dikshit.jpg"
              alt="Pandit Ramakrishna Dikshit with vermilion tilak wearing ivory silk kurta and gold angavastram"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-0 right-0 w-4 h-4 bg-status-success rounded-full ring-2 ring-surface-card flex items-center justify-center">
              <MaterialIcon name="check" className="text-[10px] text-on-primary" />
            </div>
          </div>

          <div className="space-y-0.5">
            <div className="flex items-center gap-space-xs flex-wrap">
              <h2 className="font-title-lg text-title-lg text-on-surface">
                Pt. Ramakrishna Dikshit
              </h2>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-status-success/10 text-status-success font-label-sm text-label-sm">
                <MaterialIcon name="verified" className="text-[12px]" />
                Verified Sign-off
              </span>
              <span className="px-2 py-0.5 rounded-full bg-surface-container font-label-sm text-label-sm text-text-muted">
                తెలుగు (Telugu)
              </span>
            </div>

            <p className="font-body-sm text-body-sm text-text-muted">
              Lead Jyotish Scholar • 22+ Yrs Astronomical Siddhanta Experience
            </p>

            <div className="flex flex-wrap items-center gap-space-sm text-text-muted font-label-sm text-label-sm pt-0.5">
              <span className="flex items-center gap-1 font-mono text-[11px]">
                <MaterialIcon name="lock_clock" className="text-[14px]" />
                Certified: 17 Nov 2026, 09:42 IST
              </span>
              <span aria-hidden="true">•</span>
              <span className="font-mono text-[11px] text-primary">REF: {docketReference}</span>
            </div>
          </div>
        </div>

        <div className="flex lg:flex-col lg:items-end justify-between items-center gap-1 bg-surface-container-low p-3 rounded-lg">
          <div className="flex items-center gap-1.5 text-secondary font-label-sm text-label-sm">
            <MaterialIcon name="enhanced_encryption" className="text-[16px] text-status-success" />
            <span className="font-mono font-semibold tracking-wide">
              SHA-256 CHECK: e3b0c442...98fc
            </span>
          </div>
          <div className="flex items-center gap-1 text-text-muted font-body-sm text-body-sm">
            <MaterialIcon name="timer" className="text-[14px] text-status-warning" />
            <span>Private token link active (Expires in 30 days)</span>
          </div>
        </div>
      </div>
    </section>
  );
}
