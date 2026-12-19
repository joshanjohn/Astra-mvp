type AccentVariant = 'floral' | 'powder' | 'leaves' | 'sacred';

const ACCENT_CLASS_MAP: Record<AccentVariant, string> = {
  floral: 'sec-accent-floral',
  powder: 'sec-accent-powder',
  leaves: 'sec-accent-leaves',
  sacred: 'sec-accent-sacred',
};

export function SectionAccent({ variant }: { variant: AccentVariant }) {
  return <div aria-hidden="true" className={ACCENT_CLASS_MAP[variant]} />;
}
