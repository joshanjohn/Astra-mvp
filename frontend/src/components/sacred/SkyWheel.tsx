import { motion } from 'framer-motion';
import { useId, useMemo } from 'react';

import { GRAHAS, NAKSHATRA_SCRIPT, RASHIS } from '../../data/jyotish';
import { GrahaKey, Sky } from '../../utils/sky';
import { rashiPath } from './RashiGlyph';

/**
 * The sky as a temple-ceiling chakra: 27 nakshatras on the rim, the 12 rashis,
 * and the nine grahas where they stand now, around the Moon in its real phase.
 * On load the rings turn into alignment and each graha travels from the start
 * of Mesha to its place. After that nothing moves, so it stays readable.
 */

const point = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)] as const;
};
const line = (r1: number, r2: number, deg: number) => {
  const [x1, y1] = point(r1, deg);
  const [x2, y2] = point(r2, deg);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
};
const wedge = (r1: number, r2: number, from: number, to: number) => {
  const [a, b, c, d] = [point(r2, from), point(r2, to), point(r1, to), point(r1, from)];
  return `M${a} A${r2} ${r2} 0 0 1 ${b} L${c} A${r1} ${r1} 0 0 0 ${d}Z`;
};

const EASE = [0.16, 1, 0.3, 1] as const;
const NAK = 360 / 27;
const LANES = [212, 176, 143];
const TEXT_FONT = "'Tiro Devanagari Sanskrit', serif";

/** Grahas close together step inwards so their marks never overlap. */
function withLanes(sky: Sky) {
  const sorted = [...sky.grahas].sort((a, b) => a.longitude - b.longitude);
  const placed: { key: GrahaKey; longitude: number; lane: number }[] = [];
  for (const g of sorted) {
    const near = placed.filter((p) => {
      const gap = Math.abs(p.longitude - g.longitude);
      return Math.min(gap, 360 - gap) < 13;
    });
    const lane = LANES.findIndex((_, i) => !near.some((p) => p.lane === i));
    placed.push({ ...g, lane: lane < 0 ? 0 : lane });
  }
  return placed;
}

/** The lit part of the Moon. `elongation` is Moon minus Sun in degrees. */
function moonPath(elongation: number, r: number) {
  const waxing = elongation < 180;
  const e = waxing ? elongation : 360 - elongation;
  const rx = Math.abs(Math.cos((e * Math.PI) / 180)) * r;
  const d = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${e < 90 ? 0 : 1} 0 ${-r}Z`;
  return { d, flip: !waxing };
}

interface SkyWheelProps {
  sky: Sky;
  active: GrahaKey;
  onActive: (g: GrahaKey) => void;
  className?: string;
}

export function SkyWheel({ sky, active, onActive, className = '' }: SkyWheelProps) {
  const id = useId().replace(/:/g, '');
  const grahas = useMemo(() => withLanes(sky), [sky]);
  const moon = moonPath(sky.elongation, 74);
  const activeLongitude = sky.grahas.find((g) => g.key === active)?.longitude ?? 0;
  const activeSign = Math.floor(activeLongitude / 30);

  return (
    <svg viewBox="-400 -400 800 800" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={`moon-${id}`} cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#FFF9E6" />
          <stop offset="1" stopColor="#E3CC93" />
        </radialGradient>
        <radialGradient id={`halo-${id}`}>
          <stop offset="0.45" stopColor="#F4CF74" stopOpacity="0.34" />
          <stop offset="1" stopColor="#F4CF74" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle r={396} className="fill-night" opacity={0.72} />

      {/* Rim: the 27 nakshatras */}
      <motion.g initial={{ rotate: -80, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 2.4, ease: EASE }}>
        <circle r={396} className="fill-none stroke-gold-hairline" strokeWidth={2.4} />
        <circle r={388} className="fill-none stroke-kumkum" strokeWidth={1.2} />
        <circle r={344} className="fill-none stroke-gold-hairline" strokeWidth={1} />
        <path d={NAKSHATRA_SCRIPT.map((_, i) => line(344, 388, i * NAK)).join('')} className="stroke-gold-hairline" strokeWidth={0.8} opacity={0.6} />
        {NAKSHATRA_SCRIPT.map((n, i) => {
          const mid = (i + 0.5) * NAK;
          const under = mid > 90 && mid < 270;
          const [x, y] = point(366, mid);
          return (
            <text
              key={n}
              transform={`translate(${x} ${y}) rotate(${under ? mid + 180 : mid})`}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={13.5}
              fontFamily={TEXT_FONT}
              className="fill-night-ivory"
              opacity={0.85}
            >
              {n}
            </text>
          );
        })}
      </motion.g>

      {/* The 12 rashis */}
      <motion.g initial={{ rotate: 60, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} transition={{ duration: 2.2, delay: 0.1, ease: EASE }}>
        <circle r={336} className="fill-none stroke-gold-hairline" strokeWidth={5} strokeDasharray="0.1 11.62" strokeLinecap="round" />
        <circle r={328} className="fill-none stroke-gold-hairline" strokeWidth={1.4} />
        {RASHIS.map((r, i) => {
          const [gx, gy] = point(294, i * 30 + 15);
          const [tx, ty] = point(255, i * 30 + 15);
          const on = i === activeSign;
          return (
            <g key={r.key}>
              <path
                d={wedge(236, 328, i * 30, (i + 1) * 30)}
                className={on ? 'fill-kumkum' : i % 2 ? 'fill-madder' : 'fill-surface-container'}
                opacity={on ? 1 : 0.75}
                style={{ transition: 'fill 0.35s, opacity 0.35s' }}
              />
              <path
                d={rashiPath(r.key)}
                transform={`translate(${gx - 19} ${gy - 19}) scale(1.6)`}
                className={`fill-none ${on ? 'stroke-night-ivory' : 'stroke-gold-hairline'}`}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text x={tx} y={ty} textAnchor="middle" dominantBaseline="central" fontSize={15} fontFamily={TEXT_FONT} className="fill-night-ivory">
                {r.script}
              </text>
            </g>
          );
        })}
        <path d={RASHIS.map((_, i) => line(236, 328, i * 30)).join('')} className="stroke-gold-hairline" strokeWidth={1.2} />
        <circle r={236} className="fill-none stroke-gold-hairline" strokeWidth={1.4} />
      </motion.g>

      {/* The Moon tonight, on a lotus */}
      <motion.g initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.6, delay: 0.2, ease: EASE }}>
        <circle r={150} fill={`url(#halo-${id})`} />
        {Array.from({ length: 24 }, (_, i) => (
          <path
            key={i}
            d="M0 -84C9 -94 9 -104 0 -116C-9 -104 -9 -94 0 -84Z"
            transform={`rotate(${i * 15})`}
            className={i % 2 ? 'fill-none stroke-gold-hairline' : 'fill-gold-hairline stroke-gold-hairline'}
            strokeWidth={1}
          />
        ))}
        <circle r={78} className="fill-surface-container stroke-gold-hairline" strokeWidth={2} />
        <g transform={moon.flip ? 'scale(-1 1)' : undefined}>
          <path d={moon.d} fill={`url(#moon-${id})`} />
        </g>
        <g fill="#B79A5C" opacity={0.2}>
          <circle cx={-24} cy={-22} r={15} />
          <circle cx={10} cy={-34} r={9} />
          <circle cx={22} cy={6} r={17} />
          <circle cx={-14} cy={28} r={11} />
        </g>
      </motion.g>

      {/* The nine grahas */}
      {grahas.map((g, i) => {
        const on = g.key === active;
        const move = { duration: 2.1, delay: 0.5 + i * 0.07, ease: EASE };
        return (
          <motion.g key={g.key} initial={{ rotate: 0, opacity: 0 }} animate={{ rotate: g.longitude, opacity: 1 }} transition={move}>
            {/* Sets the group's box, so it turns about the centre of the wheel. */}
            <circle r={399} fill="none" />
            <path d={`M0 -236V${-LANES[g.lane] - 17}`} className="stroke-gold-hairline" strokeWidth={on ? 2 : 0.8} opacity={on ? 1 : 0.45} />
            <g transform={`translate(0 ${-LANES[g.lane]})`} onPointerEnter={() => onActive(g.key)} onClick={() => onActive(g.key)} className="cursor-pointer">
              <motion.g initial={{ rotate: 0 }} animate={{ rotate: -g.longitude }} transition={move}>
                <circle r={22} fill="transparent" />
                <circle
                  r={17}
                  className={on ? 'fill-gold-hairline stroke-night-ivory' : 'fill-night stroke-gold-hairline'}
                  strokeWidth={on ? 2.4 : 1.5}
                  style={{ transition: 'fill 0.25s' }}
                />
                <text textAnchor="middle" dominantBaseline="central" y={1} fontSize={16} fontFamily={TEXT_FONT} className={on ? 'fill-night' : 'fill-night-ivory'}>
                  {GRAHAS[g.key].mark}
                </text>
              </motion.g>
            </g>
          </motion.g>
        );
      })}
    </svg>
  );
}
