'use client';

import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { certifications, type Certification } from '@/data/certifications';
import { useCursorStore } from '@/store/useCursorStore';
import { cn } from '@/lib/utils';

/** A barcode whose bars come from the credential ID, so every pass looks different. */
function Barcode({ code, className }: { code: string; className?: string }) {
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  for (let i = 0; i < 34; i++) {
    const c = code.charCodeAt(i % code.length) + i * 7;
    const w = 1 + (c % 3);
    if ((c >> 1) % 4 !== 0) bars.push({ x, w });
    x += w + 1 + ((c >> 2) % 2);
  }
  return (
    <svg viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" className={className} aria-hidden>
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={40} fill="currentColor" />
      ))}
    </svg>
  );
}

function Pass({ cert, index }: { cert: Certification; index: number }) {
  const reduce = useReducedMotion();
  const { setCursorType } = useCursorStore();
  const ref = useRef<HTMLLIElement>(null);
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start end', 'center 62%'] });
  const p = useTransform(raw, (v) => v); // keep it on the JS path (see About)
  const fromLeft = index % 2 === 0;
  const x = useTransform(p, [0, 1], [fromLeft ? -140 : 140, 0]);
  const rotate = useTransform(p, [0, 1], [fromLeft ? -7 : 7, index % 2 ? 0.6 : -0.6]);
  const opacity = useTransform(p, [0, 0.5], [0, 1]);
  const href = cert.verificationUrl || cert.fileUrl;

  return (
    <motion.li ref={ref} style={reduce ? undefined : { x, rotate, opacity }} className="list-none">
      <article
        onMouseEnter={() => setCursorType('hover')}
        onMouseLeave={() => setCursorType('default')}
        className="group relative grid overflow-hidden rounded-[22px] bg-[var(--bone)] text-[#100e17] shadow-[0_40px_80px_-40px_rgba(168,85,247,0.45)] transition-transform duration-500 hover:-translate-y-1 md:grid-cols-[200px_1fr]"
      >
        {/* Stub */}
        <div className="relative flex items-center justify-between gap-4 bg-[#100e17] px-6 py-5 text-[var(--bone)] md:flex-col md:items-start md:justify-between md:py-7">
          <div>
            <p className="font-[family-name:var(--font-geist-code)] text-[11px] uppercase tracking-[0.25em] text-[var(--bone)]/55">
              Issued
            </p>
            <p className="type-wide text-5xl font-extrabold leading-none tracking-[-0.04em] md:text-6xl">{cert.year}</p>
          </div>
          <p className="font-[family-name:var(--font-geist-code)] text-[11px] uppercase tracking-[0.2em] text-[#d8b4fe]">
            {/workshop/i.test(cert.title) ? 'Workshop' : 'Certification'}
          </p>
          {/* Perforation: punched holes where the stub tears off */}
          <span aria-hidden className="absolute -bottom-3 left-1/2 hidden size-6 -translate-x-1/2 rounded-full bg-[#06060a] max-md:block" />
          <span aria-hidden className="absolute -right-3 -top-3 hidden size-6 rounded-full bg-[#06060a] md:block" />
          <span aria-hidden className="absolute -bottom-3 -right-3 hidden size-6 rounded-full bg-[#06060a] md:block" />
          <span
            aria-hidden
            className="absolute inset-y-5 right-0 hidden border-r-2 border-dashed border-[var(--bone)]/25 md:block"
          />
        </div>

        {/* Main */}
        <div className="flex flex-col gap-4 p-6 md:flex-row md:items-end md:justify-between md:gap-10 md:p-8">
          <div className="max-w-[60ch]">
            <p className="text-sm font-medium text-[#7c3aed]">{cert.issuer}</p>
            <h3 className="type-wide mt-1 text-[clamp(1.5rem,2.6vw,2.3rem)] font-extrabold leading-[1] tracking-[-0.03em] text-[#100e17]">
              {cert.title}
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[#100e17]/70">{cert.description}</p>
          </div>

          <div className="flex shrink-0 flex-row items-center gap-5 md:flex-col md:items-end">
            <Barcode code={cert.id} className="h-10 w-32 text-[#100e17]/85" />
            {href && (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#100e17] px-4 py-2 text-sm font-medium text-[var(--bone)] transition-colors hover:bg-[#7c3aed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed] focus-visible:ring-offset-2"
              >
                {cert.verificationUrl ? 'Verify credential' : 'View certificate'}
                <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
          </div>
        </div>
      </article>
    </motion.li>
  );
}

/** Certifications as credential passes that swing in from alternating sides as you scroll. */
export const Certifications = () => {
  if (!certifications || certifications.length === 0) return null;

  return (
    <section id="certifications" className="relative overflow-x-clip bg-[#06060a] px-6 py-24 md:px-12 md:py-36">
      <div className="mx-auto max-w-[1200px]">
        <header className="mb-14 grid gap-6 md:mb-20 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="mb-5 font-[family-name:var(--font-geist-code)] text-[12px] uppercase tracking-[0.28em] text-[#d8b4fe]">
              Credentials
            </p>
            <h2 className="type-wide text-[clamp(2.6rem,6.6vw,6rem)] font-extrabold leading-[0.92] tracking-[-0.04em] text-[var(--bone)]">
              Certified where it{' '}
              <span className="font-[family-name:var(--font-serif)] font-normal italic tracking-[-0.02em] text-[#e9d5ff]">counts.</span>
            </h2>
          </div>
          <p className="max-w-[40ch] text-lg leading-relaxed text-[var(--mist)] lg:col-span-4 lg:pb-2">
            Cloud and security fundamentals, plus hands-on build sessions. Each pass opens the certificate itself.
          </p>
        </header>

        <ul className={cn('grid gap-6 md:gap-8')}>
          {certifications.map((cert, i) => (
            <Pass key={cert.id} cert={cert} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
};
