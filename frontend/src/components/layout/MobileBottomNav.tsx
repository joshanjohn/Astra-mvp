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
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-2px_12px_rgba(36,59,83,0.06)]"
    >
      <div className="flex justify-around items-center h-20 px-gutter-mobile max-w-[720px] mx-auto">
        {MOBILE_TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[48px] transition-colors ${
                isActive ? 'text-primary font-bold' : 'text-text-muted'
              }`
            }
          >
            <MaterialIcon name={tab.icon} className="text-[24px]" />
            <span className="font-label-sm text-label-sm">{tab.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
