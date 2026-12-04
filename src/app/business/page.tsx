'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { businessSites } from '@/data/businessSites';
import { BusinessSiteShowcase } from '@/components/business/BusinessSiteShowcase';

const INK = '#100e17';

/** Freelance work for businesses — kept off the main portfolio page on purpose. */
export default function BusinessPage() {
  return (
    <main className="min-h-screen bg-[var(--bone)] text-[#100e17]">
      <div className="mx-auto w-full max-w-[1400px] px-6 pb-24 pt-10 md:px-12 md:pt-14">
        <nav className="mb-16 flex items-center justify-between md:mb-24">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#100e17]/15 px-4 py-2 text-[15px] transition-colors hover:border-[#100e17]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed]"
          >
            <ArrowLeft size={16} />
            Back to portfolio
          </Link>
          <Link href="/#contact" className="text-[15px] font-medium underline-offset-4 hover:underline">
            Start a project
          </Link>
        </nav>

        <header className="mb-16 grid gap-6 md:mb-20 lg:grid-cols-12 lg:items-end">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="type-wide text-[clamp(2.8rem,7.5vw,7rem)] font-extrabold leading-[0.9] tracking-[-0.045em] lg:col-span-8"
            style={{ color: INK }}
          >
            Websites for businesses.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="max-w-[44ch] text-lg leading-relaxed text-[#100e17]/70 lg:col-span-4 lg:pb-2"
          >
            Sites I design and build for local brands. Each one is shaped around how that business sells, and built so
            it can carry your name instead.
          </motion.p>
        </header>

        <div className="space-y-24 md:space-y-32">
          {businessSites.map((site, i) => (
            <BusinessSiteShowcase key={site.id} site={site} index={i} />
          ))}
        </div>

        <section className="mt-28 rounded-[28px] bg-[#100e17] p-8 text-[var(--bone)] md:mt-36 md:p-14">
          <h2 className="type-wide max-w-[20ch] text-[clamp(2rem,4.5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.035em]" style={{ color: 'var(--bone)' }}>
            Run a different kind of business?
          </h2>
          <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-[var(--bone)]/70">
            Tell me how your customers find you and buy from you. I’ll design the site around that.
          </p>
          <Link
            href="/#contact"
            className="group mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--bone)] px-6 py-3 text-[15px] font-medium text-[#100e17] transition-colors hover:bg-white"
          >
            Start a project
            <ArrowUpRight size={17} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </section>
      </div>
    </main>
  );
}
