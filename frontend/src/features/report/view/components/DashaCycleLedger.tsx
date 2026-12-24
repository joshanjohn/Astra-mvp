import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { Reveal } from '../../../../components/motion/Reveal';

export function DashaCycleLedger() {
  return (
    <section
      aria-labelledby="dasha-heading"
      className="bg-surface-card rounded-xl p-space-lg shadow-sm space-y-space-md border border-border-sand/40"
    >
      <div className="flex items-center justify-between flex-wrap gap-space-xs">
        <div className="flex items-center gap-2">
          <MaterialIcon name="timelapse" className="text-primary text-[24px]" />
          <Reveal as="h2" variant="wipe" id="dasha-heading" className="font-title-lg text-title-lg text-on-surface">
            Current Vimshottari Dasha Cycle
          </Reveal>
        </div>
        <span className="font-mono font-bold text-label-sm text-label-sm px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed">
          Active Window: 2024 - 2027
        </span>
      </div>

      <div className="p-space-md rounded-xl bg-surface-container-low flex flex-col md:flex-row md:items-center justify-between gap-space-md">
        <div className="space-y-1">
          <p className="font-label-sm text-label-sm text-text-muted uppercase tracking-wider">
            Governing Major &amp; Sub-Period
          </p>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-headline-md text-headline-md text-primary">Guru Mahadasha</span>
            <span aria-hidden="true" className="text-text-muted font-serif">
              →
            </span>
            <span className="font-title-lg text-title-lg text-secondary">Shani Antardasha</span>
          </div>
          <p className="font-body-sm text-body-sm text-text-muted">
            Jupiter&apos;s expansionary vision collides with Saturn&apos;s strict institutional
            restructuring. Demands consolidation before enterprise acceleration.
          </p>
        </div>

        <div className="flex items-center gap-space-sm bg-surface-card p-3 rounded-lg shrink-0">
          <div className="relative w-12 h-12">
            <svg
              role="img"
              aria-label="68 percent through current Antardasha cycle"
              className="w-12 h-12 transform -rotate-90"
              viewBox="0 0 36 36"
            >
              <path
                className="stroke-surface-container"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                strokeWidth="3.5"
              />
              <path
                className="stroke-primary"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                strokeDasharray="68, 100"
                strokeLinecap="round"
                strokeWidth="3.5"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-mono font-bold text-label-sm text-label-sm text-on-surface">
              68%
            </div>
          </div>
          <div className="text-left font-label-sm text-label-sm">
            <p className="text-text-muted">Antardasha Expiry</p>
            <p className="font-bold text-on-surface">Nov 24, 2027</p>
          </div>
        </div>
      </div>

      <div className="space-y-1.5 pt-1">
        <div className="flex flex-wrap justify-between gap-2 text-label-sm text-label-sm font-mono text-text-muted">
          <span>Phase I: Strategic Audit (Completed)</span>
          <span className="text-primary font-bold">Phase II: Structural Scaling (Current)</span>
          <span>Phase III: Wealth Realization</span>
        </div>
        <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden flex">
          <div className="h-full bg-status-success w-1/3" />
          <div className="h-full bg-primary w-2/5 animate-pulse" />
          <div className="h-full bg-surface-variant flex-1" />
        </div>
      </div>
    </section>
  );
}
