import { Link } from 'react-router-dom';

import { LotusMoulding } from '../sacred/Ornaments';
import { BrandEmblem } from '../ui/BrandEmblem';
import { Reveal } from '../../components/motion/Reveal';

const FOOTER_COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: 'Reports',
    links: [
      ['/pricing', 'Prices and plans'],
      ['/reports/full-horoscope-report', 'Full Horoscope Report'],
      ['/reports/career-report', 'Career & Business'],
      ['/reports/love-marriage-report', 'Love & Marriage'],
      ['/reports/money-wealth-report', 'Money & Wealth'],
      ['/report', 'Sample report'],
      ['/orders/tracking', 'Track my order'],
    ],
  },
  {
    title: 'Free tools',
    links: [
      ['/horoscope', 'Horoscope'],
      ['/kundali', 'Birth chart (Kundali)'],
      ['/panchang', 'Panchang calendar'],
      ['/muhurat', 'Auspicious times'],
      ['/matching', 'Compatibility'],
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative z-10 w-full bg-night">
      <LotusMoulding />
      <div className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin pt-space-xl md:pt-space-2xl pb-28 md:pb-space-xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter mb-space-xl">
          <div className="space-y-space-md md:pr-space-lg">
            <div className="flex items-center gap-space-sm">
              <BrandEmblem size="sm" />
              <span className="font-headline-md text-headline-md text-on-surface">
                Astra
              </span>
            </div>
            <p className="font-body-md text-body-md text-text-muted leading-relaxed">
              Vedic horoscope reports, reviewed by an astrologer before delivery.
            </p>
          </div>

          <nav aria-label="Footer" className="md:col-span-2 grid grid-cols-2 gap-gutter">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.title} className="space-y-space-sm">
                <Reveal as="h2" variant="wipe" className="font-title-md text-title-md text-on-surface">{col.title}</Reveal>
                <ul className="font-body-md text-body-md text-on-surface-variant">
                  {col.links.map(([to, label]) => (
                    <li key={to}>
                      <Link to={to} className="link-draw inline-block py-1.5 hover:text-primary">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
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
