import { ReactNode, useState } from 'react';

import { MaterialIcon } from '../ui/MaterialIcon';

interface OfferImageProps {
  src: string;
  alt: string;
  /** Icon name (or any element) shown on a palm-leaf panel if the illustration hasn't been generated yet. */
  fallbackIcon: string | ReactNode;
  iconClassName?: string;
  className?: string;
  eager?: boolean;
}

/** Illustration for a product, with a quiet on-brand panel if the file is missing. */
export function OfferImage({ src, alt, fallbackIcon, iconClassName = 'text-[44px]', className = '', eager = false }: OfferImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
        className={`thali-olla flex items-center justify-center overflow-hidden ${className}`}
      >
        {typeof fallbackIcon === 'string' ? (
          <MaterialIcon name={fallbackIcon} className={`${iconClassName} text-primary/70`} />
        ) : (
          fallbackIcon
        )}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover bg-surface-container-low ${className}`}
    />
  );
}
