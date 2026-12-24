import { motion, useReducedMotion } from 'framer-motion';
import { useId } from 'react';

/** Row of lotus petals, the moulding at the foot of a temple wall. */
export function LotusMoulding({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg aria-hidden="true" className={`block w-full h-7 pointer-events-none ${className}`}>
      <defs>
        <pattern id={`lotus-${id}`} width="36" height="28" patternUnits="userSpaceOnUse">
          <path d="M18 27C5 21 4 9 18 1C32 9 31 21 18 27Z" className="fill-madder stroke-gold-hairline" strokeWidth="1.2" />
          <path d="M18 23C11 19 11 12 18 7C25 12 25 19 18 23Z" className="fill-gold-hairline" />
          <path d="M0 27C6 22 8 14 0 5M36 27C30 22 28 14 36 5" className="fill-none stroke-gold-hairline" strokeWidth="1" />
          <path d="M0 0.6H36M0 27.4H36" className="stroke-gold-hairline" strokeWidth="1.2" />
        </pattern>
      </defs>
      <rect width="100%" height="28" fill={`url(#lotus-${id})`} />
    </svg>
  );
}

/** The ruled margin of a manuscript page: gold over red. */
export function ManuscriptRule({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`h-[5px] border-t border-b border-t-gold-hairline/70 border-b-kumkum/80 ${className}`} />
  );
}

/** A lit brass lamp. The flame wavers, unless the visitor prefers stillness. */
export function Diya({ className = '' }: { className?: string }) {
  const still = useReducedMotion();
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      <motion.circle
        cx="100"
        cy="86"
        r="74"
        className="fill-primary"
        initial={{ opacity: 0.12 }}
        animate={still ? undefined : { opacity: [0.1, 0.18, 0.12, 0.16, 0.1] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.g
        style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
        animate={still ? undefined : { scaleY: [1, 1.07, 0.97, 1.04, 1], rotate: [0, 1.6, -1.2, 0.8, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M100 118C78 102 86 72 100 40C114 72 122 102 100 118Z" className="fill-kumkum" />
        <path d="M100 116C84 104 90 80 100 56C110 80 116 104 100 116Z" className="fill-primary" />
        <path d="M100 114C92 106 95 92 100 80C105 92 108 106 100 114Z" className="fill-night-ivory" />
      </motion.g>
      <path d="M36 112C48 152 152 152 164 112C134 126 66 126 36 112Z" className="fill-gold-hairline" />
      <path d="M36 112C66 126 134 126 164 112" className="fill-none stroke-night-ivory" strokeWidth="2" />
      <path d="M90 142H110L116 162H84ZM66 162H134V172H66Z" className="fill-gold-hairline" />
      <path d="M54 130C76 142 124 142 146 130" className="fill-none stroke-madder" strokeWidth="2.4" strokeDasharray="0.1 7" strokeLinecap="round" />
    </svg>
  );
}
