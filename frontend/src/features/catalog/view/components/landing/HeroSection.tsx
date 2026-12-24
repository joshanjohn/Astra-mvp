import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';

import { clockTime, isoDate } from '../../../../../components/vedic/format';
import { useApiResource } from '../../../../../components/vedic/useApiResource';
import { ParticleField } from '../../../../../components/sacred/ParticleField';
import { useAstraOrder } from '../../../../../context/AstraOrderContext';
import { getPanchangApi } from '../../../../../services/vedicApiService';
import { PanchangElement } from '../../../../../types/vedicTypes';
import { Reveal } from '../../../../../components/motion/Reveal';
import { TextReveal } from '../../../../../components/motion/TextReveal';

// The landing page shows today's Panchang for one fixed city, so every
// visitor shares a single cached calculation a day.
const HERO_CITY = {
  name: 'Hyderabad',
  latitude: 17.385,
  longitude: 78.4867,
  timezone: 'Asia/Kolkata',
};

function todayInIndia(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: HERO_CITY.timezone,
  }).format(new Date());
  return /^\d{4}-\d{2}-\d{2}$/.test(parts) ? parts : isoDate();
}

function limbValue(el?: PanchangElement): string {
  if (!el) return '';
  return [el.paksha, el.name].filter(Boolean).join(' ');
}

function TodayPanchang() {
  const { activeLanguage } = useAstraOrder();
  const lang = activeLanguage === 'hi-IN' ? 'hi' : 'en';
  const date = todayInIndia();
  const reduce = useReducedMotion();
  const { data, error, loading } = useApiResource(`hero-panchang-${date}-${lang}`, () =>
    getPanchangApi(
      {
        date,
        latitude: HERO_CITY.latitude,
        longitude: HERO_CITY.longitude,
        timezoneOverride: HERO_CITY.timezone,
      },
      lang,
    ),
  );
  const p = data?.data;
  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: HERO_CITY.timezone,
  }).format(new Date(`${date}T12:00:00+05:30`));

  const limbs = p
    ? [
        { name: 'Tithi', value: limbValue(p.tithi), until: p.tithi.ends_at },
        {
          name: 'Nakshatra',
          value: `${p.nakshatra.name}${p.nakshatra.pada ? `, pada ${p.nakshatra.pada}` : ''}`,
          until: p.nakshatra.ends_at,
        },
        { name: 'Yoga', value: p.yoga.name, until: p.yoga.ends_at },
        {
          name: 'Karana',
          value: p.karanas?.[0]?.name ?? '',
          until: p.karanas?.[0]?.ends_at,
        },
        { name: 'Vara', value: p.weekday.name },
      ]
    : [];

  return (
    <aside
      aria-labelledby="today-panchang-title"
      className="relative bg-surface-card border border-border-sand rounded-xl shadow-[0_1px_0_rgba(212,175,55,0.6)] p-space-lg md:p-space-xl"
    >
      <div aria-hidden="true" className="absolute inset-x-space-lg md:inset-x-space-xl top-0 h-px bg-gold-hairline" />
      <Reveal as="h2" variant="wipe" id="today-panchang-title" className="font-headline-md text-headline-sm md:text-headline-md text-on-surface">
        Today&rsquo;s Panchang
      </Reveal>
      <p className="font-body-sm text-body-sm text-text-muted mt-0.5">
        {HERO_CITY.name}, {dateLabel}
      </p>

      {loading && !p && (
        <div role="status" className="mt-space-md space-y-3" aria-label="Loading today's Panchang">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="h-6 rounded bg-surface-container animate-pulse motion-reduce:animate-none" />
          ))}
        </div>
      )}

      {error && !p ? (
        <p className="mt-space-md font-body-md text-body-md text-on-surface-variant">
          Today&rsquo;s Panchang isn&rsquo;t available right now. You can still open the full Panchang for any date and
          city.
        </p>
      ) : null}

      {p && (
        <>
          <motion.dl
            className="mt-space-md divide-y divide-border-sand"
            initial="hidden"
            animate="shown"
            variants={{
              shown: {
                transition: {
                  staggerChildren: reduce ? 0 : 0.12,
                  delayChildren: reduce ? 0 : 0.15,
                },
              },
            }}
          >
            {limbs.map((l) => (
              <motion.div
                key={l.name}
                variants={{
                  hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 6 },
                  shown: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.35, ease: 'easeOut' },
                  },
                }}
                className="flex items-baseline justify-between gap-4 py-2.5"
              >
                <dt className="font-body-sm text-body-sm text-text-muted w-24 shrink-0">{l.name}</dt>
                <dd className="flex-1 text-right">
                  <span className="font-title-lg text-title-lg text-on-surface">{l.value}</span>
                  {l.until && (
                    <span className="block font-body-sm text-body-sm text-text-muted">until {clockTime(l.until)}</span>
                  )}
                </dd>
              </motion.div>
            ))}
          </motion.dl>

          <div className="mt-space-md grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-surface-container-low py-2">
              <p className="font-body-sm text-body-sm text-text-muted">Sunrise</p>
              <p className="font-label-lg text-label-lg text-on-surface">{clockTime(p.sunrise)}</p>
            </div>
            <div className="rounded-lg bg-surface-container-low py-2">
              <p className="font-body-sm text-body-sm text-text-muted">Sunset</p>
              <p className="font-label-lg text-label-lg text-on-surface">{clockTime(p.sunset)}</p>
            </div>
            {p.rahu_kalam && (
              <div className="rounded-lg bg-primary-fixed/50 py-2">
                <p className="font-body-sm text-body-sm text-on-primary-fixed-variant">Rahu Kalam</p>
                <p className="font-label-lg text-label-lg text-on-primary-fixed">
                  {p.rahu_kalam.start}–{p.rahu_kalam.end}
                </p>
              </div>
            )}
          </div>
        </>
      )}

      <Link
        to="/panchang"
        className="mt-space-md inline-flex min-h-[44px] items-center font-label-lg text-label-lg text-primary underline decoration-gold-hairline underline-offset-4 hover:decoration-primary"
      >
        Panchang and timings for your city
      </Link>
    </aside>
  );
}

export function HeroSection() {
  return (
    <div className="relative isolate overflow-hidden">
      {/* Gold dust settled into mandala rings, centred behind the Panchang card. */}
      <ParticleField
        variant="mandala"
        className="absolute -z-10 top-[400px] left-1/2 -translate-x-1/2 w-[760px] h-[760px] sm:top-[360px] lg:left-auto lg:translate-x-0 lg:top-1/2 lg:-translate-y-1/2 lg:right-[-13%] lg:w-[64%] lg:h-[820px]"
      />
      <section
        aria-labelledby="hero-title"
        className="max-w-[1200px] mx-auto w-full px-gutter-mobile md:px-margin pt-space-lg md:pt-space-2xl pb-space-2xl grid grid-cols-1 lg:grid-cols-12 gap-space-xl lg:gap-gutter items-center"
      >
        <div className="lg:col-span-7 flex flex-col gap-space-md">
          <TextReveal as="h1"
            id="hero-title"
            className="font-display-lg text-[40px] leading-[1.12] sm:text-[52px] lg:text-[64px] lg:leading-[1.06] text-secondary max-w-[18ch] text-balance">
            Your birth chart, read the Vedic way.
          </TextReveal>
          <Reveal as="p" delay={180} className="font-body-lg text-body-md sm:text-body-lg text-on-surface-variant max-w-[52ch]">
            Read your horoscope, make your birth chart for free, or order a report that an astrologer reviews before it
            reaches you.
          </Reveal>
          <Reveal delay={320} className="flex flex-col sm:flex-row gap-3 pt-space-sm">
            <Link
              to="/kundali"
              className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg font-semibold transition-colors"
            >
              Make my free birth chart
            </Link>
            <a
              href="#reports"
              className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-lg border border-outline-variant bg-surface-card hover:bg-surface-container-low text-on-surface font-label-lg text-label-lg font-semibold transition-colors"
            >
              See astrologer-reviewed reports
            </a>
          </Reveal>
        </div>
        <div className="lg:col-span-5">
          <TodayPanchang />
        </div>
      </section>
    </div>
  );
}
