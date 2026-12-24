import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';

import { PageShell } from '../../../../components/layout/PageShell';
import { OrnamentBand } from '../../../../components/sacred/OrnamentBand';
import { ZODIAC } from '../../../../components/sacred/ZodiacWheel';
import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { ApiNotice, LoadingBlock } from '../../../../components/vedic/ApiNotice';
import { useApiResource } from '../../../../components/vedic/useApiResource';
import { useAstraOrder } from '../../../../context/AstraOrderContext';
import { getHoroscopeApi } from '../../../../services/vedicApiService';
import { HoroscopePeriod } from '../../../../types/vedicTypes';
import { usePageMetadata } from '../../../../utils/seoHelper';
import { routeMeta } from '../../../../seo/routes';
import { AreaCard } from '../components/horoscope/AreaCard';
import { InfluenceLeaves } from '../components/horoscope/InfluenceLeaves';
import { PERIODS, TONE_META, rangeLabel, toneOf, whenLabel } from '../components/horoscope/horoscopeMeta';
import { PeriodNav } from '../components/horoscope/PeriodNav';
import { ScoreColumns } from '../components/horoscope/ScoreColumns';
import { SignPicker } from '../components/horoscope/SignPicker';
import { LanguageToggle, ToolHeader, ToolLanguage } from '../components/ToolsShared';
import { Reveal } from '../../../../components/motion/Reveal';
import { TextReveal } from '../../../../components/motion/TextReveal';
import { CountUp } from '../../../../components/motion/CountUp';

const SIGN_KEY = 'astra.moonSign';
const TEXT = '\uFE0E';

function savedSign() {
  try {
    const s = localStorage.getItem(SIGN_KEY);
    return s && ZODIAC.some((z) => z.key === s) ? s : null;
  } catch {
    return null;
  }
}

function SignMedallion({ glyph }: { glyph: string }) {
  return (
    <div aria-hidden="true" className="relative w-16 h-16 md:w-24 md:h-24 shrink-0">
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full">
        <circle cx={50} cy={50} r={47} className="fill-surface-card stroke-gold-hairline" strokeWidth={1.5} />
        <circle
          cx={50}
          cy={50}
          r={40}
          className="fill-none stroke-kumkum/60"
          strokeWidth={1}
          strokeDasharray="1 4.2"
          strokeLinecap="round"
        />
        <circle cx={50} cy={50} r={34} className="fill-primary-fixed/40" />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center text-primary text-[32px] md:text-[46px] leading-none"
        style={{
          fontFamily: "'Apple Symbols', 'Segoe UI Symbol', 'Noto Sans Symbols 2', serif",
        }}
      >
        {glyph + TEXT}
      </span>
    </div>
  );
}

export function HoroscopePage() {
  const [params] = useSearchParams();
  const { sign: pathSign } = useParams();
  const navigate = useNavigate();
  const { activeLanguage } = useAstraOrder();
  const [lang, setLang] = useState<ToolLanguage>(activeLanguage === 'hi-IN' ? 'hi' : 'en');

  // Each sign has its own address (/horoscope/leo); old ?sign= links still work.
  const legacySign = params.get('sign');
  const isSign = (s: string | null | undefined): s is string => ZODIAC.some((z) => z.key === s);
  const sign = isSign(pathSign) ? pathSign : isSign(legacySign) ? legacySign : (savedSign() ?? 'aries');
  const periodParam = params.get('period') as HoroscopePeriod | null;
  const period: HoroscopePeriod = PERIODS.some((p) => p.key === periodParam)
    ? (periodParam as HoroscopePeriod)
    : 'today';
  const zodiac = ZODIAC.find((z) => z.key === sign) ?? ZODIAC[0];
  const periodLabel = PERIODS.find((p) => p.key === period)?.label ?? 'Today';

  const baseMeta = routeMeta(isSign(pathSign) ? `/horoscope/${sign}` : '/horoscope');
  usePageMetadata({
    ...baseMeta,
    title: isSign(pathSign) && period !== 'today' ? `${zodiac.name} Horoscope ${periodLabel} | Astra` : baseMeta.title,
  });

  useEffect(() => {
    try {
      localStorage.setItem(SIGN_KEY, sign);
    } catch {
      /* private mode: nothing to remember */
    }
  }, [sign]);

  const update = (next: { sign?: string; period?: HoroscopePeriod }) => {
    const p = next.period ?? period;
    navigate(`/horoscope/${next.sign ?? sign}${p === 'today' ? '' : `?period=${p}`}`, { replace: true });
  };

  const { data, error, loading } = useApiResource(`horoscope-${sign}-${period}-${lang}`, () =>
    getHoroscopeApi(sign, period, lang),
  );
  const current = data && data.sign === sign && data.period === period && data.lang === lang ? data : null;
  const multi = (current?.timeline.length ?? 0) > 1;
  const tone = current ? TONE_META[toneOf(current.tone)] : null;

  if (!isSign(pathSign) && isSign(legacySign)) {
    return <Navigate to={`/horoscope/${legacySign}${period === 'today' ? '' : `?period=${period}`}`} replace />;
  }

  return (
    <PageShell mobileHeaderTitle="Horoscope">
      <div className="relative max-w-[1280px] mx-auto px-gutter-mobile md:px-margin py-space-md md:py-space-xl">
        {/* light lattice rails at the page edges on wide screens */}
        <OrnamentBand
          variant="lattice"
          orientation="vertical"
          className="hidden 2xl:block absolute -left-10 top-8 bottom-8 opacity-25"
        />
        <OrnamentBand
          variant="lattice"
          orientation="vertical"
          className="hidden 2xl:block absolute -right-10 top-8 bottom-8 opacity-25"
        />

        <ToolHeader title="Horoscope" intro="Daily, weekly, monthly and yearly forecasts for your Moon sign." />

        <div className="mt-space-lg">
          <SignPicker value={sign} onChange={(s) => update({ sign: s })} />
        </div>
        <OrnamentBand variant="beads" className="my-space-lg opacity-60" />

        <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-space-lg lg:gap-space-xl">
          <aside className="lg:sticky lg:top-28 lg:self-start flex flex-col gap-space-md">
            <PeriodNav sign={zodiac.name} value={period} onChange={(p) => update({ period: p })} />
            <div className="hidden lg:block">
              <LanguageToggle value={lang} onChange={setLang} />
            </div>
          </aside>

          <div className="min-w-0 flex flex-col gap-space-xl">
            <section aria-labelledby="reading-title" className="flex flex-col gap-space-md">
              <div className="flex items-center gap-space-md">
                <SignMedallion glyph={zodiac.glyph} />
                <div className="min-w-0 flex-1">
                  <TextReveal as="h2"
                    id="reading-title"
                    className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-secondary">
                    {zodiac.name} horoscope
                  </TextReveal>
                  <Reveal as="p" delay={180} className="font-body-md text-body-md text-text-muted">
                    {periodLabel}
                    {current ? ` · ${rangeLabel(period, current.start, current.end)}` : ''}
                  </Reveal>
                  <div className="lg:hidden mt-2">
                    <LanguageToggle value={lang} onChange={setLang} />
                  </div>
                </div>
              </div>

              {error && !current ? <ApiNotice error={error} /> : null}
              {!current && !error && (
                <LoadingBlock
                  label={
                    loading && (period === 'week' || period === 'month' || period === 'year')
                      ? `Reading ${periodLabel.toLowerCase()} for ${zodiac.name}. The first look can take a few seconds.`
                      : `Reading ${periodLabel.toLowerCase()} for ${zodiac.name}…`
                  }
                />
              )}

              {current && tone && (
                <motion.div
                  key={`${sign}-${period}-${lang}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col gap-space-xl"
                >
                  <div className="bg-surface-card border border-border-sand rounded-xl p-space-lg md:p-space-xl flex flex-col gap-space-md">
                    <div className="flex flex-wrap items-end gap-x-space-lg gap-y-space-sm">
                      <p className="flex items-baseline gap-1">
                        <span className="font-display-lg text-[56px] leading-none text-on-surface">
                          <CountUp value={current.score} />
                        </span>
                        <span className="font-body-md text-body-md text-text-muted">/100 overall</span>
                      </p>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-label-lg text-label-lg ${tone.chip}`}
                      >
                        <MaterialIcon name={tone.icon} className="text-[18px]" />
                        {tone.label}
                      </span>
                    </div>
                    <Reveal
                      as="p"
                      delay={200}
                      lang={current.lang === 'hi' ? 'hi' : undefined}
                      className="font-body-editorial text-[20px] leading-8 md:text-[22px] text-on-surface max-w-[60ch]"
                    >
                      {current.headline}
                    </Reveal>
                    {multi && (
                      <div className="pt-space-sm">
                        <p className="font-label-lg text-label-lg text-on-surface mb-space-sm">
                          Overall score by {period === 'year' ? 'month' : period === 'month' ? 'week' : 'day'}
                          {current.bestDate ? (
                            <span className="font-body-sm text-body-sm text-text-muted">
                              {' '}
                              · strongest: {whenLabel(current.bestDate, period)}
                            </span>
                          ) : null}
                        </p>
                        <ScoreColumns
                          points={current.timeline}
                          period={period}
                          label={`${zodiac.name} overall score by date`}
                        />
                      </div>
                    )}
                  </div>

                  <section
                    aria-label="Life areas"
                    className="grid grid-cols-1 md:grid-cols-2 gap-space-md md:gap-gutter"
                  >
                    {current.areas.map((a) => (
                      <AreaCard key={a.key} area={a} period={period} timeline={current.timeline} />
                    ))}
                  </section>

                  <InfluenceLeaves items={current.influences} />
                </motion.div>
              )}
            </section>

            <OrnamentBand variant="vine" className="opacity-50" />
            <p className="font-body-sm text-body-sm text-text-muted max-w-[70ch]">
              <strong className="font-semibold text-on-surface-variant">How scores work.</strong> Each area&rsquo;s
              score is half the reading&rsquo;s tone and half the share of that area&rsquo;s planetary influences that
              are supportive. Week, month and year views average daily readings: every day of the week, five days across
              the month, and the 15th of each month. These forecasts are for your Moon sign, not your full birth chart.{' '}
              <Link to="/kundali" className="text-primary underline underline-offset-2">
                Make your birth chart
              </Link>{' '}
              for a personal reading.
            </p>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
