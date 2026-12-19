import { MilestoneItem, OrderIntakeData } from '../types/astraTypes';

export const DEFAULT_ORDER_INTAKE: OrderIntakeData = {
  productId: 'career-business',
  productTitle: 'Career & Business Report',
  productPrice: 199,
  productBadge: 'D10 Dashamsha',
  fullName: 'Aarav Sharma',
  dob: '1994-08-19',
  tob: '14:35',
  isTimeUnknown: false,
  birthplace: 'Hyderabad, Telangana, India',
  coordinatesLabel: 'Hyderabad, Telangana, India (IST UTC+5:30) • 17.3850° N, 78.4867° E',
  reportLanguage: 'en-IN',
  focusQuestion:
    'Should I transition from corporate employment into independent tech consulting this year?',
  email: 'aarav@example.com',
  phone: '98765 43210',
  whatsappOptIn: true,
  termsAccepted: true,
};

export const KNOWN_CITIES = [
  {
    name: 'Hyderabad, Telangana, India',
    coordinates: 'Hyderabad, Telangana, India (IST UTC+5:30) • 17.3850° N, 78.4867° E',
  },
  {
    name: 'Varanasi, Uttar Pradesh, India',
    coordinates: 'Varanasi, Uttar Pradesh, India (IST UTC+5:30) • 25.3176° N, 82.9739° E',
  },
  {
    name: 'Bengaluru, Karnataka, India',
    coordinates: 'Bengaluru, Karnataka, India (IST UTC+5:30) • 12.9716° N, 77.5946° E',
  },
  {
    name: 'Mumbai, Maharashtra, India',
    coordinates: 'Mumbai, Maharashtra, India (IST UTC+5:30) • 19.0760° N, 72.8777° E',
  },
  {
    name: 'New Delhi, Delhi, India',
    coordinates: 'New Delhi, Delhi, India (IST UTC+5:30) • 28.6139° N, 77.2090° E',
  },
  {
    name: 'Chennai, Tamil Nadu, India',
    coordinates: 'Chennai, Tamil Nadu, India (IST UTC+5:30) • 13.0827° N, 80.2707° E',
  },
];

export const ORDER_MILESTONES: MilestoneItem[] = [
  {
    id: 'payment-confirmed',
    stepNumber: 1,
    title: '1. Payment Confirmed & Token Issued',
    timestampLabel: 'Today, 2:45 PM IST',
    description:
      'Settlement verified via Razorpay Instant UPI (₹199). Mathematical cryptographic receipt generated and added to institutional vault.',
    status: 'done',
    metaLeft: 'Encrypted Vault Stored',
    metaRight: 'TXN: #RZP-8849-0192',
  },
  {
    id: 'ephemeris-generated',
    stepNumber: 2,
    title: '2. Vedic Ephemeris & Charts Generated',
    timestampLabel: 'Today, 2:50 PM IST',
    description:
      'D-1 Rasi, D-9 Navamsha, and D-10 Dasamsa harmonic divisions rendered with high precision using Lahiri Ayanamsha alongside full Ashtakavarga metrics.',
    status: 'done',
    badges: ['D-1 Rasi (100%)', 'D-9 Navamsha', 'Shodashvarga', 'Vimshottari Dasha'],
  },
  {
    id: 'astrologer-analysis',
    stepNumber: 3,
    title: '3. Astrologer Analysis & Manual Rectification',
    timestampLabel: 'In Progress',
    description:
      'Assigned directly to Pt. R. K. Shastri (32+ yrs exp, Banaras Jyotish Kendra). Currently assessing combust planetary positions, house lordships, and retrograde Sade Sati impact for customized remedy notes.',
    status: 'active',
  },
  {
    id: 'sign-off-dispatch',
    stepNumber: 4,
    title: '4. Human Sign-off & Multi-Channel Dispatch',
    timestampLabel: 'Scheduled ~6:45 PM',
    description:
      'Final holographic digital signature seal applied. 38-page comprehensive archival PDF report generated and dispatched automatically via secure WhatsApp and priority Email.',
    status: 'pending',
  },
];
