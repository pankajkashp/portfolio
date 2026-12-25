'use client';

import { useState, type RefObject } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLenis } from '@studio-freight/react-lenis';
import { cn } from '@/lib/utils';

export type Category = 'personal' | 'freelance';

const DOORS: { id: Category; label: string; blurb: string; light: string }[] = [
  {
    id: 'personal',
    label: 'Engineering projects',
    blurb: 'Full-stack and AI products, built end to end',
    light: 'radial-gradient(60% 75% at 50% 50%, #d9d5e1 0%, #7f7a8c 26%, #2b2833 56%, #0b0a0f 100%)',
  },
  {
    id: 'freelance',
    label: 'Client websites',
    blurb: 'Business sites and brand concepts',
    light: 'radial-gradient(60% 75% at 50% 50%, #ddd8d0 0%, #857f74 26%, #2e2b27 56%, #0b0a09 100%)',
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/** Leaf angle for each state: shut, ajar on hover, wide open when it's the chosen door. */
function leafAngle(open: boolean, ajar: boolean) {
  if (open) return 68;
  if (ajar) return 24;
  return 0;
}

/**
 * Two doors instead of tabs. Hovering one opens it a crack and light leaks out.
 * Clicking walks you through: the screen floods black, then only that category shows.
 */
export function CategoryDoors({
  active,
  counts,
  onPick,
  contentRef,
}: {
  active: Category;
  counts: Record<Category, number>;
  onPick: (c: Category) => void;
  contentRef: RefObject<HTMLDivElement | null>;
}) {
  const reduce = useReducedMotion();
  const lenis = useLenis();
  const [hover, setHover] = useState<Category | null>(null);
  const [flash, setFlash] = useState<{ id: Category; x: number; y: number } | null>(null);

  const scrollToContent = (immediate: boolean) => {
    const el = contentRef.current;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -90, immediate, force: true, duration: immediate ? 0 : 1.1 });
    else el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
  };

  const pick = (id: Category, e: React.MouseEvent<HTMLButtonElement>) => {
    if (flash) return;
    if (id === active || reduce) {
      onPick(id);
      scrollToContent(Boolean(reduce));
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    setFlash({ id, x: r.left + r.width / 2, y: r.top + r.height / 2 });
    // Swap the content while the screen is fully lit, then let the light fall away.
    window.setTimeout(() => {
      onPick(id);
      requestAnimationFrame(() => scrollToContent(true));
    }, 650);
    window.setTimeout(() => setFlash(null), 900);
  };

  const flashDoor = DOORS.find((d) => d.id === flash?.id);

  return (
    <>
      <div role="tablist" aria-label="Project category" className="mx-auto grid max-w-[760px] grid-cols-2 gap-5 md:gap-14">
        {DOORS.map((door) => {
          const isActive = active === door.id;
          const isHover = hover === door.id;
          const angle = leafAngle(isActive, isHover);
          const glow = isActive ? 0.9 : isHover ? 0.7 : 0.18;

          return (
            <button
              key={door.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={(e) => pick(door.id, e)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(door.id)}
              onPointerLeave={() => setHover(null)}
              onFocus={() => setHover(door.id)}
              onBlur={() => setHover(null)}
              className="group flex flex-col items-center text-center focus-visible:outline-none"
            >
              {/* Door frame: tall, arched, thick jamb */}
              <span
                className={cn(
                  'relative block h-[210px] w-full max-w-[250px] overflow-hidden rounded-b-[6px] rounded-t-[999px] border-[5px] bg-[#05040a] transition-colors duration-500 group-focus-visible:ring-2 group-focus-visible:ring-[var(--accent)] group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-[#06060a] md:h-[clamp(280px,38vh,360px)] md:border-[8px]',
                  isActive ? 'border-[#2a2636]' : 'border-[#1a1823] group-hover:border-[#25212f]'
                )}
                style={{ perspective: '1600px' }}
              >
                {/* The light behind the door */}
                <motion.span
                  aria-hidden
                  className="absolute inset-0"
                  style={{ background: door.light }}
                  initial={false}
                  animate={{ opacity: glow, scale: isHover || isActive ? 1.06 : 1 }}
                  transition={{ duration: 0.6, ease: EASE }}
                />

                {/* Light leaking through the gap between the leaves */}
                <motion.span
                  aria-hidden
                  className="absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 bg-[#e9e6ef] shadow-[0_0_30px_10px_rgba(233,230,239,0.35)]"
                  initial={false}
                  animate={{ opacity: isActive ? 0 : isHover ? 0.9 : 0.3 }}
                  transition={{ duration: 0.4 }}
                />

                {/* Two leaves, each with a raised top and bottom panel and a handle */}
                {(['left', 'right'] as const).map((side) => (
                  <motion.span
                    key={side}
                    aria-hidden
                    className={cn(
                      'absolute inset-y-0 w-1/2 bg-[linear-gradient(180deg,#1a1724_0%,#0e0c15_100%)]',
                      side === 'left' ? 'left-0 origin-left border-r border-black/60' : 'right-0 origin-right border-l border-white/[0.04]'
                    )}
                    initial={false}
                    animate={{ rotateY: reduce ? 0 : side === 'left' ? -angle : angle }}
                    transition={{ duration: 0.9, ease: EASE }}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <span
                      className={cn(
                        'absolute inset-x-[16%] top-[16%] h-[34%] border border-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]',
                        side === 'left' ? 'rounded-tl-[999px] rounded-tr-[4px]' : 'rounded-tr-[999px] rounded-tl-[4px]'
                      )}
                    />
                    <span className="absolute inset-x-[16%] bottom-[8%] h-[34%] rounded-[4px] border border-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]" />
                    <span
                      className={cn(
                        'absolute top-[55%] h-10 w-[5px] -translate-y-1/2 rounded-full bg-gradient-to-b from-[#d6cfe4] to-[#6b6478] md:h-14',
                        side === 'left' ? 'right-[10%]' : 'left-[10%]'
                      )}
                    />
                  </motion.span>
                ))}

                <span className="absolute left-1/2 top-[9%] z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#06060a]/75 px-3 py-1 text-[11px] text-[var(--bone)]/80 backdrop-blur-md md:text-[12px]">
                  {isActive ? 'Open' : 'Step in'}
                </span>
              </span>

              {/* Light spilling onto the floor */}
              <motion.span
                aria-hidden
                className="-mt-1 block h-5 w-[110%] max-w-[380px] rounded-[50%] blur-md"
                style={{ background: door.light }}
                initial={false}
                animate={{ opacity: isActive ? 0.55 : isHover ? 0.4 : 0.08 }}
                transition={{ duration: 0.5 }}
              />

              {/* Label under the door */}
              <span className="mt-4 block text-[13px] text-[var(--mist)] md:text-sm">{door.blurb}</span>
              <span className="mt-1.5 flex items-center gap-2.5">
                <span className="type-wide text-[clamp(1.15rem,1.9vw,1.6rem)] font-extrabold leading-none tracking-[-0.03em] text-[var(--bone)]">
                  {door.label}
                </span>
                <span
                  className={cn(
                    'grid min-w-7 shrink-0 place-items-center rounded-full px-2 py-0.5 text-[13px] font-semibold tabular-nums transition-colors md:min-w-8 md:text-sm',
                    isActive ? 'bg-[var(--bone)] text-[#100e17]' : 'bg-white/10 text-[var(--bone)]'
                  )}
                >
                  {counts[door.id]}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Walking through: the screen floods black, the category name glows in the dark */}
      <AnimatePresence>
        {flash && flashDoor && (
          <motion.div
            key="door-flash"
            aria-hidden
            className="pointer-events-none fixed inset-0 z-[200] grid place-items-center"
            style={{ background: '#030305' }}
            initial={{ clipPath: `circle(0px at ${flash.x}px ${flash.y}px)`, opacity: 1 }}
            animate={{ clipPath: `circle(150vmax at ${flash.x}px ${flash.y}px)`, opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.6, ease: 'easeOut' } }}
            transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
          >
            <motion.span
              className="type-wide px-6 text-center text-[clamp(2.5rem,8vw,7rem)] font-extrabold tracking-[-0.04em] text-[var(--bone)] [text-shadow:0_0_60px_rgba(236,232,243,0.25)]"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.25, duration: 0.5, ease: EASE }}
            >
              {flashDoor.label}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
