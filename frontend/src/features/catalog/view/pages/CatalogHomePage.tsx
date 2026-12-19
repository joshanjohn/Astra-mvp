import { useNavigate } from 'react-router-dom';

import { PageShell } from '../../../../components/layout/PageShell';
import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { SectionAccent } from '../../../../components/ui/SectionAccent';
import { useAstraOrder } from '../../../../context/AstraOrderContext';
import { CATALOG_REPORTS, FEATURED_TALAPATRA_REPORT } from '../../../../data/catalogData';
import { ReportProduct } from '../../../../types/astraTypes';
import { usePageMetadata } from '../../../../utils/seoHelper';
import { CatalogReportCard } from '../components/CatalogReportCard';
import { ConsultationUpsellCard } from '../components/ConsultationUpsellCard';
import { FeaturedTalapatraCard } from '../components/FeaturedTalapatraCard';
import { HeroBanner } from '../components/HeroBanner';
import { PrivacyShieldBanner } from '../components/PrivacyShieldBanner';
import { SacredVisualsGrid } from '../components/SacredVisualsGrid';
import { ScholarlyCouncilSection } from '../components/ScholarlyCouncilSection';
import { ShlokaStrip } from '../components/ShlokaStrip';
import { TransitPulseCard } from '../components/TransitPulseCard';

/**
 * Screen 01: Home & Vedic Horoscope Report Catalog.
 */
export function CatalogHomePage() {
  usePageMetadata({
    title: 'Astra | Authentic Vedic Jyotish & Horoscope Reports',
    description:
      'Explore human-reviewed Brihat Parashara and Jaimini Vedic Kundli reports, Career & Marriage ledgers, and 1-on-1 Acharya consultations.',
  });

  const { selectProductForOrder } = useAstraOrder();
  const navigate = useNavigate();

  const handleSelectReport = (product: ReportProduct) => {
    selectProductForOrder(product);
    navigate('/order');
  };

  return (
    <PageShell>
      <div className="flex flex-col w-full">
        <HeroBanner />

        {/* Astrological Chart Reports Catalog */}
        <section className="relative overflow-hidden px-gutter-mobile md:px-margin flex flex-col gap-space-md mb-space-xl max-w-[1280px] w-full mx-auto">
          <SectionAccent variant="leaves" />

          <div className="relative z-10 flex items-center justify-between">
            <div>
              <span className="font-scripture text-label-sm text-primary tracking-widest">
                ॥ प्रामाणिक पत्र संचय ॥
              </span>
              <h2 className="font-title-lg md:font-headline-md text-title-lg md:text-headline-md text-secondary">
                Vedic Horoscope Reports
              </h2>
            </div>
            <div className="flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-full text-text-muted">
              <MaterialIcon name="history_edu" className="text-[14px]" />
              <span className="font-label-sm text-label-sm">Talapatra PDF</span>
            </div>
          </div>

          <div className="relative z-10 flex flex-col gap-space-md">
            <FeaturedTalapatraCard
              product={FEATURED_TALAPATRA_REPORT}
              onSelect={handleSelectReport}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-md md:gap-gutter">
              {CATALOG_REPORTS.map((report) => (
                <CatalogReportCard
                  key={report.id}
                  product={report}
                  onSelect={handleSelectReport}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Consultation & Daily Transit Upsells */}
        <section
          aria-label="Consultations and daily transit alerts"
          className="px-gutter-mobile md:px-margin mb-space-xl max-w-[1280px] w-full mx-auto"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md md:gap-gutter items-stretch">
            <div className="lg:col-span-7">
              <ConsultationUpsellCard />
            </div>
            <div className="lg:col-span-5">
              <TransitPulseCard />
            </div>
          </div>
        </section>

        <ScholarlyCouncilSection />
        <PrivacyShieldBanner />
        <SacredVisualsGrid />
        <ShlokaStrip />
      </div>
    </PageShell>
  );
}
