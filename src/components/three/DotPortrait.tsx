'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import * as THREE from 'three';

const SRC = '/pankaj.webp';
// The photo's proportions, not the file's pixel size.
const IMG_W = 2606;
const IMG_H = 2414;

const VERT = /* glsl */ `
  attribute vec3 color;
  attribute float size;
  uniform float uDpr;
  varying vec3 vColor;
  void main() {
    vColor = color;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * uDpr;
  }
`;

const FRAG = /* glsl */ `
  varying vec3 vColor;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.2, d));
  }
`;

type Sample = { u: Float32Array; v: Float32Array; lum: Float32Array; count: number };

/** Reads the cut-out photo into a grid of dots: where each one sits and how bright it is. */
async function samplePhoto(cols: number): Promise<Sample> {
  const img = new window.Image();
  img.src = SRC;
  await img.decode();
  const rows = Math.round((cols * IMG_H) / IMG_W);
  const cvs = document.createElement('canvas');
  cvs.width = cols;
  cvs.height = rows;
  const ctx = cvs.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, cols, rows);
  const { data } = ctx.getImageData(0, 0, cols, rows);

  const u: number[] = [];
  const v: number[] = [];
  const lum: number[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;
      if (data[i + 3] < 140) continue;
      const l = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      // Jitter breaks up the grid so it reads as a sketch, not a screen.
      u.push((x + 0.5 + (Math.random() - 0.5) * 0.6) / cols);
      v.push((y + 0.5 + (Math.random() - 0.5) * 0.6) / rows);
      lum.push(l);
    }
  }
  // Stretch the tones (2nd–98th percentile) so the face reads instead of a dim silhouette.
  const sorted = [...lum].sort((a, b) => a - b);
  const lo = sorted[Math.floor(sorted.length * 0.02)] ?? 0;
  const hi = sorted[Math.floor(sorted.length * 0.98)] ?? 1;
  const span = Math.max(hi - lo, 0.05);
  const stretched = lum.map((l) => Math.min(1, Math.max(0, (l - lo) / span)));
  return { u: Float32Array.from(u), v: Float32Array.from(v), lum: Float32Array.from(stretched), count: u.length };
}

let webglCache: boolean | null = null;
function canUseWebGL() {
  if (webglCache !== null) return webglCache;
  webglCache = detectWebGL();
  return webglCache;
}
const noSubscribe = () => () => {};

function detectWebGL() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * The hero portrait as tens of thousands of dots. They fly in and assemble,
 * scatter away from the cursor, and spring back to their place.
 */
export function DotPortrait({ className, alt }: { className?: string; alt: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const supported = useSyncExternalStore(noSubscribe, canUseWebGL, () => true);
  const [failed, setFailed] = useState(false);
  const fallback = !supported || failed;

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    if (!supported) return;

    let disposed = false;
    let raf = 0;
    let visible = true;
    const cleanups: (() => void)[] = [];

    (async () => {
      const small = window.innerWidth < 768;
      const sample = await samplePhoto(small ? 150 : 290);
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
      const dpr = Math.min(window.devicePixelRatio, 2);
      renderer.setPixelRatio(dpr);
      renderer.setClearColor(0x000000, 0);
      box.appendChild(renderer.domElement);
      renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';

      const scene = new THREE.Scene();
      // Pixel space with y pointing down, the same as the page.
      const camera = new THREE.OrthographicCamera(0, 1, 0, 1, -10, 10);

      const n = sample.count;
      const pos = new Float32Array(n * 3);
      const home = new Float32Array(n * 2);
      const vel = new Float32Array(n * 2);
      const color = new Float32Array(n * 3);
      const size = new Float32Array(n);

      const dark = new THREE.Color('#3b1f66');
      const mid = new THREE.Color('#b59cff');
      const light = new THREE.Color('#fffaff');
      const tmp = new THREE.Color();
      for (let i = 0; i < n; i++) {
        const l = Math.pow(sample.lum[i], 0.9);
        if (l < 0.5) tmp.copy(dark).lerp(mid, l * 2);
        else tmp.copy(mid).lerp(light, (l - 0.5) * 2);
        color.set([tmp.r, tmp.g, tmp.b], i * 3);
        size[i] = (small ? 1.1 : 1.1) + l * (small ? 1.8 : 2.3);
      }

      let w = 1;
      let h = 1;
      const layout = (first: boolean) => {
        w = box.clientWidth;
        h = box.clientHeight;
        renderer.setSize(w, h, false);
        camera.right = w;
        camera.bottom = h;
        camera.updateProjectionMatrix();
        // object-fit: contain, sitting on the bottom edge
        const s = Math.min(w / IMG_W, h / IMG_H);
        const dw = IMG_W * s;
        const dh = IMG_H * s;
        const ox = (w - dw) / 2;
        const oy = h - dh;
        for (let i = 0; i < n; i++) {
          home[i * 2] = ox + sample.u[i] * dw;
          home[i * 2 + 1] = oy + sample.v[i] * dh;
          if (first) {
            // Start scattered, then assemble.
            const a = Math.random() * Math.PI * 2;
            const r = Math.max(w, h) * (0.4 + Math.random() * 0.8);
            pos[i * 3] = w / 2 + Math.cos(a) * r;
            pos[i * 3 + 1] = h / 2 + Math.sin(a) * r;
          }
        }
      };
      layout(true);

      const geo = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(pos, 3);
      posAttr.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('position', posAttr);
      geo.setAttribute('color', new THREE.BufferAttribute(color, 3));
      geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        uniforms: { uDpr: { value: dpr } },
        transparent: true,
        depthWrite: false,
      });
      const points = new THREE.Points(geo, mat);
      points.frustumCulled = false;
      scene.add(points);

      // Cursor, in this box's pixel space. The portrait sits under other layers, so listen on window.
      const mouse = { x: -9999, y: -9999, active: false, moved: 0 };
      const onMove = (e: PointerEvent) => {
        const r = box.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
        mouse.active = true;
        mouse.moved = performance.now();
      };
      const onLeave = () => {
        mouse.active = false;
      };
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        window.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerleave', onLeave);
      });

      const ro = new ResizeObserver(() => layout(false));
      ro.observe(box);
      cleanups.push(() => ro.disconnect());

      const io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(tick);
      });
      io.observe(box);
      cleanups.push(() => io.disconnect());

      const radius = small ? 64 : 92;
      const r2 = radius * radius;
      const t0 = performance.now();
      let last = t0;

      function tick() {
        raf = 0;
        if (disposed || !visible) return;
        const now = performance.now();
        const t = (now - t0) / 1000;
        // Step the physics in fixed 60 fps slices, so slow devices still assemble on time.
        const steps = Math.min(Math.max(Math.round((now - last) / 16.67), 1), 6);
        last = now;
        // Softer spring while assembling, so the dots drift in rather than snap.
        const k = t < 2.2 ? 0.018 + t * 0.012 : 0.045;
        const damp = 0.86;
        const mx = mouse.x;
        const my = mouse.y;
        // The push fades out once the cursor rests, so the face heals itself.
        const push = Math.max(0, 1 - (now - mouse.moved) / 700);
        const useMouse = push > 0 && mouse.active && mx > -radius && my > -radius && mx < w + radius && my < h + radius;

        for (let step = 0; step < steps; step++) {
          for (let i = 0; i < n; i++) {
            const pi = i * 3;
            const hi = i * 2;
            let vx = vel[hi];
            let vy = vel[hi + 1];
            const px = pos[pi];
            const py = pos[pi + 1];

            vx += (home[hi] - px) * k;
            vy += (home[hi + 1] - py) * k;

            if (useMouse && step === 0) {
              const dx = px - mx;
              const dy = py - my;
              const d2 = dx * dx + dy * dy;
              if (d2 < r2 && d2 > 0.01) {
                const d = Math.sqrt(d2);
                const f = (1 - d / radius) * 9 * push;
                vx += (dx / d) * f + (Math.random() - 0.5) * 2;
                vy += (dy / d) * f + (Math.random() - 0.5) * 2;
              }
            }

            vx *= damp;
            vy *= damp;
            vel[hi] = vx;
            vel[hi + 1] = vy;
            pos[pi] = px + vx;
            pos[pi + 1] = py + vy;
          }
        }
        posAttr.needsUpdate = true;
        renderer.render(scene, camera);
        raf = requestAnimationFrame(tick);
      }
      raf = requestAnimationFrame(tick);

      cleanups.push(() => {
        cancelAnimationFrame(raf);
        geo.dispose();
        mat.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      });
    })().catch(() => {
      if (!disposed) setFailed(true);
    });

    return () => {
      disposed = true;
      cleanups.forEach((fn) => fn());
    };
  }, [supported]);

  return (
    <div ref={boxRef} role="img" aria-label={alt} className={className} style={{ aspectRatio: `${IMG_W} / ${IMG_H}` }}>
      {/* Dark pool behind the dots so the panels behind don't muddy the face */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-[-8%_-4%_0_-4%]"
        style={{ background: 'radial-gradient(48% 55% at 50% 45%, rgba(6,6,10,0.92) 0%, rgba(6,6,10,0.6) 55%, transparent 80%)' }}
      />
      {fallback && (
        <Image
          src={SRC}
          alt={alt}
          fill
          priority
          sizes="(max-width: 768px) 85vw, 52vw"
          className="object-contain object-bottom"
        />
      )}
    </div>
  );
}
