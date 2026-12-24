import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

import { clockTime, isoDate } from '../../../../../components/vedic/format';
import { useApiResource } from '../../../../../components/vedic/useApiResource';
import { useAstraOrder } from '../../../../../context/AstraOrderContext';
import { getPanchangApi } from '../../../../../services/vedicApiService';
import { PanchangElement } from '../../../../../types/vedicTypes';

// The landing page shows today's Panchang for one fixed city, so every
// visitor shares a single cached calculation a day.
const CITY = { name: 'Hyderabad', latitude: 17.385, longitude: 78.4867, timezone: 'Asia/Kolkata' };

function todayInIndia(): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: CITY.timezone }).format(new Date());
  return /^\d{4}-\d{2}-\d{2}$/.test(parts) ? parts : isoDate();
}

const limbValue = (el?: PanchangElement) => (el ? [el.paksha, el.name].filter(Boolean).join(' ') : '');

/** Today's five limbs, written on one long palm leaf. */
export function TodayPanchangLeaf() {
  const { activeLanguage } = useAstraOrder();
  const lang = activeLanguage === 'hi-IN' ? 'hi' : 'en';
  const date = todayInIndia();
  const { data, error, loading } = useApiResource(`hero-panchang-${date}-${lang}`, () =>
    getPanchangApi(
      { date, latitude: CITY.latitude, longitude: CITY.longitude, timezoneOverride: CITY.timezone },
      lang,
    ),
  );
  const p = data?.data;
  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: CITY.timezone,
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
        { name: 'Karana', value: p.karanas?.[0]?.name ?? '', until: p.karanas?.[0]?.ends_at },
        { name: 'Vara', value: p.weekday.name, until: undefined },
      ]
    : [];
  const times = p
    ? [
        ['Sunrise', clockTime(p.sunrise)],
        ['Sunset', clockTime(p.sunset)],
        ...(p.rahu_kalam ? [['Rahu Kalam', `${p.rahu_kalam.start}–${p.rahu_kalam.end}`]] : []),
      ]
    : [];

  return (
    // The wrapper watches the scroll: a clipped element never counts as in view.
    <motion.div initial="rolled" whileInView="open" viewport={{ once: true, amount: 0.15 }}>
    <motion.aside
      aria-labelledby="today-panchang-title"
      variants={{
        rolled: { clipPath: 'inset(0% 48% 0% 48%)' },
        open: { clipPath: 'inset(0% 0% 0% 0%)', transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1] } },
      }}
      className="folio thali-olla relative px-space-lg py-space-lg md:px-20 md:py-space-xl"
    >
      <span aria-hidden="true" className="thali-olla-hole hidden md:block absolute left-8 top-1/2 -translate-y-1/2" />
      <span aria-hidden="true" className="thali-olla-hole hidden md:block absolute right-8 top-1/2 -translate-y-1/2" />

      <div className="flex flex-wrap items-baseline justify-between gap-x-space-lg gap-y-1">
        <div className="flex flex-wrap items-baseline gap-x-space-md">
          <h2 id="today-panchang-title" className="font-headline-md text-headline-md text-secondary">
            Today&rsquo;s Panchang
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            {CITY.name}, {dateLabel}
          </p>
        </div>
        <Link
          to="/panchang"
          className="inline-flex min-h-[44px] items-center font-label-lg text-label-lg text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
        >
          Panchang for your city
        </Link>
      </div>

      {loading && !p && (
        <div role="status" aria-label="Loading today's Panchang" className="mt-space-md h-24 bg-surface-container/60 animate-pulse motion-reduce:animate-none" />
      )}

      {error && !p ? (
        <p className="mt-space-sm font-body-md text-body-md text-on-surface-variant">
          Today&rsquo;s Panchang isn&rsquo;t available right now. You can still open the full Panchang for any date and
          city.
        </p>
      ) : null}

      {p && (
        <>
          <dl className="mt-space-md grid grid-cols-2 md:grid-cols-5 border-t border-primary/50">
            {limbs.map((l) => (
              <div key={l.name} className="py-3 pr-3 border-b border-primary/25 md:border-b-0 md:border-l md:first:border-l-0 md:pl-4 md:first:pl-0 last:col-span-2 md:last:col-span-1">
                <dt className="font-body-sm text-body-sm text-text-muted">{l.name}</dt>
                <dd>
                  <span className="block font-title-lg text-title-lg text-on-surface">{l.value}</span>
                  {l.until && <span className="block font-body-sm text-body-sm text-text-muted">until {clockTime(l.until)}</span>}
                </dd>
              </div>
            ))}
          </dl>
          <dl className="flex flex-wrap gap-x-space-xl gap-y-1 pt-3 md:border-t md:border-primary/50 font-body-md text-body-md">
            {times.map(([name, value]) => (
              <div key={name} className="flex gap-2">
                <dt className="text-text-muted">{name}</dt>
                <dd className="font-semibold text-on-surface">{value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </motion.aside>
    </motion.div>
  );
}
