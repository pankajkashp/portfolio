"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { businessSites } from "@/data/businessSites";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Freelance business sites, shown under the "Freelance websites" tab of Projects. Full showcase lives on /business. */
export const BusinessWork = () => (
  <div className="grid gap-10">
    {businessSites.map((site) => (
      <motion.div
        key={site.id}
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <Link
          href={`/business#${site.id}`}
          className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed] rounded-[22px]"
        >
          <div className="relative aspect-[1200/630] overflow-hidden rounded-[20px] border border-white/10 bg-black">
            <Image
              src={site.cover}
              alt={`${site.name} website`}
              fill
              sizes="(max-width: 1400px) 100vw, 1320px"
              className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            />
          </div>
          <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="mb-1 text-[15px] text-[var(--mist)]">{site.kind}</p>
              <h3 className="type-wide text-[clamp(2rem,4.5vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-[var(--bone)]">
                {site.name}
              </h3>
              <p className="mt-2 text-lg text-[var(--mist)]">{site.tagline}</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[var(--bone)] px-6 py-3 text-[15px] font-medium text-[#100e17] transition-colors group-hover:bg-white">
              See the site
              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </span>
          </div>
        </Link>
      </motion.div>
    ))}
  </div>
);
