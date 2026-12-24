import { motion, Variants } from 'framer-motion';
import { Link } from 'react-router-dom';

import { Reveal } from '../../../../../components/motion/Reveal';
import { TextReveal } from '../../../../../components/motion/TextReveal';
import { LotusMoulding } from '../../../../../components/sacred/Ornaments';
import { rashiPath } from '../../../../../components/sacred/RashiGlyph';
import { RASHIS } from '../../../../../data/jyotish';

const NICHE = 'M6 136V52q0-9 8-12q-1-10 9-13q2-9 13-9q6-8 24-14q18 6 24 14q11 0 13 9q10 3 9 13q8 3 8 12V136Z';
const MotionLink = motion.create(Link);

const lamp: Variants = {
  rest: { opacity: 0, scaleY: 0.6 },
  lit: { opacity: 1, scaleY: 1, transition: { duration: 0.45, ease: 'easeOut' } },
};
const glyph: Variants = {
  rest: { pathLength: 1 },
  lit: { pathLength: [0, 1], transition: { duration: 0.8, ease: 'easeInOut' } },
};

/** Twelve Moon signs in twelve temple niches. Pointing at one lights its lamp. */
export function SkySection() {
  return (
    <section aria-labelledby="sky-title" className="relative bg-madder text-night-ivory">
      <LotusMoulding />
      <div className="max-w-[1280px] mx-auto w-full px-gutter-mobile md:px-margin py-space-2xl md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-x-space-xl">
          <TextReveal as="h2" id="sky-title" className="font-headline-lg text-[32px] leading-10 md:text-[44px] md:leading-[52px]">
            Today&rsquo;s horoscope
          </TextReveal>
          <Reveal as="p" delay={180} className="mt-space-sm font-body-lg text-[18px] leading-7 md:text-body-lg text-night-ivory/90 max-w-[46ch]">
            Pick your Moon sign, the sign the Moon was in when you were born. Your birth chart shows it.
          </Reveal>
        </div>

        <ul className="mt-space-xl grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-x-3 gap-y-space-lg md:gap-x-space-lg">
          {RASHIS.map((r) => (
            <li key={r.key}>
              <MotionLink
                to={`/horoscope/${r.key}`}
                initial="rest"
                animate="rest"
                whileHover="lit"
                whileFocus="lit"
                className="block text-center"
              >
                <svg viewBox="0 0 120 142" aria-hidden="true" className="w-full max-w-[150px] mx-auto">
                  <path d={NICHE} className="fill-night stroke-gold-hairline" strokeWidth={2} />
                  <motion.path
                    d="M60 40C92 62 96 104 92 134H28C24 104 28 62 60 40Z"
                    className="fill-kumkum"
                    style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
                    variants={lamp}
                  />
                  <path d="M12 134V56q0-7 8-10q0-9 9-11q3-8 12-8q6-7 19-12q13 5 19 12q9 0 12 8q9 2 9 11q8 3 8 10V134" className="fill-none stroke-gold-hairline" strokeWidth={0.8} opacity={0.7} />
                  <motion.path
                    d={rashiPath(r.key)}
                    transform="translate(33 56) scale(2.25)"
                    className="fill-none stroke-night-ivory"
                    strokeWidth={1.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    variants={glyph}
                  />
                  <path d="M2 137H118" className="stroke-gold-hairline" strokeWidth={5} />
                </svg>
                <span className="block mt-2 font-title-md text-title-md">{r.name}</span>
                <span className="block font-body-sm text-body-sm text-night-ivory/85">{r.sanskrit}</span>
              </MotionLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
