import { Link } from 'react-router-dom';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';

export function ConsultationUpsellCard() {
  return (
    <div className="relative rounded-xl bg-secondary text-on-secondary p-space-lg shadow-md overflow-hidden flex flex-col justify-between gap-space-sm h-full">
      <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-secondary-fixed/10 blur-xl pointer-events-none" />

      <div className="flex flex-col gap-space-sm relative z-10">
        <div className="flex items-center justify-between">
          <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-fixed font-label-sm text-label-sm font-semibold uppercase tracking-wider">
            LIVE AUDIO / VIDEO
          </span>
          <div className="flex items-center gap-1 text-gold-hairline font-label-sm text-label-sm">
            <MaterialIcon name="verified" filled className="text-[16px]" />
            <span>Vetted Acharyas</span>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="font-headline-sm text-headline-sm font-bold">
            1-on-1 Astrologer Consultation
          </h3>
          <p className="font-body-sm text-body-sm text-on-secondary/85">
            60-minute confidential consultation with senior Vedic scholars. Ask direct life
            queries, remedies, and chart rectifications.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 relative z-10">
        <div className="flex flex-col">
          <span className="font-label-sm text-label-sm text-on-secondary/75">
            Special Introduction
          </span>
          <span className="font-headline-sm text-headline-sm font-bold text-on-secondary">
            ₹499{' '}
            <span className="font-body-sm text-body-sm font-normal text-on-secondary/70">
              / 60 mins
            </span>
          </span>
        </div>

        <Link
          to="/orders/tracking"
          className="h-11 px-5 rounded-lg bg-surface-card text-secondary font-label-lg text-label-lg font-bold shadow-sm hover:bg-surface transition-colors flex items-center gap-1.5"
        >
          <span>Book Session</span>
          <MaterialIcon name="videocam" className="text-[16px]" />
        </Link>
      </div>
    </div>
  );
}
