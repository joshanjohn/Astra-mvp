/**
 * What Astra sells, in one place: yearly plans, one-time reports and the
 * consultation. Prices follow the implementation plan (§1.2): reports ₹199,
 * Full Horoscope ₹399, consultation ₹499, Personal ₹365/year. "Complete" is
 * the bundle agreed on 2026-12-19. Prices are whole rupees here; checkout
 * (not built yet) must store paise and snapshot the price.
 *
 * Kept free of imports so the build-time prerender script can read it too.
 */

export type PlanId = 'free' | 'personal' | 'complete';

export interface Plan {
  id: PlanId;
  name: string;
  /** Rupees per year. */
  price: number;
  /** Short line under the price that makes the cost easy to picture. */
  priceNote: string;
  pitch: string;
  /** What you get, most valuable first. */
  includes: string[];
  cta: string;
  /** Sum of the parts when bought separately, for the bundle. */
  worth?: number;
  badge?: string;
}

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    priceNote: 'Always free',
    pitch: 'Your Moon-sign horoscope and every free tool.',
    includes: [
      'Daily, weekly, monthly and yearly horoscope for your Moon sign',
      'Free birth chart (Kundali) with planets, houses and dashas',
      'Panchang calendar, auspicious times and compatibility check',
      'Horoscope email for all 12 signs',
    ],
    cta: 'Start free',
  },
  {
    id: 'personal',
    name: 'Personal',
    price: 365,
    priceNote: 'About ₹1 a day, billed yearly',
    pitch: 'Forecasts written from your own birth chart, not just your sign.',
    includes: [
      'Everything in Free',
      'Personal forecasts by email, from your exact birth date, time and place',
      'Health, money, love and career outlook for the months ahead',
      'Heads-up before major shifts, such as a new dasha or Sade Sati',
    ],
    cta: 'Choose Personal',
  },
  {
    id: 'complete',
    name: 'Complete',
    price: 999,
    priceNote: 'Billed yearly',
    pitch: 'Personal forecasts, your full report and an hour with an astrologer.',
    includes: [
      'Everything in Personal',
      'Full Horoscope Report (worth ₹399), reviewed by an astrologer',
      'One 60-minute consultation with an astrologer (worth ₹499)',
      'Priority review: your report is first in the queue',
    ],
    cta: 'Choose Complete',
    worth: 365 + 399 + 499,
    badge: 'Best value',
  },
];

/** Rows of the plan comparison table. `true` = included, string = detail. */
export const PLAN_COMPARISON: { feature: string; free: boolean | string; personal: boolean | string; complete: boolean | string }[] = [
  { feature: 'Moon-sign horoscope (daily to yearly)', free: true, personal: true, complete: true },
  { feature: 'Free birth chart and Vedic tools', free: true, personal: true, complete: true },
  { feature: 'Forecasts from your own birth chart', free: false, personal: true, complete: true },
  { feature: 'Alerts before major planetary shifts', free: false, personal: true, complete: true },
  { feature: 'Full Horoscope Report (PDF)', free: false, personal: false, complete: 'Included' },
  { feature: '60-minute astrologer consultation', free: false, personal: false, complete: 'Included' },
  { feature: 'Priority astrologer review', free: false, personal: false, complete: true },
];

export interface ReportOffer {
  /** Matches the order form's product id. */
  id: 'full-kundli' | 'career-business' | 'love-marriage' | 'financial-wealth';
  slug: string;
  title: string;
  price: number;
  pages: string;
  /** One sentence: who it's for and what it answers. */
  promise: string;
  /** Questions the report answers, phrased as the reader would ask them. */
  answers: string[];
  /** What is inside, section by section. */
  sections: { title: string; text: string }[];
  image: string;
  /** Drawn plate shown for this report (components/sacred/Plate). */
  art: 'full' | 'career' | 'love' | 'money';
  imageAlt: string;
  featured?: boolean;
  /** For the full report: what the topic reports cost separately. */
  worth?: number;
  note?: string;
}

export const REPORT_OFFERS: ReportOffer[] = [
  {
    id: 'full-kundli',
    slug: 'full-horoscope-report',
    title: 'Full Horoscope Report',
    price: 399,
    pages: '18–24 pages',
    promise: 'Your whole birth chart in one reviewed report: career, love, money and the next 25 years of timing.',
    answers: [
      'What are my strengths, and where do I struggle?',
      'Which years ahead are good for career, marriage and money?',
      'Am I in Sade Sati or a difficult dasha, and what helps?',
    ],
    sections: [
      { title: 'Your chart at a glance', text: 'Ascendant, Moon sign, nakshatra and the planets that shape you most, in plain language.' },
      { title: 'Career and work', text: 'The kind of work that suits your chart and the periods that favour a change.' },
      { title: 'Love and marriage', text: 'What your 7th house and Navamsa say about partnership, with a Manglik check.' },
      { title: 'Money', text: 'Periods that favour earning and saving, and when to be careful.' },
      { title: '25-year timeline', text: 'Your Vimshottari dasha periods, year by year, with what each one tends to bring.' },
      { title: 'Simple remedies', text: 'Practical, low-cost remedies an astrologer suggests for the difficult periods.' },
    ],
    image: '/images/offers/full-horoscope.webp',
    art: 'full',
    imageAlt: 'A bound palm-leaf manuscript under a gold sun',
    featured: true,
    worth: 199 * 3,
  },
  {
    id: 'career-business',
    slug: 'career-report',
    title: 'Career & Business Report',
    price: 199,
    pages: '8–12 pages',
    promise: 'For anyone deciding on a job change, a promotion or starting a business.',
    answers: [
      'When is a good time to change jobs or ask for a promotion?',
      'Which fields and kinds of work suit my chart?',
      'Is my chart better suited to a job or to running a business?',
    ],
    sections: [
      { title: 'Your working style', text: 'What your 10th house and its lord say about how you work best.' },
      { title: 'Good fields for you', text: 'Industries and roles that match your chart’s strengths.' },
      { title: 'Timing', text: 'Dasha and transit periods that favour a move, and ones to sit out.' },
      { title: 'Business or job', text: 'Whether your chart leans towards running something of your own.' },
    ],
    image: '/images/offers/career.webp',
    art: 'career',
    imageAlt: 'Steps climbing towards a rising sun',
  },
  {
    id: 'love-marriage',
    slug: 'love-marriage-report',
    title: 'Love & Marriage Report',
    price: 199,
    pages: '8–12 pages',
    promise: 'For anyone wondering about a relationship, a match or when marriage is likely.',
    answers: [
      'What kind of partner suits me?',
      'When is marriage likely, and why might it be delayed?',
      'Am I Manglik, and does it matter for my match?',
    ],
    sections: [
      { title: 'You in a relationship', text: 'What your 7th house, Venus and the Navamsa say about partnership.' },
      { title: 'Your likely partner', text: 'The nature and background your chart points to.' },
      { title: 'Timing of marriage', text: 'The periods that favour commitment, and reasons for delay.' },
      { title: 'Manglik check and remedies', text: 'Whether Mars affects your match, and simple ways to ease it.' },
    ],
    image: '/images/offers/love-marriage.webp',
    art: 'love',
    imageAlt: 'Two lotus flowers joined by a garland under a crescent moon',
  },
  {
    id: 'financial-wealth',
    slug: 'money-wealth-report',
    title: 'Money & Wealth Report',
    price: 199,
    pages: '8–12 pages',
    promise: 'For anyone planning big money decisions and wanting to know which years favour them.',
    answers: [
      'Which years favour earning, saving or buying property?',
      'Does my chart have wealth yogas?',
      'When should I be careful with loans and spending?',
    ],
    sections: [
      { title: 'Your money pattern', text: 'What your 2nd and 11th houses say about earning and keeping money.' },
      { title: 'Wealth yogas', text: 'Planet combinations in your chart linked to wealth, explained simply.' },
      { title: 'Good and careful periods', text: 'Dasha periods for growth, and ones for caution with debt.' },
      { title: 'Remedies', text: 'Simple practices traditionally linked to steadier finances.' },
    ],
    image: '/images/offers/money-wealth.webp',
    art: 'money',
    imageAlt: 'A brass kalash with mango leaves, a coconut and coins',
    note: 'This report describes astrological patterns. It is not investment advice and makes no promise of returns.',
  },
];

export const CONSULTATION = {
  id: 'consultation',
  title: '60-minute consultation',
  price: 499,
  promise: 'Ask an astrologer anything about your chart on a scheduled call.',
  includes: ['A full hour, booked at a time that suits you', 'Your chart prepared before the call', 'Ask about career, marriage, money or anything else'],
  image: '/images/offers/consultation.webp',
  art: 'consultation' as const,
  imageAlt: 'A lit brass lamp over an open book with a birth chart',
};

/** Promises every paid product keeps. Facts only: no ratings or counts we can't back. */
export const ASSURANCES = [
  { icon: 'verified', title: 'Checked by an astrologer', text: 'Every report is read and approved by a qualified astrologer before it reaches you.' },
  { icon: 'schedule', title: 'Ready in 2–4 hours', text: 'Reports arrive as a PDF by email, usually within 2–4 hours of ordering.' },
  { icon: 'translate', title: 'English, Hindi or Telugu', text: 'Choose the language you want your report written in.' },
  { icon: 'lock', title: 'Your details stay private', text: 'Birth details are used only for your chart and never sold or shared.' },
];

export const PRICING_FAQ = [
  {
    q: 'What is the difference between Free and Personal?',
    a: 'Free gives the horoscope for your Moon sign, which is the same for everyone born under that sign. Personal is written from your exact birth date, time and place, so it follows your own chart and your own dasha periods.',
  },
  {
    q: 'How long does a plan last?',
    a: 'Personal and Complete each cover one year from the day you join. We email you before the year ends.',
  },
  {
    q: 'How quickly will I get my report?',
    a: 'Usually within 2–4 hours. An astrologer reviews every report before it is sent, so it can take a little longer late at night.',
  },
  {
    q: 'Who writes and checks the reports?',
    a: 'Your chart is calculated by software using standard Vedic methods (Lahiri ayanamsa, Vimshottari dasha). A qualified astrologer then reads the report, corrects it where needed and approves it.',
  },
  {
    q: 'What if I don’t know my exact birth time?',
    a: 'You can still order. Tell us it is approximate and the report will say which parts depend on the birth time, such as the ascendant and house positions.',
  },
  {
    q: 'Is the Full Horoscope Report better value than the topic reports?',
    a: 'Yes. It covers career, love and money together for ₹399, while the three topic reports cost ₹597 bought separately. Choose a topic report if you only need one area in depth.',
  },
  {
    q: 'Is this financial, medical or legal advice?',
    a: 'No. Astrology reports are for guidance and reflection. For decisions about money, health or law, please speak to a qualified professional.',
  },
];

export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
