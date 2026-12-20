import { useId } from 'react';

/**
 * Light border ornaments after hand-printed textile borders: a bead chain with
 * rosettes, an eight-point star lattice, and a flowering vine. They repeat as
 * an SVG pattern, so any length costs one small tile. Purely decorative.
 */

export type OrnamentVariant = 'beads' | 'lattice' | 'vine';

interface OrnamentBandProps {
  variant?: OrnamentVariant;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

const TILE: Record<OrnamentVariant, { w: number; h: number }> = {
  beads: { w: 64, h: 16 },
  lattice: { w: 28, h: 28 },
  vine: { w: 120, h: 28 },
};

function rosette(cx: number, cy: number, r: number, petals = 8) {
  return Array.from({ length: petals }, (_, i) => (
    <ellipse
      key={i}
      cx={cx}
      cy={cy - r / 2}
      rx={r / 4.2}
      ry={r / 2}
      transform={`rotate(${(i * 360) / petals} ${cx} ${cy})`}
    />
  ));
}

function Tile({ variant }: { variant: OrnamentVariant }) {
  if (variant === 'beads') {
    return (
      <>
        <g className="fill-kumkum">{rosette(8, 8, 9)}</g>
        <circle cx={8} cy={8} r={1.6} className="fill-surface" />
        <g className="fill-sandstone">
          <circle cx={20} cy={8} r={1.3} />
          <circle cx={25} cy={8} r={1.3} />
          <circle cx={39} cy={8} r={1.3} />
          <circle cx={44} cy={8} r={1.3} />
          <circle cx={56} cy={8} r={1.1} />
        </g>
        <path d="M32 3 L36 8 L32 13 L28 8 Z" className="fill-kumkum" />
        <line x1={0} y1={8} x2={64} y2={8} className="stroke-sandstone" strokeWidth={0.6} />
      </>
    );
  }
  if (variant === 'lattice') {
    return (
      <g className="fill-none stroke-kumkum" strokeWidth={1.1}>
        <rect x={7} y={7} width={14} height={14} />
        <rect x={7} y={7} width={14} height={14} transform="rotate(45 14 14)" />
        <path d="M0 14 H4 M24 14 H28 M14 0 V4 M14 24 V28" />
        <circle cx={14} cy={14} r={2.2} className="fill-sandstone stroke-none" />
      </g>
    );
  }
  return (
    <>
      <path
        d="M0 18 C 20 6, 40 6, 60 14 S 100 22, 120 18"
        className="fill-none stroke-kumkum"
        strokeWidth={1.3}
        strokeLinecap="round"
      />
      <g className="fill-sandstone">
        <ellipse cx={18} cy={8} rx={5} ry={2} transform="rotate(-30 18 8)" />
        <ellipse cx={46} cy={18} rx={5} ry={2} transform="rotate(25 46 18)" />
        <ellipse cx={80} cy={23} rx={5} ry={2} transform="rotate(-20 80 23)" />
        <ellipse cx={104} cy={12} rx={5} ry={2} transform="rotate(30 104 12)" />
      </g>
      <g className="fill-kumkum">{rosette(32, 6, 8, 5)}</g>
      <g className="fill-kumkum">{rosette(92, 13, 8, 5)}</g>
    </>
  );
}

export function OrnamentBand({ variant = 'beads', orientation = 'horizontal', className = '' }: OrnamentBandProps) {
  const id = useId().replace(/:/g, '');
  const { w, h } = TILE[variant];
  const vertical = orientation === 'vertical';
  return (
    <svg
      aria-hidden="true"
      className={`block pointer-events-none ${vertical ? 'h-full' : 'w-full'} ${className}`}
      style={vertical ? { width: h } : { height: h }}
    >
      <defs>
        <pattern
          id={`orn-${id}`}
          width={w}
          height={h}
          patternUnits="userSpaceOnUse"
          patternTransform={vertical ? `rotate(90) translate(0 ${-h})` : undefined}
        >
          <Tile variant={variant} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#orn-${id})`} />
    </svg>
  );
}
