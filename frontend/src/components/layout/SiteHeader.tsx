import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

import { useAstraOrder } from '../../context/AstraOrderContext';
import { SupportedLanguage } from '../../types/astraTypes';
import { BrandEmblem } from '../ui/BrandEmblem';
import { MaterialIcon } from '../ui/MaterialIcon';

interface SiteHeaderProps {
  mobileTitle?: string;
  showBackButton?: boolean;
}

const LANGUAGE_OPTIONS: Array<{
  code: SupportedLanguage;
  fullLabel: string;
  shortLabel: string;
  ariaLabel: string;
}> = [
  {
    code: 'en-IN',
    fullLabel: 'English',
    shortLabel: 'EN',
    ariaLabel: 'English',
  },
  { code: 'te-IN', fullLabel: 'తెలుగు', shortLabel: 'తె', ariaLabel: 'Telugu' },
  { code: 'hi-IN', fullLabel: 'हिन्दी', shortLabel: 'हि', ariaLabel: 'Hindi' },
];

const PRIMARY_LINKS = [
  { to: '/horoscope', label: 'Horoscope' },
  { to: '/kundali', label: 'Birth chart' },
];

/** The free tools, English names first. Also shown as pills on each tool page. */
export const VEDIC_TOOLS = [
  {
    to: '/horoscope',
    label: 'Horoscope',
    icon: 'wb_twilight',
    hint: 'Daily to yearly, by Moon sign',
  },
  {
    to: '/panchang',
    label: 'Panchang calendar',
    icon: 'calendar_month',
    hint: 'Tithi, nakshatra and daily timings',
  },
  {
    to: '/muhurat',
    label: 'Auspicious times',
    icon: 'event_available',
    hint: 'Good dates for new beginnings',
  },
  {
    to: '/matching',
    label: 'Compatibility',
    icon: 'diversity_1',
    hint: 'Kundli matching for marriage',
  },
];

const TOOL_MENU = VEDIC_TOOLS.filter((t) => t.to !== '/horoscope');

const REPORT_MENU = [
  { to: '/reports/full-horoscope-report', label: 'Full Horoscope Report', icon: 'auto_stories', hint: 'Career, love, money and 25 years · ₹399' },
  { to: '/reports/career-report', label: 'Career & Business', icon: 'trending_up', hint: 'Job, promotion and business timing · ₹199' },
  { to: '/reports/love-marriage-report', label: 'Love & Marriage', icon: 'favorite', hint: 'Partner, timing and Manglik check · ₹199' },
  { to: '/reports/money-wealth-report', label: 'Money & Wealth', icon: 'savings', hint: 'Good years for earning and saving · ₹199' },
  { to: '/report', label: 'Sample report', icon: 'menu_book', hint: 'What a finished report looks like' },
  { to: '/orders/tracking', label: 'Track my order', icon: 'local_shipping', hint: 'See where your report is' },
];

const linkClass = (active: boolean) =>
  `inline-flex items-center gap-0.5 font-label-lg text-label-lg py-space-xs whitespace-nowrap border-b-2 transition-colors ${
    active
      ? 'text-primary font-bold border-primary'
      : 'text-on-surface-variant border-transparent hover:text-on-surface'
  }`;

function useDismiss(open: boolean, setOpen: (v: boolean) => void) {
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname, setOpen]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open, setOpen]);
  return ref;
}

function NavMenu({
  label,
  items,
}: {
  label: string;
  items: { to: string; label: string; icon: string; hint: string }[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  const location = useLocation();
  const active = items.some((t) => location.pathname.startsWith(t.to));

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={linkClass(active)}
      >
        {label}
        <MaterialIcon name={open ? 'expand_less' : 'expand_more'} className="text-[18px]" />
      </button>
      {open && (
        <ul className="absolute left-0 top-full mt-3 w-72 bg-surface-card border border-border-sand rounded-lg shadow-xl p-1.5 z-50">
          {items.map((t) => (
            <li key={t.to}>
              <NavLink
                to={t.to}
                className={({ isActive }) =>
                  `flex items-start gap-3 px-3 py-2.5 rounded-lg ${isActive ? 'bg-surface-container-low' : 'hover:bg-surface-container-low'}`
                }
              >
                <MaterialIcon name={t.icon} className="text-[20px] text-primary mt-0.5" />
                <span>
                  <span className="block font-label-lg text-label-lg text-on-surface">{t.label}</span>
                  <span className="block font-body-sm text-body-sm text-text-muted">{t.hint}</span>
                </span>
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LanguageMenu() {
  const { activeLanguage, setActiveLanguage } = useAstraOrder();
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, setOpen);
  const current = LANGUAGE_OPTIONS.find((l) => l.code === activeLanguage) ?? LANGUAGE_OPTIONS[0];
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Language: ${current.ariaLabel}`}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1 h-10 px-2.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low font-label-lg text-label-lg"
      >
        <MaterialIcon name="translate" className="text-[18px]" />
        {current.fullLabel}
        <MaterialIcon name="expand_more" className="text-[18px]" />
      </button>
      {open && (
        <ul className="absolute right-0 top-full mt-2 w-40 bg-surface-card border border-border-sand rounded-lg shadow-xl p-1 z-50">
          {LANGUAGE_OPTIONS.map((l) => (
            <li key={l.code}>
              <button
                type="button"
                aria-pressed={l.code === activeLanguage}
                onClick={() => {
                  setActiveLanguage(l.code);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 rounded font-label-lg text-label-lg ${
                  l.code === activeLanguage
                    ? 'text-primary font-bold bg-surface-container-low'
                    : 'text-on-surface hover:bg-surface-container-low'
                }`}
              >
                {l.fullLabel}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function SiteHeader({ mobileTitle, showBackButton = false }: SiteHeaderProps) {
  const { activeLanguage, setActiveLanguage } = useAstraOrder();
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/90 backdrop-blur-md shadow-[0_1px_8px_rgba(0,0,0,0.04)] pt-safe">
      <a
        href="#main-content"
        className="visually-hidden fixed top-2 left-2 z-[60] px-4 py-2 rounded-lg bg-primary text-on-primary font-label-lg text-label-lg shadow-md"
      >
        Skip to main content
      </a>

      {/* Desktop & Tablet Header */}
      <div className="hidden md:flex h-20 max-w-[1280px] mx-auto px-margin items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-space-sm shrink-0">
          <BrandEmblem size="md" />
          <div className="flex flex-col">
            <span className="font-headline-md text-headline-md tracking-tight text-on-surface leading-none">Astra</span>
            <span className="font-label-sm text-label-sm text-text-muted mt-0.5 whitespace-nowrap">
              Vedic astrology
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
          {PRIMARY_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => linkClass(isActive)}>
              {item.label}
            </NavLink>
          ))}
          <NavMenu label="Free tools" items={TOOL_MENU} />
          <NavMenu label="Reports" items={REPORT_MENU} />
          <NavLink to="/pricing" className={({ isActive }) => linkClass(isActive)}>
            Pricing
          </NavLink>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageMenu />
          <Link
            to="/orders/tracking"
            className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-lg bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            <MaterialIcon name="local_shipping" className="text-[18px]" />
            Track order
          </Link>
        </div>
      </div>

      {/* Mobile Header */}
      <div className="flex md:hidden h-16 px-gutter-mobile items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-xs min-w-0">
          {showBackButton && (
            <button
              type="button"
              aria-label="Go back"
              onClick={() => navigate(-1)}
              className="w-11 h-11 flex items-center justify-center text-secondary hover:text-primary transition-colors shrink-0"
            >
              <MaterialIcon name="arrow_back" className="text-[22px]" />
            </button>
          )}

          <Link to="/" className="flex items-center gap-space-sm min-w-0">
            <img
              src="/images/surya-emblem.png"
              alt="Traditional Vedic Surya sacred sun emblem"
              className="h-8 w-auto object-contain shrink-0"
            />
            {mobileTitle ? (
              <span className="font-title-md text-title-md text-on-surface tracking-tight truncate">{mobileTitle}</span>
            ) : (
              <div className="flex flex-col truncate">
                <span className="font-headline-md text-title-md text-secondary tracking-tight leading-none">
                  JYOTIRVIDYA
                </span>
                <span className="font-label-sm text-label-sm text-primary tracking-widest uppercase">
                  Vedic Jyotish
                </span>
              </div>
            )}
          </Link>
        </div>

        <div className="flex items-center gap-space-sm shrink-0">
          <div
            role="group"
            aria-label="Language"
            className="flex items-center bg-surface-container rounded-full p-0.5 shadow-inner"
          >
            {LANGUAGE_OPTIONS.map((lang) => {
              const isSelected = activeLanguage === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  aria-label={lang.ariaLabel}
                  aria-pressed={isSelected}
                  onClick={() => setActiveLanguage(lang.code)}
                  className={
                    isSelected
                      ? 'h-7 px-2 rounded-full bg-secondary text-on-secondary font-label-sm text-label-sm flex items-center justify-center'
                      : 'h-7 px-1.5 text-text-muted hover:text-on-surface font-label-sm text-label-sm flex items-center justify-center'
                  }
                >
                  {lang.shortLabel}
                </button>
              );
            })}
          </div>

          <Link
            to="/orders/tracking"
            aria-label="Help & Trust Verification"
            className="w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-secondary hover:text-primary transition-colors"
          >
            <MaterialIcon name="verified_user" className="text-[19px]" />
          </Link>

          <Link
            to="/report"
            aria-label="Report Vault"
            className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0"
          >
            <MaterialIcon name="person" className="text-on-primary text-[18px]" />
          </Link>
        </div>
      </div>
    </header>
  );
}
