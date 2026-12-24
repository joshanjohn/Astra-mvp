import { OrnamentBand } from '../../../../../components/sacred/OrnamentBand';
import { Link } from 'react-router-dom';

import { OfferImage } from '../../../../../components/offers/OfferImage';
import { MaterialIcon } from '../../../../../components/ui/MaterialIcon';
import { Reveal } from '../../../../../components/motion/Reveal';
import { TextReveal } from '../../../../../components/motion/TextReveal';

const TOOLS = [
  {
    to: '/horoscope',
    icon: 'wb_twilight',
    image: '/images/tools/horoscope.webp',
    title: 'Horoscope',
    text: 'Health, finance, love and career for your Moon sign, from today to the whole year.',
  },
  {
    to: '/panchang',
    icon: 'calendar_month',
    image: '/images/tools/panchang.webp',
    title: 'Panchang calendar',
    text: 'Tithi, nakshatra, Rahu Kalam, Chaughadia and Hora for any date and place.',
  },
  {
    to: '/muhurat',
    icon: 'event_available',
    image: '/images/tools/muhurat.webp',
    title: 'Auspicious times',
    text: 'Good dates and times for new work, a vehicle, property, griha pravesh, naming or mundan.',
  },
  {
    to: '/matching',
    icon: 'diversity_1',
    image: '/images/tools/matching.webp',
    title: 'Compatibility',
    text: 'Guna Milan out of 36, with Manglik, Nadi and Bhakoot checks.',
  },
];

/** A North Indian (diamond) chart outline, drawn as the Kundali tool's emblem. */
function NorthChartMark() {
  return (
    <svg viewBox="0 0 160 160" aria-hidden="true" className="w-full h-full">
      <rect x="4" y="4" width="152" height="152" fill="none" className="stroke-gold-hairline" strokeWidth="1.5" />
      <path d="M4 4 L156 156 M156 4 L4 156" fill="none" className="stroke-outline-variant" strokeWidth="1" />
      <path d="M80 4 L156 80 L80 156 L4 80 Z" fill="none" className="stroke-primary" strokeWidth="1.5" />
      <text x="80" y="52" textAnchor="middle" fontSize="13" className="fill-primary" fontFamily="Yatra One, serif">
        Lagna
      </text>
    </svg>
  );
}

export function ToolsSection() {
  return (
    <section
      aria-labelledby="tools-title"
      className="max-w-[1200px] mx-auto w-full px-gutter-mobile md:px-margin pb-space-2xl"
    >
      <OrnamentBand variant="beads" className="mb-space-2xl opacity-60" />
      <div className="max-w-[60ch]">
        <TextReveal as="h2" id="tools-title" className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-secondary">
          Free Vedic tools
        </TextReveal>
        <Reveal as="p" delay={180} className="mt-space-sm font-body-lg text-body-md md:text-body-lg text-on-surface-variant">
          Calculated from your birth details or your city. No sign-up needed.
        </Reveal>
      </div>

      {/* Kundali: the main tool, given its own row */}
      <Link
        to="/kundali"
        className="group mt-space-xl grid grid-cols-[88px_1fr] sm:grid-cols-[120px_1fr_auto] items-center gap-space-md md:gap-space-lg rounded-xl bg-surface-card border border-border-sand p-space-md md:p-space-lg hover:border-primary transition-colors"
      >
        <OfferImage
          src="/images/tools/kundali.webp"
          alt=""
          fallbackIcon={<NorthChartMark />}
          className="w-[88px] h-[88px] sm:w-[120px] sm:h-[120px] rounded-lg"
        />
        <div>
          <Reveal as="h3" variant="wipe" className="font-headline-md text-headline-sm md:text-headline-md text-on-surface">
            Birth chart (Kundali)
          </Reveal>
          <Reveal as="p" delay={120} className="mt-1 font-body-md text-body-sm sm:text-body-md text-on-surface-variant max-w-[62ch]">
            Your full birth chart: D1 to D60 charts, Vimshottari dasha, yogas and doshas, KP system and a personal daily
            forecast. Download it as a PDF.
          </Reveal>
        </div>
        <span className="col-span-2 sm:col-span-1 inline-flex items-center justify-center min-h-[48px] px-5 rounded-lg bg-primary group-hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold transition-colors">
          Make my birth chart
        </span>
      </Link>

      {/* The four other tools as one ruled list */}
      <ul className="mt-space-lg grid grid-cols-1 md:grid-cols-2 border-t border-border-sand">
        {TOOLS.map((t) => (
          <li key={t.to} className="border-b border-border-sand md:odd:border-r md:odd:pr-space-lg md:even:pl-space-lg">
            <Link to={t.to} className="group flex items-start gap-space-md py-space-lg min-h-[48px]">
              <OfferImage
                src={t.image}
                alt=""
                fallbackIcon={t.icon}
                iconClassName="text-[28px]"
                className="w-14 h-14 rounded-lg shrink-0"
              />
              <span className="flex-1">
                <Reveal as="span" variant="wipe" className="block font-title-lg text-title-lg text-on-surface group-hover:text-primary transition-colors">
                  {t.title}
                </Reveal>
                <span className="block mt-0.5 font-body-md text-body-md text-on-surface-variant">{t.text}</span>
              </span>
              <MaterialIcon
                name="chevron_right"
                className="text-text-muted text-[24px] mt-0.5 shrink-0 group-hover:text-primary transition-colors"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
