'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, GitBranch } from 'lucide-react';
import type { BusinessSite } from '@/data/businessSites';
import { BeforeAfter } from './BeforeAfter';
import { cn } from '@/lib/utils';

const INK = '#100e17';

export function BusinessSiteShowcase({ site, index }: { site: BusinessSite; index: number }) {
  const [finish, setFinish] = useState(0);
  const current = site.finishes?.[finish];

  return (
    <article id={site.id} className="grid gap-10 border-t border-[#100e17]/10 pt-12 md:pt-16 lg:grid-cols-12 lg:gap-12">
      {/* Cover */}
      <motion.div
        className="lg:col-span-12"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 + index * 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-[15px] text-[#100e17]/60">{site.kind}</p>
            <h2 className="type-wide text-[clamp(2.6rem,7vw,6rem)] font-extrabold leading-[0.9] tracking-[-0.04em]" style={{ color: INK }}>
              {site.name}
            </h2>
          </div>
          <p className="text-xl text-[#100e17]/75 md:pb-2 md:text-2xl">{site.tagline}</p>
        </div>
        {(() => {
          const cover = (
            <Image
              src={site.cover}
              alt={`${site.name} website`}
              fill
              priority={index === 0}
              sizes="(max-width: 1400px) 100vw, 1320px"
              className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            />
          );
          const frame =
            'group relative block aspect-[1200/630] overflow-hidden rounded-[20px] bg-black shadow-[0_50px_100px_-40px_rgba(16,14,23,0.6)]';
          return site.liveUrl ? (
            <a
              href={site.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open the ${site.name} live site`}
              className={cn(frame, 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed] focus-visible:ring-offset-4')}
            >
              {cover}
              <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-[14px] font-medium text-[#100e17] shadow-lg backdrop-blur transition-all duration-300 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                Visit live site
                <ArrowUpRight size={16} />
              </span>
            </a>
          ) : (
            <div className={frame}>{cover}</div>
          );
        })()}
      </motion.div>

      {/* What it does */}
      <div className="flex flex-col gap-7 lg:col-span-5">
        <p className="text-[17px] leading-relaxed text-[#100e17]/80">{site.summary}</p>
        <div>
          <h3 className="mb-3 font-[family-name:var(--font-sans)] text-sm font-normal tracking-normal text-[#100e17]/60">What the site does</h3>
          <ul className="grid gap-3">
            {site.features.map((f) => (
              <li key={f} className="flex gap-3 text-[16px] leading-snug text-[#100e17]/85">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#7c3aed] text-white">
                  <Check size={12} strokeWidth={3} />
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>
        <p className="rounded-2xl bg-[#100e17]/[0.04] p-4 text-[15px] leading-relaxed text-[#100e17]/80">
          <span className="font-medium text-[#100e17]">Made to re-brand. </span>
          {site.rebrand}
        </p>
        <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
          {site.stack.map((t) => (
            <li key={t} className="rounded-md border border-[#100e17]/15 px-2.5 py-1 text-[13px] text-[#100e17]/75">
              {t}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/#contact"
            className="group inline-flex items-center gap-2 rounded-full bg-[#100e17] px-6 py-3 text-[15px] font-medium text-[var(--bone)] transition-colors hover:bg-[#7c3aed] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed] focus-visible:ring-offset-2"
          >
            Get a site like this
            <ArrowUpRight size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          {site.liveUrl && (
            <a href={site.liveUrl} target="_blank" rel="noopener noreferrer" className="rounded-full border border-[#100e17]/20 px-5 py-3 text-[15px] hover:border-[#100e17]/50">
              Open live site
            </a>
          )}
          {site.githubUrl && (
            <a
              href={site.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-3 text-[15px] text-[#100e17]/65 hover:text-[#100e17]"
            >
              <GitBranch size={15} />
              View code
            </a>
          )}
        </div>
      </div>

      {/* Try parts of it */}
      <div className="flex flex-col gap-8 lg:col-span-7">
        {site.beforeAfter && (
          <div>
            <h3 className="mb-3 font-[family-name:var(--font-sans)] text-sm font-normal tracking-normal text-[#100e17]/60">
              Before and after, as it appears on the site. Drag to compare.
            </h3>
            <BeforeAfter before={site.beforeAfter.before} after={site.beforeAfter.after} alt={`${site.name} paint`} />
          </div>
        )}

        {site.finishes && current && (
          <div>
            <h3 className="mb-3 font-[family-name:var(--font-sans)] text-sm font-normal tracking-normal text-[#100e17]/60">
              {site.finishesTitle ?? 'The studio view: pick a finish.'}
            </h3>
            <div className="relative aspect-[16/9] overflow-hidden rounded-[14px] bg-black">
              <AnimatePresence initial={false}>
                <motion.div
                  key={current.src}
                  className="absolute inset-0"
                  initial={{ clipPath: 'inset(0 100% 0 0)' }}
                  animate={{ clipPath: 'inset(0 0% 0 0)' }}
                  exit={{ opacity: 1 }}
                  transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
                >
                  <Image src={current.src} alt={`${site.name}: ${current.label}`} fill sizes="(max-width: 1024px) 100vw, 760px" className="object-cover" />
                </motion.div>
              </AnimatePresence>
            </div>
            <div role="tablist" aria-label="Finish" className="mt-3 flex flex-wrap gap-2">
              {site.finishes.map((f, i) => (
                <button
                  key={f.src}
                  role="tab"
                  type="button"
                  aria-selected={i === finish}
                  onClick={() => setFinish(i)}
                  className={cn(
                    'rounded-full border px-3.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed]',
                    i === finish ? 'border-[#100e17] bg-[#100e17] text-[var(--bone)]' : 'border-[#100e17]/20 text-[#100e17]/80 hover:border-[#100e17]/50'
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
