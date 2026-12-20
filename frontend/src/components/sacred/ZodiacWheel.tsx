import { motion, Variants } from "framer-motion";

/**
 * The twelve rashis as a wheel: names on the rim, glyphs, each sign's ruling
 * planet, and a sunburst at the centre. Aries sits at the top. It draws itself
 * in when it enters view, and turns to bring `activeSign` to the top.
 */

export const ZODIAC = [
  { key: "aries", name: "Aries", glyph: "♈", lord: "♂" },
  { key: "taurus", name: "Taurus", glyph: "♉", lord: "♀" },
  { key: "gemini", name: "Gemini", glyph: "♊", lord: "☿" },
  { key: "cancer", name: "Cancer", glyph: "♋", lord: "☽" },
  { key: "leo", name: "Leo", glyph: "♌", lord: "☉" },
  { key: "virgo", name: "Virgo", glyph: "♍", lord: "☿" },
  { key: "libra", name: "Libra", glyph: "♎", lord: "♀" },
  { key: "scorpio", name: "Scorpio", glyph: "♏", lord: "♂" },
  { key: "sagittarius", name: "Sagittarius", glyph: "♐", lord: "♃" },
  { key: "capricorn", name: "Capricorn", glyph: "♑", lord: "♄" },
  { key: "aquarius", name: "Aquarius", glyph: "♒", lord: "♄" },
  { key: "pisces", name: "Pisces", glyph: "♓", lord: "♃" },
];

const C = 200;
const R_OUT = 196;
const R_NAME = 168;
const R_GLYPH = 122;
const R_LORD = 84;
const SYMBOL_FONT =
  "'Apple Symbols', 'Segoe UI Symbol', 'Noto Sans Symbols 2', 'DejaVu Sans', serif";
const TEXT_PRESENTATION = "\uFE0E";

function polar(r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
}

function wedge(r1: number, r2: number, from: number, to: number) {
  const [x1, y1] = polar(r2, from);
  const [x2, y2] = polar(r2, to);
  const [x3, y3] = polar(r1, to);
  const [x4, y4] = polar(r1, from);
  return `M${x1} ${y1} A${r2} ${r2} 0 0 1 ${x2} ${y2} L${x3} ${y3} A${r1} ${r1} 0 0 0 ${x4} ${y4} Z`;
}

function sunburst(points: number, rOut: number, rIn: number) {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const [x, y] = polar(i % 2 === 0 ? rOut : rIn, (i * 180) / points);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(" ");
}

const draw = (delay: number): Variants => ({
  hidden: { pathLength: 0, opacity: 0 },
  shown: {
    pathLength: 1,
    opacity: 1,
    transition: { duration: 1.4, delay, ease: "easeInOut" },
  },
});
const fade = (delay: number): Variants => ({
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.6, delay } },
});

interface ZodiacWheelProps {
  activeSign?: string | null;
  className?: string;
  /** Small wheels (under ~120px) drop the rim names and ruling planets. */
  compact?: boolean;
}

export function ZodiacWheel({
  activeSign = null,
  className = "",
  compact = false,
}: ZodiacWheelProps) {
  const showNames = !compact;
  const activeIndex = ZODIAC.findIndex((z) => z.key === activeSign);
  const rotation = activeIndex >= 0 ? -activeIndex * 30 : 0;

  return (
    <motion.svg
      viewBox="0 0 400 400"
      aria-hidden="true"
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.3 }}
      fill="none"
      stroke="currentColor"
    >
      <motion.g
        animate={{ rotate: rotation }}
        transition={{ type: "spring", stiffness: 40, damping: 14 }}
      >
        {activeIndex >= 0 && (
          <motion.path
            key={activeIndex}
            d={wedge(
              R_LORD + 22,
              R_OUT,
              activeIndex * 30 - 15,
              activeIndex * 30 + 15,
            )}
            fill="currentColor"
            stroke="none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.14 }}
            transition={{ duration: 0.4 }}
          />
        )}

        {[R_OUT, R_NAME - 16, R_LORD + 22, R_LORD - 22].map((r, i) => (
          <motion.circle
            key={r}
            cx={C}
            cy={C}
            r={r}
            strokeWidth={i === 0 ? 1.6 : 1.1}
            variants={draw(i * 0.15)}
          />
        ))}

        {ZODIAC.map((z, i) => {
          const edge = i * 30 - 15;
          const [x1, y1] = polar(R_LORD + 22, edge);
          const [x2, y2] = polar(R_OUT, edge);
          const [ix1, iy1] = polar(R_LORD - 22, edge);
          const [ix2, iy2] = polar(R_LORD + 22, edge);
          const mid = i * 30;
          const [gx, gy] = polar(R_GLYPH, mid);
          const [lx, ly] = polar(R_LORD, mid);
          const shown = (((mid + rotation) % 360) + 360) % 360;
          const flip = shown > 90 && shown < 270;
          const [nx, ny] = polar(R_NAME + 14, mid);
          return (
            <g key={z.key}>
              <motion.line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                strokeWidth={1}
                variants={draw(0.5 + i * 0.04)}
              />
              <motion.line
                x1={ix1}
                y1={iy1}
                x2={ix2}
                y2={iy2}
                strokeWidth={0.8}
                variants={draw(0.6 + i * 0.04)}
              />
              <motion.text
                x={gx}
                y={gy}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={compact ? 40 : 30}
                fill="currentColor"
                stroke="none"
                fontFamily={SYMBOL_FONT}
                variants={fade(0.9 + i * 0.05)}
              >
                {z.glyph + TEXT_PRESENTATION}
              </motion.text>
              {!compact && (
                <motion.text
                  x={lx}
                  y={ly}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={17}
                  fill="currentColor"
                  stroke="none"
                  fontFamily={SYMBOL_FONT}
                  opacity={0.8}
                  variants={fade(1.2 + i * 0.04)}
                >
                  {z.lord + TEXT_PRESENTATION}
                </motion.text>
              )}
              {showNames && (
                <motion.text
                  x={nx}
                  y={ny}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={12}
                  letterSpacing={2}
                  fill="currentColor"
                  stroke="none"
                  fontFamily="'Plus Jakarta Sans', sans-serif"
                  transform={`rotate(${flip ? mid + 180 : mid} ${nx} ${ny})`}
                  variants={fade(1.0 + i * 0.05)}
                >
                  {z.name.toUpperCase()}
                </motion.text>
              )}
            </g>
          );
        })}
      </motion.g>

      {/* The centre sun turns slowly on its own. */}
      <motion.g
        animate={{ rotate: 360 }}
        transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
      >
        <motion.polygon
          points={sunburst(16, 52, 26)}
          strokeWidth={1.2}
          strokeLinejoin="round"
          variants={draw(0.3)}
        />
        <motion.circle
          cx={C}
          cy={C}
          r={14}
          strokeWidth={1.2}
          variants={draw(0.4)}
        />
      </motion.g>
    </motion.svg>
  );
}
