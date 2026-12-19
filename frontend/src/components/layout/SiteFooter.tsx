import { Link } from 'react-router-dom';

import { BrandEmblem } from '../ui/BrandEmblem';
import { MaterialIcon } from '../ui/MaterialIcon';

export function SiteFooter() {
  return (
    <footer className="relative z-10 w-full bg-surface-container-low border-t border-border-sand/50">
      <div className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin pt-space-xl md:pt-space-2xl pb-28 md:pb-space-xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-gutter mb-space-xl">
          <div className="md:col-span-2 space-y-space-md md:pr-space-lg">
            <div className="flex items-center gap-space-sm">
              <BrandEmblem size="sm" />
              <span className="font-headline-md text-headline-md tracking-tight text-on-surface">
                Astra Council of Vedic Astrometry
              </span>
            </div>
            <p className="font-body-md text-body-md text-text-muted leading-relaxed">
              An institute dedicated to mathematical Jyotish Siddhanta and authoritative Parashari
              interpretation. Governed by credentialed traditional scholars practicing
              ephemeris-calibrated astrological assessment.
            </p>
            <div className="flex items-center gap-space-sm text-text-muted">
              <MaterialIcon name="workspace_premium" className="text-[18px] text-gold-hairline" />
              <span className="font-label-sm text-label-sm uppercase tracking-wide">
                Certified by Vedic Vidya Parishad &amp; National Astronomical Registry
              </span>
            </div>
          </div>

          <div className="space-y-space-sm">
            <h4 className="font-title-md text-title-md text-on-surface uppercase tracking-wider">
              Scholarly Consultations
            </h4>
            <ul className="space-y-space-xs font-body-sm text-body-sm text-text-muted">
              <li>
                <Link to="/order" className="hover:text-primary transition-colors">
                  Janam Kundli Deep Audit
                </Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-primary transition-colors">
                  Dasha-Bhukti Predictive Ledger
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-primary transition-colors">
                  Muhoorta &amp; Celestial Auspices
                </Link>
              </li>
              <li>
                <Link to="/orders/tracking" className="hover:text-primary transition-colors">
                  Senior Jyotishi Direct Session
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-space-sm">
            <h4 className="font-title-md text-title-md text-on-surface uppercase tracking-wider">
              Privacy &amp; Protocol
            </h4>
            <ul className="space-y-space-xs font-body-sm text-body-sm text-text-muted">
              <li>
                <span className="inline-flex items-center gap-1">
                  <MaterialIcon name="lock" className="text-[14px] text-status-success" />
                  DPDP Act 2023 Compliant
                </span>
              </li>
              <li>Strict Ephemeral Coordinates Policy</li>
              <li>Non-Commercial Birth Record Vault</li>
              <li>
                <Link to="/report" className="hover:text-primary transition-colors">
                  Ethical Astrological Charter
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-space-lg border-t border-border-sand/60 space-y-space-sm text-text-muted font-body-sm text-body-sm">
          <p className="leading-relaxed">
            <strong>Scholarly Disclaimer:</strong> Jyotish readings are spiritual diagnostic
            frameworks rooted in classical astronomical calculation models. Guidance is contemplative
            and consultative; it does not substitute professional medical, legal, or licensed
            financial counsel.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-space-sm pt-space-sm">
            <p>
              © 2026 Astra Jyotish Portal. All celestial rights reserved. Encrypted with 256-bit
              archival grade security.
            </p>
            <div className="flex items-center gap-space-md">
              <Link to="/" className="hover:text-on-surface transition-colors font-label-sm text-label-sm">
                Terms of Service
              </Link>
              <Link to="/" className="hover:text-on-surface transition-colors font-label-sm text-label-sm">
                Privacy &amp; DPDP Shield
              </Link>
              <Link to="/report" className="hover:text-on-surface transition-colors font-label-sm text-label-sm">
                Editorial Standards
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
