import { useState } from 'react';

import { PageShell } from '../../../../components/layout/PageShell';
import { useAstraOrder } from '../../../../context/AstraOrderContext';
import {
  D1_DIGNITIES,
  D1_HOUSES,
  D10_DIGNITIES,
  D10_HOUSES,
} from '../../../../data/reportData';
import { usePageMetadata } from '../../../../utils/seoHelper';
import { DashaCycleLedger } from '../components/DashaCycleLedger';
import { DeliveryHeroHeader } from '../components/DeliveryHeroHeader';
import { EssentialDignitiesList } from '../components/EssentialDignitiesList';
import { KundliDiamondChart } from '../components/KundliDiamondChart';
import { LeadershipTakeawayCard } from '../components/LeadershipTakeawayCard';
import { ReportExcerptsCard } from '../components/ReportExcerptsCard';
import { ReportUpgradeSidebar } from '../components/ReportUpgradeSidebar';
import { ScholarVerificationBanner } from '../components/ScholarVerificationBanner';

type ChartDivision = 'd1' | 'd10';

/**
 * Screen 04: Secure Report Delivery & Interactive Kundli Vault.
 */
export function ReportDeliveryPage() {
  usePageMetadata({
    title: 'Your Career & Business Vedic Report | Astra Report Vault',
    description:
      'View your verified 12-page Parashara Vedic Kundli ledger with interactive D-1 Rashi and D-10 Dashamsha charts and Vimshottari Dasha analysis.',
  });

  const { docketReference } = useAstraOrder();
  const [activeChart, setActiveChart] = useState<ChartDivision>('d1');

  const houses = activeChart === 'd1' ? D1_HOUSES : D10_HOUSES;
  const dignities = activeChart === 'd1' ? D1_DIGNITIES : D10_DIGNITIES;

  return (
    <PageShell mobileHeaderTitle="Report Vault">
      <div className="relative w-full overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-primary-fixed/30 blur-3xl pointer-events-none" />
        <div className="absolute top-48 -right-32 w-[30rem] h-[30rem] rounded-full bg-secondary-fixed/40 blur-3xl pointer-events-none" />

        <div className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin py-space-md md:py-space-xl relative z-10">
          <ScholarVerificationBanner docketReference={docketReference} />
          <DeliveryHeroHeader />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
            {/* Diagnostic Reading & Chart Ledger */}
            <div className="lg:col-span-8 space-y-space-lg">
              <section
                aria-labelledby="chart-section-heading"
                className="bg-surface-card rounded-xl p-space-lg shadow-sm space-y-space-md border border-border-sand/40"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-space-md gap-space-sm">
                  <div>
                    <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
                      Diagnostic Reading
                    </span>
                    <h2
                      id="chart-section-heading"
                      className="font-headline-md text-headline-md text-on-surface"
                    >
                      Executive Summary &amp; Celestial Coordinates
                    </h2>
                  </div>

                  {/* D-1 vs D-10 Segmented Pill Switcher */}
                  <div
                    role="tablist"
                    aria-label="Vedic chart division"
                    className="inline-flex p-1 bg-surface-container-low rounded-lg self-start sm:self-auto"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeChart === 'd1'}
                      onClick={() => setActiveChart('d1')}
                      className={
                        activeChart === 'd1'
                          ? 'px-4 py-1.5 rounded-md font-label-sm text-label-sm bg-secondary text-on-secondary shadow-sm transition-all whitespace-nowrap'
                          : 'px-4 py-1.5 rounded-md font-label-sm text-label-sm text-text-muted hover:text-on-surface transition-all whitespace-nowrap'
                      }
                    >
                      D-1 Janma Lagna
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeChart === 'd10'}
                      onClick={() => setActiveChart('d10')}
                      className={
                        activeChart === 'd10'
                          ? 'px-4 py-1.5 rounded-md font-label-sm text-label-sm bg-secondary text-on-secondary shadow-sm transition-all whitespace-nowrap'
                          : 'px-4 py-1.5 rounded-md font-label-sm text-label-sm text-text-muted hover:text-on-surface transition-all whitespace-nowrap'
                      }
                    >
                      D-10 Dashamsha (Career)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-space-md items-center">
                  <div className="md:col-span-7">
                    <KundliDiamondChart
                      houses={houses}
                      chartTitle={
                        activeChart === 'd1'
                          ? 'D-1 Janma Lagna North Indian Diamond Vedic Chart'
                          : 'D-10 Dashamsha Career North Indian Diamond Vedic Chart'
                      }
                    />
                  </div>
                  <div className="md:col-span-5">
                    <EssentialDignitiesList dignities={dignities} />
                  </div>
                </div>
              </section>

              <DashaCycleLedger />
              <LeadershipTakeawayCard />
              <ReportExcerptsCard />
            </div>

            <ReportUpgradeSidebar />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
