import { motion } from "framer-motion";

/**
 * ॐ at the heart of a lotus mandala. The petals open from the centre when it
 * mounts, then the outer ring turns very slowly.
 */

const OUTER = 16;
const INNER = 16;

// One pointed petal standing on the circle, pointing up, centred on x = 100.
const OUTER_PETAL = "M100 6 C 110 20, 112 32, 100 42 C 88 32, 90 20, 100 6 Z";
const INNER_PETAL = "M100 26 C 106 34, 106 40, 100 46 C 94 40, 94 34, 100 26 Z";

export function OmMandala({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      <motion.g
        animate={{ rotate: 360 }}
        transition={{ duration: 160, repeat: Infinity, ease: "linear" }}
      >
        {Array.from({ length: OUTER }, (_, i) => (
          <g key={i} transform={`rotate(${(i * 360) / OUTER} 100 100)`}>
            <motion.path
              d={OUTER_PETAL}
              className="fill-surface-card stroke-primary"
              strokeWidth={1.6}
              style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                delay: 0.25 + i * 0.035,
                type: "spring",
                stiffness: 160,
                damping: 14,
              }}
            />
            <motion.circle
              cx={100}
              cy={4}
              r={2.2}
              className="fill-primary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 + i * 0.02 }}
            />
          </g>
        ))}
      </motion.g>
      {Array.from({ length: INNER }, (_, i) => (
        <g
          key={i}
          transform={`rotate(${(i * 360) / INNER + 360 / INNER / 2} 100 100)`}
        >
          <motion.path
            d={INNER_PETAL}
            className="fill-primary"
            style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              delay: 0.1 + i * 0.03,
              type: "spring",
              stiffness: 180,
              damping: 15,
            }}
          />
        </g>
      ))}
      <circle
        cx={100}
        cy={100}
        r={52}
        className="fill-surface-card stroke-primary"
        strokeWidth={2}
      />
      <circle
        cx={100}
        cy={100}
        r={47}
        className="fill-none stroke-gold-hairline"
        strokeWidth={1}
        strokeDasharray="1.5 4"
      />
      <motion.text
        x={100}
        y={104}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={60}
        fontFamily="'Tiro Devanagari Sanskrit', serif"
        className="fill-primary"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6, duration: 0.6, ease: "easeOut" }}
        style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
      >
        ॐ
      </motion.text>
    </svg>
  );
}
