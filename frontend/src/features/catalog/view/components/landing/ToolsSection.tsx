import { Link } from 'react-router-dom';

import { Reveal } from '../../../../../components/motion/Reveal';
import { TextReveal } from '../../../../../components/motion/TextReveal';
import { Plate, PlateName } from '../../../../../components/sacred/Plate';

const TOOLS: { to: string; art: PlateName; title: string; text: string }[] = [
  {
    to: '/horoscope',
    art: 'horoscope',
    title: 'Horoscope',
    text: 'Health, finance, love and career for your Moon sign, from today to the whole year.',
  },
  {
    to: '/panchang',
    art: 'panchang',
    title: 'Panchang calendar',
    text: 'Tithi, nakshatra, Rahu Kalam, Chaughadia and Hora for any date and place.',
  },
  {
    to: '/muhurat',
    art: 'muhurat',
    title: 'Auspicious times',
    text: 'Good dates and times for new work, a vehicle, property, griha pravesh, naming or mundan.',
  },
  {
    to: '/matching',
    art: 'matching',
    title: 'Compatibility',
    text: 'Guna Milan out of 36, with Manglik, Nadi and Bhakoot checks.',
  },
];

export function ToolsSection() {
  return (
    <section
      aria-labelledby="tools-title"
      className="max-w-[1280px] mx-auto w-full px-gutter-mobile md:px-margin pb-space-2xl md:pb-24 grid grid-cols-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-space-xl lg:gap-space-2xl"
    >
      <div>
        <TextReveal as="h2" id="tools-title" className="font-headline-lg text-[32px] leading-10 md:text-[44px] md:leading-[52px] text-secondary">
          Free Vedic tools
        </TextReveal>
        <Reveal as="p" delay={180} className="mt-space-sm font-body-lg text-[18px] leading-7 md:text-body-lg text-on-surface-variant max-w-[46ch]">
          Calculated from your birth details or your city. No sign-up needed.
        </Reveal>

        {/* The main tool gets the large plate. */}
        <Link to="/kundali" className="group block mt-space-xl">
          <Plate name="kundali" className="aspect-[4/3]" />
          <Reveal as="h3" variant="wipe" className="mt-space-lg font-headline-md text-headline-md text-on-surface">
            Birth chart (Kundali)
          </Reveal>
          <p className="mt-1 font-body-md text-body-md text-on-surface-variant max-w-[56ch]">
            Your full birth chart: D1 to D60 charts, Vimshottari dasha, yogas and doshas, KP system and a personal daily
            forecast. Download it as a PDF.
          </p>
          <span className="mt-space-md inline-flex items-center min-h-[48px] px-6 rounded-lg border border-primary text-primary group-hover:bg-primary group-hover:text-on-primary font-label-lg text-label-lg transition-colors">
            Make my birth chart
          </span>
        </Link>
      </div>

      <ul className="flex flex-col lg:pt-[60px]">
        {TOOLS.map((t) => (
          <li key={t.to} className="flex-1 border-t border-gold-hairline/40 last:border-b">
            <Link to={t.to} className="group h-full grid grid-cols-[104px_1fr] sm:grid-cols-[148px_1fr] items-center gap-space-md md:gap-space-lg py-space-lg">
              <Plate name={t.art} className="aspect-square transition-transform duration-300 group-hover:-translate-y-1 motion-reduce:transform-none" />
              <span>
                <Reveal as="span" variant="wipe" className="block font-headline-sm text-[22px] leading-8 text-on-surface group-hover:text-primary transition-colors">
                  {t.title}
                </Reveal>
                <span className="block mt-0.5 font-body-md text-body-md text-on-surface-variant max-w-[46ch]">{t.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
