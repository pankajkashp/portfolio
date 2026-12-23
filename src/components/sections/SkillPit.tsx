'use client';

/**
 * Every skill as a physical pill: they drop in columns when the container scrolls into view,
 * tumble when the page scrolls, and can be dragged, thrown or tapped.
 * React renders the pills; matter-js only writes their transforms.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { Body, Constraint } from 'matter-js';
import { coreSkillIds, stackSkills } from '@/data/stack';
import type { StackFocus } from '@/components/three/StackGraph';
import { cn } from '@/lib/utils';

interface SkillPitProps {
  focus: StackFocus;
  hovered: string | null;
  onHover: (skillId: string | null) => void;
  /** Sits behind the pills, at the top of the container. */
  children?: ReactNode;
}

const STEP = 1000 / 120;
const WALL = 400;
const MAX_SPEED = 38;
const SCROLL_KICK_EVERY = 140; // ms

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const spread = (amount: number) => (Math.random() - 0.5) * 2 * amount;

export function SkillPit({ focus, hovered, onHover, children }: SkillPitProps) {
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const still = Boolean(reduced) || failed;
  const pitRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const pit = pitRef.current;
    const list = listRef.current;
    if (still || !pit || !list) return;

    let disposed = false;
    let teardown = () => {};

    const setup = async () => {
      const [mod] = await Promise.all([import('matter-js'), document.fonts.ready]);
      if (disposed) return;
      const { Bodies, Body, Composite, Constraint, Engine, Sleeping } = mod.default ?? mod;

      const items = Array.from(list.children) as HTMLLIElement[];
      const engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1.1, scale: 0.001 } });

      let pills: { el: HTMLLIElement; label: HTMLElement; body: Body; w: number; h: number; flipped: boolean }[] = [];
      let width = 0;
      let height = 0;
      let droppedAt = 0;
      let grab: { constraint: Constraint; body: Body; pointerId: number; x: number; y: number; moved: boolean } | null = null;

      const release = () => {
        if (grab) Composite.remove(engine.world, grab.constraint);
        grab = null;
      };

      /** Line the pills up in columns above the container and let go. */
      const drop = () => {
        release();
        Composite.clear(engine.world, false);
        width = pit.clientWidth;
        height = pit.clientHeight;
        if (!width || !height) return;

        const wall = { isStatic: true, friction: 0.4 };
        const tall = height * 12;
        Composite.add(engine.world, [
          Bodies.rectangle(width / 2, height + WALL / 2, width + WALL * 2, WALL, wall),
          Bodies.rectangle(-WALL / 2, height - tall / 2, WALL, tall, wall),
          Bodies.rectangle(width + WALL / 2, height - tall / 2, WALL, tall, wall),
        ]);

        const sizes = items.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }));
        const colWidth = Math.max(...sizes.map((s) => s.w)) + 12;
        const cols = Math.max(1, Math.floor(width / colWidth));

        pills = items.map((el, i) => {
          const { w, h } = sizes[i];
          const col = i % cols;
          const row = Math.floor(i / cols);
          const x = ((col + 0.5) / cols) * width;
          const y = -h - row * (h + 34) - Math.random() * 60;
          const body = Bodies.rectangle(clamp(x + spread(10), w / 2, width - w / 2), y, w, h, {
            chamfer: { radius: h / 2 - 0.5 },
            restitution: 0.38,
            friction: 0.25,
            frictionAir: 0.008,
            angle: spread(0.35),
            sleepThreshold: 90,
          });
          Body.setAngularVelocity(body, spread(0.05));
          return { el, label: el.querySelector<HTMLElement>('[data-label]')!, body, w, h, flipped: false };
        });
        Composite.add(engine.world, pills.map((p) => p.body));
        droppedAt = performance.now();
        draw();
      };

      const draw = () => {
        pills.forEach((p) => {
          const { x, y } = p.body.position;
          p.el.style.transform = `translate3d(${x - p.w / 2}px, ${y - p.h / 2}px, 0) rotate(${p.body.angle}rad)`;
          // A pill looks the same upside down, so turn only its text to keep it readable.
          const up = Math.cos(p.body.angle);
          const flipped = p.flipped ? up < 0.25 : up < -0.25;
          if (flipped !== p.flipped) {
            p.flipped = flipped;
            p.label.style.transform = flipped ? 'rotate(180deg)' : '';
          }
        });
      };

      /* Loop: fixed physics step, so speed is the same on 60 and 120 Hz screens */
      let raf = 0;
      let last = 0;
      let acc = 0;
      let scrollY = window.scrollY;
      let lastKick = 0;

      const kickFromScroll = (now: number) => {
        if (now - lastKick < SCROLL_KICK_EVERY) return;
        const moved = Math.abs(window.scrollY - scrollY);
        scrollY = window.scrollY;
        lastKick = now;
        if (moved < 6 || now - droppedAt < 1400) return;
        const power = Math.min(moved * 0.06, 8);
        pills.forEach(({ body }) => {
          if (body === grab?.body || body.speed > 7) return;
          Sleeping.set(body, false);
          Body.setVelocity(body, {
            x: body.velocity.x + spread(power * 0.6),
            y: body.velocity.y - power * (0.35 + Math.random() * 0.65),
          });
          Body.setAngularVelocity(body, body.angularVelocity + spread(power * 0.012));
        });
      };

      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        acc += Math.min(now - last, 50);
        last = now;
        kickFromScroll(now);
        while (acc >= STEP) {
          acc -= STEP;
          Engine.update(engine, STEP);
          pills.forEach(({ body, w }) => {
            if (body.speed > MAX_SPEED) {
              const k = MAX_SPEED / body.speed;
              Body.setVelocity(body, { x: body.velocity.x * k, y: body.velocity.y * k });
            }
            // Safety net: anything that slips through a wall falls back in from the top.
            if (body.position.y > height + 100 || body.position.x < -60 || body.position.x > width + 60) {
              Body.setPosition(body, { x: clamp(Math.random() * width, w / 2, width - w / 2), y: -60 });
              Body.setVelocity(body, { x: 0, y: 0 });
            }
          });
        }
        draw();
      };
      const start = () => {
        if (raf) return;
        last = performance.now();
        acc = 0;
        scrollY = window.scrollY;
        raf = requestAnimationFrame(frame);
      };
      const stop = () => {
        cancelAnimationFrame(raf);
        raf = 0;
        release();
      };

      /* Drop on entry, and again each time the container comes back into view */
      let armed = true;
      const io = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) {
            armed = true;
            stop();
            return;
          }
          if (armed && entry.intersectionRatio >= 0.3) {
            armed = false;
            drop();
          }
          if (!armed) start();
        },
        { threshold: [0, 0.3] }
      );
      io.observe(pit);

      let resizeTimer = 0;
      const ro = new ResizeObserver(() => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          const changed = pit.clientWidth !== width || pit.clientHeight !== height;
          if (!armed && changed) drop();
        }, 200);
      });
      ro.observe(pit);

      /* Drag, throw, tap */
      const toLocal = (e: PointerEvent) => {
        const r = pit.getBoundingClientRect();
        return { x: e.clientX - r.left - pit.clientLeft, y: e.clientY - r.top - pit.clientTop };
      };
      const down = (e: PointerEvent) => {
        const el = (e.target as HTMLElement).closest('li');
        const pill = pills.find((p) => p.el === el);
        if (!pill || grab || e.button !== 0) return;
        const point = toLocal(e);
        Sleeping.set(pill.body, false);
        const constraint = Constraint.create({
          pointA: point,
          bodyB: pill.body,
          pointB: { x: point.x - pill.body.position.x, y: point.y - pill.body.position.y },
          length: 0,
          stiffness: 0.12,
          damping: 0.12,
        });
        Composite.add(engine.world, constraint);
        grab = { constraint, body: pill.body, pointerId: e.pointerId, ...point, moved: false };
      };
      const move = (e: PointerEvent) => {
        if (!grab || e.pointerId !== grab.pointerId) return;
        const p = toLocal(e);
        if (Math.hypot(p.x - grab.x, p.y - grab.y) > 6) grab.moved = true;
        Sleeping.set(grab.body, false);
        // Keep the handle inside, so a pill can't be pulled through a wall.
        grab.constraint.pointA = { x: clamp(p.x, 0, width), y: clamp(p.y, 0, height) };
      };
      const up = (e: PointerEvent) => {
        if (!grab || e.pointerId !== grab.pointerId) return;
        const { body, moved } = grab;
        release();
        if (e.type === 'pointerup' && !moved) {
          Body.setVelocity(body, { x: spread(3), y: -11 });
          Body.setAngularVelocity(body, spread(0.16));
        }
        // Whatever was resting on this pill has to notice that it left.
        pills.forEach((p) => Sleeping.set(p.body, false));
      };
      list.addEventListener('pointerdown', down);
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', up);

      teardown = () => {
        stop();
        io.disconnect();
        ro.disconnect();
        window.clearTimeout(resizeTimer);
        list.removeEventListener('pointerdown', down);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        Composite.clear(engine.world, false);
        Engine.clear(engine);
      };
    };

    // If the physics chunk can't load, show the skills as a plain list.
    setup().catch(() => !disposed && setFailed(true));

    return () => {
      disposed = true;
      teardown();
    };
  }, [still]);

  const anyActive = Boolean(focus || hovered);

  return (
    <div
      className="relative overflow-hidden rounded-[28px] border border-white/[0.07] bg-[radial-gradient(ellipse_at_bottom,rgba(168,85,247,0.12),transparent_70%)]"
    >
      {/* Phones and tablets: the text keeps its own space above the pile. Desktop: the pit is tall enough to overlay it. */}
      <div
        className={cn(
          'p-5 md:p-7',
          !still && 'pointer-events-none min-h-[150px] sm:min-h-[130px] lg:absolute lg:inset-x-0 lg:top-0'
        )}
      >
        {children}
      </div>
      <div
        ref={pitRef}
        className={still ? undefined : 'relative h-[720px] min-[360px]:h-[580px] sm:h-[460px] lg:h-[640px] xl:h-[540px]'}
      >
        <ul ref={listRef} className={still ? 'flex flex-wrap gap-2 px-5 pb-6 md:px-7' : undefined}>
          {stackSkills.map((s) => {
            const core = coreSkillIds.includes(s.id);
            const lit =
              hovered === s.id ||
              (focus?.kind === 'project' && s.usedIn.includes(focus.id)) ||
              (focus?.kind === 'group' && s.group === focus.id);
            return (
              <li
                key={s.id}
                className={still ? undefined : 'absolute left-0 top-0 will-change-transform'}
                style={still ? undefined : { transform: 'translate3d(0, -600px, 0)' }}
              >
                <button
                  type="button"
                  // Only the core skills are tab stops; the full list is available to screen readers above.
                  tabIndex={core ? 0 : -1}
                  onPointerMove={(e) => e.pointerType === 'mouse' && onHover(s.id)}
                  onPointerLeave={(e) => e.pointerType === 'mouse' && onHover(null)}
                  onFocus={() => onHover(s.id)}
                  onBlur={() => onHover(null)}
                  onClick={() => onHover(s.id)}
                  className={cn(
                    'block touch-pan-y select-none whitespace-nowrap rounded-full border font-medium leading-none transition-[background-color,border-color,color,opacity] duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white',
                    !still && 'cursor-grab active:cursor-grabbing',
                    core
                      ? 'px-3.5 py-2 text-sm font-bold sm:px-5 sm:py-3 sm:text-base lg:px-7 lg:py-4 lg:text-xl'
                      : 'px-2.5 py-1.5 text-[13px] sm:px-3.5 sm:py-2 sm:text-sm lg:px-5 lg:py-3 lg:text-base',
                    lit
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : core
                        ? 'border-[#d8b4fe] bg-[#d8b4fe] text-[#0a0910]'
                        : 'border-white/15 bg-[#14111d] text-[var(--bone)]',
                    anyActive && !lit && 'opacity-40'
                  )}
                >
                  <span data-label className="block transition-transform duration-300">
                    {s.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
