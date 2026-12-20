/**
 * Search and answer-engine metadata for every public route, in one place.
 *
 * The app reads it at runtime (`usePageMetadata`) and `scripts/prerender.ts`
 * reads it at build time to write a real HTML file per route: title,
 * description, canonical, Open Graph, JSON-LD and a plain-HTML summary of the
 * page inside #root that React replaces on load. Crawlers and AI assistants
 * that don't run JavaScript still get the facts (prices, what each report
 * covers, answers to common questions).
 *
 * Imports carry `.ts` extensions so Node can load this file directly.
 */
import {
  ASSURANCES,
  CONSULTATION,
  PLANS,
  PRICING_FAQ,
  REPORT_OFFERS,
  rupees,
} from '../data/offers.ts';
import type { ReportOffer } from '../data/offers.ts';

export const SITE = {
  url: 'https://astra-mvp.joshanjohn2003.workers.dev',
  name: 'Astra',
  tagline: 'Vedic astrology reports reviewed by an astrologer',
  image: '/images/og/astra-og.jpg',
  logo: '/images/surya-emblem.png',
  locale: 'en_IN',
};

export const SIGNS = [
  ['aries', 'Aries', 'Mesha'],
  ['taurus', 'Taurus', 'Vrishabha'],
  ['gemini', 'Gemini', 'Mithuna'],
  ['cancer', 'Cancer', 'Karka'],
  ['leo', 'Leo', 'Simha'],
  ['virgo', 'Virgo', 'Kanya'],
  ['libra', 'Libra', 'Tula'],
  ['scorpio', 'Scorpio', 'Vrishchika'],
  ['sagittarius', 'Sagittarius', 'Dhanu'],
  ['capricorn', 'Capricorn', 'Makara'],
  ['aquarius', 'Aquarius', 'Kumbha'],
  ['pisces', 'Pisces', 'Meena'],
] as const;

export type JsonLd = Record<string, unknown>;

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  image?: string;
  /** Private or transactional pages stay out of search. */
  noindex?: boolean;
  jsonLd?: JsonLd[];
  /** Plain HTML summary for crawlers; React replaces it on load. */
  html?: string;
  /** Sitemap priority 0–1; omitted for noindex pages. */
  priority?: number;
}

const abs = (p: string) => (p.startsWith('http') ? p : `${SITE.url}${p}`);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const list = (items: string[]) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
const link = (href: string, text: string) => `<a href="${href}">${esc(text)}</a>`;

const ORG_ID = `${SITE.url}/#organization`;

const organization: JsonLd = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE.name,
  url: SITE.url,
  logo: abs(SITE.logo),
  description: 'Astra makes Vedic birth charts and horoscopes, and sells astrology reports that a qualified astrologer reviews before delivery.',
  areaServed: 'IN',
  knowsLanguage: ['en', 'hi', 'te'],
};

const website: JsonLd = {
  '@type': 'WebSite',
  '@id': `${SITE.url}/#website`,
  name: SITE.name,
  url: SITE.url,
  inLanguage: 'en-IN',
  publisher: { '@id': ORG_ID },
};

const breadcrumbs = (items: [string, string][]): JsonLd => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
});

const faqPage = (faq: { q: string; a: string }[]): JsonLd => ({
  '@type': 'FAQPage',
  mainEntity: faq.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

const offer = (price: number, path: string, extra: JsonLd = {}): JsonLd => ({
  '@type': 'Offer',
  price: String(price),
  priceCurrency: 'INR',
  availability: 'https://schema.org/InStock',
  url: abs(path),
  seller: { '@id': ORG_ID },
  ...extra,
});

const freeTool = (name: string, path: string): JsonLd[] => [
  {
    '@type': 'WebApplication',
    name,
    url: abs(path),
    applicationCategory: 'LifestyleApplication',
    operatingSystem: 'Any (web browser)',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    publisher: { '@id': ORG_ID },
  },
  breadcrumbs([
    ['Home', '/'],
    [name, path],
  ]),
];

export const reportPath = (r: Pick<ReportOffer, 'slug'>) => `/reports/${r.slug}`;

const reportProduct = (r: ReportOffer): JsonLd => ({
  '@type': 'Product',
  name: r.title,
  description: `${r.promise} ${r.pages}, PDF, reviewed by an astrologer.`,
  image: abs(r.image),
  brand: { '@id': ORG_ID },
  category: 'Astrology report',
  offers: offer(r.price, reportPath(r)),
});

const planProduct = (p: (typeof PLANS)[number]): JsonLd => ({
  '@type': 'Product',
  name: `Astra ${p.name} plan`,
  description: `${p.pitch} ${p.includes.join('. ')}.`,
  brand: { '@id': ORG_ID },
  offers: offer(p.price, '/pricing', {
    priceSpecification: {
      '@type': 'UnitPriceSpecification',
      price: String(p.price),
      priceCurrency: 'INR',
      billingDuration: 'P1Y',
      unitText: 'year',
    },
  }),
});

const FAQ_HTML = (faq: { q: string; a: string }[]) =>
  `<h2>Common questions</h2>${faq.map(({ q, a }) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}`;

const ASSURANCE_HTML = `<h2>What every report includes</h2>${list(ASSURANCES.map((a) => `${a.title}: ${a.text}`))}`;

const reportRoute = (r: ReportOffer): RouteMeta => ({
  path: reportPath(r),
  title: `${r.title} (${rupees(r.price)}) – Vedic astrology report | Astra`,
  description: `${r.promise} ${r.pages} PDF from your birth chart, reviewed by an astrologer and delivered in 2–4 hours. ${rupees(r.price)}.`,
  image: r.image,
  priority: 0.9,
  jsonLd: [
    reportProduct(r),
    breadcrumbs([
      ['Home', '/'],
      ['Pricing', '/pricing'],
      [r.title, reportPath(r)],
    ]),
    faqPage(PRICING_FAQ.slice(2, 6)),
  ],
  html: [
    `<h1>${esc(r.title)}</h1>`,
    `<p>${esc(r.promise)} ${esc(r.pages)}, PDF. Price ${rupees(r.price)}.</p>`,
    `<h2>Questions this report answers</h2>${list(r.answers)}`,
    `<h2>What is inside</h2>${r.sections.map((s) => `<h3>${esc(s.title)}</h3><p>${esc(s.text)}</p>`).join('')}`,
    r.note ? `<p>${esc(r.note)}</p>` : '',
    ASSURANCE_HTML,
    `<p>${link(`/order?product=${r.id}`, `Order the ${r.title} for ${rupees(r.price)}`)} · ${link('/pricing', 'See all prices and plans')} · ${link('/report', 'See a sample report')}</p>`,
  ].join(''),
});

const signRoute = ([key, name, sanskrit]: (typeof SIGNS)[number]): RouteMeta => ({
  path: `/horoscope/${key}`,
  title: `${name} Horoscope Today, This Week, Month & Year | Astra`,
  description: `${name} (${sanskrit}) Vedic horoscope by Moon sign: health, finance, love and career for today, tomorrow, this week, this month and this year, with simple scores.`,
  priority: 0.8,
  jsonLd: [
    breadcrumbs([
      ['Home', '/'],
      ['Horoscope', '/horoscope'],
      [`${name} horoscope`, `/horoscope/${key}`],
    ]),
  ],
  html: [
    `<h1>${esc(name)} horoscope</h1>`,
    `<p>Vedic horoscope for the Moon sign ${esc(name)} (${esc(sanskrit)}), for yesterday, today, tomorrow, this week, this month and this year. Each reading scores health, finance, love and career out of 100 and gives one thing each area is good for, one thing to watch, and a tip.</p>`,
    `<p>Other signs: ${SIGNS.filter((s) => s[0] !== key).map((s) => link(`/horoscope/${s[0]}`, s[1])).join(', ')}.</p>`,
    `<p>${link('/pricing', 'Get forecasts from your own birth chart with the Personal plan')}</p>`,
  ].join(''),
});

export const ROUTES: RouteMeta[] = [
  {
    path: '/',
    title: 'Astra | Free Kundali, Horoscope & Astrologer-Reviewed Vedic Reports',
    description:
      'Read your horoscope, make your Vedic birth chart for free, check today’s Panchang, or order a career, love or money report reviewed by an astrologer. Reports from ₹199.',
    priority: 1,
    jsonLd: [organization, website],
    html: [
      '<h1>Your birth chart, read the Vedic way</h1>',
      '<p>Read your horoscope, make your birth chart for free, or order a report that an astrologer reviews before it reaches you.</p>',
      `<h2>Free tools</h2>${list(['Horoscope by Moon sign', 'Birth chart (Kundali)', 'Panchang calendar', 'Auspicious times (muhurat)', 'Compatibility (Kundli matching)'])}`,
      `<h2>Reports reviewed by an astrologer</h2>${list(REPORT_OFFERS.map((r) => `${r.title}: ${rupees(r.price)}, ${r.pages}`))}`,
      `<p>${link('/pricing', 'Prices and plans')} · ${link('/horoscope', 'Horoscope')} · ${link('/kundali', 'Free birth chart')}</p>`,
    ].join(''),
  },
  {
    path: '/pricing',
    title: 'Prices & Plans: Vedic Reports from ₹199, Personal Forecasts ₹365/year | Astra',
    description:
      'Compare Astra’s plans and reports. Free Moon-sign horoscope; Personal forecasts from your birth chart for ₹365 a year; Complete plan ₹999 a year with a full report and a consultation. Reports from ₹199.',
    priority: 0.9,
    jsonLd: [
      ...PLANS.filter((p) => p.price > 0).map(planProduct),
      ...REPORT_OFFERS.map(reportProduct),
      {
        '@type': 'Service',
        name: CONSULTATION.title,
        description: CONSULTATION.promise,
        provider: { '@id': ORG_ID },
        offers: offer(CONSULTATION.price, '/pricing#consultation'),
      },
      faqPage(PRICING_FAQ),
      breadcrumbs([
        ['Home', '/'],
        ['Pricing', '/pricing'],
      ]),
    ],
    html: [
      '<h1>Prices and plans</h1>',
      '<p>Start free, follow your own chart all year, or order a single report. Prices in Indian rupees.</p>',
      `<h2>Yearly plans</h2>${PLANS.map((p) => `<h3>${esc(p.name)}: ${p.price ? `${rupees(p.price)} a year` : 'free'}</h3><p>${esc(p.pitch)}</p>${list(p.includes)}`).join('')}`,
      `<h2>One-time reports</h2>${REPORT_OFFERS.map((r) => `<h3>${link(reportPath(r), r.title)}: ${rupees(r.price)}</h3><p>${esc(r.promise)} ${esc(r.pages)}.</p>`).join('')}`,
      `<h2>${esc(CONSULTATION.title)}: ${rupees(CONSULTATION.price)}</h2><p>${esc(CONSULTATION.promise)}</p>`,
      ASSURANCE_HTML,
      FAQ_HTML(PRICING_FAQ),
    ].join(''),
  },
  ...REPORT_OFFERS.map(reportRoute),
  {
    path: '/horoscope',
    title: 'Horoscope Today, This Week, Month & Year by Moon Sign | Astra',
    description:
      'Free Vedic horoscope for all 12 Moon signs: health, finance, love and career for yesterday, today, tomorrow, this week, this month and this year, with simple scores.',
    priority: 0.9,
    jsonLd: freeTool('Horoscope', '/horoscope'),
    html: [
      '<h1>Horoscope</h1>',
      '<p>Daily, weekly, monthly and yearly forecasts for your Moon sign, the sign the Moon was in when you were born.</p>',
      `<p>${SIGNS.map((s) => link(`/horoscope/${s[0]}`, `${s[1]} horoscope`)).join(' · ')}</p>`,
    ].join(''),
  },
  ...SIGNS.map(signRoute),
  {
    path: '/kundali',
    title: 'Free Kundali (Vedic Birth Chart) with Dasha, Yogas & PDF | Astra',
    description:
      'Make your Vedic birth chart free: planets, houses, divisional charts, Vimshottari dasha, yogas, doshas, Shadbala, Ashtakavarga and transits, with a downloadable PDF.',
    priority: 0.9,
    jsonLd: freeTool('Free birth chart (Kundali)', '/kundali'),
    html: '<h1>Free birth chart (Kundali)</h1><p>Enter your birth date, time and place to get your Vedic birth chart with dashas, yogas, doshas and a downloadable PDF.</p>',
  },
  {
    path: '/panchang',
    title: 'Today’s Panchang: Tithi, Nakshatra, Rahu Kalam & Timings | Astra',
    description:
      'Panchang for any date and place: tithi, nakshatra, yoga, karana, sunrise, sunset, Rahu Kalam, Chaughadia, Hora, Abhijit and Brahma Muhurat, in English or Hindi.',
    priority: 0.8,
    jsonLd: freeTool('Panchang calendar', '/panchang'),
    html: '<h1>Panchang calendar</h1><p>Tithi, nakshatra, yoga, karana, sunrise, Rahu Kalam and the day’s good and bad timings for any date and place.</p>',
  },
  {
    path: '/muhurat',
    title: 'Auspicious Times (Muhurat) for Work, Property, Vehicle & Ceremonies | Astra',
    description:
      'Find auspicious dates and times for starting work, buying a vehicle or property, griha pravesh, naming and mundan ceremonies, for your city.',
    priority: 0.7,
    jsonLd: freeTool('Auspicious times (muhurat)', '/muhurat'),
    html: '<h1>Auspicious times (muhurat)</h1><p>Find good dates and times for new beginnings: work, vehicle or property purchase, griha pravesh, naming and mundan.</p>',
  },
  {
    path: '/matching',
    title: 'Kundli Matching for Marriage: 36-Point Guna Milan & Manglik Check | Astra',
    description:
      'Check marriage compatibility with the 36-point Ashtakoota Guna Milan, plus Manglik, Nadi and Bhakoot dosha checks, from two birth charts or Moon signs.',
    priority: 0.8,
    jsonLd: freeTool('Compatibility (Kundli matching)', '/matching'),
    html: '<h1>Compatibility (Kundli matching)</h1><p>The 36-point Ashtakoota Guna Milan with Manglik, Nadi and Bhakoot checks, from two sets of birth details.</p>',
  },
  {
    path: '/report',
    title: 'Sample Vedic Astrology Report | Astra',
    description: 'See what an Astra report looks like: birth chart, divisional charts, dasha timeline and an astrologer’s notes, before you order.',
    priority: 0.6,
    html: `<h1>Sample report</h1><p>An example of a finished Astra report. ${link('/pricing', 'See prices')}.</p>`,
  },
  {
    path: '/order',
    title: 'Order Your Report | Astra',
    description: 'Enter your birth details to order an astrologer-reviewed Vedic report.',
    noindex: true,
  },
  {
    path: '/orders/tracking',
    title: 'Track Your Order | Astra',
    description: 'See where your Astra report is in review and delivery.',
    noindex: true,
  },
];

// Free tools describe themselves with their page description.
for (const r of ROUTES) {
  for (const node of r.jsonLd ?? []) if (node['@type'] === 'WebApplication') node.description = r.description;
}

export function routeMeta(path: string): RouteMeta {
  return ROUTES.find((r) => r.path === path) ?? ROUTES[0];
}

export const absoluteUrl = abs;
