import { ReactNode, useId } from 'react';

/**
 * Small painted plates in the manner of Indian manuscript miniatures: flat
 * pigment, a cusped arch, gold outlines. Original drawings, about 1 KB each.
 * The subject stays inside the middle square, so any crop works.
 */

export type PlateName =
  | 'kundali'
  | 'horoscope'
  | 'panchang'
  | 'muhurat'
  | 'matching'
  | 'full'
  | 'career'
  | 'love'
  | 'money'
  | 'consultation';

const C = {
  neel: '#1B2260',
  night: '#0F1438',
  gold: '#E0B04A',
  pale: '#F6E2AE',
  sindoor: '#C93A22',
  madder: '#7E1D1A',
  rose: '#E58A6B',
  leaf: '#E9CF94',
  ink: '#3A1A08',
  green: '#2F6B57',
};

const ring = (n: number, draw: (i: number) => ReactNode, cx: number, cy: number) =>
  Array.from({ length: n }, (_, i) => (
    <g key={i} transform={`translate(${cx} ${cy}) rotate(${(i * 360) / n})`}>
      {draw(i)}
    </g>
  ));

function Sun({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      {ring(
        20,
        (i) => (
          <path d={`M-${r * 0.13} -${r * 1.1}L0 -${r * (i % 2 ? 1.45 : 1.75)}L${r * 0.13} -${r * 1.1}Z`} fill={C.gold} />
        ),
        cx,
        cy,
      )}
      <circle cx={cx} cy={cy} r={r} fill={C.gold} />
      <circle cx={cx} cy={cy} r={r * 0.8} fill="none" stroke={C.madder} strokeWidth={1} />
    </g>
  );
}

function Lotus({ x, y, s = 1, fill = C.rose }: { x: number; y: number; s?: number; fill?: string }) {
  const petal = 'M0 0C-9 -8 -8 -22 0 -31C8 -22 9 -8 0 0Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={C.pale} strokeWidth={1}>
      {[-72, 72, -46, 46, -22, 22, 0].map((a) => (
        <path key={a} d={petal} transform={`rotate(${a})`} fill={fill} />
      ))}
    </g>
  );
}

function Lamp({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cy={-22} r={20} fill={C.gold} opacity={0.2} />
      <path d="M0 -8C-9 -14 -6 -24 0 -36C6 -24 9 -14 0 -8Z" fill={C.gold} />
      <path d="M0 -9C-4 -13 -3 -19 0 -25C3 -19 4 -13 0 -9Z" fill={C.pale} />
      <path d="M-24 -8C-20 8 20 8 24 -8C12 -3 -12 -3 -24 -8Z" fill={C.gold} />
      <path d="M-4 4H4L6 12H-6Z M-13 12H13V16H-13Z" fill={C.gold} />
    </g>
  );
}

function Leaf({ y, w = 116 }: { y: number; w?: number }) {
  return (
    <g>
      <rect x={120 - w / 2} y={y} width={w} height={17} fill={C.leaf} stroke={C.ink} strokeWidth={0.9} />
      <path d={`M${128 - w / 2} ${y + 5.5}H${104}M${136} ${y + 5.5}H${112 + w / 2}M${128 - w / 2} ${y + 11}H${104}M${136} ${y + 11}H${112 + w / 2}`} stroke={C.madder} strokeWidth={1.5} strokeDasharray="6 1.6 3 1.6" />
      <circle cx={120} cy={y + 8.5} r={2.6} fill={C.ink} />
    </g>
  );
}

const SUBJECT: Record<PlateName, { ground: string; sky: string; art: ReactNode }> = {
  kundali: {
    ground: C.madder,
    sky: C.neel,
    art: (
      <g fill="none" stroke={C.gold} strokeWidth={2}>
        <path d="M76 52H164V140H76Z" fill={C.night} />
        <path d="M76 52L164 140M164 52L76 140M120 52L164 96L120 140L76 96Z" strokeWidth={1.5} />
        <g stroke="none">
          <circle cx={120} cy={74} r={6} fill={C.sindoor} />
          <circle cx={98} cy={96} r={4.5} fill={C.pale} />
          <circle cx={142} cy={91} r={4} fill={C.gold} />
          <circle cx={143} cy={102} r={3.4} fill={C.rose} />
          <circle cx={120} cy={119} r={5} fill={C.gold} />
          <circle cx={98} cy={60} r={3} fill={C.pale} />
          <circle cx={156} cy={118} r={3.4} fill={C.sindoor} />
        </g>
      </g>
    ),
  },
  horoscope: {
    ground: C.neel,
    sky: C.madder,
    art: (
      <g>
        <circle cx={120} cy={98} r={52} fill={C.night} stroke={C.gold} strokeWidth={2} />
        {ring(12, () => <path d="M0 -30V-52" stroke={C.gold} />, 120, 98)}
        {ring(12, (i) => <circle cy={-41} r={i % 3 ? 2.6 : 4.4} transform="rotate(15)" fill={i % 3 ? C.pale : C.sindoor} />, 120, 98)}
        <Sun cx={120} cy={98} r={14} />
      </g>
    ),
  },
  panchang: {
    ground: C.sindoor,
    sky: C.neel,
    art: (
      <g>
        {[-2, -1, 0, 1, 2].map((i) => {
          const x = 120 + i * 24;
          const y = 58 + i * i * 4;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={8} fill={C.night} stroke={C.gold} strokeWidth={0.8} />
              <path
                d={
                  i === 0
                    ? `M${x} ${y - 8}A8 8 0 0 1 ${x} ${y + 8}A8 8 0 0 1 ${x} ${y - 8}Z`
                    : `M${x} ${y - 8}A8 8 0 0 ${i < 0 ? 1 : 0} ${x} ${y + 8}A${Math.abs(i) === 2 ? 5 : 2} 8 0 0 ${(i === -2) === (i < 0) && Math.abs(i) === 2 ? (i < 0 ? 0 : 1) : i < 0 ? 1 : 0} ${x} ${y - 8}Z`
                }
                fill={C.pale}
              />
            </g>
          );
        })}
        <g fill={C.gold} stroke={C.ink} strokeWidth={0.8}>
          <path d="M100 152V134C102 116 112 104 116 90H124C128 104 138 116 140 134V152Z" />
          <path d="M76 152V140C78 130 84 124 86 116H92C94 124 98 130 99 140V152ZM141 152V140C142 130 146 124 148 116H154C156 124 162 130 164 140V152Z" />
          <path d="M114 90H126V86H114ZM120 86V76" />
        </g>
        <path d="M120 76L131 79L120 83Z" fill={C.sindoor} />
        <path d="M114 152V142C114 136 126 136 126 142V152Z" fill={C.madder} />
        <path d="M103 126H137M106 116H134M110 106H130" stroke={C.madder} strokeWidth={1.2} />
        <rect x={50} y={152} width={140} height={28} fill={C.green} />
      </g>
    ),
  },
  muhurat: {
    ground: C.green,
    sky: C.madder,
    art: (
      <g>
        <path d="M58 60Q89 92 120 60Q151 92 182 60" fill="none" stroke={C.gold} strokeWidth={7} strokeDasharray="0.1 7.4" strokeLinecap="round" />
        <path d="M58 60Q89 92 120 60Q151 92 182 60" fill="none" stroke={C.sindoor} strokeWidth={3} strokeDasharray="0.1 7.4" strokeLinecap="round" />
        <g stroke={C.ink} strokeWidth={0.9}>
          <path d="M80 112C80 150 100 160 120 160S160 150 160 112Z" fill={C.gold} />
          <ellipse cx={120} cy={112} rx={42} ry={9} fill={C.pale} />
          <ellipse cx={120} cy={113} rx={36} ry={6.5} fill={C.neel} />
          <path d="M103 109C104 122 136 122 137 109Z" fill={C.gold} />
          <ellipse cx={120} cy={109} rx={17} ry={4} fill={C.pale} />
        </g>
        <path d="M86 130C100 138 140 138 154 130" fill="none" stroke={C.madder} strokeWidth={2} />
        <circle cx={120} cy={109} r={1.6} fill={C.ink} />
        <path d="M100 160H140L144 168H96Z" fill={C.gold} stroke={C.ink} strokeWidth={0.9} />
      </g>
    ),
  },
  matching: {
    ground: C.neel,
    sky: C.sindoor,
    art: (
      <g fill="none" strokeWidth={2}>
        <circle cx={102} cy={98} r={33} fill={C.night} stroke={C.gold} />
        <circle cx={138} cy={98} r={33} fill={C.madder} stroke={C.pale} />
        <path d="M120 70.3A33 33 0 0 1 120 125.7A33 33 0 0 1 120 70.3Z" fill={C.gold} stroke={C.pale} />
        {ring(8, () => <path d="M0 -26V-33" stroke={C.gold} />, 102, 98)}
        {ring(8, () => <path d="M0 -26V-33" stroke={C.pale} />, 138, 98)}
        <Lotus x={120} y={111} s={0.62} fill={C.sindoor} />
        <circle cx={85} cy={98} r={5} fill={C.pale} stroke="none" />
        <circle cx={155} cy={98} r={5} fill={C.gold} stroke="none" />
      </g>
    ),
  },
  full: {
    ground: C.madder,
    sky: C.neel,
    art: (
      <g>
        <Sun cx={120} cy={62} r={13} />
        <rect x={56} y={92} width={128} height={8} fill={C.sindoor} stroke={C.gold} />
        {[101, 119, 137].map((y) => (
          <Leaf key={y} y={y} />
        ))}
        <rect x={56} y={155} width={128} height={8} fill={C.sindoor} stroke={C.gold} />
        <path d="M120 92V163M120 163C112 172 104 168 98 176" fill="none" stroke={C.gold} strokeWidth={2} />
      </g>
    ),
  },
  career: {
    ground: C.green,
    sky: C.neel,
    art: (
      <g>
        <Sun cx={120} cy={72} r={18} />
        <g stroke={C.ink} strokeWidth={0.9}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={104 - i * 9} y={96 + i * 14} width={32 + i * 18} height={14} fill={i % 2 ? C.sindoor : C.gold} />
          ))}
        </g>
      </g>
    ),
  },
  love: {
    ground: C.sindoor,
    sky: C.neel,
    art: (
      <g>
        <path d="M128 44A17 17 0 1 0 137 70A14 14 0 1 1 128 44Z" fill={C.pale} />
        <path d="M146 48L148 54L154 56L148 58L146 64L144 58L138 56L144 54Z" fill={C.gold} />
        <path d="M88 116Q120 150 152 116" fill="none" stroke={C.gold} strokeWidth={6} strokeDasharray="0.1 6.6" strokeLinecap="round" />
        <Lotus x={88} y={124} s={0.95} />
        <Lotus x={152} y={124} s={0.95} fill={C.sindoor} />
        <path d="M88 124V152M152 124V152" stroke={C.green} strokeWidth={3} />
        <path d="M50 150Q62 144 74 150T98 150T122 150T146 150T170 150T194 150V180H50Z" fill={C.green} />
        <path d="M62 162H92M112 168H146M156 160H178" stroke={C.gold} strokeWidth={1.2} />
      </g>
    ),
  },
  money: {
    ground: C.neel,
    sky: C.madder,
    art: (
      <g stroke={C.ink} strokeWidth={0.9}>
        {[-58, 58, -30, 30, 0].map((a) => (
          <path key={a} d="M0 0C-10 -14 -7 -32 0 -42C7 -32 10 -14 0 0Z" transform={`translate(120 96) rotate(${a})`} fill={C.green} stroke={C.gold} />
        ))}
        <path d="M120 52C134 60 136 80 120 92C104 80 106 60 120 52Z" fill={C.rose} />
        <path d="M100 92H140L136 102C158 110 160 146 134 156H106C80 146 82 110 104 102Z" fill={C.gold} />
        <path d="M90 122C104 130 136 130 150 122M92 134C106 141 134 141 148 134" fill="none" stroke={C.madder} strokeWidth={2} />
        <ellipse cx={74} cy={160} rx={13} ry={5} fill={C.pale} />
        <ellipse cx={74} cy={155} rx={13} ry={5} fill={C.gold} />
        <ellipse cx={166} cy={161} rx={13} ry={5} fill={C.gold} />
        <ellipse cx={120} cy={165} rx={13} ry={5} fill={C.pale} />
      </g>
    ),
  },
  consultation: {
    ground: C.madder,
    sky: C.night,
    art: (
      <g>
        <circle cx={120} cy={78} r={44} fill={C.gold} opacity={0.12} />
        <Lamp x={120} y={98} s={1.25} />
        <path d="M120 128C104 118 84 118 66 124V158C84 152 104 152 120 162C136 152 156 152 174 158V124C156 118 136 118 120 128Z" fill={C.leaf} stroke={C.ink} />
        <path d="M120 128V162" stroke={C.ink} />
        <path d="M76 131Q94 127 110 134M76 139Q94 135 110 142M76 147Q94 143 110 150" fill="none" stroke={C.madder} strokeWidth={1.4} />
        <path d="M134 134L150 128V146L134 152ZM134 134L150 146M150 128L134 152" fill="none" stroke={C.madder} strokeWidth={1.1} />
      </g>
    ),
  },
};

const ARCH = 'M50 181V84q0-14 12-18q-2-16 14-20q2-14 18-14q8-12 26-20q18 8 26 20q16 0 18 14q16 4 14 20q12 4 12 18V181Z';

export function Plate({ name, alt = '', className = '' }: { name: PlateName; alt?: string; className?: string }) {
  const id = useId().replace(/:/g, '');
  const { ground, sky, art } = SUBJECT[name];
  return (
    <div
      {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
      className={`plate relative overflow-hidden ${className}`}
    >
      <svg viewBox="0 0 240 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="block w-full h-full">
        <defs>
          <pattern id={`dots-${id}`} width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="1" fill={C.gold} />
            <circle cx="9" cy="9" r="1" fill={C.gold} />
          </pattern>
          <clipPath id={`arch-${id}`}>
            <path d={ARCH} />
          </clipPath>
        </defs>
        <rect width="240" height="180" fill={ground} />
        <rect width="240" height="180" fill={`url(#dots-${id})`} opacity={0.4} />
        <path d={ARCH} fill={sky} />
        <g clipPath={`url(#arch-${id})`}>{art}</g>
        <path d={ARCH} fill="none" stroke={C.gold} strokeWidth={2.4} />
      </svg>
    </div>
  );
}
