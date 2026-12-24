import { Link } from 'react-router-dom';

import { REPORT_OFFERS, ReportOffer, rupees } from '../../data/offers';
import { reportPath } from '../../seo/routes';
import { MaterialIcon } from '../ui/MaterialIcon';
import { ThaliOllaCard } from '../ui/ThaliOllaCard';
import { OfferImage } from './OfferImage';
import { Reveal } from '../../components/motion/Reveal';

export const REPORT_ICON: Record<ReportOffer['id'], string> = {
  'full-kundli': 'auto_stories',
  'career-business': 'trending_up',
  'love-marriage': 'favorite',
  'financial-wealth': 'savings',
};

export const orderPath = (r: ReportOffer) => `/order?product=${r.id}`;

/** The full report, set apart on palm-leaf paper, with its saving spelled out. */
export function FeaturedReportCard({ headingLevel = 'h3' }: { headingLevel?: 'h2' | 'h3' }) {
  const r = REPORT_OFFERS[0];
  const H = headingLevel;
  return (
    <ThaliOllaCard className="p-space-md md:p-space-lg">
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-space-lg items-center">
        <OfferImage src={r.image} alt={r.imageAlt} fallbackIcon={REPORT_ICON[r.id]} className="w-full aspect-[4/3] rounded-lg" />
        <div className="flex flex-col gap-space-sm">
          <p className="inline-flex items-center gap-1.5 font-label-md text-label-md text-on-primary-fixed-variant">
            <MaterialIcon name="star" className="text-[16px]" />
            Most complete · {r.pages}
          </p>
          <Reveal as={H} variant="wipe" className="font-headline-md text-headline-sm md:text-headline-md text-on-primary-fixed">
            <Link to={reportPath(r)} className="hover:underline underline-offset-4">
              {r.title}
            </Link>
          </Reveal>
          <p className="font-body-editorial text-body-md md:text-body-lg text-on-primary-fixed-variant max-w-[56ch]">{r.promise}</p>
          <ul className="grid sm:grid-cols-2 gap-x-space-md gap-y-1.5 font-body-sm text-body-sm text-on-primary-fixed">
            {r.sections.map((s) => (
              <li key={s.title} className="flex gap-1.5">
                <MaterialIcon name="check" className="text-[18px] text-primary shrink-0" />
                {s.title}
              </li>
            ))}
          </ul>
          <div className="mt-space-sm flex flex-wrap items-center gap-x-space-md gap-y-space-sm">
            <p>
              <span className="font-headline-md text-headline-md text-on-primary-fixed">{rupees(r.price)}</span>{' '}
              <span className="font-body-sm text-body-sm text-on-primary-fixed-variant">
                <s>{rupees(r.worth ?? 0)}</s> for the three topic reports
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                to={orderPath(r)}
                className="inline-flex items-center min-h-[48px] px-6 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold transition-colors"
              >
                Order for {rupees(r.price)}
              </Link>
              <Link
                to={reportPath(r)}
                className="inline-flex items-center min-h-[48px] px-4 rounded-lg text-primary font-label-lg text-label-lg hover:underline underline-offset-4"
              >
                What’s inside
              </Link>
            </div>
          </div>
        </div>
      </div>
    </ThaliOllaCard>
  );
}

export function ReportCard({ report, headingLevel = 'h3' }: { report: ReportOffer; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  return (
    <article className="group flex flex-col bg-surface-card border border-border-sand rounded-xl overflow-hidden">
      <OfferImage
        src={report.image}
        alt={report.imageAlt}
        fallbackIcon={REPORT_ICON[report.id]}
        className="w-full aspect-[16/10]"
      />
      <div className="flex flex-col flex-1 p-space-md lg:p-space-lg">
        <p className="font-label-md text-label-md text-text-muted">{report.pages} · PDF</p>
        <Reveal as={H} variant="wipe" className="mt-1 font-title-lg text-[22px] leading-7 text-on-surface">
          <Link to={reportPath(report)} className="hover:text-primary">
            {report.title}
          </Link>
        </Reveal>
        <p className="mt-1.5 font-body-md text-body-md text-on-surface-variant">{report.promise}</p>
        <p className="mt-space-md font-label-md text-label-md text-on-surface">Answers questions like</p>
        <ul className="mt-1.5 flex-1 space-y-1.5">
          {report.answers.map((a) => (
            <li key={a} className="flex gap-2 font-body-sm text-body-sm text-on-surface-variant">
              <MaterialIcon name="help" className="text-[17px] text-primary/80 shrink-0 mt-px" />
              {a}
            </li>
          ))}
        </ul>
        <div className="mt-space-lg pt-space-md border-t border-border-sand flex flex-wrap items-center justify-between gap-3">
          <span className="font-headline-sm text-headline-sm text-on-surface">{rupees(report.price)}</span>
          <Link
            to={orderPath(report)}
            aria-label={`Order the ${report.title} for ${rupees(report.price)}`}
            className="inline-flex items-center min-h-[44px] px-5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-lg text-label-lg font-semibold transition-colors"
          >
            Order now
          </Link>
        </div>
      </div>
    </article>
  );
}

export function TopicReportGrid({ exclude, headingLevel }: { exclude?: string; headingLevel?: 'h2' | 'h3' }) {
  const reports = REPORT_OFFERS.slice(1).filter((r) => r.id !== exclude);
  // Match the column count to the number of cards so no card is left alone on a row.
  const cols = reports.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2';
  return (
    <div className={`grid grid-cols-1 ${cols} gap-space-md lg:gap-gutter`}>
      {reports.map((r) => (
        <ReportCard key={r.id} report={r} headingLevel={headingLevel} />
      ))}
    </div>
  );
}
