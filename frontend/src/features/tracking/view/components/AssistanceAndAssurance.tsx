import { MaterialIcon } from '../../../../components/ui/MaterialIcon';

export function AssistanceAndAssurance() {
  return (
    <div className="space-y-space-md">
      <div className="rounded-xl bg-surface-container-lowest p-space-md shadow-md flex items-center justify-between gap-space-md border border-border-sand/40">
        <div className="flex items-center gap-space-sm">
          <div className="w-10 h-10 rounded-full bg-status-success/10 text-status-success flex items-center justify-center shrink-0">
            <MaterialIcon name="support_agent" className="text-[20px]" />
          </div>
          <div>
            <h3 className="font-title-md text-title-md text-on-surface">
              Need immediate assistance?
            </h3>
            <p className="font-body-sm text-body-sm text-text-muted">
              Birth detail corrections or urgent queries handled 24/7.
            </p>
          </div>
        </div>
        <a
          href="https://wa.me/919999999999"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container transition-colors font-label-md text-label-md font-semibold"
        >
          <MaterialIcon name="chat" className="text-[18px] text-status-success" />
          <span>WhatsApp Desk</span>
        </a>
      </div>

      <div className="p-space-md rounded-lg bg-surface-container-low text-text-muted space-y-1 text-center border border-border-sand/40">
        <div className="flex items-center justify-center gap-1.5 text-primary">
          <MaterialIcon name="verified_user" className="text-[16px]" />
          <span className="font-label-sm text-label-sm font-semibold uppercase tracking-wider">
            Astra Rigor Guarantee
          </span>
        </div>
        <p className="font-body-sm text-body-sm leading-relaxed">
          All charts are hand-rectified against the Chitrapaksha (Lahiri) Ayanamsha. No generic
          AI horoscope generation.
        </p>
      </div>
    </div>
  );
}
