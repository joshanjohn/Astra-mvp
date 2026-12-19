import { useState } from 'react';
import { Link } from 'react-router-dom';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { QualityRatingWidget } from './QualityRatingWidget';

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
              <span className="font-body-sm text-body-sm line-through text-text-muted">₹2,499</span>
            </div>
          </div>

          <h2 className="font-title-lg text-title-lg text-on-surface">
            1-on-1 Astrologer Consultation
          </h2>

          <p className="font-body-sm text-body-sm text-text-muted leading-relaxed">
            Discuss this exact 12-page report directly with{' '}
            <span className="font-semibold text-on-surface">
              Pt. Shastri &amp; Senior Jyotish Scholars
            </span>
            . Clarify timing for your Q2 2027 transition, verify remedial mantras, and review
            gemstone compatibility.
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
            <li className="flex items-center gap-2">
              <MaterialIcon name="check" className="text-[16px] text-status-success" />
              <span>Audio recording provided within 2 hours</span>
            </li>
          </ul>

          <Link
            to="/orders/tracking"
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg uppercase tracking-wider transition-colors shadow-sm"
          >
            <span>Book 60 Mins Private Session</span>
            <MaterialIcon name="arrow_forward" className="text-[18px]" />
          </Link>

          <div className="flex items-center justify-center gap-2 text-text-muted font-label-sm text-label-sm pt-1">
            <span className="w-2 h-2 rounded-full bg-status-success" />
            <span>3 Scholars available today for Telugu &amp; English</span>
          </div>
        </div>
      </div>

      {/* Daily Personalized Transit Radar */}
      <div className="bg-surface-card rounded-xl p-space-lg shadow-sm space-y-space-sm relative overflow-hidden border border-border-sand/40">
        <div className="flex items-center justify-between">
          <span className="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm font-semibold uppercase tracking-wider">
            Precision Timing
          </span>
          <span className="font-label-sm text-label-sm text-status-success font-bold">
            Just ₹1 / Day
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="font-title-lg text-title-lg text-on-surface">
            Daily Personalized Transit Radar
          </h2>
          <p className="font-headline-sm text-headline-sm text-secondary">
            ₹365 <span className="font-body-sm text-body-sm text-text-muted font-normal">/ year</span>
          </p>
        </div>

        <p className="font-body-sm text-body-sm text-text-muted leading-relaxed">
          Stay ahead of micro Moon transits, personalized Rahu Kalam shifts, and auspicious Vijay
          Muhurats calibrated precisely to your Scorpio Lagna and Mula Nakshatra coordinates.
        </p>

        <div className="p-space-sm rounded-lg bg-surface-container-low space-y-1">
          <div className="flex items-center justify-between text-label-sm">
            <span className="text-text-muted">WhatsApp Delivery:</span>
            <span className="font-semibold text-on-surface">06:00 AM IST Daily</span>
          </div>
          <div className="flex items-center justify-between text-label-sm">
            <span className="text-text-muted">Auspicious Choghadiya:</span>
            <span className="font-semibold text-status-success">Real-time alerts</span>
          </div>
        </div>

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

      {/* Vault Security Badge */}
      <div className="rounded-xl p-space-md bg-surface-container-low space-y-space-xs border border-border-sand/40">
        <div className="flex items-center gap-2 text-on-surface font-semibold text-body-sm">
          <MaterialIcon name="verified_user" className="text-status-success text-[18px]" />
          <span>Astra Vedic Vault 256-Bit Protection</span>
        </div>
        <p className="font-body-sm text-body-sm text-text-muted leading-relaxed">
          This document is cryptographically watermarked with your birth parameters. Unauthorized
          commercial reproduction or mirror-hosting is strictly prohibited under Astra Trust
          Protocol © 2026.
        </p>
      </div>
    </aside>
  );
}
