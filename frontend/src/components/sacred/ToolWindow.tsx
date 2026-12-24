import { motion } from 'framer-motion';
import { ReactNode, useId, useState } from 'react';

import { RASHIS } from '../../data/jyotish';
import { moonPath, skyAt } from '../../utils/sky';
import { rashiPath } from './RashiGlyph';

/**
 * A temple window beside each tool's title. Every window shows what its page
 * works with, and the Moons in it are tonight's. Each scene plays once on load.
 */

export type ToolScene = 'kundali' | 'horoscope' | 'panchang' | 'muhurat' | 'matching';

const ARCH =
  'M18 172V86C18 76 24 69 33 67C33 55 41 47 53 46C57 33 69 25 80 13C91 25 103 33 107 46C119 47 127 55 127 67C136 69 142 76 142 86V172Z';
const EASE = [0.16, 1, 0.3, 1] as const;
const line = 'fill-none stroke-gold-hairline';

function Moon({ x, y, r, elongation }: { x: number; y: number; r: number; elongation: number }) {
  const { d, flip } = moonPath(elongation, r);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} className="fill-surface-container stroke-gold-hairline" strokeWidth={1} />
      <path d={d} transform={flip ? 'scale(-1 1)' : undefined} className="fill-night-ivory" />
    </g>
  );
}

/** Tonight's Moon above the sign it is passing through. */
function Horoscope() {
  const [sky] = useState(() => skyAt(new Date()));
  const moon = sky.grahas.find((g) => g.key === 'moon')?.longitude ?? 0;
  const sign = Math.floor(moon / 30);
  const at = (r: number, deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  };
  return (
    <>
      <circle cx={80} cy={78} r={42} className="fill-gold-hairline" opacity={0.14} />
      <motion.g initial={{ y: 26, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1.4, ease: EASE }}>
        <Moon x={80} y={78} r={28} elongation={sky.elongation} />
      </motion.g>
      <g transform="translate(80 230)">
        <motion.g initial={{ rotate: 75 }} animate={{ rotate: 0 }} transition={{ duration: 1.8, ease: EASE }}>
          {/* Sets the group's box, so it turns about the centre of the wheel. */}
          <circle r={112} className="fill-night stroke-gold-hairline" strokeWidth={1.6} />
          {[-2, -1, 0, 1, 2].map((k) => (
            <g key={k} transform={`rotate(${k * 30})`}>
              <path
                d={`M${at(112, -15)}A112 112 0 0 1 ${at(112, 15)}L${at(74, 15)}A74 74 0 0 0 ${at(74, -15)}Z`}
                className={`stroke-gold-hairline ${k === 0 ? 'fill-kumkum' : 'fill-surface-container'}`}
                strokeWidth={1.2}
              />
              <path
                d={rashiPath(RASHIS[(sign + k + 12) % 12].key)}
                transform="translate(-13.2 -106.2) scale(1.1)"
                className={`fill-none ${k === 0 ? 'stroke-night-ivory' : 'stroke-gold-hairline'}`}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          ))}
        </motion.g>
      </g>
    </>
  );
}

/** The Moon two nights either side of tonight, over a temple at sunrise. */
function Panchang() {
  const [elongation] = useState(() => skyAt(new Date()).elongation);
  return (
    <>
      <motion.g initial={{ y: 44 }} animate={{ y: 0 }} transition={{ duration: 1.8, ease: EASE }}>
        <circle cx={80} cy={136} r={38} className="fill-gold-hairline" />
        <circle cx={80} cy={136} r={45} className={line} strokeWidth={3} strokeDasharray="0.1 7.85" strokeLinecap="round" />
      </motion.g>
      {[-2, -1, 0, 1, 2].map((k) => (
        <motion.g key={k} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.5 + (k + 2) * 0.12 }}>
          <Moon x={80 + k * 23} y={(k ? 56 : 52) + k * k * 6} r={k ? 7.5 : 13} elongation={(elongation + k * 12.19 + 360) % 360} />
        </motion.g>
      ))}
      <g className="fill-night stroke-gold-hairline" strokeWidth={1.2} strokeLinejoin="round">
        <path d="M34 164V150C35 140 41 134 43 126H49C51 134 57 140 58 150V164ZM102 164V150C103 140 109 134 111 126H117C119 134 125 140 126 150V164Z" />
        <path d="M58 164V144C60 126 71 116 75 102H85C89 116 100 126 102 144V164Z" />
        <path d="M73 102H87V97H73ZM80 97V88" />
        <path d="M61 138H99M66 126H94M71 114H89" className={line} />
      </g>
      <path d="M80 88L92 91.5L80 95Z" className="fill-night-ivory" />
      <path d="M73 164V152C73 145 87 145 87 152V164Z" className="fill-gold-hairline" />
      <path d="M18 164H142V172H18Z" className="fill-night" />
    </>
  );
}

/** A ghati: a pierced bowl that fills and sinks, the old way to time a muhurat. */
function Muhurat() {
  const strand = 'M18 68Q80 112 142 68';
  return (
    <>
      <path d={strand} className={line} strokeWidth={7} strokeDasharray="0.1 7.2" strokeLinecap="round" />
      <path d={strand} className="fill-none stroke-kumkum" strokeWidth={3.2} strokeDasharray="0.1 7.2" strokeLinecap="round" />
      <ellipse cx={80} cy={122} rx={48} ry={11} className="fill-surface-container stroke-gold-hairline" strokeWidth={1.6} />
      {[1, 2].map((i) => (
        <motion.ellipse key={i} cx={80} cy={123} rx={24} ry={5.5} className="fill-none stroke-night-ivory" strokeWidth={0.9}
          initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: [0.9, 1.75], opacity: [0, 0.7, 0] }} transition={{ duration: 2.2, delay: 0.5 + i * 0.7, ease: 'easeOut' }} />
      ))}
      <motion.g initial={{ y: -16 }} animate={{ y: 0 }} transition={{ duration: 2.8, delay: 0.2, ease: 'easeInOut' }}>
        <path d="M57 113C58 135 102 135 103 113Z" className="fill-gold-hairline stroke-night" strokeWidth={0.8} />
        <ellipse cx={80} cy={113} rx={23} ry={5.5} className="fill-night-ivory stroke-night" strokeWidth={0.8} />
        <ellipse cx={80} cy={114} rx={18} ry={3.6} className="fill-surface-container" />
      </motion.g>
      {/* Front of the basin, so the bowl sinks behind it */}
      <path d="M32 122C32 129 53 133 80 133S128 129 128 122C128 148 108 162 80 162S32 148 32 122Z" className="fill-madder stroke-gold-hairline" strokeWidth={1.6} />
      <path d="M38 142C54 151 106 151 122 142" className={line} strokeWidth={3} strokeDasharray="0.1 6" strokeLinecap="round" />
      <path d="M60 160H100L106 172H54Z" className="fill-gold-hairline" />
    </>
  );
}

/** Two lamps sharing one flame, under a light for each of the 36 gunas. */
function Matching() {
  return (
    <>
      {Array.from({ length: 36 }, (_, i) => {
        const r = i < 18 ? 51 : 42;
        const a = ((i % 18) / 17) * Math.PI;
        return (
          <motion.circle key={i} cx={80 - r * Math.cos(a)} cy={104 - r * Math.sin(a)} r={1.9} className="fill-gold-hairline"
            initial={{ opacity: 0.15 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.8 + i * 0.035 }} />
        );
      })}
      <circle cx={80} cy={102} r={27} className="fill-gold-hairline" opacity={0.22} />
      {[1, -1].map((side) => (
        <g key={side} transform={side < 0 ? 'translate(160 0) scale(-1 1)' : undefined}>
          <motion.g initial={{ x: -26 }} animate={{ x: 0 }} transition={{ duration: 1.5, ease: EASE }}>
            <path d="M60 135C49 122 66 112 80 80C84 103 79 126 60 135Z" className="fill-gold-hairline" />
            <path d="M62 131C57 122 69 114 78 96C79 112 74 125 62 131Z" className="fill-night-ivory" />
            <path d="M27 133C35 139 60 138 78 131C75 153 34 155 27 133Z" className={side > 0 ? 'fill-kumkum stroke-gold-hairline' : 'fill-surface-container stroke-gold-hairline'} strokeWidth={1.6} />
            <path d="M46 149H60L65 164H41Z" className="fill-gold-hairline" />
          </motion.g>
        </g>
      ))}
      <path d="M26 164H134V172H26Z" className="fill-night" />
    </>
  );
}

/** The North Indian chart, ruled line by line. */
function Kundali() {
  const grahas = [[80, 84, 5.5, 1], [58, 108, 4, 0], [103, 103, 3.8, 0], [102, 114, 3.2, 1], [80, 132, 4.6, 0], [57, 73, 3, 0], [116, 131, 3.2, 1]];
  return (
    <>
      <path d="M36 64H124V152H36Z" className="fill-night" />
      {['M36 64H124V152H36Z', 'M36 64L124 152', 'M124 64L36 152', 'M80 64L124 108L80 152L36 108Z'].map((d, i) => (
        <motion.path key={d} d={d} className={line} strokeWidth={i ? 1.5 : 2.2}
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: i * 0.25, ease: 'easeInOut' }} />
      ))}
      {grahas.map(([x, y, r, red], i) => (
        <motion.circle key={i} cx={x} cy={y} r={r} className={red ? 'fill-kumkum' : 'fill-night-ivory'}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 1.2 + i * 0.08 }} />
      ))}
    </>
  );
}

const SCENES: Record<ToolScene, { sky: string; art: () => ReactNode }> = {
  kundali: { sky: 'fill-madder', art: Kundali },
  horoscope: { sky: 'fill-night', art: Horoscope },
  panchang: { sky: 'fill-kumkum', art: Panchang },
  muhurat: { sky: 'fill-[#2F6B57]', art: Muhurat },
  matching: { sky: 'fill-madder', art: Matching },
};

export function ToolWindow({ scene, className = '' }: { scene: ToolScene; className?: string }) {
  const id = useId().replace(/:/g, '');
  const { sky, art: Art } = SCENES[scene];
  return (
    <svg viewBox="4 4 152 180" aria-hidden="true" className={className}>
      <clipPath id={`window-${id}`}>
        <path d={ARCH} />
      </clipPath>
      <path d={ARCH} className={sky} />
      <g clipPath={`url(#window-${id})`}>
        <Art />
      </g>
      <path d={ARCH} className={line} strokeWidth={3} strokeLinejoin="round" />
      <path d="M8 172H152V177H8ZM14 177H146V182H14Z" className="fill-gold-hairline" />
    </svg>
  );
}
