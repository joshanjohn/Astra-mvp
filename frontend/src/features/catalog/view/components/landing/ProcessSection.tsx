import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { useRef } from 'react';

import { TextReveal } from '../../../../../components/motion/TextReveal';

const STEPS = [
  { mark: '१', title: 'Share your birth details', text: 'Date, time and place of birth. The place can be any city or village.' },
  { mark: '२', title: 'We calculate your chart', text: 'Planets, divisional charts, dashas, yogas and doshas for your exact birth moment.' },
  { mark: '३', title: 'An astrologer reviews it', text: 'An astrologer reads the chart and checks the report before it is sent.' },
  { mark: '४', title: 'You receive the PDF', text: 'Your report arrives by email, and you can follow its progress in the meantime.' },
];

/** The four steps, strung on one red cord like the leaves of a manuscript. The cord follows your scroll. */
export function ProcessSection() {
  const ref = useRef<HTMLOListElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.65'] });
  const drawn = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const cord = still ? 1 : drawn;

  return (
    <section aria-labelledby="process-title" className="max-w-[1280px] mx-auto w-full px-gutter-mobile md:px-margin pb-space-2xl md:pb-24">
      <TextReveal as="h2" id="process-title" className="font-headline-lg text-[32px] leading-10 md:text-[44px] md:leading-[52px] text-secondary">
        How a report reaches you
      </TextReveal>
      <ol ref={ref} className="relative mt-space-xl grid grid-cols-1 lg:grid-cols-4 gap-space-xl lg:gap-space-lg">
        <span aria-hidden="true" className="absolute left-[27px] top-0 bottom-10 w-[3px] bg-kumkum/20 lg:left-0 lg:right-0 lg:bottom-auto lg:top-[27px] lg:h-[3px] lg:w-auto" />
        <motion.span aria-hidden="true" style={{ scaleY: cord }} className="lg:hidden absolute left-[27px] top-0 bottom-10 w-[3px] bg-kumkum origin-top" />
        <motion.span aria-hidden="true" style={{ scaleX: cord }} className="hidden lg:block absolute inset-x-0 top-[27px] h-[3px] bg-kumkum origin-left" />
        {STEPS.map((s) => (
          <li key={s.title} className="relative flex gap-space-md lg:flex-col">
            <span
              aria-hidden="true"
              className="folio thali-olla shrink-0 w-14 h-14 rounded-[9999px] border-2 border-gold-hairline flex items-center justify-center font-scripture text-[26px] leading-none text-primary"
            >
              {s.mark}
            </span>
            <div className="pt-1 lg:pt-0">
              <h3 className="font-title-lg text-title-lg text-on-surface">{s.title}</h3>
              <p className="mt-1 font-body-md text-body-md text-on-surface-variant max-w-[40ch]">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
