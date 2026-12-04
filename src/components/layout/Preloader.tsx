'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const EASE = [0.76, 0, 0.24, 1] as const;
const NAME = 'Pankaj';
const MIN_SHOW_MS = 1500; // long enough for the name to finish rising
const MAX_SHOW_MS = 3200;
const MOUNT_LEAD_MS = 450; // mount the site under the curtain first, so the lift never stutters

/**
 * The name rises out of a mask while the line fills with real loading progress
 * (fonts + page). Then the site mounts underneath, and the panel lifts like a curtain.
 */
export const Preloader = ({ onReveal }: { onReveal: () => void }) => {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(true);
  const [progress, setProgress] = useState(0);
  const finished = useRef(false);

  useEffect(() => {
    const start = performance.now();
    let raf = 0;
    let lift = 0;
    let ready = false;

    const pageLoaded =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>((r) => window.addEventListener('load', () => r(), { once: true }));
    Promise.all([document.fonts?.ready ?? Promise.resolve(), pageLoaded]).then(() => {
      ready = true;
    });

    // Progress eases toward 90% while loading, then completes once everything is ready.
    const tick = () => {
      const elapsed = performance.now() - start;
      const done = (ready && elapsed >= MIN_SHOW_MS) || elapsed >= MAX_SHOW_MS;
      if (!done) {
        setProgress((p) => p + (0.9 - p) * 0.05);
        raf = requestAnimationFrame(tick);
        return;
      }
      if (finished.current) return;
      finished.current = true;
      setProgress(1);
      onReveal(); // site mounts underneath while the panel still covers it
      lift = window.setTimeout(() => setShow(false), MOUNT_LEAD_MS);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(lift);
    };
  }, [onReveal]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="preloader"
          role="status"
          aria-label="Loading Pankaj's portfolio"
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#06060a]"
          initial={{ y: '0%' }}
          exit={
            reduce
              ? { opacity: 0, transition: { duration: 0.3 } }
              : { y: '-100%', transition: { duration: 0.9, ease: EASE } }
          }
          style={{ willChange: 'transform' }}
        >
          <motion.div
            className="flex flex-col items-start px-6"
            exit={reduce ? undefined : { y: -60, opacity: 0, transition: { duration: 0.6, ease: EASE } }}
          >
            <div
              aria-hidden
              className="type-wide flex font-[family-name:var(--font-display)] overflow-hidden pb-[0.08em] text-[clamp(4.5rem,17vw,13rem)] font-extrabold leading-[0.9] tracking-[-0.05em] text-[var(--bone)]"
            >
              {NAME.split('').map((ch, i) => (
                <motion.span
                  key={i}
                  className="inline-block"
                  initial={reduce ? { opacity: 0 } : { y: '105%' }}
                  animate={reduce ? { opacity: 1 } : { y: '0%' }}
                  transition={{ duration: 0.8, delay: 0.08 + i * 0.055, ease: [0.22, 1, 0.36, 1] }}
                >
                  {ch}
                </motion.span>
              ))}
            </div>

            <div className="mt-6 flex w-full items-center gap-5">
              <div className="relative h-px flex-1 overflow-hidden bg-white/10">
                <div
                  className="absolute inset-0 origin-left bg-[var(--accent)] transition-transform duration-300 ease-out"
                  style={{ transform: `scaleX(${progress})` }}
                />
              </div>
              <motion.p
                className="shrink-0 text-[15px] text-[var(--mist)]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5, duration: 0.6 }}
              >
                AI engineer &amp; full-stack developer
              </motion.p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
