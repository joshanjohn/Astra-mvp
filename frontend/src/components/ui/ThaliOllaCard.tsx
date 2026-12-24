import React from 'react';

interface ThaliOllaCardProps {
  children: React.ReactNode;
  className?: string;
  holePlacement?: 'top' | 'sides';
}

/**
 * Palm-leaf manuscript (Talapatra / Thali Olla) container with traditional binding holes.
 */
export function ThaliOllaCard({
  children,
  className = '',
  holePlacement = 'top',
}: ThaliOllaCardProps) {
  return (
    <div className={`folio relative thali-olla ${className}`}>
      {holePlacement === 'top' ? (
        <>
          <div aria-hidden="true" className="thali-olla-hole absolute top-3 left-3" />
          <div aria-hidden="true" className="thali-olla-hole absolute top-3 right-3" />
        </>
      ) : (
        <>
          <div aria-hidden="true" className="thali-olla-hole hidden md:block absolute left-8 top-1/2 -translate-y-1/2" />
          <div aria-hidden="true" className="thali-olla-hole hidden md:block absolute right-8 top-1/2 -translate-y-1/2" />
        </>
      )}
      {children}
    </div>
  );
}
