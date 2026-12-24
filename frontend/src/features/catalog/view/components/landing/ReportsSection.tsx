import { Link } from 'react-router-dom';

import { Reveal } from '../../../../../components/motion/Reveal';
import { TextReveal } from '../../../../../components/motion/TextReveal';
import { FeaturedReportCard, TopicReportGrid } from '../../../../../components/offers/ReportCards';
import { PLANS, rupees } from '../../../../../data/offers';

export function ReportsSection() {
  const personal = PLANS.find((p) => p.id === 'personal')!;
  return (
    <section
      id="reports"
      aria-labelledby="reports-title"
      className="max-w-[1280px] mx-auto w-full px-gutter-mobile md:px-margin py-space-2xl md:py-24 scroll-mt-16"
    >
      <TextReveal
        as="h2"
        id="reports-title"
        className="font-headline-lg text-[32px] leading-10 md:text-[44px] md:leading-[52px] text-secondary max-w-[20ch]"
      >
        Reports reviewed by an astrologer
      </TextReveal>
      <Reveal as="p" delay={180} className="mt-space-sm mb-space-xl font-body-lg text-[18px] leading-7 md:text-body-lg text-on-surface-variant max-w-[58ch]">
        Written from your birth chart, checked by an astrologer, and emailed as a PDF, usually within 2–4 hours.
      </Reveal>

      <FeaturedReportCard />
      <div className="mt-space-2xl">
        <TopicReportGrid />
      </div>

      <div className="mt-space-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-space-md border-y border-gold-hairline/40 py-space-lg">
        <p className="font-body-lg text-[18px] leading-7 text-on-surface max-w-[60ch]">
          Follow your own chart all year with personal forecasts for {rupees(personal.price)}, about ₹1 a day.
        </p>
        <Link
          to="/pricing"
          className="shrink-0 inline-flex items-center justify-center min-h-[48px] px-6 rounded-lg border border-primary text-primary hover:bg-primary hover:text-on-primary font-label-lg text-label-lg transition-colors"
        >
          See prices and plans
        </Link>
      </div>
    </section>
  );
}
