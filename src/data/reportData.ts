import { ChartHousePlacement, DignityMetric, ReportExcerpt } from '../types/astraTypes';

export const D1_HOUSES: ChartHousePlacement[] = [
  {
    houseNumber: 1,
    signLabel: '1 (Sc/8)',
    x: 200,
    y: 70,
    planets: [{ text: 'Lagna 14°', toneClass: 'fill-primary font-bold text-[13px] font-title-md', offsetY: 105 }],
  },
  {
    houseNumber: 2,
    signLabel: '2 (Sg)',
    x: 120,
    y: 55,
    planets: [{ text: 'Mo 22°', toneClass: 'fill-on-surface font-semibold text-[11px]', offsetY: 80 }],
    subLabel: { text: '(Mula)', toneClass: 'fill-tertiary text-[9px] font-mono', offsetY: 95 },
  },
  {
    houseNumber: 3,
    signLabel: '3 (Cp)',
    x: 60,
    y: 110,
    planets: [],
  },
  {
    houseNumber: 4,
    signLabel: '4 (Aq)',
    x: 95,
    y: 200,
    planets: [{ text: 'Sa (R) 11°', toneClass: 'fill-status-warning font-bold text-[12px]', offsetY: 225 }],
  },
  {
    houseNumber: 5,
    signLabel: '5 (Pi)',
    x: 60,
    y: 290,
    planets: [],
  },
  {
    houseNumber: 6,
    signLabel: '6 (Ar)',
    x: 120,
    y: 350,
    planets: [{ text: 'Ra 04°', toneClass: 'fill-text-muted text-[10px]', offsetY: 370 }],
  },
  {
    houseNumber: 7,
    signLabel: '7 (Ta)',
    x: 200,
    y: 330,
    planets: [{ text: 'Ju 19°', toneClass: 'fill-secondary font-bold text-[12px]', offsetY: 300 }],
    subLabel: { text: '[Drishti]', toneClass: 'fill-status-success text-[10px] font-mono', offsetY: 280 },
  },
  {
    houseNumber: 8,
    signLabel: '8 (Ge)',
    x: 280,
    y: 350,
    planets: [],
  },
  {
    houseNumber: 9,
    signLabel: '9 (Cn)',
    x: 340,
    y: 290,
    planets: [],
  },
  {
    houseNumber: 10,
    signLabel: '10 (Le)',
    x: 305,
    y: 200,
    planets: [{ text: 'Ma 27°', toneClass: 'fill-primary font-bold text-[12px]', offsetY: 225 }],
    subLabel: { text: '(Digbala)', toneClass: 'fill-text-muted text-[9px]', offsetY: 240 },
  },
  {
    houseNumber: 11,
    signLabel: '11 (Vi)',
    x: 340,
    y: 110,
    planets: [{ text: 'Ke 04°', toneClass: 'fill-text-muted text-[10px]', offsetY: 130 }],
  },
  {
    houseNumber: 12,
    signLabel: '12 (Li)',
    x: 280,
    y: 55,
    planets: [{ text: 'Su 08°', toneClass: 'fill-on-surface font-semibold text-[11px]', offsetY: 80 }],
  },
];

export const D10_HOUSES: ChartHousePlacement[] = [
  {
    houseNumber: 1,
    signLabel: '1 (Le/5)',
    x: 200,
    y: 70,
    planets: [{ text: 'D10 Lagna', toneClass: 'fill-primary font-bold text-[13px] font-title-md', offsetY: 105 }],
  },
  {
    houseNumber: 2,
    signLabel: '2 (Vi)',
    x: 120,
    y: 55,
    planets: [{ text: 'Me 16°', toneClass: 'fill-status-success font-semibold text-[11px]', offsetY: 80 }],
    subLabel: { text: '(Uchcha)', toneClass: 'fill-tertiary text-[9px] font-mono', offsetY: 95 },
  },
  {
    houseNumber: 3,
    signLabel: '3 (Li)',
    x: 60,
    y: 110,
    planets: [{ text: 'Ve 21°', toneClass: 'fill-on-surface font-semibold text-[11px]', offsetY: 130 }],
  },
  {
    houseNumber: 4,
    signLabel: '4 (Sc)',
    x: 95,
    y: 200,
    planets: [{ text: 'Ma 09°', toneClass: 'fill-primary font-bold text-[12px]', offsetY: 225 }],
  },
  {
    houseNumber: 5,
    signLabel: '5 (Sg)',
    x: 60,
    y: 290,
    planets: [{ text: 'Ju 14°', toneClass: 'fill-secondary font-bold text-[11px]', offsetY: 310 }],
  },
  {
    houseNumber: 6,
    signLabel: '6 (Cp)',
    x: 120,
    y: 350,
    planets: [{ text: 'Sa 18°', toneClass: 'fill-status-warning font-bold text-[11px]', offsetY: 370 }],
  },
  {
    houseNumber: 7,
    signLabel: '7 (Aq)',
    x: 200,
    y: 330,
    planets: [{ text: 'Ra 12°', toneClass: 'fill-text-muted text-[11px]', offsetY: 300 }],
  },
  {
    houseNumber: 8,
    signLabel: '8 (Pi)',
    x: 280,
    y: 350,
    planets: [],
  },
  {
    houseNumber: 9,
    signLabel: '9 (Ar)',
    x: 340,
    y: 290,
    planets: [{ text: 'Su 24°', toneClass: 'fill-primary font-bold text-[11px]', offsetY: 310 }],
  },
  {
    houseNumber: 10,
    signLabel: '10 (Ta)',
    x: 305,
    y: 200,
    planets: [{ text: 'Mo 11°', toneClass: 'fill-secondary font-bold text-[12px]', offsetY: 225 }],
    subLabel: { text: '(Exalted)', toneClass: 'fill-status-success text-[9px]', offsetY: 240 },
  },
  {
    houseNumber: 11,
    signLabel: '11 (Ge)',
    x: 340,
    y: 110,
    planets: [],
  },
  {
    houseNumber: 12,
    signLabel: '12 (Cn)',
    x: 280,
    y: 55,
    planets: [{ text: 'Ke 12°', toneClass: 'fill-text-muted text-[10px]', offsetY: 80 }],
  },
];

export const D1_DIGNITIES: DignityMetric[] = [
  {
    label: 'Ascendant (Lagna)',
    value: 'Vrishchika (Scorpio)',
    badgeText: '14° 18\' 22"',
    badgeTone: 'primary',
  },
  {
    label: 'Chandra Rashi (Moon)',
    value: 'Dhanu (Sagittarius)',
    badgeText: '22° 41\'',
    badgeTone: 'secondary',
    subtext: 'Mula (Pada 3)',
  },
  {
    label: '10th House Lord (Career)',
    value: 'Mangala (Leo 10H)',
    badgeText: 'Directional Force (Digbala)',
    badgeTone: 'success',
  },
  {
    label: 'Subha Drishti (Blessing)',
    value: 'Guru on Lagna',
    badgeText: 'Exact Trine / Aspect',
    badgeTone: 'neutral',
  },
];

export const D10_DIGNITIES: DignityMetric[] = [
  {
    label: 'Dashamsha Lagna',
    value: 'Simha (Leo)',
    badgeText: '06° 12\' 44"',
    badgeTone: 'primary',
  },
  {
    label: 'Amatyakaraka (Career)',
    value: 'Budha (Virgo 2H)',
    badgeText: 'Exalted (Uchcha)',
    badgeTone: 'success',
    subtext: 'Hasta Nakshatra',
  },
  {
    label: '10th House Dashamsha',
    value: 'Chandra in Vrishabha',
    badgeText: 'Rohini Exaltation',
    badgeTone: 'success',
  },
  {
    label: 'Dharma-Karma Yoga',
    value: 'Surya in Mesha 9H',
    badgeText: 'Royal Authority',
    badgeTone: 'secondary',
  },
];

export const REPORT_EXCERPTS: ReportExcerpt[] = [
  {
    chapterTitle: 'Chapter 2.1: The Archetype of Vrishchika & Secret Strategy',
    quote:
      '"Having Scorpio rising with Mars elevated by directional strength in the tenth creates an innate commercial instinct suited for crisis restructuring, turnaround advisory, and high-stakes negotiations. The native does not thrive in standard bureaucratic roles..."',
  },
  {
    chapterTitle: 'Chapter 3.4: Financial Auspices (Dhana Yogas)',
    quote:
      '"Moon occupying Sagittarius in the 2nd house ensures wealth accrues through specialized knowledge transmission, consulting equity, and cross-border ventures. However, Ketu in the 11th warns against silent partnerships where fiscal oversight is delegated..."',
  },
];

export const RATING_LABELS = [
  '1.0 of 5 - Unsatisfactory Clarity',
  '2.0 of 5 - Moderate Resonance',
  '3.0 of 5 - Sound Traditional Findings',
  '4.0 of 5 - Highly Accurate Analysis',
  '5.0 of 5 - Exceptional Scholarly Rigor',
];
