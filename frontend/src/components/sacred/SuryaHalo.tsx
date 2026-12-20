import { motion } from "framer-motion";

/**
 * A sun halo with rays like flames, and a peacock-feather eye resting on its
 * rim. The rays rise in when the halo enters view, then the ring turns slowly.
 */

const RAYS = 28;

function ray(long: boolean) {
  // A flickering flame standing on the disc, pointing up from (100, 46).
  return long
    ? "M96 48 C 90 36, 104 30, 97 16 C 95 10, 100 6, 101 2 C 103 10, 108 18, 105 28 C 103 36, 108 42, 104 48 Z"
    : "M97 48 C 93 40, 103 36, 99 26 C 98 22, 101 19, 102 16 C 104 24, 107 30, 104 37 C 103 42, 106 45, 103 48 Z";
}

export function SuryaHalo({ className = "" }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.4 }}
    >
      <motion.g
        animate={{ rotate: 360 }}
        transition={{ duration: 140, repeat: Infinity, ease: "linear" }}
      >
        {Array.from({ length: RAYS }, (_, i) => (
          <g key={i} transform={`rotate(${(i * 360) / RAYS} 100 100)`}>
            <motion.path
              d={ray(i % 2 === 0)}
              className="fill-gold-hairline"
              style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
              variants={{
                hidden: { scaleY: 0, opacity: 0 },
                shown: {
                  scaleY: 1,
                  opacity: i % 2 === 0 ? 0.95 : 0.7,
                  transition: {
                    delay: 0.2 + (i % 14) * 0.04,
                    duration: 0.7,
                    ease: "easeOut",
                  },
                },
              }}
            />
          </g>
        ))}
      </motion.g>
      <motion.circle
        cx={100}
        cy={100}
        r={52}
        className="fill-gold-hairline"
        variants={{
          hidden: { opacity: 0 },
          shown: { opacity: 0.3, transition: { duration: 1 } },
        }}
      />
      <circle
        cx={100}
        cy={100}
        r={52}
        className="fill-none stroke-gold-hairline"
        strokeWidth={2}
      />
      <circle
        cx={100}
        cy={100}
        r={44}
        className="fill-none stroke-gold-hairline"
        strokeWidth={0.8}
        opacity={0.7}
      />
      {/* peacock feather eye on the rim */}
      <motion.g
        transform="translate(128 58) rotate(35)"
        variants={{
          hidden: { opacity: 0 },
          shown: { opacity: 1, transition: { delay: 1.1, duration: 0.6 } },
        }}
      >
        <path
          d="M0 26 C -1 10, 0 0, 0 -20"
          className="stroke-on-primary-fixed fill-none"
          strokeWidth={1}
        />
        <ellipse cx={0} cy={-8} rx={9} ry={13} className="fill-gold-hairline" />
        <ellipse cx={0} cy={-6} rx={6} ry={8.5} className="fill-secondary" />
        <ellipse
          cx={0}
          cy={-5}
          rx={3.2}
          ry={4.5}
          className="fill-on-secondary-fixed"
        />
      </motion.g>
    </motion.svg>
  );
}
