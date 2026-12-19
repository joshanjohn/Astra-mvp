interface BrandEmblemProps {
  size?: 'sm' | 'md';
}

/**
 * Geometric Vedic Yantra emblem used in the site header and archival footer.
 */
export function BrandEmblem({ size = 'md' }: BrandEmblemProps) {
  const boxSize = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const iconSize = size === 'sm' ? 'w-5 h-5' : 'w-6 h-6';
  const dotRadius = size === 'sm' ? 1.5 : 2;

  return (
    <div className={`${boxSize} rounded-lg bg-surface-container flex items-center justify-center text-primary shrink-0`}>
      <svg
        aria-hidden="true"
        className={`${iconSize} stroke-current fill-none stroke-[1.5]`}
        viewBox="0 0 24 24"
      >
        <rect height="14" rx="0.5" transform="rotate(0 12 12)" width="14" x="5" y="5" />
        <rect height="14" rx="0.5" transform="rotate(45 12 12)" width="14" x="5" y="5" />
        <circle className="fill-primary stroke-none" cx="12" cy="12" r={dotRadius} />
      </svg>
    </div>
  );
}
