import { Link } from 'react-router-dom';

import { Reveal } from '../../../../../components/motion/Reveal';
import { TextReveal } from '../../../../../components/motion/TextReveal';
import { Diya } from '../../../../../components/sacred/Ornaments';
import { CONSULTATION, rupees } from '../../../../../data/offers';

export function ClosingSection() {
  return (
    <section aria-labelledby="consult-title" className="max-w-[1280px] mx-auto w-full px-gutter-mobile md:px-margin pb-space-2xl md:pb-24">
      <div className="flex flex-col items-center text-center">
        <Diya className="w-40 h-40 md:w-56 md:h-56" />
        <TextReveal as="h2" id="consult-title" className="font-headline-lg text-[32px] leading-10 md:text-[44px] md:leading-[52px] text-secondary">
          Prefer to talk it through?
        </TextReveal>
        <Reveal as="p" delay={180} className="mt-space-sm font-body-lg text-[18px] leading-7 md:text-body-lg text-on-surface-variant max-w-[46ch]">
          A 60-minute call with an astrologer about your chart and your questions, for {rupees(CONSULTATION.price)}.
        </Reveal>
        <Link
          to="/order?product=consultation"
          className="mt-space-lg inline-flex items-center justify-center min-h-[54px] px-8 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-[16px] font-bold"
        >
          Book a consultation
        </Link>
        <p className="mt-space-xl font-body-sm text-body-sm text-text-muted max-w-[60ch]">
          Your birth details are used only to prepare your chart and reports. We never sell or share them.
        </p>
      </div>
    </section>
  );
}
