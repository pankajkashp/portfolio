'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { education, type Education as EducationItem } from '@/data/education';

const endYear = (year: string) => Number(year.match(/\d{4}(?!.*\d{4})/)?.[0] ?? 0);
const isOngoing = (year: string) => endYear(year) > new Date().getFullYear();
/** "92.3%" pulled out of the description, so the score gets its own chip. */
const gradeOf = (text: string) => text.match(/\d{2,3}(?:\.\d+)?%/)?.[0];
const plain = (text: string) => text.replace(/\*\*/g, '');

function Row({ item }: { item: EducationItem }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start 85%', 'center 45%'] });
  const p = useTransform(raw, (v) => v); // keep it on the JS path (see About)
  // The outlined year fills from the bottom up as the row reaches the middle of the screen.
  const clip = useTransform(p, (v) => `inset(${(1 - v) * 100}% 0 0 0)`);
  const textY = useTransform(p, [0, 1], [30, 0]);
  const textOpacity = useTransform(p, [0, 0.6], [0.25, 1]);

  const ongoing = isOngoing(item.year);
  const grade = gradeOf(item.description);
  const big = String(endYear(item.year));

  return (
    <li ref={ref} className="relative grid gap-4 border-t border-white/[0.08] py-10 md:py-14 lg:grid-cols-12 lg:gap-10">
      {/* Year: an outline, with a filled copy revealed by scroll */}
      <div className="relative lg:col-span-5" aria-hidden>
        <span
          className="type-wide block text-[clamp(4.5rem,13vw,11rem)] font-extrabold leading-[0.8] tracking-[-0.05em] text-transparent"
          style={{ WebkitTextStroke: '1.5px rgba(236,232,243,0.28)' }}
        >
          {big}
        </span>
        <motion.span
          className={
            'type-wide absolute inset-0 block text-[clamp(4.5rem,13vw,11rem)] font-extrabold leading-[0.8] tracking-[-0.05em] ' +
            (ongoing ? 'text-[#c4b5fd]' : 'text-[var(--bone)]')
          }
          style={{ clipPath: reduce ? 'none' : clip }}
        >
          {big}
        </motion.span>
      </div>

      <motion.div className="flex flex-col gap-3 lg:col-span-7 lg:pt-2" style={reduce ? undefined : { y: textY, opacity: textOpacity }}>
        <div className="flex flex-wrap items-center gap-2.5 text-sm text-[var(--mist)]">
          <span className="font-[family-name:var(--font-geist-code)] tracking-wide">{item.year}</span>
          {ongoing && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/45 bg-[var(--accent)]/10 px-2.5 py-0.5 text-[12px] text-[#e9d5ff]">
              <span className="size-1.5 animate-pulse rounded-full bg-[#c084fc]" />
              Final year · in progress
            </span>
          )}
          {grade && (
            <span className="rounded-full bg-[var(--bone)] px-2.5 py-0.5 text-[12px] font-semibold text-[#100e17]">{grade}</span>
          )}
        </div>
        <h3 className="type-wide text-[clamp(1.6rem,2.8vw,2.5rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-[var(--bone)]">
          {item.degree}
        </h3>
        <p className="text-[17px] font-medium text-[#d8b4fe]">{item.institution}</p>
        <p className="max-w-[62ch] text-[16px] leading-relaxed text-[var(--bone)]/65">{plain(item.description)}</p>
      </motion.div>
    </li>
  );
}

/** Education as a run of years that fill in as you scroll down, latest first. */
export const Education = () => {
  if (!education || education.length === 0) return null;
  const items = [...education].sort((a, b) => endYear(b.year) - endYear(a.year));

  return (
    <section id="education" className="relative overflow-x-clip bg-[#06060a] px-6 py-24 md:px-12 md:py-36">
      <div className="mx-auto max-w-[1320px]">
        <header className="mb-12 grid gap-6 md:mb-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="mb-5 font-[family-name:var(--font-geist-code)] text-[12px] uppercase tracking-[0.28em] text-[#d8b4fe]">
              Education
            </p>
            <h2 className="type-wide text-[clamp(2.6rem,6.6vw,6rem)] font-extrabold leading-[0.92] tracking-[-0.04em] text-[var(--bone)]">
              The groundwork behind the{' '}
              <span className="font-[family-name:var(--font-serif)] font-normal italic tracking-[-0.02em] text-[#e9d5ff]">work.</span>
            </h2>
          </div>
          <p className="max-w-[40ch] text-lg leading-relaxed text-[var(--mist)] lg:col-span-4 lg:pb-2">
            B.Tech in Computer Science & Engineering (AI) at KIET, graduating in 2027.
          </p>
        </header>

        <ol className="border-b border-white/[0.08]">
          {items.map((item) => (
            <Row key={item.degree} item={item} />
          ))}
        </ol>
      </div>
    </section>
  );
};
