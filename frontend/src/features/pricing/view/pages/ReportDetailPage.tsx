import { Link, Navigate, useParams } from 'react-router-dom';

import { PageShell } from '../../../../components/layout/PageShell';
import { Assurances } from '../../../../components/offers/Assurances';
import { FaqList } from '../../../../components/offers/FaqList';
import { OfferImage } from '../../../../components/offers/OfferImage';
import { FeaturedReportCard, orderPath, REPORT_ICON, TopicReportGrid } from '../../../../components/offers/ReportCards';
import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { PLANS, PRICING_FAQ, REPORT_OFFERS, rupees } from '../../../../data/offers';
import { reportPath, routeMeta } from '../../../../seo/routes';
import { usePageMetadata } from '../../../../utils/seoHelper';
import { PageSection } from '../components/PageSection';
import { Reveal } from '../../../../components/motion/Reveal';
import { TextReveal } from '../../../../components/motion/TextReveal';

const STEPS = [
  { icon: 'edit_calendar', title: 'Share your birth details', text: 'Date, time and place of birth. Any city or village works.' },
  { icon: 'verified', title: 'An astrologer checks it', text: 'Your chart is calculated, the report drafted, then read and approved by an astrologer.' },
  { icon: 'mail', title: 'Get your PDF', text: 'It arrives by email, usually within 2–4 hours, ready to read or print.' },
];

export function ReportDetailPage() {
  const { slug } = useParams();
  const report = REPORT_OFFERS.find((r) => r.slug === slug);
  const meta = routeMeta(report ? reportPath(report) : '/pricing');
  usePageMetadata(meta);
  if (!report) return <Navigate to="/pricing#reports" replace />;

  const complete = PLANS.find((p) => p.id === 'complete')!;
  const isFull = report.id === 'full-kundli';

  return (
    <PageShell mobileHeaderTitle={report.title} showBackButton>
      <div className="max-w-[1200px] mx-auto px-gutter-mobile md:px-margin pt-space-md md:pt-space-lg pb-28 lg:pb-0">
        <nav aria-label="Breadcrumb" className="pb-space-md">
          <ol className="flex flex-wrap items-center gap-1 font-body-sm text-body-sm text-text-muted">
            <li>
              <Link to="/" className="hover:text-primary">Home</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to="/pricing" className="hover:text-primary">Pricing</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-on-surface">{report.title}</li>
          </ol>
        </nav>

        <header className="grid grid-cols-1 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] gap-space-lg lg:gap-space-2xl items-center pb-space-2xl">
          <div>
            <p className="font-label-md text-label-md text-text-muted">{report.pages} · PDF · reviewed by an astrologer</p>
            <TextReveal as="h1" className="mt-space-xs font-display-lg text-[40px] leading-[1.1] md:text-[54px] text-secondary">{report.title}</TextReveal>
            <Reveal as="p" delay={180} className="mt-space-md font-body-editorial text-[20px] leading-8 text-on-surface max-w-[52ch]">{report.promise}</Reveal>
            <div className="mt-space-lg flex flex-wrap items-center gap-space-md">
              <p>
                <span className="font-display-lg text-[44px] leading-none text-on-surface">{rupees(report.price)}</span>
                {report.worth && (
                  <span className="ml-2 font-body-sm text-body-sm text-text-muted">
                    <s>{rupees(report.worth)}</s> for the three topic reports
                  </span>
                )}
              </p>
              <Link
                to={orderPath(report)}
                className="inline-flex items-center gap-2 min-h-[52px] px-7 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg font-semibold transition-colors"
              >
                Order my report
                <MaterialIcon name="arrow_forward" className="text-[20px]" />
              </Link>
            </div>
            <p className="mt-space-sm font-body-sm text-body-sm text-text-muted">
              Usually ready in 2–4 hours · English, Hindi or Telugu
            </p>
          </div>
          <OfferImage
            src={report.image}
            alt={report.imageAlt}
            fallbackIcon={REPORT_ICON[report.id]}
            eager
            className="w-full aspect-[4/3] rounded-xl shadow-[0_20px_50px_-24px_rgba(68,42,14,0.45)]"
          />
        </header>

        <PageSection id="answers" title="Questions this report answers">
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-space-md md:gap-gutter">
            {report.answers.map((a, i) => (
              <Reveal as="li" key={a} delay={i * 90} className="thali-olla rounded-xl p-space-lg font-body-editorial text-body-lg text-on-primary-fixed">
                <MaterialIcon name="format_quote" className="text-[26px] text-primary/70" />
                <p className="mt-1">{a}</p>
              </Reveal>
            ))}
          </ul>
        </PageSection>

        <PageSection id="inside" title="What’s inside" intro={`${report.sections.length} chapters, written for you and checked by an astrologer.`}>
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-x-gutter gap-y-space-lg">
            {report.sections.map((s, i) => (
              <Reveal as="li" key={s.title} delay={(i % 2) * 90} className="flex gap-space-md">
                <span className="w-10 h-10 shrink-0 rounded-[50%] border border-gold-hairline flex items-center justify-center font-headline-sm text-[18px] text-primary">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-title-lg text-[20px] leading-7 text-on-surface">{s.title}</h3>
                  <p className="mt-0.5 font-body-md text-body-md text-on-surface-variant">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
          {report.note && (
            <p className="mt-space-lg flex gap-2 font-body-sm text-body-sm text-text-muted max-w-[70ch]">
              <MaterialIcon name="info" className="text-[18px] shrink-0" />
              {report.note}
            </p>
          )}
          <p className="mt-space-lg">
            <Link to="/report" className="inline-flex items-center gap-1.5 font-label-lg text-label-lg text-primary hover:underline underline-offset-4">
              <MaterialIcon name="menu_book" className="text-[20px]" />
              See a sample report
            </Link>
          </p>
        </PageSection>

        <PageSection id="how" title="How it works">
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-space-lg md:gap-gutter">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={i * 90} className="flex flex-col gap-2">
                <span className="flex items-center gap-2 font-label-md text-label-md text-text-muted">
                  <MaterialIcon name={s.icon} className="text-[22px] text-primary" />
                  Step {i + 1}
                </span>
                <h3 className="font-title-lg text-[20px] leading-7 text-on-surface">{s.title}</h3>
                <p className="font-body-md text-body-md text-on-surface-variant">{s.text}</p>
              </Reveal>
            ))}
          </ol>
          <div className="mt-space-xl">
            <Assurances />
          </div>
        </PageSection>

        <PageSection
          id="more"
          title={isFull ? 'Only need one area?' : 'Want the whole picture?'}
          intro={
            isFull
              ? 'Each topic report goes deeper into a single area of life.'
              : `The Full Horoscope Report covers career, love and money together for ${rupees(REPORT_OFFERS[0].price)}.`
          }
        >
          {isFull ? <TopicReportGrid /> : <FeaturedReportCard />}
          <div className="mt-space-lg flex flex-col sm:flex-row sm:items-center gap-space-sm justify-between rounded-xl bg-night text-night-ivory px-space-lg py-space-md">
            <p className="font-body-md text-body-md">
              <strong className="font-semibold">Complete plan, {rupees(complete.price)}/year:</strong> the Full Horoscope Report, a
              60-minute consultation and personal forecasts all year.
            </p>
            <Link
              to="/pricing#plans"
              className="shrink-0 inline-flex items-center min-h-[44px] px-5 rounded-lg bg-gold-hairline text-night hover:bg-night-ivory font-label-lg text-label-lg font-semibold"
            >
              Compare plans
            </Link>
          </div>
        </PageSection>

        <PageSection id="questions" title="Questions">
          <FaqList items={PRICING_FAQ.slice(2, 6)} />
        </PageSection>
      </div>

      {/* Price and order button always in reach on phones */}
      <div className="lg:hidden fixed inset-x-0 bottom-[64px] z-40 px-gutter-mobile pb-2">
        <div className="max-w-[720px] mx-auto flex items-center justify-between gap-3 rounded-xl bg-surface-card/95 backdrop-blur border border-border-sand shadow-lg px-4 py-2.5">
          <div className="min-w-0">
            <p className="font-label-md text-label-md text-on-surface truncate">{report.title}</p>
            <p className="font-headline-sm text-[20px] leading-6 text-on-surface">{rupees(report.price)}</p>
          </div>
          <Link
            to={orderPath(report)}
            className="shrink-0 inline-flex items-center min-h-[44px] px-5 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg font-semibold"
          >
            Order now
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
