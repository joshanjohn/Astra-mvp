import { Link } from 'react-router-dom';

import { FeaturedReportCard, TopicReportGrid } from '../../../../../components/offers/ReportCards';
import { OrnamentBand } from '../../../../../components/sacred/OrnamentBand';
import { MaterialIcon } from '../../../../../components/ui/MaterialIcon';
import { PLANS, rupees } from '../../../../../data/offers';
import { Reveal } from '../../../../../components/motion/Reveal';
import { TextReveal } from '../../../../../components/motion/TextReveal';

export function ReportsSection() {
  const personal = PLANS.find((p) => p.id === 'personal')!;
  return (
    <section
      id="reports"
      aria-labelledby="reports-title"
      className="max-w-[1200px] mx-auto w-full px-gutter-mobile md:px-margin pb-space-2xl scroll-mt-24"
    >
      <OrnamentBand variant="beads" className="mb-space-2xl opacity-60" />
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-xl">
        <div className="max-w-[60ch]">
          <TextReveal as="h2" id="reports-title" className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-secondary">
            Reports reviewed by an astrologer
          </TextReveal>
          <Reveal as="p" delay={180} className="mt-space-sm font-body-lg text-body-md md:text-body-lg text-on-surface-variant">
            Written from your birth chart, checked by an astrologer, and emailed as a PDF, usually within 2–4 hours.
          </Reveal>
        </div>
        <Link
          to="/pricing"
          className="shrink-0 inline-flex items-center gap-1.5 font-label-lg text-label-lg text-primary hover:underline underline-offset-4"
        >
          All prices and plans
          <MaterialIcon name="arrow_forward" className="text-[18px]" />
        </Link>
      </div>

      <FeaturedReportCard />
      <div className="mt-space-lg">
        <TopicReportGrid />
      </div>

      <div className="mt-space-xl flex flex-col sm:flex-row sm:items-center justify-between gap-space-md rounded-xl border border-gold-hairline/70 bg-surface-card px-space-lg py-space-md">
        <p className="font-body-md text-body-md text-on-surface">
          <strong className="font-semibold">Follow your own chart all year.</strong> Personal forecasts from your birth chart
          for {rupees(personal.price)} a year, about ₹1 a day.
        </p>
        <Link
          to="/pricing#plans"
          className="shrink-0 inline-flex items-center min-h-[44px] px-5 rounded-lg border border-primary text-primary hover:bg-primary hover:text-on-primary font-label-lg text-label-lg font-semibold transition-colors"
        >
          See plans
        </Link>
      </div>
    </section>
  );
}
