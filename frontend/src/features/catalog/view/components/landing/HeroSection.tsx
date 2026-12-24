import { useState } from 'react';
import { Link } from 'react-router-dom';

import { Reveal } from '../../../../../components/motion/Reveal';
import { TextReveal } from '../../../../../components/motion/TextReveal';
import { ParticleField } from '../../../../../components/sacred/ParticleField';
import { SkyWheel } from '../../../../../components/sacred/SkyWheel';
import { GRAHAS, RASHIS } from '../../../../../data/jyotish';
import { GrahaKey, skyAt } from '../../../../../utils/sky';
import { TodayPanchangLeaf } from './TodayPanchangLeaf';

/** The live sky: where every graha stands as the page opens, read out one at a time. */
export function HeroSection() {
  const [sky] = useState(() => skyAt(new Date()));
  const [active, setActive] = useState<GrahaKey>('moon');
  const longitude = sky.grahas.find((g) => g.key === active)!.longitude;
  const sign = RASHIS[Math.floor(longitude / 30)];

  return (
    <div className="relative isolate overflow-hidden">
      <ParticleField variant="stars" className="absolute inset-0 w-full h-full -z-10" />
      <section
        aria-labelledby="hero-title"
        className="max-w-[1280px] mx-auto w-full px-gutter-mobile md:px-margin pt-space-xl lg:pt-space-md grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-rows-[1fr_auto_auto_1fr] gap-x-space-lg"
      >
        <div className="lg:col-start-1 lg:row-start-2">
          <TextReveal
            as="h1"
            id="hero-title"
            className="font-display-lg text-[44px] leading-[1.06] sm:text-[60px] lg:text-[72px] lg:leading-[1.02] text-secondary max-w-[12ch] text-balance"
          >
            Your birth chart, read the Vedic way.
          </TextReveal>
          <Reveal as="p" delay={180} className="mt-space-md font-body-lg text-[19px] leading-7 sm:text-[21px] sm:leading-8 text-on-surface-variant max-w-[44ch]">
            Read your horoscope, make your birth chart for free, or order a report that an astrologer reviews before it
            reaches you.
          </Reveal>
          <Reveal delay={320} className="flex flex-col sm:flex-row sm:items-center gap-x-space-lg gap-y-2 mt-space-lg">
            <Link
              to="/kundali"
              className="inline-flex items-center justify-center min-h-[54px] px-8 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-[16px] font-bold"
            >
              Make my free birth chart
            </Link>
            <a
              href="#reports"
              className="inline-flex items-center justify-center min-h-[48px] font-label-lg text-[15px] text-primary underline decoration-primary/40 underline-offset-[6px] hover:decoration-primary"
            >
              See reviewed reports
            </a>
          </Reveal>
        </div>

        <div className="mt-space-lg lg:mt-0 lg:col-start-2 lg:row-start-1 lg:row-span-4 lg:self-center">
          <SkyWheel sky={sky} active={active} onActive={setActive} className="w-full max-w-[640px] mx-auto lg:max-w-none" />
        </div>

        <div className="mt-space-md lg:mt-space-xl lg:col-start-1 lg:row-start-3">
          <h2 className="font-title-md text-title-md text-on-surface">The sky right now</h2>
          <p aria-live="polite" className="mt-0.5 font-body-md text-body-md text-on-surface-variant">
            {GRAHAS[active].name} ({GRAHAS[active].sanskrit}) is in {sign.sanskrit}, {sign.name}, at {Math.floor(longitude % 30)}°.
          </p>
          <div role="group" aria-label="Choose a graha" className="mt-space-sm grid grid-cols-9 gap-1 sm:flex sm:gap-1.5">
            {sky.grahas.map((g) => (
              <button
                key={g.key}
                type="button"
                aria-pressed={g.key === active}
                aria-label={GRAHAS[g.key].name}
                title={GRAHAS[g.key].name}
                onClick={() => setActive(g.key)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(g.key)}
                className={`w-full aspect-square sm:w-11 rounded-[9999px] border font-scripture text-[19px] leading-none transition-colors ${
                  g.key === active
                    ? 'bg-gold-hairline border-night-ivory text-night'
                    : 'bg-night border-gold-hairline/70 text-night-ivory hover:border-night-ivory'
                }`}
              >
                <span aria-hidden="true">{GRAHAS[g.key].mark}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto w-full px-gutter-mobile md:px-margin mt-space-xl lg:mt-space-lg pb-space-2xl md:pb-24">
        <TodayPanchangLeaf />
      </div>
    </div>
  );
}
