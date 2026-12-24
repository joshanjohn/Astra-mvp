import { Link } from 'react-router-dom';

import { PageShell } from '../../../../components/layout/PageShell';
import { Assurances } from '../../../../components/offers/Assurances';
import { FaqList } from '../../../../components/offers/FaqList';
import { PlanCards } from '../../../../components/offers/PlanCards';
import { PlanComparison } from '../../../../components/offers/PlanComparison';
import { FeaturedReportCard, TopicReportGrid } from '../../../../components/offers/ReportCards';
import { OrnamentBand } from '../../../../components/sacred/OrnamentBand';
import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { PRICING_FAQ } from '../../../../data/offers';
import { routeMeta } from '../../../../seo/routes';
import { usePageMetadata } from '../../../../utils/seoHelper';
import { ConsultationBand } from '../components/ConsultationBand';
import { PageSection } from '../components/PageSection';
import { Reveal } from '../../../../components/motion/Reveal';
import { TextReveal } from '../../../../components/motion/TextReveal';

const JUMPS = [
  ['plans', 'Yearly plans'],
  ['reports', 'One-time reports'],
  ['consultation', 'Consultation'],
  ['compare', 'Compare plans'],
  ['questions', 'Questions'],
] as const;

export function PricingPage() {
  usePageMetadata(routeMeta('/pricing'));

  return (
    <PageShell mobileHeaderTitle="Pricing">
      <div className="relative max-w-[1200px] mx-auto px-gutter-mobile md:px-margin pt-space-lg md:pt-space-xl">
        <OrnamentBand variant="lattice" orientation="vertical" className="hidden 2xl:block absolute -left-12 top-8 bottom-8 opacity-25" />
        <OrnamentBand variant="lattice" orientation="vertical" className="hidden 2xl:block absolute -right-12 top-8 bottom-8 opacity-25" />

        <header className="max-w-[60ch] pb-space-lg">
          <TextReveal as="h1" className="font-display-lg text-[40px] leading-[1.1] md:text-[56px] text-secondary">Prices and plans</TextReveal>
          <Reveal as="p" delay={180} className="mt-space-sm font-body-lg text-body-md md:text-body-lg text-on-surface-variant">
            Start free, follow your own chart all year, or order a single report. Every paid report is checked by an
            astrologer before you get it.
          </Reveal>
        </header>

        <nav aria-label="On this page" className="no-scrollbar flex gap-1.5 overflow-x-auto -mx-gutter-mobile px-gutter-mobile md:mx-0 md:px-0 pb-space-xl">
          {JUMPS.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="shrink-0 px-3.5 py-1.5 rounded-full bg-surface-container-low text-on-surface-variant hover:text-primary font-label-md text-label-md whitespace-nowrap"
            >
              {label}
            </a>
          ))}
        </nav>

        <PageSection
          id="plans"
          divider={false}
          title="Yearly plans"
          intro="Personal follows your own birth chart all year for about ₹1 a day. Complete adds your full report and an hour with an astrologer."
        >
          <PlanCards />
          <p className="mt-space-lg font-body-sm text-body-sm text-text-muted">
            Prices in Indian rupees. Paid plans run for one year from the day you join.
          </p>
          <div className="mt-space-xl">
            <Assurances />
          </div>
        </PageSection>

        <PageSection
          id="reports"
          title="One-time reports"
          intro="A PDF written from your birth chart, checked by an astrologer and emailed to you, usually within 2–4 hours."
        >
          <FeaturedReportCard />
          <div className="mt-space-lg">
            <TopicReportGrid />
          </div>
          <p className="mt-space-lg font-body-md text-body-md text-on-surface-variant">
            Not sure yet?{' '}
            <Link to="/report" className="text-primary underline underline-offset-4">
              Look through a sample report
            </Link>{' '}
            first.
          </p>
        </PageSection>

        <PageSection id="consultation" title="Consultation">
          <ConsultationBand />
        </PageSection>

        <PageSection id="compare" title="Compare plans">
          <PlanComparison />
        </PageSection>

        <PageSection id="questions" title="Questions before you buy">
          <FaqList items={PRICING_FAQ} />
        </PageSection>

        <section aria-labelledby="start-title" className="pb-space-2xl">
          <div className="bg-night text-night-ivory rounded-xl px-space-lg py-space-xl md:px-space-2xl flex flex-col lg:flex-row lg:items-center gap-space-lg justify-between">
            <div className="max-w-[48ch]">
              <TextReveal as="h2" id="start-title" className="font-headline-md text-headline-sm md:text-headline-md">
                See what your sign says today
              </TextReveal>
              <Reveal as="p" delay={180} className="mt-space-sm font-body-md text-body-md text-night-ivory/80">
                Your Moon-sign horoscope is free. Upgrade when you want forecasts from your own chart.
              </Reveal>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/horoscope"
                className="inline-flex items-center gap-2 whitespace-nowrap min-h-[48px] px-6 rounded-lg bg-gold-hairline text-night hover:bg-night-ivory font-label-lg text-label-lg font-semibold"
              >
                <MaterialIcon name="wb_twilight" className="text-[20px]" />
                Read my horoscope
              </Link>
              <Link
                to="/order?plan=personal"
                className="inline-flex items-center whitespace-nowrap min-h-[48px] px-6 rounded-lg border border-night-ivory/40 hover:border-night-ivory font-label-lg text-label-lg"
              >
                Choose Personal
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
