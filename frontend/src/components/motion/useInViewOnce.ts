import { useCallback, useEffect, useRef, useState } from 'react';

const callbacks = new WeakMap<Element, () => void>();
let observer: IntersectionObserver | null = null;

/** One observer serves every animated text on the page; each element is dropped after its first sighting. */
function getObserver(): IntersectionObserver {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // Content that arrives above the visible area (late data, restored scroll) counts as seen.
        if (!entry.isIntersecting && entry.boundingClientRect.bottom > 0) continue;
        callbacks.get(entry.target)?.();
        callbacks.delete(entry.target);
        observer?.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -32px 0px' },
  );
  return observer;
}

/** True from the first time the element scrolls into view. */
export function useInViewOnce() {
  const node = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(() => typeof IntersectionObserver === 'undefined');
  // A callback ref, so one hook can serve any element type.
  const ref = useCallback((el: HTMLElement | null) => {
    node.current = el;
  }, []);

  useEffect(() => {
    const el = node.current;
    if (shown || !el) return;
    const io = getObserver();
    callbacks.set(el, () => setShown(true));
    io.observe(el);
    return () => {
      callbacks.delete(el);
      io.unobserve(el);
    };
  }, [shown]);

  return { ref, shown };
}
