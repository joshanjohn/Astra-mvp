import { Link } from 'react-router-dom';

import { BrandEmblem } from '../ui/BrandEmblem';

export function SiteFooter() {
  return (
    <footer className="relative z-10 w-full bg-surface-container-low border-t border-border-sand/50">
      <div className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin pt-space-xl md:pt-space-2xl pb-28 md:pb-space-xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-space-xl">
          <div className="md:col-span-2 space-y-space-md md:pr-space-lg">
            <div className="flex items-center gap-space-sm">
              <BrandEmblem size="sm" />
              <span className="font-headline-md text-headline-md tracking-tight text-on-surface">
                Astra
              </span>
            </div>
            <p className="font-body-md text-body-md text-text-muted leading-relaxed">
              Vedic horoscope reports, reviewed by an astrologer before delivery.
            </p>
          </div>

          <div className="space-y-space-sm">
            <h4 className="font-title-md text-title-md text-on-surface uppercase tracking-wider">
              Reports
            </h4>
            <ul className="space-y-space-xs font-body-sm text-body-sm text-text-muted">
              <li>
                <Link to="/order" className="hover:text-primary transition-colors">
                  Order a Report
                </Link>
              </li>
              <li>
                <Link to="/kundali" className="hover:text-primary transition-colors">
                  Free Kundali Generator
                </Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-primary transition-colors">
                  Sample Report
                </Link>
              </li>
              <li>
                <Link to="/orders/tracking" className="hover:text-primary transition-colors">
                  Track Your Order
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-space-lg border-t border-border-sand/60 space-y-space-sm text-text-muted font-body-sm text-body-sm">
          <p className="leading-relaxed">
            <strong>Disclaimer:</strong> Astrology reports are for guidance and reflection. They
            are not a substitute for medical, legal or financial advice.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-space-sm pt-space-sm">
            <p>
              © 2026 Astra.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
