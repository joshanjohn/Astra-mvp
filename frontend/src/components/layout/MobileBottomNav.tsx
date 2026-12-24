import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';

import { MaterialIcon } from '../ui/MaterialIcon';

const MOBILE_TABS = [
  { to: '/', label: 'Home', icon: 'home', end: true },
  { to: '/horoscope', label: 'Horoscope', icon: 'wb_twilight', end: false },
  { to: '/kundali', label: 'Birth chart', icon: 'brightness_7', end: false },
  { to: '/panchang', label: 'Tools', icon: 'calendar_month', end: false },
  { to: '/order', label: 'Reports', icon: 'menu_book', end: false },
];

export function MobileBottomNav() {
  return (
    <nav
      aria-label="Sections"
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 pb-safe bg-surface/95 backdrop-blur-xl border-t border-gold-hairline/50"
    >
      <div className="flex justify-around items-center h-20 px-gutter-mobile max-w-[720px] mx-auto">
        {MOBILE_TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[48px] transition-colors ${
                isActive ? 'text-primary font-bold' : 'text-text-muted'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="tab-mark"
                    aria-hidden="true"
                    className="absolute -top-2 h-[3px] w-10 bg-kumkum border-b border-primary"
                    transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                  />
                )}
                <MaterialIcon name={tab.icon} className="text-[24px]" />
                <span className="font-label-sm text-label-sm">{tab.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
