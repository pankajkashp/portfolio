'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { motion, useInView } from 'framer-motion';
import { Section } from '@/components/layout/Section';
import { coreSkillIds, stackGroups, stackProjects, stackSkills, type StackSkill } from '@/data/stack';
import type { StackFocus } from '@/components/three/StackGraph';
import { cn } from '@/lib/utils';

// three.js only loads on desktop, and only when the section is close to the viewport.
const StackGraph = dynamic(() => import('@/components/three/StackGraph').then((m) => m.StackGraph), {
  ssr: false,
  loading: () => <GraphLoading />,
});

function GraphLoading() {
  return (
    <div className="grid h-full place-items-center">
      <span className="size-2 animate-ping rounded-full bg-[var(--accent)]" />
    </div>
  );
}

type Mode = 'pending' | 'graph' | 'list';

const noSubscribe = () => () => {};
let cachedMode: Mode | null = null;

/** Graph needs WebGL and no reduced-motion preference; checked once on the client. */
function detectMode(): Mode {
  if (cachedMode) return cachedMode;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let webgl = false;
  try {
    const c = document.createElement('canvas');
    webgl = Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    webgl = false;
  }
  cachedMode = reduced || !webgl ? 'list' : 'graph';
  return cachedMode;
}

function useGraphMode(): Mode {
  return useSyncExternalStore(noSubscribe, detectMode, () => 'pending' as Mode);
}

const DESKTOP_QUERY = '(min-width: 1024px)';
function subscribeDesktop(cb: () => void) {
  const q = window.matchMedia(DESKTOP_QUERY);
  q.addEventListener('change', cb);
  return () => q.removeEventListener('change', cb);
}

function useIsDesktop() {
  return useSyncExternalStore(subscribeDesktop, () => window.matchMedia(DESKTOP_QUERY).matches, () => false);
}

const projectTitle = (id: string) => stackProjects.find((p) => p.id === id)?.title ?? '';

function joinNames(names: string[]) {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/* ───────── What the current selection means, in words ───────── */

function Readout({ focus, hovered }: { focus: StackFocus; hovered: string | null }) {
  const skill = stackSkills.find((s) => s.id === hovered);
  let title = 'Hover a tool to see where I’ve used it.';
  let body: string | null = 'Lines connect each tool to the projects in the middle. Drag the map to turn it.';
  let list: string[] = [];

  if (skill) {
    title = skill.name;
    body = skill.usedIn.length
      ? `Used in ${joinNames(skill.usedIn.map(projectTitle))}.`
      : 'Part of my toolkit, not in one of the projects listed here yet.';
  } else if (focus?.kind === 'project') {
    list = stackSkills.filter((s) => s.usedIn.includes(focus.id)).map((s) => s.name);
    title = `${projectTitle(focus.id)} runs on ${list.length} of these`;
    body = null;
  } else if (focus?.kind === 'group') {
    const g = stackGroups.find((x) => x.id === focus.id)!;
    list = stackSkills.filter((s) => s.group === focus.id).map((s) => s.name);
    title = g.name;
    body = g.blurb;
  }

  return (
    <div aria-live="polite" className="min-h-[148px] rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
      <p className="type-wide font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.01em] text-[var(--bone)]">
        {title}
      </p>
      {body && <p className="mt-2 text-[15px] leading-relaxed text-[var(--mist)]">{body}</p>}
      {list.length > 0 && <p className="mt-2 text-[15px] leading-relaxed text-[var(--bone)]/80">{list.join(', ')}</p>}
    </div>
  );
}

/* ───────── List view: phones, reduced motion, no WebGL ───────── */

function LayerList({ focus, hovered }: { focus: StackFocus; hovered: string | null }) {
  return (
    <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
      {stackGroups.map((g) => {
        const members = stackSkills.filter((s) => s.group === g.id);
        return (
          <section key={g.id} aria-labelledby={`layer-${g.id}`}>
            <h3
              id={`layer-${g.id}`}
              className="type-wide mb-1 text-xl font-bold tracking-[-0.015em] text-[var(--bone)]"
            >
              {g.name}
            </h3>
            <p className="mb-3.5 text-[15px] text-[var(--mist)]">{g.blurb}</p>
            <ul className="flex flex-wrap gap-1.5">
              {members.map((s) => {
                const lit = hovered === s.id || (focus?.kind === 'project' && s.usedIn.includes(focus.id));
                const dim = (focus?.kind === 'project' || Boolean(hovered)) && !lit;
                return (
                  <li
                    key={s.id}
                    className={cn(
                      'rounded-md border px-2.5 py-1.5 text-sm transition-all duration-300',
                      lit
                        ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[#f3e8ff]'
                        : 'border-white/10 text-[var(--bone)]/85',
                      dim && 'opacity-35'
                    )}
                  >
                    {s.name}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* ───────── Section ───────── */

export const Skills = () => {
  const [focus, setFocus] = useState<StackFocus>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const mode = useGraphMode();
  const desktop = useIsDesktop();

  const stageRef = useRef<HTMLDivElement>(null);
  const near = useInView(stageRef, { once: true, margin: '600px 0px' });
  const visible = useInView(stageRef, { amount: 0.05 });
  const showGraph = mode === 'graph' && desktop;
  const core = coreSkillIds.map((id) => stackSkills.find((s) => s.id === id)).filter((s): s is StackSkill => Boolean(s));

  const toggle = (next: NonNullable<StackFocus>) =>
    setFocus((cur) => (cur?.kind === next.kind && cur.id === next.id ? null : next));

  const chip = (active: boolean) =>
    cn(
      'shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
      active
        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
        : 'border-white/15 bg-[#06060a]/70 text-[var(--bone)]/85 backdrop-blur-sm hover:border-white/35 hover:text-[var(--bone)]'
    );

  const label = 'mb-2.5 font-[family-name:var(--font-sans)] text-sm font-normal tracking-normal text-[var(--mist)]';

  const projectChips = (
    <div>
      <h3 className={label}>Show a project’s stack</h3>
      <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
        {stackProjects.map((p) => {
          const active = focus?.kind === 'project' && focus.id === p.id;
          return (
            <button key={p.id} type="button" aria-pressed={active} onClick={() => toggle({ kind: 'project', id: p.id })} className={chip(active)}>
              {p.title}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <Section id="skills" className="relative bg-[#06060a]" isFullWidth>
      <div className="mx-auto w-full max-w-[1520px] md:px-4">
        <header className="mb-10 grid gap-6 md:mb-14 lg:grid-cols-12 lg:items-end">
          <h2 className="type-wide text-[clamp(2.6rem,6.6vw,6rem)] font-extrabold leading-[0.92] tracking-[-0.04em] text-[var(--bone)] lg:col-span-8">
            My stack, mapped to real work.
          </h2>
          <p className="max-w-[42ch] text-lg leading-relaxed text-[var(--mist)] lg:col-span-4 lg:pb-2">
            {stackSkills.length} tools across {stackGroups.length} layers, each one tied to a project it shipped in. Pick
            a project to see exactly what it runs on.
          </p>
        </header>

        <div className="flex flex-col gap-10 lg:gap-12">
          {/* Stage */}
          <div ref={stageRef} className="min-w-0">
            {showGraph ? (
              <div className="relative h-[min(88svh,920px)] min-h-[640px] overflow-hidden rounded-[28px] border border-white/[0.07] bg-[radial-gradient(ellipse_at_center,rgba(168,85,247,0.09),transparent_65%)]">
                {/* Controls float over the map so it can use the whole stage */}
                <div className="pointer-events-none absolute inset-x-0 top-0 z-10 bg-gradient-to-b from-[#06060a]/85 to-transparent p-5 pb-12 md:p-6 md:pb-14">
                  <div className="pointer-events-auto w-fit">{projectChips}</div>
                </div>
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#06060a]/85 to-transparent p-5 pt-12 md:p-6 md:pt-14">
                  <div className="pointer-events-auto w-fit">
                    <h3 className={label}>Browse by layer</h3>
                    <div className="flex flex-wrap gap-2">
                      {stackGroups.map((g) => {
                        const active = focus?.kind === 'group' && focus.id === g.id;
                        return (
                          <button key={g.id} type="button" aria-pressed={active} onClick={() => toggle({ kind: 'group', id: g.id })} className={chip(active)}>
                            {g.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                {near && (
                  <StackGraph
                    focus={focus}
                    hovered={hovered}
                    onHover={setHovered}
                    onFocus={(f) => f && toggle(f)}
                    running={visible}
                  />
                )}
              </div>
            ) : mode === 'pending' ? (
              <div className="hidden h-[min(88svh,920px)] min-h-[640px] lg:block" />
            ) : null}

            {/* Phones, reduced motion and no-WebGL get a designed list instead of a shrunken map. */}
            <div className={cn('flex flex-col gap-8', showGraph ? 'sr-only' : mode === 'pending' ? 'lg:hidden' : '')}>
              {!showGraph && projectChips}
              {!showGraph && focus?.kind === 'project' && (
                <motion.p key={focus.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-[15px] text-[var(--bone)]/80">
                  {projectTitle(focus.id)} uses {stackSkills.filter((s) => s.usedIn.includes(focus.id)).length} of these,
                  highlighted below.
                </motion.p>
              )}
              <LayerList focus={focus} hovered={hovered} />
            </div>
          </div>

          {/* Under the map: the skills that matter most, readable at a glance, plus what the hover means */}
          <div className="order-first grid min-w-0 gap-8 lg:order-none lg:grid-cols-12 lg:items-start lg:gap-10">
            <div className={showGraph ? 'lg:col-span-8' : 'lg:col-span-12'}>
              <h3 className={label}>What I use most</h3>
              <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-4">
                {core.map((s) => {
                  const active = hovered === s.id;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        aria-pressed={active}
                        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(s.id)}
                        onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(null)}
                        onFocus={() => setHovered(s.id)}
                        onBlur={() => setHovered(null)}
                        onClick={() => setHovered((cur) => (cur === s.id ? null : s.id))}
                        className="group flex w-full flex-col items-start gap-0.5 border-b border-white/[0.08] py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] lg:py-4"
                      >
                        <span
                          className={cn(
                            'type-wide font-[family-name:var(--font-display)] text-lg font-bold leading-tight tracking-[-0.015em] transition-colors duration-300 lg:text-[1.45rem]',
                            active ? 'text-[#d8b4fe]' : 'text-[var(--bone)] group-hover:text-[#d8b4fe]'
                          )}
                        >
                          {s.name}
                        </span>
                        <span className="shrink-0 text-[13px] tabular-nums text-[var(--mist)]">
                          {s.usedIn.length} {s.usedIn.length === 1 ? 'project' : 'projects'}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {showGraph && (
              <div className="lg:col-span-4 lg:pt-8">
                <Readout focus={focus} hovered={hovered} />
              </div>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
};
