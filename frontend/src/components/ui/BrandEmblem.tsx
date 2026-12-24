interface BrandEmblemProps {
  size?: 'sm' | 'md';
}

/** Astra's mark: a sun yantra, eight petals around an eight-pointed star. */
export function BrandEmblem({ size = 'md' }: BrandEmblemProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={`${size === 'sm' ? 'w-9 h-9' : 'w-9 h-9 md:w-12 md:h-12'} shrink-0`}>
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M24 11C19.5 8 19.5 4.5 24 1C28.5 4.5 28.5 8 24 11Z" transform={`rotate(${i * 45} 24 24)`} className="fill-primary" />
      ))}
      <circle cx="24" cy="24" r="13.5" className="fill-madder stroke-primary" strokeWidth="1.6" />
      <g className="fill-none stroke-primary" strokeWidth="1.3">
        <rect x="17.5" y="17.5" width="13" height="13" />
        <rect x="17.5" y="17.5" width="13" height="13" transform="rotate(45 24 24)" />
      </g>
      <circle cx="24" cy="24" r="2.6" className="fill-primary" />
    </svg>
  );
}
