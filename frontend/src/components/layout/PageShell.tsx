import React from 'react';

import { MobileBottomNav } from './MobileBottomNav';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';

interface PageShellProps {
  children: React.ReactNode;
  hideBottomNav?: boolean;
  hideFooter?: boolean;
  mobileHeaderTitle?: string;
  showBackButton?: boolean;
}

/**
 * The frame every page sits in: header, main, footer and the phone tab bar.
 */
export function PageShell({
  children,
  hideBottomNav = false,
  hideFooter = false,
  mobileHeaderTitle,
  showBackButton = false,
}: PageShellProps) {
  return (
    <div className="min-h-screen flex flex-col relative">
      <SiteHeader mobileTitle={mobileHeaderTitle} showBackButton={showBackButton} />

      <main
        id="main-content"
        tabIndex={-1}
        className={`flex-1 relative z-10 w-full pt-16 md:pt-20 bg-transparent ${
          hideBottomNav ? 'pb-32 md:pb-12' : 'pb-24 lg:pb-0'
        }`}
      >
        {children}
      </main>

      {!hideFooter && <SiteFooter />}
      {!hideBottomNav && <MobileBottomNav />}
    </div>
  );
}
