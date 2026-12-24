import { CSSProperties, useState } from 'react';

import { useInViewOnce } from './useInViewOnce';

type TextPart = string | number;

interface TextRevealProps {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  /** Plain text only: it is split into words. Use <Reveal> for rich content. */
  children: TextPart | TextPart[];
  id?: string;
  className?: string;
  lang?: string;
  /** Milliseconds before the first word. */
  delay?: number;
}

/** Long titles share this much stagger, so they never take longer to read than short ones. */
const MAX_STAGGER_MS = 480;
const WORD_STAGGER_MS = 65;

/**
 * A title whose words rise from behind their baseline, arriving in gold and
 * drying to the title's own colour. Once settled the words are swapped back to
 * plain text, so selection, translation and line breaking are untouched.
 * The motion lives in index.css (`.text-reveal`); print and reduced motion skip it.
 */
export function TextReveal({ as: Tag = 'h2', children, id, className = '', lang, delay = 0 }: TextRevealProps) {
  const text = Array.isArray(children) ? children.join('') : String(children);
  const { ref, shown } = useInViewOnce();
  const [settled, setSettled] = useState<string | null>(null);
  const common = { ref, id, lang };

  if (settled === text) {
    return (
      <Tag {...common} className={className}>
        {text}
      </Tag>
    );
  }

  // Words (kept breakable after a hyphen) and the spaces between them.
  const parts = text.match(/\s+|[^\s-]*-+|[^\s-]+/g) ?? [];
  const wordCount = parts.filter((p) => p.trim()).length;
  const step = Math.min(WORD_STAGGER_MS, MAX_STAGGER_MS / Math.max(1, wordCount - 1));
  let index = 0;

  return (
    <Tag {...common} data-shown={shown || undefined} className={`text-reveal ${className}`}>
      {parts.map((part, i) => {
        if (!part.trim()) return part;
        const n = index++;
        return (
          <span key={`${text}-${i}`} className="text-reveal-word">
            <span
              style={{ '--reveal-delay': `${Math.round(delay + n * step)}ms` } as CSSProperties}
              onAnimationEnd={
                n === wordCount - 1 ? (e) => e.animationName === 'inkDry' && setSettled(text) : undefined
              }
            >
              {part}
            </span>
          </span>
        );
      })}
    </Tag>
  );
}
