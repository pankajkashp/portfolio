'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { WhatsAppIcon } from '@/components/ui/WhatsAppIcon';
import { personalInfo } from '@/data/personal';
import { socials } from '@/data/socials';
import { useCursorStore } from '@/store/useCursorStore';

const EASE = [0.22, 1, 0.36, 1] as const;
const WA_TEXT = 'Hi Pankaj, I came across your portfolio and would like to talk.';

/** What each profile is for, so a recruiter knows where to click. */
const SOCIAL_NOTE: Record<string, string> = {
  GitHub: 'Code for every project',
  LinkedIn: 'Experience and endorsements',
  Leetcode: 'Problem solving, daily',
  Instagram: 'Behind the builds',
};

const handleOf = (url: string) => url.replace(/\/+$/, '').split('/').pop() ?? url;

/** No form: one tap to email or WhatsApp, and the profiles worth checking. */
export const Contact = () => {
  const reduce = useReducedMotion();
  const { setCursorType } = useCursorStore();
  const [copied, setCopied] = useState(false);
  const hover = {
    onMouseEnter: () => setCursorType('pointer'),
    onMouseLeave: () => setCursorType('default'),
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(personalInfo.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${personalInfo.email}`;
    }
  };

  const rise = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 28 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '-60px' },
          transition: { duration: 0.7, delay: i * 0.08, ease: EASE },
        };

  return (
    <section id="contact" className="relative overflow-x-clip bg-[#06060a] px-6 py-24 md:px-12 md:py-36">
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/4 -z-0 size-[600px] rounded-full bg-[var(--accent)]/[0.06] blur-[200px]" />

      <div className="relative mx-auto max-w-[1200px]">
        <header className="mb-14 grid gap-6 md:mb-20 lg:grid-cols-12 lg:items-end">
          <motion.div className="lg:col-span-8" {...rise(0)}>
            <p className="mb-5 font-[family-name:var(--font-geist-code)] text-[12px] uppercase tracking-[0.28em] text-[#d8b4fe]">
              Contact
            </p>
            <h2 className="type-wide text-[clamp(2.6rem,6.6vw,6rem)] font-extrabold leading-[0.92] tracking-[-0.04em] text-[var(--bone)]">
              Let&apos;s work{' '}
              <span className="font-[family-name:var(--font-serif)] font-normal italic tracking-[-0.02em] text-[#e9d5ff]">together.</span>
            </h2>
          </motion.div>
          <motion.p className="max-w-[40ch] text-lg leading-relaxed text-[var(--mist)] lg:col-span-4 lg:pb-2" {...rise(1)}>
            Open to SDE roles for 2027 and internships now. Need a website for your business? Same inbox. I reply within a day.
          </motion.p>
        </header>

        {/* Direct lines */}
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          <motion.div
            {...rise(0)}
            className="group relative flex flex-col justify-between gap-10 overflow-hidden rounded-[24px] bg-[var(--bone)] p-7 text-[#100e17] md:p-9"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[#7c3aed]">
                <Mail size={16} /> Email
              </span>
              <span className="font-[family-name:var(--font-geist-code)] text-[11px] uppercase tracking-[0.2em] text-[#100e17]/50">
                Best for roles
              </span>
            </div>
            <a
              href={`mailto:${personalInfo.email}`}
              {...hover}
              className="type-wide text-[clamp(1.35rem,2.6vw,2.2rem)] font-extrabold leading-[1.05] tracking-[-0.03em] underline-offset-[6px] hover:underline"
            >
              {personalInfo.email.split('@')[0]}
              <wbr />@{personalInfo.email.split('@')[1]}
            </a>
            <div className="flex flex-wrap gap-3">
              <a
                href={`mailto:${personalInfo.email}`}
                {...hover}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#100e17] px-5 py-2.5 text-sm font-medium text-[var(--bone)] transition-colors hover:bg-[#7c3aed]"
              >
                Write to me <ArrowUpRight size={15} />
              </a>
              <button
                type="button"
                onClick={copyEmail}
                {...hover}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#100e17]/20 px-5 py-2.5 text-sm font-medium transition-colors hover:border-[#100e17]/60"
              >
                {copied ? <Check size={15} /> : <Copy size={15} />}
                <span aria-live="polite">{copied ? 'Copied' : 'Copy address'}</span>
              </button>
            </div>
          </motion.div>

          {personalInfo.whatsapp ? (
            <motion.a
              {...rise(1)}
              href={`https://wa.me/${personalInfo.whatsapp}?text=${encodeURIComponent(WA_TEXT)}`}
              target="_blank"
              rel="noopener noreferrer"
              {...hover}
              className="group relative flex flex-col justify-between gap-10 overflow-hidden rounded-[24px] border border-white/10 bg-[#0d0c12] p-7 text-[var(--bone)] transition-colors hover:border-emerald-400/50 md:p-9"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-400">
                  <WhatsAppIcon size={18} /> WhatsApp
                </span>
                <span className="font-[family-name:var(--font-geist-code)] text-[11px] uppercase tracking-[0.2em] text-[var(--bone)]/45">
                  Fastest reply
                </span>
              </div>
              <span className="type-wide text-[clamp(1.35rem,2.6vw,2.2rem)] font-extrabold leading-[1.05] tracking-[-0.03em]">
                Message me directly
              </span>
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-medium text-[#04130c] transition-transform group-hover:-translate-y-0.5">
                <WhatsAppIcon size={16} /> Open chat <ArrowUpRight size={15} />
              </span>
            </motion.a>
          ) : (
            <motion.div
              {...rise(1)}
              className="flex flex-col justify-between gap-10 rounded-[24px] border border-white/10 bg-[#0d0c12] p-7 text-[var(--bone)] md:p-9"
            >
              <span className="font-[family-name:var(--font-geist-code)] text-[11px] uppercase tracking-[0.2em] text-[var(--bone)]/45">
                Based in {personalInfo.location}
              </span>
              <span className="type-wide text-[clamp(1.35rem,2.6vw,2.2rem)] font-extrabold leading-[1.05] tracking-[-0.03em]">
                Open to SDE roles · Class of 2027
              </span>
              <span className="text-sm text-[var(--mist)]">Remote, hybrid or on-site.</span>
            </motion.div>
          )}
        </div>

        {/* Profiles */}
        <ul className="mt-14 border-b border-white/[0.08] md:mt-20">
          {socials.map((s, i) => (
            <motion.li key={s.name} {...rise(i)} className="border-t border-white/[0.08]">
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                {...hover}
                className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:py-8"
              >
                <span className="type-wide text-[clamp(1.6rem,4vw,3.2rem)] font-extrabold leading-none tracking-[-0.04em] text-[var(--bone)] transition-transform duration-500 group-hover:translate-x-2">
                  {s.name}
                </span>
                <span className="col-start-1 row-start-2 text-sm text-[var(--mist)] md:col-start-2 md:row-start-1 md:text-base">
                  {SOCIAL_NOTE[s.name] ?? ''}
                  <span className="ml-2 font-[family-name:var(--font-geist-code)] text-[12px] text-[var(--bone)]/35">@{handleOf(s.url)}</span>
                </span>
                <span className="row-span-2 grid size-11 place-items-center rounded-full border border-white/15 text-[var(--bone)] transition-all duration-500 group-hover:rotate-45 group-hover:border-[var(--bone)] group-hover:bg-[var(--bone)] group-hover:text-[#100e17] md:row-span-1 md:size-14">
                  <ArrowUpRight size={20} />
                </span>
              </a>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
};
