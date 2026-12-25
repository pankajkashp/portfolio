"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, GitBranch } from "lucide-react";
import { businessSites } from "@/data/businessSites";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Client sites behind the "Client websites" door. Clicking a site opens it live in a new tab;
 * only a site with no live URL falls back to its write-up on /business.
 */
export const BusinessWork = () => (
  <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 md:gap-y-16">
    {businessSites.map((site, i) => {
      const live = site.liveUrl;
      const linkProps = live
        ? { href: live, target: "_blank", rel: "noopener noreferrer" }
        : { href: `/business#${site.id}` };
      // An odd count leaves a gap in two columns, so the first site spans both.
      const wide = i === 0 && businessSites.length % 2 === 1;
      const Anchor = live ? "a" : Link;
      return (
        <motion.div
          key={site.id}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: EASE }}
          className={wide ? "group md:col-span-2" : "group"}
        >
          <Anchor
            {...linkProps}
            aria-label={live ? `Open the ${site.name} live site` : `Read about ${site.name}`}
            className="relative block aspect-[1200/630] overflow-hidden rounded-[20px] border border-white/10 bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed]"
          >
            <Image
              src={site.cover}
              alt={`${site.name} website`}
              fill
              sizes={wide ? "(max-width: 1400px) 100vw, 1320px" : "(max-width: 768px) 100vw, 640px"}
              className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
            />
          </Anchor>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-[15px] text-[var(--mist)]">{site.kind}</p>
              <h3 className="type-wide text-[clamp(1.6rem,2.6vw,2.4rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-[var(--bone)]">
                {site.name}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Anchor
                {...linkProps}
                className="group/btn inline-flex w-fit items-center gap-2 rounded-full bg-[var(--bone)] px-5 py-2.5 text-[15px] font-medium text-[#100e17] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed]"
              >
                {live ? "Visit live site" : "View details"}
                <ArrowUpRight
                  size={17}
                  className="transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                />
              </Anchor>
              {site.githubUrl && (
                <a
                  href={site.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-3 text-[15px] text-[var(--mist)] transition-colors hover:text-[var(--bone)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed]"
                >
                  <GitBranch size={15} />
                  Code
                </a>
              )}
            </div>
          </div>
        </motion.div>
      );
    })}
  </div>
);
