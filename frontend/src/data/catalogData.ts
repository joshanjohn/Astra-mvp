import { ReportProduct } from '../types/astraTypes';
import { REPORT_OFFERS, ReportOffer } from './offers';

/** Order-form view of the reports. Copy and prices come from `offers.ts`. */
const BADGE: Record<ReportOffer['id'], { badge: string; icon: string }> = {
  'full-kundli': { badge: 'Career, love, money + 25 years', icon: 'workspace_premium' },
  'career-business': { badge: 'Career timing', icon: 'trending_up' },
  'love-marriage': { badge: 'Marriage timing', icon: 'favorite_border' },
  'financial-wealth': { badge: 'Money timing', icon: 'savings' },
};

const toProduct = (o: ReportOffer): ReportProduct => ({
  id: o.id,
  slug: o.slug,
  title: o.title,
  shortBadge: BADGE[o.id].badge,
  editionLabel: o.pages,
  price: o.price,
  summary: o.promise,
  iconName: BADGE[o.id].icon,
  ctaLabel: `Order ${o.title}`,
  highlights: o.answers,
  featured: o.featured,
});

export const FEATURED_TALAPATRA_REPORT: ReportProduct = toProduct(REPORT_OFFERS[0]);
export const CATALOG_REPORTS: ReportProduct[] = REPORT_OFFERS.slice(1).map(toProduct);
export const ALL_REPORTS: ReportProduct[] = [FEATURED_TALAPATRA_REPORT, ...CATALOG_REPORTS];
