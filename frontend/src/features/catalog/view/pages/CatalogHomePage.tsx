import { PageShell } from '../../../../components/layout/PageShell';
import { usePageMetadata } from '../../../../utils/seoHelper';
import { routeMeta } from '../../../../seo/routes';
import { ClosingSection } from '../components/landing/ClosingSection';
import { HeroSection } from '../components/landing/HeroSection';
import { ProcessSection } from '../components/landing/ProcessSection';
import { ReportsSection } from '../components/landing/ReportsSection';
import { SkySection } from '../components/landing/SkySection';
import { ToolsSection } from '../components/landing/ToolsSection';

/**
 * Landing page: today's Panchang, the free Vedic tools, astrologer-reviewed
 * reports, how a report is delivered, and consultations.
 */
export function CatalogHomePage() {
  usePageMetadata(routeMeta('/'));

  return (
    <PageShell>
        <div className="flex flex-col w-full">
          <HeroSection />
          <ToolsSection />
          <SkySection />
          <ReportsSection />
          <ProcessSection />
          <ClosingSection />
        </div>
    </PageShell>
  );
}
