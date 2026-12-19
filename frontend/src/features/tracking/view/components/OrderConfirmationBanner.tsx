import { useState } from 'react';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';

interface OrderConfirmationBannerProps {
  docketReference: string;
}

export function OrderConfirmationBanner({ docketReference }: OrderConfirmationBannerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(docketReference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="relative overflow-hidden rounded-xl bg-surface-container-lowest p-space-lg md:p-space-xl shadow-md mb-space-xl border border-border-sand/40">
      <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-secondary-fixed/30 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-space-lg">
        <div className="space-y-space-xs max-w-3xl">
          <div className="flex flex-wrap items-center gap-space-sm mb-space-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-success/10 text-status-success font-label-sm text-label-sm uppercase tracking-wider">
              <MaterialIcon name="check_circle" filled className="text-[15px]" />
              Order Confirmed
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-status-warning/10 text-status-warning font-label-sm text-label-sm uppercase tracking-wider font-semibold">
              <span className="w-2 h-2 rounded-full bg-status-warning animate-ping" />
              In Review by Astrologer
            </span>
            <span className="text-text-muted font-label-sm text-label-sm">
              Standard 4-Hour SLA Delivery
            </span>
          </div>

          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface tracking-tight">
            Order Confirmed &amp; Astrologer Assigned
          </h1>
          <p className="font-body-md text-body-md text-text-muted leading-relaxed">
            Your birth coordinates have entered our computational ephemeris and are currently in
            the sacred hands of our senior Jyotish scholars for authentic manual rectifications.
          </p>
        </div>

        {/* Docket Reference Card */}
        <div className="shrink-0 bg-surface-container-low p-space-md rounded-lg shadow-sm min-w-[280px]">
          <span className="font-label-sm text-label-sm uppercase text-text-muted block mb-1">
            Archival Ledger Reference
          </span>
          <div className="flex items-center justify-between gap-space-sm bg-surface-container-lowest px-3 py-2 rounded-lg">
            <span className="font-title-md text-title-md text-on-surface font-mono tracking-tight select-all">
              {docketReference}
            </span>
            <button
              type="button"
              onClick={handleCopy}
              aria-label="Copy archival ledger reference ID"
              className="text-primary hover:text-primary-container font-label-sm text-label-sm uppercase font-bold tracking-wider px-2.5 py-1 bg-primary-fixed/40 rounded transition-colors"
            >
              {copied ? 'COPIED' : 'Copy'}
            </button>
          </div>
          <div className="flex items-center gap-1.5 mt-2 text-text-muted">
            <MaterialIcon name="verified" className="text-[14px] text-status-success" />
            <span className="font-label-sm text-label-sm">Tamper-evident 256-bit Kundli Hash</span>
          </div>
        </div>
      </div>
    </section>
  );
}
