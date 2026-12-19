interface MaterialIconProps {
  name: string;
  className?: string;
  filled?: boolean;
}

/**
 * Renders a decorative Google Material Symbols Outlined icon hidden from screen readers.
 */
export function MaterialIcon({ name, className = '', filled = false }: MaterialIconProps) {
  return (
    <span
      aria-hidden="true"
      className={`material-symbols-outlined ${className}`}
      style={filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
    >
      {name}
    </span>
  );
}
