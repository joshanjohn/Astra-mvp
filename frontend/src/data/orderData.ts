import { MilestoneItem, OrderIntakeData } from '../types/astraTypes';

export const DEFAULT_ORDER_INTAKE: OrderIntakeData = {
  productId: 'career-business',
  productTitle: 'Career & Business Report',
  productPrice: 199,
  productBadge: 'D10 Dashamsha',
  fullName: '',
  dob: '',
  tob: '',
  isTimeUnknown: false,
  birthplace: '',
  coordinatesLabel: '',
  reportLanguage: 'en-IN',
  focusQuestion: '',
  email: '',
  phone: '',
  whatsappOptIn: false,
  termsAccepted: false,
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
    title: '1. Payment received',
    timestampLabel: 'Today, 2:45 PM IST',
    description:
      'Your payment has been received.',
    status: 'done',
  },
  {
    id: 'ephemeris-generated',
    stepNumber: 2,
    title: '2. Birth chart calculated',
    timestampLabel: 'Today, 2:50 PM IST',
    description:
      'Your birth chart and divisional charts have been calculated.',
    status: 'done',
  },
  {
    id: 'astrologer-analysis',
    stepNumber: 3,
    title: '3. Astrologer review',
    timestampLabel: 'In Progress',
    description:
      'An astrologer is reviewing your chart and report.',
    status: 'active',
  },
  {
    id: 'sign-off-dispatch',
    stepNumber: 4,
    title: '4. Report sent',
    timestampLabel: 'Scheduled ~6:45 PM',
    description:
      'Once approved, your report is sent to you by email.',
    status: 'pending',
  },
];
