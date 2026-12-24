import { useState } from 'react';
import { Link } from 'react-router-dom';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { QualityRatingWidget } from './QualityRatingWidget';
import { Reveal } from '../../../../components/motion/Reveal';

export function ReportUpgradeSidebar() {
  const [radarSubscribed, setRadarSubscribed] = useState(false);

  return (
    <aside className="lg:col-span-4 space-y-space-lg">
      {/* 1-on-1 Astrologer Consultation Card */}
      <div className="bg-surface-card rounded-xl p-space-lg shadow-sm relative overflow-hidden border border-border-sand/40">
        <div className="space-y-space-sm">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-bold uppercase tracking-wider">
              Recommended Next Step
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-headline-md text-headline-md text-primary">₹499</span>
            </div>
          </div>

          <Reveal as="h2" variant="wipe" className="font-title-lg text-title-lg text-on-surface">
            1-on-1 Astrologer Consultation
          </Reveal>

          <p className="font-body-sm text-body-sm text-text-muted leading-relaxed">
            Talk through this report with an astrologer and ask about anything that is unclear.
          </p>

          <ul className="space-y-2 py-1 font-body-sm text-body-sm text-text-muted">
            <li className="flex items-center gap-2">
              <MaterialIcon name="check" className="text-[16px] text-status-success" />
              <span>60 Minutes live private video/audio session</span>
            </li>
            <li className="flex items-center gap-2">
              <MaterialIcon name="check" className="text-[16px] text-status-success" />
              <span>Custom remedial sankalpa &amp; birth stone advice</span>
            </li>
          </ul>

          <Link
            to="/orders/tracking"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg uppercase tracking-wider transition-colors shadow-sm"
          >
            <span>Book 60 Mins Private Session</span>
            <MaterialIcon name="arrow_forward" className="text-[18px]" />
          </Link>
        </div>
      </div>

      {/* Daily Personalized Transit Radar */}
      <div className="bg-surface-card rounded-xl p-space-lg shadow-sm space-y-space-sm relative overflow-hidden border border-border-sand/40">

        <div className="space-y-1">
          <Reveal as="h2" variant="wipe" className="font-title-lg text-title-lg text-on-surface">
            Daily Personalized Transit Radar
          </Reveal>
          <p className="font-headline-sm text-headline-sm text-secondary">
            ₹365 <span className="font-body-sm text-body-sm text-text-muted font-normal">/ year</span>
          </p>
        </div>

        <p className="font-body-sm text-body-sm text-text-muted leading-relaxed">
          Personalised daily guidance based on your birth chart.
        </p>

        <button
          type="button"
          onClick={() => setRadarSubscribed((prev) => !prev)}
          className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg font-label-lg text-label-lg transition-colors ${
            radarSubscribed
              ? 'bg-status-success text-on-primary'
              : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
          }`}
        >
          <MaterialIcon
            name={radarSubscribed ? 'check_circle' : 'notifications_active'}
            className={`text-[18px] ${radarSubscribed ? 'text-on-primary' : 'text-primary'}`}
          />
          <span>
            {radarSubscribed ? 'Subscribed to Transit Radar' : 'Subscribe for ₹365 / Year'}
          </span>
        </button>
      </div>

      <QualityRatingWidget />
    </aside>
  );
}
