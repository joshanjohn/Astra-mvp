import { ReactNode } from 'react';

import { ManuscriptRule } from '../../../../components/sacred/Ornaments';
import { Reveal } from '../../../../components/motion/Reveal';
import { TextReveal } from '../../../../components/motion/TextReveal';

interface PageSectionProps {
  id: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  /** Manuscript rule above the section; off for the first section on a page. */
  divider?: boolean;
  className?: string;
}

/** One page section: optional ruled line, an h2 with intro, then content. Same rhythm on every sales page. */
export function PageSection({ id, title, intro, children, divider = true, className = '' }: PageSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-28 pb-space-2xl ${className}`}>
      {divider && <ManuscriptRule className="mb-space-2xl" />}
      <div className="max-w-[62ch] mb-space-lg md:mb-space-xl">
        <TextReveal as="h2" id={`${id}-title`} className="font-headline-lg text-headline-lg-mobile md:text-[40px] md:leading-[48px] text-secondary">
          {title}
        </TextReveal>
        {intro && <Reveal as="p" delay={180} className="mt-space-sm font-body-lg text-[18px] leading-7 md:text-body-lg text-on-surface-variant">{intro}</Reveal>}
      </div>
      {children}
    </section>
  );
}
