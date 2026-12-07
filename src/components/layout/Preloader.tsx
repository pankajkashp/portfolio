'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CodeGlyph } from './CodeGlyph';

const EASE = [0.76, 0, 0.24, 1] as const;
const STEPS = ['Compiling React + TypeScript', 'Loading the ML models', 'Wiring up the APIs', 'Linking the projects'];
const MIN_SHOW_MS = 2000; // long enough for the glyph to assemble
const MAX_SHOW_MS = 3200;
const MOUNT_LEAD_MS = 450; // mount the site under the curtain first, so the lift never stutters

/**
 * A terminal build log types itself out while the bar fills with real loading progress
 * (fonts + page). Then the site mounts underneath, and the panel lifts like a curtain.
 */
export const Preloader = ({ onReveal }: { onReveal: () => void }) => {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(true);
  const [progress, setProgress] = useState(0);
  const [readyIn, setReadyIn] = useState<string | null>(null);
  const finished = useRef(false);
  const progressRef = useRef(0); // read every frame by the glyph canvas, no re-render needed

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
        setProgress((p) => {
          const next = p + (0.9 - p) * 0.05;
          progressRef.current = next;
          return next;
        });
        raf = requestAnimationFrame(tick);
        return;
      }
      if (finished.current) return;
      finished.current = true;
      setProgress(1);
      progressRef.current = 1;
      setReadyIn((elapsed / 1000).toFixed(1));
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
          {!reduce && <CodeGlyph progress={progressRef} />}

          <motion.div
            className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col-reverse gap-5 p-6 md:flex-row md:items-end md:justify-between md:gap-6 md:p-10"
            exit={reduce ? undefined : { y: 40, opacity: 0, transition: { duration: 0.5, ease: EASE } }}
          >
            {/* Build log */}
            <div className="whitespace-nowrap font-[family-name:var(--font-geist-code)] text-[10.5px] leading-[1.8] text-[var(--mist)] md:text-[13px]">
              <p className="text-[var(--bone)]">
                <span className="text-[#c084fc]">~/portfolio</span> $ npm run build
              </p>
              {STEPS.map((step, i) => (
                <motion.p
                  key={step}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.22, duration: 0.3 }}
                >
                  <span className="text-emerald-400">✓</span> {step}
                </motion.p>
              ))}
              <p className="text-[var(--bone)]">
                <span className="text-[#c084fc]">→</span> {readyIn ? `Ready in ${readyIn}s` : 'Building'}
                {!readyIn && <span className="ml-1 inline-block h-[1em] w-[0.5em] translate-y-[0.15em] animate-pulse bg-[var(--bone)]" />}
              </p>
            </div>

            {/* Progress */}
            <div className="md:text-right">
              <p className="type-wide font-[family-name:var(--font-display)] text-[clamp(3rem,9vw,7rem)] font-extrabold leading-none tracking-[-0.05em] tabular-nums text-[var(--bone)]">
                {Math.round(progress * 100)}
                <span className="text-[0.4em] text-[var(--mist)]">%</span>
              </p>
              <div className="relative mt-3 h-px w-full md:ml-auto overflow-hidden bg-white/10 md:w-56">
                <div
                  className="absolute inset-0 origin-left bg-[var(--bone)] transition-transform duration-300 ease-out"
                  style={{ transform: `scaleX(${progress})` }}
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
