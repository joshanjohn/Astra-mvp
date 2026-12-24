import { Link } from 'react-router-dom';

import { SuryaHalo } from '../../../../../components/sacred/SuryaHalo';
import { MaterialIcon } from '../../../../../components/ui/MaterialIcon';
import { Reveal } from '../../../../../components/motion/Reveal';
import { TextReveal } from '../../../../../components/motion/TextReveal';

export function ClosingSection() {
  return (
    <section
      aria-labelledby="consult-title"
      className="max-w-[1200px] mx-auto w-full px-gutter-mobile md:px-margin pb-space-2xl"
    >
      <div className="rounded-xl bg-secondary text-on-secondary p-space-lg md:p-space-xl grid grid-cols-1 md:grid-cols-[auto_1fr_auto] gap-space-lg md:items-center">
        <SuryaHalo className="w-24 h-24 md:w-36 md:h-36 -my-space-sm" />
        <div>
          <TextReveal as="h2" id="consult-title" className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">
            Prefer to talk it through?
          </TextReveal>
          <Reveal as="p" delay={180} className="mt-space-sm font-body-lg text-body-md md:text-body-lg text-on-secondary/85 max-w-[52ch]">
            A 60-minute call with an astrologer about your chart and your questions, for ₹499.
          </Reveal>
        </div>
        <Link
          to="/orders/tracking"
          className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-lg bg-surface-card text-secondary hover:bg-surface font-label-lg text-label-lg font-semibold transition-colors"
        >
          Book a consultation
        </Link>
      </div>

      <p className="mt-space-lg flex items-start gap-2 font-body-sm text-body-sm text-text-muted max-w-[70ch]">
        <MaterialIcon name="lock" className="text-[18px] text-secondary shrink-0" />
        <span>Your birth details are used only to prepare your chart and reports. We never sell or share them.</span>
      </p>
    </section>
  );
}
