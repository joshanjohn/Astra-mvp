import { AstrologerProfile, ReportProduct } from '../types/astraTypes';

export const TRUST_METRICS = [
  {
    id: 'rating',
    value: '4.95/5',
    label: '14,800+ Kundlis',
    iconName: 'stars',
    toneClass: 'text-primary',
  },
  {
    id: 'sla',
    value: '2–4h',
    label: 'Delivery SLA',
    iconName: 'schedule',
    toneClass: 'text-secondary',
  },
  {
    id: 'human',
    value: '100%',
    label: 'Human Reviewed',
    iconName: 'verified_user',
    toneClass: 'text-status-success',
  },
];

export const FEATURED_TALAPATRA_REPORT: ReportProduct = {
  id: 'full-kundli',
  slug: 'complete-kundli-ledger',
  title: '25-Year Mahadasha & Kundli Ledger',
  shortBadge: 'D-1 to D-60 Ledger',
  editionLabel: 'Talapatra Edition',
  discountBadge: '60% OFF',
  originalPrice: 999,
  price: 399,
  summary: '18–24 page complete birth chart with Vimshottari Dasha & Sattvic Upayas.',
  iconName: 'workspace_premium',
  ctaLabel: 'GET COMPLETE KUNDLI (₹399)',
  highlights: ['D-1 to D-60', 'Career & Vivaha', 'Sade Sati', 'Sattvic Upayas'],
  featured: true,
  slaLabel: 'SLA: 2–4 Hours',
};

export const CATALOG_REPORTS: ReportProduct[] = [
  {
    id: 'career-business',
    slug: 'career-business-report',
    title: 'Career & Business Report',
    shortBadge: 'D10 Dashamsha',
    editionLabel: 'Professional Ascendant',
    discountBadge: '60% OFF',
    originalPrice: 499,
    price: 199,
    summary: '8–12 pages human-reviewed PDF detailing your professional ascendant.',
    iconName: 'trending_up',
    ctaLabel: 'Get Career Report',
    highlights: [
      'Mahadasha & Antardasha career timing shifts',
      'Favorable industries & entrepreneurial prospects',
      'Peak financial earning year projections',
    ],
  },
  {
    id: 'love-marriage',
    slug: 'love-marriage-compatibility',
    title: 'Love & Marriage Compatibility',
    shortBadge: 'D9 Navamsha',
    editionLabel: '7th House Audit',
    discountBadge: '60% OFF',
    originalPrice: 499,
    price: 199,
    summary: '8–12 pages certified analysis of the 7th house and union yogas.',
    iconName: 'favorite_border',
    ctaLabel: 'Get Love Report',
    highlights: [
      'Spouse personality, direction & background',
      'Optimal marriage timing & delay resolution',
      'Kuja / Manglik dosha remedies & mitigation',
    ],
  },
  {
    id: 'financial-wealth',
    slug: 'financial-wealth-prospect',
    title: 'Financial & Wealth Prospect',
    shortBadge: 'D2 Hora & Dhan',
    editionLabel: 'Dhana Sthana',
    discountBadge: '60% OFF',
    originalPrice: 499,
    price: 199,
    summary: '8–12 pages diagnostic on 2nd and 11th house Dhan Sthana.',
    iconName: 'savings',
    ctaLabel: 'Get Wealth Report',
    highlights: [
      'Identification of auspicious Dhana Yogas',
      'Asset accumulation cycles & inheritance yogas',
      'Debt clearance windows & remedial alignment',
    ],
  },
];

export const ALL_REPORTS: ReportProduct[] = [FEATURED_TALAPATRA_REPORT, ...CATALOG_REPORTS];

export const SCHOLARLY_COUNCIL: AstrologerProfile[] = [
  {
    id: 'v-shastri',
    name: 'Pt. V. Shastri',
    titleBadge: 'Acharya Ji',
    credentials: 'BHU Gold Medalist • 22y Exp',
    imageUrl: '/images/astrologer-v-shastri.jpg',
    imageAlt:
      'Dignified Indian Vedic Astrologer scholar in traditional warm ivory attire in an archival manuscript library',
  },
  {
    id: 'ananya-rao',
    name: 'Dr. Ananya Rao',
    titleBadge: 'Vidwan',
    credentials: 'KP & Parashara • 16y Exp',
    imageUrl: '/images/astrologer-ananya-rao.jpg',
    imageAlt:
      'Distinguished female Vedic Jyotish practitioner consulting an ancient palm leaf manuscript and brass astrolabe',
  },
];
