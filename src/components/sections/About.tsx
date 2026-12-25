'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { personalInfo } from '@/data/personal';

const PORTAL_WORD = 'PANKAJ';

const DETAILS = [
  { label: 'Currently', body: 'Final year of B.Tech CSE (AI), shipping full-stack and AI products alongside it.' },
  { label: 'Strongest in', body: 'React, Next.js, TypeScript and Node.js, with Python and scikit-learn for the ML side.' },
  { label: 'Recently won', body: '1st place at a 24-hour iOS hackathon, ahead of 50+ teams, with SmartOrbit, a SwiftUI app.' },
  { label: 'Looking for', body: `A software engineering role from 2027, internships now. Based in ${personalInfo.location}, open to relocating or remote.` },
];

/** Fades and lifts an element in over a slice of the scroll progress. */
function useRise(progress: MotionValue<number>, from: number, to: number) {
  const opacity = useTransform(progress, [from, to], [0, 1]);
  const y = useTransform(progress, [from, to], [40, 0]);
  return { opacity, y };
}

/**
 * About, as a letter portal: the photo starts inside the letters of the name.
 * Scrolling pushes the camera through the letters until the photo fills the
 * screen, then the headline settles over it. Fully scroll-scrubbed, so it
 * plays backwards when you scroll up.
 */
export const About = () => {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  // A function mapping keeps every effect on the JS path. Framer otherwise hands opacity to the
  // browser's native scroll timeline, which measures the whole page instead of this track.
  const p = useTransform(scrollYProgress, (v) => v);

  // 0 → 0.5: zoom through the letters. 0.3 → 0.55: the dark around them fades away.
  const maskScale = useTransform(p, [0, 0.5], [1, 26]);
  const maskOpacity = useTransform(p, [0.3, 0.55], [1, 0]);
  const photoScale = useTransform(p, [0, 0.6], [1.25, 1]);
  const hintOpacity = useTransform(p, [0, 0.08], [1, 0]);
  const shade = useTransform(p, [0.5, 0.75], [0, 1]);

  const eyebrow = useRise(p, 0.55, 0.68);
  const line1 = useRise(p, 0.6, 0.74);
  const line2 = useRise(p, 0.65, 0.79);
  const body = useRise(p, 0.72, 0.86);

  return (
    <section id="about" aria-label="About me" className="relative bg-[#06060a]">
      {/* Scroll track: the sticky stage stays pinned while this scrolls past. */}
      <div ref={trackRef} className={reduce ? 'relative' : 'relative h-[320vh]'}>
        <div className={reduce ? 'relative h-[100svh] overflow-hidden' : 'sticky top-0 h-[100svh] overflow-hidden'}>
          {/* Photo */}
          <motion.div className="absolute inset-0" style={reduce ? undefined : { scale: photoScale }}>
            <Image
              src="/about-me.png"
              alt={`${personalInfo.fullName} at the desk`}
              fill
              sizes="100vw"
              className="object-cover object-[58%_35%]"
            />
          </motion.div>

          {/* Shade so the headline reads over the photo */}
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(to_top,rgba(6,6,10,0.92)_0%,rgba(6,6,10,0.55)_38%,rgba(6,6,10,0.1)_70%,transparent_100%)]"
            style={reduce ? undefined : { opacity: shade }}
          />

          {/* The portal: a dark sheet with the name cut out of it */}
          {!reduce && (
            <motion.svg
              aria-hidden
              className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
              style={{ scale: maskScale, opacity: maskOpacity, transformOrigin: '50% 50%' }}
            >
              <defs>
                <mask id="about-portal">
                  <rect width="100%" height="100%" fill="white" />
                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="black"
                    className="type-wide"
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 900,
                      fontSize: 'min(17.5vw, 42vh)',
                      letterSpacing: '-0.04em',
                    }}
                  >
                    {PORTAL_WORD}
                  </text>
                </mask>
              </defs>
              <rect width="100%" height="100%" fill="#06060a" mask="url(#about-portal)" />
            </motion.svg>
          )}

          {/* Scroll hint, like a film slate */}
          {!reduce && (
            <motion.p
              style={{ opacity: hintOpacity }}
              className="absolute bottom-10 left-1/2 -translate-x-1/2 font-[family-name:var(--font-geist-code)] text-[11px] uppercase tracking-[0.35em] text-[var(--mist)]"
            >
              About · scroll to step inside
            </motion.p>
          )}

          {/* Headline over the photo */}
          <div className="absolute inset-x-0 bottom-0 px-6 pb-12 md:px-12 md:pb-16">
            <div className="mx-auto grid max-w-[1520px] gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <motion.p
                  style={reduce ? undefined : eyebrow}
                  className="mb-5 font-[family-name:var(--font-geist-code)] text-[12px] uppercase tracking-[0.3em] text-[#d8b4fe]"
                >
                  About · {personalInfo.fullName}
                </motion.p>
                <h2 className="type-wide text-[clamp(2.6rem,6.4vw,7rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.045em] text-[var(--bone)]">
                  <motion.span className="block" style={reduce ? undefined : line1}>
                    Where the{' '}
                    <span className="font-[family-name:var(--font-serif)] text-[1.05em] font-normal normal-case italic tracking-[-0.02em] text-[#e9d5ff]">
                      idea
                    </span>
                  </motion.span>
                  <motion.span className="block" style={reduce ? undefined : line2}>
                    gets shipped.
                  </motion.span>
                </h2>
              </div>
              <motion.div style={reduce ? undefined : body} className="max-w-[46ch] lg:col-span-4 lg:pb-3">
                <p className="text-[17px] leading-relaxed text-[var(--bone)]/85 md:text-lg">
                  I&apos;m a Computer Science student specialising in AI. I learn by building: I take an idea from a
                  sketch to a working product, from the model and the API to the interface people actually touch.
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick facts */}
      <div className="px-6 py-20 md:px-12 md:py-28">
        <dl className="mx-auto grid max-w-[1520px] gap-x-10 gap-y-10 border-t border-white/[0.08] pt-12 sm:grid-cols-2 lg:grid-cols-4">
          {DETAILS.map((d, i) => (
            <motion.div
              key={d.label}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ delay: i * 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <dt className="mb-2 text-sm text-[var(--mist)]">{d.label}</dt>
              <dd className="text-[17px] leading-relaxed text-[var(--bone)]/85">{d.body}</dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
};
