import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

interface CinematicLoaderProps {
  onComplete: () => void;
}

const HOLD_MS = 1250;
const EXIT_MS = 620;

const EASE_DRAW = [0.65, 0, 0.35, 1] as const;
const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_CURTAIN = [0.76, 0, 0.24, 1] as const;

/**
 * A brief opening ceremony: the Mizan mark draws itself, a single drop falls
 * into its centre, and the curtain lifts. It never blocks for more than
 * ~1.2s, can be dismissed with a click or any key, and is skipped entirely
 * when the visitor prefers reduced motion.
 */
export default function CinematicLoader({ onComplete }: CinematicLoaderProps) {
  const [exiting, setExiting] = useState(false);
  const exitingRef = useRef(false);
  const reduceMotion = useRef(
    typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const holdTimer = useRef<number | null>(null);
  const doneTimer = useRef<number | null>(null);

  useEffect(() => {
    if (reduceMotion.current) {
      onComplete();
      return;
    }

    const dismiss = () => {
      if (exitingRef.current) return;
      exitingRef.current = true;
      setExiting(true);
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
      doneTimer.current = window.setTimeout(onComplete, EXIT_MS);
    };

    holdTimer.current = window.setTimeout(dismiss, HOLD_MS);
    window.addEventListener('pointerdown', dismiss);
    window.addEventListener('keydown', dismiss);

    return () => {
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
      if (doneTimer.current) window.clearTimeout(doneTimer.current);
      window.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('keydown', dismiss);
    };
  }, [onComplete]);

  if (reduceMotion.current) return null;

  return (
    <motion.div
      aria-hidden="true"
      initial={false}
      animate={exiting ? { y: '-100%' } : { y: '0%' }}
      transition={{ duration: EXIT_MS / 1000, ease: EASE_CURTAIN }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#140e0b]"
    >
      {/* Soft light pooled behind the mark */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(120, 78, 40, 0.55) 0%, rgba(74, 45, 24, 0.28) 42%, rgba(20, 14, 11, 0) 70%)',
        }}
      />
      <div className="paper-texture-overlay" />

      <motion.div
        animate={exiting ? { opacity: 0, y: -28 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: EASE_OUT }}
        className="relative flex flex-col items-center gap-6"
      >
        <div className="relative h-28 w-28">
          <svg viewBox="0 0 512 512" className="h-full w-full" fill="none">
            <defs>
              <linearGradient id="loader-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f3d9a4" />
                <stop offset="55%" stopColor="#dfba6b" />
                <stop offset="100%" stopColor="#b48a41" />
              </linearGradient>
            </defs>

            <motion.path
              d="M256 118 L368 256 L256 394 L144 256 Z"
              stroke="url(#loader-gold)"
              strokeWidth={12}
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: 0.7, ease: EASE_DRAW },
                opacity: { duration: 0.12 },
              }}
            />
            <motion.path
              d="M256 176 L320 256 L256 336 L192 256 Z"
              stroke="#f5f2ed"
              strokeOpacity={0.55}
              strokeWidth={8}
              strokeLinejoin="round"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: 0.6, delay: 0.16, ease: EASE_DRAW },
                opacity: { duration: 0.15, delay: 0.16 },
              }}
            />
          </svg>

          {/* Ripple and centre dot */}
          <motion.span
            aria-hidden="true"
            initial={{ scale: 1, opacity: 0 }}
            animate={{ scale: [1, 3.4], opacity: [0.5, 0] }}
            transition={{ duration: 0.85, delay: 0.72, ease: 'easeOut' }}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[15px] w-[15px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#dfba6b]"
          />
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.35, 1], opacity: 1 }}
            transition={{
              scale: { duration: 0.45, delay: 0.68, times: [0, 0.55, 1], ease: EASE_OUT },
              opacity: { duration: 0.15, delay: 0.68 },
            }}
            className="absolute left-1/2 top-1/2 h-[15px] w-[15px] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background: 'radial-gradient(circle at 34% 30%, #f6e2b8, #dfba6b 55%, #b48a41)',
              boxShadow: '0 0 22px rgba(223, 186, 107, 0.55)',
            }}
          />

          {/* The falling drop */}
          <motion.span
            aria-hidden="true"
            initial={{ y: -62, opacity: 0, scaleY: 0.85 }}
            animate={{ y: [-62, 0], opacity: [0, 1, 1, 0], scaleY: [0.85, 1.2, 1] }}
            transition={{
              y: { duration: 0.42, delay: 0.28, ease: [0.45, 0, 0.9, 0.5] },
              opacity: { duration: 0.42, delay: 0.28, times: [0, 0.15, 0.85, 1], ease: 'linear' },
              scaleY: { duration: 0.42, delay: 0.28, times: [0, 0.8, 1], ease: 'easeOut' },
            }}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[18px] w-[13px] -translate-x-1/2 -translate-y-1/2 rounded-t-full rounded-b-[55%]"
            style={{
              background: 'linear-gradient(180deg, #f6e2b8 0%, #dfba6b 60%, #c39a4f 100%)',
              boxShadow: '0 0 18px rgba(223, 186, 107, 0.55)',
            }}
          />
        </div>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.4, ease: EASE_OUT }}
          className="font-serif text-[30px] font-medium leading-none tracking-[0.04em] text-parchment"
        >
          Mizan<span className="text-[#dfba6b]">.</span>
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
