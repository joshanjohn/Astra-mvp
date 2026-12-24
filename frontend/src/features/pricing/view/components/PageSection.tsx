import { ReactNode } from 'react';

import { OrnamentBand } from '../../../../components/sacred/OrnamentBand';
import { Reveal } from '../../../../components/motion/Reveal';
import { TextReveal } from '../../../../components/motion/TextReveal';

interface PageSectionProps {
  id: string;
  title: string;
  intro?: ReactNode;
  children: ReactNode;
  /** Bead band above the section; off for the first section on a page. */
  divider?: boolean;
  className?: string;
}

/** One page section: optional ornament rule, an h2 with intro, then content. Same rhythm on every sales page. */
export function PageSection({ id, title, intro, children, divider = true, className = '' }: PageSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-28 pb-space-2xl ${className}`}>
      {divider && <OrnamentBand variant="beads" className="mb-space-2xl opacity-60" />}
      <div className="max-w-[62ch] mb-space-lg md:mb-space-xl">
        <TextReveal as="h2" id={`${id}-title`} className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-secondary">
          {title}
        </TextReveal>
        {intro && <Reveal as="p" delay={180} className="mt-space-sm font-body-lg text-body-md md:text-body-lg text-on-surface-variant">{intro}</Reveal>}
      </div>
      {children}
    </section>
  );
}
