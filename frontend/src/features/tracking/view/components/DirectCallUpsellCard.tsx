import { useState } from 'react';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { Reveal } from '../../../../components/motion/Reveal';

export function DirectCallUpsellCard() {
  const [booked, setBooked] = useState(false);

  return (
    <section
      aria-labelledby="upsell-heading"
      className="rounded-xl p-space-lg shadow-xl relative overflow-hidden bg-secondary text-on-secondary"
    >
      {/* Subtle Decorative Kundli Wheel Geometry */}
      <div
        aria-hidden="true"
        className="absolute -right-12 -bottom-12 w-48 h-48 opacity-10 pointer-events-none"
      >
        <svg className="w-full h-full stroke-current fill-none stroke-1" viewBox="0 0 100 100">
          <rect height="80" width="80" x="10" y="10" />
          <line x1="10" x2="90" y1="10" y2="90" />
          <line x1="10" x2="90" y1="90" y2="10" />
          <polygon points="50,10 90,50 50,90 10,50" />
        </svg>
      </div>

      <div className="relative z-10 space-y-space-md">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-status-warning text-on-surface font-label-sm text-label-sm font-bold uppercase tracking-wider">
            <MaterialIcon name="local_fire_department" className="text-[14px]" />
            Save ₹300 • Exclusive Order Add-on
          </span>
          <span className="font-label-sm text-label-sm text-secondary-fixed opacity-90 uppercase">
            Limited Window
          </span>
        </div>

        <Reveal as="h2" variant="wipe" id="upsell-heading" className="font-headline-md text-headline-md text-on-secondary leading-snug">
          Want to speak directly with an astrologer?
        </Reveal>

        <div className="flex items-center gap-space-md p-space-sm rounded-lg bg-on-secondary/10 backdrop-blur-sm">
          <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 relative">
            <img
              src="/images/astrologer-rk-shastri-study.jpg"
              alt="Pt. R. K. Shastri reading ancient birth charts in study"
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-status-success ring-2 ring-secondary" />
          </div>
          <div>
            <span className="block font-title-md text-title-md font-bold text-on-secondary">
              Pt. R. K. Shastri
            </span>
            <span className="font-body-sm text-body-sm text-secondary-fixed">
              Already reading your chart. Skip the 7-day public queue.
            </span>
          </div>
        </div>

        <p className="font-body-md text-body-md text-secondary-fixed-dim leading-relaxed">
          Get immediate personal clarity on career shifts, remedy timings, and partnership
          compatibility right after your 38-page report arrives.
        </p>

        <div className="pt-space-xs space-y-space-sm">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-headline-lg text-headline-lg font-bold text-on-secondary leading-none">
              ₹499
            </span>
            <span className="line-through text-secondary-fixed-dim text-title-md font-sans">
              ₹799
            </span>
            <span className="text-status-warning font-label-sm text-label-sm uppercase font-semibold">
              Special Post-Checkout Price
            </span>
          </div>

          <button
            type="button"
            onClick={() => setBooked(true)}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider font-bold shadow-md hover:bg-primary-container transition-all"
          >
            {booked ? (
              <>
                <MaterialIcon name="check_circle" className="text-[18px]" />
                <span>Priority Slot Reserved (₹499)</span>
              </>
            ) : (
              <>
                <span>Book 60-Min Consultation (₹499)</span>
                <MaterialIcon name="arrow_forward" className="text-[18px]" />
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-4 text-secondary-fixed text-label-sm font-label-sm pt-1">
            <span className="flex items-center gap-1">
              <MaterialIcon name="call" className="text-[14px]" />
              Private Phone / Zoom
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <MaterialIcon name="videocam" className="text-[14px]" />
              Recording Provided
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
