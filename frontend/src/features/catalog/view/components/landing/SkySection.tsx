import { useState } from 'react';
import { Link } from 'react-router-dom';

import { ParticleField } from '../../../../../components/sacred/ParticleField';
import { ZODIAC, ZodiacWheel } from '../../../../../components/sacred/ZodiacWheel';
import { Reveal } from '../../../../../components/motion/Reveal';
import { TextReveal } from '../../../../../components/motion/TextReveal';

const SANSKRIT: Record<string, string> = {
  aries: 'Mesha',
  taurus: 'Vrishabha',
  gemini: 'Mithuna',
  cancer: 'Karka',
  leo: 'Simha',
  virgo: 'Kanya',
  libra: 'Tula',
  scorpio: 'Vrishchika',
  sagittarius: 'Dhanu',
  capricorn: 'Makara',
  aquarius: 'Kumbha',
  pisces: 'Meena',
};

/**
 * The night-sky band: a starfield, the zodiac wheel, and the twelve Moon signs.
 * Pointing at or focusing a sign turns the wheel to it.
 */
export function SkySection() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <section aria-labelledby="sky-title" className="relative isolate overflow-hidden bg-night text-night-ivory">
      <ParticleField variant="stars" className="absolute inset-0 w-full h-full -z-10" />
      <div className="max-w-[1200px] mx-auto w-full px-gutter-mobile md:px-margin py-space-2xl grid grid-cols-1 lg:grid-cols-12 gap-space-xl lg:gap-gutter items-center">
        <div className="lg:col-span-5 order-2 lg:order-1 flex justify-center">
          <ZodiacWheel activeSign={active} className="w-full max-w-[300px] sm:max-w-[420px] text-night-ivory" />
        </div>

        <div className="lg:col-span-7 order-1 lg:order-2">
          <TextReveal as="h2" id="sky-title" className="font-headline-lg text-headline-lg-mobile md:text-headline-lg">
            Today&rsquo;s horoscope
          </TextReveal>
          <Reveal as="p" delay={180} className="mt-space-sm font-body-lg text-body-md md:text-body-lg text-night-ivory/75 max-w-[52ch]">
            Pick your Moon sign, the sign the Moon was in when you were born. Your birth chart shows it.
          </Reveal>

          <ul className="mt-space-lg grid grid-cols-3 sm:grid-cols-4 gap-2" onMouseLeave={() => setActive(null)}>
            {ZODIAC.map((z) => (
              <li key={z.key}>
                <Link
                  to={`/horoscope/${z.key}`}
                  onMouseEnter={() => setActive(z.key)}
                  onFocus={() => setActive(z.key)}
                  onBlur={() => setActive(null)}
                  className={`flex flex-col items-center justify-center min-h-[72px] rounded-lg border px-1 py-2 text-center transition-colors ${
                    active === z.key
                      ? 'border-gold-hairline bg-night-ivory/10'
                      : 'border-night-ivory/20 hover:border-gold-hairline'
                  }`}
                >
                  <span className="font-label-lg text-label-lg">{z.name}</span>
                  <span className="font-body-sm text-body-sm text-night-ivory/65">{SANSKRIT[z.key]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
