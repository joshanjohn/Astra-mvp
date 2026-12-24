import { CSSProperties, HTMLAttributes } from 'react';

import { useInViewOnce } from './useInViewOnce';

interface RevealProps extends HTMLAttributes<HTMLElement> {
  as?: 'h2' | 'h3' | 'p' | 'div' | 'li' | 'span';
  /** `rise`: body copy lifts into place. `wipe`: small headings are written left to right. */
  variant?: 'rise' | 'wipe';
  /** Milliseconds to wait; use a small step per item to stagger a row. */
  delay?: number;
}

/** Reveals rich content once, when it scrolls into view. Motion lives in index.css (`.reveal-*`). */
export function Reveal({ as: Tag = 'div', variant = 'rise', delay = 0, className = '', style, ...rest }: RevealProps) {
  const { ref, shown } = useInViewOnce();
  return (
    <Tag
      {...rest}
      ref={ref}
      data-shown={shown || undefined}
      className={`reveal-${variant} ${className}`}
      style={delay ? ({ ...style, '--reveal-delay': `${delay}ms` } as CSSProperties) : style}
    />
  );
}
