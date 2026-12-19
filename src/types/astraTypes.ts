export type SupportedLanguage = 'en-IN' | 'te-IN' | 'hi-IN';

export interface ReportProduct {
  id: string;
  slug: string;
  title: string;
  shortBadge: string;
  editionLabel: string;
  discountBadge: string;
  originalPrice: number;
  price: number;
  summary: string;
  iconName: string;
  ctaLabel: string;
  highlights: string[];
  featured?: boolean;
  slaLabel?: string;
}

export interface AstrologerProfile {
  id: string;
  name: string;
  titleBadge: string;
  credentials: string;
  imageUrl: string;
  imageAlt: string;
}

export interface OrderIntakeData {
  productId: string;
  productTitle: string;
  productPrice: number;
  productBadge: string;
  fullName: string;
  dob: string;
  tob: string;
  isTimeUnknown: boolean;
  birthplace: string;
  coordinatesLabel: string;
  reportLanguage: SupportedLanguage;
  focusQuestion: string;
  email: string;
  phone: string;
  whatsappOptIn: boolean;
  termsAccepted: boolean;
}

export interface MilestoneItem {
  id: string;
  stepNumber: number;
  title: string;
  timestampLabel: string;
  description: string;
  status: 'done' | 'active' | 'pending';
  badges?: string[];
  metaLeft?: string;
  metaRight?: string;
}

export interface ChartHousePlacement {
  houseNumber: number;
  signLabel: string;
  x: number;
  y: number;
  planets: Array<{
    text: string;
    toneClass: string;
    offsetY: number;
  }>;
  subLabel?: {
    text: string;
    toneClass: string;
    offsetY: number;
  };
}

export interface DignityMetric {
  label: string;
  value: string;
  badgeText: string;
  badgeTone: 'primary' | 'secondary' | 'success' | 'neutral';
  subtext?: string;
}

export interface ReportExcerpt {
  chapterTitle: string;
  quote: string;
}
