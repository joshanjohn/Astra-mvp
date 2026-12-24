import { AnimatePresence, motion } from 'framer-motion';
import { ReactNode, useEffect, useRef, useState } from 'react';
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
  `relative inline-flex items-center gap-0.5 min-h-[44px] font-label-lg text-[15px] whitespace-nowrap transition-colors ${
    active ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
  }`;

/** One gold mark shared by the whole nav: it slides to the page you open. */
function ActiveMark() {
  return (
    <motion.span
      layoutId="nav-mark"
      aria-hidden="true"
      className="absolute inset-x-0 bottom-1 h-[3px] bg-kumkum border-t border-primary"
      transition={{ type: 'spring', stiffness: 380, damping: 34 }}
    />
  );
}

/** A menu that unrolls from the bar. */
function MenuSheet({ open, className, children }: { open: boolean; className: string; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.ul
          initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
          animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
          exit={{ opacity: 0, clipPath: 'inset(0 0 60% 0)' }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute top-full mt-3 z-50 p-1.5 bg-surface-container border border-gold-hairline/60 ${className}`}
        >
          {children}
        </motion.ul>
      )}
    </AnimatePresence>
  );
}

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
        <MaterialIcon name="expand_more" className={`text-[18px] transition-transform ${open ? 'rotate-180' : ''}`} />
        {active && <ActiveMark />}
      </button>
      <MenuSheet open={open} className="left-0 w-80">
          {items.map((t) => (
            <li key={t.to}>
              <NavLink
                to={t.to}
                className={({ isActive }) =>
                  `flex items-start gap-3 px-3 py-2.5 rounded-lg ${isActive ? 'bg-surface-container-highest' : 'hover:bg-surface-container-high'}`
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
        </MenuSheet>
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
      <MenuSheet open={open} className="right-0 w-40">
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
        </MenuSheet>
    </div>
  );
}

export function SiteHeader({ mobileTitle, showBackButton = false }: SiteHeaderProps) {
  const { activeLanguage, setActiveLanguage } = useAstraOrder();
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/95 backdrop-blur-md border-b border-gold-hairline/50 pt-safe">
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
            <span className="font-headline-md text-headline-md text-on-surface leading-none">Astra</span>
            <span className="font-label-sm text-label-sm text-text-muted mt-0.5 whitespace-nowrap">
              Vedic astrology
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
          {PRIMARY_LINKS.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => linkClass(isActive)}>
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && <ActiveMark />}
                </>
              )}
            </NavLink>
          ))}
          <NavMenu label="Free tools" items={TOOL_MENU} />
          <NavMenu label="Reports" items={REPORT_MENU} />
          <NavLink to="/pricing" className={({ isActive }) => linkClass(isActive)}>
            {({ isActive }) => (
              <>
                Pricing
                {isActive && <ActiveMark />}
              </>
            )}
          </NavLink>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <LanguageMenu />
          <Link
            to="/kundali"
            className="inline-flex items-center px-5 min-h-[44px] rounded-lg bg-primary text-on-primary font-label-lg text-label-lg hover:bg-primary-container whitespace-nowrap"
          >
            Free birth chart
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
            <BrandEmblem size="sm" />
            {mobileTitle ? (
              <span className="font-title-md text-title-md text-on-surface truncate">{mobileTitle}</span>
            ) : (
              <span className="font-headline-md text-headline-md text-on-surface leading-none">Astra</span>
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
                      ? 'h-9 min-w-9 px-2 rounded-full bg-secondary text-on-secondary font-label-sm text-label-sm flex items-center justify-center'
                      : 'h-9 min-w-9 px-1.5 text-text-muted hover:text-on-surface font-label-sm text-label-sm flex items-center justify-center'
                  }
                >
                  {lang.shortLabel}
                </button>
              );
            })}
          </div>

          <Link
            to="/orders/tracking"
            aria-label="Track my order"
            className="w-11 h-11 flex items-center justify-center text-primary"
          >
            <MaterialIcon name="local_shipping" className="text-[22px]" />
          </Link>
        </div>
      </div>
    </header>
  );
}
