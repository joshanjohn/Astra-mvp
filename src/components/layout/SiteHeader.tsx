import { Link, NavLink, useNavigate } from 'react-router-dom';

import { useAstraOrder } from '../../context/AstraOrderContext';
import { SupportedLanguage } from '../../types/astraTypes';
import { BrandEmblem } from '../ui/BrandEmblem';
import { MaterialIcon } from '../ui/MaterialIcon';

interface SiteHeaderProps {
  mobileTitle?: string;
  showBackButton?: boolean;
}

const LANGUAGE_OPTIONS: Array<{ code: SupportedLanguage; fullLabel: string; shortLabel: string; ariaLabel: string }> = [
  { code: 'en-IN', fullLabel: 'English', shortLabel: 'EN', ariaLabel: 'English' },
  { code: 'te-IN', fullLabel: 'తెలుగు', shortLabel: 'తె', ariaLabel: 'Telugu' },
  { code: 'hi-IN', fullLabel: 'हिन्दी', shortLabel: 'हि', ariaLabel: 'Hindi' },
];

const DESKTOP_NAV_ITEMS = [
  { to: '/', label: 'Reports', end: true },
  { to: '/kundali', label: 'Kundali Generator', end: false },
  { to: '/order', label: 'Birth Intake', end: false },
  { to: '/orders/tracking', label: 'Order Tracking', end: false },
  { to: '/report', label: 'Report Vault', end: false },
];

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
      <div className="hidden md:flex h-20 max-w-[1280px] mx-auto px-margin items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-space-sm shrink-0">
            <BrandEmblem size="md" />
            <div className="flex flex-col">
              <span className="font-headline-md text-headline-md tracking-tight text-on-surface leading-none">
                Astra
              </span>
              <span className="font-label-sm text-label-sm uppercase text-text-muted tracking-widest mt-0.5 whitespace-nowrap">
                Authentic Vedic Jyotish
              </span>
            </div>
          </Link>

          <nav aria-label="Primary" className="hidden xl:flex items-center gap-5">
            {DESKTOP_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  isActive
                    ? 'font-label-lg text-label-lg transition-colors py-space-xs text-primary font-bold border-b-2 border-primary whitespace-nowrap'
                    : 'font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors py-space-xs whitespace-nowrap'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div
            role="group"
            aria-label="Interface and report language"
            className="hidden lg:flex items-center p-0.5 rounded-full bg-surface-container-low"
          >
            {LANGUAGE_OPTIONS.map((lang) => {
              const isSelected = activeLanguage === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveLanguage(lang.code)}
                  className={
                    isSelected
                      ? 'px-3 py-1 rounded-full bg-secondary text-on-secondary font-label-sm text-label-sm transition-colors'
                      : 'px-3 py-1 rounded-full text-text-muted hover:text-on-surface font-label-sm text-label-sm transition-colors'
                  }
                >
                  {lang.fullLabel}
                </button>
              );
            })}
          </div>

          <div className="hidden 2xl:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low text-text-muted whitespace-nowrap">
            <MaterialIcon name="verified_user" className="text-[16px] text-status-success" />
            <span className="font-label-sm text-label-sm tracking-wide uppercase">
              DPDP Compliant &amp; Verified
            </span>
          </div>

          <Link
            to="/orders/tracking"
            className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] rounded-lg bg-primary text-on-primary font-label-lg text-label-lg uppercase tracking-wider hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            My Orders
          </Link>

          <Link
            to="/report"
            aria-label="Open delivered sample report"
            className="w-9 h-9 rounded-full bg-primary flex items-center justify-center hover:bg-primary-container transition-colors"
          >
            <MaterialIcon name="person" className="text-on-primary text-[18px]" />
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
              <span className="font-title-md text-title-md text-on-surface tracking-tight truncate">
                {mobileTitle}
              </span>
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
