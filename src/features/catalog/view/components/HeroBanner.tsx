import { Link } from 'react-router-dom';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { SectionAccent } from '../../../../components/ui/SectionAccent';
import { TRUST_METRICS } from '../../../../data/catalogData';

function VedicZodiacMandalaSvg() {
  const spokes = Array.from({ length: 12 }, (_, idx) => idx * 30);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 240"
      className="w-full h-full zodiac-spin text-primary"
      fill="none"
    >
      <circle cx="120" cy="120" r="112" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 3" />
      <circle cx="120" cy="120" r="96" stroke="#D4AF37" strokeWidth="1.4" />
      <circle cx="120" cy="120" r="74" stroke="currentColor" strokeWidth="1" />
      <circle cx="120" cy="120" r="46" stroke="#D4AF37" strokeWidth="1" strokeDasharray="2 3" />
      {spokes.map((angle) => (
        <line
          key={angle}
          x1="120"
          y1="24"
          x2="120"
          y2="74"
          stroke="currentColor"
          strokeWidth="0.9"
          transform={`rotate(${angle} 120 120)`}
        />
      ))}
      <polygon
        points="120,46 194,120 120,194 46,120"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <polygon
        points="68,68 172,68 172,172 68,172"
        stroke="#D4AF37"
        strokeWidth="1"
      />
      <circle cx="120" cy="120" r="12" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="120" cy="120" r="4" fill="currentColor" />
    </svg>
  );
}

export function HeroBanner() {
  return (
    <section className="relative px-gutter-mobile md:px-margin pt-space-md md:pt-space-xl pb-space-lg flex flex-col gap-space-md md:gap-space-lg overflow-hidden max-w-[1280px] w-full mx-auto">
      <SectionAccent variant="floral" />
      <div className="absolute -top-12 -right-12 w-48 md:w-80 h-48 md:h-80 rounded-full bg-secondary-container/30 blur-3xl pointer-events-none" />
      <div className="absolute top-24 -left-10 w-36 md:w-64 h-36 md:h-64 rounded-full bg-primary-fixed/40 blur-2xl pointer-events-none" />

      {/* Spinning Vedic Zodiac Wheel */}
      <div
        aria-hidden="true"
        className="absolute -right-12 md:right-4 top-8 md:top-6 w-[210px] md:w-[320px] h-[210px] md:h-[320px] opacity-30 md:opacity-35 pointer-events-none select-none z-0"
      >
        <VedicZodiacMandalaSvg />
      </div>

      {/* Category Pill Badge & Sanskrit Invocation */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 pl-1 pr-3 py-0.5 rounded-full bg-surface-container/95 text-on-surface-variant shadow-sm border border-primary/15">
          <img
            src="/images/surya-emblem.png"
            alt=""
            className="w-5 h-5 rounded-full object-cover border border-primary/25 shrink-0"
          />
          <span className="font-label-sm text-label-sm tracking-wider uppercase font-semibold whitespace-nowrap">
            Kashi Jyotish Parampara
          </span>
        </div>
        <span lang="sa" className="font-scripture text-label-sm md:text-body-sm text-primary tracking-wider shrink-0">
          ॥ ॐ श्री गणेशाय नमः ॥
        </span>
      </div>

      {/* Main Editorial Headline */}
      <div className="relative z-10 flex flex-col gap-2 md:gap-4 pr-6 md:max-w-3xl">
        <h1 className="font-headline-lg-mobile md:font-display-lg text-headline-lg-mobile md:text-display-lg text-secondary tracking-tight leading-[1.15]">
          Your Celestial Blueprint,
          <br />
          <span className="text-primary italic">Read by Kashi Acharyas.</span>
        </h1>
        <p className="font-body-editorial md:font-body-lg text-body-md md:text-body-lg text-on-surface-variant max-w-2xl">
          Hand-audited Brihat Parashara &amp; Jaimini birth ledgers—calibrated to your exact
          coordinates in 2–4 hours, with zero fear or superstition.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            to="/kundali"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg uppercase tracking-wider shadow-md transition-colors"
          >
            <MaterialIcon name="auto_awesome" className="text-[18px]" />
            <span>Launch Free Kundali Generator</span>
          </Link>
          <Link
            to="/order"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-surface-card hover:bg-surface-container text-on-surface border border-border-sand font-label-lg text-label-lg transition-colors"
          >
            <span>Order Scholar-Reviewed PDF</span>
          </Link>
        </div>
      </div>

      {/* Editorial Trust Strip */}
      <div className="relative z-10 grid grid-cols-3 gap-2 md:gap-4 bg-surface-container-low/95 backdrop-blur-sm p-2.5 md:p-4 rounded-xl shadow-sm border border-border-sand/60 md:max-w-2xl">
        {TRUST_METRICS.map((metric, index) => (
          <div
            key={metric.id}
            className={`flex flex-col items-center text-center p-1 md:p-2 ${
              index === 1 ? 'border-x border-border-sand/60' : ''
            }`}
          >
            <div className={`flex items-center gap-1.5 mb-0.5 ${metric.toneClass}`}>
              <span className="w-6 h-6 rounded-full bg-surface-card border border-primary/20 flex items-center justify-center shrink-0">
                <MaterialIcon name={metric.iconName} filled className="text-[15px]" />
              </span>
              <span className="font-title-md md:font-title-lg text-title-md md:text-title-lg font-bold text-on-surface">
                {metric.value}
              </span>
            </div>
            <span className="font-label-sm text-label-sm text-text-muted leading-tight">
              {metric.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
