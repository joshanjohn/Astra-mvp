import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

import { useInViewOnce } from './useInViewOnce';

/**
 * A score that counts up to its value when first seen. The real value holds the
 * width and is what screen readers and print get; the moving digits sit on top.
 */
export function CountUp({ value }: { value: number }) {
  const { ref, shown } = useInViewOnce();
  const reduce = useReducedMotion();
  const digits = useRef<HTMLSpanElement>(null);
  const decimals = Number.isInteger(value) ? 0 : 1;

  useEffect(() => {
    if (!shown || reduce) return;
    const controls = animate(0, value, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (digits.current) digits.current.textContent = v.toFixed(decimals);
      },
      onComplete: () => {
        if (digits.current) digits.current.textContent = String(value);
      },
    });
    return () => controls.stop();
  }, [shown, reduce, value, decimals]);

  if (reduce) return <>{value}</>;
  return (
    <span ref={ref} className="count-up">
      <span className="count-up-value">{value}</span>
      <span ref={digits} aria-hidden="true" className="count-up-digits">
        0
      </span>
    </span>
  );
}
