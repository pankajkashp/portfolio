'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useLenis } from '@studio-freight/react-lenis';
import Image from 'next/image';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, GitBranch } from 'lucide-react';
import { projects, type Project } from '@/data/projects';
import { useCursorStore } from '@/store/useCursorStore';
import { ProjectModal } from '@/components/ui/ProjectModal/ProjectModal';
import { BusinessWork } from '@/components/sections/BusinessWork';
import { CategoryDoors, type Category } from '@/components/sections/CategoryDoors';
import { businessSites } from '@/data/businessSites';
import { cn } from '@/lib/utils';
import { BlueprintReveal } from '@/components/ui/BlueprintReveal';

/** "codesage.tech" or "github.com/pankajkashp/RecoverAI": where the project actually lives. */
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

function useHoverCursor() {
  const { setCursorType } = useCursorStore();
  return {
    onMouseEnter: () => setCursorType('pointer'),
    onMouseLeave: () => setCursorType('default'),
  };
}

/* ───────────────────────── One card in the stack ───────────────────────── */

const CARD_OFFSET = 28; // px each card sits lower than the one before, so earlier cards peek out on top

function StackCard({
  project,
  index,
  total,
  progress,
  onOpen,
}: {
  project: Project;
  index: number;
  total: number;
  progress: MotionValue<number>;
  onOpen: () => void;
}) {
  const reduce = useReducedMotion();
  const hover = useHoverCursor();
  // Once the next card starts arriving, this one shrinks back and dims a little more for each card on top of it.
  const start = index / total;
  const depth = total - 1 - index;
  const scale = useTransform(progress, [start, 1], [1, 1 - depth * 0.045]);
  const dim = useTransform(progress, [start, 1], [0, Math.min(depth * 0.16, 0.6)]);
  const imgScale = useTransform(progress, [start - 1 / total, start], [1.15, 1]);

  return (
    <div className="sticky top-0 flex h-[100svh] items-center justify-center px-4 md:px-6">
      <motion.article
        id={`project-${project.id}`}
        style={{ scale: reduce ? 1 : scale, top: `calc(-4vh + ${index * CARD_OFFSET}px)` }}
        className="group relative grid h-[min(80svh,660px)] w-full max-w-[1320px] origin-top overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#0c0b12] shadow-[0_-30px_80px_-30px_rgba(0,0,0,0.9)] lg:grid-cols-12"
      >
        {/* Photo side: opens the live site when there is one, otherwise the case study */}
        <button
          type="button"
          onClick={() => (project.liveUrl ? window.open(project.liveUrl, '_blank', 'noopener,noreferrer') : onOpen())}
          aria-label={project.liveUrl ? `Open the ${project.title} live site` : `Open the ${project.title} case study`}
          className="relative h-[30svh] overflow-hidden border-b border-white/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] lg:col-span-7 lg:h-auto lg:border-b-0 lg:border-r"
          {...hover}
        >
          <motion.div className="absolute inset-0" style={reduce ? undefined : { scale: imgScale }}>
            <Image
              src={project.thumbnail}
              alt={`${project.title} screenshot`}
              fill
              sizes="(max-width: 1024px) 100vw, 760px"
              className="object-cover object-top"
            />
            {/* Blueprint of the screenshot; the cursor wipes it to show the real build */}
            <BlueprintReveal src={project.thumbnail} />
          </motion.div>
          <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-[#06060a]/75 px-3 py-1.5 text-[12px] text-[var(--bone)]/85 backdrop-blur-md">
            <span className={cn('size-1.5 rounded-full', project.liveUrl ? 'bg-emerald-400' : 'bg-white/40')} />
            {addressOf(project)}
          </span>
        </button>

        {/* Details side */}
        <div className="flex min-h-0 flex-col gap-5 p-6 md:p-8 lg:col-span-5 lg:p-10">
          <div className="flex items-center justify-between text-sm text-[var(--mist)]">
            <span>{project.kind}</span>
            <span className="font-[family-name:var(--font-geist-code)] tabular-nums">
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </div>

          <div>
            <h3 className="type-wide text-[clamp(2.2rem,4.4vw,3.9rem)] font-extrabold leading-[0.92] tracking-[-0.035em] text-[var(--bone)]">
              {project.title}
            </h3>
            <p className="mt-3 text-lg leading-snug text-[var(--bone)]/85 md:text-xl">{project.description}</p>
          </div>

          <p className="hidden text-[15px] leading-relaxed text-[var(--bone)]/65 lg:line-clamp-4 lg:[display:-webkit-box]">
            {project.problem}
          </p>

          <ol className="hidden flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[var(--mist)] md:flex" aria-label="How it works">
            {project.flow.map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden className="h-px w-3 bg-[var(--accent)]/60" />}
                {step}
              </li>
            ))}
          </ol>

          <ul className="flex flex-wrap gap-1.5" aria-label="Built with">
            {project.technologies.slice(0, 5).map((t) => (
              <li key={t} className="rounded-md border border-white/[0.09] px-2 py-1 text-[12px] leading-none text-[var(--mist)]">
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-auto flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpen}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--bone)] px-5 py-2.5 text-[15px] font-medium text-[#0a0910] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0b12]"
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
                Live site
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
                Code
              </a>
            )}
          </div>
        </div>

        {/* Dims the card as later ones stack on top of it */}
        <motion.span aria-hidden className="pointer-events-none absolute inset-0 bg-[#06060a]" style={{ opacity: reduce ? 0 : dim }} />
      </motion.article>
    </div>
  );
}

function ProjectStack({ onOpen }: { onOpen: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: raw } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  // Function mapping keeps the effects on the JS path (see About): native scroll timelines measure the whole page.
  const scrollYProgress = useTransform(raw, (v) => v);

  return (
    <div ref={ref} className="relative">
      {projects.map((project, i) => (
        <StackCard
          key={project.id}
          project={project}
          index={i}
          total={projects.length}
          progress={scrollYProgress}
          onOpen={() => onOpen(project.id)}
        />
      ))}
    </div>
  );
}

/* ───────────────────────── Section ───────────────────────── */

export const Projects = () => {
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const selectedProject = projects.find((p) => p.id === selectedProjectId) ?? null;
  // Both doors start shut; nothing shows until one is opened.
  const [category, setCategory] = useState<Category | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const doorsRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  // Opening a door adds a history entry, so the browser's Back button walks you back out to the doors.
  const open = (c: Category) => {
    if (history.state?.door) history.replaceState({ ...history.state, door: c }, '');
    else history.pushState({ ...history.state, door: c }, '');
    setCategory(c);
  };

  const closeDoors = useCallback(() => {
    const el = doorsRef.current;
    if (!el) return setCategory(null);
    if (lenis) lenis.scrollTo(el, { offset: -120, duration: 1, onComplete: () => setCategory(null) });
    else {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => setCategory(null), 700);
    }
  }, [lenis]);

  const back = () => {
    if (history.state?.door) history.back();
    else closeDoors();
  };

  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const door = (e.state?.door ?? null) as Category | null;
      if (door) setCategory(door);
      else closeDoors();
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [closeDoors]);

  const other: Category = category === 'freelance' ? 'personal' : 'freelance';
  const otherLabel = other === 'personal' ? 'Engineering projects' : 'Client websites';
  const backBar = (
    <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-3 px-6 md:px-12">
      <button
        type="button"
        onClick={back}
        className="group inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[15px] text-[var(--bone)] transition-colors hover:border-white/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" />
        Back to the doors
      </button>
      <button
        type="button"
        onClick={() => open(other)}
        className="group inline-flex items-center gap-2 rounded-full px-3 py-2 text-[15px] text-[var(--mist)] transition-colors hover:text-[var(--bone)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        See {otherLabel.toLowerCase()} instead
        <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
      </button>
    </div>
  );

  return (
    // No overflow-hidden here: it would break the sticky stack.
    <section id="projects" className="relative bg-[#06060a] pt-20 md:pt-32">
      <div className="mx-auto w-full max-w-[1320px] px-6 md:px-12">
        <header className="mb-12 grid gap-8 md:mb-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="mb-5 font-[family-name:var(--font-geist-code)] text-[12px] uppercase tracking-[0.28em] text-[#d8b4fe]">
              Selected work · Final-year B.Tech, CSE (AI)
            </p>
            <h2 className="type-wide text-[clamp(2.8rem,7.6vw,7rem)] font-extrabold leading-[0.9] tracking-[-0.04em] text-[var(--bone)]">
              Work I&apos;d bring to your{' '}
              <span className="font-[family-name:var(--font-serif)] font-normal italic tracking-[-0.02em] text-[#e9d5ff]">team.</span>
            </h2>
          </div>
          <p className="max-w-[44ch] text-lg leading-relaxed text-[var(--mist)] md:text-xl lg:col-span-4 lg:pb-3">
            I&apos;m in my final year of Computer Science, looking for a software engineering role. Each of these
            started from a real problem and runs on a production stack: APIs, databases, ML models and the interface on
            top, built end to end.
          </p>
        </header>

        <div ref={doorsRef}>
          <CategoryDoors
            active={category}
            counts={{ personal: projects.length, freelance: businessSites.length }}
            onPick={open}
            contentRef={contentRef}
          />
        </div>
        {!category && (
          <p className="mt-10 text-center font-[family-name:var(--font-geist-code)] text-[12px] uppercase tracking-[0.28em] text-[var(--mist)]">
            Pick a door to step inside
          </p>
        )}
      </div>

      <div ref={contentRef} className={cn('scroll-mt-24', category ? 'pb-20 pt-10 md:pb-32 md:pt-14' : 'pb-16 md:pb-24')}>
        {category && backBar}
        {category === 'personal' && (
          <div className="pt-4">
            <ProjectStack onOpen={setSelectedProjectId} />
          </div>
        )}
        {category === 'freelance' && (
          <div className="mx-auto mt-10 w-full max-w-[1320px] px-6 md:px-12">
            <BusinessWork />
          </div>
        )}
        {category && <div className="mt-12">{backBar}</div>}
      </div>

      <ProjectModal project={selectedProject} isOpen={Boolean(selectedProject)} onClose={() => setSelectedProjectId(null)} />
    </section>
  );
};
