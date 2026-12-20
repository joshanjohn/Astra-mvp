import { motion } from "framer-motion";

/** A small loading mark: three ornament rings turning against each other. */
export function MandalaSpinner({
  className = "w-6 h-6",
}: {
  className?: string;
}) {
  const ring = (
    r: number,
    dash: string,
    dir: 1 | -1,
    duration: number,
    width: number,
  ) => (
    <motion.circle
      cx={12}
      cy={12}
      r={r}
      fill="none"
      stroke="currentColor"
      strokeWidth={width}
      strokeDasharray={dash}
      strokeLinecap="round"

      animate={{ rotate: 360 * dir }}
      transition={{ duration, repeat: Infinity, ease: "linear" }}
    />
  );
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`text-primary ${className}`}
    >
      {ring(10.5, "2 3.5", 1, 6, 1.4)}
      {ring(7, "6 3", -1, 3, 1.6)}
      {ring(3.5, "0.5 2.2", 1, 2, 1.6)}
    </svg>
  );
}
