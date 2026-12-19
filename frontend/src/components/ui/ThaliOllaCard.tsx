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
    <div className={`relative thali-olla rounded-xl overflow-hidden ${className}`}>
      {holePlacement === 'top' ? (
        <>
          <div aria-hidden="true" className="thali-olla-hole absolute top-3 left-3" />
          <div aria-hidden="true" className="thali-olla-hole absolute top-3 right-3" />
        </>
      ) : (
        <>
          <div aria-hidden="true" className="thali-olla-hole absolute left-2.5 top-1/2 -translate-y-1/2" />
          <div aria-hidden="true" className="thali-olla-hole absolute right-2.5 top-1/2 -translate-y-1/2" />
        </>
      )}
      {children}
    </div>
  );
}
