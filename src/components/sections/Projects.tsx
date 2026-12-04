'use client';

import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import Image from 'next/image';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, GitBranch } from 'lucide-react';
import { Section } from '@/components/layout/Section';
import { projects, type Project } from '@/data/projects';
import { useCursorStore } from '@/store/useCursorStore';
import { ProjectModal } from '@/components/ui/ProjectModal/ProjectModal';
import { cn } from '@/lib/utils';
import { BusinessWork } from '@/components/sections/BusinessWork';
import { businessSites } from '@/data/businessSites';

const EASE = [0.22, 1, 0.36, 1] as const;
const FEATURED_COUNT = 3;

/** "codesage.tech" or "github.com/pankajkashp/RecoverAI" — where the project actually lives. */
function addressOf(project: Project) {
  const url = project.liveUrl || project.githubUrl;
  if (!url) return project.title.toLowerCase();
  try {
    const u = new URL(url);
    return `${u.host.replace(/^www\./, '')}${u.pathname.replace(/\.git$/, '').replace(/\/$/, '')}`;
  } catch {
    return project.title.toLowerCase();
  }
}

/* ───────────────────────── Pointer tilt + spotlight ───────────────────────── */

function Tilt({
  children,
  max = 4,
  className,
  innerClassName,
}: {
  children: ReactNode;
  max?: number;
  className?: string;
  innerClassName?: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const spring = { stiffness: 160, damping: 20, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    if (reduce) return;
    px.set(x / r.width);
    py.set(y / r.height);
  };

  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div className={cn('[perspective:1400px]', className)}>
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={cn('relative h-full will-change-transform', innerClassName)}
      >
        {children}
        {/* Spotlight that follows the cursor */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              'radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(168, 85, 247, 0.14), transparent 65%)',
          }}
        />
      </motion.div>
    </div>
  );
}

/* ───────────────────────── Screenshot in a minimal browser frame ───────────────────────── */

function BrowserFrame({ project, sizes, reveal = false }: { project: Project; sizes: string; reveal?: boolean }) {
  const reduce = useReducedMotion();
  const isLive = Boolean(project.liveUrl);
  const animate = reveal && !reduce;
  // Observe the frame, not the clipped image: a fully clipped element never counts as "in view".
  const frameRef = useRef<HTMLDivElement>(null);
  const shown = useInView(frameRef, { once: true, amount: 0.3 });

  return (
    <div ref={frameRef} className="overflow-hidden rounded-[14px] border border-white/10 bg-[#0d0c14] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)]">
      <div className="flex h-9 items-center gap-2.5 border-b border-white/[0.07] bg-white/[0.025] px-4">
        <span
          className={cn('size-1.5 rounded-full', isLive ? 'bg-emerald-400' : 'bg-white/30')}
          aria-hidden
        />
        <span className="truncate text-[12px] text-[var(--mist)]">{addressOf(project)}</span>
        <span className="ml-auto shrink-0 text-[11px] text-[var(--mist)]/80">{isLive ? 'Live' : 'Source'}</span>
      </div>
      <motion.div
        className="relative aspect-[1680/935] overflow-hidden"
        initial={animate ? { clipPath: 'inset(0 0 100% 0)' } : false}
        animate={animate ? { clipPath: shown ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)' } : undefined}
        transition={{ duration: 1.1, ease: EASE }}
      >
        <motion.div
          className="absolute inset-0"
          initial={animate ? { scale: 1.12 } : false}
          animate={animate ? { scale: shown ? 1 : 1.12 } : undefined}
          transition={{ duration: 1.6, ease: EASE }}
        >
          <Image
            src={project.thumbnail}
            alt={`${project.title} screenshot`}
            fill
            sizes={sizes}
            className="object-cover object-top transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ───────────────────────── Pipeline: the real flow of each product ───────────────────────── */

function Pipeline({ steps, replayKey }: { steps: string[]; replayKey: number }) {
  const ref = useRef<HTMLOListElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduce = useReducedMotion();
  const on = reduce || inView;
  const stepDelay = 0.28;
  const edge = `${50 / steps.length}%`;

  return (
    <ol
      ref={ref}
      className="relative flex flex-col gap-5 md:grid md:gap-0"
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {/* Track — horizontal on desktop */}
      <span aria-hidden className="absolute top-[13px] hidden h-px bg-white/10 md:block" style={{ left: edge, right: edge }}>
        <motion.span
          className="absolute inset-0 origin-left bg-gradient-to-r from-[var(--accent)]/70 to-[var(--accent)]"
          initial={{ scaleX: reduce ? 1 : 0 }}
          animate={{ scaleX: on ? 1 : 0 }}
          transition={{ duration: stepDelay * (steps.length - 1), ease: 'linear' }}
        />
        {/* Signal that travels the line when you hover the project */}
        {replayKey > 0 && !reduce && (
          <motion.span
            key={replayKey}
            className="absolute -top-[3px] size-[7px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_14px_4px_rgba(168,85,247,0.7)]"
            initial={{ left: '0%', opacity: 0 }}
            animate={{ left: '100%', opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
          />
        )}
      </span>

      {/* Track — vertical on mobile */}
      <span aria-hidden className="absolute bottom-[13px] left-[13px] top-[13px] w-px bg-white/10 md:hidden">
        <motion.span
          className="absolute inset-0 origin-top bg-[var(--accent)]"
          initial={{ scaleY: reduce ? 1 : 0 }}
          animate={{ scaleY: on ? 1 : 0 }}
          transition={{ duration: stepDelay * (steps.length - 1), ease: 'linear' }}
        />
      </span>

      {steps.map((step, i) => (
        <li key={step} className="relative flex items-center gap-4 md:flex-col md:gap-3 md:text-center">
          <motion.span
            className="relative z-10 grid size-[27px] shrink-0 place-items-center rounded-full border text-[11px] tabular-nums"
            initial={false}
            animate={
              on
                ? { backgroundColor: 'rgb(168 85 247)', borderColor: 'rgb(168 85 247)', color: '#fff' }
                : { backgroundColor: 'rgb(6 6 10)', borderColor: 'rgba(255,255,255,0.18)', color: 'rgba(255,255,255,0.5)' }
            }
            transition={{ delay: reduce ? 0 : i * stepDelay, duration: 0.3 }}
          >
            {i + 1}
          </motion.span>
          <motion.span
            className="text-[15px] md:text-sm"
            initial={false}
            animate={{ color: on ? 'rgb(236 232 243)' : 'rgb(156 152 171)' }}
            transition={{ delay: reduce ? 0 : i * stepDelay + 0.1, duration: 0.3 }}
          >
            {step}
          </motion.span>
        </li>
      ))}
    </ol>
  );
}

/* ───────────────────────── Shared bits ───────────────────────── */

function StackList({ items, limit }: { items: string[]; limit?: number }) {
  const shown = limit ? items.slice(0, limit) : items;
  const rest = limit ? items.length - shown.length : 0;
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
      {shown.map((t) => (
        <li key={t} className="rounded-md border border-white/[0.08] px-2 py-1 text-[12px] leading-none text-[var(--mist)]">
          {t}
        </li>
      ))}
      {rest > 0 && <li className="px-1 py-1 text-[12px] leading-none text-[var(--mist)]/70">+{rest} more</li>}
    </ul>
  );
}

function useHoverCursor() {
  const { setCursorType } = useCursorStore();
  return {
    onMouseEnter: () => setCursorType('pointer'),
    onMouseLeave: () => setCursorType('default'),
  };
}

/* ───────────────────────── Featured case study ───────────────────────── */

function FeaturedProject({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const hover = useHoverCursor();
  const [replay, setReplay] = useState(0);

  return (
    <article
      id={`project-${project.id}`}
      className="group/article grid gap-x-12 gap-y-9 border-t border-white/[0.08] pt-14 md:pt-20 lg:grid-cols-12"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setReplay((n) => n + 1)}
    >
      <header className="flex flex-col gap-5 lg:col-span-12 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <div>
          <p className="mb-3 flex flex-wrap items-center gap-3 text-[15px] text-[var(--mist)]">
            {project.kind}
            {project.status && (
              <span className="rounded-full border border-[var(--accent)]/40 px-2.5 py-0.5 text-[12px] text-[#d8b4fe]">
                {project.status}
              </span>
            )}
          </p>
          <h3 className="type-wide text-[clamp(2.6rem,6.4vw,5.75rem)] font-extrabold leading-[0.92] tracking-[-0.035em] text-[var(--bone)]">
            {project.title}
          </h3>
        </div>
        <p className="max-w-[26ch] text-xl leading-snug text-[var(--bone)]/85 md:text-2xl lg:pb-1">
          {project.description}
        </p>
      </header>

      {/* Visual */}
      <div className="lg:col-span-7">
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open the ${project.title} case study`}
          className="group block w-full rounded-[14px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-[#06060a]"
          {...hover}
        >
          <Tilt max={3.5} innerClassName="rounded-[14px]">
            <BrowserFrame
              project={project}
              reveal
              sizes="(max-width: 1024px) 100vw, 760px"
            />
          </Tilt>
        </button>
      </div>

      {/* Story */}
      <div className="flex flex-col gap-8 lg:col-span-5">
        <dl className="grid gap-6">
          <div>
            <dt className="mb-1.5 text-sm text-[var(--mist)]">The problem</dt>
            <dd className="text-[17px] leading-relaxed text-[var(--bone)]/80">{project.problem}</dd>
          </div>
          <div>
            <dt className="mb-1.5 text-sm text-[var(--mist)]">What I built</dt>
            <dd className="text-[17px] leading-relaxed text-[var(--bone)]/80">{project.solution}</dd>
          </div>
        </dl>

        <StackList items={project.technologies} limit={7} />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--bone)] px-5 py-2.5 text-[15px] font-medium text-[#0a0910] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#06060a]"
            {...hover}
          >
            Read the case study
          </button>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/link inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2.5 text-[15px] text-[var(--bone)] transition-colors hover:border-[var(--accent)]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              {...hover}
            >
              Open live site
              <ArrowUpRight size={16} className="transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2.5 text-[15px] text-[var(--mist)] transition-colors hover:text-[var(--bone)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              {...hover}
            >
              <GitBranch size={15} />
              View code
            </a>
          )}
        </div>
      </div>

      {/* How it works */}
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.015] px-5 py-6 md:px-8 md:py-8 lg:col-span-12">
        <p className="mb-6 text-sm text-[var(--mist)]">How it works</p>
        <Pipeline steps={project.flow} replayKey={replay} />
      </div>
    </article>
  );
}

/* ───────────────────────── Smaller project card ───────────────────────── */

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const hover = useHoverCursor();

  return (
    <li className="w-[84%] shrink-0 snap-start sm:w-[60%] md:w-auto">
      <Tilt max={5} className="h-full" innerClassName="group rounded-[20px]">
        <article
          id={`project-${project.id}`}
          className="relative flex h-full flex-col overflow-hidden rounded-[20px] border border-white/[0.08] bg-[#0b0a11] transition-colors duration-500 hover:border-[var(--accent)]/35"
        >
          <div className="relative aspect-[16/10] overflow-hidden border-b border-white/[0.06]">
            <Image
              src={project.thumbnail}
              alt={`${project.title} screenshot`}
              fill
              sizes="(max-width: 768px) 84vw, (max-width: 1024px) 50vw, 420px"
              className="object-cover object-top transition-transform duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
            />
          </div>

          <div className="flex flex-1 flex-col gap-4 p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="mb-1.5 text-sm text-[var(--mist)]">{project.kind}</p>
                <h4 className="type-wide text-[1.6rem] font-bold leading-tight tracking-[-0.025em] text-[var(--bone)]">
                  {/* Stretched button: the whole card opens the case study */}
                  <button
                    type="button"
                    onClick={onOpen}
                    className="text-left after:absolute after:inset-0 after:z-[1] after:rounded-[20px] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[var(--accent)]"
                    {...hover}
                  >
                    {project.title}
                  </button>
                </h4>
              </div>
              <div className="relative z-[2] -mr-2 -mt-1 flex shrink-0 items-center">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${project.title} live site`}
                    className="grid size-9 place-items-center rounded-full text-[var(--mist)] transition-colors hover:bg-white/10 hover:text-[var(--bone)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    {...hover}
                  >
                    <ArrowUpRight size={17} />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${project.title} code on GitHub`}
                    className="grid size-9 place-items-center rounded-full text-[var(--mist)] transition-colors hover:bg-white/10 hover:text-[var(--bone)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                    {...hover}
                  >
                    <GitBranch size={16} />
                  </a>
                )}
              </div>
            </div>
            <p className="text-[15px] leading-relaxed text-[var(--bone)]/70">{project.description}</p>
            <div className="mt-auto pt-2">
              <StackList items={project.technologies} limit={3} />
            </div>
          </div>
        </article>
      </Tilt>
    </li>
  );
}

/* ───────────────────────── Section ───────────────────────── */

export const Projects = () => {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const selectedProject = projects.find((p) => p.id === selectedProjectId) ?? null;
  const featured = projects.slice(0, FEATURED_COUNT);
  const more = projects.slice(FEATURED_COUNT);
  const [category, setCategory] = useState<'personal' | 'freelance'>('personal');
  const categories = [
    { id: 'personal' as const, label: 'Personal projects', count: projects.length },
    { id: 'freelance' as const, label: 'Freelance websites', count: businessSites.length },
  ];

  return (
    <Section id="projects" className="relative bg-[#06060a]" isFullWidth>
      <div className="mx-auto w-full max-w-[1320px] px-0 md:px-4">
        <header className="mb-10 grid gap-8 md:mb-14 lg:grid-cols-12 lg:items-end">
          <h2 className="type-wide text-[clamp(3rem,8.4vw,7.5rem)] font-extrabold leading-[0.9] tracking-[-0.04em] text-[var(--bone)] lg:col-span-8">
            Things I&apos;ve shipped, end to end.
          </h2>
          <p className="max-w-[44ch] text-lg leading-relaxed text-[var(--mist)] md:text-xl lg:col-span-4 lg:pb-3">
            Five products, from a payment-recovery pipeline to a WhatsApp storefront. Each one started with a real
            problem, and I designed and built every one myself.
          </p>
        </header>

        <div role="tablist" aria-label="Project category" className="mb-16 flex flex-wrap gap-3 md:mb-24 md:gap-4">
          {categories.map((c) => (
            <button
              key={c.id}
              role="tab"
              type="button"
              aria-selected={category === c.id}
              onClick={() => setCategory(c.id)}
              className={cn(
                'inline-flex items-center gap-3 rounded-full border-2 px-6 py-3.5 text-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed] md:px-9 md:py-5 md:text-2xl',
                category === c.id
                  ? 'border-[var(--bone)] bg-[var(--bone)] text-[#100e17]'
                  : 'border-white/25 bg-white/[0.04] text-[var(--bone)] hover:border-white/60 hover:bg-white/[0.08]'
              )}
            >
              {c.label}
              <span
                className={cn(
                  'grid min-w-8 place-items-center rounded-full px-2 py-0.5 text-sm tabular-nums md:min-w-9 md:text-base',
                  category === c.id ? 'bg-[#100e17] text-[var(--bone)]' : 'bg-white/10 text-[var(--bone)]'
                )}
              >
                {c.count}
              </span>
            </button>
          ))}
        </div>

        {category === 'freelance' ? (
          <BusinessWork />
        ) : (
          <>
        <div className="space-y-24 md:space-y-32">
          {featured.map((project) => (
            <FeaturedProject
              key={project.id}
              project={project}
              onOpen={() => setSelectedProjectId(project.id)}
            />
          ))}
        </div>

        {more.length > 0 && (
          <div className="mt-28 border-t border-white/[0.08] pt-16 md:mt-40 md:pt-20">
            <div className="mb-10 grid gap-4 md:mb-14 lg:grid-cols-12 lg:items-end">
              <h3 className="type-wide text-4xl font-extrabold tracking-[-0.03em] text-[var(--bone)] md:text-5xl lg:col-span-7">
                Smaller builds, one idea each.
              </h3>
              <p className="max-w-[46ch] text-[17px] leading-relaxed text-[var(--mist)] lg:col-span-5">
                A bar site that pours its menu as you scroll, and a focus tracker that only counts the work you
                finish.
              </p>
            </div>

            <ul className={cn("-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden", more.length >= 3 && "lg:grid-cols-3")}>
              {more.map((project) => (
                <ProjectCard key={project.id} project={project} onOpen={() => setSelectedProjectId(project.id)} />
              ))}
            </ul>
            <p className="mt-3 text-sm text-[var(--mist)] md:hidden">Swipe to see more</p>
          </div>
        )}
          </>
        )}

        <ProjectModal
          project={selectedProject}
          isOpen={Boolean(selectedProject)}
          onClose={() => setSelectedProjectId(null)}
        />
      </div>
    </Section>
  );
};
